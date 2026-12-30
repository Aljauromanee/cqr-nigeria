import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import type {
  LeadershipMember,
  MediaItem,
  ProgramEvent,
  RegisteredCertificate,
  SiteSettings,
  TrusteeMember,
} from '../../types/cqrn.ts';
import { useSite } from '../../context/SiteContext.tsx';

export function ContentModule() {
  const { toast, refreshSite } = useSite();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sData, mData] = await Promise.all([
        apiRequest<{ settings: SiteSettings }>('/api/admin/settings', {}, true),
        apiRequest<{ media: MediaItem[] }>('/api/media', {}, true),
      ]);
      setSettings(sData.settings);
      setMedia(mData.media);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load page settings.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await apiRequest<{ settings: SiteSettings }>(
        '/api/admin/settings',
        { method: 'PATCH', body: JSON.stringify(settings) },
        true,
      );
      setSettings(res.settings);
      await refreshSite();
      toast('Website content saved and published.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save content.', 'error');
    } finally {
      setSaving(false);
    }
  }

  function addLeader() {
    if (!settings) return;
    const next: LeadershipMember = {
      id: `lead-${Date.now()}`,
      name: '',
      role: '',
      bio: '',
      mediaUrl: '',
      order: settings.leadership.length,
      published: true,
    };
    setSettings({ ...settings, leadership: [...settings.leadership, next] });
  }

  function addTrustee() {
    if (!settings) return;
    const current = settings.trustees || [];
    const nextNum = current.length + 1;
    const next: TrusteeMember = {
      id: `trustee-${Date.now()}`,
      slug: `trustee-${String(nextNum).padStart(2, '0')}-${Date.now().toString().slice(-4)}`,
      name: '',
      title: '',
      bio: '',
      qualifications: '',
      responsibilities: [],
      location: '',
      termLabel: '',
      email: '',
      phone: '',
      mediaUrl: '',
      order: current.length,
      published: true,
      isSample: false,
    };
    setSettings({ ...settings, trustees: [...current, next] });
  }

  function addCertificate() {
    if (!settings) return;
    const current = settings.certificates || [];
    const next: RegisteredCertificate = {
      id: `cert-${Date.now()}`,
      title: '',
      issuingAuthority: '',
      registrationNumber: '',
      issueDate: '',
      fileUrl: '',
      fileType: 'image',
      description: '',
      published: true,
      isSample: false,
    };
    setSettings({ ...settings, certificates: [...current, next] });
  }

  function addProgram() {
    if (!settings) return;
    const next: ProgramEvent = {
      id: `prog-${Date.now()}`,
      title: '',
      summary: '',
      dateLabel: '',
      location: '',
      status: 'Upcoming',
      serviceArea: '',
      mediaUrl: '',
      published: true,
      createdAt: new Date().toISOString(),
    };
    setSettings({ ...settings, programs: [next, ...settings.programs] });
  }

  if (loading || !settings) {
    return (
      <div className="rounded-xl border border-[#0756A5]/12 bg-white p-8 text-center text-sm text-[#687586]">
        Loading page management...
      </div>
    );
  }

  const imageMedia = media.filter((m) => m.type === 'image');

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#07346B]">Page Content Management</h2>
          <p className="text-sm text-[#687586]">
            Update homepage, about, services, programs, leadership, contact, and footer content without editing code.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#0756A5] px-5 py-2 text-sm font-semibold text-white hover:bg-[#07346B] disabled:opacity-60 shrink-0"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* Homepage & Brand */}
      <section className="space-y-4 rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <h3 className="font-display text-lg font-bold text-[#07346B]">Homepage Hero &amp; Branding</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Official Logo</label>
            <select
              value={settings.logoMediaUrl}
              onChange={(e) => setSettings({ ...settings, logoMediaUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            >
              <option value="">Default Uploaded CQRN Logo</option>
              {imageMedia.map((m) => (
                <option key={m.id} value={m.url}>
                  {m.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Hero Image or Video</label>
            <select
              value={settings.heroMediaUrl}
              onChange={(e) => {
                const selected = media.find((m) => m.url === e.target.value);
                setSettings({
                  ...settings,
                  heroMediaUrl: e.target.value,
                  heroMediaType: selected ? selected.type : '',
                });
              }}
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            >
              <option value="">Default Hero Background (Online Qur’an Session)</option>
              <option value="/assets/aistudio/image_201b4f83.png">Uploaded Online Qur’an Session &amp; Mushaf</option>
              <option value="/assets/aistudio/image_0a3998b7.png">Uploaded Qur’an Stand Diagonal BG</option>
              <option value="/assets/aistudio/image_d5ca0637.png">Uploaded Students Hall Photo</option>
              {media.map((m) => (
                <option key={m.id} value={m.url}>
                  {m.title} ({m.type})
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">Hero Headline</label>
            <input
              value={settings.heroHeadline}
              onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">Hero Introduction</label>
            <textarea
              rows={3}
              value={settings.heroSubheadline}
              onChange={(e) => setSettings({ ...settings, heroSubheadline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* About, Vision & Mission */}
      <section className="space-y-4 rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <h3 className="font-display text-lg font-bold text-[#07346B]">About, Vision &amp; Mission</h3>
        <div>
          <label className="block text-xs font-semibold text-[#687586]">Homepage About Summary</label>
          <textarea
            rows={3}
            value={settings.aboutIntro}
            onChange={(e) => setSettings({ ...settings, aboutIntro: e.target.value })}
            className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Vision</label>
            <textarea
              rows={4}
              value={settings.vision}
              onChange={(e) => setSettings({ ...settings, vision: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Mission</label>
            <textarea
              rows={4}
              value={settings.mission}
              onChange={(e) => setSettings({ ...settings, mission: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Services (Fixed 3 official areas) */}
      <section className="space-y-5 rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <h3 className="font-display text-lg font-bold text-[#07346B]">Core Services (3 Official Areas)</h3>
        {settings.services.map((service, idx) => (
          <div key={service.id} className="space-y-3 rounded-lg border border-[#0756A5]/10 bg-[#F7FAFD] p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#687586]">Service Title</label>
                <input
                  value={service.title}
                  onChange={(e) => {
                    const next = [...settings.services];
                    next[idx] = { ...service, title: e.target.value };
                    setSettings({ ...settings, services: next });
                  }}
                  className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#687586]">Service Image</label>
                <select
                  value={service.mediaUrl}
                  onChange={(e) => {
                    const next = [...settings.services];
                    next[idx] = { ...service, mediaUrl: e.target.value };
                    setSettings({ ...settings, services: next });
                  }}
                  className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Branded Placeholder</option>
                  {imageMedia.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#687586]">Short Description</label>
              <textarea
                rows={2}
                value={service.shortDescription}
                onChange={(e) => {
                  const next = [...settings.services];
                  next[idx] = { ...service, shortDescription: e.target.value };
                  setSettings({ ...settings, services: next });
                }}
                className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#687586]">Detailed Description</label>
              <textarea
                rows={2}
                value={service.fullDescription}
                onChange={(e) => {
                  const next = [...settings.services];
                  next[idx] = { ...service, fullDescription: e.target.value };
                  setSettings({ ...settings, services: next });
                }}
                className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
        ))}
      </section>

      {/* Programs & Events */}
      <section className="space-y-4 rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-[#07346B]">Programs and Events</h3>
          <button
            type="button"
            onClick={addProgram}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0756A5]/25 px-3 py-1.5 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Program
          </button>
        </div>
        {settings.programs.length === 0 ? (
          <p className="text-sm text-[#687586]">No programs or events added yet.</p>
        ) : (
          <div className="space-y-3">
            {settings.programs.map((prog, idx) => (
              <div key={prog.id} className="grid grid-cols-1 gap-3 rounded-lg border border-[#0756A5]/10 bg-[#F7FAFD] p-4 sm:grid-cols-2">
                <input
                  required
                  placeholder="Program title"
                  value={prog.title}
                  onChange={(e) => {
                    const next = [...settings.programs];
                    next[idx] = { ...prog, title: e.target.value };
                    setSettings({ ...settings, programs: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  placeholder="Date label (e.g., March 2027)"
                  value={prog.dateLabel}
                  onChange={(e) => {
                    const next = [...settings.programs];
                    next[idx] = { ...prog, dateLabel: e.target.value };
                    setSettings({ ...settings, programs: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  placeholder="Location"
                  value={prog.location}
                  onChange={(e) => {
                    const next = [...settings.programs];
                    next[idx] = { ...prog, location: e.target.value };
                    setSettings({ ...settings, programs: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={prog.status}
                    onChange={(e) => {
                      const next = [...settings.programs];
                      next[idx] = { ...prog, status: e.target.value as ProgramEvent['status'] };
                      setSettings({ ...settings, programs: next });
                    }}
                    className="flex-1 rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({ ...settings, programs: settings.programs.filter((_, i) => i !== idx) })
                    }
                    className="rounded-lg border border-[#DC2626]/20 px-2.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Brief summary"
                  value={prog.summary}
                  onChange={(e) => {
                    const next = [...settings.programs];
                    next[idx] = { ...prog, summary: e.target.value };
                    setSettings({ ...settings, programs: next });
                  }}
                  className="sm:col-span-2 rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Leadership */}
      <section className="space-y-4 rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-[#07346B]">Leadership Profiles</h3>
          <button
            type="button"
            onClick={addLeader}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0756A5]/25 px-3 py-1.5 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Leader
          </button>
        </div>
        {settings.leadership.length === 0 ? (
          <p className="text-sm text-[#687586]">No verified leadership profiles added yet.</p>
        ) : (
          <div className="space-y-3">
            {settings.leadership.map((member, idx) => (
              <div key={member.id} className="grid grid-cols-1 gap-3 rounded-lg border border-[#0756A5]/10 bg-[#F7FAFD] p-4 sm:grid-cols-3">
                <input
                  required
                  placeholder="Full name"
                  value={member.name}
                  onChange={(e) => {
                    const next = [...settings.leadership];
                    next[idx] = { ...member, name: e.target.value };
                    setSettings({ ...settings, leadership: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Title / Role"
                  value={member.role}
                  onChange={(e) => {
                    const next = [...settings.leadership];
                    next[idx] = { ...member, role: e.target.value };
                    setSettings({ ...settings, leadership: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={member.mediaUrl}
                    onChange={(e) => {
                      const next = [...settings.leadership];
                      next[idx] = { ...member, mediaUrl: e.target.value };
                      setSettings({ ...settings, leadership: next });
                    }}
                    className="flex-1 rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">No Portrait</option>
                    {imageMedia.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        leadership: settings.leadership.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg border border-[#DC2626]/20 px-2.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Board of Trustees */}
      <section className="space-y-4 rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#07346B]">Board of Trustees</h3>
            <p className="text-xs text-[#687586]">Displayed on /board-of-trustees under Our Profile.</p>
          </div>
          <button
            type="button"
            onClick={addTrustee}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0756A5]/25 px-3 py-1.5 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Trustee
          </button>
        </div>
        {(settings.trustees || []).length === 0 ? (
          <p className="text-sm text-[#687586]">No verified trustee profiles added yet.</p>
        ) : (
          <div className="space-y-4">
            {(settings.trustees || []).map((member, idx) => (
              <div key={member.id} className="grid grid-cols-1 gap-3 rounded-lg border border-[#0756A5]/10 bg-[#F7FAFD] p-4 sm:grid-cols-3">
                <input
                  required
                  placeholder="Legal full name"
                  value={member.name}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = { ...member, name: e.target.value };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Position / Title"
                  value={member.title}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = { ...member, title: e.target.value };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <select
                    value={member.mediaUrl}
                    onChange={(e) => {
                      const next = [...(settings.trustees || [])];
                      next[idx] = { ...member, mediaUrl: e.target.value };
                      setSettings({ ...settings, trustees: next });
                    }}
                    className="flex-1 rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">No Portrait (Initials Placeholder)</option>
                    <option value="/assets/aistudio/image_7d1d9841.png">Uploaded Portrait (Suit)</option>
                    {imageMedia.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        trustees: (settings.trustees || []).filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg border border-[#DC2626]/20 px-2.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <input
                  placeholder="Profile URL slug (e.g., trustee-01-chairman)"
                  value={member.slug}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = { ...member, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm font-mono text-xs"
                />
                <input
                  placeholder="Location (e.g., Kano, Nigeria)"
                  value={member.location || ''}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = { ...member, location: e.target.value };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  placeholder="Tenure (e.g., 2024 – 2028)"
                  value={member.termLabel || ''}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = { ...member, termLabel: e.target.value };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  placeholder="Official email (optional)"
                  value={member.email || ''}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = { ...member, email: e.target.value };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  placeholder="Telephone (optional)"
                  value={member.phone || ''}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = { ...member, phone: e.target.value };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 rounded-lg border border-[#0756A5]/15 bg-white px-3 py-2 text-xs font-medium text-[#202B3C]">
                  <input
                    type="checkbox"
                    checked={Boolean(member.isSample)}
                    onChange={(e) => {
                      const next = [...(settings.trustees || [])];
                      next[idx] = { ...member, isSample: e.target.checked };
                      setSettings({ ...settings, trustees: next });
                    }}
                  />
                  Mark as sample profile
                </label>
                <textarea
                  rows={2}
                  placeholder="Qualifications & academic / institutional background"
                  value={member.qualifications || ''}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = { ...member, qualifications: e.target.value };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="sm:col-span-3 rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Full biography (use blank lines between paragraphs)"
                  value={member.bio}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = { ...member, bio: e.target.value };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="sm:col-span-3 rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Key responsibilities (one per line)"
                  value={(member.responsibilities || []).join('\n')}
                  onChange={(e) => {
                    const next = [...(settings.trustees || [])];
                    next[idx] = {
                      ...member,
                      responsibilities: e.target.value
                        .split('\n')
                        .map((line) => line.trim())
                        .filter(Boolean),
                    };
                    setSettings({ ...settings, trustees: next });
                  }}
                  className="sm:col-span-3 rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Registered Certificates */}
      <section className="space-y-4 rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#07346B]">Registered Certificates</h3>
            <p className="text-xs text-[#687586]">Upload certificate images to the Media Library first, or paste a verified document URL.</p>
          </div>
          <button
            type="button"
            onClick={addCertificate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0756A5]/25 px-3 py-1.5 text-xs font-semibold text-[#07346B] hover:bg-[#EAF4FF]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Certificate
          </button>
        </div>
        {(settings.certificates || []).length === 0 ? (
          <p className="text-sm text-[#687586]">No registered certificates added yet.</p>
        ) : (
          <div className="space-y-3">
            {(settings.certificates || []).map((cert, idx) => (
              <div key={cert.id} className="grid grid-cols-1 gap-3 rounded-lg border border-[#0756A5]/10 bg-[#F7FAFD] p-4 sm:grid-cols-2">
                <input
                  required
                  placeholder="Certificate title (e.g., CAC Certificate of Incorporation)"
                  value={cert.title}
                  onChange={(e) => {
                    const next = [...(settings.certificates || [])];
                    next[idx] = { ...cert, title: e.target.value };
                    setSettings({ ...settings, certificates: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  placeholder="Issuing authority"
                  value={cert.issuingAuthority}
                  onChange={(e) => {
                    const next = [...(settings.certificates || [])];
                    next[idx] = { ...cert, issuingAuthority: e.target.value };
                    setSettings({ ...settings, certificates: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  placeholder="Registration / Reference number"
                  value={cert.registrationNumber}
                  onChange={(e) => {
                    const next = [...(settings.certificates || [])];
                    next[idx] = { ...cert, registrationNumber: e.target.value };
                    setSettings({ ...settings, certificates: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <input
                  placeholder="Issue date"
                  value={cert.issueDate}
                  onChange={(e) => {
                    const next = [...(settings.certificates || [])];
                    next[idx] = { ...cert, issueDate: e.target.value };
                    setSettings({ ...settings, certificates: next });
                  }}
                  className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                {cert.fileType === 'pdf' ? (
                  <input
                    type="url"
                    placeholder="https://... (verified PDF certificate link)"
                    value={cert.fileUrl}
                    onChange={(e) => {
                      const next = [...(settings.certificates || [])];
                      next[idx] = { ...cert, fileUrl: e.target.value };
                      setSettings({ ...settings, certificates: next });
                    }}
                    className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                  />
                ) : (
                  <select
                    value={cert.fileUrl}
                    onChange={(e) => {
                      const next = [...(settings.certificates || [])];
                      next[idx] = { ...cert, fileUrl: e.target.value };
                      setSettings({ ...settings, certificates: next });
                    }}
                    className="rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                  >
                    <option value="">Select certificate image from Media Library...</option>
                    {imageMedia.map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                )}
                <div className="flex gap-2">
                  <select
                    value={cert.fileType}
                    onChange={(e) => {
                      const next = [...(settings.certificates || [])];
                      next[idx] = { ...cert, fileType: e.target.value as 'image' | 'pdf' };
                      setSettings({ ...settings, certificates: next });
                    }}
                    className="flex-1 rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                  >
                    <option value="image">Image</option>
                    <option value="pdf">PDF Link</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        certificates: (settings.certificates || []).filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg border border-[#DC2626]/20 px-2.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  placeholder="Optional description or note"
                  value={cert.description}
                  onChange={(e) => {
                    const next = [...(settings.certificates || [])];
                    next[idx] = { ...cert, description: e.target.value };
                    setSettings({ ...settings, certificates: next });
                  }}
                  className="sm:col-span-2 rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-sm"
                />
                <label className="sm:col-span-2 flex items-center gap-2 text-xs font-medium text-[#202B3C]">
                  <input
                    type="checkbox"
                    checked={Boolean(cert.isSample)}
                    onChange={(e) => {
                      const next = [...(settings.certificates || [])];
                      next[idx] = { ...cert, isSample: e.target.checked };
                      setSettings({ ...settings, certificates: next });
                    }}
                  />
                  Mark as sample certificate (uncheck after uploading the official verified document)
                </label>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Donation & Bank Account Details */}
      <section className="space-y-4 rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <div>
          <h3 className="font-display text-lg font-bold text-[#07346B]">Donation &amp; Official Bank Details</h3>
          <p className="text-xs text-[#687586]">
            Displayed on the public /donate page. Only enter verified official CQRN bank account details.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">Donate Page Headline</label>
            <input
              value={settings.donation?.headline || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  donation: { ...settings.donation, headline: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">Donate Page Description</label>
            <textarea
              rows={2}
              value={settings.donation?.description || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  donation: { ...settings.donation, description: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Official Bank Name</label>
            <input
              placeholder="e.g., First Bank / Jaiz Bank"
              value={settings.donation?.bankName || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  donation: { ...settings.donation, bankName: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Account Name</label>
            <input
              value={settings.donation?.accountName || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  donation: { ...settings.donation, accountName: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Account Number</label>
            <input
              placeholder="Official account number"
              value={settings.donation?.accountNumber || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  donation: { ...settings.donation, accountNumber: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Sort Code / SWIFT / IBAN (Optional)</label>
            <input
              value={settings.donation?.sortCodeOrSwift || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  donation: { ...settings.donation, sortCodeOrSwift: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Currency</label>
            <input
              placeholder="NGN"
              value={settings.donation?.currency || 'NGN'}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  donation: { ...settings.donation, currency: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">
              Paystack Payment Link (Optional Direct One-Click URL)
            </label>
            <input
              type="url"
              placeholder="https://paystack.shop/pay/your-cqrn-link"
              value={settings.donation?.paystackPaymentLink || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  donation: { ...settings.donation, paystackPaymentLink: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm font-mono"
            />
            <p className="mt-1 text-[11px] text-[#687586]">
              For dynamic checkout amounts and instant verification receipts, configure <code className="font-mono">PAYSTACK_SECRET_KEY</code> in your server Secrets. Alternatively, paste an official <code className="font-mono">https://paystack.shop/pay/...</code> or <code className="font-mono">https://paystack.com/pay/...</code> link here.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">Additional Donor Instructions</label>
            <textarea
              rows={2}
              value={settings.donation?.instructions || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  donation: { ...settings.donation, instructions: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Contact Info & Footer */}
      <section className="space-y-4 rounded-xl border border-[#0756A5]/12 bg-white p-6">
        <h3 className="font-display text-lg font-bold text-[#07346B]">Official Contact &amp; Footer Information</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">Official Office Address</label>
            <input
              value={settings.contact.officialAddress}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, officialAddress: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Phone Number</label>
            <input
              value={settings.contact.phoneNumber}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, phoneNumber: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">WhatsApp Number</label>
            <input
              value={settings.contact.whatsappNumber}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, whatsappNumber: e.target.value },
                })
              }
              placeholder="e.g., +234 803 453 3918, +234 703 001 7777"
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Official Email / Gmail</label>
            <input
              type="email"
              value={settings.contact.emailAddress}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, emailAddress: e.target.value },
                })
              }
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Working Hours</label>
            <input
              value={settings.contact.workingHours}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, workingHours: e.target.value },
                })
              }
              placeholder="e.g., Monday – Friday, 9:00 AM – 5:00 PM"
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">Google Maps Embed URL (only after official address is set)</label>
            <input
              value={settings.contact.googleMapsEmbedUrl}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, googleMapsEmbedUrl: e.target.value },
                })
              }
              placeholder="https://www.google.com/maps/embed?..."
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 border-t border-[#0756A5]/10 pt-4">
            <p className="text-xs font-semibold text-[#07346B] mb-3">Social Media Profile Links</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(
                [
                  { key: 'x', label: 'X (Twitter)', placeholder: 'https://x.com/...' },
                  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
                  { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@...' },
                  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/...' },
                  { key: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/...' },
                  { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/...' },
                ] as const
              ).map((item) => (
                <div key={item.key}>
                  <label className="block text-[11px] font-semibold text-[#687586]">{item.label}</label>
                  <input
                    type="url"
                    value={settings.contact.socialLinks?.[item.key] || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        contact: {
                          ...settings.contact,
                          socialLinks: {
                            ...settings.contact.socialLinks,
                            [item.key]: e.target.value,
                          },
                        },
                      })
                    }
                    placeholder={item.placeholder}
                    className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">Footer Description</label>
            <textarea
              rows={2}
              value={settings.footerDescription}
              onChange={(e) => setSettings({ ...settings, footerDescription: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#687586]">Copyright Notice</label>
            <input
              value={settings.copyrightText}
              onChange={(e) => setSettings({ ...settings, copyrightText: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>
    </form>
  );
}
