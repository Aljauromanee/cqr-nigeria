import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Trash2, Upload, X } from 'lucide-react';
import { apiRequest, formatBytes, uploadMediaWithProgress } from '../../lib/api.ts';
import type { MediaItem } from '../../types/cqrn.ts';
import { useSite } from '../../context/SiteContext.tsx';

const SECTIONS: Array<{ value: MediaItem['section']; label: string }> = [
  { value: 'general', label: 'General' },
  { value: 'logo', label: 'Official Logo' },
  { value: 'hero', label: 'Homepage Hero' },
  { value: 'about', label: 'About Page' },
  { value: 'services', label: 'Services' },
  { value: 'blogs', label: 'Blog Featured' },
  { value: 'offices', label: 'Offices' },
  { value: 'partners', label: 'Partners (Logo Marquee)' },
  { value: 'gallery', label: 'Institutional Gallery' },
];

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

function isVideoFile(file: File): boolean {
  if (file.type.startsWith('video/')) return true;
  return /\.(mp4|webm|mov|m4v)$/i.test(file.name);
}

function isImageFile(file: File): boolean {
  if (file.type.startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|gif)$/i.test(file.name);
}

export function MediaLibraryModule({ onDataChange }: { onDataChange: () => void }) {
  const { toast, refreshSite } = useSite();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [altText, setAltText] = useState('');
  const [section, setSection] = useState<MediaItem['section']>('general');

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ media: MediaItem[] }>('/api/media', {}, true);
      setItems(data.media);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load media library.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  function handleFileChange(selected: File | null) {
    if (!selected) {
      setFile(null);
      return;
    }
    const video = isVideoFile(selected);
    const image = isImageFile(selected);
    if (!video && !image) {
      toast('Unsupported format. Upload JPG, PNG, WebP, GIF, MP4, WebM, or MOV.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setFile(null);
      return;
    }
    if (image && selected.size > MAX_IMAGE_BYTES) {
      toast('Image files must be 10 MB or smaller.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setFile(null);
      return;
    }
    if (video && selected.size > MAX_VIDEO_BYTES) {
      toast('Video files must be 50 MB or smaller.', 'error');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setFile(null);
      return;
    }
    setFile(selected);
    if (!title.trim()) {
      setTitle(selected.name.replace(/\.[^/.]+$/, ''));
    }
  }

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      toast('Select an image or video file first.', 'error');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('description', description);
    formData.append('altText', altText);
    formData.append('section', section);
    formData.append('published', 'true');

    setUploading(true);
    setProgress(0);
    try {
      await uploadMediaWithProgress(formData, setProgress);
      setFile(null);
      setTitle('');
      setDescription('');
      setAltText('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast('Media uploaded successfully.', 'success');
      await loadMedia();
      await refreshSite();
      onDataChange();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }

  async function togglePublish(item: MediaItem) {
    try {
      await apiRequest(`/api/media/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !item.published }),
      }, true);
      await loadMedia();
      await refreshSite();
      toast(item.published ? 'Media unpublished.' : 'Media published.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to update media.', 'error');
    }
  }

  async function assignToHomepageHero(item: MediaItem) {
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({ heroMediaUrl: item.url, heroMediaType: item.type }),
      }, true);
      await refreshSite();
      toast(`Assigned ${item.type} as Homepage Hero media.`, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to assign hero media.', 'error');
    }
  }

  async function assignAsLogo(item: MediaItem) {
    if (item.type !== 'image') {
      toast('Only image files can be set as the official logo.', 'error');
      return;
    }
    try {
      await apiRequest('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({ logoMediaUrl: item.url }),
      }, true);
      await refreshSite();
      toast('Updated official CQRN logo.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to update logo.', 'error');
    }
  }

  async function deleteItem(id: string) {
    try {
      await apiRequest(`/api/media/${id}`, { method: 'DELETE' }, true);
      setItems((prev) => prev.filter((m) => m.id !== id));
      await refreshSite();
      onDataChange();
      toast('Media deleted.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to delete media.', 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#07346B]">Media Library</h2>
        <p className="text-sm text-[#687586]">
          Upload authentic CQRN images (JPG, PNG, WebP, GIF up to 10 MB) and videos (MP4, WebM, MOV up to 50 MB).
        </p>
      </div>

      <form
        onSubmit={handleUpload}
        className="space-y-4 rounded-xl border border-[#0756A5]/15 bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-semibold text-[#202B3C]">Select Image or Video</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime,video/x-m4v,.mp4,.webm,.mov,.m4v,.jpg,.jpeg,.png,.webp,.gif"
              onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#202B3C]">Target Section</label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value as MediaItem['section'])}
              className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
            >
              {SECTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#202B3C]">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Descriptive title"
              className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#202B3C]">Alternative Text</label>
            <input
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Accessible image description"
              className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-[#202B3C]">Description (optional)</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Event context or caption"
              className="mt-1.5 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm focus:border-[#0756A5] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {file && previewUrl ? (
          <div className="flex flex-col gap-3 rounded-xl border border-[#0756A5]/20 bg-[#EAF4FF]/40 p-3 sm:flex-row sm:items-center">
            <div className="h-24 w-40 shrink-0 overflow-hidden rounded-lg bg-[#040E26]">
              {isVideoFile(file) ? (
                <video src={previewUrl} controls muted playsInline className="h-full w-full object-cover" />
              ) : (
                <img src={previewUrl} alt="Upload preview" className="h-full w-full object-contain" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#07346B]">{file.name}</p>
              <p className="mt-0.5 text-xs text-[#687586]">
                {isVideoFile(file) ? 'VIDEO' : 'IMAGE'} · {formatBytes(file.size)} · Ready to upload
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              aria-label="Clear selected file"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#0756A5]/20 text-[#687586] hover:text-[#07346B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {uploading ? (
          <div className="w-full overflow-hidden rounded-full bg-[#EAF4FF]">
            <div
              className="h-2 bg-[#0756A5] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        ) : null}

        <button
          type="submit"
          disabled={uploading}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0756A5] px-5 py-2 text-sm font-semibold text-white hover:bg-[#07346B] disabled:opacity-60"
        >
          <Upload className="h-4 w-4" />
          {uploading ? `Uploading (${progress}%)` : 'Upload Media'}
        </button>
      </form>

      {loading ? (
        <div className="rounded-xl border border-[#0756A5]/12 bg-white p-8 text-center text-sm text-[#687586]">
          Loading media library...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[#0756A5]/12 bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-[#07346B]">No media uploaded yet</p>
          <p className="mt-1 text-sm text-[#687586]">
            Upload the official CQRN logo, partner logos, hero photo/video, and event photographs above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#0756A5]/12 bg-white"
            >
              <div className="aspect-[16/10] bg-[#EAF4FF]">
                {item.type === 'video' ? (
                  <video
                    src={item.url}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={item.altText || item.title}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="font-display text-sm font-bold text-[#07346B] truncate">{item.title}</p>
                <p className="mt-1 text-xs text-[#687586]">
                  {item.type.toUpperCase()} · {formatBytes(item.sizeBytes)} · {item.section}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5 pt-2 border-t border-[#0756A5]/10">
                  <button
                    type="button"
                    onClick={() => void assignToHomepageHero(item)}
                    className="rounded border border-[#0756A5]/20 px-2 py-1 text-[11px] font-semibold text-[#0756A5] hover:bg-[#EAF4FF]"
                  >
                    Set Hero
                  </button>
                  {item.type === 'image' ? (
                    <button
                      type="button"
                      onClick={() => void assignAsLogo(item)}
                      className="rounded border border-[#0756A5]/20 px-2 py-1 text-[11px] font-semibold text-[#0756A5] hover:bg-[#EAF4FF]"
                    >
                      Set Logo
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => void togglePublish(item)}
                    className="rounded border border-[#0756A5]/20 px-2 py-1 text-[11px] font-semibold text-[#202B3C] hover:bg-[#F7FAFD]"
                  >
                    {item.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteItem(item.id)}
                    className="ml-auto rounded border border-[#DC2626]/20 p-1 text-[#DC2626] hover:bg-[#FEF2F2]"
                    title="Delete media"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
