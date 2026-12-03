const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const crypto = require('crypto');
require('dotenv').config();
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const { rateLimit } = require('express-rate-limit');
const {
  IS_PROD, issueSession, clearSession, readSession, hashPassword, verifyPassword,
  burnPasswordCheck, validatePasswordStrength, generateMfaCode, sendMfaCode,
  cleanStr, isEmail, isHttpUrl, isSafeLink, isSafeMediaRef, sanitizeArticleHtml,
  uploadTypeFor, verifyUploadedFile,
} = require('./security');

const db = require('./db');

const fallbackProgrammes = require('./data/programmes');
const fallbackTeam = require('./data/team');
const fallbackNews = require('./data/news');
const fallbackGossip = require('./data/gossip');
const fallbackMixes = require('./data/mixes');
const fallbackTestimonials = require('./data/testimonials');
const fallbackEvents = require('./data/events');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Core security middleware ──────────────────────────────────
// Set TRUST_PROXY (e.g. "1") when running behind a reverse proxy / load balancer
// so rate limiting sees real client IPs.
if (process.env.TRUST_PROXY) {
  const tp = process.env.TRUST_PROXY;
  app.set('trust proxy', /^\d+$/.test(tp) ? parseInt(tp, 10) : tp);
}
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));

// Only the station's own sites may call the API from a browser.
const ALLOWED_ORIGINS = (process.env.CORS_ORIGINS ||
  'http://localhost:3000,http://staff.localhost:3000,http://admin.localhost:3000')
  .split(',').map(o => o.trim()).filter(Boolean);
app.use(cors({
  origin: (origin, cb) => cb(null, !origin || ALLOWED_ORIGINS.includes(origin)),
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

// ── Rate limits ───────────────────────────────────────────────
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { success: false, error: 'Too many attempts. Please wait 15 minutes and try again.' } });
const formLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { success: false, error: 'Too many submissions. Please try again later.' } });
const uploadLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { success: false, error: 'Too many uploads. Please slow down.' } });

// ── Staff accounts (DB with in-memory fallback) ───────────────
// No built-in accounts. The first admin is created from ADMIN_EMAIL / ADMIN_PASSWORD
// (see bootstrapAdmin below); everyone else registers and must be approved by an admin.
const inMemoryStaffAccounts = [];

const publicStaff = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  accessLevel: u.access_level || 'staff',
  status: u.status,
  created_at: u.created_at,
});

async function findStaffByEmail(email) {
  if (db.isDbConnected()) {
    try {
      const r = await db.query('SELECT * FROM staff_accounts WHERE email = $1', [email]);
      if (r.rows.length) return r.rows[0];
      return null;
    } catch (err) {
      console.error('DB error finding staff by email:', err.message);
    }
  }
  return inMemoryStaffAccounts.find(s => s.email === email) || null;
}

async function findStaffById(id) {
  if (db.isDbConnected()) {
    try {
      const r = await db.query('SELECT * FROM staff_accounts WHERE id = $1', [id]);
      if (r.rows.length) return r.rows[0];
      return null;
    } catch (err) {
      console.error('DB error finding staff by id:', err.message);
    }
  }
  return inMemoryStaffAccounts.find(s => String(s.id) === String(id)) || null;
}

async function updateStaffPassword(user, hash) {
  if (db.isDbConnected()) {
    try {
      await db.query('UPDATE staff_accounts SET password = $1 WHERE id = $2', [hash, user.id]);
      return;
    } catch (err) {
      console.error('DB error updating password hash:', err.message);
    }
  }
  const mem = inMemoryStaffAccounts.find(s => String(s.id) === String(user.id));
  if (mem) mem.password = hash;
}

// ── Auth middleware ───────────────────────────────────────────
// Re-checks the account on every request so suspensions take effect immediately.
async function requireStaff(req, res, next) {
  const session = readSession(req);
  if (!session) return res.status(401).json({ success: false, error: 'Please sign in to continue.' });
  const user = await findStaffById(session.sub);
  if (!user || user.email !== session.email || user.status !== 'approved') {
    clearSession(res);
    return res.status(401).json({ success: false, error: 'Your session is no longer valid. Please sign in again.' });
  }
  req.user = publicStaff(user);
  next();
}

function requireAdmin(req, res, next) {
  requireStaff(req, res, () => {
    if (req.user.accessLevel !== 'admin') {
      return res.status(403).json({ success: false, error: 'Station admin access is required for this action.' });
    }
    next();
  });
}

// ── Uploads ───────────────────────────────────────────────────
// Files are saved into frontend/public/. Only verified images (and, for the article
// editor, audio/video) are accepted, with a server-chosen extension.
const PUBLIC_DIR = path.join(__dirname, '..', 'frontend', 'public');

function makeUploader(prefix, allowMedia, maxBytes) {
  return multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => cb(null, PUBLIC_DIR),
      filename: (req, file, cb) => {
        const t = uploadTypeFor(file.mimetype, allowMedia);
        cb(null, `${prefix}-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${t.ext}`);
      },
    }),
    limits: { fileSize: maxBytes, files: 2, fields: 10 },
    fileFilter: (req, file, cb) => {
      if (uploadTypeFor(file.mimetype, allowMedia)) cb(null, true);
      else cb(new UploadTypeError(allowMedia
        ? 'Only JPG, PNG, GIF, WEBP images or MP4, WEBM, MP3, OGG, WAV media are allowed.'
        : 'Only JPG, PNG, GIF or WEBP images are allowed.'));
    },
  });
}
class UploadTypeError extends Error {}

const uploadPhoto = makeUploader('presenter', false, 10 * 1024 * 1024);
const uploadMedia = makeUploader('media', true, 50 * 1024 * 1024);

function handleUpload(uploader) {
  return (req, res) => {
    uploader.any()(req, res, (err) => {
      if (err) {
        (req.files || []).forEach(f => { try { fs.unlinkSync(f.path); } catch { /* ignore */ } });
        const msg = err instanceof UploadTypeError || err instanceof multer.MulterError ? err.message : 'Upload failed.';
        return res.status(400).json({ success: false, error: msg });
      }
      const files = req.files || [];
      // The editor sends the same file under two field names; keep the first, discard the rest.
      const [file, ...extra] = files;
      extra.forEach(f => { try { fs.unlinkSync(f.path); } catch { /* ignore */ } });
      if (!file) return res.status(400).json({ success: false, error: 'No file uploaded' });
      if (!verifyUploadedFile(file)) {
        return res.status(400).json({ success: false, error: 'The file content does not match its type.' });
      }
      const url = `/${file.filename}`;
      res.json({ success: true, filename: file.filename, url, location: url });
    });
  };
}

// POST /api/upload/photo — presenter photos (images only)
app.post('/api/upload/photo', uploadLimiter, requireStaff, handleUpload(uploadPhoto));
// POST /api/upload/media — rich article editor (images, audio, video)
app.post('/api/upload/media', uploadLimiter, requireStaff, handleUpload(uploadMedia));

// In-memory fallback arrays for submissions when DB is offline
const inMemoryFeedback = [];
const inMemoryContact = [];
const inMemorySubmissions = [];
const inMemorySubscribers = [];

// In-memory MFA code store: email -> { code, expiresAt, attempts }
const mfaStore = new Map();
const MFA_MAX_ATTEMPTS = 5;

// API Routes
app.get('/api/station-info', (req, res) => {
  res.json({
    stationName: "Elgon Radio Kapchorwa",
    tagline: "We Inform To Inspire",
    frequencies: ["95.4 FM"],
    streamUrl: "http://stream.elgonradio.ug:8000/stream",
    contact: {
      address: "Kapchorwa Town, P.O. Box 123, Kapchorwa, Uganda",
      phone: "+256 123 456 789",
      email: "info@elgonradio.ug"
    }
  });
});

app.get('/api/programmes', async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT * FROM programmes');
      const dailyShows = result.rows.filter(r => r.category === 'daily').map(formatProgramme);
      const newsTimes = result.rows.filter(r => r.category === 'news').map(formatProgramme);
      const specialShows = result.rows.filter(r => r.category === 'special').map(formatProgramme);
      return res.json({ dailyShows, newsTimes, specialShows });
    } catch (err) {
      console.error("DB error fetching programmes:", err.message);
    }
  }
  res.json(fallbackProgrammes);
});

function formatProgramme(row) {
  return {
    id: row.id,
    title: row.title,
    host: row.host_name,
    time: row.time_slot,
    summary: row.summary,
    image: row.image_url,
    details: row.details
  };
}

app.get('/api/team', async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT id, name, role, image_url AS image, bio FROM team ORDER BY id ASC');
      return res.json(result.rows);
    } catch (err) {
      console.error("DB error fetching team:", err.message);
    }
  }
  res.json(fallbackTeam);
});

app.get('/api/news', async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT id, title, COALESCE(author, \'Elgon News Desk\') AS author, published_date AS date, image_url AS image, summary, details FROM news');
      return res.json(result.rows);
    } catch (err) {
      console.error("DB error fetching news:", err.message);
    }
  }
  res.json(fallbackNews);
});

app.get('/api/gossip', async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT id, title, published_time AS time, image_url AS image, details FROM gossip ORDER BY id ASC');
      return res.json(result.rows);
    } catch (err) {
      console.error("DB error fetching gossip:", err.message);
    }
  }
  res.json(fallbackGossip);
});

app.get('/api/mixes', async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT * FROM mixes');
      const grouped = {};
      result.rows.forEach(r => {
        if (!grouped[r.dj_id]) {
          grouped[r.dj_id] = { dj: r.dj_name, id: r.dj_id, image: r.image_url, mixes: [] };
        }
        grouped[r.dj_id].mixes.push({ id: r.id, title: r.mix_title, image: r.image_url, file: r.file_url });
      });
      return res.json(Object.values(grouped));
    } catch (err) {
      console.error("DB error fetching mixes:", err.message);
    }
  }
  res.json(fallbackMixes);
});

app.get('/api/testimonials', async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT id, name, role, quote, photo FROM testimonials ORDER BY id DESC');
      return res.json(result.rows);
    } catch (err) {
      console.error("DB error fetching testimonials:", err.message);
    }
  }
  res.json([...fallbackTestimonials, ...inMemoryFeedback]);
});

app.post('/api/feedback', formLimiter, async (req, res) => {
  const name = cleanStr(req.body.name, 100);
  const email = cleanStr(req.body.email, 254).toLowerCase();
  const message = cleanStr(req.body.message, 2000);
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Name, email, and message are required.' });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'INSERT INTO testimonials (name, role, quote, photo) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, 'Valued Listener', message, '1739961603277.jpg']
      );
      return res.json({ success: true, message: 'Thank you for your feedback!', data: result.rows[0] });
    } catch (err) {
      console.error("DB error saving feedback:", err.message);
    }
  }

  const newFeedback = {
    id: Date.now(),
    name,
    role: "Valued Listener",
    quote: message,
    photo: "1739961603277.jpg",
    createdAt: new Date().toISOString()
  };
  inMemoryFeedback.unshift(newFeedback);
  res.json({ success: true, message: 'Thank you for your feedback!', data: newFeedback });
});

app.post('/api/contact', formLimiter, async (req, res) => {
  const name = cleanStr(req.body.name, 100);
  const email = cleanStr(req.body.email, 254).toLowerCase();
  const message = cleanStr(req.body.message, 5000);
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Name, email, and message are required.' });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'INSERT INTO contact_messages (name, email, message) VALUES ($1, $2, $3) RETURNING *',
        [name, email, message]
      );
      return res.json({ success: true, message: 'Message received! We will get back to you soon.' });
    } catch (err) {
      console.error("DB error saving contact message:", err.message);
    }
  }

  inMemoryContact.push({ id: Date.now(), name, email, message, createdAt: new Date().toISOString() });
  res.json({ success: true, message: 'Message received! We will get back to you soon.' });
});

app.get('/api/events', async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT id, title, event_date AS date, venue, image_url AS image, summary, ticket_price AS "ticketPrice", details, category FROM events ORDER BY id ASC');
      return res.json(result.rows);
    } catch (err) {
      console.error("DB error fetching events:", err.message);
    }
  }
  res.json(fallbackEvents);
});

app.post('/api/music-submission', formLimiter, async (req, res) => {
  const artistName = cleanStr(req.body.artistName, 120);
  const songTitle = cleanStr(req.body.songTitle, 200);
  const genre = cleanStr(req.body.genre, 60);
  const songUrl = cleanStr(req.body.songUrl, 2000);
  const phone = cleanStr(req.body.phone, 30);
  const email = cleanStr(req.body.email, 254).toLowerCase();
  const socialHandle = cleanStr(req.body.socialHandle, 120);
  const bio = cleanStr(req.body.bio, 2000);
  if (!artistName || !songTitle || !songUrl || !email) {
    return res.status(400).json({ success: false, error: 'Artist name, song title, song link, and email are required.' });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }
  if (!isHttpUrl(songUrl)) {
    return res.status(400).json({ success: false, error: 'The song link must start with http:// or https://' });
  }
  if (phone && !/^[+\d\s()-]{6,30}$/.test(phone)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid phone number.' });
  }

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'INSERT INTO music_submissions (artist_name, song_title, genre, song_url, phone, email, social_handle, bio) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
        [artistName, songTitle, genre || 'Afrobeats', songUrl, phone || '', email, socialHandle || '', bio || '']
      );
      return res.json({ success: true, message: 'Track submitted successfully! Our Music Director will review it soon.' });
    } catch (err) {
      console.error("DB error saving music submission:", err.message);
    }
  }

  inMemorySubmissions.push({ id: Date.now(), artistName, songTitle, genre, songUrl, phone, email, socialHandle, bio, createdAt: new Date().toISOString() });
  res.json({ success: true, message: 'Track submitted successfully! Our Music Director will review it soon.' });
});

app.get('/api/music-submissions', requireAdmin, async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT * FROM music_submissions ORDER BY id DESC');
      return res.json(result.rows);
    } catch (err) {
      console.error("DB error fetching music submissions:", err.message);
    }
  }
  res.json(inMemorySubmissions);
});

app.post('/api/subscribe', formLimiter, async (req, res) => {
  const email = cleanStr(req.body.email, 254).toLowerCase();
  if (!isEmail(email)) {
    return res.status(400).json({ success: false, error: 'A valid email is required.' });
  }

  if (db.isDbConnected()) {
    try {
      await db.query('INSERT INTO subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING', [email]);
      return res.json({ success: true, message: 'Welcome to the Hype-Mail VIP club!' });
    } catch (err) {
      console.error("DB error saving subscriber:", err.message);
    }
  }

  if (!inMemorySubscribers.includes(email) && inMemorySubscribers.length < 10000) {
    inMemorySubscribers.push(email);
  }
  res.json({ success: true, message: 'Welcome to the Hype-Mail VIP club!' });
});

// --- Staff Auth & Verification Endpoints ---

// Staff Account Registration (starts as 'pending' with 'staff' access; an admin must approve)
app.post('/api/auth/register-staff', authLimiter, async (req, res) => {
  const name = cleanStr(req.body.name, 100);
  const email = cleanStr(req.body.email, 254).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const role = cleanStr(req.body.role, 100) || 'Presenter';
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, error: 'Name, email, and password are required.' });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
  }
  const pwError = validatePasswordStrength(password);
  if (pwError) return res.status(400).json({ success: false, error: pwError });

  const okMessage = 'Registration submitted! Your account is pending approval by the station admin.';
  if (await findStaffByEmail(email)) {
    // Same response as success so the endpoint can't be used to discover staff emails.
    return res.json({ success: true, message: okMessage });
  }
  const hash = await hashPassword(password);

  if (db.isDbConnected()) {
    try {
      await db.query(
        "INSERT INTO staff_accounts (name, email, password, role, status, access_level) VALUES ($1, $2, $3, $4, 'pending', 'staff')",
        [name, email, hash, role]
      );
      return res.json({ success: true, message: okMessage });
    } catch (err) {
      console.error('DB error registering staff:', err.message);
    }
  }

  inMemoryStaffAccounts.push({
    id: Date.now(), name, email, password: hash, role,
    status: 'pending', access_level: 'staff', created_at: new Date().toISOString(),
  });
  res.json({ success: true, message: okMessage });
});

// STEP 1: Validate email + password → send MFA code to the staff member's email
app.post('/api/auth/login-staff', authLimiter, async (req, res) => {
  const email = cleanStr(req.body.email, 254).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password.slice(0, 200) : '';
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required.' });
  }

  const user = await findStaffByEmail(email);
  if (!user) {
    await burnPasswordCheck(password);
    return res.status(401).json({ success: false, error: 'Invalid email or password.' });
  }
  const { ok, needsRehash } = await verifyPassword(password, user.password);
  if (!ok) {
    return res.status(401).json({ success: false, error: 'Invalid email or password.' });
  }
  if (needsRehash) await updateStaffPassword(user, await hashPassword(password));

  const code = generateMfaCode();
  mfaStore.set(email, { code, expiresAt: Date.now() + 5 * 60 * 1000, attempts: 0 });
  try {
    await sendMfaCode(email, code);
  } catch (err) {
    mfaStore.delete(email);
    console.error('MFA delivery failed:', err.message);
    return res.status(503).json({ success: false, error: 'Unable to send your security code right now. Please contact the station admin.' });
  }

  return res.json({
    success: true,
    requiresMFA: true,
    email,
    message: 'A 6-digit security code has been sent to your staff email.'
  });
});

// STEP 2: Verify MFA code → status check → start session (httpOnly cookie)
app.post('/api/auth/mfa-verify', authLimiter, async (req, res) => {
  const email = cleanStr(req.body.email, 254).toLowerCase();
  const code = cleanStr(req.body.code, 10);
  if (!email || !code) {
    return res.status(400).json({ success: false, error: 'Email and MFA code are required.' });
  }

  const entry = mfaStore.get(email);
  if (!entry) {
    return res.status(401).json({ success: false, error: 'No MFA session found. Please start login again.' });
  }
  if (Date.now() > entry.expiresAt) {
    mfaStore.delete(email);
    return res.status(401).json({ success: false, error: 'Security code has expired. Please login again.' });
  }
  const matches = code.length === entry.code.length &&
    crypto.timingSafeEqual(Buffer.from(code), Buffer.from(entry.code));
  if (!matches) {
    entry.attempts += 1;
    if (entry.attempts >= MFA_MAX_ATTEMPTS) {
      mfaStore.delete(email);
      return res.status(401).json({ success: false, error: 'Too many incorrect codes. Please login again.' });
    }
    return res.status(401).json({ success: false, error: 'Invalid security code. Please check and try again.' });
  }

  mfaStore.delete(email);

  const user = await findStaffByEmail(email);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Invalid email or password.' });
  }
  if (user.status === 'pending') {
    return res.status(403).json({ success: false, error: 'Your account is pending approval by the station admin.' });
  }
  if (user.status === 'suspended') {
    return res.status(403).json({ success: false, error: 'Your account has been suspended by station management.' });
  }
  if (user.status !== 'approved') {
    return res.status(403).json({ success: false, error: 'Your access request was rejected by the station admin.' });
  }

  issueSession(res, user);
  return res.json({
    success: true,
    message: `Welcome back, ${user.name}! Access granted.`,
    user: publicStaff(user)
  });
});

// Current session (used by the portals to restore a login after page reload)
app.get('/api/auth/me', requireStaff, (req, res) => {
  res.json({ success: true, user: req.user });
});

app.post('/api/auth/logout', (req, res) => {
  clearSession(res);
  res.json({ success: true });
});

// Admin: Get all staff accounts for verification
app.get('/api/admin/staff-accounts', requireAdmin, async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT * FROM staff_accounts ORDER BY id DESC');
      return res.json(result.rows.map(publicStaff));
    } catch (err) {
      console.error("DB error fetching staff accounts:", err.message);
    }
  }
  res.json([...inMemoryStaffAccounts].reverse().map(publicStaff));
});

// Admin: Verify / Approve, Suspend, or Reject staff account
app.put('/api/admin/verify-staff/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { status, accessLevel } = req.body; // status: 'approved' | 'suspended' | 'rejected' | 'pending'
  if (!status || !['approved', 'rejected', 'pending', 'suspended'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Valid status is required.' });
  }
  if (accessLevel !== undefined && !['staff', 'admin'].includes(accessLevel)) {
    return res.status(400).json({ success: false, error: 'Access level must be "staff" or "admin".' });
  }
  if (String(id) === String(req.user.id) && (status !== 'approved' || accessLevel === 'staff')) {
    return res.status(400).json({ success: false, error: 'You cannot suspend or demote your own account.' });
  }

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'UPDATE staff_accounts SET status = $1, access_level = COALESCE($2, access_level) WHERE id = $3 RETURNING *',
        [status, accessLevel || null, id]
      );
      if (result.rows.length > 0) {
        return res.json({ success: true, message: `Staff account status updated to ${status}.`, user: publicStaff(result.rows[0]) });
      }
      return res.status(404).json({ success: false, error: 'Staff account not found.' });
    } catch (err) {
      console.error("DB error verifying staff:", err.message);
    }
  }

  const staff = inMemoryStaffAccounts.find(s => String(s.id) === String(id));
  if (staff) {
    staff.status = status;
    if (accessLevel) staff.access_level = accessLevel;
    return res.json({ success: true, message: `Staff account status updated to ${status}.`, user: publicStaff(staff) });
  }
  res.status(404).json({ success: false, error: 'Staff account not found.' });
});

// Official Station Profile API Endpoint (UCC Reg No: 125005)
app.get('/api/station-profile', (req, res) => {
  res.json({
    stationName: "Elgon Radio 95.4 FM (Elgon FM)",
    tagline: "For accurate information, entertainment and education",
    uccRegNo: "125005",
    establishmentYear: 2009,
    uccRegDate: 2010,
    regAuthority: "Uganda Communications Commission (UCC)",
    frequency: "95.4 FM",
    address: "Masha Road, Senior Quarters, Central Division, Kapchorwa Municipality; P.O. Box 11 Kapchorwa",
    email: "elgonradio@gmail.com",
    stationManager: {
      name: "Mr. Barashaki Roger",
      title: "Station Manager",
      phone1: "+256 776 042 121",
      phone2: "+256 701 371 616"
    },
    director: {
      name: "Mr. Pkweshek Victor",
      title: "Director",
      phone: "+256 776 425 664"
    },
    vision: "An informed, educated and entertained community that enjoys information equity.",
    mission: "To work with communities and institutions to find access to balanced, accurate information and entertainment.",
    coreValues: ["Independence", "Reliability", "Accountability", "Accuracy", "Responsibility"],
    primeLanguage: "Kupsabiny (70%)",
    secondaryLanguages: ["English", "Kiswahili", "Lumasaba", "Ateso"],
    coverageRadiusKm: 150,
    coverageHub: "Kapchorwa Town",
    coverageDistricts: [
      "Kapchorwa", "Kween", "Bukwo", "Moroto", "Amudat", "Nakapiriprit",
      "Bukedea", "Kumi", "Ngora", "Soroti", "Katakwi", "Sironko", "Bulambuli", "Mbale", "Pallisa"
    ]
  });
});

// Manager Command Center Summary Metrics
app.get('/api/admin/manager-summary', requireAdmin, async (req, res) => {
  let pendingStaffCount = inMemoryStaffAccounts.filter(s => s.status === 'pending').length;
  let musicSubmissionCount = inMemorySubmissions.length;
  let contactMessageCount = inMemoryContact.length;
  let feedbackCount = inMemoryFeedback.length;

  if (db.isDbConnected()) {
    try {
      const staffRes = await db.query("SELECT COUNT(*) FROM staff_accounts WHERE status = 'pending'");
      const musicRes = await db.query("SELECT COUNT(*) FROM music_submissions");
      const contactRes = await db.query("SELECT COUNT(*) FROM contact_messages");
      const feedbackRes = await db.query("SELECT COUNT(*) FROM testimonials");

      pendingStaffCount = parseInt(staffRes.rows[0].count, 10);
      musicSubmissionCount = parseInt(musicRes.rows[0].count, 10);
      contactMessageCount = parseInt(contactRes.rows[0].count, 10);
      feedbackCount = parseInt(feedbackRes.rows[0].count, 10);
    } catch (err) {
      console.error("DB error fetching manager summary:", err.message);
    }
  }

  res.json({
    pendingStaffCount,
    musicSubmissionCount,
    contactMessageCount,
    feedbackCount
  });
});

// Get Contact Messages for Manager Inbox
app.get('/api/admin/contact-messages', requireAdmin, async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT * FROM contact_messages ORDER BY id DESC');
      return res.json(result.rows);
    } catch (err) {
      console.error("DB error fetching contact messages:", err.message);
    }
  }
  res.json(inMemoryContact);
});

// Delete / Archive Contact Message
app.delete('/api/admin/contact-messages/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (db.isDbConnected()) {
    try {
      await db.query('DELETE FROM contact_messages WHERE id = $1', [id]);
      return res.json({ success: true, message: 'Message archived.' });
    } catch (err) {
      console.error("DB error deleting contact message:", err.message);
    }
  }
  const idx = inMemoryContact.findIndex(m => String(m.id) === String(id));
  if (idx !== -1) inMemoryContact.splice(idx, 1);
  res.json({ success: true, message: 'Message archived.' });
});

// --- Studio Admin CRUD Endpoints ---

// Create News Article
function readNewsBody(body) {
  return {
    title: cleanStr(body.title, 300),
    summary: cleanStr(body.summary, 2000),
    details: body.details ? sanitizeArticleHtml(String(body.details).slice(0, 500000)) : '',
    image: cleanStr(body.image, 2000),
    date: cleanStr(body.date, 50),
    author: cleanStr(body.author, 120),
  };
}

app.post('/api/news', requireStaff, async (req, res) => {
  const { title, summary, details, image, date, author } = readNewsBody(req.body);
  if (!title || !summary) {
    return res.status(400).json({ success: false, error: 'Title and summary are required.' });
  }
  if (!isSafeMediaRef(image)) {
    return res.status(400).json({ success: false, error: 'Invalid image reference.' });
  }
  const newsId = 'news-' + Date.now();
  const pubDate = date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const imgUrl = image || 'news-expanded-broadcasting.jpg';
  const storyAuthor = author || 'Elgon News Desk';

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'INSERT INTO news (id, title, author, published_date, image_url, summary, details) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, title, author, published_date AS date, image_url AS image, summary, details',
        [newsId, title, storyAuthor, pubDate, imgUrl, summary, details || summary]
      );
      return res.json({ success: true, message: 'News bulletin published successfully!', data: result.rows[0] });
    } catch (err) {
      console.error("DB error creating news:", err.message);
    }
  }

  const newArticle = { id: newsId, title, author: storyAuthor, date: pubDate, image: imgUrl, summary, details: details || summary };
  fallbackNews.unshift(newArticle);
  res.json({ success: true, message: 'News bulletin published (fallback memory)!', data: newArticle });
});

// Delete News Article
app.delete('/api/news/:id', requireStaff, async (req, res) => {
  const { id } = req.params;
  if (db.isDbConnected()) {
    try {
      await db.query('DELETE FROM news WHERE id = $1', [id]);
      return res.json({ success: true, message: 'News article deleted.' });
    } catch (err) {
      console.error("DB error deleting news:", err.message);
    }
  }
  const idx = fallbackNews.findIndex(n => n.id === id);
  if (idx !== -1) fallbackNews.splice(idx, 1);
  res.json({ success: true, message: 'News article deleted.' });
});

// Create DJ Mix
app.post('/api/mixes', requireStaff, async (req, res) => {
  const djName = cleanStr(req.body.djName, 120);
  const djId = cleanStr(req.body.djId, 120);
  const mixTitle = cleanStr(req.body.mixTitle, 200);
  const image = cleanStr(req.body.image, 2000);
  const file = cleanStr(req.body.file, 2000);
  if (!djName || !mixTitle) {
    return res.status(400).json({ success: false, error: 'DJ name and mix title are required.' });
  }
  if (!isSafeMediaRef(image) || !isSafeMediaRef(file)) {
    return res.status(400).json({ success: false, error: 'Invalid image or audio reference.' });
  }
  const computedDjId = (djId || djName).toLowerCase().replace(/[^a-z0-9]/g, '');
  const imgUrl = image || '1739961603277.jpg';
  const fileUrl = file || 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'INSERT INTO mixes (dj_name, dj_id, mix_title, image_url, file_url) VALUES ($1, $2, $3, $4, $5) RETURNING *',
        [djName, computedDjId, mixTitle, imgUrl, fileUrl]
      );
      return res.json({ success: true, message: 'DJ Mix uploaded successfully!', data: result.rows[0] });
    } catch (err) {
      console.error("DB error creating mix:", err.message);
    }
  }

  let djObj = fallbackMixes.find(m => m.id === computedDjId);
  if (!djObj) {
    djObj = { dj: djName, id: computedDjId, image: imgUrl, mixes: [] };
    fallbackMixes.push(djObj);
  }
  djObj.mixes.push({ id: Date.now(), title: mixTitle, image: imgUrl, file: fileUrl });
  res.json({ success: true, message: 'DJ Mix added successfully!', data: djObj });
});

// Create / Add Programme
app.post('/api/programmes', requireStaff, async (req, res) => {
  const { title, host, time, summary, category, image, details } = req.body;
  if (!title || !time) {
    return res.status(400).json({ success: false, error: 'Title and time slot are required.' });
  }
  if (image && !isSafeMediaRef(image)) {
    return res.status(400).json({ success: false, error: 'Invalid image reference.' });
  }
  if (category && !['daily', 'news', 'special'].includes(category)) {
    return res.status(400).json({ success: false, error: 'Invalid programme category.' });
  }
  const progId = 'prog-' + Date.now();
  const progCat = category || 'daily';
  const imgUrl = image || 'morning-glory-show.jpg';

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'INSERT INTO programmes (id, title, host_name, time_slot, summary, image_url, details, category) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
        [progId, title, host || 'Station Presenter', time, summary || '', imgUrl, details || '', progCat]
      );
      return res.json({ success: true, message: 'Programme show added successfully!', data: result.rows[0] });
    } catch (err) {
      console.error("DB error creating programme:", err.message);
    }
  }

  const newProg = { id: progId, title, host: host || 'Station Presenter', time, summary: summary || '', image: imgUrl, details: details || '' };
  if (progCat === 'daily') fallbackProgrammes.dailyShows.push(newProg);
  else if (progCat === 'news') fallbackProgrammes.newsTimes.push(newProg);
  else fallbackProgrammes.specialShows.push(newProg);

  res.json({ success: true, message: 'Programme added successfully!', data: newProg });
});

// Create / Add Team Presenter Profile
app.post('/api/team', requireStaff, async (req, res) => {
  const { name, role, bio, image } = req.body;
  if (!name || !role) {
    return res.status(400).json({ success: false, error: 'Name and role are required.' });
  }
  if (image && !isSafeMediaRef(image)) {
    return res.status(400).json({ success: false, error: 'Invalid image reference.' });
  }
  const imgUrl = image || '1739961603277.jpg';

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'INSERT INTO team (name, role, bio, image_url) VALUES ($1, $2, $3, $4) RETURNING id, name, role, image_url AS image, bio',
        [name, role, bio || '', imgUrl]
      );
      return res.json({ success: true, message: 'Presenter added to team roster!', data: result.rows[0] });
    } catch (err) {
      console.error("DB error creating team member:", err.message);
    }
  }

  const newMember = { id: Date.now(), name, role, bio: bio || '', image: imgUrl };
  fallbackTeam.push(newMember);
  res.json({ success: true, message: 'Presenter added to team roster!', data: newMember });
});

// Update News Article
app.put('/api/news/:id', requireStaff, async (req, res) => {
  const { id } = req.params;
  const { title, summary, details, image, date, author } = readNewsBody(req.body);
  if (!title || !summary) {
    return res.status(400).json({ success: false, error: 'Title and summary are required.' });
  }
  if (!isSafeMediaRef(image)) {
    return res.status(400).json({ success: false, error: 'Invalid image reference.' });
  }
  const storyAuthor = author || 'Elgon News Desk';

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'UPDATE news SET title = $1, published_date = COALESCE($2, published_date), image_url = COALESCE($3, image_url), summary = $4, details = $5, author = $6 WHERE id = $7 RETURNING id, title, author, published_date AS date, image_url AS image, summary, details',
        [title, date || null, image || null, summary, details || summary, storyAuthor, id]
      );
      if (result.rows.length > 0) {
        return res.json({ success: true, message: 'News bulletin updated!', data: result.rows[0] });
      }
    } catch (err) {
      console.error("DB error updating news:", err.message);
    }
  }

  const article = fallbackNews.find(n => n.id === id);
  if (article) {
    article.title = title;
    article.summary = summary;
    article.details = details || summary;
    if (image) article.image = image;
    if (date) article.date = date;
    article.author = storyAuthor;
    return res.json({ success: true, message: 'News bulletin updated!', data: article });
  }
  res.status(404).json({ success: false, error: 'News article not found.' });
});

// Update Programme
app.put('/api/programmes/:id', requireStaff, async (req, res) => {
  const { id } = req.params;
  const { title, host, time, summary, category, image, details } = req.body;
  if (!title || !time) {
    return res.status(400).json({ success: false, error: 'Title and time slot are required.' });
  }
  if (image && !isSafeMediaRef(image)) {
    return res.status(400).json({ success: false, error: 'Invalid image reference.' });
  }
  if (category && !['daily', 'news', 'special'].includes(category)) {
    return res.status(400).json({ success: false, error: 'Invalid programme category.' });
  }

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'UPDATE programmes SET title = $1, host_name = $2, time_slot = $3, summary = $4, image_url = $5, details = $6, category = $7 WHERE id = $8 RETURNING *',
        [title, host, time, summary, image, details, category || 'daily', id]
      );
      if (result.rows.length > 0) {
        return res.json({ success: true, message: 'Programme show updated!', data: result.rows[0] });
      }
    } catch (err) {
      console.error("DB error updating programme:", err.message);
    }
  }

  const allShows = [...fallbackProgrammes.dailyShows, ...fallbackProgrammes.newsTimes, ...fallbackProgrammes.specialShows];
  const show = allShows.find(s => s.id === id);
  if (show) {
    show.title = title;
    show.host = host;
    show.time = time;
    show.summary = summary;
    if (image) show.image = image;
    if (details) show.details = details;
    return res.json({ success: true, message: 'Programme show updated!', data: show });
  }
  res.status(404).json({ success: false, error: 'Programme not found.' });
});

// Delete Programme
app.delete('/api/programmes/:id', requireStaff, async (req, res) => {
  const { id } = req.params;
  if (db.isDbConnected()) {
    try {
      await db.query('DELETE FROM programmes WHERE id = $1', [id]);
      return res.json({ success: true, message: 'Programme show deleted.' });
    } catch (err) {
      console.error("DB error deleting programme:", err.message);
    }
  }

  ['dailyShows', 'newsTimes', 'specialShows'].forEach(cat => {
    const idx = fallbackProgrammes[cat].findIndex(s => s.id === id);
    if (idx !== -1) fallbackProgrammes[cat].splice(idx, 1);
  });
  res.json({ success: true, message: 'Programme show deleted.' });
});

// Update Team Presenter
app.put('/api/team/:id', requireStaff, async (req, res) => {
  const { id } = req.params;
  const { name, role, bio, image } = req.body;
  if (!name || !role) {
    return res.status(400).json({ success: false, error: 'Name and role are required.' });
  }
  if (image && !isSafeMediaRef(image)) {
    return res.status(400).json({ success: false, error: 'Invalid image reference.' });
  }

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'UPDATE team SET name = $1, role = $2, bio = $3, image_url = $4 WHERE id = $5 RETURNING id, name, role, image_url AS image, bio',
        [name, role, bio, image, id]
      );
      if (result.rows.length > 0) {
        return res.json({ success: true, message: 'Presenter profile updated!', data: result.rows[0] });
      }
    } catch (err) {
      console.error("DB error updating team member:", err.message);
    }
  }

  const member = fallbackTeam.find(m => String(m.id) === String(id));
  if (member) {
    member.name = name;
    member.role = role;
    member.bio = bio;
    if (image) member.image = image;
    return res.json({ success: true, message: 'Presenter profile updated!', data: member });
  }
  res.status(404).json({ success: false, error: 'Team member not found.' });
});

// Delete Team Presenter
app.delete('/api/team/:id', requireStaff, async (req, res) => {
  const { id } = req.params;
  if (db.isDbConnected()) {
    try {
      await db.query('DELETE FROM team WHERE id = $1', [id]);
      return res.json({ success: true, message: 'Presenter profile deleted.' });
    } catch (err) {
      console.error("DB error deleting team member:", err.message);
    }
  }

  const idx = fallbackTeam.findIndex(m => String(m.id) === String(id));
  if (idx !== -1) fallbackTeam.splice(idx, 1);
  res.json({ success: true, message: 'Presenter profile deleted.' });
});

// ═══════════════════════════════════════════════════════════════
//  🎙️  STREAMING SERVICE API
//  Queries Icecast2 and exposes stream status to the website
//  Icecast runs separately via Docker: streaming-service/
// ═══════════════════════════════════════════════════════════════

const http = require('http');

// Helper: fetch JSON from Icecast status API
function fetchIcecastStatus() {
  return new Promise((resolve, reject) => {
    const ICECAST_URL = process.env.ICECAST_URL || 'http://localhost:8000';
    const url = new URL('/status-json.xsl', ICECAST_URL);

    const req = http.get(url.toString(), { timeout: 4000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch { reject(new Error('Invalid JSON from Icecast')); }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Icecast timeout')); });
  });
}

// Helper: find a specific mount from Icecast response
function findMount(icestats, mountName) {
  let sources = icestats?.source || [];
  if (!Array.isArray(sources)) sources = [sources];
  return sources.find(s => s.mount === mountName || s.listenurl?.endsWith(mountName)) || null;
}

// ── GET /api/stream/status ─────────────────────────────────────
// Returns whether the live stream is LIVE or OFFLINE + listener count
app.get('/api/stream/status', async (req, res) => {
  const MOUNT = process.env.ICECAST_MOUNT || '/elgon-radio';
  const STREAM_URL = process.env.STREAM_URL || 'http://localhost:8000/elgon-radio';
  try {
    const data = await fetchIcecastStatus();
    const mount = findMount(data.icestats, MOUNT);
    const isLive = !!mount;
    res.json({
      status:     isLive ? 'LIVE' : 'OFFLINE',
      isLive,
      listeners:  mount?.listeners || 0,
      peakListeners: mount?.listener_peak || 0,
      bitrate:    mount?.ice_bitrate || mount?.bitrate || 128,
      streamUrl:  STREAM_URL,
      mount:      MOUNT,
      serverUptime: data.icestats?.server_start || null,
    });
  } catch (err) {
    // Icecast not running — return OFFLINE gracefully
    res.json({
      status: 'OFFLINE', isLive: false, listeners: 0,
      streamUrl: STREAM_URL, mount: MOUNT,
    });
  }
});

// ── GET /api/stream/now-playing ────────────────────────────────
// Returns current song metadata (artist, title) from Icecast stream
app.get('/api/stream/now-playing', async (req, res) => {
  const MOUNT = process.env.ICECAST_MOUNT || '/elgon-radio';
  try {
    const data = await fetchIcecastStatus();
    const mount = findMount(data.icestats, MOUNT);

    if (!mount) {
      return res.json({
        isLive: false,
        artist: 'Elgon Radio',
        title:  'Stream is currently offline',
        raw:    '',
        listeners: 0,
      });
    }

    // BUTT / Mixxx sends metadata as "Artist - Title" in the title field
    const rawTitle = mount.title || '';
    let artist = 'Elgon Radio';
    let title  = rawTitle || 'Live Broadcast';

    if (rawTitle.includes(' - ')) {
      const parts = rawTitle.split(' - ');
      artist = parts[0].trim();
      title  = parts.slice(1).join(' - ').trim();
    }

    res.json({
      isLive:    true,
      artist,
      title,
      raw:       rawTitle,
      listeners: mount.listeners || 0,
      bitrate:   mount.ice_bitrate || mount.bitrate || 128,
      streamStart: mount.stream_start || null,
    });
  } catch {
    res.json({
      isLive: false, artist: 'Elgon Radio',
      title: 'Stream is currently offline', listeners: 0,
    });
  }
});

// ═══════════════════════════════════════════════════════════════
//  🌐  WEBSITE MANAGEMENT & CMS API ENDPOINTS
// ═══════════════════════════════════════════════════════════════

let cmsSettings = {
  hero: {
    badge: "95.4 FM — KAPCHORWA, UGANDA",
    headline: "We Inform To Inspire",
    subtitle: "Broadcasting crystal clear audio, balanced news, 70% Kupsabiny programming, and quality entertainment across 14 districts in eastern Uganda.",
    image: "background-optimized.webp",
    primaryCtaText: "Tune In Live",
    primaryCtaLink: "#listen-section",
    secondaryCtaText: "Station Profile",
    secondaryCtaLink: "#about"
  },
  live: {
    statusText: "Broadcasting Live on 95.4 FM",
    listenLiveTitle: "LISTEN LIVE TO ELGON RADIO",
    streamNotice: "We broadcast 24/7 — tune in on FM 95.4 or listen live anywhere in the world."
  },
  branding: {
    stationName: "Elgon Radio 95.4 FM",
    tagline: "We Inform To Inspire",
    logoUrl: "/elgon-radio-logo.jpg",
    contactEmail: "elgonradio@gmail.com",
    phone1: "+256 (0) 776 042 121",
    phone2: "+256 (0) 701 371 616",
    address: "Masha Road, Senior Quarters, Central Division, Kapchorwa Municipality; P.O. Box 11 Kapchorwa",
    copyrightText: "© 2026 Elgon Radio 95.4 FM Kapchorwa. All rights reserved. (UCC Reg No: 125005)"
  },
  seo: {
    pageTitle: "Elgon Radio 95.4 FM | We Inform To Inspire — Kapchorwa, Uganda",
    metaDescription: "Elgon Radio 95.4 FM (UCC Reg No. 125005) is Kapchorwa's premier radio station broadcasting news, talk shows, 70% Kupsabiny programming, and entertainment across eastern Uganda.",
    keywords: "Elgon Radio, 95.4 FM, Kapchorwa Radio, Kupsabiny, Uganda Radio, Live Radio Stream",
    ogTitle: "Elgon Radio 95.4 FM Kapchorwa",
    ogDescription: "Official Live Broadcast & News Portal of Elgon Radio 95.4 FM Uganda",
    ogImage: "/elgon-radio-logo.jpg"
  },
  pages: [
    { id: 'home', title: 'Home Page', path: '/', status: 'Published', seoTitle: 'Elgon Radio 95.4 FM — Home', seoDesc: 'Official homepage of Elgon Radio 95.4 FM Kapchorwa.' },
    { id: 'about', title: 'About Station', path: '#about', status: 'Published', seoTitle: 'About Elgon Radio 95.4 FM', seoDesc: 'Licensed private independent commercial radio station Est. 2009.' },
    { id: 'schedule', title: 'Show Schedule', path: '#schedule', status: 'Published', seoTitle: 'Program Guide & Schedule', seoDesc: 'Weekly broadcast schedule for Elgon FM 95.4.' },
    { id: 'news', title: 'News Bulletins', path: '#news', status: 'Published', seoTitle: 'Latest Elgon News & Bulletins', seoDesc: 'Community news, breaking updates, and station announcements.' },
    { id: 'team', title: 'Presenters & Team', path: '#team', status: 'Published', seoTitle: 'Meet Our Presenters & DJs', seoDesc: 'The passionate voices of Elgon Radio.' }
  ],
  sectionOrder: [
    { id: 'hero', name: 'Hero Banner', enabled: true },
    { id: 'listen', name: 'Listen Live Radio Player', enabled: true },
    { id: 'schedule', name: 'On-Air Program Schedule', enabled: true },
    { id: 'news', name: 'Latest News & Bulletins', enabled: true },
    { id: 'about', name: 'About Station Profile', enabled: true },
    { id: 'team', name: 'Presenters & Team Roster', enabled: true },
    { id: 'feedback', name: 'Listener Messages & Voice', enabled: true }
  ],
  lastUpdated: new Date().toISOString()
};

let cmsAnnouncements = [
  {
    id: 'ann-1',
    title: '📢 LIVE ELECTION COVERAGE & COMMUNITY FORUM',
    message: 'Tune in this Friday at 10:00 AM for the Elgon Region Leaders Forum broadcast live from Kapchorwa Town Hall.',
    image: 'news-expanded-broadcasting.jpg',
    startDate: '2026-08-01',
    endDate: '2026-08-31',
    active: true,
    priority: 'high'
  }
];

let cmsMediaLibrary = [
  { id: 'med-1', name: 'Station Logo Header', filename: 'elgon-radio-logo.jpg', url: '/elgon-radio-logo.jpg', type: 'image', size: '124 KB', uploadedAt: '2026-08-10' },
  { id: 'med-2', name: 'Kapchorwa Main Street & Mast', filename: 'background-optimized.webp', url: '/background-optimized.webp', type: 'image', size: '507 KB', uploadedAt: '2026-08-10' },
  { id: 'med-3', name: 'Kapchorwa Townscape View', filename: '1739961673806.jpg', url: '/1739961673806.jpg', type: 'image', size: '576 KB', uploadedAt: '2026-08-10' },
  { id: 'med-4', name: 'Elgon Mountain Winding Road', filename: '1739961581115.jpg', url: '/1739961581115.jpg', type: 'image', size: '633 KB', uploadedAt: '2026-08-10' },
  { id: 'med-5', name: 'Scenic Sebei Green Hills', filename: '1739961572556.jpg', url: '/1739961572556.jpg', type: 'image', size: '641 KB', uploadedAt: '2026-08-10' }
];

let cmsActivityLog = [
  { id: 'act-1', staffName: 'DJ Shirley Beats', action: 'Updated Homepage Hero Title', details: 'Changed headline to "We Inform To Inspire"', timestamp: new Date().toISOString() },
  { id: 'act-2', staffName: 'Barashaki Roger', action: 'Published News Bulletin', details: 'Added article "Elgon Radio Expands Signal Radius"', timestamp: new Date(Date.now() - 3600000).toISOString() }
];

// GET CMS Settings
app.get('/api/cms/settings', (req, res) => {
  res.json(cmsSettings);
});

// PUT CMS Settings
// Copies only known string fields; any key ending in Link/Url/Image must be a safe link.
function mergeCmsSection(current, incoming) {
  if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) return { value: current };
  const next = { ...current };
  for (const key of Object.keys(current)) {
    if (!(key in incoming)) continue;
    const v = incoming[key];
    if (typeof v !== 'string') return { error: `Field "${key}" must be text.` };
    const clean = v.trim().slice(0, 1000);
    if (/(Link|Url|Image)$/.test(key) || key === 'image') {
      const ok = /Link$/.test(key) ? isSafeLink(clean) : isSafeMediaRef(clean);
      if (!ok) return { error: `Field "${key}" is not a valid link.` };
    }
    next[key] = clean;
  }
  return { value: next };
}

function cleanPages(pages) {
  if (!Array.isArray(pages) || pages.length > 50) return null;
  const out = [];
  for (const p of pages) {
    if (!p || typeof p !== 'object') return null;
    const page = {
      id: cleanStr(p.id, 50), title: cleanStr(p.title, 200), path: cleanStr(p.path, 200),
      status: cleanStr(p.status, 30), seoTitle: cleanStr(p.seoTitle, 200), seoDesc: cleanStr(p.seoDesc, 500),
    };
    if (!isSafeLink(page.path)) return null;
    out.push(page);
  }
  return out;
}

function cleanSectionOrder(list) {
  if (!Array.isArray(list) || list.length > 50) return null;
  return list.map(sct => ({
    id: cleanStr(sct && sct.id, 50),
    name: cleanStr(sct && sct.name, 120),
    enabled: Boolean(sct && sct.enabled),
  }));
}

// PUT CMS Settings
app.put('/api/cms/settings', requireStaff, (req, res) => {
  const { hero, live, branding, seo, pages, sectionOrder } = req.body;
  const next = { ...cmsSettings };
  for (const [name, incoming] of [['hero', hero], ['live', live], ['branding', branding], ['seo', seo]]) {
    if (incoming === undefined) continue;
    const { value, error } = mergeCmsSection(cmsSettings[name], incoming);
    if (error) return res.status(400).json({ success: false, error });
    next[name] = value;
  }
  if (pages !== undefined) {
    const cleaned = cleanPages(pages);
    if (!cleaned) return res.status(400).json({ success: false, error: 'Invalid pages list.' });
    next.pages = cleaned;
  }
  if (sectionOrder !== undefined) {
    const cleaned = cleanSectionOrder(sectionOrder);
    if (!cleaned) return res.status(400).json({ success: false, error: 'Invalid section order.' });
    next.sectionOrder = cleaned;
  }
  next.lastUpdated = new Date().toISOString();
  cmsSettings = next;

  // Audit log records the signed-in staff member, not a name supplied by the client.
  cmsActivityLog.unshift({
    id: 'act-' + Date.now(),
    staffName: req.user.name,
    action: 'Updated Website CMS Settings',
    details: 'Modified homepage, branding, or SEO configurations',
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, message: 'Website CMS settings published successfully!', settings: cmsSettings });
});

// Announcements CRUD
app.get('/api/cms/announcements', (req, res) => {
  res.json(cmsAnnouncements);
});

const ANN_PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;

// Validates announcement fields; only provided fields are returned.
function readAnnouncement(body) {
  const out = {};
  if ('title' in body) out.title = cleanStr(body.title, 200);
  if ('message' in body) out.message = cleanStr(body.message, 2000);
  if ('image' in body) {
    out.image = cleanStr(body.image, 2000);
    if (!isSafeMediaRef(out.image)) return { error: 'Invalid image reference.' };
  }
  if ('active' in body) out.active = Boolean(body.active);
  if ('priority' in body) {
    out.priority = cleanStr(body.priority, 20);
    if (!ANN_PRIORITIES.includes(out.priority)) return { error: 'Invalid priority.' };
  }
  for (const k of ['startDate', 'endDate']) {
    if (k in body) {
      out[k] = cleanStr(body[k], 10);
      if (!DATE_RE.test(out[k])) return { error: `Invalid ${k}.` };
    }
  }
  return { value: out };
}

app.post('/api/cms/announcements', requireStaff, (req, res) => {
  const { value, error } = readAnnouncement(req.body);
  if (error) return res.status(400).json({ success: false, error });
  if (!value.title || !value.message) {
    return res.status(400).json({ success: false, error: 'Title and message are required.' });
  }
  const newAnn = {
    id: 'ann-' + Date.now(),
    title: value.title,
    message: value.message,
    image: value.image || 'news-expanded-broadcasting.jpg',
    startDate: value.startDate || new Date().toISOString().split('T')[0],
    endDate: value.endDate || '',
    active: value.active !== undefined ? value.active : true,
    priority: value.priority || 'normal'
  };
  cmsAnnouncements.unshift(newAnn);

  cmsActivityLog.unshift({
    id: 'act-' + Date.now(),
    staffName: req.user.name,
    action: 'Created Announcement',
    details: `Created banner: "${value.title}"`,
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, message: 'Announcement created!', data: newAnn });
});

app.put('/api/cms/announcements/:id', requireStaff, (req, res) => {
  const { id } = req.params;
  const ann = cmsAnnouncements.find(a => a.id === id);
  if (!ann) return res.status(404).json({ success: false, error: 'Announcement not found.' });
  const { value, error } = readAnnouncement(req.body);
  if (error) return res.status(400).json({ success: false, error });
  if (value.title === '' || value.message === '') {
    return res.status(400).json({ success: false, error: 'Title and message cannot be empty.' });
  }
  Object.assign(ann, value);
  res.json({ success: true, message: 'Announcement updated!', data: ann });
});

app.delete('/api/cms/announcements/:id', requireStaff, (req, res) => {
  const { id } = req.params;
  const idx = cmsAnnouncements.findIndex(a => a.id === id);
  if (idx !== -1) cmsAnnouncements.splice(idx, 1);
  res.json({ success: true, message: 'Announcement removed.' });
});

// Media Library
app.get('/api/cms/media', requireStaff, (req, res) => {
  res.json(cmsMediaLibrary);
});

app.delete('/api/cms/media/:id', requireStaff, (req, res) => {
  const { id } = req.params;
  const idx = cmsMediaLibrary.findIndex(m => m.id === id);
  if (idx !== -1) cmsMediaLibrary.splice(idx, 1);
  res.json({ success: true, message: 'Media item deleted.' });
});

// Activity Log
app.get('/api/cms/activity-log', requireStaff, (req, res) => {
  res.json(cmsActivityLog);
});

// Testimonials / Listener Messages Approval Endpoint
app.put('/api/testimonials/:id/status', requireStaff, async (req, res) => {
  const { id } = req.params;
  const { status, featured } = req.body; // 'approved', 'rejected', 'pending'
  if (!['approved', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Valid status is required.' });
  }

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'UPDATE testimonials SET role = $1 WHERE id = $2 RETURNING *',
        [status === 'approved' ? (featured ? 'Featured Listener' : 'Approved Listener') : 'Pending Listener', id]
      );
      if (result.rows.length > 0) {
        return res.json({ success: true, message: `Listener message status updated to ${status}.` });
      }
    } catch (err) {
      console.error("DB error updating testimonial:", err.message);
    }
  }

  const msg = inMemoryFeedback.find(m => String(m.id) === String(id));
  if (msg) {
    msg.status = status;
    msg.featured = Boolean(featured);
  }
  res.json({ success: true, message: `Listener message status updated to ${status}.` });
});

// Unknown API routes
app.use('/api', (req, res) => res.status(404).json({ success: false, error: 'Not found.' }));

// Generic error handler — never leak stack traces to clients.
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, error: 'Request is too large.' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: 'Malformed JSON.' });
  }
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error.' });
});

// Creates the first station admin from ADMIN_EMAIL / ADMIN_PASSWORD if that account doesn't exist yet.
async function bootstrapAdmin() {
  const email = cleanStr(process.env.ADMIN_EMAIL, 254).toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email) {
    console.warn('⚠️  ADMIN_EMAIL is not set — no admin account will be created automatically.');
    return;
  }
  if (await findStaffByEmail(email)) return;
  const pwError = validatePasswordStrength(password);
  if (pwError) {
    console.warn(`⚠️  ADMIN_PASSWORD rejected (${pwError}) — admin account not created.`);
    return;
  }
  const name = cleanStr(process.env.ADMIN_NAME, 100) || 'Station Admin';
  const hash = await hashPassword(password);
  if (db.isDbConnected()) {
    try {
      await db.query(
        "INSERT INTO staff_accounts (name, email, password, role, status, access_level) VALUES ($1, $2, $3, 'Station Manager', 'approved', 'admin')",
        [name, email, hash]
      );
      console.log(`✅ Created station admin account for ${email}`);
      return;
    } catch (err) {
      console.error('DB error creating admin account:', err.message);
    }
  }
  inMemoryStaffAccounts.push({
    id: Date.now(), name, email, password: hash, role: 'Station Manager',
    status: 'approved', access_level: 'admin', created_at: new Date().toISOString(),
  });
  console.log(`✅ Created in-memory station admin account for ${email} (lost on restart without a database)`);
}

db.ready
  .then(bootstrapAdmin)
  .catch(err => console.error('Admin bootstrap failed:', err.message))
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}${IS_PROD ? ' (production)' : ''}`);
    });
  });

