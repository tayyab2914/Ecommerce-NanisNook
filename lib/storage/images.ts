import 'server-only';
import { supabaseAdmin, STORAGE_BUCKET } from '@/lib/supabase';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadedImage {
  url: string;
  path: string;
}

/** Upload a single image into `<folder>/<uuid>.<ext>` and return its public URL + path. */
export async function uploadImageFile(
  folder: string,
  file: File,
): Promise<UploadedImage> {
  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    throw new Error('Unsupported image type. Use JPG, PNG, or WEBP.');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Image is too large (max 5MB).');
  }

  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabaseAdmin.storage
    .from(STORAGE_BUCKET)
    .upload(path, buffer, { contentType: file.type, upsert: false });

  if (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }

  const { data } = supabaseAdmin.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function removeStorageObjects(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  await supabaseAdmin.storage.from(STORAGE_BUCKET).remove(paths);
}

/** Extract the storage object path from a Supabase public URL (or null if not one). */
export function storagePathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  return idx === -1 ? null : url.slice(idx + marker.length);
}
