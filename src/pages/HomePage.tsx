import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Compass,
  Globe,
  HeartHandshake,
  Landmark,
  MapPin,
  ShieldCheck,
  Sprout,
  Target,
  Users,
} from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { formatDate, isValidExternalHref } from '../lib/api.ts';
import { PARTNER_CATEGORIES } from '../types/cqrn.ts';
import { SafeMediaFrame } from '../components/CqrnBrand.tsx';

function getServiceIcon(id: string) {
  if (id === 'agriculture') return Sprout;
  if (id === 'trade-enterprise') return Briefcase;
  return HeartHandshake;
}

function getPartnerCategoryIcon(category: string) {
  switch (category) {
    case 'Government institutions':
      return Landmark;
    case 'Qur’anic organizations':
      return BookOpen;
    case 'Religious institutions':
      return ShieldCheck;
    case 'Development agencies':
      return Globe;
    case 'Private-sector organizations':
      return Building2;
    default:
      return Users;
  }
}

export function HomePage() {
  const { site } = useSite();
  const settings = site?.settings;
  const latestBlogs = site?.latestBlogs ?? [];
  const partners = site?.partners ?? [];
  const programs = settings?.programs ?? [];

  usePageMeta(
    `Home | ${settings?.organizationName || 'Centre for Qur’anic Reciters, Nigeria'}`,
    settings?.seoDefaultDescription,
  );

  const heroHeadline =
    settings?.heroHeadline ||
    'Preserving Qur’anic Values, Advancing Education, and Building a Sustainable Future.';
  const heroSubheadline =
    settings?.heroSubheadline ||
    'Founded in August 2008 by Khalifa Sheikh Ishaq Rabiu to unite Qur’anic memorizers and organizations across Nigeria and strengthen the Tsangaya system through modern educational practices, welfare, and sustainable development.';

  const services = settings?.services ?? [
    {
      id: 'agriculture' as const,
      title: 'Agriculture',
      shortDescription:
        'Promoting agricultural initiatives, self-reliance, and sustainable livelihood opportunities within Qur’anic learning communities.',
      fullDescription: '',
      mediaUrl: '',
      relatedPrograms: [],
    },
    {
      id: 'trade-enterprise' as const,
      title: 'Trade and Enterprise Development',
      shortDescription:
        'Encouraging trade, entrepreneurship, skills development, and economic empowerment.',
      fullDescription: '',
      mediaUrl: '',
      relatedPrograms: [],
    },
    {
      id: 'humanitarian' as const,
      title: 'Humanitarian Initiatives',
      shortDescription:
        'Providing humanitarian support, welfare interventions, and assistance to vulnerable individuals and underserved communities, particularly within the Tsangaya system.',
      fullDescription: '',
      mediaUrl: '',
      relatedPrograms: [],
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">
              Centre for Qur’anic Reciters, Nigeria · Established {settings?.foundedYear || 'August 2008'}
            </p>
            <h1 className="mt-4 font-display text-[clamp(2rem,3.6vw,3.35rem)] font-bold leading-[1.12] tracking-tight text-white">
              {heroHeadline}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#EAF4FF]/85 sm:text-[17px]">
              {heroSubheadline}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#07346B] transition-colors hover:bg-[#EAF4FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Register Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-white/30 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Learn More
              </Link>
            </div>
          </div>

          <div className="flex items-stretch lg:col-span-5">
            <SafeMediaFrame
              src={settings?.heroMediaUrl}
              type={settings?.heroMediaType || 'image'}
              alt="Centre for Qur’anic Reciters, Nigeria official visual"
              placeholderLabel="Official Institutional Media"
              placeholderSublabel="Approved CQRN photographs or videos published from the Administrator Dashboard will appear here."
              icon="book"
              variant="dark"
              className="w-full min-h-[280px] lg:min-h-[360px]"
            />
          </div>
        </div>
      </section>

      {/* About Introduction */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">About the Centre</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#07346B]">
                Uniting Qur’anic Reciters Across Nigeria
              </h2>
            </div>
            <div className="lg:col-span-8">
              <p className="max-w-3xl text-base leading-relaxed text-[#202B3C]/90">
                {settings?.aboutIntro ||
                  'Founded in August 2008 by Khalifa Sheikh Ishaq Rabiu, the Centre for Qur’anic Reciters, Nigeria (CQRN) brings together memorizers of the Holy Qur’an and Qur’anic organizations under one unified platform working towards shared objectives in education, welfare, and institutional development.'}
              </p>
              <div className="mt-6">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0756A5] hover:text-[#07346B] transition-colors"
                >
                  Read More About CQRN
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Vision and Mission */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
            <article className="flex flex-col rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD] p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                <Compass className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-[#07346B]">Our Vision</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#202B3C]/85">
                {settings?.vision ||
                  'To become a leading institution in promoting, preserving, and advancing Qur’anic education and memorization through unity, innovation, and sustainable reforms that respond to the needs of modern society.'}
              </p>
            </article>

            <article className="flex flex-col rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD] p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                <Target className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-[#07346B]">Our Mission</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#202B3C]/85">
                {settings?.mission ||
                  'To unite Qur’anic memorizers through Qur’anic sciences and organizations under one platform, promote Qur’anic education and memorization, and reform and strengthen the Tsangaya system through modern educational practices, institutional collaboration, improved welfare, and sustainable development.'}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Our Services */}
      <section className="border-b border-[#0756A5]/10 bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Core Areas of Service</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#07346B]">
                Our Services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0756A5] hover:text-[#07346B] whitespace-nowrap shrink-0"
            >
              Explore Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {services.map((service, index) => {
              const Icon = getServiceIcon(service.id);
              return (
                <article
                  key={service.id}
                  className="flex flex-col rounded-xl border border-[#0756A5]/12 bg-white p-7 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                      <Icon className="h-6 w-6" strokeWidth={1.7} />
                    </div>
                    <span className="font-mono text-xs text-[#687586] tabular-nums">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-bold text-[#07346B]">
                    {service.title}
                  </h3>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-[#687586]">
                    {service.shortDescription}
                  </p>
                  <Link
                    to={`/services#${service.id}`}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0756A5] hover:text-[#07346B]"
                  >
                    Learn more
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest News & Updates */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Publications</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#07346B]">
                Latest News and Updates
              </h2>
            </div>
            <Link
              to="/blogs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0756A5] hover:text-[#07346B] whitespace-nowrap shrink-0"
            >
              View All Articles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {latestBlogs.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {latestBlogs.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#0756A5]/12 bg-white"
                >
                  <Link to={`/blogs/${post.slug}`} className="block">
                    <SafeMediaFrame
                      src={post.featuredImageUrl}
                      alt={post.title}
                      placeholderLabel="CQRN Publication"
                      placeholderSublabel={post.category}
                      icon="book"
                      className="aspect-[16/10] w-full rounded-none"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-xs text-[#687586]">
                      <span>{post.category}</span>
                      <span className="mx-2" aria-hidden="true">·</span>
                      <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                    </p>
                    <h3 className="mt-2.5 font-display text-lg font-bold leading-snug text-[#07346B]">
                      <Link to={`/blogs/${post.slug}`} className="hover:text-[#0756A5] transition-colors">
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#687586] line-clamp-3">
                      {post.excerpt}
                    </p>
                    <Link
                      to={`/blogs/${post.slug}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0756A5] hover:text-[#07346B]"
                    >
                      Read More
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-xl border border-[#0756A5]/15 bg-[#F7FAFD] px-6 py-12 text-center">
              <p className="font-display text-lg font-semibold text-[#07346B]">
                No published articles yet
              </p>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#687586]">
                Official CQRN news, announcements, educational articles, and event reports published through the Administrator Dashboard will appear here automatically.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Programs and Events */}
      <section className="border-b border-[#0756A5]/10 bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Institutional Calendar</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#07346B]">
              Programs and Events
            </h2>
          </div>

          {programs.length > 0 ? (
            <div className="mt-10 divide-y divide-[#0756A5]/12 rounded-xl border border-[#0756A5]/12 bg-white">
              {programs.map((program) => (
                <article
                  key={program.id}
                  className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-3">
                    <p className="text-xs font-semibold text-[#0756A5]">{program.status}</p>
                    {program.dateLabel ? (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-[#202B3C] tabular-nums">
                        <Calendar className="h-4 w-4 text-[#687586]" />
                        <span>{program.dateLabel}</span>
                      </p>
                    ) : null}
                  </div>
                  <div className="sm:col-span-6">
                    <h3 className="font-display text-lg font-bold text-[#07346B]">
                      {program.title}
                    </h3>
                    {program.summary ? (
                      <p className="mt-1.5 text-sm leading-relaxed text-[#687586]">
                        {program.summary}
                      </p>
                    ) : null}
                  </div>
                  <div className="sm:col-span-3 sm:text-right">
                    {program.location ? (
                      <p className="inline-flex items-center gap-1.5 text-xs text-[#687586]">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{program.location}</span>
                      </p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-[#0756A5]/12 bg-white p-7">
                <h3 className="font-display text-base font-bold text-[#07346B]">Upcoming Programs</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#687586]">
                  Official upcoming conferences, workshops, and community programs will be listed here once scheduled by the Centre.
                </p>
              </div>
              <div className="rounded-xl border border-[#0756A5]/12 bg-white p-7">
                <h3 className="font-display text-base font-bold text-[#07346B]">Recently Completed Activities</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#687586]">
                  Verified reports and institutional activities added through Page Management will appear here.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Our Partners */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wider text-[#0756A5]">Collaboration</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#07346B]">
              Our Partners
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#687586]">
              The Centre collaborates across key institutional sectors to promote Qur’anic education, community development, and sustainable social impact.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PARTNER_CATEGORIES.map((category) => {
              const Icon = getPartnerCategoryIcon(category);
              return (
                <div
                  key={category}
                  className="flex items-center gap-4 rounded-xl border border-[#0756A5]/12 bg-[#F7FAFD] p-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </div>
                  <p className="font-display text-sm font-semibold text-[#07346B]">{category}</p>
                </div>
              );
            })}
          </div>

          {partners.length > 0 ? (
            <div className="mt-10">
              <h3 className="font-display text-base font-bold text-[#07346B]">
                Verified Institutional Partners
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {partners.map((partner) => {
                  const hasValidLink = isValidExternalHref(partner.websiteUrl);
                  return (
                    <div
                      key={partner.id}
                      className="flex flex-col justify-between rounded-xl border border-[#0756A5]/12 bg-white p-5"
                    >
                      <div>
                        {partner.logoUrl ? (
                          <img
                            src={partner.logoUrl}
                            alt={`${partner.name} logo`}
                            referrerPolicy="no-referrer"
                            className="mb-4 h-12 w-auto object-contain"
                          />
                        ) : null}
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
            </div>
          ) : null}
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-[#EAF4FF] cqrn-lattice">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-[#0756A5]/15 bg-white p-8 sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#07346B] sm:text-3xl">
                Be Part of Our Mission to Advance Qur’anic Education.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#687586]">
                Submit your candidate registration online or reach out to the Centre for institutional inquiries, branch coordination, and collaboration.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/register"
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[#0756A5] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#07346B] whitespace-nowrap"
              >
                Register as a Candidate
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[#0756A5]/25 bg-white px-6 py-3 text-sm font-semibold text-[#07346B] transition-colors hover:bg-[#EAF4FF] whitespace-nowrap"
              >
                Contact the Centre
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
