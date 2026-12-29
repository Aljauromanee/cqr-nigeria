import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { apiRequest, formatDate } from '../../lib/api.ts';
import type { BlogPost, BlogStatus, MediaItem } from '../../types/cqrn.ts';
import { useSite } from '../../context/SiteContext.tsx';

export function BlogsModule({ onDataChange }: { onDataChange: () => void }) {
  const { toast, refreshSite } = useSite();
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [mediaImages, setMediaImages] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState('');

  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState('CQRN Editorial Team');
  const [category, setCategory] = useState('News and Updates');
  const [featuredImageUrl, setFeaturedImageUrl] = useState('');
  const [status, setStatus] = useState<BlogStatus>('Draft');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [blogData, mediaData] = await Promise.all([
        apiRequest<{ blogs: BlogPost[]; categories: string[] }>('/api/admin/blogs', {}, true),
        apiRequest<{ media: MediaItem[] }>('/api/media', {}, true),
      ]);
      setBlogs(blogData.blogs);
      setCategories(blogData.categories);
      setMediaImages(mediaData.media.filter((m) => m.type === 'image'));
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load blog management data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function openNew() {
    setEditing(null);
    setTitle('');
    setExcerpt('');
    setContent('');
    setAuthorName('CQRN Editorial Team');
    setCategory(categories[0] || 'News and Updates');
    setFeaturedImageUrl('');
    setStatus('Draft');
    setEditorOpen(true);
  }

  function openEdit(post: BlogPost) {
    setEditing(post);
    setTitle(post.title);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setAuthorName(post.authorName);
    setCategory(post.category);
    setFeaturedImageUrl(post.featuredImageUrl);
    setStatus(post.status);
    setEditorOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { title, excerpt, content, authorName, category, featuredImageUrl, status };
      if (editing) {
        await apiRequest(`/api/blogs/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }, true);
        toast('Article updated.', 'success');
      } else {
        await apiRequest('/api/blogs', {
          method: 'POST',
          body: JSON.stringify(payload),
        }, true);
        toast('Article created.', 'success');
      }
      setEditorOpen(false);
      await loadData();
      await refreshSite();
      onDataChange();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save article.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(post: BlogPost) {
    const nextStatus: BlogStatus = post.status === 'Published' ? 'Unpublished' : 'Published';
    try {
      await apiRequest(`/api/blogs/${post.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      }, true);
      toast(`Article ${nextStatus.toLowerCase()}.`, 'success');
      await loadData();
      await refreshSite();
      onDataChange();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to update status.', 'error');
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiRequest(`/api/blogs/${id}`, { method: 'DELETE' }, true);
      toast('Article deleted.', 'success');
      await loadData();
      await refreshSite();
      onDataChange();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to delete article.', 'error');
    }
  }

  async function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    if (!newCategory.trim()) return;
    try {
      const data = await apiRequest<{ categories: string[] }>(
        '/api/categories',
        { method: 'POST', body: JSON.stringify({ name: newCategory.trim() }) },
        true,
      );
      setCategories(data.categories);
      setNewCategory('');
      await refreshSite();
      toast('Category added.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to add category.', 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#07346B]">Blog Management</h2>
          <p className="text-sm text-[#687586]">
            Create, edit, publish, unpublish, and organize CQRN articles and announcements.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#0756A5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#07346B] shrink-0"
        >
          <Plus className="h-4 w-4" />
          New Article
        </button>
      </div>

      {/* Category Manager */}
      <form
        onSubmit={handleAddCategory}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-[#0756A5]/12 bg-white p-4"
      >
        <input
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          placeholder="Add new blog category..."
          className="flex-1 min-w-[200px] rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-lg border border-[#0756A5]/25 px-4 py-2 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
        >
          Add Category
        </button>
      </form>

      {/* Articles Table */}
      <div className="overflow-x-auto rounded-xl border border-[#0756A5]/12 bg-white">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#687586]">Loading articles...</div>
        ) : blogs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-display text-base font-semibold text-[#07346B]">No blog posts yet</p>
            <p className="mt-1 text-sm text-[#687586]">Click "New Article" to write your first institutional post.</p>
          </div>
        ) : (
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#0756A5]/10 bg-[#F7FAFD] text-xs font-semibold text-[#687586]">
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0756A5]/10">
              {blogs.map((post) => (
                <tr key={post.id} className="hover:bg-[#F7FAFD]">
                  <td className="px-4 py-3 font-semibold text-[#202B3C] max-w-[260px] truncate">
                    {post.title}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#687586]">{post.category}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 text-xs font-semibold ${
                        post.status === 'Published'
                          ? 'border-[#16A34A]/25 bg-[#F0FDF4] text-[#15803D]'
                          : 'border-[#687586]/25 bg-[#F7FAFD] text-[#687586]'
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#687586] tabular-nums">
                    {formatDate(post.publishedAt || post.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void togglePublish(post)}
                        className="rounded border border-[#0756A5]/20 px-2.5 py-1 text-xs font-semibold text-[#0756A5] hover:bg-[#EAF4FF]"
                      >
                        {post.status === 'Published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(post)}
                        className="rounded border border-[#0756A5]/20 p-1.5 text-[#07346B] hover:bg-[#EAF4FF]"
                        title="Edit article"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(post.id)}
                        className="rounded border border-[#DC2626]/20 p-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                        title="Delete article"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Editor Modal */}
      {editorOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#0756A5]/10 pb-4">
              <h3 className="font-display text-xl font-bold text-[#07346B]">
                {editing ? 'Edit Article' : 'New Article'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-lg p-1.5 text-[#687586] hover:bg-[#F7FAFD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#202B3C]">Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#202B3C]">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#202B3C]">Author Name</label>
                  <input
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#202B3C]">Featured Image</label>
                  <select
                    value={featuredImageUrl}
                    onChange={(e) => setFeaturedImageUrl(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  >
                    <option value="">Branded CQRN Placeholder</option>
                    {mediaImages.map((img) => (
                      <option key={img.id} value={img.url}>
                        {img.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#202B3C]">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as BlogStatus)}
                    className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Unpublished">Unpublished</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#202B3C]">Short Description (Excerpt)</label>
                <textarea
                  required
                  minLength={10}
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#202B3C]">Article Content</label>
                <textarea
                  required
                  minLength={20}
                  rows={8}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg border border-[#0756A5]/20 px-4 py-2 text-sm font-semibold text-[#687586] hover:bg-[#F7FAFD]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#0756A5] px-5 py-2 text-sm font-semibold text-white hover:bg-[#07346B] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
