import fs from 'node:fs';
import path from 'node:path';
import type {
  BlogComment,
  BlogPost,
  Candidate,
  ContactMessage,
  MediaItem,
  OfficeBranch,
  Partner,
  SiteSettings,
} from '../src/types/cqrn.ts';
import { BLOG_CATEGORIES } from '../src/types/cqrn.ts';

export interface AdminCredentialRecord {
  username: string;
  passwordHash: string;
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
}

export const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), 'data'));
export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
const STORE_FILE = path.join(DATA_DIR, 'cqrn-store.json');

export function createInitialSettings(): SiteSettings {
  const now = new Date().toISOString();
  return {
    organizationName: 'Centre for Qur’anic Reciters, Nigeria',
    shortName: 'CQRN',
    tagline: 'Official Institutional Website',
    logoMediaUrl: '',
    heroHeadline: 'Preserving Qur’anic Values, Advancing Education, and Building a Sustainable Future.',
    heroSubheadline:
      'Founded in August 2008 by Khalifa Sheikh Ishaq Rabiu to unite Qur’anic memorizers and organizations across Nigeria and strengthen the Tsangaya system through modern educational practices, welfare, and sustainable development.',
    heroMediaUrl: '',
    heroMediaType: '',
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
    programs: [],
    contact: {
      officialAddress: '',
      phoneNumber: '',
      whatsappNumber: '',
      emailAddress: '',
      workingHours: '',
      googleMapsEmbedUrl: '',
      socialLinks: {
        facebook: '',
        x: '',
        instagram: '',
        youtube: '',
        linkedin: '',
      },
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
    cachedStore = {
      adminCredential: parsed.adminCredential ?? null,
      settings: {
        ...fallback.settings,
        ...(parsed.settings ?? {}),
        contact: {
          ...fallback.settings.contact,
          ...(parsed.settings?.contact ?? {}),
          socialLinks: {
            ...fallback.settings.contact.socialLinks,
            ...(parsed.settings?.contact?.socialLinks ?? {}),
          },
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
        programs: Array.isArray(parsed.settings?.programs) ? parsed.settings.programs : [],
      },
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : fallback.categories,
      candidates: Array.isArray(parsed.candidates) ? parsed.candidates : [],
      blogs: Array.isArray(parsed.blogs) ? parsed.blogs : [],
      comments: Array.isArray(parsed.comments) ? parsed.comments : [],
      media: Array.isArray(parsed.media) ? parsed.media : [],
      offices: Array.isArray(parsed.offices) ? parsed.offices : [],
      partners: Array.isArray(parsed.partners) ? parsed.partners : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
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

export function updateStore(mutator: (draft: StoreSchema) => void): StoreSchema {
  const store = loadStore();
  mutator(store);
  saveStore(store);
  return store;
}
