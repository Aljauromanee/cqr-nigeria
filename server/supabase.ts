import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  BlogComment,
  BlogPost,
  Candidate,
  ContactMessage,
  DonationRecord,
  MediaItem,
  OfficeBranch,
  Partner,
  SiteSettings,
} from '../src/types/cqrn.ts';
import type { StoreSchema } from './store.ts';
import { normalizeOfficeType } from '../src/data/locations.ts';

export interface SupabaseStatus {
  configured: boolean;
  connected: boolean;
  lastError: string | null;
  lastSyncedAt: string | null;
}

const ARABIC_ORG_NAME = 'مَرْكَزُ حُفَّاظِ الْقُرْآنِ فِي نِيجِيرِيَا';

let cachedClient: SupabaseClient | null = null;
let cachedConfigKey = '';

const statusState: SupabaseStatus = {
  configured: false,
  connected: false,
  lastError: null,
  lastSyncedAt: null,
};

function readSupabaseConfig(): { url: string; serviceRoleKey: string } | null {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !serviceRoleKey) {
    statusState.configured = false;
    return null;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      statusState.configured = false;
      statusState.lastError = 'https://hlcmainaotcjkjveirtz.supabase.co/rest/v1/';
      return null;
    }
    statusState.configured = true;
    return { url: parsed.origin, serviceRoleKey };
  } catch {
    statusState.configured = false;
    statusState.lastError = 'sb_publishable_oMxtjWSEsUH3GgKTR0wWrw_6sTyXKGN';
    return null;
  }
}

export function isSupabaseConfigured(): boolean {
  return Boolean(readSupabaseConfig());
}

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = readSupabaseConfig();
  if (!cfg) return null;
  const key = `${cfg.url}|${cfg.serviceRoleKey.length}`;
  if (cachedClient && cachedConfigKey === key) return cachedClient;

  cachedClient = createClient(cfg.url, cfg.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  cachedConfigKey = key;
  return cachedClient;
}

export function getSupabaseStatus(): SupabaseStatus {
  readSupabaseConfig();
  return { ...statusState };
}

// ---------- MAPPERS: DB (snake_case) <-> App (camelCase) ----------

function toSettingsRow(s: SiteSettings) {
  return {
    id: 1,
    organization_name: s.organizationName,
    arabic_name: ARABIC_ORG_NAME,
    short_name: s.shortName,
    tagline: s.tagline,
    logo_media_url: s.logoMediaUrl,
    hero_headline: s.heroHeadline,
    hero_subheadline: s.heroSubheadline,
    hero_media_url: s.heroMediaUrl,
    hero_media_type: s.heroMediaType,
    about_intro: s.aboutIntro,
    about_paragraphs: s.aboutParagraphs,
    founded_year: s.foundedYear,
    founder_name: s.founderName,
    vision: s.vision,
    mission: s.mission,
    objectives: s.objectives,
    core_values: s.coreValues,
    services: s.services,
    leadership: s.leadership,
    trustees: s.trustees,
    certificates: s.certificates,
    programs: s.programs,
    contact: s.contact,
    donation: s.donation,
    footer_description: s.footerDescription,
    copyright_text: s.copyrightText,
    seo_title_suffix: s.seoTitleSuffix,
    seo_default_description: s.seoDefaultDescription,
    updated_at: s.updatedAt || new Date().toISOString(),
  };
}

function fromSettingsRow(row: Record<string, unknown>, fallback: SiteSettings): { settings: SiteSettings; needsSeedUpdate: boolean } {
  const str = (key: string, fb: string): string => {
    const val = row[key];
    return typeof val === 'string' && val.trim().length > 0 ? val : fb;
  };
  const arr = <T>(key: string, fb: T[]): T[] => {
    const val = row[key];
    return Array.isArray(val) && val.length > 0 ? (val as T[]) : fb;
  };
  const obj = <T extends Record<string, unknown>>(key: string, fb: T): T => {
    const val = row[key];
    return val && typeof val === 'object' && !Array.isArray(val) ? { ...fb, ...(val as Partial<T>) } : fb;
  };

  const needsSeedUpdate =
    !String(row.hero_headline || '').trim() ||
    !String(row.about_intro || '').trim() ||
    !Array.isArray(row.trustees) ||
    row.trustees.length === 0 ||
    !Array.isArray(row.services) ||
    row.services.length !== 3;

  const rawContact = obj('contact', fallback.contact as unknown as Record<string, unknown>) as unknown as SiteSettings['contact'];
  const rawDonation = obj('donation', fallback.donation as unknown as Record<string, unknown>) as unknown as SiteSettings['donation'];

  const settings: SiteSettings = {
    organizationName: str('organization_name', fallback.organizationName),
    shortName: str('short_name', fallback.shortName),
    tagline: str('tagline', fallback.tagline),
    logoMediaUrl: str('logo_media_url', fallback.logoMediaUrl),
    heroHeadline: str('hero_headline', fallback.heroHeadline),
    heroSubheadline: str('hero_subheadline', fallback.heroSubheadline),
    heroMediaUrl: str('hero_media_url', fallback.heroMediaUrl),
    heroMediaType:
      row.hero_media_type === 'video' || row.hero_media_type === 'image' || row.hero_media_type === ''
        ? (row.hero_media_type as SiteSettings['heroMediaType'])
        : fallback.heroMediaType,
    aboutIntro: str('about_intro', fallback.aboutIntro),
    aboutParagraphs: arr('about_paragraphs', fallback.aboutParagraphs),
    foundedYear: str('founded_year', fallback.foundedYear),
    founderName: str('founder_name', fallback.founderName),
    vision: str('vision', fallback.vision),
    mission: str('mission', fallback.mission),
    objectives: arr('objectives', fallback.objectives),
    coreValues: arr('core_values', fallback.coreValues),
    services:
      Array.isArray(row.services) && row.services.length === 3
        ? (row.services as SiteSettings['services'])
        : fallback.services,
    leadership: Array.isArray(row.leadership) ? (row.leadership as SiteSettings['leadership']) : [],
    trustees: arr('trustees', fallback.trustees),
    certificates: arr('certificates', fallback.certificates),
    programs: Array.isArray(row.programs) ? (row.programs as SiteSettings['programs']) : [],
    contact: {
      ...fallback.contact,
      ...rawContact,
      officialAddress: rawContact.officialAddress || fallback.contact.officialAddress,
      phoneNumber: rawContact.phoneNumber || fallback.contact.phoneNumber,
      whatsappNumber: rawContact.whatsappNumber || fallback.contact.whatsappNumber,
      socialLinks: {
        ...fallback.contact.socialLinks,
        ...(rawContact.socialLinks || {}),
      },
    },
    donation: {
      ...fallback.donation,
      ...rawDonation,
      paystackPaymentLink: rawDonation.paystackPaymentLink || '',
    },
    footerDescription: str('footer_description', fallback.footerDescription),
    copyrightText: str('copyright_text', fallback.copyrightText),
    seoTitleSuffix: str('seo_title_suffix', fallback.seoTitleSuffix),
    seoDefaultDescription: str('seo_default_description', fallback.seoDefaultDescription),
    updatedAt: typeof row.updated_at === 'string' ? row.updated_at : fallback.updatedAt,
  };

  return { settings, needsSeedUpdate };
}

function normalizeIsoDate(value: string): string {
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return trimmed;
}

function toCandidateRow(c: Candidate) {
  return {
    id: c.id,
    reference_number: c.referenceNumber,
    full_name: c.fullName,
    gender: c.gender,
    date_of_birth: normalizeIsoDate(c.dateOfBirth),
    nationality: c.nationality,
    state_of_origin: c.stateOfOrigin,
    lga: c.lga,
    residential_address: c.residentialAddress,
    phone_number: c.phoneNumber,
    email: c.email,
    guardian_name: c.guardianName,
    guardian_phone: c.guardianPhone,
    institution_name: c.institutionName,
    institution_state: c.institutionState,
    teacher_name: c.teacherName,
    memorization_status: c.memorizationStatus,
    years_of_learning: c.yearsOfLearning,
    additional_info: c.additionalInfo,
    passport_photo_url: c.passportPhotoUrl,
    supporting_doc_url: c.supportingDocUrl,
    supporting_doc_name: c.supportingDocName,
    status: c.status,
    review_notes: c.reviewNotes,
    created_at: c.createdAt,
    updated_at: c.updatedAt,
  };
}

function fromCandidateRow(row: Record<string, unknown>): Candidate {
  return {
    id: String(row.id),
    referenceNumber: String(row.reference_number || ''),
    fullName: String(row.full_name || ''),
    gender: row.gender === 'Female' ? 'Female' : 'Male',
    dateOfBirth: String(row.date_of_birth || ''),
    nationality: String(row.nationality || 'Nigerian'),
    stateOfOrigin: String(row.state_of_origin || ''),
    lga: String(row.lga || ''),
    residentialAddress: String(row.residential_address || ''),
    phoneNumber: String(row.phone_number || ''),
    email: String(row.email || ''),
    guardianName: String(row.guardian_name || ''),
    guardianPhone: String(row.guardian_phone || ''),
    institutionName: String(row.institution_name || ''),
    institutionState: String(row.institution_state || ''),
    teacherName: String(row.teacher_name || ''),
    memorizationStatus: String(row.memorization_status || ''),
    yearsOfLearning: Number(row.years_of_learning || 0),
    additionalInfo: String(row.additional_info || ''),
    passportPhotoUrl: String(row.passport_photo_url || ''),
    supportingDocUrl: String(row.supporting_doc_url || ''),
    supportingDocName: String(row.supporting_doc_name || ''),
    status:
      row.status === 'Approved' || row.status === 'Rejected' ? row.status : 'Pending',
    reviewNotes: String(row.review_notes || ''),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function toBlogRow(b: BlogPost) {
  return {
    id: b.id,
    slug: b.slug,
    title: b.title,
    excerpt: b.excerpt,
    content: b.content,
    author_name: b.authorName,
    category: b.category,
    featured_image_url: b.featuredImageUrl,
    status: b.status,
    published_at: b.publishedAt,
    created_at: b.createdAt,
    updated_at: b.updatedAt,
  };
}

function fromBlogRow(row: Record<string, unknown>): BlogPost {
  return {
    id: String(row.id),
    slug: String(row.slug || ''),
    title: String(row.title || ''),
    excerpt: String(row.excerpt || ''),
    content: String(row.content || ''),
    authorName: String(row.author_name || 'CQRN Editorial Team'),
    category: String(row.category || 'News and Updates'),
    featuredImageUrl: String(row.featured_image_url || ''),
    status:
      row.status === 'Published' || row.status === 'Unpublished' ? row.status : 'Draft',
    publishedAt: typeof row.published_at === 'string' ? row.published_at : null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function toCommentRow(c: BlogComment) {
  return {
    id: c.id,
    blog_id: c.blogId,
    parent_id: c.parentId || null,
    author_name: c.authorName,
    author_email: c.authorEmail,
    content: c.content,
    status: c.status,
    admin_reply: c.adminReply,
    created_at: c.createdAt,
    updated_at: c.updatedAt,
  };
}

function fromCommentRow(row: Record<string, unknown>): BlogComment {
  return {
    id: String(row.id),
    blogId: String(row.blog_id || ''),
    parentId: typeof row.parent_id === 'string' ? row.parent_id : null,
    authorName: String(row.author_name || ''),
    authorEmail: String(row.author_email || ''),
    content: String(row.content || ''),
    status:
      row.status === 'Approved' || row.status === 'Rejected' || row.status === 'Flagged'
        ? row.status
        : 'Pending',
    adminReply: String(row.admin_reply || ''),
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function toMediaRow(m: MediaItem) {
  return {
    id: m.id,
    filename: m.filename,
    url: m.url,
    original_name: m.originalName,
    mime_type: m.mimeType,
    type: m.type,
    size_bytes: m.sizeBytes,
    title: m.title,
    description: m.description,
    alt_text: m.altText,
    section: m.section,
    published: m.published,
    uploaded_at: m.uploadedAt,
    updated_at: m.updatedAt,
  };
}

function fromMediaRow(row: Record<string, unknown>): MediaItem {
  return {
    id: String(row.id),
    filename: String(row.filename || ''),
    url: String(row.url || ''),
    originalName: String(row.original_name || ''),
    mimeType: String(row.mime_type || ''),
    type: row.type === 'video' ? 'video' : 'image',
    sizeBytes: Number(row.size_bytes || 0),
    title: String(row.title || ''),
    description: String(row.description || ''),
    altText: String(row.alt_text || ''),
    section: (typeof row.section === 'string' ? row.section : 'general') as MediaItem['section'],
    published: row.published !== false,
    uploadedAt: String(row.uploaded_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function toOfficeRow(o: OfficeBranch) {
  return {
    id: o.id,
    name: o.name,
    office_type: o.officeType,
    state: o.state,
    address: o.address,
    representative_name: o.representativeName,
    phone_number: o.phoneNumber,
    email: o.email,
    activities_summary: o.activitiesSummary,
    media_url: o.mediaUrl,
    published: o.published,
    created_at: o.createdAt,
    updated_at: o.updatedAt,
  };
}

function fromOfficeRow(row: Record<string, unknown>): OfficeBranch {
  return {
    id: String(row.id),
    name: String(row.name || ''),
    officeType: normalizeOfficeType(row.office_type),
    state: String(row.state || ''),
    address: String(row.address || ''),
    representativeName: String(row.representative_name || ''),
    phoneNumber: String(row.phone_number || ''),
    email: String(row.email || ''),
    activitiesSummary: String(row.activities_summary || ''),
    mediaUrl: String(row.media_url || ''),
    published: row.published !== false,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function toPartnerRow(p: Partner) {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    description: p.description,
    logo_url: p.logoUrl,
    website_url: p.websiteUrl,
    published: p.published,
    created_at: p.createdAt,
    updated_at: p.updatedAt,
  };
}

function fromPartnerRow(row: Record<string, unknown>): Partner {
  return {
    id: String(row.id),
    name: String(row.name || ''),
    category: String(row.category || 'Qur’anic organizations') as Partner['category'],
    description: String(row.description || ''),
    logoUrl: String(row.logo_url || ''),
    websiteUrl: String(row.website_url || ''),
    published: row.published !== false,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

function toMessageRow(m: ContactMessage) {
  return {
    id: m.id,
    full_name: m.fullName,
    email: m.email,
    phone_number: m.phoneNumber,
    subject: m.subject,
    message: m.message,
    is_read: m.isRead,
    created_at: m.createdAt,
  };
}

function fromMessageRow(row: Record<string, unknown>): ContactMessage {
  return {
    id: String(row.id),
    fullName: String(row.full_name || ''),
    email: String(row.email || ''),
    phoneNumber: String(row.phone_number || ''),
    subject: String(row.subject || ''),
    message: String(row.message || ''),
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function toDonationRow(d: DonationRecord) {
  return {
    id: d.id,
    reference: d.reference,
    donor_name: d.donorName,
    donor_email: d.donorEmail,
    donor_phone: d.donorPhone,
    cause: d.cause,
    frequency: d.frequency,
    amount_minor: d.amountMinor,
    currency: d.currency,
    status: d.status,
    paystack_access_code: d.paystackAccessCode,
    paystack_channel: d.paystackChannel,
    dedication: d.dedication,
    paid_at: d.paidAt,
    created_at: d.createdAt,
    updated_at: d.updatedAt,
  };
}

function fromDonationRow(row: Record<string, unknown>): DonationRecord {
  return {
    id: String(row.id),
    reference: String(row.reference || ''),
    donorName: String(row.donor_name || ''),
    donorEmail: String(row.donor_email || ''),
    donorPhone: String(row.donor_phone || ''),
    cause: String(row.cause || 'General Institutional Support'),
    frequency: row.frequency === 'monthly' ? 'monthly' : 'one_time',
    amountMinor: Number(row.amount_minor || 0),
    currency: row.currency === 'USD' || row.currency === 'GBP' ? row.currency : 'NGN',
    status:
      row.status === 'success' ||
      row.status === 'failed' ||
      row.status === 'abandoned' ||
      row.status === 'link_redirect'
        ? row.status
        : 'pending',
    paystackAccessCode: String(row.paystack_access_code || ''),
    paystackChannel: String(row.paystack_channel || ''),
    dedication: String(row.dedication || ''),
    paidAt: typeof row.paid_at === 'string' ? row.paid_at : null,
    createdAt: String(row.created_at || new Date().toISOString()),
    updatedAt: String(row.updated_at || new Date().toISOString()),
  };
}

// ---------- HYDRATE & DIFF SYNC ----------

export async function hydrateStoreFromSupabase(
  localStore: StoreSchema,
): Promise<{ connected: boolean; store: StoreSchema }> {
  const client = getSupabaseClient();
  if (!client) {
    statusState.connected = false;
    return { connected: false, store: localStore };
  }

  try {
    const [
      settingsRes,
      candidatesRes,
      blogsRes,
      commentsRes,
      mediaRes,
      officesRes,
      partnersRes,
      messagesRes,
      donationsRes,
    ] = await Promise.all([
      client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      client.from('candidates').select('*').order('created_at', { ascending: false }),
      client.from('blogs').select('*').order('created_at', { ascending: false }),
      client.from('blog_comments').select('*').order('created_at', { ascending: false }),
      client.from('media_items').select('*').order('uploaded_at', { ascending: false }),
      client.from('offices').select('*').order('created_at', { ascending: false }),
      client.from('partners').select('*').order('created_at', { ascending: false }),
      client.from('contact_messages').select('*').order('created_at', { ascending: false }),
      client.from('donations').select('*').order('created_at', { ascending: false }),
    ]);

    const firstError =
      settingsRes.error ||
      candidatesRes.error ||
      blogsRes.error ||
      commentsRes.error ||
      mediaRes.error ||
      officesRes.error ||
      partnersRes.error ||
      messagesRes.error ||
      donationsRes.error;

    if (firstError) {
      statusState.connected = false;
      statusState.lastError = firstError.message;
      console.error('Supabase hydration error:', firstError.message);
      return { connected: false, store: localStore };
    }

    let mergedSettings = localStore.settings;
    if (settingsRes.data) {
      const mapped = fromSettingsRow(settingsRes.data as Record<string, unknown>, localStore.settings);
      mergedSettings = mapped.settings;
      if (mapped.needsSeedUpdate) {
        await client.from('site_settings').upsert(toSettingsRow(mergedSettings), { onConflict: 'id' });
      }
    } else {
      await client.from('site_settings').upsert(toSettingsRow(localStore.settings), { onConflict: 'id' });
    }

    // Merge remote rows; if remote table is empty and local has data, seed local rows safely into Supabase
    const remoteCandidates = (candidatesRes.data || []).map((r) => fromCandidateRow(r as Record<string, unknown>));
    const remoteBlogs = (blogsRes.data || []).map((r) => fromBlogRow(r as Record<string, unknown>));
    const remoteComments = (commentsRes.data || []).map((r) => fromCommentRow(r as Record<string, unknown>));
    const remoteMedia = (mediaRes.data || []).map((r) => fromMediaRow(r as Record<string, unknown>));
    const remoteOffices = (officesRes.data || []).map((r) => fromOfficeRow(r as Record<string, unknown>));
    const remotePartners = (partnersRes.data || []).map((r) => fromPartnerRow(r as Record<string, unknown>));
    const remoteMessages = (messagesRes.data || []).map((r) => fromMessageRow(r as Record<string, unknown>));
    const remoteDonations = (donationsRes.data || []).map((r) => fromDonationRow(r as Record<string, unknown>));

    const seedOps: Array<PromiseLike<unknown>> = [];
    const finalCandidates = remoteCandidates.length > 0 ? remoteCandidates : localStore.candidates;
    if (remoteCandidates.length === 0 && localStore.candidates.length > 0) {
      seedOps.push(client.from('candidates').upsert(localStore.candidates.map(toCandidateRow), { onConflict: 'id' }));
    }
    const finalBlogs = remoteBlogs.length > 0 ? remoteBlogs : localStore.blogs;
    if (remoteBlogs.length === 0 && localStore.blogs.length > 0) {
      seedOps.push(client.from('blogs').upsert(localStore.blogs.map(toBlogRow), { onConflict: 'id' }));
    }
    const finalComments = remoteComments.length > 0 ? remoteComments : localStore.comments;
    if (remoteComments.length === 0 && localStore.comments.length > 0) {
      seedOps.push(client.from('blog_comments').upsert(localStore.comments.map(toCommentRow), { onConflict: 'id' }));
    }
    const finalMedia = remoteMedia.length > 0 ? remoteMedia : localStore.media;
    if (remoteMedia.length === 0 && localStore.media.length > 0) {
      seedOps.push(client.from('media_items').upsert(localStore.media.map(toMediaRow), { onConflict: 'id' }));
    }
    const finalOffices = remoteOffices.length > 0 ? remoteOffices : localStore.offices;
    if (remoteOffices.length === 0 && localStore.offices.length > 0) {
      seedOps.push(client.from('offices').upsert(localStore.offices.map(toOfficeRow), { onConflict: 'id' }));
    }
    const finalPartners = remotePartners.length > 0 ? remotePartners : localStore.partners;
    if (remotePartners.length === 0 && localStore.partners.length > 0) {
      seedOps.push(client.from('partners').upsert(localStore.partners.map(toPartnerRow), { onConflict: 'id' }));
    }
    const finalMessages = remoteMessages.length > 0 ? remoteMessages : localStore.messages;
    if (remoteMessages.length === 0 && localStore.messages.length > 0) {
      seedOps.push(client.from('contact_messages').upsert(localStore.messages.map(toMessageRow), { onConflict: 'id' }));
    }
    const finalDonations = remoteDonations.length > 0 ? remoteDonations : localStore.donations;
    if (remoteDonations.length === 0 && localStore.donations.length > 0) {
      seedOps.push(client.from('donations').upsert(localStore.donations.map(toDonationRow), { onConflict: 'id' }));
    }

    if (seedOps.length > 0) {
      await Promise.all(seedOps);
    }

    const categories = Array.from(
      new Set([
        ...localStore.categories,
        ...finalBlogs.map((b) => b.category).filter(Boolean),
      ]),
    );

    const hydrated: StoreSchema = {
      adminCredential: localStore.adminCredential,
      settings: mergedSettings,
      categories,
      candidates: finalCandidates,
      blogs: finalBlogs,
      comments: finalComments,
      media: finalMedia,
      offices: finalOffices,
      partners: finalPartners,
      messages: finalMessages,
      donations: finalDonations,
    };

    statusState.connected = true;
    statusState.lastError = null;
    statusState.lastSyncedAt = new Date().toISOString();
    console.log('Supabase connected and store hydrated successfully.');
    return { connected: true, store: hydrated };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach Supabase.';
    statusState.connected = false;
    statusState.lastError = message;
    console.error('Supabase hydration failed:', message);
    return { connected: false, store: localStore };
  }
}

async function syncCollectionDiff<T extends { id: string }>(
  client: SupabaseClient,
  table: string,
  before: T[],
  after: T[],
  mapper: (item: T) => Record<string, unknown>,
): Promise<void> {
  const beforeMap = new Map(before.map((item) => [item.id, JSON.stringify(item)]));
  const afterIds = new Set(after.map((item) => item.id));

  const toUpsert = after.filter((item) => beforeMap.get(item.id) !== JSON.stringify(item));
  const toDeleteIds = before.filter((item) => !afterIds.has(item.id)).map((item) => item.id);

  if (toUpsert.length > 0) {
    const { error } = await client.from(table).upsert(toUpsert.map(mapper), { onConflict: 'id' });
    if (error) {
      throw new Error(`${table} upsert failed: ${error.message}`);
    }
  }
  if (toDeleteIds.length > 0) {
    const { error } = await client.from(table).delete().in('id', toDeleteIds);
    if (error) {
      throw new Error(`${table} delete failed: ${error.message}`);
    }
  }
}

let syncChain: Promise<void> = Promise.resolve();

export function queueSupabaseDiffSync(before: StoreSchema, after: StoreSchema): void {
  const client = getSupabaseClient();
  if (!client) return;

  const settingsChanged = JSON.stringify(before.settings) !== JSON.stringify(after.settings);

  syncChain = syncChain
    .then(async () => {
      if (settingsChanged) {
        const { error } = await client
          .from('site_settings')
          .upsert(toSettingsRow(after.settings), { onConflict: 'id' });
        if (error) {
          throw new Error(`site_settings upsert failed: ${error.message}`);
        }
      }

      // Sync parent tables before child tables (blogs before blog_comments)
      await syncCollectionDiff(client, 'candidates', before.candidates, after.candidates, toCandidateRow);
      await syncCollectionDiff(client, 'blogs', before.blogs, after.blogs, toBlogRow);
      await syncCollectionDiff(client, 'blog_comments', before.comments, after.comments, toCommentRow);
      await syncCollectionDiff(client, 'media_items', before.media, after.media, toMediaRow);
      await syncCollectionDiff(client, 'offices', before.offices, after.offices, toOfficeRow);
      await syncCollectionDiff(client, 'partners', before.partners, after.partners, toPartnerRow);
      await syncCollectionDiff(client, 'contact_messages', before.messages, after.messages, toMessageRow);
      await syncCollectionDiff(client, 'donations', before.donations, after.donations, toDonationRow);

      statusState.connected = true;
      statusState.lastError = null;
      statusState.lastSyncedAt = new Date().toISOString();
    })
    .catch((err) => {
      const message = err instanceof Error ? err.message : 'Supabase sync failed.';
      statusState.lastError = message;
      console.error('Supabase sync error:', message);
    });
}
