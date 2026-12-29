import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore/lite';
import {
  inferSizeMode,
  SIZE_PRESETS,
  type SizeMode,
  type SizeValue,
  type SneakerCategory,
  type SneakerProduct,
} from '../data/sneakers';
import {
  db,
  handleFirestoreError,
  isTransientOfflineError,
  OperationType,
} from './firebase';
import { assetUrl } from './assetUrl';

const SHOES_COLLECTION = 'shoes';

interface FirestoreShoeDoc {
  name: string;
  colorway: string;
  brand: string;
  category: SneakerCategory;
  sizeMode?: SizeMode;
  priceKes: number;
  image: string;
  imageLabel?: string;
  condition?: string;
  authenticityNote?: string;
  description?: string;
  availableSizes: SizeValue[];
  inStock: boolean;
  isNewArrival: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ShoeMutationPayload {
  name: string;
  colorway: string;
  brand: string;
  category: SneakerCategory;
  sizeMode?: SizeMode;
  priceKes: number;
  image: string;
  imageLabel?: string;
  condition?: string;
  authenticityNote?: string;
  description?: string;
  availableSizes: SizeValue[];
  inStock: boolean;
  isNewArrival: boolean;
}

function normalizeSizesForMode(
  rawSizes: unknown,
  sizeMode: SizeMode
): SizeValue[] {
  if (!Array.isArray(rawSizes)) return [];

  if (sizeMode === 'shoes') {
    return Array.from(
      new Set(
        rawSizes
          .map((n) => Math.trunc(Number(n)))
          .filter((n) => Number.isFinite(n) && n >= 38 && n <= 45)
      )
    )
      .sort((a, b) => a - b)
      .slice(0, 12);
  }

  return Array.from(
    new Set(
      rawSizes
        .map((s) => String(s).trim())
        .filter((s) => s.length >= 1 && s.length <= 16)
    )
  ).slice(0, 12);
}

function mapDocToProduct(id: string, data: FirestoreShoeDoc): SneakerProduct {
  const rawList = Array.isArray(data.availableSizes) ? data.availableSizes : [];
  const resolvedMode = inferSizeMode(data.category, rawList, data.sizeMode);
  const cleanSizes = normalizeSizesForMode(rawList, resolvedMode);

  const presetOptions = SIZE_PRESETS[resolvedMode].options;
  const allDisplayOptions: SizeValue[] = [...presetOptions];
  for (const sz of cleanSizes) {
    if (!allDisplayOptions.some((opt) => String(opt) === String(sz))) {
      allDisplayOptions.push(sz);
    }
  }

  const cleanKeys = new Set(cleanSizes.map((s) => String(s)));
  const sizes = allDisplayOptions.map((sz) => ({
    size: sz,
    stock: data.inStock && cleanKeys.has(String(sz)) ? 1 : 0,
  }));

  return {
    id,
    name: data.name,
    colorway: data.colorway,
    brand: data.brand,
    category: data.category,
    sizeMode: resolvedMode,
    priceKes: Number(data.priceKes) || 0,
    image: assetUrl(data.image),
    imageLabel: data.imageLabel || 'Actual thrifted photo',
    condition: data.condition?.trim() || 'Thrifted · 9/10',
    authenticityNote:
      data.authenticityNote ||
      'Message on WhatsApp to confirm size availability before ordering.',
    description:
      data.description ||
      `${data.brand} ${data.name} in ${data.colorway}.`,
    availableSizes: cleanSizes,
    inStock: Boolean(data.inStock),
    isNewArrival: Boolean(data.isNewArrival),
    sizes,
    fromFirestore: true,
  };
}

function sanitizePayload(input: ShoeMutationPayload) {
  const resolvedMode = inferSizeMode(
    input.category,
    input.availableSizes,
    input.sizeMode
  );
  const cleanSizes = normalizeSizesForMode(input.availableSizes, resolvedMode);

  const boundedPrice = Math.max(
    0,
    Math.min(1000000, Math.round(Number(input.priceKes) || 0))
  );

  return {
    name: input.name.trim().slice(0, 100),
    colorway: (input.colorway.trim() || 'Standard').slice(0, 80),
    brand: (input.brand.trim() || 'MISFIT SOCIETY').slice(0, 60),
    category: input.category,
    sizeMode: resolvedMode,
    priceKes: boundedPrice,
    image: input.image.trim().slice(0, 1500),
    imageLabel: (input.imageLabel?.trim() || 'Actual thrifted photo').slice(
      0,
      120
    ),
    condition: (input.condition?.trim() || 'Thrifted · 9/10').slice(0, 60),
    authenticityNote: (
      input.authenticityNote?.trim() ||
      'Message on WhatsApp to confirm size availability before ordering.'
    ).slice(0, 400),
    description: (
      input.description?.trim() ||
      `${input.name.trim()} — ${input.colorway.trim() || 'Standard'}.`
    ).slice(0, 500),
    availableSizes: cleanSizes,
    inStock: Boolean(input.inStock) && cleanSizes.length > 0,
    isNewArrival: Boolean(input.isNewArrival),
  };
}

function makeDocId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Date.now().toString(36);
  return `${slug || 'ms-drop'}-${suffix}`;
}

export async function fetchShoes(): Promise<SneakerProduct[]> {
  const q = query(
    collection(db, SHOES_COLLECTION),
    where('priceKes', '>=', 0),
    limit(60)
  );

  try {
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => ({
        product: mapDocToProduct(d.id, d.data() as FirestoreShoeDoc),
        ts: (d.data() as FirestoreShoeDoc).createdAt?.toMillis() ?? 0,
      }))
      .sort((a, b) => b.ts - a.ts)
      .map((entry) => entry.product);
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return [];
    }
    handleFirestoreError(error, OperationType.LIST, SHOES_COLLECTION);
  }
}

export async function createShoeDrop(
  input: ShoeMutationPayload
): Promise<string> {
  const shoeId = makeDocId(input.name);
  const path = `${SHOES_COLLECTION}/${shoeId}`;
  const clean = sanitizePayload(input);

  try {
    await setDoc(doc(db, SHOES_COLLECTION, shoeId), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return shoeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateShoeDrop(
  shoeId: string,
  input: ShoeMutationPayload
): Promise<void> {
  const path = `${SHOES_COLLECTION}/${shoeId}`;
  const clean = sanitizePayload(input);

  try {
    await updateDoc(doc(db, SHOES_COLLECTION, shoeId), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleShoeInStock(
  shoeId: string,
  nextInStock: boolean
): Promise<void> {
  const path = `${SHOES_COLLECTION}/${shoeId}`;
  try {
    await updateDoc(doc(db, SHOES_COLLECTION, shoeId), {
      inStock: nextInStock,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleShoeNewDrop(
  shoeId: string,
  nextNewDrop: boolean
): Promise<void> {
  const path = `${SHOES_COLLECTION}/${shoeId}`;
  try {
    await updateDoc(doc(db, SHOES_COLLECTION, shoeId), {
      isNewArrival: nextNewDrop,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteShoeDrop(shoeId: string): Promise<void> {
  const path = `${SHOES_COLLECTION}/${shoeId}`;
  try {
    await deleteDoc(doc(db, SHOES_COLLECTION, shoeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
