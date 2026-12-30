import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';

function getInitials(name: string): string {
  const cleaned = name
    .replace(/^(Hon\.|Dr\.|Prof\.|Sheikh|Alh\.|Mallam|Hajia|Engr\.|Barr\.)\s*/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function TrusteeProfilePage() {
  const { slug = '' } = useParams();
  const { site } = useSite();

  const trustees = [...(site?.settings.trustees ?? [])]
    .filter((m) => m.published !== false)
    .sort((a, b) => a.order - b.order);

  const decodedSlug = decodeURIComponent(slug);
  const currentIndex = trustees.findIndex(
    (m) => m.slug === decodedSlug || m.id === decodedSlug,
  );
  const member = currentIndex >= 0 ? trustees[currentIndex] : null;
  const prevMember = currentIndex > 0 ? trustees[currentIndex - 1] : null;
  const nextMember =
    currentIndex >= 0 && currentIndex < trustees.length - 1
      ? trustees[currentIndex + 1]
      : null;

  usePageMeta(
    member ? `${member.name} | Board of Trustees | CQRN` : 'Trustee Profile | CQRN',
    member
      ? `${member.name} — ${member.title}, Board of Trustees, Centre for Qur’anic Reciters, Nigeria (CQRN).`
      : 'Board of Trustees member profile at CQRN.',
  );

  if (!member) {
    return (
      <section className="bg-[#F7FAFD] py-20">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#0756A5]">
            <UserRound className="h-7 w-7" strokeWidth={1.7} />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[#07346B]">
            Trustee Profile Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#687586]">
            The requested Board of Trustees profile could not be found or has been unpublished.
          </p>
          <Link
            to="/board-of-trustees"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0756A5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#07346B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Board of Trustees
          </Link>
        </div>
      </section>
    );
  }

  const isCutoutPortrait = member.mediaUrl === '/assets/aistudio/image_7d1d9841.png';
  const bioParagraphs = member.bio
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div>
      {/* Header Breadcrumb Band */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <Link
            to="/board-of-trustees"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EAF4FF]/85 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Board of Trustees
          </Link>
          <p className="mt-4 text-xs font-semibold tracking-wider text-[#EAF4FF]/75">
            Board of Trustees · Seat {String(currentIndex + 1).padStart(2, '0')} of {String(trustees.length).padStart(2, '0')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {member.name}
          </h1>
          <p className="mt-2 text-base font-medium text-[#EAF4FF]/90">
            {member.title}
          </p>
        </div>
      </section>

      {/* Main Profile Content */}
      <section className="bg-white border-b border-[#0756A5]/10">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Portrait & Quick Record Column */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="overflow-hidden rounded-2xl border border-[#0756A5]/15 bg-[#EAF4FF] cqrn-lattice">
                {member.mediaUrl ? (
                  <div className="aspect-[4/5] w-full">
                    <img
                      src={member.mediaUrl}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className={
                        isCutoutPortrait
                          ? 'h-full w-full object-contain object-bottom pt-5 px-3'
                          : 'h-full w-full object-cover object-top'
                      }
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[4/5] w-full flex-col items-center justify-center p-8 text-center">
                    <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[#0756A5]/20 bg-white font-display text-3xl font-bold text-[#07346B] shadow-sm">
                      {getInitials(member.name)}
                    </div>
                    <p className="mt-5 font-display text-sm font-semibold text-[#07346B]">
                      Official Portrait Pending
                    </p>
                    <p className="mt-1 text-xs text-[#687586]">
                      Upload in Admin Dashboard → Page Management
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD] p-6">
                <h2 className="font-display text-sm font-bold text-[#07346B]">
                  Governance Details
                </h2>
                <dl className="mt-4 space-y-3 text-sm">
                  {member.termLabel ? (
                    <div className="flex items-start gap-2.5">
                      <Calendar className="h-4 w-4 shrink-0 mt-0.5 text-[#0756A5]" />
                      <div>
                        <dt className="text-[11px] font-medium text-[#687586]">Tenure</dt>
                        <dd className="font-medium text-[#202B3C]">{member.termLabel}</dd>
                      </div>
                    </div>
                  ) : null}
                  {member.location ? (
                    <div className="flex items-start gap-2.5">
                      <MapPin className="h-4 w-4 shrink-0 mt-0.5 text-[#0756A5]" />
                      <div>
                        <dt className="text-[11px] font-medium text-[#687586]">Location</dt>
                        <dd className="font-medium text-[#202B3C]">{member.location}</dd>
                      </div>
                    </div>
                  ) : null}
                  {member.email ? (
                    <div className="flex items-start gap-2.5">
                      <Mail className="h-4 w-4 shrink-0 mt-0.5 text-[#0756A5]" />
                      <div>
                        <dt className="text-[11px] font-medium text-[#687586]">Official Email</dt>
                        <dd className="font-medium text-[#0756A5] break-all">
                          <a href={`mailto:${member.email}`} className="hover:underline">
                            {member.email}
                          </a>
                        </dd>
                      </div>
                    </div>
                  ) : null}
                  {member.phone ? (
                    <div className="flex items-start gap-2.5">
                      <Phone className="h-4 w-4 shrink-0 mt-0.5 text-[#0756A5]" />
                      <div>
                        <dt className="text-[11px] font-medium text-[#687586]">Telephone</dt>
                        <dd className="font-medium text-[#202B3C] tabular-nums">
                          <a href={`tel:${member.phone.replaceAll(/\s+/g, '')}`} className="hover:text-[#0756A5]">
                            {member.phone}
                          </a>
                        </dd>
                      </div>
                    </div>
                  ) : null}
                  <div className="flex items-start gap-2.5 pt-2 border-t border-[#0756A5]/10">
                    <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#0756A5]" />
                    <p className="text-xs leading-relaxed text-[#687586]">
                      Member of the Board of Trustees, Centre for Qur’anic Reciters, Nigeria (CQRN).
                    </p>
                  </div>
                </dl>
              </div>
            </aside>

            {/* Full Biography & Responsibilities */}
            <div className="lg:col-span-8 space-y-10">
              {member.isSample ? (
                <div className="rounded-xl border border-[#0756A5]/20 bg-[#EAF4FF]/60 p-4 text-xs leading-relaxed text-[#07346B]">
                  <strong>Sample Profile Notice:</strong> This trustee profile currently contains placeholder structure pending official legal name, portrait, biography, and credentials from the CQRN Administrator Dashboard.
                </div>
              ) : null}

              <div>
                <p className="text-xs font-semibold tracking-wider text-[#0756A5]">
                  Professional Biography
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-[#07346B]">
                  Profile Overview
                </h2>
                <div className="mt-5 space-y-4 text-[15.5px] leading-[1.8] text-[#202B3C]/90 max-w-prose">
                  {bioParagraphs.length > 0 ? (
                    bioParagraphs.map((paragraph, idx) => <p key={idx}>{paragraph}</p>)
                  ) : (
                    <p className="text-[#687586]">
                      Detailed biography for {member.name} will be published shortly through the CQRN Administrator Dashboard.
                    </p>
                  )}
                </div>
              </div>

              {member.qualifications ? (
                <div className="rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD] p-6 sm:p-8">
                  <div className="flex items-center gap-2.5 text-[#07346B]">
                    <GraduationCap className="h-5 w-5 text-[#0756A5]" strokeWidth={1.8} />
                    <h2 className="font-display text-lg font-bold">
                      Qualifications &amp; Background
                    </h2>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#202B3C]/85">
                    {member.qualifications}
                  </p>
                </div>
              ) : null}

              {member.responsibilities && member.responsibilities.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#0756A5]">
                    Board Mandate
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold text-[#07346B]">
                    Key Responsibilities
                  </h2>
                  <ul className="mt-5 space-y-3.5">
                    {member.responsibilities.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#0756A5]" strokeWidth={1.8} />
                        <span className="text-[15px] leading-relaxed text-[#202B3C]/90">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-4 border-t border-[#0756A5]/12 pt-8">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center rounded-lg bg-[#0756A5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#07346B] transition-colors"
                >
                  Contact the Secretariat
                </Link>
                <Link
                  to="/board-of-trustees#certificates"
                  className="inline-flex items-center justify-center rounded-lg border border-[#0756A5]/25 px-5 py-2.5 text-sm font-semibold text-[#07346B] hover:bg-[#EAF4FF] transition-colors"
                >
                  View Registered Certificates
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Previous / Next Trustee Navigation */}
      <section className="bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {prevMember ? (
              <Link
                to={`/board-of-trustees/${encodeURIComponent(prevMember.slug || prevMember.id)}`}
                className="group flex items-center gap-3 rounded-xl border border-[#0756A5]/12 bg-white px-5 py-4 transition-colors hover:border-[#0756A5]/35"
              >
                <ArrowLeft className="h-4 w-4 text-[#0756A5] shrink-0 transition-transform group-hover:-translate-x-0.5" />
                <div>
                  <p className="text-[11px] font-medium text-[#687586]">Previous Trustee</p>
                  <p className="font-display text-sm font-bold text-[#07346B]">{prevMember.name}</p>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {nextMember ? (
              <Link
                to={`/board-of-trustees/${encodeURIComponent(nextMember.slug || nextMember.id)}`}
                className="group flex items-center justify-end gap-3 rounded-xl border border-[#0756A5]/12 bg-white px-5 py-4 text-right transition-colors hover:border-[#0756A5]/35"
              >
                <div>
                  <p className="text-[11px] font-medium text-[#687586]">Next Trustee</p>
                  <p className="font-display text-sm font-bold text-[#07346B]">{nextMember.name}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#0756A5] shrink-0 transition-transform group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <div />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
