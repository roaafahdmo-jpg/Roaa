import {useEffect, useRef, useState, type DragEvent} from 'react';
import {
  Film,
  Image as ImageIcon,
  ImagePlus,
  PlayCircle,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import type {ContentMediaSlot, ContentSlotId} from '../data/portfolio';

interface ContentCreationModalProps {
  open: boolean;
  slots: ContentMediaSlot[];
  editMode: boolean;
  onClose: () => void;
  onUploadFile: (id: ContentSlotId, file: File) => void;
  onResetSlot: (id: ContentSlotId) => void;
  onOpenLightbox: (src: string, title: string) => void;
}

function SlotCard({
  slot,
  colSpan,
  aspectClass,
  showInfoNote,
  editMode,
  onUploadFile,
  onResetSlot,
  onOpenLightbox,
}: {
  slot: ContentMediaSlot;
  colSpan: string;
  aspectClass: string;
  showInfoNote?: boolean;
  editMode: boolean;
  onUploadFile: (id: ContentSlotId, file: File) => void;
  onResetSlot: (id: ContentSlotId) => void;
  onOpenLightbox: (src: string, title: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const hasMedia = Boolean(slot.mediaUrl);
  const accept = slot.kind === 'video' ? 'video/*' : 'image/*';
  const Icon =
    slot.kind === 'image'
      ? editMode
        ? ImagePlus
        : ImageIcon
      : slot.id === 'vertVideo'
        ? Film
        : Video;

  const uploadLabel =
    slot.id === 'vertVideo'
      ? 'Upload Reel / TikTok'
      : slot.id === 'horizVideo'
        ? 'Upload Widescreen Video'
        : 'Upload Portrait Photo';

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!editMode) return;
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const valid =
      slot.kind === 'video' ? file.type.startsWith('video/') : file.type.startsWith('image/');
    if (valid) onUploadFile(slot.id, file);
  };

  return (
    <div
      className={`${colSpan} bg-[#0B0B0D] border border-[#27272A] rounded-2xl p-4 flex flex-col gap-3`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-heading tracking-wider text-[#E5D3B3] uppercase">
            {slot.label}
          </p>
          <p className="text-[11px] text-[#A1A1AA]">{slot.aspectLabel}</p>
        </div>

        {editMode && hasMedia && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-[#27272A] bg-[#141418] px-2.5 py-1 text-[11px] font-medium text-[#F5F5F7] transition-colors hover:border-[#E5D3B3] hover:text-[#E5D3B3]"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>Replace</span>
            </button>
            <button
              type="button"
              onClick={() => onResetSlot(slot.id)}
              aria-label={`Remove ${slot.label}`}
              className="inline-flex items-center gap-1 text-[11px] text-red-400 hover:text-red-300 transition-colors"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        )}
      </div>

      <div
        onDragOver={(e) => {
          if (!editMode) return;
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative w-full ${aspectClass} rounded-xl overflow-hidden bg-[#141418] border transition-colors ${
          dragOver ? 'border-[#E5D3B3] ring-1 ring-[#E5D3B3]' : 'border-[#27272A]'
        }`}
      >
        {hasMedia && slot.kind === 'video' ? (
          <video
            key={slot.mediaUrl}
            src={slot.mediaUrl}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-cover bg-black"
          />
        ) : hasMedia && slot.kind === 'image' ? (
          <img
            src={slot.mediaUrl}
            alt={slot.fileName || slot.title}
            onClick={() => onOpenLightbox(slot.mediaUrl!, slot.fileName || slot.title)}
            className="h-full w-full object-cover cursor-zoom-in transition-transform duration-500 hover:scale-105"
          />
        ) : editMode ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={`dropzone absolute inset-0 rounded-xl flex flex-col items-center justify-center p-5 text-center ${
              dragOver ? 'dragover' : ''
            }`}
          >
            <Icon className="w-7 h-7 text-[#E5D3B3] mb-2.5" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium text-[#F5F5F7]">
              {uploadLabel}
            </span>
            <span className="text-[11px] text-[#A1A1AA] mt-1">{slot.uploadHint}</span>
          </button>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center text-[#A1A1AA]">
            <Icon className="w-7 h-7 opacity-40 mb-2" aria-hidden="true" />
            <span className="text-xs">{slot.title}</span>
          </div>
        )}
      </div>

      {showInfoNote && (
        <div className="hidden lg:flex items-center gap-3 p-4 rounded-xl bg-[#141418]/70 border border-[#27272A]/70 text-xs text-[#A1A1AA] mt-1">
          <PlayCircle className="w-5 h-5 text-[#E5D3B3] shrink-0" aria-hidden="true" />
          <span>
            Featured studio showcase pairing portrait social reels and widescreen campaign films
            with a portrait still image.
          </span>
        </div>
      )}

      {editMode && (
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onUploadFile(slot.id, file);
            e.target.value = '';
          }}
        />
      )}
    </div>
  );
}

export function ContentCreationModal({
  open,
  slots,
  editMode,
  onClose,
  onUploadFile,
  onResetSlot,
  onOpenLightbox,
}: ContentCreationModalProps) {
  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  const vertVideo = slots.find((s) => s.id === 'vertVideo')!;
  const horizVideo = slots.find((s) => s.id === 'horizVideo')!;
  const vertImage = slots.find((s) => s.id === 'vertImage')!;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Content Creation Showcase"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050507]/85 p-4 sm:p-6 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="modal-panel relative w-full max-w-6xl max-h-[92vh] bg-[#141418] border border-[#27272A] rounded-3xl flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 sm:px-8 py-5 border-b border-[#27272A]">
          <div>
            <span className="text-xs font-heading tracking-[0.2em] text-[#E5D3B3] uppercase">
              Featured Showcase
            </span>
            <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#F5F5F7] mt-1">
              CONTENT CREATION
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2.5 rounded-full bg-[#0B0B0D] border border-[#27272A] text-[#A1A1AA] hover:text-[#F5F5F7] hover:border-[#E5D3B3] transition-colors shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <SlotCard
              slot={vertVideo}
              colSpan="lg:col-span-3"
              aspectClass="aspect-[9/16]"
              editMode={editMode}
              onUploadFile={onUploadFile}
              onResetSlot={onResetSlot}
              onOpenLightbox={onOpenLightbox}
            />
            <SlotCard
              slot={horizVideo}
              colSpan="lg:col-span-6"
              aspectClass="aspect-[16/9]"
              showInfoNote
              editMode={editMode}
              onUploadFile={onUploadFile}
              onResetSlot={onResetSlot}
              onOpenLightbox={onOpenLightbox}
            />
            <SlotCard
              slot={vertImage}
              colSpan="lg:col-span-3"
              aspectClass="aspect-[9/16]"
              editMode={editMode}
              onUploadFile={onUploadFile}
              onResetSlot={onResetSlot}
              onOpenLightbox={onOpenLightbox}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
