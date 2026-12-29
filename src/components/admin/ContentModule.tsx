import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import type { LeadershipMember, MediaItem, ProgramEvent, SiteSettings } from '../../types/cqrn.ts';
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
              <option value="">Default CQRN Emblem Placeholder</option>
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
              <option value="">Branded CQRN Placeholder</option>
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
              placeholder="e.g., 2348012345678"
              className="mt-1 w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#687586]">Official Email</label>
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
