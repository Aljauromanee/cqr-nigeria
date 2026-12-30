import { useState } from 'react';
import type { FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { apiRequest, isValidExternalHref } from '../lib/api.ts';

function parseNumbers(raw: string, fallback: string[]): string[] {
  const parsed = raw
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : fallback;
}

const DEFAULT_CALL_NUMBERS = ['+234 706 419 8432', '+234 706 824 2559'];
const DEFAULT_WHATSAPP_NUMBERS = ['+234 803 453 3918', '+234 703 001 7777'];
const DEFAULT_ADDRESS = 'Abuja, Nigeria';

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.95L0 24l6.33-1.66a11.9 11.9 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42Zm-8.46 18.3h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.75.98 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.23c0-5.46 4.44-9.9 9.91-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.88-9.9 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

function XIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
    </svg>
  );
}

function TikTokIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
    </svg>
  );
}

function FacebookIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
    </svg>
  );
}

function LinkedInIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
    </svg>
  );
}

function YouTubeIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-current`} aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
    </svg>
  );
}

function GmailIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M2 7.2V18a1.5 1.5 0 0 0 1.5 1.5H6V11.2L2 7.2Z" />
      <path fill="#34A853" d="M18 19.5h2.5A1.5 1.5 0 0 0 22 18V7.2l-4 4v8.3Z" />
      <path fill="#FBBC04" d="M18 6v5.2l4-4V5.9a1.8 1.8 0 0 0-2.9-1.4L18 6Z" />
      <path fill="#EA4335" d="M6 11.2V6l6 4.5L18 6v5.2l-6 4.5-6-4.5Z" />
      <path fill="#C5221F" d="M2 5.9v1.3l4 4V6L4.9 4.5A1.8 1.8 0 0 0 2 5.9Z" />
    </svg>
  );
}

export function ContactPage() {
  const { site, toast, showPopup } = useSite();
  const [searchParams] = useSearchParams();
  const contact = site?.settings.contact;

  usePageMeta(
    'Contact Us | CQRN',
    'Get in touch with the Centre for Qur’anic Reciters, Nigeria (CQRN) via call, WhatsApp, email, or our Abuja office.',
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [subject, setSubject] = useState(searchParams.get('subject') || '');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const callNumbers = parseNumbers(contact?.phoneNumber || '', DEFAULT_CALL_NUMBERS);
  const whatsappNumbers = parseNumbers(contact?.whatsappNumber || '', DEFAULT_WHATSAPP_NUMBERS);
  const address = (contact?.officialAddress || '').trim() || DEFAULT_ADDRESS;
  const emailAddress = (contact?.emailAddress || '').trim();
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  const mapEmbedUrl = isValidExternalHref(contact?.googleMapsEmbedUrl || '')
    ? contact!.googleMapsEmbedUrl
    : '';

  const socialItems = [
    {
      label: 'X',
      url: isValidExternalHref(contact?.socialLinks?.x || '')
        ? contact!.socialLinks.x
        : 'https://x.com',
      Icon: XIcon,
      brandClass: 'bg-[#000000] text-white',
    },
    {
      label: 'Instagram',
      url: isValidExternalHref(contact?.socialLinks?.instagram || '')
        ? contact!.socialLinks.instagram
        : 'https://www.instagram.com',
      Icon: InstagramIcon,
      brandClass: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#515BD4] text-white',
    },
    {
      label: 'TikTok',
      url: isValidExternalHref(contact?.socialLinks?.tiktok || '')
        ? contact!.socialLinks.tiktok
        : 'https://www.tiktok.com',
      Icon: TikTokIcon,
      brandClass: 'bg-[#010101] text-white ring-1 ring-white/25',
    },
    {
      label: 'Facebook',
      url: isValidExternalHref(contact?.socialLinks?.facebook || '')
        ? contact!.socialLinks.facebook
        : 'https://www.facebook.com',
      Icon: FacebookIcon,
      brandClass: 'bg-[#1877F2] text-white',
    },
    {
      label: 'YouTube',
      url: isValidExternalHref(contact?.socialLinks?.youtube || '')
        ? contact!.socialLinks.youtube
        : 'https://www.youtube.com',
      Icon: YouTubeIcon,
      brandClass: 'bg-[#FF0000] text-white',
    },
    {
      label: 'LinkedIn',
      url: isValidExternalHref(contact?.socialLinks?.linkedin || '')
        ? contact!.socialLinks.linkedin
        : 'https://www.linkedin.com',
      Icon: LinkedInIcon,
      brandClass: 'bg-[#0A66C2] text-white',
    },
  ];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedMsg(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email,
          phoneNumber,
          subject,
          message,
          website,
        }),
      });
      setSubmittedMsg(res.message);
      setFullName('');
      setEmail('');
      setPhoneNumber('');
      setSubject('');
      setMessage('');
      toast('Message sent successfully.', 'success');
      showPopup({
        type: 'success',
        title: 'Message Delivered Successfully',
        message:
          res.message ||
          'Thank you for reaching out to the Centre for Qur’anic Reciters, Nigeria. Our Secretariat will respond promptly.',
        closeLabel: 'Done',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send your message.';
      setErrorMsg(msg);
      toast(msg, 'error');
      showPopup({
        type: 'error',
        title: 'Message Not Sent',
        message: msg,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {/* Compact Hero Section — Custom Image, "CONTACT US", and Real Brand Logo Icons Only */}
      <section className="relative flex min-h-[190px] items-center justify-center overflow-hidden bg-[#07346B] text-white sm:min-h-[220px]">
        <img
          src="/assets/aistudio/image_a3f9da9a.png"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="cqrn-contact-scrim pointer-events-none absolute inset-0"
        />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center justify-center px-4 py-10 text-center sm:px-6 sm:py-12">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(3,12,34,0.8)] sm:text-4xl lg:text-5xl">
            CONTACT US
          </h1>

          {/* Real Brand Media & Contact Logo Icons Only */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-3.5">
            {callNumbers[0] ? (
              <a
                href={`tel:${callNumbers[0].replace(/[^\d+]/g, '')}`}
                aria-label="Call us"
                title={`Call ${callNumbers[0]}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0066FF] text-white shadow-lg ring-2 ring-white/80 transition-transform hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Phone className="h-5 w-5" />
              </a>
            ) : null}

            {whatsappNumbers[0] ? (
              <a
                href={`https://wa.me/${whatsappNumbers[0].replace(/[^\d]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                title={`WhatsApp ${whatsappNumbers[0]}`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg ring-2 ring-white/80 transition-transform hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <WhatsAppIcon className="h-5 w-5" />
              </a>
            ) : null}

            <a
              href={emailAddress ? `mailto:${emailAddress}` : '#contact-form-section'}
              aria-label="Gmail"
              title={emailAddress || 'Send us a message'}
              className="cqrn-brand-white inline-flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-lg ring-2 ring-white/85 transition-transform hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <GmailIcon className="h-5 w-5" />
            </a>

            {socialItems.map(({ label, url, Icon, brandClass }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full shadow-lg ring-2 ring-white/80 transition-transform hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${brandClass}`}
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F7FAFD]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          {/* Customized Official Contact Details */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#0756A5]/12 bg-white p-7 sm:p-8 shadow-xs">
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">
                Direct Channels
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-[#07346B]">
                Official Contact Details
              </h2>

              <div className="mt-6 divide-y divide-[#0756A5]/10 text-sm">
                {/* Address */}
                <div className="flex items-start gap-3.5 py-4 first:pt-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#687586]">Address</p>
                    <a
                      href={mapsSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-semibold text-[#07346B] hover:text-[#0756A5] hover:underline"
                    >
                      {address}
                    </a>
                  </div>
                </div>

                {/* For Call */}
                <div className="flex items-start gap-3.5 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#687586]">For Call</p>
                    <div className="mt-1.5 flex flex-col gap-1.5">
                      {callNumbers.map((num) => (
                        <a
                          key={num}
                          href={`tel:${num.replace(/[^\d+]/g, '')}`}
                          className="font-semibold text-[#0756A5] hover:text-[#07346B] hover:underline tabular-nums"
                        >
                          {num}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* For WhatsApp */}
                <div className="flex items-start gap-3.5 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#25D366]/12 text-[#16A34A]">
                    <WhatsAppIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#687586]">For WhatsApp</p>
                    <div className="mt-1.5 flex flex-col gap-1.5">
                      {whatsappNumbers.map((num) => (
                        <a
                          key={num}
                          href={`https://wa.me/${num.replace(/[^\d]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#15803D] hover:underline tabular-nums"
                        >
                          {num}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Gmail / Email */}
                <div className="flex items-start gap-3.5 py-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EA4335]/10 text-[#DC2626]">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[#687586]">Gmail / Email</p>
                    {emailAddress ? (
                      <a
                        href={`mailto:${emailAddress}`}
                        className="mt-1 inline-block font-semibold text-[#0756A5] hover:underline break-all"
                      >
                        {emailAddress}
                      </a>
                    ) : (
                      <p className="mt-1 text-xs leading-relaxed text-[#687586]">
                        Official Gmail address pending. Add it in Admin Dashboard → Page Management.
                      </p>
                    )}
                  </div>
                </div>

                {/* Working Hours */}
                {contact?.workingHours ? (
                  <div className="flex items-start gap-3.5 py-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                      <Clock className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#687586]">Office Working Hours</p>
                      <p className="mt-1 font-medium text-[#202B3C]">{contact.workingHours}</p>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Icon-Only Social Media Links */}
              <div className="mt-6 border-t border-[#0756A5]/10 pt-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  {socialItems.map(({ label, url, Icon }) => (
                    <a
                      key={label}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0756A5]/15 bg-[#F7FAFD] text-[#07346B] transition-colors hover:border-[#0756A5] hover:bg-[#0756A5] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5]"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {mapEmbedUrl ? (
              <div className="overflow-hidden rounded-xl border border-[#0756A5]/12 bg-white">
                <iframe
                  title="CQRN Official Office Location"
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full border-0"
                />
              </div>
            ) : null}
          </div>

          {/* Contact Form */}
          <div id="contact-form-section" className="lg:col-span-7">
            <div className="rounded-2xl border border-[#0756A5]/12 bg-white p-7 sm:p-9 shadow-xs">
              <h2 className="font-display text-2xl font-bold text-[#07346B]">
                Send a Message
              </h2>
              <p className="mt-2 text-sm text-[#687586]">
                Messages submitted here are delivered directly to the CQRN Administrator Dashboard.
              </p>

              {submittedMsg ? (
                <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#16A34A]/30 bg-[#F0FDF4] p-4 text-sm text-[#14532D]">
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#16A34A]" />
                  <span>{submittedMsg}</span>
                </div>
              ) : null}

              {errorMsg ? (
                <div className="mt-6 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] p-4 text-sm text-[#7F1D1D]">
                  {errorMsg}
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Honeypot */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-semibold text-[#202B3C]">
                      Full Name <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-semibold text-[#202B3C]">
                      Email Address <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-phone" className="block text-sm font-semibold text-[#202B3C]">
                      Phone Number <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+234 ..."
                      className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-subject" className="block text-sm font-semibold text-[#202B3C]">
                      Subject <span className="text-[#DC2626]">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Subject of your inquiry"
                      className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-[#202B3C]">
                    Message <span className="text-[#DC2626]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    minLength={10}
                    rows={6}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message clearly..."
                    className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm text-[#202B3C] focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0756A5] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#07346B] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
