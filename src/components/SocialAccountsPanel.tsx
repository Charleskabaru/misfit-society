import {
  Check,
  Edit3,
  ExternalLink,
  Plus,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  addSocialAccount,
  deleteSocialAccount,
  fetchSocialAccounts,
  fetchStoreConfig,
  saveWhatsappOrderNumber,
  SOCIAL_PLATFORMS,
  updateSocialAccount,
  type SocialAccount,
  type SocialPlatform,
} from '../lib/socialRepository';

const PLATFORM_HINTS: Record<SocialPlatform, string> = {
  Instagram: '@chalo_chin or https://instagram.com/chalo_chin',
  Snapchat: '@chalo_chin or https://snapchat.com/add/chalo_chin',
  TikTok: '@chalo_chin or https://tiktok.com/@chalo_chin',
  WhatsApp: '254797282410 or https://whatsapp.com/channel/...',
  Facebook: 'misfitsociety or https://facebook.com/misfitsociety',
  X: '@misfitsociety or https://x.com/misfitsociety',
  YouTube: '@misfitsociety or https://youtube.com/@misfitsociety',
};

export function SocialAccountsPanel() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [whatsappInput, setWhatsappInput] = useState('');
  const [savingWhatsapp, setSavingWhatsapp] = useState(false);

  const [activePlatform, setActivePlatform] = useState<SocialPlatform | null>(
    null
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [urlOrHandle, setUrlOrHandle] = useState('');
  const [displayHandle, setDisplayHandle] = useState('');
  const [savingAccount, setSavingAccount] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const loadSocialData = useCallback(async () => {
    try {
      const [items, cfg] = await Promise.all([
        fetchSocialAccounts(),
        fetchStoreConfig(),
      ]);
      setAccounts(items);
      setWhatsappInput(cfg.whatsappOrderNumber);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load social links.',
      });
    }
  }, []);

  useEffect(() => {
    void loadSocialData();
  }, [loadSocialData]);

  const openPlatformForm = (platform: SocialPlatform) => {
    setEditingId(null);
    setActivePlatform(platform);
    setUrlOrHandle('');
    setDisplayHandle('');
    setFeedback(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const startEditAccount = (account: SocialAccount) => {
    setEditingId(account.id);
    setActivePlatform(account.platform);
    setUrlOrHandle(account.url);
    setDisplayHandle(account.handle);
    setFeedback(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const closeForm = () => {
    setActivePlatform(null);
    setEditingId(null);
    setUrlOrHandle('');
    setDisplayHandle('');
  };

  const handleSaveAccount = async (e: FormEvent) => {
    e.preventDefault();
    if (!activePlatform) return;
    if (!urlOrHandle.trim()) {
      setFeedback({
        type: 'error',
        text: `Enter a ${activePlatform} handle or URL.`,
      });
      return;
    }

    setSavingAccount(true);
    setFeedback(null);
    try {
      if (editingId) {
        await updateSocialAccount(editingId, {
          platform: activePlatform,
          url: urlOrHandle,
          handle: displayHandle,
        });
        setFeedback({
          type: 'success',
          text: `Updated ${activePlatform} account.`,
        });
      } else {
        await addSocialAccount({
          platform: activePlatform,
          url: urlOrHandle,
          handle: displayHandle,
        });
        setFeedback({
          type: 'success',
          text: `Added ${activePlatform} to live storefront.`,
        });
      }
      closeForm();
      await loadSocialData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Failed to save social media account.',
      });
    } finally {
      setSavingAccount(false);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    setFeedback(null);
    try {
      await deleteSocialAccount(id);
      if (editingId === id) closeForm();
      setConfirmDeleteId(null);
      setFeedback({ type: 'success', text: 'Social account removed.' });
      await loadSocialData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error ? err.message : 'Failed to remove account.',
      });
    }
  };

  const handleSaveWhatsapp = async (e: FormEvent) => {
    e.preventDefault();
    const digits = whatsappInput.replace(/[^0-9]/g, '');
    if (digits.length < 7 || digits.length > 20) {
      setFeedback({
        type: 'error',
        text: 'Enter a valid WhatsApp number with country code (e.g. 254797282410).',
      });
      return;
    }

    setSavingWhatsapp(true);
    setFeedback(null);
    try {
      await saveWhatsappOrderNumber(digits);
      setFeedback({
        type: 'success',
        text: 'Updated WhatsApp ordering number across the storefront.',
      });
      await loadSocialData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Failed to save WhatsApp number.',
      });
    } finally {
      setSavingWhatsapp(false);
    }
  };

  return (
    <section className="lg:col-span-12 bg-[#141122] border border-[#2C2446] rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2C2446]">
        <div>
          <h2 className="font-display text-xl font-bold text-[#FAF7FF] flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#FF5E8E]" aria-hidden="true" />
            <span>Social Media &amp; WhatsApp Accounts</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#C4BDD9] mt-1">
            Add social profiles shown on the storefront footer and set your active WhatsApp ordering number.
          </p>
        </div>
        <span className="text-xs font-mono text-[#FFB347] tabular-nums">
          {accounts.length} connected
        </span>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg text-xs border ${
            feedback.type === 'success'
              ? 'bg-[#FF5E8E]/10 border-[#FF5E8E]/40 text-[#FAF7FF]'
              : 'bg-rose-950/60 border-rose-800 text-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Quick-add buttons for every social media platform */}
      <div>
        <span className="block text-xs font-medium text-[#C4BDD9] mb-2.5">
          Add Social Media Account
        </span>
        <div className="flex flex-wrap gap-2.5">
          {SOCIAL_PLATFORMS.map((platform) => {
            const isSelected = activePlatform === platform && !editingId;
            return (
              <button
                key={platform}
                type="button"
                onClick={() => openPlatformForm(platform)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] text-sm font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#FF5E8E] text-[#0B0914] border-[#FF5E8E]'
                    : 'bg-[#0B0914] text-[#FAF7FF] border-[#2C2446] hover:border-[#FF5E8E] hover:text-white'
                }`}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add {platform}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Add / Edit Social Account Form */}
      {activePlatform && (
        <form
          onSubmit={handleSaveAccount}
          className="p-4 bg-[#0B0914] border border-[#2C2446] rounded-xl space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-[#FAF7FF]">
              {editingId
                ? `Edit ${activePlatform} Account`
                : `Connect ${activePlatform} Account`}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close social account form"
              className="p-1.5 text-[#C4BDD9] hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="social-url-input"
                className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
              >
                {activePlatform} Profile URL or Handle *
              </label>
              <input
                ref={inputRef}
                id="social-url-input"
                type="text"
                required
                value={urlOrHandle}
                onChange={(e) => setUrlOrHandle(e.target.value)}
                placeholder={PLATFORM_HINTS[activePlatform]}
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#141122] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
              />
            </div>

            <div>
              <label
                htmlFor="social-handle-input"
                className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
              >
                Display Label / Handle (optional)
              </label>
              <input
                id="social-handle-input"
                type="text"
                value={displayHandle}
                onChange={(e) => setDisplayHandle(e.target.value)}
                placeholder="e.g. @chalo_chin"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#141122] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={savingAccount}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] bg-[#FF5E8E] hover:bg-[#FF79A2] disabled:opacity-60 text-[#0B0914] text-sm font-bold rounded-lg cursor-pointer"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>
                {savingAccount
                  ? 'Saving...'
                  : editingId
                  ? 'Save Changes'
                  : `Save ${activePlatform} Account`}
              </span>
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2.5 min-h-[42px] bg-[#141122] border border-[#2C2446] text-[#C4BDD9] hover:text-white text-sm font-medium rounded-lg cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Connected Social Accounts List */}
        <div className="lg:col-span-7 space-y-2.5">
          <span className="block text-xs font-medium text-[#C4BDD9]">
            Connected Storefront Accounts
          </span>
          {accounts.length === 0 ? (
            <div className="p-4 bg-[#0B0914] border border-[#2C2446] rounded-lg text-xs text-[#C4BDD9]">
              No custom accounts saved yet. Default Instagram, Snapchat, and TikTok links are shown on the storefront until overridden here.
            </div>
          ) : (
            <div className="divide-y divide-[#2C2446] border border-[#2C2446] rounded-lg bg-[#0B0914]">
              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[#FAF7FF]">
                      <span>{acc.platform}</span>
                      <span aria-hidden="true" className="text-[#6D6589]">
                        ·
                      </span>
                      <span className="font-mono text-xs text-[#FFB347] break-all">
                        {acc.handle}
                      </span>
                    </div>
                    <p className="text-xs text-[#C4BDD9] break-all mt-0.5">
                      {acc.url}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={acc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${acc.platform}`}
                      className="p-2 min-h-[38px] min-w-[38px] bg-[#141122] hover:bg-[#2C2446] border border-[#2C2446] rounded-lg text-[#FAF7FF] inline-flex items-center justify-center"
                    >
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => startEditAccount(acc)}
                      aria-label={`Edit ${acc.platform}`}
                      className="p-2 min-h-[38px] min-w-[38px] bg-[#141122] hover:bg-[#2C2446] border border-[#2C2446] rounded-lg text-[#FAF7FF] cursor-pointer inline-flex items-center justify-center"
                    >
                      <Edit3 className="w-4 h-4" aria-hidden="true" />
                    </button>

                    {confirmDeleteId === acc.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteAccount(acc.id)}
                          className="px-2.5 py-1.5 min-h-[38px] bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Remove
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 min-h-[38px] bg-[#141122] border border-[#2C2446] text-[#C4BDD9] text-xs rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(acc.id)}
                        aria-label={`Delete ${acc.platform}`}
                        className="p-2 min-h-[38px] min-w-[38px] bg-[#141122] hover:bg-rose-950/60 border border-[#2C2446] hover:border-rose-800 rounded-lg text-[#C4BDD9] hover:text-rose-300 cursor-pointer inline-flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* WhatsApp Business Ordering Number */}
        <form
          onSubmit={handleSaveWhatsapp}
          className="lg:col-span-5 p-4 bg-[#0B0914] border border-[#2C2446] rounded-lg space-y-3"
        >
          <div>
            <label
              htmlFor="whatsapp-order-number"
              className="block text-xs font-semibold text-[#FAF7FF]"
            >
              WhatsApp Ordering Number
            </label>
            <p className="text-xs text-[#C4BDD9] mt-0.5">
              Used by every &ldquo;Order on WhatsApp&rdquo; button on the store (digits with country code, no +).
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="whatsapp-order-number"
              type="tel"
              value={whatsappInput}
              onChange={(e) => setWhatsappInput(e.target.value)}
              placeholder="254797282410"
              className="flex-1 px-3.5 py-2 min-h-[42px] text-sm font-mono text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#141122] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
            />
            <button
              type="submit"
              disabled={savingWhatsapp}
              className="px-4 py-2 min-h-[42px] bg-[#FF5E8E] hover:bg-[#FF79A2] disabled:opacity-60 text-[#0B0914] text-xs font-bold rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              {savingWhatsapp ? 'Saving...' : 'Save Number'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
