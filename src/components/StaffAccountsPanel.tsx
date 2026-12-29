import { ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  approveStaffAccount,
  fetchStaffAccounts,
  isValidStaffEmail,
  normalizeEmail,
  removeStaffAccount,
  updateStaffAccountStatus,
  type StaffAccountRecord,
  type StaffRole,
} from '../lib/staffRepository';

interface StaffAccountsPanelProps {
  currentUserEmail: string;
  currentRole: StaffRole;
}

export function StaffAccountsPanel({
  currentUserEmail,
  currentRole,
}: StaffAccountsPanelProps) {
  const [records, setRecords] = useState<StaffAccountRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [roleInput, setRoleInput] = useState<StaffRole>('staff');
  const [submitting, setSubmitting] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const isManager = currentRole === 'admin';

  const loadStaff = useCallback(async () => {
    if (!isManager) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const items = await fetchStaffAccounts();
      setRecords(items);
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Unable to load approved staff accounts.',
      });
    } finally {
      setLoading(false);
    }
  }, [isManager]);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const handleAddStaff = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const cleanEmail = normalizeEmail(emailInput);
    if (!isValidStaffEmail(cleanEmail)) {
      setFeedback({
        type: 'error',
        text: 'Enter a valid Google email address (e.g. staff@gmail.com).',
      });
      return;
    }

    setSubmitting(true);
    try {
      await approveStaffAccount({
        email: cleanEmail,
        role: roleInput,
        addedBy: currentUserEmail,
      });
      setEmailInput('');
      setRoleInput('staff');
      setFeedback({
        type: 'success',
        text: `Approved ${cleanEmail} as ${roleInput === 'admin' ? 'Admin' : 'Staff'}.`,
      });
      await loadStaff();
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not approve staff account.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const activeAdminCount = records.filter(
    (r) => r.active && r.role === 'admin'
  ).length;

  const handleToggleActive = async (record: StaffAccountRecord) => {
    if (record.role === 'admin' && record.active && activeAdminCount <= 1) {
      setFeedback({
        type: 'error',
        text: 'Cannot pause the last active admin account.',
      });
      return;
    }
    setBusyKey(record.id);
    setFeedback(null);
    try {
      await updateStaffAccountStatus(record.id, {
        active: !record.active,
        updatedBy: currentUserEmail,
      });
      await loadStaff();
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not update staff access status.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleDelete = async (record: StaffAccountRecord) => {
    if (record.role === 'admin' && record.active && activeAdminCount <= 1) {
      setFeedback({
        type: 'error',
        text: 'Cannot remove the last active admin account.',
      });
      return;
    }
    setBusyKey(record.id);
    setFeedback(null);
    try {
      await removeStaffAccount(record.id);
      setConfirmDeleteKey(null);
      setFeedback({
        type: 'success',
        text: `Removed ${record.email} from approved staff.`,
      });
      await loadStaff();
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not remove staff account.',
      });
    } finally {
      setBusyKey(null);
    }
  };

  if (!isManager) {
    return (
      <section className="lg:col-span-12 bg-[#141122] border border-[#2C2446] rounded-xl p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="w-5 h-5 text-[#2EE6D6] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h2 className="font-display text-lg font-bold text-[#FAF7FF]">
              Staff Access Level: Inventory Staff
            </h2>
            <p className="text-xs sm:text-sm text-[#C4BDD9] mt-1">
              You are signed in as approved staff ({currentUserEmail}). Only Admin accounts can add or remove other staff members.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="lg:col-span-12 bg-[#141122] border border-[#2C2446] rounded-xl p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2C2446]">
        <div>
          <h2 className="font-display text-xl font-bold text-[#FAF7FF] flex items-center gap-2">
            <ShieldCheck
              className="w-5 h-5 text-[#2EE6D6]"
              aria-hidden="true"
            />
            <span>Approved Staff Accounts</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#C4BDD9] mt-1">
            Only approved Google accounts listed in the database can sign in to{' '}
            <code className="font-mono text-[#FFB347]">#admin</code> or modify store data. Enforced by Firestore security rules.
          </p>
        </div>
        <span className="text-xs font-mono text-[#FFB347] tabular-nums">
          {records.filter((r) => r.active).length} active
        </span>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg text-xs border ${
            feedback.type === 'success'
              ? 'bg-[#2EE6D6]/10 border-[#2EE6D6]/40 text-[#FAF7FF]'
              : 'bg-rose-950/60 border-rose-800 text-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAddStaff}
          className="lg:col-span-5 p-4 bg-[#0B0914] border border-[#2C2446] rounded-xl space-y-4"
        >
          <h3 className="font-display text-base font-semibold text-[#FAF7FF]">
            Approve New Staff Email
          </h3>

          <div>
            <label
              htmlFor="staff-email-input"
              className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
            >
              Google Account Email *
            </label>
            <input
              id="staff-email-input"
              type="email"
              required
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="teammate@gmail.com"
              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] placeholder:text-[#9E95B8] bg-[#141122] border border-[#2C2446] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
            />
          </div>

          <div>
            <label
              htmlFor="staff-role-select"
              className="block text-xs font-medium text-[#C4BDD9] mb-1.5"
            >
              Permission Level
            </label>
            <select
              id="staff-role-select"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value as StaffRole)}
              className="w-full px-3.5 py-2.5 min-h-[44px] text-sm text-[#FAF7FF] bg-[#141122] border border-[#2C2446] rounded-lg cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FF5E8E]"
            >
              <option value="staff">Staff (Inventory &amp; Store Links)</option>
              <option value="admin">
                Admin (Full Access + Manage Staff)
              </option>
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] px-4 py-2.5 bg-[#FF5E8E] hover:bg-[#FF79A2] disabled:opacity-60 text-[#0B0914] text-sm font-bold rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Approving...' : 'Approve Staff Account'}</span>
          </button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          <span className="block text-xs font-medium text-[#C4BDD9]">
            Database Staff Roster
          </span>

          {loading ? (
            <div className="p-4 bg-[#0B0914] border border-[#2C2446] rounded-lg text-xs text-[#C4BDD9]">
              Loading approved staff accounts...
            </div>
          ) : records.length === 0 ? (
            <div className="p-4 bg-[#0B0914] border border-[#2C2446] rounded-lg text-xs text-[#C4BDD9]">
              No staff records found yet. Approve an email on the left to add staff.
            </div>
          ) : (
            <div className="divide-y divide-[#2C2446] border border-[#2C2446] rounded-lg bg-[#0B0914]">
              {records.map((record) => {
                const isSelf =
                  normalizeEmail(record.email) ===
                  normalizeEmail(currentUserEmail);
                const isLastActiveAdmin =
                  record.role === 'admin' &&
                  record.active &&
                  activeAdminCount <= 1;
                const isProtected = isSelf || isLastActiveAdmin;
                const isBusy = busyKey === record.id;
                return (
                  <div
                    key={record.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-[#FAF7FF] break-all">
                          {record.email}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#FFB347]">
                          {record.role}
                        </span>
                        {!record.active && (
                          <span className="font-mono text-[11px] text-rose-400">
                            Paused
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#C4BDD9] mt-0.5 break-all">
                        Approved by {record.addedBy}
                      </p>
                    </div>

                    {!isProtected ? (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleActive(record)}
                          className={`px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            record.active
                              ? 'bg-[#2EE6D6]/15 border-[#2EE6D6]/50 text-[#2EE6D6] hover:bg-[#2EE6D6]/25'
                              : 'bg-[#141122] border-[#2C2446] text-[#C4BDD9] hover:border-[#FF5E8E]'
                          }`}
                        >
                          {record.active ? 'Active' : 'Paused'}
                        </button>

                        {confirmDeleteKey === record.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDelete(record)}
                              className="px-2.5 py-1.5 min-h-[38px] bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="px-2 py-1.5 min-h-[38px] bg-[#141122] border border-[#2C2446] text-[#C4BDD9] text-xs rounded-lg cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(record.id)}
                            aria-label={`Remove ${record.email}`}
                            className="p-2 min-h-[38px] min-w-[38px] bg-[#141122] hover:bg-rose-950/60 border border-[#2C2446] hover:border-rose-800 rounded-lg text-[#C4BDD9] hover:text-rose-300 cursor-pointer inline-flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] font-mono text-[#2EE6D6] shrink-0">
                        {isSelf ? 'Current session' : 'Protected admin'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
