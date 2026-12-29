import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, HeartHandshake, Sprout } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { SafeMediaFrame } from '../components/CqrnBrand.tsx';

export function ServicesPage() {
  const { site } = useSite();
  const settings = site?.settings;
  const services = settings?.services ?? [];
  const allPrograms = settings?.programs ?? [];

  usePageMeta(
    'Services | CQRN',
    'CQRN operates across three core service areas: Agriculture, Trade and Enterprise Development, and Humanitarian Initiatives.',
  );

  return (
    <div>
      {/* Header */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">Core Mandate</p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Our Services
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EAF4FF]/85">
            The Centre for Qur’anic Reciters, Nigeria advances sustainable community development through three core service areas supporting Qur’anic learning communities and the Tsangaya system.
          </p>
        </div>
      </section>

      {/* Services List */}
      <section className="bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl divide-y divide-[#0756A5]/12 px-4 py-12 sm:px-6 lg:px-8">
          {services.map((service, index) => {
            const Icon =
              service.id === 'agriculture'
                ? Sprout
                : service.id === 'trade-enterprise'
                  ? Briefcase
                  : HeartHandshake;
            const iconKey =
              service.id === 'agriculture'
                ? 'agriculture'
                : service.id === 'trade-enterprise'
                  ? 'trade'
                  : 'humanitarian';
            const linkedPrograms = allPrograms.filter((p) => p.serviceArea === service.id);
            const isEven = index % 2 === 1;

            return (
              <article
                id={service.id}
                key={service.id}
                className="grid scroll-mt-24 grid-cols-1 items-stretch gap-10 py-14 lg:grid-cols-12 lg:gap-12"
              >
                <div className={`flex flex-col justify-center lg:col-span-6 ${isEven ? 'lg:order-2' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                      <Icon className="h-6 w-6" strokeWidth={1.7} />
                    </div>
                    <span className="font-mono text-xs text-[#687586] tabular-nums">
                      Service 0{index + 1}
                    </span>
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#07346B] sm:text-3xl">
                    {service.title}
                  </h2>
                  <p className="mt-4 text-base font-medium leading-relaxed text-[#202B3C]">
                    {service.shortDescription}
                  </p>
                  {service.fullDescription && service.fullDescription !== service.shortDescription ? (
                    <p className="mt-3 text-[15px] leading-relaxed text-[#687586]">
                      {service.fullDescription}
                    </p>
                  ) : null}

                  {(service.relatedPrograms.length > 0 || linkedPrograms.length > 0) ? (
                    <div className="mt-6 rounded-xl border border-[#0756A5]/12 bg-white p-5">
                      <h3 className="font-display text-sm font-bold text-[#07346B]">
                        Related Programs and Activities
                      </h3>
                      <ul className="mt-3 space-y-2 text-sm text-[#202B3C]/85">
                        {service.relatedPrograms.map((item, i) => (
                          <li key={`rel-${i}`} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0756A5]" />
                            <span>{item}</span>
                          </li>
                        ))}
                        {linkedPrograms.map((prog) => (
                          <li key={prog.id} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0756A5]" />
                            <span>
                              {prog.title}
                              {prog.dateLabel ? ` (${prog.dateLabel})` : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="mt-7">
                    <Link
                      to={`/contact?subject=${encodeURIComponent(`Inquiry: ${service.title}`)}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0756A5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#07346B]"
                    >
                      Inquire About This Service
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className={`flex items-stretch lg:col-span-6 ${isEven ? 'lg:order-1' : ''}`}>
                  <SafeMediaFrame
                    src={service.mediaUrl}
                    alt={`${service.title} official CQRN media`}
                    placeholderLabel={service.title}
                    placeholderSublabel="Approved service photograph managed via the Administrator Dashboard."
                    icon={iconKey}
                    className="w-full min-h-[260px] lg:min-h-[340px]"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
