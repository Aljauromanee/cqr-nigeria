import fs from 'node:fs';
import path from 'node:path';
import type {
  BlogComment,
  BlogPost,
  Candidate,
  ContactMessage,
  DonationRecord,
  MediaItem,
  OfficeBranch,
  Partner,
  RegisteredCertificate,
  SiteSettings,
  TrusteeMember,
} from '../src/types/cqrn.ts';
import { BLOG_CATEGORIES } from '../src/types/cqrn.ts';
import { normalizeOfficeType } from '../src/data/locations.ts';
import { hydrateStoreFromSupabase, queueSupabaseDiffSync } from './supabase.ts';

export interface AdminCredentialRecord {
  username: string;
  passwordHash: string;
  recoveryCodeHash?: string;
  updatedAt: string;
}

export interface StoreSchema {
  adminCredential: AdminCredentialRecord | null;
  settings: SiteSettings;
  categories: string[];
  candidates: Candidate[];
  blogs: BlogPost[];
  comments: BlogComment[];
  media: MediaItem[];
  offices: OfficeBranch[];
  partners: Partner[];
  messages: ContactMessage[];
  donations: DonationRecord[];
}

export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
const STORE_FILE = path.join(DATA_DIR, 'cqrn-store.json');

export function createInitialTrustees(): TrusteeMember[] {
  const roles = [
    {
      slug: 'trustee-01-chairman',
      name: 'Hon. Trustee Member 01',
      title: 'Chairman, Board of Trustees',
      location: 'National Headquarters',
      bio: 'Serves as Chairman of the Board of Trustees, providing strategic leadership, institutional stewardship, and guidance for CQRN’s national mission to unite Qur’anic memorizers and reform Tsangaya education across Nigeria. Replace this sample profile with the trustee’s official legal name, verified biography, and portrait from Page Management in the Administrator Dashboard.',
      qualifications: 'Update with verified academic, Qur’anic, and institutional credentials.',
      responsibilities: [
        'Presides over Board of Trustees meetings and national governance reviews.',
        'Guides long-term institutional policy and stakeholder collaboration.',
        'Oversees adherence to CQRN’s founding vision and objectives.',
      ],
      mediaUrl: '/assets/aistudio/image_7d1d9841.png',
    },
    {
      slug: 'trustee-02-vice-chairman',
      name: 'Hon. Trustee Member 02',
      title: 'Vice Chairman, Board of Trustees',
      location: 'Nigeria',
      bio: 'Supports the Chairman in overseeing Board governance, coordinating state-level institutional engagements, and advancing educational reform priorities. Update with official legal name and verified biography in the Administrator Dashboard.',
      qualifications: 'Update with verified academic, Qur’anic, and institutional credentials.',
      responsibilities: [
        'Acts on behalf of the Chairman when required.',
        'Supports strategic oversight across national and state branches.',
        'Coordinates special trustee committees and policy initiatives.',
      ],
      mediaUrl: '',
    },
    {
      slug: 'trustee-03-secretary-general',
      name: 'Hon. Trustee Member 03',
      title: 'Secretary, Board of Trustees',
      location: 'Nigeria',
      bio: 'Maintains official Board records, institutional resolutions, statutory filings, and governance correspondence for the Centre. Update with official legal name and verified biography in the Administrator Dashboard.',
      qualifications: 'Update with verified academic, Qur’anic, and institutional credentials.',
      responsibilities: [
        'Records and archives Board resolutions and meeting minutes.',
        'Coordinates statutory compliance and certificate documentation.',
        'Facilitates official communication between trustees and management.',
      ],
      mediaUrl: '',
    },
    {
      slug: 'trustee-04-treasurer',
      name: 'Hon. Trustee Member 04',
      title: 'Treasurer, Board of Trustees',
      location: 'Nigeria',
      bio: 'Provides fiduciary oversight for institutional resources, stewardship of humanitarian funds, and transparent financial accountability. Update with official legal name and verified biography in the Administrator Dashboard.',
      qualifications: 'Update with verified financial, academic, and governance credentials.',
      responsibilities: [
        'Reviews institutional financial statements and audit reports.',
        'Supports accountability frameworks for grants and donations.',
        'Advises the Board on sustainable funding practices.',
      ],
      mediaUrl: '',
    },
    {
      slug: 'trustee-05-quranic-affairs',
      name: 'Hon. Trustee Member 05',
      title: 'Trustee, Qur’anic Education & Standards',
      location: 'Nigeria',
      bio: 'Advises the Board on Qur’anic memorization standards, curriculum harmonization, and teacher training initiatives across participating Tsangaya institutions. Update with official legal name and verified biography in the Administrator Dashboard.',
      qualifications: 'Update with verified Qur’anic sciences and educational credentials.',
      responsibilities: [
        'Guides quality assurance for Qur’anic memorization programs.',
        'Promotes cooperation among affiliated Qur’anic schools.',
        'Supports modernization of traditional Tsangaya pedagogy.',
      ],
      mediaUrl: '',
    },
    {
      slug: 'trustee-06-tsangaya-welfare',
      name: 'Hon. Trustee Member 06',
      title: 'Trustee, Tsangaya Reform & Welfare',
      location: 'Nigeria',
      bio: 'Champions practical reforms addressing student welfare, living conditions, and community support systems to end street begging within the Tsangaya sector. Update with official legal name and verified biography in the Administrator Dashboard.',
      qualifications: 'Update with verified community development and welfare credentials.',
      responsibilities: [
        'Advocates for improved welfare standards for Tsangaya learners.',
        'Coordinates stakeholder outreach with parents and community leaders.',
        'Reviews program impact on student dignity and retention.',
      ],
      mediaUrl: '',
    },
    {
      slug: 'trustee-07-agriculture',
      name: 'Hon. Trustee Member 07',
      title: 'Trustee, Agricultural Initiatives',
      location: 'Nigeria',
      bio: 'Supports Board oversight of CQRN’s Agriculture service area, promoting self-reliance, food security, and sustainable livelihood projects within Qur’anic learning communities. Update with official legal name and verified biography in the Administrator Dashboard.',
      qualifications: 'Update with verified agricultural or rural development credentials.',
      responsibilities: [
        'Advises on sustainable community farming initiatives.',
        'Supports institutional partnerships in food security.',
        'Promotes livelihood self-reliance for participating schools.',
      ],
      mediaUrl: '',
    },
    {
      slug: 'trustee-08-enterprise',
      name: 'Hon. Trustee Member 08',
      title: 'Trustee, Trade & Enterprise Development',
      location: 'Nigeria',
      bio: 'Provides strategic counsel for CQRN’s Trade and Enterprise Development pillar, encouraging skills training, entrepreneurship, and economic empowerment. Update with official legal name and verified biography in the Administrator Dashboard.',
      qualifications: 'Update with verified enterprise, trade, or economic development credentials.',
      responsibilities: [
        'Guides entrepreneurship and vocational empowerment frameworks.',
        'Builds ties with private-sector collaborators.',
        'Monitors livelihood training outcomes across branches.',
      ],
      mediaUrl: '',
    },
    {
      slug: 'trustee-09-humanitarian',
      name: 'Hon. Trustee Member 09',
      title: 'Trustee, Humanitarian Initiatives',
      location: 'Nigeria',
      bio: 'Oversees governance guidance for CQRN’s Humanitarian Initiatives, prioritizing transparent assistance to vulnerable individuals and underserved communities. Update with official legal name and verified biography in the Administrator Dashboard.',
      qualifications: 'Update with verified humanitarian or nonprofit leadership credentials.',
      responsibilities: [
        'Ensures equitable distribution principles for welfare interventions.',
        'Coordinates with humanitarian and development partners.',
        'Reviews outreach reports for underserved Tsangaya communities.',
      ],
      mediaUrl: '',
    },
    {
      slug: 'trustee-10-legal-liaison',
      name: 'Hon. Trustee Member 10',
      title: 'Trustee, Legal & Stakeholder Liaison',
      location: 'Nigeria',
      bio: 'Advises the Board on institutional governance policies, regulatory compliance, and inter-agency collaboration with government and religious stakeholders. Update with official legal name and verified biography in the Administrator Dashboard.',
      qualifications: 'Update with verified legal, public policy, or institutional credentials.',
      responsibilities: [
        'Advises on compliance with nonprofit regulatory standards.',
        'Supports official agreements and partner memoranda.',
        'Strengthens liaison with government and religious institutions.',
      ],
      mediaUrl: '',
    },
  ];

  return roles.map((item, idx) => ({
    id: `trustee-${idx + 1}`,
    slug: item.slug,
    name: item.name,
    title: item.title,
    bio: item.bio,
    qualifications: item.qualifications,
    responsibilities: item.responsibilities,
    location: item.location,
    termLabel: 'Sample Profile — Edit in Admin',
    email: '',
    phone: '',
    mediaUrl: item.mediaUrl,
    order: idx,
    published: true,
    isSample: true,
  }));
}

export function createSampleCertificates(): RegisteredCertificate[] {
  return [
    {
      id: 'cert-sample-1',
      title: 'Certificate of Incorporation (Incorporated Trustees)',
      issuingAuthority: 'Upload Official Issuing Authority',
      registrationNumber: 'SAMPLE-REF-001',
      issueDate: 'Pending Official Upload',
      fileUrl: '',
      fileType: 'image',
      description:
        'Sample placeholder card. Upload the scanned image or PDF of CQRN’s official incorporation certificate in the Media Library and update this record under Page Management.',
      published: true,
      isSample: true,
    },
    {
      id: 'cert-sample-2',
      title: 'Board of Trustees Registration Certificate',
      issuingAuthority: 'Upload Official Issuing Authority',
      registrationNumber: 'SAMPLE-REF-002',
      issueDate: 'Pending Official Upload',
      fileUrl: '',
      fileType: 'image',
      description:
        'Sample placeholder card for official Board of Trustees registration documentation. Replace or delete from the Administrator Dashboard.',
      published: true,
      isSample: true,
    },
    {
      id: 'cert-sample-3',
      title: 'Institutional Recognition / Compliance Certificate',
      issuingAuthority: 'Upload Official Issuing Authority',
      registrationNumber: 'SAMPLE-REF-003',
      issueDate: 'Pending Official Upload',
      fileUrl: '',
      fileType: 'image',
      description:
        'Sample placeholder card for tax clearance, NGO registration, or institutional recognition certificates approved by CQRN.',
      published: true,
      isSample: true,
    },
  ];
}

export function createInitialSettings(): SiteSettings {
  const now = new Date().toISOString();
  return {
    organizationName: 'Centre for Qur’anic Reciters, Nigeria',
    shortName: 'CQRN',
    tagline: 'Official Institutional Website',
    logoMediaUrl: '/assets/aistudio/cqr-nigeria-Logol__1__94b3514f.png',
    heroHeadline: 'Preserving Qur’anic Values, Advancing Education, and Building a Sustainable Future.',
    heroSubheadline:
      'Founded in August 2008 by Khalifa Sheikh Ishaq Rabiu to unite Qur’anic memorizers and organizations across Nigeria and strengthen the Tsangaya system through modern educational practices, welfare, and sustainable development.',
    heroMediaUrl: '/assets/aistudio/image_201b4f83.png',
    heroMediaType: 'image',
    aboutIntro:
      'Founded in August 2008 by Khalifa Sheikh Ishaq Rabiu, the Centre for Qur’anic Reciters, Nigeria (CQRN) brings together memorizers of the Holy Qur’an and Qur’anic organizations under one unified platform working towards shared objectives in education, welfare, and institutional development.',
    aboutParagraphs: [
      'Founded in August 2008 by Khalifa Sheikh Ishaq Rabiu, the Centre for Qur’anic Reciters, Nigeria (CQRN) was established with the vision of bringing together memorizers of the Holy Qur’an and Qur’anic organizations under one unified platform, working towards a common purpose and shared objectives.',
      'The Centre was established to promote unity, cooperation, and the advancement of Qur’anic education and memorization in Nigeria. It seeks to provide a common voice for Qur’anic reciters and organizations while strengthening the role of Qur’anic institutions in contemporary society.',
      'Through its activities and initiatives, the Centre aims to modernize and promote the Tsangaya system of Qur’anic education, addressing outdated practices and challenges associated with the system, particularly the culture of street begging. It is committed to reforming and strengthening the system through structured learning, improved welfare, institutional collaboration, and sustainable development.',
      'The Centre continues to pursue its vision of preserving the values of Qur’anic education while adapting its practices to meet the needs and realities of modern society.',
    ],
    foundedYear: 'August 2008',
    founderName: 'Khalifa Sheikh Ishaq Rabiu',
    vision:
      'To become a leading institution in promoting, preserving, and advancing Qur’anic education and memorization through unity, innovation, and sustainable reforms that respond to the needs of modern society.',
    mission:
      'To unite Qur’anic memorizers through Qur’anic sciences and organizations under one platform, promote Qur’anic education and memorization, and reform and strengthen the Tsangaya system through modern educational practices, institutional collaboration, improved welfare, and sustainable development.',
    objectives: [
      'Unite memorizers of the Holy Qur’an and Qur’anic organizations across Nigeria under one coordinated platform.',
      'Provide a common institutional voice for Qur’anic reciters and affiliated learning communities.',
      'Modernize and strengthen the Tsangaya system of Qur’anic education through structured learning and improved welfare.',
      'Address outdated practices associated with the Tsangaya system, particularly the culture of street begging.',
      'Advance institutional collaboration with government, religious, development, and humanitarian stakeholders.',
      'Support sustainable livelihoods and community resilience through agriculture, enterprise, and welfare initiatives.',
    ],
    coreValues: [
      {
        title: 'Unity & Cooperation',
        description:
          'Bringing Qur’anic memorizers, educators, and organizations together around shared purpose and mutual respect.',
      },
      {
        title: 'Preservation & Excellence',
        description:
          'Safeguarding the authenticity, discipline, and scholarship of Qur’anic memorization and sciences.',
      },
      {
        title: 'Reform & Innovation',
        description:
          'Modernizing traditional learning structures thoughtfully to meet the needs of contemporary society.',
      },
      {
        title: 'Dignity & Welfare',
        description:
          'Advancing the wellbeing, self-reliance, and social protection of students and underserved communities.',
      },
      {
        title: 'Accountability & Service',
        description:
          'Operating with institutional integrity, transparent governance, and genuine commitment to public benefit.',
      },
      {
        title: 'Sustainable Development',
        description:
          'Promoting lasting educational, agricultural, and economic empowerment across participating communities.',
      },
    ],
    services: [
      {
        id: 'agriculture',
        title: 'Agriculture',
        shortDescription:
          'Promoting agricultural initiatives, self-reliance, and sustainable livelihood opportunities within Qur’anic learning communities.',
        fullDescription:
          'Through agricultural initiatives, CQRN works to foster practical self-reliance, food security, and sustainable livelihood opportunities within Qur’anic learning communities and Tsangaya institutions across Nigeria.',
        mediaUrl: '',
        relatedPrograms: [],
      },
      {
        id: 'trade-enterprise',
        title: 'Trade and Enterprise Development',
        shortDescription:
          'Encouraging trade, entrepreneurship, skills development, and economic empowerment.',
        fullDescription:
          'CQRN encourages trade, entrepreneurship, practical skills development, and economic empowerment so that Qur’anic reciters, learners, and communities can build dignified and resilient livelihoods alongside their education.',
        mediaUrl: '',
        relatedPrograms: [],
      },
      {
        id: 'humanitarian',
        title: 'Humanitarian Initiatives',
        shortDescription:
          'Providing humanitarian support, welfare interventions, and assistance to vulnerable individuals and underserved communities, particularly within the Tsangaya system.',
        fullDescription:
          'The Centre undertakes humanitarian support, targeted welfare interventions, and assistance for vulnerable individuals and underserved communities, with particular attention to improving conditions within the Tsangaya system.',
        mediaUrl: '',
        relatedPrograms: [],
      },
    ],
    leadership: [],
    trustees: createInitialTrustees(),
    certificates: createSampleCertificates(),
    programs: [],
    contact: {
      officialAddress: 'Abuja, Nigeria',
      phoneNumber: '+234 706 419 8432, +234 706 824 2559',
      whatsappNumber: '+234 803 453 3918, +234 703 001 7777',
      emailAddress: '',
      workingHours: '',
      googleMapsEmbedUrl: '',
      socialLinks: {
        facebook: '',
        x: '',
        instagram: '',
        tiktok: '',
        youtube: '',
        linkedin: '',
      },
    },
    donation: {
      headline: 'Support Qur’anic Education and Sustainable Tsangaya Reform',
      description:
        'Your generous contributions support Qur’anic memorizers, structured Tsangaya learning reforms, agricultural self-reliance, enterprise development, and humanitarian welfare across underserved communities in Nigeria.',
      bankName: '',
      accountName: 'Centre for Qur’anic Reciters, Nigeria',
      accountNumber: '',
      sortCodeOrSwift: '',
      currency: 'NGN (₦)',
      paystackPaymentLink: '',
      instructions:
        'Please use your name and intended cause (e.g., Tsangaya Welfare, Agriculture, Enterprise, or Humanitarian) as your transfer narration, and notify us via the pledge form below so we can confirm receipt.',
    },
    footerDescription:
      'Centre for Qur’anic Reciters, Nigeria (CQRN) unites Qur’anic memorizers and institutions to preserve Qur’anic values, modernize the Tsangaya system, and advance sustainable community development.',
    copyrightText: '© Centre for Qur’anic Reciters, Nigeria (CQRN). All rights reserved.',
    seoTitleSuffix: 'CQRN',
    seoDefaultDescription:
      'Official institutional website of the Centre for Qur’anic Reciters, Nigeria (CQRN). Founded in August 2008 to advance Qur’anic education and community development.',
    updatedAt: now,
  };
}

function createInitialStore(): StoreSchema {
  return {
    adminCredential: null,
    settings: createInitialSettings(),
    categories: [...BLOG_CATEGORIES],
    candidates: [],
    blogs: [],
    comments: [],
    media: [],
    offices: [],
    partners: [],
    messages: [],
    donations: [],
  };
}

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

let cachedStore: StoreSchema | null = null;

export function loadStore(): StoreSchema {
  ensureDirectories();
  if (cachedStore) return cachedStore;

  if (!fs.existsSync(STORE_FILE)) {
    const initial = createInitialStore();
    saveStore(initial);
    cachedStore = initial;
    return initial;
  }

  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    const fallback = createInitialStore();
    const existingTrustees = Array.isArray(parsed.settings?.trustees) ? parsed.settings.trustees : [];
    const existingCerts = Array.isArray(parsed.settings?.certificates) ? parsed.settings.certificates : [];

    const normalizedTrustees: TrusteeMember[] =
      existingTrustees.length > 0
        ? existingTrustees.map((t, idx) => ({
            id: t.id || `trustee-${idx + 1}`,
            slug: t.slug || `trustee-${idx + 1}`,
            name: t.name || `Hon. Trustee Member ${String(idx + 1).padStart(2, '0')}`,
            title: t.title || 'Board Member',
            bio: t.bio || '',
            qualifications: t.qualifications || '',
            responsibilities: Array.isArray(t.responsibilities) ? t.responsibilities : [],
            location: t.location || 'Nigeria',
            termLabel: t.termLabel || '',
            email: t.email || '',
            phone: t.phone || '',
            mediaUrl: t.mediaUrl || '',
            order: typeof t.order === 'number' ? t.order : idx,
            published: t.published !== false,
            isSample: Boolean(t.isSample),
          }))
        : fallback.settings.trustees;

    const normalizedCerts: RegisteredCertificate[] =
      existingCerts.length > 0
        ? existingCerts.map((c, idx) => ({
            id: c.id || `cert-${idx + 1}`,
            title: c.title || 'Certificate',
            issuingAuthority: c.issuingAuthority || '',
            registrationNumber: c.registrationNumber || '',
            issueDate: c.issueDate || '',
            fileUrl: c.fileUrl || '',
            fileType: c.fileType === 'pdf' ? 'pdf' : 'image',
            description: c.description || '',
            published: c.published !== false,
            isSample: Boolean(c.isSample),
          }))
        : fallback.settings.certificates;

    cachedStore = {
      adminCredential: parsed.adminCredential ?? null,
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
        logoMediaUrl:
          !parsed.settings?.logoMediaUrl ||
          parsed.settings.logoMediaUrl === '/assets/aistudio/image_a5e36c10.png'
            ? fallback.settings.logoMediaUrl
            : parsed.settings.logoMediaUrl,
        heroMediaUrl:
          !parsed.settings?.heroMediaUrl ||
          parsed.settings.heroMediaUrl === '/assets/aistudio/image_d5ca0637.png' ||
          parsed.settings.heroMediaUrl === '/assets/aistudio/image_0a3998b7.png'
            ? fallback.settings.heroMediaUrl
            : parsed.settings.heroMediaUrl,
        heroMediaType: parsed.settings?.heroMediaUrl
          ? parsed.settings.heroMediaType || 'image'
          : fallback.settings.heroMediaType,
        contact: {
          ...fallback.settings.contact,
          ...(parsed.settings?.contact ?? {}),
          officialAddress: parsed.settings?.contact?.officialAddress || fallback.settings.contact.officialAddress,
          phoneNumber: parsed.settings?.contact?.phoneNumber || fallback.settings.contact.phoneNumber,
          whatsappNumber: parsed.settings?.contact?.whatsappNumber || fallback.settings.contact.whatsappNumber,
          socialLinks: {
            ...fallback.settings.contact.socialLinks,
            ...(parsed.settings?.contact?.socialLinks ?? {}),
          },
        },
        donation: {
          ...fallback.settings.donation,
          ...(parsed.settings?.donation ?? {}),
          paystackPaymentLink: parsed.settings?.donation?.paystackPaymentLink || '',
        },
        services:
          Array.isArray(parsed.settings?.services) && parsed.settings.services.length === 3
            ? parsed.settings.services
            : fallback.settings.services,
        objectives: Array.isArray(parsed.settings?.objectives)
          ? parsed.settings.objectives
          : fallback.settings.objectives,
        coreValues: Array.isArray(parsed.settings?.coreValues)
          ? parsed.settings.coreValues
          : fallback.settings.coreValues,
        leadership: Array.isArray(parsed.settings?.leadership) ? parsed.settings.leadership : [],
        trustees: normalizedTrustees,
        certificates: normalizedCerts,
        programs: Array.isArray(parsed.settings?.programs) ? parsed.settings.programs : [],
      },
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : fallback.categories,
      candidates: Array.isArray(parsed.candidates) ? parsed.candidates : [],
      blogs: Array.isArray(parsed.blogs) ? parsed.blogs : [],
      comments: Array.isArray(parsed.comments) ? parsed.comments : [],
      media: Array.isArray(parsed.media) ? parsed.media : [],
      offices: Array.isArray(parsed.offices)
        ? parsed.offices.map((o) => ({
            ...o,
            officeType: normalizeOfficeType(o.officeType),
          }))
        : [],
      partners: Array.isArray(parsed.partners) ? parsed.partners : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      donations: Array.isArray(parsed.donations) ? parsed.donations : [],
    };
    return cachedStore;
  } catch {
    const initial = createInitialStore();
    saveStore(initial);
    cachedStore = initial;
    return initial;
  }
}

export function saveStore(nextStore: StoreSchema): void {
  ensureDirectories();
  const tempPath = `${STORE_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(nextStore, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_FILE);
  cachedStore = nextStore;
}

export async function initializeStore(): Promise<void> {
  const local = loadStore();
  const result = await hydrateStoreFromSupabase(local);
  if (result.connected) {
    saveStore(result.store);
  }
}

export function updateStore(mutator: (draft: StoreSchema) => void): StoreSchema {
  const store = loadStore();
  const before = structuredClone(store);
  mutator(store);
  saveStore(store);
  queueSupabaseDiffSync(before, store);
  return store;
}
