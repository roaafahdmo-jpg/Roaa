import {useEffect, useRef, useState} from 'react';
import {
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Clapperboard,
  Images,
  MapPin,
  Menu,
  X,
} from 'lucide-react';
import {
  DEFAULT_CONTENT_SLOTS,
  DEFAULT_GALLERIES,
  MARQUEE_ITEMS,
  PROFILE,
  PROJECTS_CONFIG,
  SKILLS_LIST,
  type ContentMediaSlot,
  type ContentSlotId,
  type GalleryImageItem,
  type GalleryProjectId,
  type ProjectConfig,
} from './data/portfolio';
import {
  clearProjectGallery,
  createSafeBlobUrl,
  deleteContentSlot,
  deleteGalleryImageRecord,
  loadAllGalleryImages,
  loadContentSlots,
  saveContentSlot,
  saveGalleryImage,
} from './utils/mediaStore';
import {ContentCreationModal} from './components/ContentCreationModal';
import {GalleryModal} from './components/GalleryModal';
import {ContactSection} from './components/ContactSection';

export default function App() {
  const [contentSlots, setContentSlots] = useState<ContentMediaSlot[]>(DEFAULT_CONTENT_SLOTS);
  const [galleries, setGalleries] =
    useState<Record<GalleryProjectId, GalleryImageItem[]>>(DEFAULT_GALLERIES);
  const [activeGallery, setActiveGallery] = useState<ProjectConfig | null>(null);
  const [contentModalOpen, setContentModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{src: string; title: string} | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const objectUrlsRef = useRef<string[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  // Load saved Content Creation slots & project galleries from IndexedDB
  useEffect(() => {
    let alive = true;
    void Promise.all([loadContentSlots(), loadAllGalleryImages()]).then(
      ([savedSlots, savedImages]) => {
        if (!alive) return;

        if (savedSlots.length > 0) {
          const map = new Map(savedSlots.map((s) => [s.id, s]));
          setContentSlots(
            DEFAULT_CONTENT_SLOTS.map((base) => {
              const rec = map.get(base.id);
              if (!rec) return base;
              let url = base.mediaUrl;
              let isCustom = false;
              if (rec.blob) {
                const fallback = base.kind === 'video' ? 'video/mp4' : 'image/jpeg';
                url = createSafeBlobUrl(rec.blob, rec.mimeType, fallback);
                objectUrlsRef.current.push(url);
                isCustom = true;
              } else if (rec.externalUrl) {
                url = rec.externalUrl;
                isCustom = true;
              }
              return {
                ...base,
                mediaUrl: url,
                fileName: rec.fileName,
                isCustom,
              };
            }),
          );
        }

        if (savedImages.length > 0) {
          const next: Record<GalleryProjectId, GalleryImageItem[]> = {
            seminar: [...DEFAULT_GALLERIES.seminar],
            podcast: [...DEFAULT_GALLERIES.podcast],
            logo: [...DEFAULT_GALLERIES.logo],
            'content-writing': [...DEFAULT_GALLERIES['content-writing']],
          };
          for (const rec of savedImages.sort((a, b) => a.createdAt - b.createdAt)) {
            const url = createSafeBlobUrl(rec.blob, rec.mimeType, 'image/jpeg');
            objectUrlsRef.current.push(url);
            next[rec.projectId].push({
              id: rec.id,
              src: url,
              name: rec.name,
              isCustom: true,
            });
          }
          setGalleries(next);
        }
      },
    );

    return () => {
      alive = false;
      objectUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      objectUrlsRef.current = [];
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Lightbox Escape handler
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const handleUploadContentSlot = (id: ContentSlotId, file: File) => {
    const url = createSafeBlobUrl(file, file.type, file.type || 'video/mp4');
    objectUrlsRef.current.push(url);
    setContentSlots((prev) =>
      prev.map((slot) =>
        slot.id === id
          ? {...slot, mediaUrl: url, fileName: file.name, isCustom: true}
          : slot,
      ),
    );
    void saveContentSlot({
      id,
      blob: file,
      mimeType: file.type,
      fileName: file.name,
      updatedAt: Date.now(),
    });
    showToast(file.type.startsWith('video/') ? 'Video saved & ready to play' : 'Image saved!');
  };

  const handleResetContentSlot = (id: ContentSlotId) => {
    const fallback = DEFAULT_CONTENT_SLOTS.find((s) => s.id === id);
    if (!fallback) return;
    setContentSlots((prev) => prev.map((s) => (s.id === id ? fallback : s)));
    void deleteContentSlot(id);
    showToast('Media removed');
  };

  const handleUploadGalleryImages = (projectId: GalleryProjectId, files: FileList) => {
    const added: GalleryImageItem[] = [];
    Array.from(files).forEach((file, idx) => {
      if (!file.type.startsWith('image/')) return;
      const id = `${projectId}-${Date.now()}-${idx}`;
      const url = createSafeBlobUrl(file, file.type, 'image/jpeg');
      objectUrlsRef.current.push(url);
      added.push({id, src: url, name: file.name, isCustom: true});
      void saveGalleryImage({
        id,
        projectId,
        blob: file,
        mimeType: file.type,
        name: file.name,
        createdAt: Date.now() + idx,
      });
    });
    if (added.length > 0) {
      setGalleries((prev) => ({
        ...prev,
        [projectId]: [...prev[projectId], ...added],
      }));
      showToast(`${added.length} image${added.length > 1 ? 's' : ''} added`);
    }
  };

  const handleDeleteGalleryImage = (projectId: GalleryProjectId, imageId: string) => {
    setGalleries((prev) => ({
      ...prev,
      [projectId]: prev[projectId].filter((img) => img.id !== imageId),
    }));
    void deleteGalleryImageRecord(imageId);
    showToast('Image removed');
  };

  const handleClearGallery = (projectId: GalleryProjectId) => {
    setGalleries((prev) => ({
      ...prev,
      [projectId]: [],
    }));
    void clearProjectGallery(projectId);
    showToast('All images cleared');
  };

  const openProjectCard = (project: ProjectConfig) => {
    if (project.id === 'content-creation') {
      setContentModalOpen(true);
    } else {
      setActiveGallery(project);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0B0B0D] text-[#F5F5F7] overflow-x-clip">
      {/* Subtle Ambient Grain & Glows matching the reference */}
      <div className="noise-bg" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="fixed top-[-15%] left-[-10%] w-[55vw] h-[55vw] rounded-full bg-[#E5D3B3]/[0.05] blur-[140px] pointer-events-none z-0"
      />
      <div
        aria-hidden="true"
        className="fixed bottom-[-15%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-zinc-400/[0.045] blur-[140px] pointer-events-none z-0"
      />

      {/* Sticky Glassmorphism Navbar */}
      <header className="fixed top-0 left-0 right-0 z-40 glass-nav">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-8">
          <a
            href="#home"
            className="font-display font-bold text-lg sm:text-xl tracking-wider text-[#F5F5F7] hover:text-[#E5D3B3] transition-colors whitespace-nowrap shrink-0"
          >
            {PROFILE.brand}
            <span className="text-[#E5D3B3]">.</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[#A1A1AA]"
          >
            <a href="#home" className="hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <a href="#about" className="hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0">
              About
            </a>
            <a href="#projects" className="hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0">
              Projects
            </a>
            <a href="#skills" className="hover:text-[#F5F5F7] transition-colors whitespace-nowrap shrink-0">
              Skills
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contact"
              className="hidden md:inline-flex px-5 py-2.5 rounded-full bg-[#F5F5F7] text-[#0B0B0D] hover:bg-[#E5D3B3] transition-colors text-sm font-semibold whitespace-nowrap shrink-0"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="md:hidden p-2 rounded-xl border border-[#27272A] text-[#F5F5F7] hover:border-[#E5D3B3] transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#27272A] bg-[#0B0B0D]/95 backdrop-blur-xl px-6 py-6 flex flex-col gap-5 text-base font-medium"
          >
            {(['Home', 'About', 'Projects', 'Skills'] as const).map((label) => (
              <a
                key={label}
                href={`#${label.toLowerCase()}`}
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#A1A1AA] hover:text-[#F5F5F7]"
              >
                {label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex justify-center px-5 py-3 rounded-full bg-[#F5F5F7] text-[#0B0B0D] font-semibold"
            >
              Contact
            </a>
          </nav>
        )}
      </header>

      <main className="relative z-10">
        {/* 1. HERO SECTION */}
        <section
          id="home"
          className="min-h-screen flex flex-col justify-between pt-32 pb-10 px-5 sm:px-8 max-w-7xl mx-auto"
        >
          <div className="flex-1 flex flex-col justify-center items-start">
            <p className="text-xs sm:text-sm font-heading tracking-[0.22em] uppercase text-[#E5D3B3] mb-6">
              {PROFILE.role}
            </p>

            <h1 className="font-display font-extrabold text-[14vw] sm:text-[10.5vw] lg:text-[9.2rem] leading-[0.9] tracking-tight text-[#F5F5F7] uppercase mb-10">
              {PROFILE.firstName}
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F5F5F7] via-[#E5D3B3] to-zinc-400">
                {PROFILE.lastName}
              </span>
            </h1>

            <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-[#27272A]/80">
              <div className="flex items-center gap-2.5 text-[#A1A1AA] text-sm sm:text-base">
                <MapPin className="w-4 h-4 text-[#E5D3B3]" aria-hidden="true" />
                <span className="tracking-wide">{PROFILE.location}</span>
              </div>

              <a
                href="#projects"
                className="group inline-flex items-center justify-center gap-3 px-7 py-4 rounded-full bg-[#F5F5F7] text-[#0B0B0D] font-heading font-semibold text-sm tracking-wider uppercase hover:bg-[#E5D3B3] transition-all duration-200 whitespace-nowrap shrink-0"
              >
                <span>Explore Projects</span>
                <ArrowDownRight
                  className="w-4 h-4 group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-transform"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <div className="pt-12 flex items-center justify-between text-xs tracking-[0.25em] uppercase text-[#A1A1AA]/75">
            <a
              href="#about"
              className="inline-flex items-center gap-3 hover:text-[#E5D3B3] transition-colors"
            >
              <span className="w-8 h-[1px] bg-current" aria-hidden="true" />
              <span>Scroll</span>
            </a>
            <span className="tabular-nums">Portfolio © 2026</span>
          </div>
        </section>

        {/* 2. ABOUT SECTION */}
        <section
          id="about"
          className="py-24 sm:py-32 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#27272A]/70 scroll-mt-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-heading tracking-[0.25em] uppercase text-[#E5D3B3] mb-3">
                01. About
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#F5F5F7]">
                The Story
                <br />
                Behind The Work.
              </h2>
            </div>

            <div className="lg:col-span-8">
              <p className="font-heading text-xl sm:text-2xl md:text-[28px] leading-[1.48] text-[#F5F5F7]/95 font-normal">
                {PROFILE.aboutText}
              </p>
            </div>
          </div>
        </section>

        {/* 3. PROJECTS SECTION */}
        <section
          id="projects"
          className="py-24 sm:py-32 px-5 sm:px-8 max-w-7xl mx-auto border-t border-[#27272A]/70 scroll-mt-20"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-xs font-heading tracking-[0.25em] uppercase text-[#E5D3B3] mb-3">
                02. Selected Work
              </p>
              <h2 className="font-display font-bold text-4xl sm:text-5xl text-[#F5F5F7]">
                Projects
              </h2>
            </div>
            <p className="text-sm text-[#A1A1AA] max-w-md">
              Click any category below to explore the selected projects, videos, and visual work.
            </p>
          </div>

          {/* 5-Card Interactive Bento Grid (3 on top + Content Creation spanning 2 on row 2 for clean symmetry) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROJECTS_CONFIG.map((project) => {
              const isFeatured = Boolean(project.featured);
              const mediaCount =
                project.id === 'content-creation'
                  ? contentSlots.filter((s) => Boolean(s.mediaUrl)).length
                  : (galleries[project.id as GalleryProjectId]?.length ?? 0);

              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => openProjectCard(project)}
                  className={`project-card group text-left rounded-3xl border p-7 sm:p-8 flex flex-col justify-between min-h-[240px] ${
                    isFeatured
                      ? 'md:col-span-2 lg:col-span-2 bg-gradient-to-br from-[#1C1A17] via-[#141418] to-[#141418] border-[#E5D3B3]/30'
                      : 'bg-[#141418] border-[#27272A]'
                  }`}
                >
                  <div className="w-full flex items-start justify-between gap-4">
                    <span className="text-xs font-heading tracking-[0.18em] text-[#A1A1AA] tabular-nums">
                      {project.index}
                    </span>
                    <div className="w-10 h-10 rounded-full border border-[#27272A] bg-[#0B0B0D] flex items-center justify-center text-[#F5F5F7] group-hover:border-[#E5D3B3] group-hover:text-[#E5D3B3] transition-colors shrink-0">
                      <ArrowUpRight className="card-arrow w-4 h-4" aria-hidden="true" />
                    </div>
                  </div>

                  <div className="mt-10">
                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#F5F5F7] group-hover:text-[#E5D3B3] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#A1A1AA] mt-2 max-w-lg">{project.subtitle}</p>
                    <div className="mt-5 inline-flex items-center gap-2 text-xs text-[#A1A1AA] font-medium tabular-nums">
                      {isFeatured ? (
                        <Clapperboard className="w-3.5 h-3.5 text-[#E5D3B3]" aria-hidden="true" />
                      ) : (
                        <Images className="w-3.5 h-3.5 text-[#E5D3B3]" aria-hidden="true" />
                      )}
                      <span>
                        {mediaCount > 0
                          ? `${mediaCount} media item${mediaCount > 1 ? 's' : ''}`
                          : 'View gallery'}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. SKILLS SECTION + INFINITE MARQUEE */}
        <section
          id="skills"
          className="py-24 sm:py-32 border-t border-[#27272A]/70 overflow-hidden scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-5 sm:px-8 mb-16">
            <div className="mb-12">
              <p className="text-xs font-heading tracking-[0.25em] uppercase text-[#E5D3B3] mb-3">
                03. Capabilities
              </p>
              <h2 className="font-display font-bold text-4xl sm:text-5xl text-[#F5F5F7]">
                Tools &amp; Skills
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 border-t border-[#27272A]">
              {SKILLS_LIST.map((skill) => (
                <div
                  key={skill}
                  className="border-b border-[#27272A] py-5 pr-4 text-sm sm:text-base font-medium text-[#F5F5F7]/90 hover:text-[#E5D3B3] transition-colors"
                >
                  {skill}
                </div>
              ))}
            </div>
          </div>

          {/* Infinite Marquee Ribbon */}
          <div
            aria-hidden="true"
            className="relative border-y border-[#27272A] bg-[#141418]/60 py-5 overflow-hidden"
          >
            <div className="animate-marquee">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="inline-flex items-center gap-8 mx-6 font-display font-bold text-xl sm:text-2xl tracking-wider text-[#F5F5F7]/80"
                >
                  <span>{item}</span>
                  <span className="text-[#E5D3B3]">·</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 5. CONTACT SECTION */}
        <ContactSection onToast={showToast} />
      </main>

      {/* 6. FOOTER */}
      <footer className="relative z-10 border-t border-[#27272A]/70 py-10 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#A1A1AA]">
          <p className="tabular-nums">© 2026 {PROFILE.fullName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => {
                setEditMode((v) => {
                  const next = !v;
                  showToast(next ? 'Edit mode enabled — open any project to add media' : 'Locked to view-only mode');
                  return next;
                });
              }}
              className={`text-xs transition-colors ${
                editMode ? 'text-[#E5D3B3] font-medium' : 'text-[#A1A1AA]/70 hover:text-[#F5F5F7]'
              }`}
            >
              {editMode ? 'Done Editing' : 'Manage Media'}
            </button>
            <a
              href="#home"
              className="inline-flex items-center gap-2 hover:text-[#E5D3B3] transition-colors"
            >
              <span>Back to top</span>
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      {/* Standard Project Gallery Modal */}
      <GalleryModal
        project={activeGallery}
        images={
          activeGallery && activeGallery.id !== 'content-creation'
            ? galleries[activeGallery.id as GalleryProjectId]
            : []
        }
        editMode={editMode}
        onClose={() => setActiveGallery(null)}
        onUploadImages={handleUploadGalleryImages}
        onDeleteImage={handleDeleteGalleryImage}
        onClearAll={handleClearGallery}
        onOpenLightbox={(src, title) => setLightbox({src, title})}
      />

      {/* Featured Content Creation Studio Modal */}
      <ContentCreationModal
        open={contentModalOpen}
        slots={contentSlots}
        editMode={editMode}
        onClose={() => setContentModalOpen(false)}
        onUploadFile={handleUploadContentSlot}
        onResetSlot={handleResetContentSlot}
        onOpenLightbox={(src, title) => setLightbox({src, title})}
      />

      {/* Fullscreen Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#050507]/90 p-4 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            aria-label="Close lightbox"
            className="absolute top-6 right-6 p-3 rounded-full bg-[#141418] border border-[#27272A] text-[#F5F5F7] hover:border-[#E5D3B3] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
          <img
            src={lightbox.src}
            alt={lightbox.title}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[90vh] rounded-2xl border border-[#27272A] shadow-2xl object-contain"
          />
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 rounded-full bg-[#F5F5F7] text-[#0B0B0D] font-medium text-sm shadow-2xl flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
