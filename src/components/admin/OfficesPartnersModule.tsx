import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Flag,
  Globe2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { apiRequest, uploadMediaWithProgress } from '../../lib/api.ts';
import type {
  MediaItem,
  OfficeBranch,
  OfficeType,
  Partner,
  PartnerCategory,
} from '../../types/cqrn.ts';
import { PARTNER_CATEGORIES } from '../../types/cqrn.ts';
import { useSite } from '../../context/SiteContext.tsx';
import { LocationSelectorModal } from '../LocationSelectorModal.tsx';
import { normalizeOfficeType } from '../../data/locations.ts';

const MAX_LOGO_BYTES = 10 * 1024 * 1024;
const ALLOWED_LOGO_EXTS = /\.(jpe?g|png|webp|gif)$/i;

export function OfficesModule({ onDataChange }: { onDataChange: () => void }) {
  const { toast, refreshSite } = useSite();
  const [offices, setOffices] = useState<OfficeBranch[]>([]);
  const [mediaImages, setMediaImages] = useState<MediaItem[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<OfficeBranch | null>(null);
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [officeType, setOfficeType] = useState<OfficeType>('State');
  const [state, setState] = useState('');
  const [address, setAddress] = useState('');
  const [representativeName, setRepresentativeName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [activitiesSummary, setActivitiesSummary] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [published, setPublished] = useState(true);

  const load = useCallback(async () => {
    try {
      const [oData, mData] = await Promise.all([
        apiRequest<{ offices: OfficeBranch[] }>('/api/admin/offices', {}, true),
        apiRequest<{ media: MediaItem[] }>('/api/media', {}, true),
      ]);
      setOffices(
        oData.offices.map((o) => ({
          ...o,
          officeType: normalizeOfficeType(o.officeType),
        })),
      );
      setMediaImages(mData.media.filter((m) => m.type === 'image'));
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load offices.', 'error');
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  function openForm(item?: OfficeBranch) {
    if (item) {
      setEditing(item);
      setName(item.name);
      setOfficeType(normalizeOfficeType(item.officeType));
      setState(item.state);
      setAddress(item.address);
      setRepresentativeName(item.representativeName);
      setPhoneNumber(item.phoneNumber);
      setEmail(item.email);
      setActivitiesSummary(item.activitiesSummary);
      setMediaUrl(item.mediaUrl);
      setPublished(item.published);
    } else {
      setEditing(null);
      setName('');
      setOfficeType('State');
      setState('');
      setAddress('');
      setRepresentativeName('');
      setPhoneNumber('');
      setEmail('');
      setActivitiesSummary('');
      setMediaUrl('');
      setPublished(true);
    }
    setOpen(true);
  }

  function handleSelectOfficeType(nextType: OfficeType) {
    if (nextType !== officeType) {
      setState('');
    }
    setOfficeType(nextType);
    setLocationModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!state.trim()) {
      toast(
        officeType === 'International'
          ? 'Please select a continent.'
          : officeType === 'National'
            ? 'Please select a country and capital city.'
            : 'Please select a state.',
        'error',
      );
      setLocationModalOpen(true);
      return;
    }

    const payload = {
      name,
      officeType,
      state,
      address,
      representativeName,
      phoneNumber,
      email,
      activitiesSummary,
      mediaUrl,
      published,
    };
    try {
      if (editing) {
        await apiRequest(
          `/api/offices/${editing.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
          true,
        );
        toast('Office updated.', 'success');
      } else {
        await apiRequest(
          '/api/offices',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
          true,
        );
        toast('Office added.', 'success');
      }
      setOpen(false);
      await load();
      await refreshSite();
      onDataChange();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save office.', 'error');
    }
  }

  async function removeOffice(id: string) {
    try {
      await apiRequest(`/api/offices/${id}`, { method: 'DELETE' }, true);
      await load();
      await refreshSite();
      onDataChange();
      toast('Office deleted.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to delete office.', 'error');
    }
  }

  const locationFieldLabel =
    officeType === 'International'
      ? 'Continent'
      : officeType === 'National'
        ? 'Country & Capital City'
        : 'Nigerian State';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#07346B]">Offices &amp; Branches</h2>
          <p className="text-sm text-[#687586]">
            Manage International (by continent), National (by country capital), and State branch offices.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm()}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0756A5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#07346B]"
        >
          <Plus className="h-4 w-4" />
          Add Office
        </button>
      </div>

      {offices.length === 0 ? (
        <div className="rounded-xl border border-[#0756A5]/12 bg-white p-10 text-center text-sm text-[#687586]">
          No offices added yet. Add verified International, National, or State office details above.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {offices.map((o) => (
            <article key={o.id} className="rounded-xl border border-[#0756A5]/12 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#0756A5]">
                    {o.officeType} · {o.state} · {o.published ? 'Published' : 'Hidden'}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#07346B]">{o.name}</h3>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openForm(o)}
                    className="rounded border border-[#0756A5]/20 p-1.5 text-[#07346B] hover:bg-[#EAF4FF]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void removeOffice(o.id)}
                    className="rounded border border-[#DC2626]/20 p-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-sm text-[#202B3C]">{o.address}</p>
              {o.representativeName ? (
                <p className="mt-1 text-xs text-[#687586]">Rep: {o.representativeName}</p>
              ) : null}
            </article>
          ))}
        </div>
      )}

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#0756A5]/10 pb-3">
              <h3 className="font-display text-lg font-bold text-[#07346B]">
                {editing ? 'Edit Office' : 'Add Office'}
              </h3>
              <button type="button" onClick={() => setOpen(false)} className="p-1 text-[#687586]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <input
                required
                placeholder="Office name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
              />

              {/* Office Tier Selector — clicking any tier opens its searchable popup */}
              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#687586]">
                  Office Level (click to open searchable selector)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'International', icon: Globe2 },
                      { key: 'National', icon: Flag },
                      { key: 'State', icon: MapPin },
                    ] as const
                  ).map(({ key, icon: Icon }) => {
                    const active = officeType === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleSelectOfficeType(key)}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#0756A5] bg-[#0756A5] text-white'
                            : 'border-[#0756A5]/20 bg-[#F7FAFD] text-[#07346B] hover:bg-[#EAF4FF]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{key}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Searchable Location Trigger */}
              <div>
                <p className="mb-1.5 text-xs font-semibold text-[#687586]">{locationFieldLabel}</p>
                <button
                  type="button"
                  onClick={() => setLocationModalOpen(true)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#0756A5]/25 bg-[#F7FAFD] px-3.5 py-2.5 text-left text-sm transition-colors hover:border-[#0756A5] hover:bg-[#EAF4FF]/60"
                >
                  <span className={state ? 'font-medium text-[#07346B]' : 'text-[#687586]'}>
                    {state || `Click to search & select ${locationFieldLabel.toLowerCase()}...`}
                  </span>
                  <Search className="h-4 w-4 shrink-0 text-[#0756A5]" />
                </button>
              </div>

              <input
                required
                placeholder="Official street address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Representative name"
                  value={representativeName}
                  onChange={(e) => setRepresentativeName(e.target.value)}
                  className="rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Phone number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
                />
                <select
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  className="rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
                >
                  <option value="">No photo</option>
                  {mediaImages.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={3}
                placeholder="Branch activities summary"
                value={activitiesSummary}
                onChange={(e) => setActivitiesSummary(e.target.value)}
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-sm text-[#202B3C]">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                Publish publicly on Offices page
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-[#0756A5]/20 px-4 py-2 text-xs font-semibold text-[#687586]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0756A5] px-5 py-2 text-xs font-semibold text-white hover:bg-[#07346B]"
                >
                  Save Office
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <LocationSelectorModal
        open={locationModalOpen}
        officeType={officeType}
        selectedValue={state}
        onSelect={(val) => setState(val)}
        onClose={() => setLocationModalOpen(false)}
      />
    </div>
  );
}

export function PartnersModule({ onDataChange }: { onDataChange: () => void }) {
  const { toast, refreshSite } = useSite();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [mediaImages, setMediaImages] = useState<MediaItem[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Partner | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<PartnerCategory>(PARTNER_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [published, setPublished] = useState(true);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(async () => {
    try {
      const [pData, mData] = await Promise.all([
        apiRequest<{ partners: Partner[] }>('/api/admin/partners', {}, true),
        apiRequest<{ media: MediaItem[] }>('/api/media', {}, true),
      ]);
      setPartners(pData.partners);
      setMediaImages(mData.media.filter((m) => m.type === 'image'));
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to load partners.', 'error');
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  function openForm(item?: Partner) {
    if (item) {
      setEditing(item);
      setName(item.name);
      setCategory(item.category);
      setDescription(item.description);
      setLogoUrl(item.logoUrl);
      setWebsiteUrl(item.websiteUrl);
      setPublished(item.published);
    } else {
      setEditing(null);
      setName('');
      setCategory(PARTNER_CATEGORIES[0]);
      setDescription('');
      setLogoUrl('');
      setWebsiteUrl('');
      setPublished(true);
    }
    setUploadProgress(0);
    setOpen(true);
  }

  async function handleDirectLogoUpload(file: File | null) {
    if (!file) return;
    if (!file.type.startsWith('image/') && !ALLOWED_LOGO_EXTS.test(file.name)) {
      toast('Please select a valid image file (JPG, PNG, WEBP, or GIF).', 'error');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      toast('Partner logo must be 10 MB or smaller.', 'error');
      return;
    }

    setUploadingLogo(true);
    setUploadProgress(0);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', name.trim() ? `${name.trim()} Logo` : file.name.replace(/\.[^.]+$/, ''));
      formData.append('caption', 'Official partner logo for marquee display');
      formData.append('section', 'partners');
      formData.append('published', 'true');

      const result = await uploadMediaWithProgress(formData, setUploadProgress);
      setLogoUrl(result.media.url);
      setMediaImages((prev) => [result.media, ...prev]);
      toast('Partner logo uploaded and selected.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to upload partner logo.', 'error');
    } finally {
      setUploadingLogo(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    const payload = { name, category, description, logoUrl, websiteUrl, published };
    try {
      if (editing) {
        await apiRequest(
          `/api/partners/${editing.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          },
          true,
        );
        toast('Partner updated.', 'success');
      } else {
        await apiRequest(
          '/api/partners',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          },
          true,
        );
        toast('Partner added to marquee.', 'success');
      }
      setOpen(false);
      await load();
      await refreshSite();
      onDataChange();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to save partner.', 'error');
    }
  }

  async function removePartner(id: string) {
    try {
      await apiRequest(`/api/partners/${id}`, { method: 'DELETE' }, true);
      await load();
      await refreshSite();
      onDataChange();
      toast('Partner removed.', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to remove partner.', 'error');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#07346B]">
            Partner Management (Logo Marquee)
          </h2>
          <p className="text-sm text-[#687586]">
            Published real company logos automatically scroll right-to-left in the public Partners marquee. Controlled exclusively by the administrator.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openForm()}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0756A5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#07346B]"
        >
          <Plus className="h-4 w-4" />
          Add Partner
        </button>
      </div>

      {partners.length === 0 ? (
        <div className="rounded-xl border border-[#0756A5]/12 bg-white p-10 text-center text-sm text-[#687586]">
          No confirmed partner logos added yet. Upload real partner company logos above to start the right-to-left marquee.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {partners.map((p) => (
            <article key={p.id} className="rounded-xl border border-[#0756A5]/12 bg-white p-5">
              {p.logoUrl ? (
                <div className="cqrn-partner-tile mb-3 flex h-16 items-center justify-center rounded-lg border border-[#0756A5]/12 bg-[#F7FAFD] px-4">
                  <img
                    src={p.logoUrl}
                    alt={`${p.name} logo`}
                    referrerPolicy="no-referrer"
                    className="max-h-10 w-auto max-w-[140px] object-contain"
                  />
                </div>
              ) : null}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-[#687586]">
                    {p.category} · {p.published ? 'Published' : 'Hidden'}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-[#07346B]">{p.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openForm(p)}
                    className="rounded border border-[#0756A5]/20 p-1.5 text-[#07346B] hover:bg-[#EAF4FF]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void removePartner(p.id)}
                    className="rounded border border-[#DC2626]/20 p-1.5 text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {p.description ? <p className="mt-2 text-xs text-[#687586]">{p.description}</p> : null}
            </article>
          ))}
        </div>
      )}

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#0756A5]/10 pb-3">
              <h3 className="font-display text-lg font-bold text-[#07346B]">
                {editing ? 'Edit Partner' : 'Add Partner'}
              </h3>
              <button type="button" onClick={() => setOpen(false)} className="p-1 text-[#687586]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <input
                required
                placeholder="Verified partner / company name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PartnerCategory)}
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
              >
                {PARTNER_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {/* Direct Logo Upload + Existing Media Picker */}
              <div className="rounded-xl border border-[#0756A5]/15 bg-[#F7FAFD] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#07346B]">Company Logo</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => void handleDirectLogoUpload(e.target.files?.[0] ?? null)}
                  />
                  <button
                    type="button"
                    disabled={uploadingLogo}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0756A5] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#07346B] disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingLogo ? `Uploading ${uploadProgress}%` : 'Upload Logo File'}
                  </button>
                </div>

                {logoUrl ? (
                  <div className="cqrn-partner-tile flex h-20 items-center justify-center rounded-lg border border-[#0756A5]/15 bg-white px-4">
                    <img
                      src={logoUrl}
                      alt="Selected partner logo preview"
                      referrerPolicy="no-referrer"
                      className="max-h-12 w-auto max-w-[160px] object-contain"
                    />
                  </div>
                ) : null}

                <select
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="w-full rounded-lg border border-[#0756A5]/20 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Or pick an existing image from Media Library...</option>
                  {mediaImages.map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="url"
                placeholder="Official website URL (https://...)"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Brief collaboration description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-[#0756A5]/20 bg-[#F7FAFD] px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-sm text-[#202B3C]">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                Publish publicly in right-to-left Logo Marquee
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-[#0756A5]/20 px-4 py-2 text-xs font-semibold text-[#687586]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0756A5] px-5 py-2 text-xs font-semibold text-white hover:bg-[#07346B]"
                >
                  Save Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
