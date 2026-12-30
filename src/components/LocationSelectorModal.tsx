import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Flag, Globe2, MapPin, Search, X } from 'lucide-react';
import { COUNTRY_CAPITALS, WORLD_CONTINENTS } from '../data/locations.ts';
import type { LocationOption } from '../data/locations.ts';
import { NIGERIAN_STATES } from '../types/cqrn.ts';
import type { OfficeType } from '../types/cqrn.ts';

const STATE_OPTIONS: LocationOption[] = NIGERIAN_STATES.map((st) => ({
  value: st,
  label: st,
  subtitle: st === 'FCT (Abuja)' ? 'Federal Capital Territory' : 'Nigeria — State Office',
}));

export function LocationSelectorModal({
  open,
  officeType,
  selectedValue,
  allowAll = false,
  onSelect,
  onClose,
}: {
  open: boolean;
  officeType: OfficeType;
  selectedValue: string;
  allowAll?: boolean;
  onSelect: (value: string) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setSearch('');
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const options = useMemo<LocationOption[]>(() => {
    if (officeType === 'International') return WORLD_CONTINENTS;
    if (officeType === 'National') return COUNTRY_CAPITALS;
    return STATE_OPTIONS;
  }, [officeType]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.subtitle.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q),
    );
  }, [options, search]);

  if (!open) return null;

  const heading =
    officeType === 'International'
      ? 'Select Continent'
      : officeType === 'National'
        ? 'Select Country & Capital City'
        : 'Select State (Nigeria)';

  const placeholder =
    officeType === 'International'
      ? 'Search continent (e.g., Africa, Asia, Europe)...'
      : officeType === 'National'
        ? 'Search country or capital (e.g., Nigeria, Abuja, Riyadh)...'
        : 'Search Nigerian state (e.g., Kano, Lagos, Kaduna)...';

  const Icon =
    officeType === 'International' ? Globe2 : officeType === 'National' ? Flag : MapPin;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cqrn-location-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#020817]/70 p-4 backdrop-blur-sm no-print"
      onClick={onClose}
    >
      <div
        className="animate-cqrn-pop flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#0756A5]/25 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#0756A5]/12 bg-[#EAF4FF]/60 px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0756A5] text-white">
              <Icon className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div className="min-w-0">
              <h2
                id="cqrn-location-modal-title"
                className="font-display text-lg font-bold text-[#07346B] truncate"
              >
                {heading}
              </h2>
              <p className="text-xs text-[#687586]">
                {officeType} offices · {filtered.length} of {options.length} available
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close selector"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#687586] transition-colors hover:bg-[#EAF4FF] hover:text-[#07346B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Search Bar */}
        <div className="border-b border-[#0756A5]/10 bg-white px-6 py-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0756A5]" />
            <input
              ref={inputRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={placeholder}
              className="w-full rounded-xl border border-[#0756A5]/25 bg-[#F7FAFD] py-2.5 pl-10 pr-4 text-sm text-[#202B3C] placeholder:text-[#687586] focus:border-[#0756A5] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Options Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {allowAll && !search.trim() ? (
            <button
              type="button"
              onClick={() => {
                onSelect('');
                onClose();
              }}
              className={`mb-4 flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                selectedValue === ''
                  ? 'border-[#0756A5] bg-[#EAF4FF] text-[#07346B]'
                  : 'border-[#0756A5]/15 bg-[#F7FAFD] text-[#202B3C] hover:border-[#0756A5]/40'
              }`}
            >
              <span>Show All {officeType} Offices</span>
              {selectedValue === '' ? <Check className="h-4 w-4 text-[#0756A5]" /> : null}
            </button>
          ) : null}

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD] p-8 text-center">
              <p className="font-display text-sm font-bold text-[#07346B]">
                No matches for &ldquo;{search}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#687586]">
                Try clearing the search bar or entering a different name.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {filtered.map((opt) => {
                const active = selectedValue === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onSelect(opt.value);
                      onClose();
                    }}
                    className={`flex items-start justify-between gap-2 rounded-xl border px-4 py-3 text-left transition-colors ${
                      active
                        ? 'border-[#0756A5] bg-[#EAF4FF] text-[#07346B]'
                        : 'border-[#0756A5]/15 bg-white text-[#202B3C] hover:border-[#0756A5]/45 hover:bg-[#EAF4FF]/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block font-display text-sm font-bold text-[#07346B] truncate">
                        {opt.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#687586] truncate">
                        {opt.subtitle}
                      </span>
                    </div>
                    {active ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0756A5]" /> : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
