export const AFFILIATE_IMAGES_URL_PREFIX = '/affiliate-images/';
export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export type AllowedImageExt = 'png' | 'jpg' | 'webp' | 'gif';

export const ALLOWED_IMAGE_MIME_TYPES: readonly string[] = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
];

export const SAFE_STORED_FILENAME_PATTERN =
  /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}\.(png|jpg|jpeg|webp|gif)$/i;

export const LOCAL_IMAGE_PATH_PATTERN =
  /^\/affiliate-images\/[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}\.(png|jpg|jpeg|webp|gif)$/i;

export interface LocalAffiliateImage {
  filename: string;
  url: string;
  sizeBytes: number;
  updatedAtMs: number;
}

export function isSafeStoredFilename(filename: string): boolean {
  if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return false;
  }
  return SAFE_STORED_FILENAME_PATTERN.test(filename);
}

export function isValidLocalImagePath(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('..') || trimmed.includes('\\')) return false;
  if (!trimmed.startsWith(AFFILIATE_IMAGES_URL_PREFIX)) return false;
  return LOCAL_IMAGE_PATH_PATTERN.test(trimmed);
}

export function isValidImageSource(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.length > 500) return false;
  if (isValidLocalImagePath(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0 && !/\s/.test(trimmed);
  } catch {
    return false;
  }
}

export function sanitizeImageBaseName(rawName: string): string {
  const withoutExt = rawName.replace(/\.[^.]+$/, '');
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'product-image';
}

export function buildSafeImageFilename(
  originalName: string,
  ext: AllowedImageExt,
  nowMs = Date.now()
): string {
  const base = sanitizeImageBaseName(originalName);
  const stamp = Math.max(0, Math.round(nowMs)).toString(36).slice(-6);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${base}-${stamp}${rand}.${ext}`;
}

/**
 * Inspects file magic bytes to verify genuine raster image content
 * and prevent SVG/HTML/executable uploads disguised with image extensions.
 */
export function detectImageFormat(
  bytes: Uint8Array
): { ext: AllowedImageExt; mime: string } | null {
  if (!bytes || bytes.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  // GIF: GIF87a or GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { ext: 'gif', mime: 'image/gif' };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
