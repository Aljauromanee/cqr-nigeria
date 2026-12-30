import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const TOKEN_TTL_SECONDS = 60 * 60 * 8; // 8 hours
const signingSecret = process.env.JWT_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

export interface AdminTokenPayload {
  sub: string;
  iat: number;
  exp: number;
  source: 'env' | 'store';
}

export interface AuthedRequest extends Request {
  admin?: AdminTokenPayload;
}

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(plain: string, storedHash: string): boolean {
  if (!storedHash || !plain) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(plain, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function safeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

function base64UrlDecode(input: string): string {
  const padded = input.replaceAll('-', '+').replaceAll('_', '/');
  const remainder = padded.length % 4;
  const full = remainder === 0 ? padded : padded + '='.repeat(4 - remainder);
  return Buffer.from(full, 'base64').toString('utf8');
}

export function createAdminToken(username: string, source: 'env' | 'store'): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: username,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
      source,
    } satisfies AdminTokenPayload),
  );
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', signingSecret).update(`${header}.${payload}`).digest(),
  );
  return `${header}.${payload}.${signature}`;
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  if (!token) return null;
  const segments = token.split('.');
  if (segments.length !== 3) return null;
  const [header, payload, sig] = segments;
  if (!header || !payload || !sig) return null;
  const expected = base64UrlEncode(
    crypto.createHmac('sha256', signingSecret).update(`${header}.${payload}`).digest(),
  );
  if (!safeEqualString(sig, expected)) return null;
  try {
    const decoded = JSON.parse(base64UrlDecode(payload)) as AdminTokenPayload;
    if (
      typeof decoded.sub !== 'string' ||
      typeof decoded.exp !== 'number' ||
      decoded.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  return token || null;
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Your session is invalid or has expired.' });
    return;
  }
  req.admin = payload;
  next();
}

export function normalizeRecoveryCode(code: string): string {
  return code.toUpperCase().replaceAll(/[^A-Z0-9]/g, '');
}

export function generateRecoveryCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(12);
  let raw = '';
  for (let i = 0; i < 12; i++) {
    raw += alphabet[bytes[i] % alphabet.length];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export function getEnvAdminConfig(): {
  configured: boolean;
  username: string;
  passwordHash: string;
  usesPlainEnvSecret: boolean;
} {
  const username = (process.env.ADMIN_USERNAME || 'admin').trim();
  const passwordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  const plainPassword = (process.env.ADMIN_PASSWORD || '').trim();
  return {
    configured: Boolean(passwordHash || plainPassword),
    username,
    passwordHash,
    usesPlainEnvSecret: !passwordHash && Boolean(plainPassword),
  };
}

export function verifyEnvAdminPassword(plain: string): boolean {
  const passwordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  if (passwordHash) {
    return verifyPassword(plain, passwordHash);
  }
  const plainPassword = (process.env.ADMIN_PASSWORD || '').trim();
  if (plainPassword) {
    return safeEqualString(plain, plainPassword);
  }
  return false;
}
