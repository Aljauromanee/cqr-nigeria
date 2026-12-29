import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import {
  createAdminToken,
  extractBearerToken,
  getEnvAdminConfig,
  hashPassword,
  requireAdmin,
  safeEqualString,
  verifyAdminToken,
  verifyPassword,
} from './server/auth.ts';
import type { AuthedRequest } from './server/auth.ts';
import { loadStore, updateStore, UPLOAD_DIR } from './server/store.ts';
import type {
  BlogComment,
  BlogPost,
  Candidate,
  DashboardStats,
  MediaItem,
  OfficeBranch,
  Partner,
} from './src/types/cqrn.ts';
import { PARTNER_CATEGORIES } from './src/types/cqrn.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Ensure valid http/https or relative /api/uploads/ URL
function isSafeUrl(url: string, allowEmpty = true): boolean {
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/api/uploads/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const safeUrlSchema = z
  .string()
  .max(2000)
  .refine((val) => isSafeUrl(val, true), { message: 'URL must be http(s) or an uploaded media path.' });

const requiredSafeUrlSchema = z
  .string()
  .max(2000)
  .refine((val) => isSafeUrl(val, false), { message: 'Provide a valid http(s) URL.' });

function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replaceAll(/[^a-z0-9\s-]/g, '')
    .trim()
    .replaceAll(/\s+/g, '-')
    .replaceAll(/-+/g, '-')
    .slice(0, 80);
  return base || `article-${Date.now()}`;
}

function generateReferenceNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CQRN-${year}-${suffix}`;
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

// Strict magic byte verification for uploaded images/videos/PDFs
function hasValidMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (mimeType === 'video/mp4') {
    return buffer.subarray(4, 8).toString('ascii') === 'ftyp';
  }
  if (mimeType === 'video/webm') {
    return buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3;
  }
  if (mimeType === 'application/pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return false;
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'application/pdf': '.pdf',
};

const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max (further restricted to 5 MB for images)
});

const candidateUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max per candidate file
});

function persistUploadedBuffer(buffer: Buffer, mimeType: string): { filename: string; url: string } {
  const ext = MIME_TO_EXT[mimeType];
  if (!ext) {
    throw new Error('Unsupported file format.');
  }
  const filename = `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${ext}`;
  const destination = path.resolve(UPLOAD_DIR, filename);
  if (!destination.startsWith(UPLOAD_DIR + path.sep)) {
    throw new Error('Invalid destination path.');
  }
  fs.writeFileSync(destination, buffer);
  return { filename, url: `/api/uploads/${filename}` };
}

function removeUploadedFileIfLocal(url: string): void {
  if (!url.startsWith('/api/uploads/')) return;
  const filename = path.basename(url.slice('/api/uploads/'.length));
  const resolved = path.resolve(UPLOAD_DIR, filename);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore cleanup errors
    }
  }
}

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'same-origin' },
    frameguard: false,
  }),
);

// Explicit origin check for allowed origins when configured (no wildcard on authenticated routes)
const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && configuredOrigins.length > 0 && configuredOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
});

app.use(express.json({ limit: '2mb' }));

const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again shortly.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please wait 15 minutes and try again.' },
});

const formSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions. Please try again later.' },
});

app.use('/api', generalApiLimiter);

// Serve uploaded media safely with strict containment check
app.get('/api/uploads/:filename', (req: Request, res: Response) => {
  const rawName = req.params.filename;
  if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
    res.status(400).json({ error: 'Invalid filename.' });
    return;
  }
  const resolved = path.resolve(UPLOAD_DIR, rawName);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  const ext = path.extname(resolved).toLowerCase();
  const safeContentTypes: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.pdf': 'application/pdf',
  };
  const contentType = safeContentTypes[ext];
  if (!contentType) {
    res.status(403).json({ error: 'Forbidden file type.' });
    return;
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', contentType);
  if (ext === '.pdf') {
    res.setHeader('Content-Disposition', `inline; filename="${rawName}"`);
  }
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.sendFile(resolved);
});

// SEO endpoints
app.get('/robots.txt', (req: Request, res: Response) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n'),
  );
});

app.get('/sitemap.xml', (req: Request, res: Response) => {
  const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const store = loadStore();
  const staticPaths = ['/', '/about', '/services', '/offices', '/blogs', '/contact', '/register', '/privacy', '/terms'];
  const blogPaths = store.blogs
    .filter((blog) => blog.status === 'Published')
    .map((blog) => `/blogs/${blog.slug}`);
  const urls = [...staticPaths, ...blogPaths]
    .map((p) => `  <url><loc>${escapeXml(baseUrl + p)}</loc></url>`)
    .join('\n');
  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
});

// Health endpoint (non-sensitive)
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// ---------- AUTHENTICATION ----------

app.get('/api/auth/status', (req: Request, res: Response) => {
  const store = loadStore();
  const envAdmin = getEnvAdminConfig();
  const setupRequired = !envAdmin.configured && !store.adminCredential;
  const token = extractBearerToken(req);
  const payload = token ? verifyAdminToken(token) : null;
  res.json({
    setupRequired,
    envManaged: envAdmin.configured,
    authenticated: Boolean(payload),
    username: payload?.sub ?? null,
  });
});

app.get('/api/auth/me', requireAdmin, (req: AuthedRequest, res: Response) => {
  const envAdmin = getEnvAdminConfig();
  res.json({
    authenticated: true,
    username: req.admin?.sub || 'admin',
    source: req.admin?.source || 'store',
    envManaged: envAdmin.configured,
  });
});

const setupSchema = z.object({
  username: z.string().trim().min(3, 'Username must be at least 3 characters.').max(60),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

app.post('/api/auth/setup', authLimiter, (req: Request, res: Response) => {
  const envAdmin = getEnvAdminConfig();
  const store = loadStore();
  if (envAdmin.configured || store.adminCredential) {
    res.status(409).json({ error: 'Administrator account is already configured.' });
    return;
  }
  const parsed = setupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid setup data.' });
    return;
  }
  const passwordHash = hashPassword(parsed.data.password);
  updateStore((draft) => {
    draft.adminCredential = {
      username: parsed.data.username,
      passwordHash,
      updatedAt: new Date().toISOString(),
    };
  });
  const token = createAdminToken(parsed.data.username, 'store');
  res.status(201).json({
    token,
    username: parsed.data.username,
    source: 'store',
  });
});

const loginSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username or email.').max(100),
  password: z.string().min(1, 'Enter your password.').max(128),
});

app.post('/api/auth/login', authLimiter, (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid login credentials.' });
    return;
  }
  const envAdmin = getEnvAdminConfig();
  const store = loadStore();

  // Configured environment credential always takes precedence over claimed local credential
  if (envAdmin.configured) {
    const userMatch = safeEqualString(parsed.data.username.toLowerCase(), envAdmin.username.toLowerCase());
    const passMatch = verifyPassword(parsed.data.password, envAdmin.passwordHash);
    if (!userMatch || !passMatch) {
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }
    const token = createAdminToken(envAdmin.username, 'env');
    res.json({ token, username: envAdmin.username, source: 'env' });
    return;
  }

  if (!store.adminCredential) {
    res.status(409).json({
      error: 'Administrator setup is required before signing in.',
      setupRequired: true,
    });
    return;
  }

  const userMatch = safeEqualString(
    parsed.data.username.toLowerCase(),
    store.adminCredential.username.toLowerCase(),
  );
  const passMatch = verifyPassword(parsed.data.password, store.adminCredential.passwordHash);
  if (!userMatch || !passMatch) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  const token = createAdminToken(store.adminCredential.username, 'store');
  res.json({ token, username: store.adminCredential.username, source: 'store' });
});

app.post('/api/auth/logout', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.').max(128),
  newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
  newUsername: z.string().trim().min(3).max(60).optional(),
});

app.patch('/api/auth/password', requireAdmin, authLimiter, (req: AuthedRequest, res: Response) => {
  const envAdmin = getEnvAdminConfig();
  if (envAdmin.configured) {
    res.status(400).json({
      error:
        'Administrator credentials are managed via environment secrets (ADMIN_PASSWORD_HASH). Update the secret in your hosting platform to change it.',
    });
    return;
  }
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password payload.' });
    return;
  }
  const store = loadStore();
  if (!store.adminCredential || !verifyPassword(parsed.data.currentPassword, store.adminCredential.passwordHash)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  const updatedUsername = parsed.data.newUsername || store.adminCredential.username;
  const newHash = hashPassword(parsed.data.newPassword);
  updateStore((draft) => {
    draft.adminCredential = {
      username: updatedUsername,
      passwordHash: newHash,
      updatedAt: new Date().toISOString(),
    };
  });
  const token = createAdminToken(updatedUsername, 'store');
  res.json({ ok: true, token, username: updatedUsername });
});

// ---------- PUBLIC SITE DATA ----------

app.get('/api/site', (_req: Request, res: Response) => {
  const store = loadStore();
  const latestBlogs = store.blogs
    .filter((blog) => blog.status === 'Published')
    .sort((a, b) => (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt))
    .slice(0, 3);
  const offices = store.offices.filter((o) => o.published);
  const partners = store.partners.filter((p) => p.published);
  const galleryMedia = store.media.filter((m) => m.published && m.section === 'gallery');

  res.json({
    settings: {
      ...store.settings,
      leadership: store.settings.leadership.filter((l) => l.published).sort((a, b) => a.order - b.order),
      programs: store.settings.programs.filter((p) => p.published),
    },
    categories: store.categories,
    latestBlogs,
    offices,
    partners,
    galleryMedia,
  });
});

// ---------- CANDIDATES ----------

const candidateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  gender: z.enum(['Male', 'Female']),
  dateOfBirth: z.string().trim().min(4, 'Date of birth is required.').max(30),
  nationality: z.string().trim().min(2, 'Nationality is required.').max(80),
  stateOfOrigin: z.string().trim().min(2, 'State of origin is required.').max(60),
  lga: z.string().trim().min(2, 'Local Government Area is required.').max(80),
  residentialAddress: z.string().trim().min(5, 'Residential address is required.').max(300),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s()-]{7,20}$/, 'Enter a valid phone number.'),
  email: z.string().trim().email('Enter a valid email address.').max(150),
  guardianName: z.string().trim().max(120).optional().default(''),
  guardianPhone: z.string().trim().max(24).optional().default(''),
  institutionName: z.string().trim().min(2, 'Name of Qur’anic school or institution is required.').max(160),
  institutionState: z.string().trim().min(2, 'State of institution is required.').max(60),
  teacherName: z.string().trim().min(2, 'Teacher’s name is required.').max(120),
  memorizationStatus: z.string().trim().min(2, 'Select memorization status.').max(80),
  yearsOfLearning: z.coerce.number().int().min(0).max(80),
  additionalInfo: z.string().trim().max(1000).optional().default(''),
  website: z.string().optional().default(''), // honeypot
});

app.post(
  '/api/candidates',
  formSubmitLimiter,
  candidateUpload.fields([
    { name: 'passportPhoto', maxCount: 1 },
    { name: 'supportingDoc', maxCount: 1 },
  ]),
  (req: Request, res: Response) => {
    const parsed = candidateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check your registration details.' });
      return;
    }
    if (parsed.data.website.trim().length > 0) {
      res.status(201).json({ referenceNumber: generateReferenceNumber(), message: 'Registration received.' });
      return;
    }

    const store = loadStore();
    const normalizedEmail = parsed.data.email.toLowerCase();
    const normalizedPhone = parsed.data.phoneNumber.replaceAll(/\D/g, '');
    const duplicate = store.candidates.find(
      (c) =>
        (c.email.toLowerCase() === normalizedEmail && c.dateOfBirth === parsed.data.dateOfBirth) ||
        (c.fullName.toLowerCase() === parsed.data.fullName.toLowerCase() &&
          c.phoneNumber.replaceAll(/\D/g, '') === normalizedPhone),
    );
    if (duplicate) {
      res.status(409).json({
        error:
          'A registration matching these details already exists. If you need to update your application, please contact CQRN directly.',
      });
      return;
    }

    const files = (req.files || {}) as Record<string, Express.Multer.File[]>;
    const passportFile = files.passportPhoto?.[0];
    const supportingFile = files.supportingDoc?.[0];

    let passportPhotoUrl = '';
    if (passportFile) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(passportFile.mimetype)) {
        res.status(400).json({ error: 'Passport photograph must be JPG, PNG, or WebP.' });
        return;
      }
      if (!hasValidMagicBytes(passportFile.buffer, passportFile.mimetype)) {
        res.status(400).json({ error: 'Passport photograph file content is invalid.' });
        return;
      }
      passportPhotoUrl = persistUploadedBuffer(passportFile.buffer, passportFile.mimetype).url;
    }

    let supportingDocUrl = '';
    let supportingDocName = '';
    if (supportingFile) {
      if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(supportingFile.mimetype)) {
        if (passportPhotoUrl) removeUploadedFileIfLocal(passportPhotoUrl);
        res.status(400).json({ error: 'Supporting document must be PDF, JPG, PNG, or WebP.' });
        return;
      }
      if (!hasValidMagicBytes(supportingFile.buffer, supportingFile.mimetype)) {
        if (passportPhotoUrl) removeUploadedFileIfLocal(passportPhotoUrl);
        res.status(400).json({ error: 'Supporting document file content is invalid.' });
        return;
      }
      supportingDocUrl = persistUploadedBuffer(supportingFile.buffer, supportingFile.mimetype).url;
      supportingDocName = path.basename(supportingFile.originalname).slice(0, 120);
    }

    const now = new Date().toISOString();
    const record: Candidate = {
      id: crypto.randomUUID(),
      referenceNumber: generateReferenceNumber(),
      fullName: parsed.data.fullName,
      gender: parsed.data.gender,
      dateOfBirth: parsed.data.dateOfBirth,
      nationality: parsed.data.nationality,
      stateOfOrigin: parsed.data.stateOfOrigin,
      lga: parsed.data.lga,
      residentialAddress: parsed.data.residentialAddress,
      phoneNumber: parsed.data.phoneNumber,
      email: parsed.data.email,
      guardianName: parsed.data.guardianName,
      guardianPhone: parsed.data.guardianPhone,
      institutionName: parsed.data.institutionName,
      institutionState: parsed.data.institutionState,
      teacherName: parsed.data.teacherName,
      memorizationStatus: parsed.data.memorizationStatus,
      yearsOfLearning: parsed.data.yearsOfLearning,
      additionalInfo: parsed.data.additionalInfo,
      passportPhotoUrl,
      supportingDocUrl,
      supportingDocName,
      status: 'Pending',
      reviewNotes: '',
      createdAt: now,
      updatedAt: now,
    };

    updateStore((draft) => {
      draft.candidates.unshift(record);
    });

    res.status(201).json({
      referenceNumber: record.referenceNumber,
      fullName: record.fullName,
      stateOfOrigin: record.stateOfOrigin,
      institutionName: record.institutionName,
      submittedAt: record.createdAt,
      status: record.status,
    });
  },
);

app.get('/api/candidates', requireAdmin, (req: Request, res: Response) => {
  const store = loadStore();
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const state = typeof req.query.state === 'string' ? req.query.state.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';

  const filtered = store.candidates.filter((c) => {
    if (q) {
      const hay = `${c.fullName} ${c.referenceNumber} ${c.email} ${c.institutionName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (state && c.stateOfOrigin !== state && c.institutionState !== state) return false;
    if (status && c.status !== status) return false;
    return true;
  });

  res.json({ candidates: filtered });
});

const candidateUpdateSchema = z.object({
  status: z.enum(['Pending', 'Approved', 'Rejected']).optional(),
  reviewNotes: z.string().trim().max(1000).optional(),
});

app.patch('/api/candidates/:id', requireAdmin, (req: Request, res: Response) => {
  const parsed = candidateUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update.' });
    return;
  }
  let updated: Candidate | null = null;
  updateStore((draft) => {
    const idx = draft.candidates.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return;
    const current = draft.candidates[idx];
    updated = {
      ...current,
      status: parsed.data.status ?? current.status,
      reviewNotes: parsed.data.reviewNotes ?? current.reviewNotes,
      updatedAt: new Date().toISOString(),
    };
    draft.candidates[idx] = updated;
  });
  if (!updated) {
    res.status(404).json({ error: 'Candidate not found.' });
    return;
  }
  res.json({ candidate: updated });
});

app.delete('/api/candidates/:id', requireAdmin, (req: Request, res: Response) => {
  let removed: Candidate | null = null;
  updateStore((draft) => {
    const idx = draft.candidates.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return;
    removed = draft.candidates[idx];
    draft.candidates.splice(idx, 1);
  });
  if (!removed) {
    res.status(404).json({ error: 'Candidate not found.' });
    return;
  }
  removeUploadedFileIfLocal((removed as Candidate).passportPhotoUrl);
  removeUploadedFileIfLocal((removed as Candidate).supportingDocUrl);
  res.json({ ok: true });
});

// ---------- BLOGS & CATEGORIES ----------

app.get('/api/blogs', (req: Request, res: Response) => {
  const store = loadStore();
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const blogs = store.blogs
    .filter((b) => b.status === 'Published')
    .filter((b) => !category || b.category === category)
    .filter((b) => !q || `${b.title} ${b.excerpt} ${b.authorName}`.toLowerCase().includes(q))
    .sort((a, b) => (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt));

  res.json({ blogs, categories: store.categories });
});

app.get('/api/admin/blogs', requireAdmin, (_req: Request, res: Response) => {
  const store = loadStore();
  res.json({ blogs: store.blogs, categories: store.categories });
});

app.get('/api/blogs/:slug', (req: Request, res: Response) => {
  const store = loadStore();
  const blog = store.blogs.find((b) => b.slug === req.params.slug && b.status === 'Published');
  if (!blog) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  // Never expose visitor emails publicly!
  const comments = store.comments
    .filter((c) => c.blogId === blog.id && c.status === 'Approved')
    .map(({ authorEmail: _omit, ...rest }) => rest)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const related = store.blogs
    .filter((b) => b.status === 'Published' && b.id !== blog.id)
    .sort((a, b) => {
      const aMatch = a.category === blog.category ? 1 : 0;
      const bMatch = b.category === blog.category ? 1 : 0;
      return bMatch - aMatch || (b.publishedAt || b.createdAt).localeCompare(a.publishedAt || a.createdAt);
    })
    .slice(0, 3);

  res.json({ blog, comments, related });
});

const blogSchema = z.object({
  title: z.string().trim().min(3, 'Title is required.').max(200),
  excerpt: z.string().trim().min(10, 'Short description is required.').max(400),
  content: z.string().trim().min(20, 'Article content is required.').max(30000),
  authorName: z.string().trim().min(2, 'Author name is required.').max(120),
  category: z.string().trim().min(2, 'Category is required.').max(80),
  featuredImageUrl: safeUrlSchema.optional().default(''),
  status: z.enum(['Draft', 'Published', 'Unpublished']).optional().default('Draft'),
});

app.post('/api/blogs', requireAdmin, (req: Request, res: Response) => {
  const parsed = blogSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid blog post.' });
    return;
  }
  const now = new Date().toISOString();
  let created: BlogPost | null = null;
  updateStore((draft) => {
    const baseSlug = slugify(parsed.data.title);
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (draft.blogs.some((b) => b.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }
    if (!draft.categories.includes(parsed.data.category)) {
      draft.categories.push(parsed.data.category);
    }
    created = {
      id: crypto.randomUUID(),
      slug: uniqueSlug,
      title: parsed.data.title,
      excerpt: parsed.data.excerpt,
      content: parsed.data.content,
      authorName: parsed.data.authorName,
      category: parsed.data.category,
      featuredImageUrl: parsed.data.featuredImageUrl,
      status: parsed.data.status,
      publishedAt: parsed.data.status === 'Published' ? now : null,
      createdAt: now,
      updatedAt: now,
    };
    draft.blogs.unshift(created);
  });
  res.status(201).json({ blog: created });
});

app.patch('/api/blogs/:id', requireAdmin, (req: Request, res: Response) => {
  const parsed = blogSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid blog update.' });
    return;
  }
  let updated: BlogPost | null = null;
  updateStore((draft) => {
    const idx = draft.blogs.findIndex((b) => b.id === req.params.id);
    if (idx === -1) return;
    const current = draft.blogs[idx];
    const nextStatus = parsed.data.status ?? current.status;
    if (parsed.data.category && !draft.categories.includes(parsed.data.category)) {
      draft.categories.push(parsed.data.category);
    }
    updated = {
      ...current,
      title: parsed.data.title ?? current.title,
      excerpt: parsed.data.excerpt ?? current.excerpt,
      content: parsed.data.content ?? current.content,
      authorName: parsed.data.authorName ?? current.authorName,
      category: parsed.data.category ?? current.category,
      featuredImageUrl: parsed.data.featuredImageUrl ?? current.featuredImageUrl,
      status: nextStatus,
      publishedAt:
        nextStatus === 'Published' ? current.publishedAt || new Date().toISOString() : current.publishedAt,
      updatedAt: new Date().toISOString(),
    };
    draft.blogs[idx] = updated;
  });
  if (!updated) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ blog: updated });
});

app.delete('/api/blogs/:id', requireAdmin, (req: Request, res: Response) => {
  let found = false;
  updateStore((draft) => {
    const idx = draft.blogs.findIndex((b) => b.id === req.params.id);
    if (idx === -1) return;
    found = true;
    draft.blogs.splice(idx, 1);
    draft.comments = draft.comments.filter((c) => c.blogId !== req.params.id);
  });
  if (!found) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ ok: true });
});

const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(60),
});

app.post('/api/categories', requireAdmin, (req: Request, res: Response) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category.' });
    return;
  }
  const store = updateStore((draft) => {
    if (!draft.categories.some((c) => c.toLowerCase() === parsed.data.name.toLowerCase())) {
      draft.categories.push(parsed.data.name);
    }
  });
  res.status(201).json({ categories: store.categories });
});

// ---------- COMMENTS ----------

const commentCreateSchema = z.object({
  blogId: z.string().trim().min(1),
  parentId: z.string().trim().nullable().optional().default(null),
  authorName: z.string().trim().min(2, 'Name is required.').max(100),
  authorEmail: z.string().trim().email('Valid email is required.').max(150),
  content: z.string().trim().min(3, 'Comment cannot be empty.').max(1500),
  website: z.string().optional().default(''), // honeypot
});

app.post('/api/comments', formSubmitLimiter, (req: Request, res: Response) => {
  const parsed = commentCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid comment.' });
    return;
  }
  if (parsed.data.website.trim().length > 0) {
    res.status(201).json({ message: 'Thank you. Your comment has been submitted for moderation.' });
    return;
  }
  const store = loadStore();
  const blog = store.blogs.find((b) => b.id === parsed.data.blogId && b.status === 'Published');
  if (!blog) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  const now = new Date().toISOString();
  const comment: BlogComment = {
    id: crypto.randomUUID(),
    blogId: blog.id,
    parentId: parsed.data.parentId || null,
    authorName: parsed.data.authorName,
    authorEmail: parsed.data.authorEmail,
    content: parsed.data.content,
    status: 'Pending',
    adminReply: '',
    createdAt: now,
    updatedAt: now,
  };
  updateStore((draft) => {
    draft.comments.unshift(comment);
  });
  res.status(201).json({
    message: 'Thank you. Your comment has been submitted and will appear publicly after administrator approval.',
  });
});

app.get('/api/comments', requireAdmin, (_req: Request, res: Response) => {
  const store = loadStore();
  const blogTitleMap = new Map(store.blogs.map((b) => [b.id, b.title]));
  const comments = store.comments.map((c) => ({
    ...c,
    blogTitle: blogTitleMap.get(c.blogId) || 'Deleted Article',
  }));
  res.json({ comments });
});

const commentUpdateSchema = z.object({
  status: z.enum(['Pending', 'Approved', 'Rejected', 'Flagged']).optional(),
  adminReply: z.string().trim().max(1000).optional(),
});

app.patch('/api/comments/:id', requireAdmin, (req: Request, res: Response) => {
  const parsed = commentUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid comment update.' });
    return;
  }
  let updated: BlogComment | null = null;
  updateStore((draft) => {
    const idx = draft.comments.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return;
    const current = draft.comments[idx];
    updated = {
      ...current,
      status: parsed.data.status ?? current.status,
      adminReply: parsed.data.adminReply ?? current.adminReply,
      updatedAt: new Date().toISOString(),
    };
    draft.comments[idx] = updated;
  });
  if (!updated) {
    res.status(404).json({ error: 'Comment not found.' });
    return;
  }
  res.json({ comment: updated });
});

app.delete('/api/comments/:id', requireAdmin, (req: Request, res: Response) => {
  let found = false;
  updateStore((draft) => {
    const idx = draft.comments.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return;
    found = true;
    draft.comments.splice(idx, 1);
  });
  if (!found) {
    res.status(404).json({ error: 'Comment not found.' });
    return;
  }
  res.json({ ok: true });
});

// ---------- MEDIA LIBRARY ----------

app.get('/api/media', requireAdmin, (_req: Request, res: Response) => {
  const store = loadStore();
  res.json({ media: store.media });
});

app.post('/api/media', requireAdmin, mediaUpload.single('file'), (req: Request, res: Response) => {
  const file = req.file;
  if (!file) {
    res.status(400).json({ error: 'Please select an image or video file to upload.' });
    return;
  }
  const allowedImages = ['image/jpeg', 'image/png', 'image/webp'];
  const allowedVideos = ['video/mp4', 'video/webm'];
  const isImage = allowedImages.includes(file.mimetype);
  const isVideo = allowedVideos.includes(file.mimetype);

  if (!isImage && !isVideo) {
    res.status(400).json({ error: 'Unsupported format. Allowed: JPG, PNG, WebP, MP4, WebM.' });
    return;
  }
  if (isImage && file.size > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image files must be 5 MB or smaller.' });
    return;
  }
  if (isVideo && file.size > 25 * 1024 * 1024) {
    res.status(400).json({ error: 'Video files must be 25 MB or smaller.' });
    return;
  }
  if (!hasValidMagicBytes(file.buffer, file.mimetype)) {
    res.status(400).json({ error: 'The uploaded file content does not match its declared type.' });
    return;
  }

  const saved = persistUploadedBuffer(file.buffer, file.mimetype);
  const now = new Date().toISOString();
  const sectionValues = [
    'general',
    'logo',
    'hero',
    'about',
    'services',
    'blogs',
    'offices',
    'partners',
    'gallery',
  ] as const;
  const requestedSection = typeof req.body.section === 'string' ? req.body.section : 'general';
  const section = (sectionValues as readonly string[]).includes(requestedSection)
    ? (requestedSection as MediaItem['section'])
    : 'general';

  const mediaItem: MediaItem = {
    id: crypto.randomUUID(),
    filename: saved.filename,
    url: saved.url,
    originalName: path.basename(file.originalname).slice(0, 120),
    mimeType: file.mimetype,
    type: isImage ? 'image' : 'video',
    sizeBytes: file.size,
    title: typeof req.body.title === 'string' && req.body.title.trim()
      ? req.body.title.trim().slice(0, 140)
      : path.basename(file.originalname, path.extname(file.originalname)).slice(0, 140),
    description: typeof req.body.description === 'string' ? req.body.description.trim().slice(0, 500) : '',
    altText: typeof req.body.altText === 'string' ? req.body.altText.trim().slice(0, 200) : '',
    section,
    published: req.body.published !== 'false',
    uploadedAt: now,
    updatedAt: now,
  };

  updateStore((draft) => {
    draft.media.unshift(mediaItem);
  });
  res.status(201).json({ media: mediaItem });
});

const mediaUpdateSchema = z.object({
  title: z.string().trim().min(1).max(140).optional(),
  description: z.string().trim().max(500).optional(),
  altText: z.string().trim().max(200).optional(),
  section: z
    .enum(['general', 'logo', 'hero', 'about', 'services', 'blogs', 'offices', 'partners', 'gallery'])
    .optional(),
  published: z.boolean().optional(),
});

app.patch('/api/media/:id', requireAdmin, (req: Request, res: Response) => {
  const parsed = mediaUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid media update.' });
    return;
  }
  let updated: MediaItem | null = null;
  updateStore((draft) => {
    const idx = draft.media.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return;
    const current = draft.media[idx];
    updated = {
      ...current,
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    draft.media[idx] = updated;
  });
  if (!updated) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  res.json({ media: updated });
});

app.delete('/api/media/:id', requireAdmin, (req: Request, res: Response) => {
  let removed: MediaItem | null = null;
  updateStore((draft) => {
    const idx = draft.media.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return;
    removed = draft.media[idx];
    draft.media.splice(idx, 1);
    // Clear references if this media was actively assigned
    const url = removed.url;
    if (draft.settings.heroMediaUrl === url) {
      draft.settings.heroMediaUrl = '';
      draft.settings.heroMediaType = '';
    }
    if (draft.settings.logoMediaUrl === url) {
      draft.settings.logoMediaUrl = '';
    }
    draft.settings.services = draft.settings.services.map((s) =>
      s.mediaUrl === url ? { ...s, mediaUrl: '' } : s,
    );
  });
  if (!removed) {
    res.status(404).json({ error: 'Media item not found.' });
    return;
  }
  removeUploadedFileIfLocal((removed as MediaItem).url);
  res.json({ ok: true });
});

// ---------- OFFICES ----------

app.get('/api/offices', (_req: Request, res: Response) => {
  const store = loadStore();
  res.json({ offices: store.offices.filter((o) => o.published) });
});

app.get('/api/admin/offices', requireAdmin, (_req: Request, res: Response) => {
  const store = loadStore();
  res.json({ offices: store.offices });
});

const officeSchema = z.object({
  name: z.string().trim().min(2, 'Office name is required.').max(160),
  officeType: z.enum(['National Headquarters', 'State Branch']),
  state: z.string().trim().min(2, 'State is required.').max(60),
  address: z.string().trim().min(3, 'Official address is required.').max(300),
  representativeName: z.string().trim().max(120).optional().default(''),
  phoneNumber: z.string().trim().max(40).optional().default(''),
  email: z.string().trim().max(150).optional().default(''),
  activitiesSummary: z.string().trim().max(1000).optional().default(''),
  mediaUrl: safeUrlSchema.optional().default(''),
  published: z.boolean().optional().default(true),
});

app.post('/api/offices', requireAdmin, (req: Request, res: Response) => {
  const parsed = officeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid office data.' });
    return;
  }
  const now = new Date().toISOString();
  const office: OfficeBranch = {
    id: crypto.randomUUID(),
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  };
  updateStore((draft) => {
    draft.offices.unshift(office);
  });
  res.status(201).json({ office });
});

app.patch('/api/offices/:id', requireAdmin, (req: Request, res: Response) => {
  const parsed = officeSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid office update.' });
    return;
  }
  let updated: OfficeBranch | null = null;
  updateStore((draft) => {
    const idx = draft.offices.findIndex((o) => o.id === req.params.id);
    if (idx === -1) return;
    updated = { ...draft.offices[idx], ...parsed.data, updatedAt: new Date().toISOString() };
    draft.offices[idx] = updated;
  });
  if (!updated) {
    res.status(404).json({ error: 'Office not found.' });
    return;
  }
  res.json({ office: updated });
});

app.delete('/api/offices/:id', requireAdmin, (req: Request, res: Response) => {
  let found = false;
  updateStore((draft) => {
    const idx = draft.offices.findIndex((o) => o.id === req.params.id);
    if (idx === -1) return;
    found = true;
    draft.offices.splice(idx, 1);
  });
  if (!found) {
    res.status(404).json({ error: 'Office not found.' });
    return;
  }
  res.json({ ok: true });
});

// ---------- PARTNERS ----------

app.get('/api/partners', (_req: Request, res: Response) => {
  const store = loadStore();
  res.json({ partners: store.partners.filter((p) => p.published), categories: PARTNER_CATEGORIES });
});

app.get('/api/admin/partners', requireAdmin, (_req: Request, res: Response) => {
  const store = loadStore();
  res.json({ partners: store.partners, categories: PARTNER_CATEGORIES });
});

const partnerSchema = z.object({
  name: z.string().trim().min(2, 'Partner name is required.').max(160),
  category: z.enum([
    'Government institutions',
    'Qur’anic organizations',
    'Religious institutions',
    'Development agencies',
    'Private-sector organizations',
    'Humanitarian partners',
  ]),
  description: z.string().trim().max(500).optional().default(''),
  logoUrl: safeUrlSchema.optional().default(''),
  websiteUrl: safeUrlSchema.optional().default(''),
  published: z.boolean().optional().default(true),
});

app.post('/api/partners', requireAdmin, (req: Request, res: Response) => {
  const parsed = partnerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid partner data.' });
    return;
  }
  const now = new Date().toISOString();
  const partner: Partner = {
    id: crypto.randomUUID(),
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  };
  updateStore((draft) => {
    draft.partners.unshift(partner);
  });
  res.status(201).json({ partner });
});

app.patch('/api/partners/:id', requireAdmin, (req: Request, res: Response) => {
  const parsed = partnerSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid partner update.' });
    return;
  }
  let updated: Partner | null = null;
  updateStore((draft) => {
    const idx = draft.partners.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return;
    updated = { ...draft.partners[idx], ...parsed.data, updatedAt: new Date().toISOString() };
    draft.partners[idx] = updated;
  });
  if (!updated) {
    res.status(404).json({ error: 'Partner not found.' });
    return;
  }
  res.json({ partner: updated });
});

app.delete('/api/partners/:id', requireAdmin, (req: Request, res: Response) => {
  let found = false;
  updateStore((draft) => {
    const idx = draft.partners.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return;
    found = true;
    draft.partners.splice(idx, 1);
  });
  if (!found) {
    res.status(404).json({ error: 'Partner not found.' });
    return;
  }
  res.json({ ok: true });
});

// ---------- CONTACT MESSAGES ----------

const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  email: z.string().trim().email('Enter a valid email address.').max(150),
  phoneNumber: z.string().trim().min(6, 'Phone number is required.').max(30),
  subject: z.string().trim().min(2, 'Subject is required.').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
  website: z.string().optional().default(''), // honeypot
});

app.post('/api/contact', formSubmitLimiter, (req: Request, res: Response) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please check your message fields.' });
    return;
  }
  if (parsed.data.website.trim().length > 0) {
    res.status(201).json({ message: 'Thank you for contacting CQRN. Your message has been received.' });
    return;
  }
  updateStore((draft) => {
    draft.messages.unshift({
      id: crypto.randomUUID(),
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phoneNumber: parsed.data.phoneNumber,
      subject: parsed.data.subject,
      message: parsed.data.message,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  });
  res.status(201).json({ message: 'Thank you for contacting CQRN. Your message has been delivered.' });
});

app.get('/api/messages', requireAdmin, (req: Request, res: Response) => {
  const store = loadStore();
  const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
  const messages = q
    ? store.messages.filter((m) =>
        `${m.fullName} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(q),
      )
    : store.messages;
  res.json({ messages });
});

app.patch('/api/messages/:id', requireAdmin, (req: Request, res: Response) => {
  const isRead = typeof req.body?.isRead === 'boolean' ? req.body.isRead : undefined;
  if (isRead === undefined) {
    res.status(400).json({ error: 'isRead boolean is required.' });
    return;
  }
  let found = false;
  updateStore((draft) => {
    const item = draft.messages.find((m) => m.id === req.params.id);
    if (!item) return;
    found = true;
    item.isRead = isRead;
  });
  if (!found) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  res.json({ ok: true });
});

app.delete('/api/messages/:id', requireAdmin, (req: Request, res: Response) => {
  let found = false;
  updateStore((draft) => {
    const idx = draft.messages.findIndex((m) => m.id === req.params.id);
    if (idx === -1) return;
    found = true;
    draft.messages.splice(idx, 1);
  });
  if (!found) {
    res.status(404).json({ error: 'Message not found.' });
    return;
  }
  res.json({ ok: true });
});

// ---------- SITE SETTINGS / PAGE MANAGEMENT ----------

const serviceItemSchema = z.object({
  id: z.enum(['agriculture', 'trade-enterprise', 'humanitarian']),
  title: z.string().trim().min(2).max(120),
  shortDescription: z.string().trim().min(5).max(500),
  fullDescription: z.string().trim().min(10).max(3000),
  mediaUrl: safeUrlSchema.default(''),
  relatedPrograms: z.array(z.string().trim().max(200)).max(20).default([]),
});

const leadershipSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  bio: z.string().trim().max(1000).default(''),
  mediaUrl: safeUrlSchema.default(''),
  order: z.number().int().min(0).max(999).default(0),
  published: z.boolean().default(true),
});

const programSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().max(600).default(''),
  dateLabel: z.string().trim().max(80).default(''),
  location: z.string().trim().max(120).default(''),
  status: z.enum(['Upcoming', 'Completed']).default('Upcoming'),
  serviceArea: z.enum(['', 'agriculture', 'trade-enterprise', 'humanitarian']).default(''),
  mediaUrl: safeUrlSchema.default(''),
  published: z.boolean().default(true),
  createdAt: z.string().trim().max(60).optional(),
});

const settingsPatchSchema = z.object({
  organizationName: z.string().trim().min(2).max(160).optional(),
  shortName: z.string().trim().min(2).max(20).optional(),
  tagline: z.string().trim().max(120).optional(),
  logoMediaUrl: safeUrlSchema.optional(),
  heroHeadline: z.string().trim().min(5).max(240).optional(),
  heroSubheadline: z.string().trim().min(10).max(800).optional(),
  heroMediaUrl: safeUrlSchema.optional(),
  heroMediaType: z.enum(['', 'image', 'video']).optional(),
  aboutIntro: z.string().trim().min(10).max(1000).optional(),
  aboutParagraphs: z.array(z.string().trim().min(1).max(2500)).max(20).optional(),
  foundedYear: z.string().trim().max(60).optional(),
  founderName: z.string().trim().max(120).optional(),
  vision: z.string().trim().min(10).max(1000).optional(),
  mission: z.string().trim().min(10).max(1000).optional(),
  objectives: z.array(z.string().trim().min(1).max(500)).max(20).optional(),
  coreValues: z
    .array(z.object({ title: z.string().trim().min(1).max(100), description: z.string().trim().max(400) }))
    .max(12)
    .optional(),
  services: z.array(serviceItemSchema).length(3).optional(),
  leadership: z.array(leadershipSchema).max(50).optional(),
  programs: z.array(programSchema).max(50).optional(),
  contact: z
    .object({
      officialAddress: z.string().trim().max(400).default(''),
      phoneNumber: z.string().trim().max(40).default(''),
      whatsappNumber: z.string().trim().max(40).default(''),
      emailAddress: z.string().trim().max(150).default(''),
      workingHours: z.string().trim().max(200).default(''),
      googleMapsEmbedUrl: safeUrlSchema.default(''),
      socialLinks: z
        .object({
          facebook: safeUrlSchema.default(''),
          x: safeUrlSchema.default(''),
          instagram: safeUrlSchema.default(''),
          youtube: safeUrlSchema.default(''),
          linkedin: safeUrlSchema.default(''),
        })
        .optional(),
    })
    .optional(),
  footerDescription: z.string().trim().max(500).optional(),
  copyrightText: z.string().trim().max(200).optional(),
  seoTitleSuffix: z.string().trim().max(40).optional(),
  seoDefaultDescription: z.string().trim().max(300).optional(),
});

app.get('/api/admin/settings', requireAdmin, (_req: Request, res: Response) => {
  const store = loadStore();
  res.json({ settings: store.settings });
});

app.patch('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
  const parsed = settingsPatchSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings data.' });
    return;
  }
  const store = updateStore((draft) => {
    const data = parsed.data;
    draft.settings = {
      ...draft.settings,
      ...data,
      contact: data.contact
        ? {
            ...draft.settings.contact,
            ...data.contact,
            socialLinks: {
              ...draft.settings.contact.socialLinks,
              ...(data.contact.socialLinks ?? {}),
            },
          }
        : draft.settings.contact,
      programs: data.programs
        ? data.programs.map((p) => ({ ...p, createdAt: p.createdAt || new Date().toISOString() }))
        : draft.settings.programs,
      updatedAt: new Date().toISOString(),
    };
  });
  res.json({ settings: store.settings });
});

// ---------- DASHBOARD OVERVIEW ----------

app.get('/api/admin/overview', requireAdmin, (_req: Request, res: Response) => {
  const store = loadStore();
  const stats: DashboardStats = {
    totalCandidates: store.candidates.length,
    pendingCandidates: store.candidates.filter((c) => c.status === 'Pending').length,
    approvedCandidates: store.candidates.filter((c) => c.status === 'Approved').length,
    rejectedCandidates: store.candidates.filter((c) => c.status === 'Rejected').length,
    totalBlogs: store.blogs.length,
    publishedBlogs: store.blogs.filter((b) => b.status === 'Published').length,
    pendingComments: store.comments.filter((c) => c.status === 'Pending').length,
    totalMedia: store.media.length,
    totalMessages: store.messages.length,
    unreadMessages: store.messages.filter((m) => !m.isRead).length,
    totalOffices: store.offices.length,
    totalPartners: store.partners.length,
  };

  const recentCandidates = store.candidates.slice(0, 5).map((c) => ({
    id: c.id,
    referenceNumber: c.referenceNumber,
    fullName: c.fullName,
    stateOfOrigin: c.stateOfOrigin,
    status: c.status,
    createdAt: c.createdAt,
  }));

  const recentMessages = store.messages.slice(0, 5).map((m) => ({
    id: m.id,
    fullName: m.fullName,
    subject: m.subject,
    isRead: m.isRead,
    createdAt: m.createdAt,
  }));

  const envAdmin = getEnvAdminConfig();
  res.json({
    stats,
    recentCandidates,
    recentMessages,
    deploymentStatus: {
      envPasswordConfigured: envAdmin.configured,
      jwtSecretConfigured: Boolean(process.env.JWT_SECRET?.trim()),
      appUrlConfigured: Boolean(process.env.APP_URL?.trim()),
      contactInfoConfigured: Boolean(
        store.settings.contact.officialAddress ||
          store.settings.contact.phoneNumber ||
          store.settings.contact.emailAddress,
      ),
      logoUploaded: Boolean(store.settings.logoMediaUrl),
      heroMediaUploaded: Boolean(store.settings.heroMediaUrl),
    },
  });
});

// Unknown API routes return JSON 404
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Multer & global API error handler
app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the maximum allowed size.'
        : 'File upload error.';
    res.status(400).json({ error: message });
    return;
  }
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

// Ensure requiredSafeUrlSchema is referenced only where needed
void requiredSafeUrlSchema;

async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CQRN server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CQRN server:', err);
  process.exit(1);
});
