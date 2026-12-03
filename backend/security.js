// Security helpers: password hashing, sessions, MFA delivery, validation,
// HTML sanitizing and upload verification.
const crypto = require('crypto');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sanitizeHtmlLib = require('sanitize-html');
const nodemailer = require('nodemailer');

const IS_PROD = process.env.NODE_ENV === 'production';

// ── Session secret ────────────────────────────────────────────
let JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  if (IS_PROD) {
    throw new Error('JWT_SECRET must be set to a random string of at least 32 characters in production.');
  }
  JWT_SECRET = crypto.randomBytes(48).toString('hex');
  console.warn('⚠️  JWT_SECRET not set — using a temporary dev secret (sessions reset on every restart).');
}

const SESSION_COOKIE = 'elgon_session';
const SESSION_TTL_SEC = 8 * 60 * 60; // 8 hours

function issueSession(res, user) {
  const token = jwt.sign({ sub: String(user.id), email: user.email }, JWT_SECRET, {
    expiresIn: SESSION_TTL_SEC,
    algorithm: 'HS256',
  });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: SESSION_TTL_SEC * 1000,
    path: '/',
  });
}

function clearSession(res) {
  res.clearCookie(SESSION_COOKIE, { httpOnly: true, secure: IS_PROD, sameSite: 'strict', path: '/' });
}

function readSession(req) {
  const token = req.cookies && req.cookies[SESSION_COOKIE];
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
}

// ── Passwords ─────────────────────────────────────────────────
const BCRYPT_ROUNDS = 12;
const isHash = (stored) => typeof stored === 'string' && /^\$2[aby]\$/.test(stored);

async function hashPassword(plain) {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

// Returns { ok, needsRehash }. Legacy plain-text passwords still work once,
// then get upgraded to a bcrypt hash by the caller.
async function verifyPassword(plain, stored) {
  if (typeof plain !== 'string' || typeof stored !== 'string') return { ok: false, needsRehash: false };
  if (isHash(stored)) return { ok: await bcrypt.compare(plain, stored), needsRehash: false };
  const a = Buffer.from(plain);
  const b = Buffer.from(stored);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  return { ok, needsRehash: ok };
}

// Used when the email is unknown so response time doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);
async function burnPasswordCheck(plain) {
  await bcrypt.compare(String(plain || ''), DUMMY_HASH);
}

function validatePasswordStrength(pw) {
  if (typeof pw !== 'string' || pw.length < 10) return 'Password must be at least 10 characters long.';
  if (pw.length > 200) return 'Password is too long.';
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return 'Password must contain both letters and numbers.';
  return null;
}

// ── MFA ───────────────────────────────────────────────────────
function generateMfaCode() {
  return String(crypto.randomInt(100000, 1000000));
}

let mailer = null;
if (process.env.SMTP_HOST) {
  mailer = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

async function sendMfaCode(email, code) {
  if (mailer) {
    await mailer.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email,
      subject: 'Your Elgon Radio staff security code',
      text: `Your Elgon Radio security code is ${code}. It expires in 5 minutes. If you did not try to sign in, contact the station manager.`,
    });
    return;
  }
  if (IS_PROD) throw new Error('SMTP is not configured; cannot deliver MFA code.');
  // Development only: no mail server, so print to the server console (never sent to the browser).
  console.log(`[DEV MFA] Security code for ${email}: ${code}`);
}

// ── Input validation ──────────────────────────────────────────
function cleanStr(value, max = 500) {
  if (value === undefined || value === null) return '';
  return String(value).trim().slice(0, max);
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;
const isEmail = (v) => typeof v === 'string' && v.length <= 254 && EMAIL_RE.test(v);

function isHttpUrl(v) {
  if (typeof v !== 'string' || v.length > 2000) return false;
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

// Links stored in CMS settings: same-page anchors, site-relative paths, http(s), mailto, tel.
function isSafeLink(v) {
  if (typeof v !== 'string') return false;
  if (v === '') return true;
  if (/^#[\w-]*$/.test(v)) return true;
  if (/^\/(?!\/)/.test(v)) return true;
  if (/^(mailto|tel):/i.test(v)) return true;
  return isHttpUrl(v);
}

// Image/media references: file names in /public, site paths, or http(s) URLs.
function isSafeMediaRef(v) {
  if (typeof v !== 'string' || v.length > 2000) return false;
  if (v === '') return true;
  if (/^\/?[\w.\-/]+$/.test(v) && !v.includes('..')) return true;
  return isHttpUrl(v);
}

// ── HTML sanitizing (news article bodies from the rich editor) ─
const ARTICLE_SANITIZE_OPTIONS = {
  allowedTags: sanitizeHtmlLib.defaults.allowedTags.concat([
    'img', 'figure', 'figcaption', 'video', 'audio', 'source', 'iframe', 'span', 'u', 's', 'del', 'ins', 'sub', 'sup', 'h1', 'h2',
  ]),
  allowedAttributes: {
    a: ['href', 'title', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'width', 'height', 'style'],
    video: ['src', 'controls', 'width', 'height', 'poster', 'style'],
    audio: ['src', 'controls'],
    source: ['src', 'type'],
    iframe: ['src', 'width', 'height', 'allowfullscreen', 'frameborder', 'allow', 'title'],
    '*': ['style', 'class'],
  },
  allowedStyles: {
    '*': {
      color: [/^[#\w(),.\s%]+$/],
      'background-color': [/^[#\w(),.\s%]+$/],
      'text-align': [/^(left|right|center|justify)$/],
      'font-size': [/^[\d.]+(px|em|rem|pt|%)$/],
      'font-family': [/^[\w\s,'"-]+$/],
      'line-height': [/^[\d.]+(px|em|rem|%)?$/],
      'text-decoration': [/^[\w\s-]+$/],
      'padding-left': [/^[\d.]+(px|em|rem)$/],
      width: [/^[\d.]+(px|%)$/],
      height: [/^[\d.]+(px|%|auto)$/],
      'max-width': [/^[\d.]+(px|%)$/],
    },
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesByTag: { img: ['http', 'https', 'data'] },
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => ({
      tagName,
      attribs: attribs.target === '_blank' ? { ...attribs, rel: 'noopener noreferrer' } : attribs,
    }),
  },
};

function sanitizeArticleHtml(html) {
  return sanitizeHtmlLib(String(html || ''), ARTICLE_SANITIZE_OPTIONS);
}

// ── Upload verification ───────────────────────────────────────
// Extension is chosen by the server from the declared type, never from the
// client's filename, and the file's first bytes must match that type.
const UPLOAD_TYPES = {
  'image/jpeg': { ext: '.jpg', kind: 'image', check: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png': { ext: '.png', kind: 'image', check: (b) => b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  'image/gif': { ext: '.gif', kind: 'image', check: (b) => b.slice(0, 4).toString('latin1') === 'GIF8' },
  'image/webp': { ext: '.webp', kind: 'image', check: (b) => b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WEBP' },
  'video/mp4': { ext: '.mp4', kind: 'media', check: (b) => b.slice(4, 8).toString('latin1') === 'ftyp' },
  'video/webm': { ext: '.webm', kind: 'media', check: (b) => b.slice(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3])) },
  'audio/mpeg': { ext: '.mp3', kind: 'media', check: (b) => b.slice(0, 3).toString('latin1') === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) },
  'audio/mp3': { ext: '.mp3', kind: 'media', check: (b) => b.slice(0, 3).toString('latin1') === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) },
  'audio/ogg': { ext: '.ogg', kind: 'media', check: (b) => b.slice(0, 4).toString('latin1') === 'OggS' },
  'audio/wav': { ext: '.wav', kind: 'media', check: (b) => b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WAVE' },
  'audio/x-wav': { ext: '.wav', kind: 'media', check: (b) => b.slice(0, 4).toString('latin1') === 'RIFF' && b.slice(8, 12).toString('latin1') === 'WAVE' },
};

function uploadTypeFor(mimetype, allowMedia) {
  const t = UPLOAD_TYPES[mimetype];
  if (!t) return null;
  if (t.kind === 'media' && !allowMedia) return null;
  return t;
}

// Reads the start of a saved upload and deletes it if the content doesn't match its type.
function verifyUploadedFile(file) {
  const t = UPLOAD_TYPES[file.mimetype];
  let ok = false;
  try {
    const fd = fs.openSync(file.path, 'r');
    const buf = Buffer.alloc(16);
    fs.readSync(fd, buf, 0, 16, 0);
    fs.closeSync(fd);
    ok = Boolean(t && t.check(buf));
  } catch {
    ok = false;
  }
  if (!ok) {
    try { fs.unlinkSync(file.path); } catch { /* already gone */ }
  }
  return ok;
}

module.exports = {
  IS_PROD,
  issueSession,
  clearSession,
  readSession,
  hashPassword,
  verifyPassword,
  burnPasswordCheck,
  validatePasswordStrength,
  generateMfaCode,
  sendMfaCode,
  cleanStr,
  isEmail,
  isHttpUrl,
  isSafeLink,
  isSafeMediaRef,
  sanitizeArticleHtml,
  uploadTypeFor,
  verifyUploadedFile,
};
