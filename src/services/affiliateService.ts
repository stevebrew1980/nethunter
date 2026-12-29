import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AffiliateProduct,
  DEFAULT_SPLASH_CONFIG,
  isUserAdmin,
  isValidProductId,
  sanitizeSplashConfig,
  SplashConfig,
  validateAndSanitizeProduct,
} from '../engine/affiliateTypes';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

const SPLASH_CACHE_KEY = 'rootshell_splash_config_v1';
const PRODUCTS_CACHE_KEY = 'rootshell_affiliate_products_v1';
const SPLASH_DOC_PATH = 'appConfig/splash';
const PRODUCTS_COLLECTION = 'affiliateProducts';

export function loadCachedSplashConfig(): SplashConfig {
  try {
    const raw = localStorage.getItem(SPLASH_CACHE_KEY);
    if (!raw) return DEFAULT_SPLASH_CONFIG;
    return sanitizeSplashConfig(JSON.parse(raw) as Partial<SplashConfig>);
  } catch {
    return DEFAULT_SPLASH_CONFIG;
  }
}

export function saveCachedSplashConfig(config: SplashConfig): void {
  try {
    localStorage.setItem(SPLASH_CACHE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors on restricted WebViews
  }
}

export function loadCachedAffiliateProducts(): AffiliateProduct[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: AffiliateProduct[] = [];
    for (const item of parsed) {
      const check = validateAndSanitizeProduct(item as Partial<AffiliateProduct>);
      if (check.valid && check.product) {
        valid.push(check.product);
      }
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveCachedAffiliateProducts(products: AffiliateProduct[]): void {
  try {
    localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(products));
  } catch {
    // Ignore storage quota errors
  }
}

function mapDocToProduct(id: string, data: Record<string, unknown>): AffiliateProduct | null {
  const check = validateAndSanitizeProduct({
    id: String(data.id ?? id),
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
    category: data.category as AffiliateProduct['category'],
    affiliateUrl: String(data.affiliateUrl ?? ''),
    imageUrl: String(data.imageUrl ?? ''),
    priceLabel: String(data.priceLabel ?? ''),
    badge: String(data.badge ?? ''),
    sortOrder: Number(data.sortOrder ?? 0),
    active: data.active !== false,
    featured: Boolean(data.featured),
    createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
  });
  if (!check.valid || !check.product) return null;
  return check.product;
}

export async function fetchSplashConfig(): Promise<{
  config: SplashConfig;
  source: 'cloud' | 'cache';
}> {
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'splash'));
    if (!snap.exists()) {
      return { config: loadCachedSplashConfig(), source: 'cache' };
    }
    const clean = sanitizeSplashConfig(snap.data() as Partial<SplashConfig>);
    saveCachedSplashConfig(clean);
    return { config: clean, source: 'cloud' };
  } catch {
    return { config: loadCachedSplashConfig(), source: 'cache' };
  }
}

export async function fetchAffiliateProducts(includeInactive = false): Promise<{
  products: AffiliateProduct[];
  source: 'cloud' | 'cache';
}> {
  try {
    const colRef = collection(db, PRODUCTS_COLLECTION);
    const q = includeInactive
      ? query(colRef, limit(50))
      : query(colRef, where('active', '==', true), limit(50));
    const snap = await getDocs(q);
    const list: AffiliateProduct[] = [];
    for (const d of snap.docs) {
      const mapped = mapDocToProduct(d.id, d.data());
      if (mapped) list.push(mapped);
    }
    saveCachedAffiliateProducts(list);
    return { products: list, source: 'cloud' };
  } catch {
    const cached = loadCachedAffiliateProducts();
    return {
      products: includeInactive ? cached : cached.filter((p) => p.active),
      source: 'cache',
    };
  }
}

export async function saveSplashConfig(input: SplashConfig): Promise<SplashConfig> {
  const user = auth.currentUser;
  if (!isUserAdmin(user) || !user) {
    throw new Error('Administrator sign-in is required to update splash settings.');
  }

  const clean = sanitizeSplashConfig(input);
  const ref = doc(db, 'appConfig', 'splash');

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        ...clean,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...clean,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    }
    saveCachedSplashConfig(clean);
    return clean;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, SPLASH_DOC_PATH);
  }
}

export async function upsertAffiliateProduct(
  input: Partial<AffiliateProduct>
): Promise<AffiliateProduct> {
  const user = auth.currentUser;
  if (!isUserAdmin(user) || !user) {
    throw new Error('Administrator sign-in is required to manage affiliate products.');
  }

  const check = validateAndSanitizeProduct(input);
  if (!check.valid || !check.product) {
    throw new Error(check.error ?? 'Invalid affiliate product details.');
  }

  const product = check.product;
  const docPath = `${PRODUCTS_COLLECTION}/${product.id}`;
  const ref = doc(db, PRODUCTS_COLLECTION, product.id);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const existingData = existing.data();
      const createdAtMs =
        typeof existingData.createdAtMs === 'number' && existingData.createdAtMs > 0
          ? existingData.createdAtMs
          : product.createdAtMs ?? Date.now();
      await updateDoc(ref, {
        title: product.title,
        description: product.description,
        category: product.category,
        affiliateUrl: product.affiliateUrl,
        imageUrl: product.imageUrl,
        priceLabel: product.priceLabel,
        badge: product.badge,
        sortOrder: product.sortOrder,
        active: product.active,
        featured: product.featured,
        createdAtMs,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      return { ...product, createdAtMs };
    } else {
      const createdAtMs = product.createdAtMs ?? Date.now();
      await setDoc(ref, {
        ...product,
        createdAtMs,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      return { ...product, createdAtMs };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}

export async function deleteAffiliateProduct(productId: string): Promise<void> {
  const user = auth.currentUser;
  if (!isUserAdmin(user) || !user) {
    throw new Error('Administrator sign-in is required to remove affiliate products.');
  }
  if (!isValidProductId(productId)) {
    throw new Error('Invalid product ID.');
  }

  const docPath = `${PRODUCTS_COLLECTION}/${productId}`;
  try {
    await deleteDoc(doc(db, PRODUCTS_COLLECTION, productId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, docPath);
  }
}
