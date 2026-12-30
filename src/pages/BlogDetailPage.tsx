import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Copy, MessageSquare, Share2 } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import { apiRequest, formatDate } from '../lib/api.ts';
import type { BlogComment, BlogPost } from '../types/cqrn.ts';
import { SafeMediaFrame } from '../components/CqrnBrand.tsx';

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { toast, showPopup } = useSite();

  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Comment form state
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [content, setContent] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [commentNotice, setCommentNotice] = useState<string | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);

  usePageMeta(blog ? `${blog.title} | CQRN` : 'Article | CQRN', blog?.excerpt);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!slug) return;
      setLoading(true);
      setError(null);
      try {
        const data = await apiRequest<{
          blog: BlogPost;
          comments: BlogComment[];
          related: BlogPost[];
        }>(`/api/blogs/${encodeURIComponent(slug)}`);
        if (!cancelled) {
          setBlog(data.blog);
          setComments(data.comments);
          setRelated(data.related);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Article not found.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  async function handleCommentSubmit(e: FormEvent) {
    e.preventDefault();
    if (!blog) return;
    setSubmitting(true);
    setCommentError(null);
    setCommentNotice(null);
    try {
      const res = await apiRequest<{ message: string }>('/api/comments', {
        method: 'POST',
        body: JSON.stringify({
          blogId: blog.id,
          parentId: replyToId,
          authorName,
          authorEmail,
          content,
          website,
        }),
      });
      setCommentNotice(res.message);
      setAuthorName('');
      setAuthorEmail('');
      setContent('');
      setReplyToId(null);
      toast('Comment submitted for moderation.', 'success');
      showPopup({
        type: 'success',
        title: 'Comment Submitted',
        message:
          res.message ||
          'Thank you for sharing your response. It will appear publicly once reviewed by CQRN administrators.',
        closeLabel: 'Done',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit comment.';
      setCommentError(msg);
      showPopup({
        type: 'error',
        title: 'Comment Not Submitted',
        message: msg,
      });
    } finally {
      setSubmitting(false);
    }
  }

  function handleCopyLink() {
    navigator.clipboard
      ?.writeText(window.location.href)
      .then(() => toast('Article link copied.', 'success'))
      .catch(() => toast('Unable to copy link.', 'error'));
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-8 w-40 animate-pulse rounded bg-[#EAF4FF]" />
        <div className="mt-6 h-12 w-full animate-pulse rounded bg-[#EAF4FF]" />
        <div className="mt-8 h-80 w-full animate-pulse rounded-xl bg-[#EAF4FF]" />
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-bold text-[#07346B]">Article Not Found</h1>
        <p className="mt-2 text-sm text-[#687586]">
          {error || 'This article may have been unpublished or removed.'}
        </p>
        <Link
          to="/blogs"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0756A5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#07346B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blogs
        </Link>
      </div>
    );
  }

  const shareUrl = encodeURIComponent(window.location.href);
  const shareTitle = encodeURIComponent(blog.title);
  const topLevelComments = comments.filter((c) => !c.parentId);
  const repliesByParent = new Map<string, BlogComment[]>();
  for (const c of comments) {
    if (c.parentId) {
      const list = repliesByParent.get(c.parentId) || [];
      list.push(c);
      repliesByParent.set(c.parentId, list);
    }
  }

  return (
    <article className="bg-[#F7FAFD]">
      <div className="border-b border-[#0756A5]/10 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0756A5] hover:text-[#07346B]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Articles
          </Link>

          <p className="mt-6 text-xs font-medium text-[#687586]">
            <span className="font-semibold text-[#0756A5]">{blog.category}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{formatDate(blog.publishedAt || blog.createdAt)}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>By {blog.authorName}</span>
          </p>

          <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-[#07346B] sm:text-4xl">
            {blog.title}
          </h1>

          <p className="mt-4 text-lg leading-relaxed text-[#687586]">{blog.excerpt}</p>

          <div className="mt-8">
            <SafeMediaFrame
              src={blog.featuredImageUrl}
              alt={blog.title}
              placeholderLabel={blog.category}
              placeholderSublabel="Official publication featured media"
              icon="book"
              className="aspect-[16/9] w-full"
            />
          </div>

          <div className="mt-10 max-w-prose space-y-5 text-[16px] leading-[1.8] text-[#202B3C] whitespace-pre-wrap">
            {blog.content}
          </div>

          {/* Social Share */}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#0756A5]/12 pt-6">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#687586]">
              <Share2 className="h-4 w-4 text-[#0756A5]" />
              Share this article
            </span>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0756A5]/20 px-3 py-1.5 text-[#07346B] hover:bg-[#EAF4FF]"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Link
              </button>
              <a
                href={`https://wa.me/?text=${shareTitle}%20${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-[#0756A5]/20 px-3 py-1.5 text-[#07346B] hover:bg-[#EAF4FF]"
              >
                WhatsApp
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-[#0756A5]/20 px-3 py-1.5 text-[#07346B] hover:bg-[#EAF4FF]"
              >
                X (Twitter)
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-[#0756A5]/20 px-3 py-1.5 text-[#07346B] hover:bg-[#EAF4FF]"
              >
                Facebook
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-[#0756A5]" />
          <h2 className="font-display text-2xl font-bold text-[#07346B]">
            Comments ({comments.length})
          </h2>
        </div>

        <div className="mt-6 space-y-4">
          {topLevelComments.length === 0 ? (
            <p className="rounded-xl border border-[#0756A5]/12 bg-white p-6 text-sm text-[#687586]">
              No approved comments yet. Be the first to share a thoughtful response below.
            </p>
          ) : (
            topLevelComments.map((comment) => {
              const replies = repliesByParent.get(comment.id) || [];
              return (
                <div
                  key={comment.id}
                  className="rounded-xl border border-[#0756A5]/12 bg-white p-6"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-display text-sm font-bold text-[#07346B]">
                      {comment.authorName}
                    </p>
                    <p className="text-xs text-[#687586]">{formatDate(comment.createdAt)}</p>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#202B3C]/90 whitespace-pre-wrap">
                    {comment.content}
                  </p>
                  {comment.adminReply ? (
                    <div className="mt-4 rounded-lg border border-[#0756A5]/15 bg-[#EAF4FF] p-4">
                      <p className="text-xs font-semibold text-[#07346B]">CQRN Response</p>
                      <p className="mt-1 text-sm text-[#202B3C]/90">{comment.adminReply}</p>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setReplyToId(comment.id)}
                    className="mt-3 text-xs font-semibold text-[#0756A5] hover:underline"
                  >
                    Reply
                  </button>
                  {replies.length > 0 ? (
                    <div className="mt-4 space-y-3 border-t border-[#0756A5]/10 pt-4 pl-5">
                      {replies.map((reply) => (
                        <div key={reply.id}>
                          <div className="flex items-baseline justify-between gap-4">
                            <p className="font-display text-xs font-bold text-[#07346B]">
                              {reply.authorName}
                            </p>
                            <p className="text-xs text-[#687586]">{formatDate(reply.createdAt)}</p>
                          </div>
                          <p className="mt-1 text-sm text-[#202B3C]/85">{reply.content}</p>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>

        {/* Submit Comment Form */}
        <div className="mt-10 rounded-xl border border-[#0756A5]/15 bg-white p-7 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-[#07346B]">
              {replyToId ? 'Post a Reply' : 'Leave a Comment'}
            </h3>
            {replyToId ? (
              <button
                type="button"
                onClick={() => setReplyToId(null)}
                className="text-xs font-semibold text-[#687586] hover:text-[#07346B]"
              >
                Cancel reply
              </button>
            ) : null}
          </div>
          <p className="mt-1.5 text-xs text-[#687586]">
            Your email address will not be published. All comments are reviewed by CQRN administrators before appearing publicly.
          </p>

          {commentNotice ? (
            <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#16A34A]/30 bg-[#F0FDF4] p-4 text-sm text-[#14532D]">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-[#16A34A]" />
              <span>{commentNotice}</span>
            </div>
          ) : null}

          {commentError ? (
            <div className="mt-5 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] p-4 text-sm text-[#7F1D1D]">
              {commentError}
            </div>
          ) : null}

          <form onSubmit={handleCommentSubmit} className="mt-6 space-y-4">
            <div className="hidden" aria-hidden="true">
              <label htmlFor="comment-website">Website</label>
              <input
                id="comment-website"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="comment-name" className="block text-sm font-semibold text-[#202B3C]">
                  Your Name <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="comment-name"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="comment-email" className="block text-sm font-semibold text-[#202B3C]">
                  Email Address <span className="text-[#DC2626]">*</span>
                </label>
                <input
                  id="comment-email"
                  type="email"
                  required
                  value={authorEmail}
                  onChange={(e) => setAuthorEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="comment-body" className="block text-sm font-semibold text-[#202B3C]">
                Comment <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                id="comment-body"
                required
                minLength={3}
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your comment..."
                className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3.5 py-2.5 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0756A5] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#07346B] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Comment'}
            </button>
          </form>
        </div>

        {/* Related Articles */}
        {related.length > 0 ? (
          <div className="mt-14 border-t border-[#0756A5]/12 pt-10">
            <h2 className="font-display text-xl font-bold text-[#07346B]">Related Articles</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/blogs/${item.slug}`}
                  className="rounded-xl border border-[#0756A5]/12 bg-white p-5 transition-shadow hover:shadow-md"
                >
                  <p className="text-xs text-[#687586]">{item.category}</p>
                  <h3 className="mt-1.5 font-display text-sm font-bold leading-snug text-[#07346B]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#687586]">
                    {formatDate(item.publishedAt || item.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}
