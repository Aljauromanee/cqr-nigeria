import type { Partner } from '../types/cqrn.ts';
import { isValidExternalHref } from '../lib/api.ts';

export function PartnerLogoMarquee({
  partners,
  heading = 'Verified Institutional Partners',
  subtitle = 'Official partner logos managed exclusively by CQRN administrators.',
}: {
  partners: Partner[];
  heading?: string;
  subtitle?: string;
}) {
  const logoPartners = partners.filter((p) => p.published !== false && Boolean(p.logoUrl?.trim()));
  const textOnlyPartners = partners.filter((p) => p.published !== false && !p.logoUrl?.trim());

  if (logoPartners.length === 0 && textOnlyPartners.length === 0) {
    return null;
  }

  // Repeat items enough so the track feels full and loops seamlessly right-to-left (-50%)
  const repeatCount =
    logoPartners.length === 1
      ? 6
      : logoPartners.length === 2
        ? 4
        : logoPartners.length <= 4
          ? 2
          : 1;
  const baseSequence = Array.from({ length: repeatCount }, () => logoPartners).flat();
  const trackItems = [...baseSequence, ...baseSequence];

  return (
    <div className="mt-10">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-display text-base font-bold text-[#07346B]">{heading}</h3>
          <p className="mt-0.5 text-xs text-[#687586]">{subtitle}</p>
        </div>
      </div>

      {logoPartners.length > 0 ? (
        <div
          className="cqrn-marquee mt-5 rounded-2xl border border-[#0756A5]/15 bg-[#F7FAFD] py-5"
          aria-label="Partner organizations logo marquee"
        >
          <div className="cqrn-marquee-track px-3">
            {trackItems.map((partner, idx) => {
              const hasValidLink = isValidExternalHref(partner.websiteUrl);
              const isDuplicate = idx >= baseSequence.length;
              const tile = (
                <div
                  className="cqrn-partner-tile group flex h-24 w-48 shrink-0 flex-col items-center justify-center rounded-xl border border-[#0756A5]/15 bg-white px-5 py-3 shadow-sm transition-transform duration-200 hover:-translate-y-0.5"
                  title={partner.name}
                >
                  <img
                    src={partner.logoUrl}
                    alt={isDuplicate ? '' : `${partner.name} logo`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="max-h-12 w-auto max-w-[140px] object-contain"
                  />
                  <span className="mt-2 max-w-full truncate text-[11px] font-semibold text-[#07346B]">
                    {partner.name}
                  </span>
                </div>
              );

              if (hasValidLink) {
                return (
                  <a
                    key={`${partner.id}-${idx}`}
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isDuplicate ? -1 : undefined}
                    aria-hidden={isDuplicate ? true : undefined}
                    className="shrink-0 focus:outline-none focus:ring-2 focus:ring-[#38BDF8] focus:ring-offset-2 rounded-xl"
                  >
                    {tile}
                  </a>
                );
              }

              return (
                <div
                  key={`${partner.id}-${idx}`}
                  aria-hidden={isDuplicate ? true : undefined}
                  className="shrink-0"
                >
                  {tile}
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {textOnlyPartners.length > 0 ? (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {textOnlyPartners.map((partner) => {
            const hasValidLink = isValidExternalHref(partner.websiteUrl);
            return (
              <div
                key={partner.id}
                className="flex flex-col justify-between rounded-xl border border-[#0756A5]/12 bg-white p-5"
              >
                <div>
                  <p className="text-xs text-[#687586]">{partner.category}</p>
                  <p className="mt-1 font-display text-sm font-bold text-[#07346B]">
                    {partner.name}
                  </p>
                  {partner.description ? (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#687586]">
                      {partner.description}
                    </p>
                  ) : null}
                </div>
                {hasValidLink ? (
                  <a
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 text-xs font-semibold text-[#0756A5] hover:underline"
                  >
                    Visit website
                  </a>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
