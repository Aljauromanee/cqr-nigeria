import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { PARTNER_CATEGORIES } from '../types/cqrn.ts';
import { SafeMediaFrame } from '../components/CqrnBrand.tsx';
import { PartnerLogoMarquee } from '../components/PartnerLogoMarquee.tsx';

export function AboutPage() {
  const { site } = useSite();
  const settings = site?.settings;
  const partners = site?.partners ?? [];
  const galleryMedia = site?.galleryMedia ?? [];
  const leadership = settings?.leadership ?? [];

  usePageMeta(
    'About Us | CQRN',
    'History, founder, vision, mission, objectives, and core values of the Centre for Qur’anic Reciters, Nigeria (CQRN).',
  );

  const paragraphs = settings?.aboutParagraphs ?? [
    'Founded in August 2008 by Khalifa Sheikh Ishaq Rabiu, the Centre for Qur’anic Reciters, Nigeria (CQRN) was established with the vision of bringing together memorizers of the Holy Qur’an and Qur’anic organizations under one unified platform, working towards a common purpose and shared objectives.',
    'The Centre was established to promote unity, cooperation, and the advancement of Qur’anic education and memorization in Nigeria. It seeks to provide a common voice for Qur’anic reciters and organizations while strengthening the role of Qur’anic institutions in contemporary society.',
    'Through its activities and initiatives, the Centre aims to modernize and promote the Tsangaya system of Qur’anic education, addressing outdated practices and challenges associated with the system, particularly the culture of street begging. It is committed to reforming and strengthening the system through structured learning, improved welfare, institutional collaboration, and sustainable development.',
    'The Centre continues to pursue its vision of preserving the values of Qur’anic education while adapting its practices to meet the needs and realities of modern society.',
  ];

  return (
    <div>
      {/* Page Header */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">
            Institutional Profile · Founded {settings?.foundedYear || 'August 2008'}
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            About the Centre
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EAF4FF]/85">
            Learn about our establishment, founding vision, mission, objectives, and ongoing commitment to Qur’anic education and Tsangaya reform in Nigeria.
          </p>
        </div>
      </section>

      {/* History & Founder */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-[#0756A5]">
              History and Establishment
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#07346B] sm:text-3xl">
              Centre for Qur’anic Reciters, Nigeria
            </h2>
            <div className="mt-6 space-y-5 text-[15.5px] leading-[1.75] text-[#202B3C]/90 max-w-prose">
              {paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-5">
            <div className="rounded-xl border border-[#0756A5]/15 bg-[#F7FAFD] p-8">
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">
                Founder &amp; Institutional Record
              </p>
              <dl className="mt-5 divide-y divide-[#0756A5]/12 text-sm">
                <div className="py-3.5">
                  <dt className="text-xs font-medium text-[#687586]">Organization Name</dt>
                  <dd className="mt-1 font-display font-semibold text-[#07346B]">
                    {settings?.organizationName || 'Centre for Qur’anic Reciters, Nigeria'}
                  </dd>
                </div>
                <div className="py-3.5">
                  <dt className="text-xs font-medium text-[#687586]">Acronym</dt>
                  <dd className="mt-1 font-mono font-medium text-[#07346B]">
                    {settings?.shortName || 'CQRN'}
                  </dd>
                </div>
                <div className="py-3.5">
                  <dt className="text-xs font-medium text-[#687586]">Founded</dt>
                  <dd className="mt-1 font-semibold text-[#07346B]">
                    {settings?.foundedYear || 'August 2008'}
                  </dd>
                </div>
                <div className="py-3.5">
                  <dt className="text-xs font-medium text-[#687586]">Founder</dt>
                  <dd className="mt-1 font-semibold text-[#07346B]">
                    {settings?.founderName || 'Khalifa Sheikh Ishaq Rabiu'}
                  </dd>
                </div>
                <div className="py-3.5">
                  <dt className="text-xs font-medium text-[#687586]">Primary Focus</dt>
                  <dd className="mt-1 leading-relaxed text-[#202B3C]/85">
                    Uniting Qur’anic memorizers and organizations, advancing Qur’anic education, and reforming the Tsangaya system.
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0756A5] hover:text-[#07346B]"
                >
                  View our services
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Heritage & Tsangaya Tradition */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
          <div className="border-t border-[#0756A5]/10 pt-14">
            <p className="text-xs font-semibold tracking-wider text-[#0756A5]">
              Heritage &amp; Reform
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#07346B] sm:text-3xl">
              Preserving Qur’anic Tradition While Modernizing Tsangaya Learning
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              <figure className="overflow-hidden rounded-2xl border border-[#0756A5]/12 bg-[#F7FAFD]">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src="/assets/aistudio/image_1d761166.png"
                    alt="Traditional courtyard Qur’anic learning circle with teacher and young students writing on wooden slates"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <figcaption className="p-5">
                  <p className="font-display text-sm font-bold text-[#07346B]">
                    Generational Transmission of Qur’anic Knowledge
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#687586]">
                    Rooted in centuries of dedicated recitation, scholarship, and teacher-student mentorship across communities.
                  </p>
                </figcaption>
              </figure>

              <figure className="overflow-hidden rounded-2xl border border-[#0756A5]/12 bg-[#F7FAFD]">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src="/assets/aistudio/image_f02038c7.png"
                    alt="West African Tsangaya students reciting from traditional wooden Allo slates"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <figcaption className="p-5">
                  <p className="font-display text-sm font-bold text-[#07346B]">
                    Strengthening the Tsangaya System
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#687586]">
                    CQRN advances dignity, structured curricula, improved student welfare, and sustainable institutional support.
                  </p>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="border-b border-[#0756A5]/10 bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-xl border border-[#0756A5]/12 bg-white p-8">
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Direction</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#07346B]">Vision</h2>
              <p className="mt-4 text-base leading-relaxed text-[#202B3C]/90">
                {settings?.vision}
              </p>
            </div>
            <div className="rounded-xl border border-[#0756A5]/12 bg-white p-8">
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Mandate</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#07346B]">Mission</h2>
              <p className="mt-4 text-base leading-relaxed text-[#202B3C]/90">
                {settings?.mission}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Objectives & Core Values */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Strategic Purpose</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#07346B] sm:text-3xl">
                Organizational Objectives
              </h2>
              <ul className="mt-6 space-y-4">
                {(settings?.objectives ?? []).map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#0756A5]" strokeWidth={1.8} />
                    <span className="text-[15px] leading-relaxed text-[#202B3C]/90">{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Principles</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#07346B] sm:text-3xl">
                Core Values
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(settings?.coreValues ?? []).map((value, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD] p-5"
                  >
                    <h3 className="font-display text-sm font-bold text-[#07346B]">{value.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#687586]">
                      {value.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Structure (Admin-Managed) */}
      <section className="border-b border-[#0756A5]/10 bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Governance</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#07346B] sm:text-3xl">
            Leadership and Organizational Structure
          </h2>
          {leadership.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {leadership.map((member) => (
                <article
                  key={member.id}
                  className="overflow-hidden rounded-xl border border-[#0756A5]/12 bg-white"
                >
                  <SafeMediaFrame
                    src={member.mediaUrl}
                    alt={member.name}
                    placeholderLabel={member.name}
                    placeholderSublabel="Official portrait pending upload"
                    icon="media"
                    className="aspect-[4/3] w-full rounded-none"
                  />
                  <div className="p-6">
                    <h3 className="font-display text-lg font-bold text-[#07346B]">{member.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-[#0756A5]">{member.role}</p>
                    {member.bio ? (
                      <p className="mt-3 text-sm leading-relaxed text-[#687586]">{member.bio}</p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-[#0756A5]/12 bg-white p-8">
              <p className="text-sm leading-relaxed text-[#687586]">
                Official leadership profiles and organizational structure entries are managed directly through the CQRN Administrator Dashboard. Verified leadership names, roles, and photographs will appear here once published.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Institutional Photographs & Videos */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Media Archive</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#07346B] sm:text-3xl">
            Institutional Photographs and Videos
          </h2>
          {galleryMedia.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {galleryMedia.map((item) => (
                <figure
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD]"
                >
                  <SafeMediaFrame
                    src={item.url}
                    type={item.type}
                    alt={item.altText || item.title}
                    placeholderLabel={item.title}
                    className="aspect-[16/10] w-full rounded-none"
                  />
                  <figcaption className="p-4">
                    <p className="font-display text-sm font-semibold text-[#07346B]">{item.title}</p>
                    {item.description ? (
                      <p className="mt-1 text-xs leading-relaxed text-[#687586]">
                        {item.description}
                      </p>
                    ) : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <SafeMediaFrame
                alt="Institutional media gallery placeholder"
                placeholderLabel="Institutional Media Gallery"
                placeholderSublabel="Approved CQRN event photographs and videos uploaded to the Media Library (Gallery section) will appear here."
                className="min-h-[240px] w-full"
              />
            </div>
          )}
        </div>
      </section>

      {/* Partners Overview */}
      <section className="bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Stakeholders</p>
          <h2 className="mt-2 font-display text-2xl font-bold text-[#07346B] sm:text-3xl">
            Partner Categories and Collaborations
          </h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#687586]">
            The Centre collaborates with six official stakeholder sectors to promote Qur’anic education, community development, and sustainable social impact:
          </p>
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PARTNER_CATEGORIES.map((category, idx) => (
              <div
                key={category}
                className="flex items-center gap-3 rounded-lg border border-[#0756A5]/12 bg-white px-5 py-4"
              >
                <span className="font-mono text-xs text-[#0756A5] tabular-nums">0{idx + 1}</span>
                <span className="font-display text-sm font-semibold text-[#07346B]">{category}</span>
              </div>
            ))}
          </div>
          <PartnerLogoMarquee
            partners={partners}
            heading="Verified Institutional Partners"
            subtitle="Real partner logos moving right-to-left, published and managed exclusively by CQRN administrators."
          />
        </div>
      </section>
    </div>
  );
}
