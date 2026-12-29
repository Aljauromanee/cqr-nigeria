import { useState } from 'react';
import { Building2, Mail, MapPin, Phone, Search, UserCheck } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { SafeMediaFrame } from '../components/CqrnBrand.tsx';

export function OfficesPage() {
  const { site } = useSite();
  const offices = site?.offices ?? [];
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'National Headquarters' | 'State Branch'>('All');

  usePageMeta(
    'Offices | CQRN',
    'National Headquarters and verified State Branch Offices of the Centre for Qur’anic Reciters, Nigeria (CQRN).',
  );

  const filtered = offices.filter((office) => {
    if (filterType !== 'All' && office.officeType !== filterType) return false;
    if (query.trim()) {
      const hay = `${office.name} ${office.state} ${office.address} ${office.representativeName}`.toLowerCase();
      return hay.includes(query.trim().toLowerCase());
    }
    return true;
  });

  const headquarters = filtered.filter((o) => o.officeType === 'National Headquarters');
  const branches = filtered.filter((o) => o.officeType === 'State Branch');

  return (
    <div>
      {/* Header */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">National Network</p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Offices and Branches
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#EAF4FF]/85">
            The Centre for Qur’anic Reciters, Nigeria (CQRN), operates through its branches, and national and state-level structures, promoting its mission and objectives across different communities. These branches serve as operational platforms for coordinating activities, strengthening membership, and advancing Qur’anic education and development initiatives.
          </p>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F7FAFD] p-1 border border-[#0756A5]/12">
            {(['All', 'National Headquarters', 'State Branch'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filterType === type
                    ? 'bg-[#0756A5] text-white'
                    : 'text-[#687586] hover:text-[#07346B]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687586]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by state or office..."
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
                CQRN publishes only verified National Headquarters and State Branch addresses, representatives, and contact numbers entered by the administrator. No unverified office records are displayed.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-[#0756A5]/15 bg-white p-10 text-center">
              <p className="font-display text-lg font-semibold text-[#07346B]">
                No matching offices found
              </p>
              <p className="mt-1 text-sm text-[#687586]">
                Try adjusting your search query or office type filter.
              </p>
            </div>
          ) : (
            <div className="space-y-14">
              {headquarters.length > 0 ? (
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#07346B]">
                    National Headquarters
                  </h2>
                  <div className="mt-6 grid grid-cols-1 gap-6">
                    {headquarters.map((office) => (
                      <article
                        key={office.id}
                        className="grid grid-cols-1 overflow-hidden rounded-xl border border-[#0756A5]/15 bg-white lg:grid-cols-12"
                      >
                        <div className="lg:col-span-5">
                          <SafeMediaFrame
                            src={office.mediaUrl}
                            alt={office.name}
                            placeholderLabel={office.name}
                            placeholderSublabel={office.state}
                            icon="office"
                            className="h-full min-h-[240px] w-full rounded-none"
                          />
                        </div>
                        <div className="p-8 lg:col-span-7">
                          <p className="text-xs font-semibold text-[#0756A5]">
                            {office.officeType} · {office.state}
                          </p>
                          <h3 className="mt-2 font-display text-2xl font-bold text-[#07346B]">
                            {office.name}
                          </h3>
                          <div className="mt-5 space-y-2.5 text-sm text-[#202B3C]/90">
                            <p className="flex items-start gap-2.5">
                              <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#0756A5]" />
                              <span>{office.address}</span>
                            </p>
                            {office.representativeName ? (
                              <p className="flex items-center gap-2.5">
                                <UserCheck className="h-4 w-4 shrink-0 text-[#0756A5]" />
                                <span>{office.representativeName}</span>
                              </p>
                            ) : null}
                            {office.phoneNumber ? (
                              <p className="flex items-center gap-2.5">
                                <Phone className="h-4 w-4 shrink-0 text-[#0756A5]" />
                                <a
                                  href={`tel:${office.phoneNumber.replaceAll(/\s+/g, '')}`}
                                  className="hover:text-[#0756A5] tabular-nums"
                                >
                                  {office.phoneNumber}
                                </a>
                              </p>
                            ) : null}
                            {office.email ? (
                              <p className="flex items-center gap-2.5">
                                <Mail className="h-4 w-4 shrink-0 text-[#0756A5]" />
                                <a href={`mailto:${office.email}`} className="hover:text-[#0756A5]">
                                  {office.email}
                                </a>
                              </p>
                            ) : null}
                          </div>
                          {office.activitiesSummary ? (
                            <p className="mt-5 text-sm leading-relaxed text-[#687586]">
                              {office.activitiesSummary}
                            </p>
                          ) : null}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : null}

              {branches.length > 0 ? (
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#07346B]">
                    State Branch Offices
                  </h2>
                  <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {branches.map((office) => (
                      <article
                        key={office.id}
                        className="flex flex-col overflow-hidden rounded-xl border border-[#0756A5]/12 bg-white"
                      >
                        <SafeMediaFrame
                          src={office.mediaUrl}
                          alt={office.name}
                          placeholderLabel={office.state}
                          placeholderSublabel={office.name}
                          icon="office"
                          className="aspect-[16/10] w-full rounded-none"
                        />
                        <div className="flex flex-1 flex-col p-6">
                          <p className="text-xs font-semibold text-[#0756A5]">{office.state}</p>
                          <h3 className="mt-1 font-display text-lg font-bold text-[#07346B]">
                            {office.name}
                          </h3>
                          <div className="mt-4 flex-1 space-y-2 text-sm text-[#687586]">
                            <p className="flex items-start gap-2">
                              <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#0756A5]" />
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
                                  className="hover:text-[#0756A5] tabular-nums"
                                >
                                  {office.phoneNumber}
                                </a>
                              </p>
                            ) : null}
                            {office.email ? (
                              <p className="flex items-center gap-2">
                                <Mail className="h-4 w-4 shrink-0 text-[#0756A5]" />
                                <a href={`mailto:${office.email}`} className="hover:text-[#0756A5] break-all">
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
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
