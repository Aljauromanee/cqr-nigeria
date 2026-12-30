export type CandidateStatus = 'Pending' | 'Approved' | 'Rejected';
export type CommentStatus = 'Pending' | 'Approved' | 'Rejected' | 'Flagged';
export type BlogStatus = 'Draft' | 'Published' | 'Unpublished';
export type MediaType = 'image' | 'video';

export type BlogCategory =
  | 'News and Updates'
  | 'Programs'
  | 'Events'
  | 'Announcements'
  | 'Qur’anic Education'
  | 'Community Development'
  | 'Agriculture'
  | 'Humanitarian Activities';

export type PartnerCategory =
  | 'Government institutions'
  | 'Qur’anic organizations'
  | 'Religious institutions'
  | 'Development agencies'
  | 'Private-sector organizations'
  | 'Humanitarian partners';

export interface MediaItem {
  id: string;
  filename: string;
  url: string;
  originalName: string;
  mimeType: string;
  type: MediaType;
  sizeBytes: number;
  title: string;
  description: string;
  altText: string;
  section: 'general' | 'logo' | 'hero' | 'about' | 'services' | 'blogs' | 'offices' | 'partners' | 'gallery';
  published: boolean;
  uploadedAt: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: 'agriculture' | 'trade-enterprise' | 'humanitarian';
  title: string;
  shortDescription: string;
  fullDescription: string;
  mediaUrl: string;
  relatedPrograms: string[];
}

export interface LeadershipMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  mediaUrl: string;
  order: number;
  published: boolean;
}

export interface TrusteeMember {
  id: string;
  slug: string;
  name: string;
  title: string;
  bio: string;
  qualifications: string;
  responsibilities: string[];
  location: string;
  termLabel: string;
  email: string;
  phone: string;
  mediaUrl: string;
  order: number;
  published: boolean;
  isSample?: boolean;
}

export interface RegisteredCertificate {
  id: string;
  title: string;
  issuingAuthority: string;
  registrationNumber: string;
  issueDate: string;
  fileUrl: string;
  fileType: 'image' | 'pdf';
  description: string;
  published: boolean;
  isSample?: boolean;
}

export interface DonationInfo {
  headline: string;
  description: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  sortCodeOrSwift: string;
  currency: string;
  paystackPaymentLink: string;
  instructions: string;
}

export interface DonationRecord {
  id: string;
  reference: string;
  donorName: string;
  donorEmail: string;
  donorPhone: string;
  cause: string;
  frequency: 'one_time' | 'monthly';
  amountMinor: number;
  currency: 'NGN' | 'USD' | 'GBP';
  status: 'pending' | 'success' | 'failed' | 'abandoned' | 'link_redirect';
  paystackAccessCode: string;
  paystackChannel: string;
  dedication: string;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProgramEvent {
  id: string;
  title: string;
  summary: string;
  dateLabel: string;
  location: string;
  status: 'Upcoming' | 'Completed';
  serviceArea: '' | 'agriculture' | 'trade-enterprise' | 'humanitarian';
  mediaUrl: string;
  published: boolean;
  createdAt: string;
}

export interface ContactInfo {
  officialAddress: string;
  phoneNumber: string;
  whatsappNumber: string;
  emailAddress: string;
  workingHours: string;
  googleMapsEmbedUrl: string;
  socialLinks: {
    facebook: string;
    x: string;
    instagram: string;
    tiktok: string;
    youtube: string;
    linkedin: string;
  };
}

export interface SiteSettings {
  organizationName: string;
  shortName: string;
  tagline: string;
  logoMediaUrl: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroMediaUrl: string;
  heroMediaType: '' | MediaType;
  aboutIntro: string;
  aboutParagraphs: string[];
  foundedYear: string;
  founderName: string;
  vision: string;
  mission: string;
  objectives: string[];
  coreValues: Array<{ title: string; description: string }>;
  services: ServiceItem[];
  leadership: LeadershipMember[];
  trustees: TrusteeMember[];
  certificates: RegisteredCertificate[];
  programs: ProgramEvent[];
  contact: ContactInfo;
  donation: DonationInfo;
  footerDescription: string;
  copyrightText: string;
  seoTitleSuffix: string;
  seoDefaultDescription: string;
  updatedAt: string;
}

export interface Candidate {
  id: string;
  referenceNumber: string;
  fullName: string;
  gender: 'Male' | 'Female';
  dateOfBirth: string;
  nationality: string;
  stateOfOrigin: string;
  lga: string;
  residentialAddress: string;
  phoneNumber: string;
  email: string;
  guardianName: string;
  guardianPhone: string;
  institutionName: string;
  institutionState: string;
  teacherName: string;
  memorizationStatus: string;
  yearsOfLearning: number;
  additionalInfo: string;
  passportPhotoUrl: string;
  supportingDocUrl: string;
  supportingDocName: string;
  status: CandidateStatus;
  reviewNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  authorName: string;
  category: string;
  featuredImageUrl: string;
  status: BlogStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogComment {
  id: string;
  blogId: string;
  blogTitle?: string;
  parentId: string | null;
  authorName: string;
  authorEmail?: string;
  content: string;
  status: CommentStatus;
  adminReply: string;
  createdAt: string;
  updatedAt: string;
}

export type OfficeType = 'International' | 'National' | 'State';

export interface OfficeBranch {
  id: string;
  name: string;
  officeType: OfficeType;
  state: string;
  address: string;
  representativeName: string;
  phoneNumber: string;
  email: string;
  activitiesSummary: string;
  mediaUrl: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Partner {
  id: string;
  name: string;
  category: PartnerCategory;
  description: string;
  logoUrl: string;
  websiteUrl: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalCandidates: number;
  pendingCandidates: number;
  approvedCandidates: number;
  rejectedCandidates: number;
  totalBlogs: number;
  publishedBlogs: number;
  pendingComments: number;
  totalMedia: number;
  totalMessages: number;
  unreadMessages: number;
  totalOffices: number;
  totalPartners: number;
}

export interface PublicSitePayload {
  settings: SiteSettings;
  latestBlogs: BlogPost[];
  offices: OfficeBranch[];
  partners: Partner[];
  galleryMedia: MediaItem[];
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  'News and Updates',
  'Programs',
  'Events',
  'Announcements',
  'Qur’anic Education',
  'Community Development',
  'Agriculture',
  'Humanitarian Activities',
];

export const PARTNER_CATEGORIES: PartnerCategory[] = [
  'Government institutions',
  'Qur’anic organizations',
  'Religious institutions',
  'Development agencies',
  'Private-sector organizations',
  'Humanitarian partners',
];

export const NIGERIAN_STATES: string[] = [
  'Abia',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'FCT (Abuja)',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
];
