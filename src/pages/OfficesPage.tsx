import { useState } from 'react';
import {
  Building2,
  Flag,
  Globe2,
  Mail,
  MapPin,
  Phone,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { SafeMediaFrame } from '../components/CqrnBrand.tsx';
import { LocationSelectorModal } from '../components/LocationSelectorModal.tsx';
import { normalizeOfficeType } from '../data/locations.ts';
import type { OfficeBranch, OfficeType } from '../types/cqrn.ts';

function OfficeCard({ office }: { office: OfficeBranch }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-[#0756A5]/15 bg-white">
      <SafeMediaFrame
        src={office.mediaUrl}
        alt={office.name}
        placeholderLabel={office.state || office.name}
        placeholderSublabel={office.officeType}
        icon="office"
        className="aspect-[16/10] w-full rounded-none"
      />
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold text-[#0756A5]">
          {office.officeType} · {office.state}
        </p>
        <h3 className="mt-1 font-display text-lg font-bold text-[#07346B]">{office.name}</h3>
        <div className="mt-4 flex-1 space-y-2 text-sm text-[#687586]">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0756A5]" />
            <span className="text-[#202B3C]/85">{office.address}</span>
          </p>
          {office.representativeName ? (
            <p className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 shrink-0 text-[#0756A5]" />
              <span>{office.representativeName}</span>
            </p>
          ) : null}
          {office.phoneNumber ? (
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#0756A5]" />
              <a
                href={`tel:${office.phoneNumber.replaceAll(/\s+/g, '')}`}
                className="tabular-nums hover:text-[#0756A5]"
              >
                {office.phoneNumber}
              </a>
            </p>
          ) : null}
          {office.email ? (
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-[#0756A5]" />
              <a href={`mailto:${office.email}`} className="break-all hover:text-[#0756A5]">
                {office.email}
              </a>
            </p>
          ) : null}
        </div>
        {office.activitiesSummary ? (
          <p className="mt-4 border-t border-[#0756A5]/10 pt-3 text-xs leading-relaxed text-[#687586]">
            {office.activitiesSummary}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export function OfficesPage() {
  const { site } = useSite();
  const offices = (site?.offices ?? []).map((o) => ({
    ...o,
    officeType: normalizeOfficeType(o.officeType),
  }));

  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | OfficeType>('All');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectorOpenType, setSelectorOpenType] = useState<OfficeType | null>(null);

  usePageMeta(
    'Offices | CQRN',
    'International, National, and State branch offices of the Centre for Qur’anic Reciters, Nigeria (CQRN).',
  );

  function handleSelectType(type: 'All' | OfficeType) {
    if (type === 'All') {
      setFilterType('All');
      setSelectedLocation('');
      setSelectorOpenType(null);
      return;
    }
    if (filterType !== type) {
      setSelectedLocation('');
    }
    setFilterType(type);
    setSelectorOpenType(type);
  }

  const filtered = offices.filter((office) => {
    if (filterType !== 'All' && office.officeType !== filterType) return false;
    if (selectedLocation) {
      const target = selectedLocation.toLowerCase();
      const locMatch =
        office.state.toLowerCase() === target ||
        office.state.toLowerCase().includes(target) ||
        office.address.toLowerCase().includes(target);
      if (!locMatch) return false;
    }
    if (query.trim()) {
      const hay =
        `${office.name} ${office.officeType} ${office.state} ${office.address} ${office.representativeName}`.toLowerCase();
      return hay.includes(query.trim().toLowerCase());
    }
    return true;
  });

  const internationalOffices = filtered.filter((o) => o.officeType === 'International');
  const nationalOffices = filtered.filter((o) => o.officeType === 'National');
  const stateOffices = filtered.filter((o) => o.officeType === 'State');

  const groups: Array<{
    key: OfficeType;
    title: string;
    items: OfficeBranch[];
    icon: typeof Globe2;
  }> = [
    {
      key: 'International',
      title: 'International Offices',
      items: internationalOffices,
      icon: Globe2,
    },
    {
      key: 'National',
      title: 'National Offices',
      items: nationalOffices,
      icon: Flag,
    },
    {
      key: 'State',
      title: 'State Offices',
      items: stateOffices,
      icon: MapPin,
    },
  ];

  const locationLabel =
    filterType === 'International'
      ? 'Continent'
      : filterType === 'National'
        ? 'Country & Capital'
        : 'State';

  return (
    <div>
      {/* Header */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">Global &amp; National Network</p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Offices and Branches
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#EAF4FF]/85">
            The Centre for Qur’anic Reciters, Nigeria (CQRN), operates through International, National, and State structures, promoting its mission and objectives across continents, capital cities, and communities. Select a tier below to filter by continent, country capital, or Nigerian state.
          </p>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 lg:flex-row lg:items-center lg:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#0756A5]/12 bg-[#F7FAFD] p-1">
              {(['All', 'International', 'National', 'State'] as const).map((type) => {
                const isActive = filterType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleSelectType(type)}
                    className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#0756A5] text-white'
                        : 'text-[#687586] hover:text-[#07346B]'
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>

            {filterType !== 'All' ? (
              <div className="flex flex-wrap items-center gap-2">
                {selectedLocation ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#0756A5]/25 bg-[#EAF4FF] px-3 py-1.5 text-xs font-semibold text-[#07346B]">
                    <span>
                      {locationLabel}: {selectedLocation}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedLocation('')}
                      aria-label={`Clear ${locationLabel} filter`}
                      className="rounded p-0.5 text-[#0756A5] hover:bg-white/60"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => setSelectorOpenType(filterType)}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#0756A5]/25 bg-[#F7FAFD] px-3 py-1.5 text-xs font-semibold text-[#0756A5] transition-colors hover:bg-[#EAF4FF]"
                >
                  {selectedLocation ? `Change ${locationLabel}` : `Choose ${locationLabel}`}
                </button>
              </div>
            ) : null}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687586]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search continent, country, capital, state, or office..."
              className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] py-2 pl-9 pr-3 text-sm text-[#202B3C] placeholder:text-[#687586] focus:border-[#0756A5] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          {offices.length === 0 ? (
            <div className="rounded-xl border border-[#0756A5]/15 bg-white p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                <Building2 className="h-6 w-6" strokeWidth={1.7} />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-[#07346B]">
                Verified Office Records Pending Publication
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#687586]">
                CQRN publishes only verified International, National, and State branch addresses, representatives, and contact numbers entered by the administrator. No unverified office records are displayed.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-[#0756A5]/15 bg-white p-10 text-center">
              <p className="font-display text-lg font-semibold text-[#07346B]">
                No matching offices found
              </p>
              <p className="mt-1 text-sm text-[#687586]">
                Try clearing the selected {locationLabel.toLowerCase()}, switching office tier, or adjusting your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilterType('All');
                  setSelectedLocation('');
                  setQuery('');
                }}
                className="mt-4 rounded-lg bg-[#0756A5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#07346B]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-14">
              {groups.map((group) => {
                if (group.items.length === 0) return null;
                const Icon = group.icon;
                return (
                  <div key={group.key}>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                        <Icon className="h-4.5 w-4.5" strokeWidth={1.8} />
                      </span>
                      <h2 className="font-display text-2xl font-bold text-[#07346B]">
                        {group.title}
                      </h2>
                    </div>
                    <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {group.items.map((office) => (
                        <OfficeCard key={office.id} office={office} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <LocationSelectorModal
        open={selectorOpenType !== null}
        officeType={selectorOpenType ?? 'State'}
        selectedValue={selectedLocation}
        allowAll
        onSelect={(val) => setSelectedLocation(val)}
        onClose={() => setSelectorOpenType(null)}
      />
    </div>
  );
}
