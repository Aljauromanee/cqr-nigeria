import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, MailOpen, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { apiRequest, formatDate, setAdminToken } from '../../lib/api.ts';
import type { ContactMessage } from '../../types/cqrn.ts';
import { useSite } from '../../context/SiteContext.tsx';

export function MessagesModule({ onDataChange }: { onDataChange: () => void }) {
  const { toast } = useSite();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
      const data = await apiRequest<{ messages: ContactMessage[] }>(`/api/messages${qs}`, {}, true);
      setMessages(data.messages);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load messages.', 'error');
    } finally {
      setLoading(false);
    }
  }, [q, toast]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  async function toggleRead(msg: ContactMessage) {
    try {
      await apiRequest(`/api/messages/${msg.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isRead: !msg.isRead }),
      }, true);
      await loadMessages();
      onDataChange();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to update message.', 'error');
    }
  }

  async function deleteMessage(id: string) {
    try {
      await apiRequest(`/api/messages/${id}`, { method: 'DELETE' }, true);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      onDataChange();
      toast('Message deleted.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to delete message.', 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#07346B]">Contact Messages</h2>
          <p className="text-sm text-[#687586]">Read, search, and manage inquiries submitted through /contact.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687586]" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search messages..."
            className="w-full rounded-lg border border-[#0756A5]/20 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#0756A5]/12 bg-white p-8 text-center text-sm text-[#687586]">
          Loading messages...
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-xl border border-[#0756A5]/12 bg-white p-10 text-center text-sm text-[#687586]">
          No contact messages found.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <article
              key={m.id}
              className={`rounded-xl border p-6 ${
                m.isRead
                  ? 'border-[#0756A5]/12 bg-white'
                  : 'border-[#0756A5]/35 bg-[#EAF4FF]/40'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-[#07346B]">
                    {m.subject}
                  </h3>
                  <p className="mt-1 text-xs text-[#687586]">
                    From <span className="font-semibold text-[#202B3C]">{m.fullName}</span> · {m.email} · {m.phoneNumber} · {formatDate(m.createdAt)}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#0756A5]">
                  {m.isRead ? 'Read' : 'Unread'}
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#202B3C]/90 whitespace-pre-wrap">
                {m.message}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#0756A5]/10 pt-3">
                <button
                  type="button"
                  onClick={() => void toggleRead(m)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#0756A5]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
                >
                  <MailOpen className="h-3.5 w-3.5" />
                  Mark as {m.isRead ? 'Unread' : 'Read'}
                </button>
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                  className="rounded-lg border border-[#0756A5]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#0756A5] hover:bg-[#EAF4FF]"
                >
                  Reply via Email
                </a>
                <button
                  type="button"
                  onClick={() => void deleteMessage(m.id)}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg border border-[#DC2626]/20 bg-white px-3 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

interface DeploymentStatus {
  envPasswordConfigured: boolean;
  jwtSecretConfigured: boolean;
  appUrlConfigured: boolean;
  contactInfoConfigured: boolean;
  logoUploaded: boolean;
  heroMediaUploaded: boolean;
  supabaseConfigured?: boolean;
  supabaseConnected?: boolean;
}

export function SettingsModule({
  deploymentStatus,
}: {
  deploymentStatus: DeploymentStatus | null;
}) {
  const { auth, toast, showPopup, completeLogin } = useSite();
  const [newUsername, setNewUsername] = useState(auth.username || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [recoveryPassword, setRecoveryPassword] = useState('');
  const [generatingCode, setGeneratingCode] = useState(false);

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiRequest<{ token: string; username: string }>(
        '/api/auth/password',
        {
          method: 'PATCH',
          body: JSON.stringify({
            currentPassword,
            newPassword,
            newUsername: newUsername.trim() || undefined,
          }),
        },
        true,
      );
      setAdminToken(res.token);
      completeLogin(res.token, res.username);
      setCurrentPassword('');
      setNewPassword('');
      toast('Administrator credentials updated.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to update password.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleGenerateRecoveryCode(e: FormEvent) {
    e.preventDefault();
    setGeneratingCode(true);
    try {
      const res = await apiRequest<{ recoveryCode: string }>(
        '/api/auth/recovery-code',
        {
          method: 'POST',
          body: JSON.stringify({ currentPassword: recoveryPassword }),
        },
        true,
      );
      setRecoveryPassword('');
      showPopup({
        type: 'success',
        title: 'New Recovery Code Generated',
        message:
          'Copy and store this one-time recovery code privately. Previous recovery codes are now invalid.',
        reference: res.recoveryCode,
        referenceLabel: 'One-Time Recovery Code',
        closeLabel: 'Done',
      });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to generate recovery code.', 'error');
    } finally {
      setGeneratingCode(false);
    }
  }

  const checklist = [
    {
      label: 'Official CQRN logo uploaded',
      done: Boolean(deploymentStatus?.logoUploaded),
      hint: 'Upload under Media Library and click Set Logo.',
    },
    {
      label: 'Homepage hero image or video assigned',
      done: Boolean(deploymentStatus?.heroMediaUploaded),
      hint: 'Upload under Media Library and click Set Hero.',
    },
    {
      label: 'Verified official contact details published',
      done: Boolean(deploymentStatus?.contactInfoConfigured),
      hint: 'Update under Page Management.',
    },
    {
      label: 'Production environment password secret set (ADMIN_PASSWORD_HASH)',
      done: Boolean(deploymentStatus?.envPasswordConfigured),
      hint: 'Recommended before publishing publicly (see DEPLOYMENT_GUIDE.md).',
    },
    {
      label: 'Persistent JWT_SECRET configured',
      done: Boolean(deploymentStatus?.jwtSecretConfigured),
      hint: 'Keeps admin sessions valid across server restarts.',
    },
    {
      label: 'APP_URL configured for SEO sitemap & robots.txt',
      done: Boolean(deploymentStatus?.appUrlConfigured),
      hint: 'Set automatically when published on AI Studio / Cloud Run.',
    },
    {
      label: 'Supabase PostgreSQL database connected',
      done: Boolean(deploymentStatus?.supabaseConnected),
      hint: deploymentStatus?.supabaseConfigured
        ? 'Secrets detected, waiting for a successful database check. Restart the server after running supabase/schema.sql.'
        : 'Add SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in Settings → Secrets and restart.',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#07346B]">Settings &amp; Production Readiness</h2>
        <p className="text-sm text-[#687586]">
          Manage administrator security credentials and check production launch requirements.
        </p>
      </div>

      {/* Password Update */}
      <section className="rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <h3 className="font-display text-lg font-bold text-[#07346B]">Administrator Credentials</h3>
        {auth.envManaged ? (
          <p className="mt-2 text-sm text-[#687586]">
            Your administrator login is currently managed by server environment secrets (<code className="font-mono text-xs">ADMIN_USERNAME</code> and <code className="font-mono text-xs">ADMIN_PASSWORD_HASH</code>). Update those secrets in your hosting platform to rotate credentials.
          </p>
        ) : (
          <div className="mt-4 space-y-8">
            <form onSubmit={handleChangePassword} className="max-w-md space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#687586]">Username</label>
                <input
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#687586]">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#687586]">New Password (8+ characters)</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#0756A5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#07346B] disabled:opacity-60"
              >
                {saving ? 'Updating...' : 'Update Credentials'}
              </button>
            </form>

            <form
              onSubmit={handleGenerateRecoveryCode}
              className="max-w-md space-y-3 border-t border-[#0756A5]/10 pt-6"
            >
              <div>
                <h4 className="font-display text-sm font-bold text-[#07346B]">Password Recovery Code</h4>
                <p className="mt-1 text-xs text-[#687586]">
                  Generate a fresh 12-character one-time code for the &ldquo;Forgot Password?&rdquo; form on the login screen.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#687586]">Confirm Current Password</label>
                <input
                  type="password"
                  required
                  value={recoveryPassword}
                  onChange={(e) => setRecoveryPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={generatingCode}
                className="rounded-lg border border-[#0756A5]/25 bg-white px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF] disabled:opacity-60"
              >
                {generatingCode ? 'Generating...' : 'Generate New Recovery Code'}
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Launch Readiness */}
      <section className="rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <h3 className="font-display text-lg font-bold text-[#07346B]">Production Launch Checklist</h3>
        <p className="mt-1 text-xs text-[#687586]">
          See <code className="font-mono">DEPLOYMENT_GUIDE.md</code> in the repository for complete step-by-step publishing instructions.
        </p>
        <ul className="mt-5 divide-y divide-[#0756A5]/10">
          {checklist.map((item) => (
            <li key={item.label} className="flex items-start gap-3 py-3.5 text-sm">
              {item.done ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#15803D]" />
              ) : (
                <ShieldAlert className="h-5 w-5 shrink-0 text-[#D97706]" />
              )}
              <div>
                <p className="font-semibold text-[#202B3C]">{item.label}</p>
                <p className="text-xs text-[#687586]">{item.hint}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
