import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, Info, X } from 'lucide-react';
import { apiRequest, getAdminToken, setAdminToken } from '../lib/api.ts';
import type { BlogPost, MediaItem, OfficeBranch, Partner, SiteSettings } from '../types/cqrn.ts';

interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface PopupOptions {
  type?: 'success' | 'error' | 'info';
  title: string;
  message: string;
  reference?: string;
  referenceLabel?: string;
  actionLabel?: string;
  onAction?: () => void;
  closeLabel?: string;
}

interface SitePayload {
  settings: SiteSettings;
  categories: string[];
  latestBlogs: BlogPost[];
  offices: OfficeBranch[];
  partners: Partner[];
  galleryMedia: MediaItem[];
}

interface AuthState {
  checked: boolean;
  authenticated: boolean;
  username: string | null;
  setupRequired: boolean;
  envManaged: boolean;
  hasRecoveryCode: boolean;
}

interface SiteContextValue {
  site: SitePayload | null;
  loading: boolean;
  error: string | null;
  refreshSite: () => Promise<void>;
  auth: AuthState;
  refreshAuth: () => Promise<AuthState>;
  completeLogin: (token: string, username: string) => void;
  logout: () => Promise<void>;
  toast: (message: string, type?: ToastItem['type']) => void;
  showPopup: (options: PopupOptions) => void;
  closePopup: () => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [site, setSite] = useState<SitePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [popup, setPopup] = useState<PopupOptions | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [auth, setAuth] = useState<AuthState>({
    checked: false,
    authenticated: false,
    username: null,
    setupRequired: false,
    envManaged: false,
    hasRecoveryCode: false,
  });

  const toast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const showPopup = useCallback((options: PopupOptions) => {
    setCopiedRef(false);
    setPopup(options);
  }, []);

  const closePopup = useCallback(() => {
    setPopup(null);
    setCopiedRef(false);
  }, []);

  useEffect(() => {
    if (!popup) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closePopup();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [popup, closePopup]);

  const refreshSite = useCallback(async () => {
    try {
      setError(null);
      const data = await apiRequest<SitePayload>('/api/site');
      setSite(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load website content.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async (): Promise<AuthState> => {
    try {
      const token = getAdminToken();
      const data = await apiRequest<{
        setupRequired: boolean;
        envManaged: boolean;
        hasRecoveryCode?: boolean;
        authenticated: boolean;
        username: string | null;
      }>('/api/auth/status', {}, Boolean(token));
      const next: AuthState = {
        checked: true,
        authenticated: data.authenticated,
        username: data.username,
        setupRequired: data.setupRequired,
        envManaged: data.envManaged,
        hasRecoveryCode: Boolean(data.hasRecoveryCode),
      };
      if (!data.authenticated && token) {
        setAdminToken(null);
      }
      setAuth(next);
      return next;
    } catch {
      const fallback: AuthState = {
        checked: true,
        authenticated: false,
        username: null,
        setupRequired: false,
        envManaged: false,
        hasRecoveryCode: false,
      };
      setAuth(fallback);
      return fallback;
    }
  }, []);

  const completeLogin = useCallback((token: string, username: string) => {
    setAdminToken(token);
    setAuth((prev) => ({
      ...prev,
      checked: true,
      authenticated: true,
      username,
      setupRequired: false,
    }));
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' }, true);
    } catch {
      // Ignore logout network error
    }
    setAdminToken(null);
    setAuth((prev) => ({
      ...prev,
      authenticated: false,
      username: null,
    }));
  }, []);

  useEffect(() => {
    void refreshSite();
    void refreshAuth();
  }, [refreshSite, refreshAuth]);

  return (
    <SiteContext.Provider
      value={{
        site,
        loading,
        error,
        refreshSite,
        auth,
        refreshAuth,
        completeLogin,
        logout,
        toast,
        showPopup,
        closePopup,
      }}
    >
      {children}

      {/* Accessible Top-Right Toast Region (clears floating WhatsApp & AI buttons) */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-20 right-4 sm:right-5 z-50 flex w-full max-w-sm flex-col gap-2.5 pl-8 sm:pl-0 no-print"
      >
        {toasts.map((item) => {
          const palette =
            item.type === 'success'
              ? 'border-[#16A34A]/30 bg-white text-[#14532D]'
              : item.type === 'error'
                ? 'border-[#DC2626]/30 bg-white text-[#7F1D1D]'
                : 'border-[#0756A5]/25 bg-white text-[#07346B]';
          const Icon =
            item.type === 'success'
              ? CheckCircle2
              : item.type === 'error'
                ? AlertCircle
                : Info;
          const iconColor =
            item.type === 'success'
              ? 'text-[#16A34A]'
              : item.type === 'error'
                ? 'text-[#DC2626]'
                : 'text-[#0756A5]';
          return (
            <div
              key={item.id}
              className={`animate-cqrn-pop pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-xl ${palette}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
              <span className="flex-1 leading-snug font-medium">{item.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== item.id))}
                className="shrink-0 rounded-md p-0.5 opacity-60 transition-opacity hover:opacity-100"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Centered Confirmation Pop-up Modal */}
      {popup ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cqrn-popup-title"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#07346B]/50 p-4 backdrop-blur-xs no-print"
          onClick={closePopup}
        >
          <div
            className="animate-cqrn-pop relative w-full max-w-md overflow-hidden rounded-2xl border border-[#0756A5]/15 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`h-1.5 w-full ${
                popup.type === 'error'
                  ? 'bg-[#DC2626]'
                  : popup.type === 'info'
                    ? 'bg-[#1684D8]'
                    : 'bg-[#0756A5]'
              }`}
            />
            <button
              type="button"
              onClick={closePopup}
              aria-label="Close popup"
              className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#687586] transition-colors hover:bg-[#EAF4FF] hover:text-[#07346B]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-7 sm:p-8 text-center">
              <div
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
                  popup.type === 'error'
                    ? 'bg-[#FEF2F2] text-[#DC2626]'
                    : popup.type === 'info'
                      ? 'bg-[#EAF4FF] text-[#1684D8]'
                      : 'bg-[#ECFDF5] text-[#059669]'
                }`}
              >
                {popup.type === 'error' ? (
                  <AlertCircle className="h-7 w-7" strokeWidth={1.8} />
                ) : popup.type === 'info' ? (
                  <Info className="h-7 w-7" strokeWidth={1.8} />
                ) : (
                  <CheckCircle2 className="h-7 w-7" strokeWidth={1.8} />
                )}
              </div>

              <h2
                id="cqrn-popup-title"
                className="mt-4 font-display text-xl font-bold text-[#07346B]"
              >
                {popup.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#687586]">{popup.message}</p>

              {popup.reference ? (
                <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-[#0756A5]/20 bg-[#EAF4FF]/65 px-4 py-3 text-left">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-semibold text-[#0756A5]">
                      {popup.referenceLabel || 'Reference Number'}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-sm font-bold text-[#07346B] tabular-nums">
                      {popup.reference}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(popup.reference || '')
                        .then(() => {
                          setCopiedRef(true);
                          window.setTimeout(() => setCopiedRef(false), 2000);
                        })
                        .catch(() => {});
                    }}
                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#0756A5]/25 bg-white px-2.5 text-xs font-semibold text-[#07346B] hover:bg-[#0756A5] hover:text-white transition-colors"
                  >
                    {copiedRef ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedRef ? 'Copied' : 'Copy'}
                  </button>
                </div>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                {popup.actionLabel && popup.onAction ? (
                  <button
                    type="button"
                    onClick={() => {
                      popup.onAction?.();
                      closePopup();
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0756A5] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#07346B]"
                  >
                    {popup.actionLabel}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={closePopup}
                  className={`inline-flex min-h-[42px] items-center justify-center rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
                    popup.actionLabel && popup.onAction
                      ? 'border border-[#0756A5]/25 bg-white text-[#07346B] hover:bg-[#F7FAFD]'
                      : 'bg-[#0756A5] text-white hover:bg-[#07346B]'
                  }`}
                >
                  {popup.closeLabel || 'Done'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return ctx;
}

export function usePageMeta(title: string, description?: string): void {
  useEffect(() => {
    document.title = title;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}
