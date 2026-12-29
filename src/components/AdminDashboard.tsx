import { signInWithPopup, signOut, onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  Edit3,
  Image as ImageIcon,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  CONDITION_PRESETS,
  formatKes,
  formatSizeChipShort,
  getDefaultSizeModeForCategory,
  inferSizeMode,
  PRODUCT_CATEGORIES,
  SIZE_PRESETS,
  STORE_CONFIG,
  type SizeMode,
  type SizeValue,
  type SneakerCategory,
  type SneakerProduct,
} from '../data/sneakers';
import {
  auth,
  googleProvider,
  uploadShoeImage,
} from '../lib/firebaseAdmin';
import { SocialAccountsPanel } from './SocialAccountsPanel';
import { StaffAccountsPanel } from './StaffAccountsPanel';
import {
  createShoeDrop,
  deleteShoeDrop,
  fetchShoes,
  toggleShoeInStock,
  toggleShoeNewDrop,
  updateShoeDrop,
} from '../lib/shoeRepository';
import {
  verifyCurrentUserStaffAccess,
  type StaffAccessResult,
} from '../lib/staffRepository';

interface AdminDashboardProps {
  onBackToStore: () => void;
}

interface DropFormState {
  name: string;
  colorway: string;
  brand: string;
  priceKes: string;
  category: SneakerCategory;
  condition: string;
  sizeMode: SizeMode;
  availableSizes: SizeValue[];
  isNewArrival: boolean;
  inStock: boolean;
  image: string;
  authenticityNote: string;
}

const DEFAULT_FORM: DropFormState = {
  name: '',
  colorway: '',
  brand: '',
  priceKes: '',
  category: 'Running & Tech',
  condition: '9/10 · Clean',
  sizeMode: 'shoes',
  availableSizes: [40, 41, 42, 43],
  isNewArrival: true,
  inStock: true,
  image: '',
  authenticityNote: '',
};

const SIZE_MODE_OPTIONS: Array<{ mode: SizeMode; label: string }> = [
  { mode: 'shoes', label: 'Shoes (38–45)' },
  { mode: 'tops', label: 'T-Shirts / Tops (XS–XXL)' },
  { mode: 'trousers', label: 'Trousers (28–40)' },
  { mode: 'onesize', label: 'One Size' },
];

export function AdminDashboard({ onBackToStore }: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [verifyingAccess, setVerifyingAccess] = useState(false);
  const [staffAccess, setStaffAccess] = useState<StaffAccessResult>({
    authorized: false,
    role: null,
    source: null,
  });
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [shoes, setShoes] = useState<SneakerProduct[]>([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DropFormState>(DEFAULT_FORM);
  const [customSizeInput, setCustomSizeInput] = useState('');

  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);

      if (!nextUser) {
        setStaffAccess({ authorized: false, role: null, source: null });
        setVerifyingAccess(false);
        setAuthReady(true);
        return;
      }

      setVerifyingAccess(true);
      setAuthError(null);
      try {
        const result = await verifyCurrentUserStaffAccess(nextUser);
        if (!active) return;
        setStaffAccess(result);
        if (result.offlineError) {
          setAuthError(
            'Could not reach Firestore to verify staff access. Check your connection and try again.'
          );
        }
      } catch (err) {
        if (!active) return;
        setStaffAccess({ authorized: false, role: null, source: null });
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Unable to verify staff permissions.'
        );
      } finally {
        if (active) {
          setVerifyingAccess(false);
          setAuthReady(true);
        }
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const isAuthorizedAdmin = staffAccess.authorized && staffAccess.role !== null;

  const recheckStaffAccess = useCallback(async () => {
    if (!user) return;
    try {
      const result = await verifyCurrentUserStaffAccess(user);
      setStaffAccess(result);
    } catch {
      setStaffAccess({ authorized: false, role: null, source: null });
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void recheckStaffAccess();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [user, recheckStaffAccess]);

  const loadInventory = useCallback(async () => {
    setInventoryLoading(true);
    try {
      const items = await fetchShoes();
      setShoes(items);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load inventory.',
      });
    } finally {
      setInventoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || verifyingAccess || !isAuthorizedAdmin) {
      setInventoryLoading(false);
      return;
    }
    void loadInventory();
  }, [authReady, verifyingAccess, isAuthorizedAdmin, loadInventory]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in failed.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleCategoryChange = (nextCategory: SneakerCategory) => {
    const nextMode = getDefaultSizeModeForCategory(nextCategory);
    setForm((prev) => {
      if (!editingId || prev.sizeMode !== nextMode) {
        return {
          ...prev,
          category: nextCategory,
          sizeMode: nextMode,
          availableSizes: [...SIZE_PRESETS[nextMode].options],
        };
      }
      return { ...prev, category: nextCategory };
    });
  };

  const handleSizeModeSwitch = (nextMode: SizeMode) => {
    setForm((prev) => ({
      ...prev,
      sizeMode: nextMode,
      availableSizes: [...SIZE_PRESETS[nextMode].options],
    }));
  };

  const toggleFormSize = (size: SizeValue) => {
    setForm((prev) => {
      const exists = prev.availableSizes.some(
        (s) => String(s) === String(size)
      );
      const nextSizes = exists
        ? prev.availableSizes.filter((s) => String(s) !== String(size))
        : [...prev.availableSizes, size];

      if (prev.sizeMode === 'shoes') {
        nextSizes.sort((a, b) => Number(a) - Number(b));
      }
      return { ...prev, availableSizes: nextSizes };
    });
  };

  const handleAddCustomSize = () => {
    const trimmed = customSizeInput.trim();
    if (!trimmed) return;
    const normalized: SizeValue =
      form.sizeMode === 'shoes' && /^\d+$/.test(trimmed)
        ? Number(trimmed)
        : trimmed.slice(0, 16);

    setForm((prev) => {
      if (prev.availableSizes.some((s) => String(s) === String(normalized))) {
        return prev;
      }
      if (prev.availableSizes.length >= 12) {
        return prev;
      }
      return {
        ...prev,
        availableSizes: [...prev.availableSizes, normalized],
      };
    });
    setCustomSizeInput('');
  };

  const handleImageFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadProgress(0);

    try {
      const url = await uploadShoeImage(file, (pct) => setUploadProgress(pct));
      setForm((prev) => ({ ...prev, image: url }));
      setUploadProgress(null);
    } catch (err) {
      setUploadProgress(null);
      setUploadError(
        err instanceof Error
          ? `Upload failed (${err.message}). You can paste an image URL below instead.`
          : 'Storage upload failed. Paste an image URL below instead.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!form.name.trim()) {
      setFeedback({ type: 'error', text: 'Enter an item name.' });
      return;
    }
    const numericPrice = Number(form.priceKes);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFeedback({ type: 'error', text: 'Enter a valid price in KES.' });
      return;
    }
    if (!form.image.trim()) {
      setFeedback({
        type: 'error',
        text: 'Upload a photo or paste an image URL.',
      });
      return;
    }
    if (form.availableSizes.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Select at least one available size.',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        colorway: form.colorway || 'Standard',
        brand: form.brand || 'Pre-Loved Select',
        category: form.category,
        sizeMode: form.sizeMode,
        priceKes: numericPrice,
        image: form.image,
        imageLabel: 'Actual thrifted photo',
        condition: form.condition.trim().slice(0, 60) || '9/10 · Clean',
        authenticityNote:
          form.authenticityNote ||
          'Thrifted & inspected. Message on WhatsApp to confirm sizing and details.',
        availableSizes: form.availableSizes,
        inStock: form.inStock,
        isNewArrival: form.isNewArrival,
      };

      if (editingId) {
        await updateShoeDrop(editingId, payload);
        setFeedback({ type: 'success', text: `Updated "${form.name}".` });
        setEditingId(null);
      } else {
        await createShoeDrop(payload);
        setFeedback({
          type: 'success',
          text: `Posted "${form.name}" to live storefront.`,
        });
      }
      setForm(DEFAULT_FORM);
      setCustomSizeInput('');
      await loadInventory();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save drop.';
      if (msg.toLowerCase().includes('permission')) {
        void recheckStaffAccess();
      }
      setFeedback({
        type: 'error',
        text: msg,
      });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: SneakerProduct) => {
    const resolvedMode = inferSizeMode(
      item.category,
      item.availableSizes,
      item.sizeMode
    );
    const activeSizes =
      item.availableSizes.length > 0
        ? item.availableSizes
        : item.sizes.filter((s) => s.stock > 0).map((s) => s.size);

    setEditingId(item.id);
    setForm({
      name: item.name,
      colorway: item.colorway,
      brand: item.brand,
      priceKes: String(item.priceKes),
      category: item.category,
      condition: item.condition || '9/10 · Clean',
      sizeMode: resolvedMode,
      availableSizes: activeSizes,
      isNewArrival: item.isNewArrival,
      inStock: item.inStock,
      image: item.image,
      authenticityNote: item.authenticityNote,
    });
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setCustomSizeInput('');
    setUploadError(null);
  };

  const handleToggleStock = async (shoe: SneakerProduct) => {
    setBusyRowId(shoe.id);
    try {
      await toggleShoeInStock(shoe.id, !shoe.inStock);
      await loadInventory();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to toggle stock.';
      if (msg.toLowerCase().includes('permission')) {
        void recheckStaffAccess();
      }
      setFeedback({
        type: 'error',
        text: msg,
      });
    } finally {
      setBusyRowId(null);
    }
  };

  const handleToggleNewDrop = async (shoe: SneakerProduct) => {
    setBusyRowId(shoe.id);
    try {
      await toggleShoeNewDrop(shoe.id, !shoe.isNewArrival);
      await loadInventory();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to toggle New Drop.';
      if (msg.toLowerCase().includes('permission')) {
        void recheckStaffAccess();
      }
      setFeedback({
        type: 'error',
        text: msg,
      });
    } finally {
      setBusyRowId(null);
    }
  };

  const handleDelete = async (shoeId: string) => {
    setBusyRowId(shoeId);
    try {
      await deleteShoeDrop(shoeId);
      if (editingId === shoeId) {
        cancelEdit();
      }
      setConfirmDeleteId(null);
      setFeedback({ type: 'success', text: 'Item removed from live catalog.' });
      await loadInventory();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete item.';
      if (msg.toLowerCase().includes('permission')) {
        void recheckStaffAccess();
      }
      setFeedback({
        type: 'error',
        text: msg,
      });
    } finally {
      setBusyRowId(null);
    }
  };

  const presetSizes = SIZE_PRESETS[form.sizeMode].options;
  const displayedChips: SizeValue[] = [...presetSizes];
  for (const sz of form.availableSizes) {
    if (!displayedChips.some((c) => String(c) === String(sz))) {
      displayedChips.push(sz);
    }
  }

  // 1. Auth & Database Verification Loading Gate
  if (!authReady || verifyingAccess) {
    return (
      <div className="min-h-screen bg-[#0B0914] text-[#FAF7FF] flex items-center justify-center p-6">
        <div className="bg-[#141122] border border-[#2C2446] rounded-xl px-6 py-5 text-sm text-[#C4BDD9]">
          {verifyingAccess
            ? 'Verifying approved staff access...'
            : 'Checking M✕S staff session...'}
        </div>
      </div>
    );
  }

  // 2. Signed-Out Login Gate
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0B0914] text-[#FAF7FF] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#141122] border border-[#2C2446] rounded-xl p-8 space-y-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#FF5E8E]">
              M✕S Staff Portal
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold text-[#FAF7FF]">
              {STORE_CONFIG.brandName} Admin
            </h1>
            <p className="mt-1.5 text-sm text-[#C4BDD9] leading-relaxed">
              Sign in with an approved staff Google account to manage inventory, photos, and storefront settings.
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-rose-950/60 border border-rose-800 rounded-lg text-xs text-rose-200">
              {authError}
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={handleGoogleSignIn}
            className="w-full min-h-[46px] px-4 py-2.5 bg-[#FF5E8E] hover:bg-[#FF79A2] disabled:opacity-60 text-[#0B0914] text-sm font-bold rounded-lg transition-colors cursor-pointer"
          >
            {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
          </button>

          <button
            type="button"
            onClick={onBackToStore}
            className="w-full inline-flex items-center justify-center gap-2 text-sm text-[#C4BDD9] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Storefront</span>
          </button>
        </div>
      </div>
    );
  }

  // 3. Unauthorized Email Gate -> Enforced against Firestore staffAccounts/admins
  if (!isAuthorizedAdmin) {
    return (
      <div className="min-h-screen bg-[#0B0914] text-[#FAF7FF] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#141122] border border-[#2C2446] rounded-xl p-8 space-y-5">
          <div className="w-11 h-11 rounded-lg bg-rose-950/70 border border-rose-800/80 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-5 h-5" aria-hidden="true" />
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-[#FAF7FF]">
              Access Denied — Approved Staff Only
            </h1>
            <p className="mt-2 text-sm text-[#C4BDD9] leading-relaxed">
              Signed in as{' '}
              <span className="font-mono text-[#FAF7FF]">{user.email}</span>. This account is not listed as an active approved staff account in the database.
            </p>
            {authError && (
              <p className="mt-2 text-xs text-rose-300">{authError}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 min-h-[44px] px-4 py-2.5 bg-[#FF5E8E] hover:bg-[#FF79A2] text-[#0B0914] text-sm font-bold rounded-lg transition-colors cursor-pointer"
            >
              Sign Out &amp; Switch Account
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="flex-1 min-h-[44px] px-4 py-2.5 bg-[#0B0914] hover:bg-[#2C2446] border border-[#2C2446] text-[#C4BDD9] text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Return to Store
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Authorized MISFIT SOCIETY Staff/Admin Dashboard
  return (
    <div className="min-h-screen bg-[#0B0914] text-[#FAF7FF]">
      <header className="sticky top-0 z-30 bg-[#0B0914]/95 backdrop-blur-sm border-b border-[#2C2446]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] bg-[#141122] hover:bg-[#2C2446] border border-[#2C2446] rounded-lg text-sm font-medium text-[#FAF7FF] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Storefront</span>
            </button>
            <span className="font-display text-lg font-bold tracking-wide text-[#FAF7FF] truncate">
              M✕S Drop Manager
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs font-mono text-[#C4BDD9]">
              {user.email} · {staffAccess.role === 'admin' ? 'Admin' : 'Staff'}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] bg-[#141122] hover:bg-[#2C2446] border border-[#2C2446] rounded-lg text-sm font-medium text-[#FAF7FF] cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Post New Drop / Edit Form */}
        <section className="lg:col-span-5 bg-[#141122] border border-[#2C2446] rounded-xl p-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#2C2446]">
            <h1 className="font-display text-xl font-bold text-[#FAF7FF]">
              {editingId ? 'Edit Drop' : 'Post New Drop'}
            </h1>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="text-xs font-medium text-[#FF5E8E] hover:underline cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>

          {feedback && (
            <div
              className={`mt-4 p-3 rounded-lg text-xs border ${
                feedback.type === 'success'
                  ? 'bg-[#FF5E8E]/10 border-[#FF5E8E]/40 text-[#FAF7FF]'
                  : 'bg-rose-950/60 border-rose-800 text-rose-200'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="drop-name"
                className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
              >
                Product Name *
              </label>
              <input
                id="drop-name"
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Air Jordan 4 Retro or Misfit Core Tee"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#0B0914] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="drop-colorway"
                  className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
                >
                  Color / Style
                </label>
                <input
                  id="drop-colorway"
                  type="text"
                  value={form.colorway}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, colorway: e.target.value }))
                  }
                  placeholder="e.g. White Cement or Washed Black"
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#0B0914] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
                />
              </div>

              <div>
                <label
                  htmlFor="drop-brand"
                  className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
                >
                  Brand
                </label>
                <input
                  id="drop-brand"
                  type="text"
                  value={form.brand}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, brand: e.target.value }))
                  }
                  placeholder="e.g. Nike, Jordan, M✕S"
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#0B0914] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="drop-price"
                  className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
                >
                  Price (KES) *
                </label>
                <input
                  id="drop-price"
                  type="number"
                  min={1}
                  max={1000000}
                  required
                  value={form.priceKes}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, priceKes: e.target.value }))
                  }
                  placeholder="3500"
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm font-mono text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#0B0914] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E] tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="drop-category"
                  className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
                >
                  Category *
                </label>
                <select
                  id="drop-category"
                  value={form.category}
                  onChange={(e) =>
                    handleCategoryChange(e.target.value as SneakerCategory)
                  }
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] bg-[#0B0914] border border-[#2C2446] rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="drop-condition"
                className="block text-xs font-medium text-[#C4BDD9]"
              >
                Condition Grade *
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CONDITION_PRESETS.map((preset) => {
                  const active = form.condition === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setForm((p) => ({ ...p, condition: preset }))
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2EE6D6]/20 text-[#2EE6D6] border-[#2EE6D6]'
                          : 'bg-[#0B0914] text-[#C4BDD9] border-[#2C2446] hover:border-[#2EE6D6]/60'
                      }`}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
              <input
                id="drop-condition"
                type="text"
                maxLength={60}
                value={form.condition}
                onChange={(e) =>
                  setForm((p) => ({ ...p, condition: e.target.value }))
                }
                placeholder="e.g. Like New · 9.5/10"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#0B0914] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#C4BDD9]">
                  Size Preset &amp; Available Sizes *
                </span>
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        availableSizes: [...displayedChips],
                      }))
                    }
                    className="text-[#C4BDD9] hover:text-[#FF5E8E] underline cursor-pointer"
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({ ...p, availableSizes: [] }))
                    }
                    className="text-[#C4BDD9] hover:text-[#FF5E8E] underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {SIZE_MODE_OPTIONS.map((opt) => {
                  const active = form.sizeMode === opt.mode;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      onClick={() => handleSizeModeSwitch(opt.mode)}
                      className={`px-2.5 py-2 min-h-[38px] text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FF5E8E]/20 text-[#FF5E8E] border-[#FF5E8E]'
                          : 'bg-[#0B0914] text-[#C4BDD9] border-[#2C2446] hover:border-[#FF5E8E]/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div
                className={`grid ${
                  displayedChips.length === 1 ? 'grid-cols-1' : 'grid-cols-4'
                } gap-2`}
              >
                {displayedChips.map((sz) => {
                  const active = form.availableSizes.some(
                    (s) => String(s) === String(sz)
                  );
                  return (
                    <button
                      key={String(sz)}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleFormSize(sz)}
                      className={`min-h-[46px] px-2 rounded-lg text-sm font-mono font-semibold tabular-nums border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FF5E8E] text-[#0B0914] border-[#FF5E8E] font-bold'
                          : 'bg-[#0B0914] text-[#FAF7FF] border-[#2C2446] hover:border-[#FF5E8E]/60'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customSizeInput}
                  onChange={(e) => setCustomSizeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomSize();
                    }
                  }}
                  placeholder="Custom size (e.g. 3XL, 46, 29)"
                  aria-label="Add custom size"
                  className="flex-1 px-3 py-2 min-h-[40px] text-xs text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#0B0914] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSize}
                  className="px-3 py-2 min-h-[40px] bg-[#0B0914] hover:bg-[#2C2446] border border-[#2C2446] text-xs font-semibold text-[#FAF7FF] rounded-lg cursor-pointer whitespace-nowrap"
                >
                  + Add Size
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                role="switch"
                aria-checked={form.isNewArrival}
                onClick={() =>
                  setForm((p) => ({ ...p, isNewArrival: !p.isNewArrival }))
                }
                className="flex items-center justify-between px-3.5 py-2.5 min-h-[44px] bg-[#0B0914] border border-[#2C2446] rounded-lg cursor-pointer"
              >
                <span className="text-sm font-medium text-[#FAF7FF]">
                  Mark as New Drop
                </span>
                <span
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                    form.isNewArrival
                      ? 'bg-[#FF5E8E] justify-end'
                      : 'bg-[#2C2446] justify-start'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full block ${
                      form.isNewArrival ? 'bg-[#0B0914]' : 'bg-white'
                    }`}
                  />
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={form.inStock}
                onClick={() =>
                  setForm((p) => ({ ...p, inStock: !p.inStock }))
                }
                className="flex items-center justify-between px-3.5 py-2.5 min-h-[44px] bg-[#0B0914] border border-[#2C2446] rounded-lg cursor-pointer"
              >
                <span className="text-sm font-medium text-[#FAF7FF]">
                  In Stock
                </span>
                <span
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                    form.inStock
                      ? 'bg-[#FF5E8E] justify-end'
                      : 'bg-[#2C2446] justify-start'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full block ${
                      form.inStock ? 'bg-[#0B0914]' : 'bg-white'
                    }`}
                  />
                </span>
              </button>
            </div>

            {/* Image Upload (Firebase Storage + URL paste fallback) */}
            <div className="space-y-2.5 pt-1">
              <span className="block text-xs font-medium text-[#C4BDD9]">
                Product Photo (Firebase Storage Upload or Image URL) *
              </span>

              <label className="w-full min-h-[44px] px-4 py-2.5 bg-[#0B0914] hover:bg-[#1E1930] border border-dashed border-[#2C2446] rounded-lg flex items-center justify-center gap-2 text-sm font-medium text-[#FAF7FF] cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-[#FF5E8E]" aria-hidden="true" />
                <span>
                  {uploadProgress !== null
                    ? `Uploading photo (${uploadProgress}%)...`
                    : 'Upload photo from phone or laptop'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="sr-only"
                />
              </label>

              {uploadError && (
                <p className="text-xs text-amber-300 leading-relaxed">
                  {uploadError}
                </p>
              )}

              <div>
                <label htmlFor="drop-image-url" className="sr-only">
                  Paste image URL
                </label>
                <input
                  id="drop-image-url"
                  type="text"
                  value={form.image}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, image: e.target.value }))
                  }
                  placeholder="Or paste image URL (https://...)"
                  className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#0B0914] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
                />
              </div>

              {form.image && (
                <div className="aspect-[4/3] w-full max-w-[240px] bg-[#0B0914] border border-[#2C2446] rounded-lg overflow-hidden">
                  <img
                    src={form.image}
                    alt="Product preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="drop-note"
                className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
              >
                Item Note (optional)
              </label>
              <input
                id="drop-note"
                type="text"
                value={form.authenticityNote}
                onChange={(e) =>
                  setForm((p) => ({ ...p, authenticityNote: e.target.value }))
                }
                placeholder="e.g. Heavyweight cotton · True to size"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#0B0914] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
              />
            </div>

            <button
              type="submit"
              disabled={saving || uploadProgress !== null}
              className="w-full min-h-[46px] px-4 py-3 bg-[#FF5E8E] hover:bg-[#FF79A2] disabled:opacity-60 text-[#0B0914] text-sm font-bold rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {editingId ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Posting Drop...' : 'Post New Drop'}</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Right: Live Inventory Manager */}
        <section className="lg:col-span-7 bg-[#141122] border border-[#2C2446] rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2C2446]">
            <div>
              <h2 className="font-display text-xl font-bold text-[#FAF7FF]">
                Live Inventory Manager
              </h2>
              <p className="text-xs text-[#C4BDD9] mt-0.5 tabular-nums">
                {shoes.length} {shoes.length === 1 ? 'item' : 'items'} synced in Firestore
              </p>
            </div>

          </div>

          {inventoryLoading ? (
            <div className="py-12 text-center text-sm text-[#C4BDD9]">
              Loading live inventory...
            </div>
          ) : shoes.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <ImageIcon
                className="w-8 h-8 text-[#9E95B8] mx-auto"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-[#FAF7FF]">
                No drops in Firestore yet.
              </p>
              <p className="text-xs text-[#C4BDD9]">
                Post shoes, T-shirts, trousers, or merch on the left.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#2C2446]">
              {shoes.map((shoe) => {
                const isBusy = busyRowId === shoe.id;
                const sizeText =
                  shoe.availableSizes.map(formatSizeChipShort).join(', ') ||
                  'None';
                return (
                  <div
                    key={shoe.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={shoe.image}
                        alt={shoe.name}
                        referrerPolicy="no-referrer"
                        className="w-20 h-15 rounded-lg object-cover bg-[#0B0914] border border-[#2C2446] shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold text-[#FAF7FF] leading-snug">
                          {shoe.name}
                        </h3>
                        <p className="text-xs text-[#C4BDD9] leading-snug mt-0.5">
                          {shoe.colorway} · {shoe.category}
                        </p>
                        <p className="text-xs font-mono text-[#2EE6D6] leading-snug mt-0.5">
                          {shoe.condition || '9/10 · Clean'}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tabular-nums">
                          <span className="text-[#FFB347] font-semibold">
                            {formatKes(shoe.priceKes)}
                          </span>
                          <span className="text-[#C4BDD9]">{sizeText}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleStock(shoe)}
                        className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          shoe.inStock
                            ? 'bg-[#2EE6D6]/15 border-[#2EE6D6]/50 text-[#2EE6D6] hover:bg-[#2EE6D6]/25'
                            : 'bg-rose-950/60 border-rose-800 text-rose-300 hover:bg-rose-900/60'
                        }`}
                      >
                        {shoe.inStock ? 'In Stock' : 'Sold Out'}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleToggleNewDrop(shoe)}
                        className={`px-3 py-2 min-h-[40px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          shoe.isNewArrival
                            ? 'bg-[#FF5E8E] border-[#FF5E8E] text-[#0B0914] font-bold'
                            : 'bg-[#0B0914] border-[#2C2446] text-[#C4BDD9] hover:border-[#FF5E8E]/60'
                        }`}
                      >
                        {shoe.isNewArrival ? 'New Drop: On' : 'New Drop: Off'}
                      </button>

                      <button
                        type="button"
                        onClick={() => startEdit(shoe)}
                        aria-label={`Edit ${shoe.name}`}
                        className="p-2.5 min-h-[40px] min-w-[40px] bg-[#0B0914] hover:bg-[#2C2446] border border-[#2C2446] rounded-lg text-[#FAF7FF] cursor-pointer inline-flex items-center justify-center"
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                      </button>

                      {confirmDeleteId === shoe.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(shoe.id)}
                            className="px-3 py-2 min-h-[40px] bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-2 min-h-[40px] bg-[#0B0914] border border-[#2C2446] text-[#C4BDD9] text-xs rounded-lg cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(shoe.id)}
                          aria-label={`Delete ${shoe.name}`}
                          className="p-2.5 min-h-[40px] min-w-[40px] bg-[#0B0914] hover:bg-rose-950/60 border border-[#2C2446] hover:border-rose-800 rounded-lg text-[#C4BDD9] hover:text-rose-300 cursor-pointer inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <SocialAccountsPanel />

        {staffAccess.role && (
          <StaffAccountsPanel
            currentUserEmail={user.email ?? ''}
            currentRole={staffAccess.role}
          />
        )}
      </main>
    </div>
  );
}
