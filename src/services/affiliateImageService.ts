import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
  type LocalAffiliateImage,
} from '../engine/affiliateImages';
import { auth } from '../firebase';

const API_BASE = '/api/affiliate-images';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read the selected image file.'));
        return;
      }
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

async function getAdminAuthHeader(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Administrator sign-in is required to manage local images.');
  }
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

export async function listLocalAffiliateImages(): Promise<{
  folder: string;
  images: LocalAffiliateImage[];
}> {
  const res = await fetch(API_BASE, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Could not load the local affiliate image folder.');
  }
  const data = (await res.json()) as { folder?: string; images?: LocalAffiliateImage[] };
  return {
    folder: typeof data.folder === 'string' ? data.folder : 'public/affiliate-images',
    images: Array.isArray(data.images) ? data.images : [],
  };
}

export async function uploadAffiliateImage(file: File): Promise<LocalAffiliateImage> {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    throw new Error('Please choose a PNG, JPEG, WebP, or GIF image file.');
  }
  if (file.size === 0) {
    throw new Error('The selected image file is empty.');
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error('Image must be 5 MB or smaller.');
  }

  const [authHeader, dataBase64] = await Promise.all([
    getAdminAuthHeader(),
    fileToBase64(file),
  ]);

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader,
    },
    body: JSON.stringify({
      filename: file.name,
      dataBase64,
    }),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    image?: LocalAffiliateImage;
    error?: string;
  };
  if (!res.ok || !payload.image) {
    throw new Error(payload.error || 'Could not upload image to the local folder.');
  }
  return payload.image;
}

export async function deleteLocalAffiliateImage(filename: string): Promise<void> {
  const authHeader = await getAdminAuthHeader();
  const res = await fetch(`${API_BASE}/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
    headers: authHeader,
  });
  const payload = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new Error(payload.error || 'Could not delete the selected image.');
  }
}
