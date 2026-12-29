import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { apiRequest, formatDate } from '../lib/api.ts';
import type { BlogPost } from '../types/cqrn.ts';
import { BLOG_CATEGORIES } from '../types/cqrn.ts';
import { SafeMediaFrame } from '../components/CqrnBrand.tsx';

export function BlogsPage() {
  const { site } = useSite();
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<string[]>(site?.categories || BLOG_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageMeta(
    'Blogs | CQRN',
    'Official news, announcements, programs, events, and Qur’anic education publications from CQRN.',
  );

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (selectedCategory) params.set('category', selectedCategory);
        if (query.trim()) params.set('q', query.trim());
        const data = await apiRequest<{ blogs: BlogPost[]; categories: string[] }>(
          `/api/blogs?${params.toString()}`,
        );
        if (!cancelled) {
          setBlogs(data.blogs);
          if (data.categories.length > 0) setCategories(data.categories);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load blog articles.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [selectedCategory, query]);

  return (
    <div>
      {/* Header */}
      <section className="bg-[#07346B] text-white cqrn-lattice-dark">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold tracking-wider text-[#EAF4FF]/80">
            News, Announcements &amp; Publications
          </p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            Blogs and Updates
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#EAF4FF]/85">
            Stay informed with verified institutional announcements, educational essays, programs, events, and community development updates from CQRN.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedCategory === ''
                    ? 'bg-[#0756A5] text-white'
                    : 'bg-[#F7FAFD] text-[#687586] hover:bg-[#EAF4FF] hover:text-[#07346B]'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#0756A5] text-white'
                      : 'bg-[#F7FAFD] text-[#687586] hover:bg-[#EAF4FF] hover:text-[#07346B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full shrink-0 lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#687586]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles..."
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] py-2 pl-9 pr-3 text-sm text-[#202B3C] placeholder:text-[#687586] focus:border-[#0756A5] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="bg-[#F7FAFD]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          {error ? (
            <div className="rounded-xl border border-[#DC2626]/30 bg-white p-6 text-sm text-[#7F1D1D]">
              {error}
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[360px] animate-pulse rounded-xl border border-[#0756A5]/10 bg-white"
                />
              ))}
            </div>
          ) : blogs.length === 0 ? (
            <div className="rounded-xl border border-[#0756A5]/15 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0756A5]">
                <BookOpen className="h-6 w-6" strokeWidth={1.7} />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-[#07346B]">
                {selectedCategory || query.trim()
                  ? 'No articles match your filter'
                  : 'No published articles yet'}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#687586]">
                {selectedCategory || query.trim()
                  ? 'Try clearing your search or selecting a different category.'
                  : 'Official CQRN articles, news updates, programs, and announcements published through the Administrator Dashboard will appear here.'}
              </p>
              {(selectedCategory || query.trim()) ? (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('');
                    setQuery('');
                  }}
                  className="mt-5 rounded-lg border border-[#0756A5]/25 px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
                >
                  Clear Filters
                </button>
              ) : null}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-[#0756A5]/12 bg-white transition-shadow hover:shadow-md"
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
                    <h2 className="mt-2.5 font-display text-lg font-bold leading-snug text-[#07346B]">
                      <Link to={`/blogs/${post.slug}`} className="hover:text-[#0756A5] transition-colors">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#687586] line-clamp-3">
                      {post.excerpt}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#0756A5]/10 pt-4 text-xs">
                      <span className="text-[#687586]">By {post.authorName}</span>
                      <Link
                        to={`/blogs/${post.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-[#0756A5] hover:text-[#07346B]"
                      >
                        Read More
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
