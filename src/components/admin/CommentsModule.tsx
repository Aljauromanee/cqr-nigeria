import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { apiRequest, formatDate } from '../../lib/api.ts';
import type { BlogComment, CommentStatus } from '../../types/cqrn.ts';
import { useSite } from '../../context/SiteContext.tsx';

export function CommentsModule({ onDataChange }: { onDataChange: () => void }) {
  const { toast } = useSite();
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [filter, setFilter] = useState<'All' | CommentStatus>('All');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ comments: BlogComment[] }>('/api/comments', {}, true);
      setComments(data.comments);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load comments.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  async function updateComment(id: string, patch: { status?: CommentStatus; adminReply?: string }) {
    try {
      await apiRequest(`/api/comments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      }, true);
      await loadComments();
      onDataChange();
      toast('Comment updated.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to update comment.', 'error');
    }
  }

  async function deleteComment(id: string) {
    try {
      await apiRequest(`/api/comments/${id}`, { method: 'DELETE' }, true);
      setComments((prev) => prev.filter((c) => c.id !== id));
      onDataChange();
      toast('Comment deleted.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to delete comment.', 'error');
    }
  }

  const filtered = filter === 'All' ? comments : comments.filter((c) => c.status === filter);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#07346B]">Comment Moderation</h2>
        <p className="text-sm text-[#687586]">
          Visitor comments remain hidden until approved here. Review pending, flagged, or approved comments.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(['All', 'Pending', 'Approved', 'Rejected', 'Flagged'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter === st
                ? 'bg-[#0756A5] text-white'
                : 'border border-[#0756A5]/15 bg-white text-[#687586] hover:bg-[#EAF4FF] hover:text-[#07346B]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-xl border border-[#0756A5]/12 bg-white p-8 text-center text-sm text-[#687586]">
          Loading comments...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-[#0756A5]/12 bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-[#07346B]">No comments in this queue</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((c) => (
            <article
              key={c.id}
              className="rounded-xl border border-[#0756A5]/12 bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#687586]">
                    On: <span className="font-semibold text-[#07346B]">{c.blogTitle}</span> · {formatDate(c.createdAt)}
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-[#202B3C]">
                    {c.authorName}{' '}
                    {c.authorEmail ? (
                      <span className="font-sans text-xs font-normal text-[#687586]">
                        ({c.authorEmail})
                      </span>
                    ) : null}
                  </p>
                </div>
                <span className="rounded border border-[#0756A5]/20 bg-[#F7FAFD] px-2.5 py-0.5 text-xs font-semibold text-[#07346B]">
                  {c.status}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#202B3C]/90 whitespace-pre-wrap">
                {c.content}
              </p>

              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  value={replyDrafts[c.id] ?? c.adminReply ?? ''}
                  onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))}
                  placeholder="Optional official CQRN reply..."
                  className="flex-1 rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-1.5 text-xs focus:border-[#0756A5] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void updateComment(c.id, { adminReply: replyDrafts[c.id] ?? c.adminReply ?? '' })}
                  className="rounded-lg border border-[#0756A5]/25 px-3 py-1.5 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
                >
                  Save Reply
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#0756A5]/10 pt-3">
                <button
                  type="button"
                  onClick={() => void updateComment(c.id, { status: 'Approved' })}
                  className="rounded-md bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#166534]"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => void updateComment(c.id, { status: 'Rejected' })}
                  className="rounded-md border border-[#DC2626]/30 px-3 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => void updateComment(c.id, { status: 'Flagged' })}
                  className="rounded-md border border-[#D97706]/30 px-3 py-1.5 text-xs font-semibold text-[#B45309] hover:bg-[#FFFBEB]"
                >
                  Mark Inappropriate
                </button>
                <button
                  type="button"
                  onClick={() => void deleteComment(c.id)}
                  className="ml-auto inline-flex items-center gap-1 rounded-md border border-[#DC2626]/20 px-3 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
