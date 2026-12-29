import type { User } from 'firebase/auth';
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
import {
  db,
  handleFirestoreError,
  isTransientOfflineError,
  OperationType,
} from './firebase';
import { auth } from './firebaseAdmin';

export type StaffRole = 'admin' | 'staff';

export interface StaffAccountRecord {
  id: string;
  email: string;
  role: StaffRole;
  active: boolean;
  addedBy: string;
  createdAtMs: number;
}

export interface StaffAccessResult {
  authorized: boolean;
  role: StaffRole | null;
  source: 'admins' | 'staffAccounts' | null;
  offlineError?: boolean;
}

interface FirestoreStaffDoc {
  email?: string;
  role?: string;
  active?: boolean;
  addedBy?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

const STAFF_COLLECTION = 'staffAccounts';
const ADMINS_COLLECTION = 'admins';
const VALID_EMAIL_REGEX = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidStaffEmail(email: string): boolean {
  const clean = normalizeEmail(email);
  return clean.length >= 5 && clean.length <= 128 && VALID_EMAIL_REGEX.test(clean);
}

export function emailToStaffKey(email: string): string {
  return normalizeEmail(email)
    .replace(/%/g, '__pct__')
    .replace(/\+/g, '__plus__')
    .replace(/@/g, '__at__')
    .replace(/\./g, '__dot__');
}

function isPermissionDeniedError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '').toLowerCase()
      : '';
  const msg = (
    error instanceof Error ? error.message : String(error ?? '')
  ).toLowerCase();
  return (
    code.includes('permission-denied') ||
    msg.includes('missing or insufficient permissions') ||
    msg.includes('permission_denied')
  );
}

/**
 * Verifies the signed-in user directly against Firestore database records
 * (`admins/{uid}` and `staffAccounts/{emailKey}`). Access is strictly enforced
 * by `firestore.rules` rather than frontend constants or passwords/PINs.
 */
export async function verifyCurrentUserStaffAccess(
  user: User
): Promise<StaffAccessResult> {
  if (!user.emailVerified || !user.email) {
    return { authorized: false, role: null, source: null };
  }

  const lowerEmail = normalizeEmail(user.email);
  const staffKey = emailToStaffKey(lowerEmail);

  try {
    // 1. Check UID-based record in /admins/{uid}
    const adminSnap = await getDoc(doc(db, ADMINS_COLLECTION, user.uid));
    if (adminSnap.exists()) {
      const data = adminSnap.data() as FirestoreStaffDoc;
      if (data.active !== false) {
        return {
          authorized: true,
          role: data.role === 'admin' ? 'admin' : 'staff',
          source: 'admins',
        };
      }
    }
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return {
        authorized: false,
        role: null,
        source: null,
        offlineError: true,
      };
    }
    if (!isPermissionDeniedError(error)) {
      throw error;
    }
  }

  try {
    // 2. Check email-keyed record in /staffAccounts/{staffKey}
    const staffSnap = await getDoc(doc(db, STAFF_COLLECTION, staffKey));
    if (staffSnap.exists()) {
      const data = staffSnap.data() as FirestoreStaffDoc;
      if (data.active === true && data.email === lowerEmail) {
        return {
          authorized: true,
          role: data.role === 'admin' ? 'admin' : 'staff',
          source: 'staffAccounts',
        };
      }
      return { authorized: false, role: null, source: null };
    }
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return {
        authorized: false,
        role: null,
        source: null,
        offlineError: true,
      };
    }
    if (!isPermissionDeniedError(error)) {
      throw error;
    }
    return { authorized: false, role: null, source: null };
  }

  // 3. First-run bootstrap: Firestore rules allow creating this owner doc ONLY
  // if the verified Auth token matches the provisioned bootstrap owner email.
  // Any non-staff user receives PERMISSION_DENIED from Firestore.
  try {
    await setDoc(doc(db, STAFF_COLLECTION, staffKey), {
      email: lowerEmail,
      role: 'admin',
      active: true,
      addedBy: lowerEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      authorized: true,
      role: 'admin',
      source: 'staffAccounts',
    };
  } catch (error) {
    if (isTransientOfflineError(error)) {
      return {
        authorized: false,
        role: null,
        source: null,
        offlineError: true,
      };
    }
    if (isPermissionDeniedError(error)) {
      return { authorized: false, role: null, source: null };
    }
    throw error;
  }
}

export async function fetchStaffAccounts(): Promise<StaffAccountRecord[]> {
  const q = query(
    collection(db, STAFF_COLLECTION),
    where('role', 'in', ['admin', 'staff']),
    limit(50)
  );

  try {
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => {
        const data = d.data() as FirestoreStaffDoc;
        return {
          id: d.id,
          email: data.email || d.id,
          role: (data.role === 'admin' ? 'admin' : 'staff') as StaffRole,
          active: Boolean(data.active),
          addedBy: data.addedBy || 'System',
          createdAtMs: data.createdAt?.toMillis() ?? 0,
        };
      })
      .sort((a, b) => a.createdAtMs - b.createdAtMs);
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.LIST,
      STAFF_COLLECTION,
      auth.currentUser
    );
  }
}

export async function approveStaffAccount(input: {
  email: string;
  role: StaffRole;
  addedBy: string;
}): Promise<void> {
  const cleanEmail = normalizeEmail(input.email);
  if (!isValidStaffEmail(cleanEmail)) {
    throw new Error('Enter a valid Google email address.');
  }
  const staffKey = emailToStaffKey(cleanEmail);
  const path = `${STAFF_COLLECTION}/${staffKey}`;

  try {
    const existingSnap = await getDoc(doc(db, STAFF_COLLECTION, staffKey));
    if (existingSnap.exists()) {
      await updateDoc(doc(db, STAFF_COLLECTION, staffKey), {
        role: input.role,
        active: true,
        addedBy: normalizeEmail(input.addedBy).slice(0, 128),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, STAFF_COLLECTION, staffKey), {
        email: cleanEmail,
        role: input.role,
        active: true,
        addedBy: normalizeEmail(input.addedBy).slice(0, 128),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path, auth.currentUser);
  }
}

export async function updateStaffAccountStatus(
  staffKey: string,
  updates: { active?: boolean; role?: StaffRole; updatedBy: string }
): Promise<void> {
  const path = `${STAFF_COLLECTION}/${staffKey}`;
  const payload: Record<string, unknown> = {
    addedBy: normalizeEmail(updates.updatedBy).slice(0, 128),
    updatedAt: serverTimestamp(),
  };
  if (typeof updates.active === 'boolean') {
    payload.active = updates.active;
  }
  if (updates.role) {
    payload.role = updates.role;
  }

  try {
    await updateDoc(doc(db, STAFF_COLLECTION, staffKey), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path, auth.currentUser);
  }
}

export async function removeStaffAccount(staffKey: string): Promise<void> {
  const path = `${STAFF_COLLECTION}/${staffKey}`;
  try {
    await deleteDoc(doc(db, STAFF_COLLECTION, staffKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path, auth.currentUser);
  }
}
