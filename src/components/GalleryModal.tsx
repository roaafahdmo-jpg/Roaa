import {useEffect, useRef, useState, type DragEvent} from 'react';
import {Image as ImageIcon, Trash2, UploadCloud, X} from 'lucide-react';
import type {GalleryImageItem, GalleryProjectId, ProjectConfig} from '../data/portfolio';

interface GalleryModalProps {
  project: ProjectConfig | null;
  images: GalleryImageItem[];
  editMode: boolean;
  onClose: () => void;
  onUploadImages: (projectId: GalleryProjectId, files: FileList) => void;
  onDeleteImage: (projectId: GalleryProjectId, imageId: string) => void;
  onClearAll: (projectId: GalleryProjectId) => void;
  onOpenLightbox: (src: string, title: string) => void;
}

export function GalleryModal({
  project,
  images,
  editMode,
  onClose,
  onUploadImages,
  onDeleteImage,
  onClearAll,
  onOpenLightbox,
}: GalleryModalProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (!project) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project || project.id === 'content-creation') return null;

  const projectId = project.id as GalleryProjectId;

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) {
      onUploadImages(projectId, e.dataTransfer.files);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} Gallery`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050507]/85 p-4 sm:p-6 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="modal-panel relative w-full max-w-5xl max-h-[90vh] bg-[#141418] border border-[#27272A] rounded-3xl flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 sm:px-8 py-5 border-b border-[#27272A]">
          <div>
            <span className="text-xs font-heading tracking-[0.2em] uppercase text-[#E5D3B3]">
              Project Gallery · {project.index}
            </span>
            <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#F5F5F7] mt-1">
              {project.title}
            </h3>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {editMode && images.length > 0 && (
              <button
                type="button"
                onClick={() => onClearAll(projectId)}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-300 transition-colors hover:bg-red-500 hover:text-white whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear All</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="p-2.5 rounded-full bg-[#0B0B0D] border border-[#27272A] text-[#A1A1AA] hover:text-[#F5F5F7] hover:border-[#E5D3B3] transition-colors shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6">
          <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-2xl">
            {project.description}
          </p>

          {/* Upload box appears ONLY in owner editMode */}
          {editMode && (
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              className={`dropzone flex flex-col items-center justify-center gap-3 p-8 rounded-2xl cursor-pointer text-center ${
                dragOver ? 'dragover' : ''
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-[#0B0B0D] border border-[#27272A] flex items-center justify-center text-[#E5D3B3]">
                <UploadCloud className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-[#F5F5F7]">
                  Click to upload or drag &amp; drop images
                </p>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  PNG, JPG, WEBP — saved locally in this browser
                </p>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    onUploadImages(projectId, e.target.files);
                  }
                  e.target.value = '';
                }}
              />
            </label>
          )}

          {images.length === 0 ? (
            <div className="py-16 rounded-2xl border border-[#27272A] bg-[#0B0B0D]/60 flex flex-col items-center justify-center text-center text-[#A1A1AA]">
              <ImageIcon className="w-8 h-8 mb-3 opacity-40" aria-hidden="true" />
              <p className="text-sm font-medium text-[#F5F5F7]/85">No photos in this gallery yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative group aspect-[4/3] rounded-2xl overflow-hidden bg-[#0B0B0D] border border-[#27272A]"
                >
                  <img
                    src={img.src}
                    alt={img.name}
                    onClick={() => onOpenLightbox(img.src, img.name)}
                    className="w-full h-full object-cover cursor-zoom-in transition-transform duration-500 group-hover:scale-105"
                  />
                  {editMode && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteImage(projectId, img.id);
                      }}
                      aria-label={`Remove ${img.name}`}
                      className="absolute top-2.5 right-2.5 p-2 rounded-full bg-[#0B0B0D]/85 backdrop-blur border border-[#27272A] text-red-300 hover:bg-red-500 hover:border-red-500 hover:text-white transition-colors shadow-md"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
