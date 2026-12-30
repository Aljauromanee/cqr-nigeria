import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  ExternalLink,
  FileText,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { SafeMediaFrame } from '../components/CqrnBrand.tsx';
import { SampleCertificateCard } from '../components/SampleCertificateCard.tsx';
import type { RegisteredCertificate } from '../types/cqrn.ts';
import { isValidExternalHref } from '../lib/api.ts';

function isSafeCertificateHref(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/api/uploads/') || url.startsWith('/assets/aistudio/')) return true;
  return isValidExternalHref(url);
}

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Hon\.|Dr\.|Prof\.|Sheikh|Alh\.|Mallam|Hajia|Engr\.|Barr\.)\s*/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function BoardOfTrusteesPage() {
  const { site } = useSite();
  const trustees = [...(site?.settings.trustees ?? [])]
    .filter((m) => m.published !== false)
    .sort((a, b) => a.order - b.order);
  const certificates = (site?.settings.certificates ?? []).filter((c) => c.published !== false);
  const [previewCert, setPreviewCert] = useState<RegisteredCertificate | null>(null);

  usePageMeta(
    'Board of Trustees & Registered Certificates | CQRN',
    'Official Board of Trustees and registered certificates of the Centre for Qur’anic Reciters, Nigeria (CQRN).',
  );

  return (
    <div>
      {/* Page Header */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">
            Our Profile · Governance &amp; Registration
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Board of Trustees
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EAF4FF]/85">
            Meet the ten-member Board of Trustees providing stewardship, institutional oversight, and governance for the Centre for Qur’anic Reciters, Nigeria (CQRN), alongside our registered certificates.
          </p>
        </div>
      </section>

      {/* Board of Trustees — 10 Members Grid */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">
                Custodians &amp; Stewardship
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#07346B] sm:text-3xl">
                Members of the Board of Trustees
              </h2>
            </div>
            <p className="text-xs text-[#687586] tabular-nums">
              {trustees.length} {trustees.length === 1 ? 'Member' : 'Members'} · Managed from Admin Dashboard
            </p>
          </div>

          {trustees.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {trustees.map((member, index) => {
                const isCutoutPortrait = member.mediaUrl === '/assets/aistudio/image_7d1d9841.png';
                const memberHref = `/board-of-trustees/${encodeURIComponent(member.slug || member.id)}`;

                return (
                  <article
                    key={member.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD] transition-colors hover:border-[#0756A5]/30"
                  >
                    <Link
                      to={memberHref}
                      className="block relative aspect-[4/4] w-full overflow-hidden bg-[#EAF4FF] cqrn-lattice focus-visible:outline-2 focus-visible:outline-[#0756A5]"
                    >
                      {member.mediaUrl ? (
                        <img
                          src={member.mediaUrl}
                          alt={member.name}
                          referrerPolicy="no-referrer"
                          className={
                            isCutoutPortrait
                              ? 'h-full w-full object-contain object-bottom pt-3 px-2 transition-transform duration-300 group-hover:scale-[1.03]'
                              : 'h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]'
                          }
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#0756A5]/20 bg-white font-display text-xl font-bold text-[#07346B] shadow-xs">
                            {getInitials(member.name)}
                          </div>
                          <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-[#687586]">
                            <UserRound className="h-3 w-3 text-[#0756A5]" />
                            Seat {String(index + 1).padStart(2, '0')}
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-5">
                      <p className="font-mono text-[11px] text-[#687586] tabular-nums">
                        {member.isSample ? `Trustee ${String(index + 1).padStart(2, '0')} · Sample Profile` : `Trustee ${String(index + 1).padStart(2, '0')}`}
                      </p>
                      <h3 className="mt-1.5 font-display text-[17px] font-bold leading-snug text-[#07346B]">
                        {member.name}
                      </h3>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-[#0756A5]">
                        {member.title}
                      </p>

                      <div className="mt-auto pt-5">
                        <Link
                          to={memberHref}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#0756A5]/25 bg-white px-4 py-2.5 text-xs font-semibold text-[#07346B] whitespace-nowrap transition-colors hover:border-[#0756A5] hover:bg-[#0756A5] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0756A5]"
                        >
                          Read More
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-[#0756A5]/15 bg-[#F7FAFD] px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                <Users className="h-6 w-6" strokeWidth={1.7} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#07346B]">
                Board of Trustees Records Pending Publication
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#687586]">
                CQRN displays officially confirmed names, titles, biographies, and portraits of the Board of Trustees entered through the Administrator Dashboard under Page Management.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Registered Certificates */}
      <section id="certificates" className="scroll-mt-24 bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">
                Official Documentation
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#07346B] sm:text-3xl">
                Registered Certificates
              </h2>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#687586]">
              <ShieldCheck className="h-4 w-4 text-[#0756A5]" />
              Controlled and uploaded from Admin Dashboard
            </p>
          </div>

          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#687586]">
            Official certificates of registration and institutional authorization issued to the Centre for Qur’anic Reciters, Nigeria (CQRN) are uploaded and controlled from the Administrator Dashboard. Entries labeled Sample indicate layout previews awaiting official scanned documents.
          </p>

          {certificates.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {certificates.map((cert) => {
                const safeHref = isSafeCertificateHref(cert.fileUrl);
                const showSampleCard = !safeHref;

                return (
                  <article
                    key={cert.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-[#0756A5]/15 bg-white"
                  >
                    {showSampleCard ? (
                      <button
                        type="button"
                        onClick={() => setPreviewCert(cert)}
                        className="block w-full border-b border-[#0756A5]/10 text-left transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-[#0756A5]"
                      >
                        <SampleCertificateCard certificate={cert} compact />
                      </button>
                    ) : cert.fileType === 'image' ? (
                      <button
                        type="button"
                        onClick={() => setPreviewCert(cert)}
                        className="block w-full border-b border-[#0756A5]/10 text-left focus-visible:outline-2 focus-visible:outline-[#0756A5]"
                      >
                        <SafeMediaFrame
                          src={cert.fileUrl}
                          alt={cert.title}
                          placeholderLabel={cert.title}
                          icon="book"
                          className="aspect-[4/3] w-full rounded-none"
                          imgClassName="h-full w-full object-contain bg-[#F7FAFD] p-2"
                        />
                      </button>
                    ) : (
                      <div className="flex aspect-[4/3] flex-col items-center justify-center border-b border-[#0756A5]/10 bg-[#EAF4FF] cqrn-lattice p-6 text-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-[#0756A5]/15 bg-white text-[#0756A5] shadow-xs">
                          <FileText className="h-6 w-6" strokeWidth={1.7} />
                        </div>
                        <p className="mt-3 font-display text-sm font-semibold text-[#07346B]">
                          PDF Certificate Document
                        </p>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                      {cert.isSample ? (
                        <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0756A5]">
                          Sample Certificate · Replace in Admin
                        </p>
                      ) : null}
                      <h3 className="mt-1 font-display text-base font-bold text-[#07346B]">
                        {cert.title}
                      </h3>
                      <dl className="mt-3 space-y-1.5 text-xs text-[#687586]">
                        {cert.issuingAuthority ? (
                          <div>
                            <dt className="inline font-semibold text-[#202B3C]">Issued by: </dt>
                            <dd className="inline">{cert.issuingAuthority}</dd>
                          </div>
                        ) : null}
                        {cert.registrationNumber ? (
                          <div>
                            <dt className="inline font-semibold text-[#202B3C]">Ref / Reg No.: </dt>
                            <dd className="inline font-mono tabular-nums">{cert.registrationNumber}</dd>
                          </div>
                        ) : null}
                        {cert.issueDate ? (
                          <div>
                            <dt className="inline font-semibold text-[#202B3C]">Date: </dt>
                            <dd className="inline">{cert.issueDate}</dd>
                          </div>
                        ) : null}
                      </dl>
                      {cert.description ? (
                        <p className="mt-3 text-xs leading-relaxed text-[#687586]">
                          {cert.description}
                        </p>
                      ) : null}

                      <div className="mt-auto pt-5">
                        <div className="flex flex-wrap items-center gap-4 border-t border-[#0756A5]/10 pt-3">
                          {(showSampleCard || cert.fileType === 'image') ? (
                            <button
                              type="button"
                              onClick={() => setPreviewCert(cert)}
                              className="text-xs font-semibold text-[#0756A5] hover:underline"
                            >
                              {showSampleCard ? 'Preview Sample' : 'View Full Certificate'}
                            </button>
                          ) : null}
                          {safeHref ? (
                            <a
                              href={cert.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#07346B] hover:text-[#0756A5]"
                            >
                              Open Document
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-[#0756A5]/15 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                <Award className="h-6 w-6" strokeWidth={1.7} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#07346B]">
                Registered Certificates Pending Upload
              </h3>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#687586]">
                Scanned copies or PDF records of CQRN’s official registration certificates will be displayed here once uploaded through the Media Library and published under Page Management.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal for Certificate Preview */}
      {previewCert ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewCert.title}
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-4xl overflow-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#0756A5]/10 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#07346B]">
                  {previewCert.title}
                </h3>
                {previewCert.registrationNumber ? (
                  <p className="font-mono text-xs text-[#687586] tabular-nums">
                    {previewCert.registrationNumber}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                aria-label="Close certificate preview"
                className="rounded-lg border border-[#0756A5]/15 p-1.5 text-[#07346B] hover:bg-[#EAF4FF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex justify-center rounded-xl border border-[#0756A5]/10 bg-[#F7FAFD] p-3">
              {isSafeCertificateHref(previewCert.fileUrl) ? (
                <img
                  src={previewCert.fileUrl}
                  alt={previewCert.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-auto rounded object-contain"
                />
              ) : (
                <SampleCertificateCard certificate={previewCert} compact={false} />
              )}
            </div>
            {previewCert.isSample ? (
              <p className="mt-3 text-center text-xs text-[#687586]">
                This is a sample layout preview. Upload the verified certificate image or PDF through the Administrator Dashboard to replace it.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
