import 'server-only';
import {
  uploadImageFile,
  removeStorageObjects,
  type UploadedImage,
} from './images';

export type { UploadedImage };
export { removeStorageObjects };

export function uploadProductImageFile(
  productId: string,
  file: File,
): Promise<UploadedImage> {
  return uploadImageFile(`products/${productId}`, file);
}
