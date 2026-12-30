import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';

const CONSENT_STORAGE_KEY = 'cqrn_cookie_consent_v1';

interface CookiePreferences {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  updatedAt: string;
}

function readStoredConsent(): CookiePreferences | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    if (typeof parsed.preferences !== 'boolean' || typeof parsed.analytics !== 'boolean') {
      return null;
    }
    return {
      essential: true,
      preferences: parsed.preferences,
      analytics: parsed.analytics,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

function saveConsent(prefs: CookiePreferences): void {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function openCookieSettings(): void {
  window.dispatchEvent(new CustomEvent('cqrn:open-cookie-settings'));
}

export function CookieConsent() {
  const [bannerVisible, setBannerVisible] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [preferencesAllowed, setPreferencesAllowed] = useState(true);
  const [analyticsAllowed, setAnalyticsAllowed] = useState(false);

  useEffect(() => {
    const existing = readStoredConsent();
    if (existing) {
      setPreferencesAllowed(existing.preferences);
      setAnalyticsAllowed(existing.analytics);
    } else {
      const timer = window.setTimeout(() => setBannerVisible(true), 600);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    function handleOpen() {
      const existing = readStoredConsent();
      if (existing) {
        setPreferencesAllowed(existing.preferences);
        setAnalyticsAllowed(existing.analytics);
      }
      setModalOpen(true);
      setBannerVisible(false);
    }
    window.addEventListener('cqrn:open-cookie-settings', handleOpen);
    return () => window.removeEventListener('cqrn:open-cookie-settings', handleOpen);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setModalOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalOpen]);

  function applyChoice(preferences: boolean, analytics: boolean) {
    saveConsent({
      essential: true,
      preferences,
      analytics,
      updatedAt: new Date().toISOString(),
    });
    setPreferencesAllowed(preferences);
    setAnalyticsAllowed(analytics);
    setBannerVisible(false);
    setModalOpen(false);
  }

  return (
    <>
      {/* Bottom-left Banner (clears bottom-right WhatsApp & AI Assistant buttons) */}
      {bannerVisible && !modalOpen ? (
        <aside
          aria-label="Cookie consent notice"
          className="animate-cqrn-pop fixed right-20 bottom-4 left-4 z-40 max-w-2xl rounded-2xl border border-[#0756A5]/20 bg-white/98 p-5 shadow-2xl backdrop-blur-md sm:right-24 sm:bottom-5 sm:left-5 no-print"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#0756A5]">
              <Cookie className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-sm font-bold text-[#07346B]">
                  Your Privacy &amp; Cookie Choices
                </h2>
                <button
                  type="button"
                  onClick={() => applyChoice(false, false)}
                  aria-label="Dismiss and reject non-essential cookies"
                  className="rounded-md p-0.5 text-[#687586] hover:bg-[#EAF4FF] hover:text-[#07346B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#687586]">
                We use essential cookies to keep this website secure and working smoothly, and optional cookies to remember preferences and improve institutional services. Read our{' '}
                <Link to="/privacy" className="font-semibold text-[#0756A5] hover:underline">
                  Privacy Policy
                </Link>{' '}
                for details.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyChoice(true, true)}
                  className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#0756A5] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#07346B]"
                >
                  Accept All
                </button>
                <button
                  type="button"
                  onClick={() => applyChoice(false, false)}
                  className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-[#0756A5]/25 bg-white px-4 py-1.5 text-xs font-semibold text-[#07346B] transition-colors hover:bg-[#F7FAFD]"
                >
                  Reject Non-Essential
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBannerVisible(false);
                    setModalOpen(true);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#0756A5] transition-colors hover:bg-[#EAF4FF]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Manage Preferences
                </button>
              </div>
            </div>
          </div>
        </aside>
      ) : null}

      {/* Preferences Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-prefs-title"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#07346B]/50 p-4 backdrop-blur-xs no-print"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-cqrn-pop w-full max-w-lg overflow-hidden rounded-2xl border border-[#0756A5]/15 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#0756A5]/10 bg-[#F7FAFD] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#0756A5]" />
                <h2 id="cookie-prefs-title" className="font-display text-base font-bold text-[#07346B]">
                  Cookie Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close cookie preferences"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#687586] hover:bg-[#EAF4FF] hover:text-[#07346B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <p className="text-xs leading-relaxed text-[#687586]">
                Choose which categories of cookies and local storage you permit on the official CQRN website. Strictly necessary cookies cannot be disabled because core security, navigation, and form submissions depend on them.
              </p>

              {/* Essential */}
              <div className="flex items-start justify-between gap-4 rounded-xl border border-[#0756A5]/15 bg-[#EAF4FF]/40 p-4">
                <div>
                  <p className="text-sm font-bold text-[#07346B]">Strictly Necessary</p>
                  <p className="mt-0.5 text-xs text-[#687586]">
                    Enables secure session integrity, candidate registration, donations, and saving your cookie choices.
                  </p>
                </div>
                <span className="shrink-0 pt-0.5 text-xs font-semibold text-[#0756A5]">
                  Always On
                </span>
              </div>

              {/* Preferences */}
              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#0756A5]/12 bg-white p-4 hover:bg-[#F7FAFD]">
                <div>
                  <span className="block text-sm font-bold text-[#07346B]">Preferences &amp; Experience</span>
                  <span className="mt-0.5 block text-xs text-[#687586]">
                    Remembers language hints, selected giving options, and display preferences across visits.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={preferencesAllowed}
                  onChange={(e) => setPreferencesAllowed(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded accent-[#0756A5]"
                />
              </label>

              {/* Analytics */}
              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#0756A5]/12 bg-white p-4 hover:bg-[#F7FAFD]">
                <div>
                  <span className="block text-sm font-bold text-[#07346B]">Anonymous Analytics</span>
                  <span className="mt-0.5 block text-xs text-[#687586]">
                    Helps CQRN understand which pages and resources are most helpful to visitors (never sells data).
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsAllowed}
                  onChange={(e) => setAnalyticsAllowed(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded accent-[#0756A5]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#0756A5]/10 bg-[#F7FAFD] px-6 py-4">
              <button
                type="button"
                onClick={() => applyChoice(false, false)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#0756A5]/25 bg-white px-4 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
              >
                Reject Non-Essential
              </button>
              <button
                type="button"
                onClick={() => applyChoice(preferencesAllowed, analyticsAllowed)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#0756A5]/25 bg-white px-4 text-xs font-semibold text-[#0756A5] hover:bg-[#EAF4FF]"
              >
                Save Preferences
              </button>
              <button
                type="button"
                onClick={() => applyChoice(true, true)}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0756A5] px-4 text-xs font-semibold text-white hover:bg-[#07346B]"
              >
                Accept All
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
