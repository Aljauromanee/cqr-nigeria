import { ShieldCheck } from 'lucide-react';
import type { RegisteredCertificate } from '../types/cqrn.ts';

interface SampleCertificateCardProps {
  certificate: RegisteredCertificate;
  compact?: boolean;
}

export function SampleCertificateCard({
  certificate,
  compact = true,
}: SampleCertificateCardProps) {
  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden bg-white select-none ${
        compact ? 'aspect-[4/3] p-5' : 'min-h-[420px] p-8 sm:p-12'
      }`}
    >
      {/* Subtle double hairline institutional border */}
      <div
        className={`pointer-events-none absolute border border-[#07346B]/30 ${
          compact ? 'inset-2.5' : 'inset-4 sm:inset-5'
        }`}
      />
      <div
        className={`pointer-events-none absolute border border-[#0756A5]/20 ${
          compact ? 'inset-3.5' : 'inset-6 sm:inset-7'
        }`}
      />

      {/* Corner ornamental geometric ticks */}
      <div className="pointer-events-none absolute top-0 right-0 h-20 w-20 bg-[#EAF4FF]/60 [clip-path:polygon(100%_0,0_0,100%_100%)]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-20 w-20 bg-[#EAF4FF]/60 [clip-path:polygon(0_100%,0_0,100%_100%)]" />

      {/* Diagonal SAMPLE watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <span
          className={`-rotate-24 font-display font-bold uppercase tracking-[0.28em] text-[#0756A5]/[0.09] ${
            compact ? 'text-3xl sm:text-4xl' : 'text-5xl sm:text-7xl'
          }`}
        >
          SAMPLE
        </span>
      </div>

      {/* Header */}
      <div className="relative z-10 text-center">
        <div className="mx-auto flex items-center justify-center gap-1.5 text-[#0756A5]">
          <ShieldCheck className={compact ? 'h-4 w-4' : 'h-6 w-6'} strokeWidth={1.7} />
          <span
            className={`font-semibold uppercase tracking-[0.18em] text-[#0756A5] ${
              compact ? 'text-[9px]' : 'text-[11px]'
            }`}
          >
            Sample Document Preview
          </span>
        </div>
        <p
          className={`mt-1 font-arabic font-bold leading-[1.7] text-[#07346B] ${
            compact ? 'text-xs' : 'text-lg'
          }`}
          dir="rtl"
          lang="ar"
        >
          مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا
        </p>
        <p
          className={`font-display font-semibold uppercase tracking-[0.12em] text-[#687586] ${
            compact ? 'text-[8px]' : 'text-[11px]'
          }`}
        >
          Centre for Qur’anic Reciters, Nigeria
        </p>
      </div>

      {/* Body */}
      <div className="relative z-10 my-auto py-3 text-center">
        <h4
          className={`mx-auto font-display font-bold leading-snug text-[#07346B] ${
            compact ? 'max-w-[90%] text-sm line-clamp-2' : 'max-w-xl text-2xl sm:text-3xl'
          }`}
        >
          {certificate.title || 'Official Institutional Certificate'}
        </h4>
        <div className="mx-auto my-2 h-px w-16 bg-[#0756A5]/30" />
        <p
          className={`text-[#687586] ${
            compact ? 'text-[10px] line-clamp-1' : 'text-sm mt-2'
          }`}
        >
          {certificate.issuingAuthority || 'Issuing Authority Pending Official Upload'}
        </p>
        {!compact && certificate.description ? (
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#202B3C]/80">
            {certificate.description}
          </p>
        ) : null}
      </div>

      {/* Footer reference line */}
      <div
        className={`relative z-10 flex items-center justify-between border-t border-[#0756A5]/15 pt-2 font-mono text-[#687586] ${
          compact ? 'text-[9px] px-2' : 'text-xs px-4 pt-4'
        }`}
      >
        <span className="truncate tabular-nums">
          REF: {certificate.registrationNumber || 'PENDING'}
        </span>
        <span className="shrink-0 ml-2">
          {certificate.issueDate || 'Sample Copy'}
        </span>
      </div>
    </div>
  );
}
