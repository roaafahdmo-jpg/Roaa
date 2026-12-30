import type {ContentSlotId, GalleryProjectId} from '../data/portfolio';

const DB_NAME = 'roaa_fahad_portfolio_v2';
const DB_VERSION = 1;
const CONTENT_STORE = 'contentSlots';
const GALLERY_STORE = 'projectGalleries';

export interface StoredContentSlot {
  id: ContentSlotId;
  blob?: Blob;
  mimeType?: string;
  externalUrl?: string;
  fileName?: string;
  title?: string;
  description?: string;
  updatedAt: number;
}

export interface StoredGalleryImage {
  id: string;
  projectId: GalleryProjectId;
  blob: Blob;
  mimeType?: string;
  name: string;
  createdAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(CONTENT_STORE)) {
        db.createObjectStore(CONTENT_STORE, {keyPath: 'id'});
      }
      if (!db.objectStoreNames.contains(GALLERY_STORE)) {
        const store = db.createObjectStore(GALLERY_STORE, {keyPath: 'id'});
        store.createIndex('projectId', 'projectId', {unique: false});
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

/** Ensures stored blobs always keep a valid MIME type so videos/images render reliably on Safari & Chrome. */
export function createSafeBlobUrl(blob: Blob, mimeType?: string, fallbackMime = 'application/octet-stream'): string {
  const effectiveType = blob.type || mimeType || fallbackMime;
  const typedBlob = blob.type ? blob : new Blob([blob], {type: effectiveType});
  return URL.createObjectURL(typedBlob);
}

export async function loadContentSlots(): Promise<StoredContentSlot[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(CONTENT_STORE, 'readonly');
      const req = tx.objectStore(CONTENT_STORE).getAll();
      req.onsuccess = () => resolve((req.result as StoredContentSlot[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveContentSlot(record: StoredContentSlot): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(CONTENT_STORE, 'readwrite');
    tx.objectStore(CONTENT_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save slot'));
  });
}

export async function deleteContentSlot(id: ContentSlotId): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(CONTENT_STORE, 'readwrite');
    tx.objectStore(CONTENT_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete slot'));
  });
}

export async function loadAllGalleryImages(): Promise<StoredGalleryImage[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(GALLERY_STORE, 'readonly');
      const req = tx.objectStore(GALLERY_STORE).getAll();
      req.onsuccess = () => resolve((req.result as StoredGalleryImage[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveGalleryImage(record: StoredGalleryImage): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(GALLERY_STORE, 'readwrite');
    tx.objectStore(GALLERY_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save gallery image'));
  });
}

export async function deleteGalleryImageRecord(id: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(GALLERY_STORE, 'readwrite');
    tx.objectStore(GALLERY_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete gallery image'));
  });
}

export async function clearProjectGallery(projectId: GalleryProjectId): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(GALLERY_STORE, 'readwrite');
    const store = tx.objectStore(GALLERY_STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const items = (req.result as StoredGalleryImage[]) || [];
      for (const item of items) {
        if (item.projectId === projectId) {
          store.delete(item.id);
        }
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to clear gallery'));
  });
}

export function isValidMediaUrl(raw: string): boolean {
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}
