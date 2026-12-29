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
  type Timestamp,
} from 'firebase/firestore/lite';
import { STORE_CONFIG } from '../data/sneakers';
import {
  db,
  handleFirestoreError,
  isTransientOfflineError,
  OperationType,
} from './firebase';

export type SocialPlatform =
  | 'Instagram'
  | 'Snapchat'
  | 'TikTok'
  | 'WhatsApp'
  | 'Facebook'
  | 'X'
  | 'YouTube';

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  'Instagram',
  'Snapchat',
  'TikTok',
  'WhatsApp',
  'Facebook',
  'X',
  'YouTube',
];

export interface SocialAccount {
  id: string;
  platform: SocialPlatform;
  handle: string;
  url: string;
  createdAtMs: number;
}

export const DEFAULT_SOCIAL_ACCOUNTS: SocialAccount[] = [
  {
    id: 'default-instagram',
    platform: 'Instagram',
    handle: '@chalo_chin',
    url: 'https://instagram.com/chalo_chin',
    createdAtMs: 1,
  },
  {
    id: 'default-snapchat',
    platform: 'Snapchat',
    handle: '@chalo_chin',
    url: 'https://snapchat.com/add/chalo_chin',
    createdAtMs: 2,
  },
  {
    id: 'default-tiktok',
    platform: 'TikTok',
    handle: '@chalo_chin',
    url: 'https://tiktok.com/@chalo_chin',
    createdAtMs: 3,
  },
];

export function mergeSocialAccountsWithDefaults(
  liveAccounts: SocialAccount[]
): SocialAccount[] {
  const byPlatform = new Map<SocialPlatform, SocialAccount>();
  for (const def of DEFAULT_SOCIAL_ACCOUNTS) {
    byPlatform.set(def.platform, def);
  }
  for (const live of liveAccounts) {
    byPlatform.set(live.platform, live);
  }
  return Array.from(byPlatform.values());
}

interface FirestoreSocialDoc {
  platform: SocialPlatform;
  handle: string;
  url: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PublicStoreConfig {
  whatsappOrderNumber: string;
}

const SOCIAL_COLLECTION = 'socialAccounts';
const STORE_CONFIG_COLLECTION = 'storeConfig';
const PUBLIC_CONFIG_ID = 'public';

export function normalizeSocialUrlAndHandle(
  platform: SocialPlatform,
  rawUrlOrHandle: string,
  customHandle?: string
): { url: string; handle: string } {
  const trimmed = rawUrlOrHandle.trim();
  let url = trimmed;

  if (!/^https?:\/\//i.test(url)) {
    const clean = url.replace(/^@+/, '');
    switch (platform) {
      case 'Instagram':
        url = `https://instagram.com/${clean}`;
        break;
      case 'Snapchat':
        url = `https://snapchat.com/add/${clean}`;
        break;
      case 'TikTok':
        url = `https://tiktok.com/@${clean}`;
        break;
      case 'WhatsApp': {
        const digits = clean.replace(/[^0-9]/g, '');
        url = digits ? `https://wa.me/${digits}` : `https://wa.me/${clean}`;
        break;
      }
      case 'Facebook':
        url = `https://facebook.com/${clean}`;
        break;
      case 'X':
        url = `https://x.com/${clean}`;
        break;
      case 'YouTube':
        url = `https://youtube.com/@${clean}`;
        break;
    }
  } else if (url.startsWith('http://')) {
    url = `https://${url.slice(7)}`;
  }

  let derivedHandle = customHandle?.trim() || '';
  if (!derivedHandle) {
    if (/^https?:\/\//i.test(trimmed)) {
      try {
        const parsed = new URL(url);
        const lastPart = parsed.pathname.split('/').filter(Boolean).pop() || '';
        derivedHandle = lastPart
          ? lastPart.startsWith('@') || platform === 'WhatsApp'
            ? lastPart
            : `@${lastPart}`
          : platform;
      } catch {
        derivedHandle = platform;
      }
    } else {
      derivedHandle =
        platform === 'WhatsApp'
          ? trimmed
          : trimmed.startsWith('@')
          ? trimmed
          : `@${trimmed}`;
    }
  }

  return {
    url: url.slice(0, 500),
    handle: derivedHandle.slice(0, 80),
  };
}

export async function fetchSocialAccounts(): Promise<SocialAccount[]> {
  const q = query(
    collection(db, SOCIAL_COLLECTION),
    where('platform', 'in', SOCIAL_PLATFORMS),
    limit(12)
  );

  try {
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => {
        const data = d.data() as FirestoreSocialDoc;
        return {
          id: d.id,
          platform: data.platform,
          handle: data.handle,
          url: data.url,
          createdAtMs: data.createdAt?.toMillis() ?? 0,
        };
      })
      .sort((a, b) => a.createdAtMs - b.createdAtMs);
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return [];
    }
    handleFirestoreError(error, OperationType.LIST, SOCIAL_COLLECTION);
  }
}

export async function addSocialAccount(input: {
  platform: SocialPlatform;
  handle: string;
  url: string;
}): Promise<string> {
  const id = `${input.platform.toLowerCase()}-${Date.now().toString(36)}`;
  const path = `${SOCIAL_COLLECTION}/${id}`;
  const normalized = normalizeSocialUrlAndHandle(
    input.platform,
    input.url,
    input.handle
  );

  try {
    await setDoc(doc(db, SOCIAL_COLLECTION, id), {
      platform: input.platform,
      handle: normalized.handle,
      url: normalized.url,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateSocialAccount(
  id: string,
  input: {
    platform: SocialPlatform;
    handle: string;
    url: string;
  }
): Promise<void> {
  const path = `${SOCIAL_COLLECTION}/${id}`;
  const normalized = normalizeSocialUrlAndHandle(
    input.platform,
    input.url,
    input.handle
  );

  try {
    await updateDoc(doc(db, SOCIAL_COLLECTION, id), {
      platform: input.platform,
      handle: normalized.handle,
      url: normalized.url,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSocialAccount(id: string): Promise<void> {
  const path = `${SOCIAL_COLLECTION}/${id}`;
  try {
    await deleteDoc(doc(db, SOCIAL_COLLECTION, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchStoreConfig(): Promise<PublicStoreConfig> {
  const configRef = doc(db, STORE_CONFIG_COLLECTION, PUBLIC_CONFIG_ID);
  try {
    const snapshot = await getDoc(configRef);
    if (!snapshot.exists()) {
      return { whatsappOrderNumber: STORE_CONFIG.whatsappNumber };
    }
    const data = snapshot.data() as { whatsappOrderNumber?: string };
    return {
      whatsappOrderNumber:
        data.whatsappOrderNumber || STORE_CONFIG.whatsappNumber,
    };
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return { whatsappOrderNumber: STORE_CONFIG.whatsappNumber };
    }
    handleFirestoreError(
      error,
      OperationType.GET,
      `${STORE_CONFIG_COLLECTION}/${PUBLIC_CONFIG_ID}`
    );
  }
}

export async function saveWhatsappOrderNumber(rawDigits: string): Promise<void> {
  const digits = rawDigits.replace(/[^0-9]/g, '').slice(0, 20);
  const path = `${STORE_CONFIG_COLLECTION}/${PUBLIC_CONFIG_ID}`;
  try {
    await setDoc(doc(db, STORE_CONFIG_COLLECTION, PUBLIC_CONFIG_ID), {
      whatsappOrderNumber: digits,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
