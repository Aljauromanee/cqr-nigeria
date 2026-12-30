import { Building2, Image as ImageIcon, Sprout, Briefcase, HeartHandshake, BookOpen } from 'lucide-react';
import { useState } from 'react';

/**
 * Official CQRN emblem fallback (geometric institutional crest in CQRN brand colors).
 * Replaced automatically when the administrator uploads the official organization logo.
 */
export function CqrnEmblem({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#07346B" />
      <rect x="3" y="3" width="58" height="58" rx="11" stroke="#1684D8" strokeWidth="1.5" strokeOpacity="0.55" />
      {/* Eight-point subtle geometric frame */}
      <path
        d="M32 10L38.2 18.2L48.5 18.5L47.8 28.8L54 36L46.5 42.2L44.5 52L34.8 49.5L26 53.5L21 44.8L11.5 41.2L14.5 31.4L10 22.8L19.5 19.2L24.5 11L32 10Z"
        fill="#0756A5"
        fillOpacity="0.55"
      />
      {/* Open Qur'an stylised book icon */}
      <path
        d="M17 24.5C22.5 22.8 28 24.2 32 27.5C36 24.2 41.5 22.8 47 24.5V41.5C41.5 39.8 36 41.2 32 44.5C28 41.2 22.5 39.8 17 41.5V24.5Z"
        fill="#FFFFFF"
      />
      <path d="M32 27.5V44.5" stroke="#0756A5" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M21 30.2C24 29.5 27 30.1 29.3 31.6" stroke="#1684D8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M43 30.2C40 29.5 37 30.1 34.7 31.6" stroke="#1684D8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21 35.2C24 34.5 27 35.1 29.3 36.6" stroke="#1684D8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M43 35.2C40 34.5 37 35.1 34.7 36.6" stroke="#1684D8" strokeWidth="1.5" strokeLinecap="round" />
      {/* Top star diamond */}
      <path d="M32 13L35 17L32 21L29 17L32 13Z" fill="#EAF4FF" />
    </svg>
  );
}

export const DEFAULT_CQRN_LOGO_URL = '/assets/aistudio/cqr-nigeria-Logol__1__94b3514f.png';

export function CqrnLogo({
  logoUrl,
  sizeClass = 'h-11 w-11',
  alt = 'مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا - Centre for Qur’anic Reciters, Nigeria logo',
}: {
  logoUrl?: string;
  sizeClass?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = logoUrl || DEFAULT_CQRN_LOGO_URL;

  if (resolvedSrc && !failed) {
    return (
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} cqrn-logo-frame rounded-lg object-contain bg-white p-0.5 border border-[#0066FF]/15`}
      />
    );
  }
  return <CqrnEmblem className={sizeClass} />;
}

export function BrandedMediaPlaceholder({
  label,
  sublabel,
  icon = 'media',
  variant = 'light',
  className = 'aspect-[16/10] w-full',
}: {
  label: string;
  sublabel?: string;
  icon?: 'media' | 'agriculture' | 'trade' | 'humanitarian' | 'office' | 'book';
  variant?: 'light' | 'dark';
  className?: string;
}) {
  const IconComp =
    icon === 'agriculture'
      ? Sprout
      : icon === 'trade'
        ? Briefcase
        : icon === 'humanitarian'
          ? HeartHandshake
          : icon === 'office'
            ? Building2
            : icon === 'book'
              ? BookOpen
              : ImageIcon;

  if (variant === 'dark') {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#07346B] cqrn-lattice-dark p-6 text-center ${className}`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-[#EAF4FF] mb-4">
          <IconComp className="h-7 w-7" strokeWidth={1.6} />
        </div>
        <p className="font-display text-sm font-semibold text-white tracking-wide">{label}</p>
        {sublabel ? (
          <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#EAF4FF]/75">{sublabel}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-[#0756A5]/15 bg-[#EAF4FF] cqrn-lattice p-6 text-center ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#0756A5]/15 bg-white text-[#0756A5] mb-3 shadow-xs">
        <IconComp className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <p className="font-display text-sm font-semibold text-[#07346B]">{label}</p>
      {sublabel ? (
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#687586]">{sublabel}</p>
      ) : null}
    </div>
  );
}

export function SafeMediaFrame({
  src,
  type = 'image',
  alt,
  placeholderLabel,
  placeholderSublabel,
  icon = 'media',
  variant = 'light',
  className = 'aspect-[16/10] w-full',
  imgClassName = 'h-full w-full object-cover',
}: {
  src?: string;
  type?: '' | 'image' | 'video';
  alt: string;
  placeholderLabel: string;
  placeholderSublabel?: string;
  icon?: 'media' | 'agriculture' | 'trade' | 'humanitarian' | 'office' | 'book';
  variant?: 'light' | 'dark';
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <BrandedMediaPlaceholder
        label={placeholderLabel}
        sublabel={placeholderSublabel}
        icon={icon}
        variant={variant}
        className={className}
      />
    );
  }

  if (type === 'video') {
    return (
      <div className={`overflow-hidden rounded-xl bg-[#07346B] ${className}`}>
        <video
          src={src}
          controls
          playsInline
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-xl bg-[#EAF4FF] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
}
