import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { apiRequest, getAdminToken, setAdminToken } from '../lib/api.ts';
import type { BlogPost, MediaItem, OfficeBranch, Partner, SiteSettings } from '../types/cqrn.ts';

interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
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
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [site, setSite] = useState<SitePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [auth, setAuth] = useState<AuthState>({
    checked: false,
    authenticated: false,
    username: null,
    setupRequired: false,
    envManaged: false,
  });

  const toast = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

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
        authenticated: boolean;
        username: string | null;
      }>('/api/auth/status', {}, Boolean(token));
      const next: AuthState = {
        checked: true,
        authenticated: data.authenticated,
        username: data.username,
        setupRequired: data.setupRequired,
        envManaged: data.envManaged,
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
      }}
    >
      {children}
      {/* Accessible Toast Region */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0 no-print"
      >
        {toasts.map((item) => {
          const palette =
            item.type === 'success'
              ? 'border-[#16A34A]/30 bg-white text-[#14532D]'
              : item.type === 'error'
                ? 'border-[#DC2626]/30 bg-white text-[#7F1D1D]'
                : 'border-[#0756A5]/25 bg-white text-[#07346B]';
          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg ${palette}`}
            >
              <span className="leading-snug">{item.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== item.id))}
                className="shrink-0 text-xs font-medium opacity-70 hover:opacity-100"
                aria-label="Dismiss notification"
              >
                Close
              </button>
            </div>
          );
        })}
      </div>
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
