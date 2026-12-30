import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
import { usePageMeta } from '../context/SiteContext.tsx';
import { FAQ_CATEGORIES, FAQ_ITEMS } from '../data/faqs.ts';

export function FaqsPage() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof FAQ_CATEGORIES)[number]>('All');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<number | null>(1);

  usePageMeta(
    'Frequently Asked Questions (20 FAQs) | CQRN',
    'Answers to 20 frequently asked questions about the Centre for Qur’anic Reciters, Nigeria (CQRN), its services, Tsangaya reforms, candidate registration, and governance.',
  );

  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div>
      {/* Header */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">
            Our Profile · Help &amp; Institutional Guide
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            20 Frequently Asked Questions
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EAF4FF]/85">
            Clear answers about the Centre for Qur’anic Reciters, Nigeria, our mission, services, candidate registration process, governance, and how to connect with us.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {FAQ_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCategory === category
                      ? 'bg-[#0756A5] text-white'
                      : 'bg-[#F7FAFD] text-[#687586] hover:bg-[#EAF4FF] hover:text-[#07346B]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="relative w-full shrink-0 lg:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687586]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions..."
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] py-2 pl-9 pr-3 text-sm text-[#202B3C] placeholder:text-[#687586] focus:border-[#0756A5] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Accordion */}
      <section className="bg-[#F7FAFD] py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-center justify-between text-xs text-[#687586]">
            <span className="tabular-nums">
              Showing {filteredFaqs.length} of {FAQ_ITEMS.length} questions
            </span>
            <button
              type="button"
              onClick={() => setOpenId(openId === null ? (filteredFaqs[0]?.id ?? null) : null)}
              className="font-semibold text-[#0756A5] hover:underline"
            >
              {openId === null ? 'Expand First' : 'Collapse Open'}
            </button>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="rounded-xl border border-[#0756A5]/15 bg-white p-10 text-center">
              <p className="font-display text-base font-bold text-[#07346B]">
                No matching questions found
              </p>
              <p className="mt-1 text-sm text-[#687586]">
                Try a different search keyword or select All categories.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#0756A5]/12 overflow-hidden rounded-xl border border-[#0756A5]/12 bg-white">
              {filteredFaqs.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="flex w-full items-start justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#F7FAFD] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0756A5]"
                    >
                      <div className="flex items-start gap-4">
                        <span className="mt-0.5 font-mono text-xs font-medium text-[#0756A5] tabular-nums shrink-0">
                          {String(item.id).padStart(2, '0')}
                        </span>
                        <div>
                          <span className="block text-[11px] font-medium text-[#687586]">
                            {item.category}
                          </span>
                          <h2 className="mt-0.5 font-display text-base font-bold text-[#07346B]">
                            {item.question}
                          </h2>
                        </div>
                      </div>
                      <ChevronDown
                        className={`mt-1 h-5 w-5 shrink-0 text-[#0756A5] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen ? (
                      <div className="px-6 pb-6 pl-[3.75rem] text-[15px] leading-relaxed text-[#202B3C]/90">
                        {item.answer}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}

          {/* Still Have Questions */}
          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-xl border border-[#0756A5]/15 bg-white p-7 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-[#07346B]">
                Still have a question?
              </h2>
              <p className="mt-1 text-sm text-[#687586]">
                Send an inquiry directly to the Centre and our administrators will respond.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0756A5] px-5 py-2 text-sm font-semibold text-white hover:bg-[#07346B] whitespace-nowrap shrink-0"
            >
              Contact CQRN
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
