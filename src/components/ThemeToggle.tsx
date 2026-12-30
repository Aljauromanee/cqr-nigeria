import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export type CqrnTheme = 'white-blue' | 'shiny-dark-blue';

const THEME_STORAGE_KEY = 'cqrn_theme_v1';

function getInitialTheme(): CqrnTheme {
  if (typeof window === 'undefined') return 'shiny-dark-blue';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'white-blue') {
      return 'white-blue';
    }
  } catch {
    // Ignore storage read errors
  }
  return 'shiny-dark-blue';
}

function applyTheme(theme: CqrnTheme): void {
  document.documentElement.dataset.theme = theme;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'shiny-dark-blue' ? '#040E26' : '#0066FF');
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage write errors
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<CqrnTheme>(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const isDarkBlue = theme === 'shiny-dark-blue';
  const nextLabel = isDarkBlue
    ? 'Switch to White & Blue theme'
    : 'Switch to Shiny Dark Blue theme';

  return (
    <button
      type="button"
      onClick={() => setTheme((prev) => (prev === 'white-blue' ? 'shiny-dark-blue' : 'white-blue'))}
      aria-label={nextLabel}
      aria-pressed={isDarkBlue}
      title={nextLabel}
      className={`cqrn-theme-switch inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] ${
        isDarkBlue
          ? 'border-[#38BDF8]/40 bg-[#0D2558] text-[#7DD3FC] shadow-[inset_0_1px_0_rgba(125,211,252,0.28)] hover:bg-[#143375] hover:text-white'
          : 'border-[#0066FF]/22 bg-[#F0F6FF] text-[#0052CC] hover:bg-[#DCEBFF] hover:text-[#0046B8]'
      }`}
    >
      {isDarkBlue ? (
        <Sun className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.9} />
      ) : (
        <Moon className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.9} />
      )}
    </button>
  );
}
