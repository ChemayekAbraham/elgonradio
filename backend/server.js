const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
require('dotenv').config();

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

app.use(cors());
app.use(express.json());

// ── Photo upload config (saves directly to frontend/public/) ──
const PUBLIC_DIR = path.join(__dirname, '..', 'frontend', 'public');
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, PUBLIC_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const name = `presenter-${Date.now()}${ext}`;
    cb(null, name);
  },
});
const uploadPhoto = multer({
  storage: photoStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

// POST /api/upload/photo — upload a presenter photo
app.post('/api/upload/photo', uploadPhoto.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const url = `/${req.file.filename}`;
  res.json({ success: true, filename: req.file.filename, url: url, location: url });
});

// Media storage & upload endpoint for Rich Article Editor
const mediaStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../frontend/public'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const name = `media-${Date.now()}${ext}`;
    cb(null, name);
  },
});
const uploadMedia = multer({
  storage: mediaStorage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50 MB max
});

app.post('/api/upload/media', uploadMedia.any(), (req, res) => {
  const file = (req.files && req.files[0]) || req.file;
  if (!file) return res.status(400).json({ error: 'No file uploaded' });
  const fileUrl = `/${file.filename}`;
  res.json({ success: true, location: fileUrl, url: fileUrl, filename: file.filename });
});


// In-memory fallback arrays for submissions when DB is offline
const inMemoryFeedback = [];
const inMemoryContact = [];
const inMemorySubmissions = [];
const inMemorySubscribers = [];
const inMemoryStaffAccounts = [
  {
    id: 1,
    name: "DJ Shirley Beats",
    email: "shirley@elgonradio.ug",
    password: "password123",
    role: "Station Manager & Lead Producer",
    status: "approved",
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    name: "Barashaki Roger's",
    email: "rogers@elgonradio.ug",
    password: "password123",
    role: "Presenter, Elgon Breakfast Show",
    status: "approved",
    created_at: new Date().toISOString()
  }
];

// In-memory MFA code store: email -> { code, expiresAt }
const mfaStore = new Map();

// Static asset serving for images
app.use('/assets', express.static(path.join(__dirname, '../')));

// API Routes
app.get('/api/station-info', (req, res) => {
  res.json({
    stationName: "Elgon Radio Kapchorwa",
    tagline: "We Inform To Inspire",
    frequencies: ["95.4 FM"],
    streamUrl: "http://stream.elgonradio.ug:8000/stream",
    database: {
      connected: db.isDbConnected(),
      connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/elgon_radio",
      host: process.env.PGHOST || "localhost",
      port: process.env.PGPORT || 5432,
      name: process.env.PGDATABASE || "elgon_radio"
    },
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

app.post('/api/feedback', async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Name, email, and message are required.' });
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

app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Name, email, and message are required.' });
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

app.post('/api/music-submission', async (req, res) => {
  const { artistName, songTitle, genre, songUrl, phone, email, socialHandle, bio } = req.body;
  if (!artistName || !songTitle || !songUrl || !email) {
    return res.status(400).json({ success: false, error: 'Artist name, song title, song link, and email are required.' });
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

app.get('/api/music-submissions', async (req, res) => {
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

app.post('/api/subscribe', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, error: 'Email is required.' });
  }

  if (db.isDbConnected()) {
    try {
      await db.query('INSERT INTO subscribers (email) VALUES ($1) ON CONFLICT (email) DO NOTHING', [email]);
      return res.json({ success: true, message: 'Welcome to the Hype-Mail VIP club!' });
    } catch (err) {
      console.error("DB error saving subscriber:", err.message);
    }
  }

  if (!inMemorySubscribers.includes(email)) {
    inMemorySubscribers.push(email);
  }
  res.json({ success: true, message: 'Welcome to the Hype-Mail VIP club!' });
});

// --- Staff Auth & Verification Endpoints ---

// Staff Account Registration (Starts as 'pending')
app.post('/api/auth/register-staff', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, error: 'Name, email, and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (db.isDbConnected()) {
    try {
      const existing = await db.query('SELECT * FROM staff_accounts WHERE email = $1', [normalizedEmail]);
      if (existing.rows.length > 0) {
        return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
      }
      const result = await db.query(
        'INSERT INTO staff_accounts (name, email, password, role, status) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, role, status',
        [name, normalizedEmail, password, role || 'Presenter', 'pending']
      );
      return res.json({
        success: true,
        message: 'Registration submitted! Your account is pending email verification by the station admin.',
        user: result.rows[0]
      });
    } catch (err) {
      console.error("DB error registering staff:", err.message);
    }
  }

  const existingMem = inMemoryStaffAccounts.find(s => s.email.toLowerCase() === normalizedEmail);
  if (existingMem) {
    return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
  }

  const newStaff = {
    id: Date.now(),
    name,
    email: normalizedEmail,
    password,
    role: role || 'Presenter',
    status: 'pending',
    created_at: new Date().toISOString()
  };
  inMemoryStaffAccounts.push(newStaff);
  res.json({
    success: true,
    message: 'Registration submitted! Your account is pending email verification by the station admin.',
    user: newStaff
  });
});

// Staff Account Login (Checks email, password, and status === 'approved')
// STEP 1: Validate email + password → generate & return MFA code
app.post('/api/auth/login-staff', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  let user = null;

  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT * FROM staff_accounts WHERE email = $1', [normalizedEmail]);
      if (result.rows.length > 0) user = result.rows[0];
    } catch (err) {
      console.error('DB error in login-staff:', err.message);
    }
  }

  if (!user) {
    user = inMemoryStaffAccounts.find(s => s.email.toLowerCase() === normalizedEmail);
  }

  if (!user || user.password !== password) {
    return res.status(401).json({ success: false, error: 'Invalid email or password.' });
  }

  // Password correct — generate 6-digit OTP (5-minute expiry)
  const mfaCode = String(Math.floor(100000 + Math.random() * 900000));
  mfaStore.set(normalizedEmail, { code: mfaCode, expiresAt: Date.now() + 5 * 60 * 1000 });
  console.log(`[MFA] Code for ${normalizedEmail}: ${mfaCode}`);

  return res.json({
    success: true,
    requiresMFA: true,
    email: normalizedEmail,
    mfaCode, // returned for demo display on frontend
    message: `Security code generated for ${normalizedEmail}`
  });
});

// STEP 2: Verify MFA code → role check → return user session
app.post('/api/auth/mfa-verify', async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ success: false, error: 'Email and MFA code are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const entry = mfaStore.get(normalizedEmail);

  if (!entry) {
    return res.status(401).json({ success: false, error: 'No MFA session found. Please start login again.' });
  }
  if (Date.now() > entry.expiresAt) {
    mfaStore.delete(normalizedEmail);
    return res.status(401).json({ success: false, error: 'Security code has expired. Please login again.' });
  }
  if (entry.code !== code.trim()) {
    return res.status(401).json({ success: false, error: 'Invalid security code. Please check and try again.' });
  }

  // Code verified — clear it
  mfaStore.delete(normalizedEmail);

  // Fetch user for role verification
  let user = null;
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT * FROM staff_accounts WHERE email = $1', [normalizedEmail]);
      if (result.rows.length > 0) user = result.rows[0];
    } catch (err) {
      console.error('DB error in mfa-verify:', err.message);
    }
  }
  if (!user) {
    user = inMemoryStaffAccounts.find(s => s.email.toLowerCase() === normalizedEmail);
  }
  if (!user) {
    return res.status(404).json({ success: false, error: 'User account not found.' });
  }

  // Role verification
  if (user.status === 'pending') {
    return res.status(403).json({ success: false, error: 'Your account is pending approval by the station admin.' });
  }
  if (user.status === 'suspended') {
    return res.status(403).json({ success: false, error: 'Your account has been suspended by station management.' });
  }
  if (user.status === 'rejected') {
    return res.status(403).json({ success: false, error: 'Your access request was rejected by the station admin.' });
  }

  return res.json({
    success: true,
    message: `Welcome back, ${user.name}! Access granted.`,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status }
  });
});

// Admin: Get all staff accounts for verification
app.get('/api/admin/staff-accounts', async (req, res) => {
  if (db.isDbConnected()) {
    try {
      const result = await db.query('SELECT id, name, email, role, status, created_at FROM staff_accounts ORDER BY id DESC');
      return res.json(result.rows);
    } catch (err) {
      console.error("DB error fetching staff accounts:", err.message);
    }
  }
  res.json(inMemoryStaffAccounts);
});

// Admin: Verify / Approve, Suspend, or Reject staff account
app.put('/api/admin/verify-staff/:id', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'approved', 'suspended', 'rejected', 'pending'
  if (!status || !['approved', 'rejected', 'pending', 'suspended'].includes(status)) {
    return res.status(400).json({ success: false, error: 'Valid status is required.' });
  }

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'UPDATE staff_accounts SET status = $1 WHERE id = $2 RETURNING id, name, email, role, status',
        [status, id]
      );
      if (result.rows.length > 0) {
        return res.json({ success: true, message: `Staff account status updated to ${status}.`, user: result.rows[0] });
      }
    } catch (err) {
      console.error("DB error verifying staff:", err.message);
    }
  }

  const staff = inMemoryStaffAccounts.find(s => String(s.id) === String(id));
  if (staff) {
    staff.status = status;
    return res.json({ success: true, message: `Staff account status updated to ${status}.`, user: staff });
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
app.get('/api/admin/manager-summary', async (req, res) => {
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
app.get('/api/admin/contact-messages', async (req, res) => {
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
app.delete('/api/admin/contact-messages/:id', async (req, res) => {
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
app.post('/api/news', async (req, res) => {
  const { title, summary, details, image, date, author } = req.body;
  if (!title || !summary) {
    return res.status(400).json({ success: false, error: 'Title and summary are required.' });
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
app.delete('/api/news/:id', async (req, res) => {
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
app.post('/api/mixes', async (req, res) => {
  const { djName, djId, mixTitle, image, file } = req.body;
  if (!djName || !mixTitle) {
    return res.status(400).json({ success: false, error: 'DJ name and mix title are required.' });
  }
  const computedDjId = djId || djName.toLowerCase().replace(/[^a-z0-0]/g, '');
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
app.post('/api/programmes', async (req, res) => {
  const { title, host, time, summary, category, image, details } = req.body;
  if (!title || !time) {
    return res.status(400).json({ success: false, error: 'Title and time slot are required.' });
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
app.post('/api/team', async (req, res) => {
  const { name, role, bio, image } = req.body;
  if (!name || !role) {
    return res.status(400).json({ success: false, error: 'Name and role are required.' });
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
app.put('/api/news/:id', async (req, res) => {
  const { id } = req.params;
  const { title, summary, details, image, date, author } = req.body;
  if (!title || !summary) {
    return res.status(400).json({ success: false, error: 'Title and summary are required.' });
  }
  const storyAuthor = author || 'Elgon News Desk';

  if (db.isDbConnected()) {
    try {
      const result = await db.query(
        'UPDATE news SET title = $1, published_date = $2, image_url = $3, summary = $4, details = $5, author = $6 WHERE id = $7 RETURNING id, title, author, published_date AS date, image_url AS image, summary, details',
        [title, date, image, summary, details || summary, storyAuthor, id]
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
app.put('/api/programmes/:id', async (req, res) => {
  const { id } = req.params;
  const { title, host, time, summary, category, image, details } = req.body;
  if (!title || !time) {
    return res.status(400).json({ success: false, error: 'Title and time slot are required.' });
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
app.delete('/api/programmes/:id', async (req, res) => {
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
app.put('/api/team/:id', async (req, res) => {
  const { id } = req.params;
  const { name, role, bio, image } = req.body;
  if (!name || !role) {
    return res.status(400).json({ success: false, error: 'Name and role are required.' });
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
app.delete('/api/team/:id', async (req, res) => {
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
app.put('/api/cms/settings', (req, res) => {
  const { hero, live, branding, seo, pages, sectionOrder, staffName } = req.body;
  if (hero) cmsSettings.hero = { ...cmsSettings.hero, ...hero };
  if (live) cmsSettings.live = { ...cmsSettings.live, ...live };
  if (branding) cmsSettings.branding = { ...cmsSettings.branding, ...branding };
  if (seo) cmsSettings.seo = { ...cmsSettings.seo, ...seo };
  if (pages) cmsSettings.pages = pages;
  if (sectionOrder) cmsSettings.sectionOrder = sectionOrder;
  
  cmsSettings.lastUpdated = new Date().toISOString();

  // Record audit activity log
  cmsActivityLog.unshift({
    id: 'act-' + Date.now(),
    staffName: staffName || 'Staff Member',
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

app.post('/api/cms/announcements', (req, res) => {
  const { title, message, image, active, priority, staffName } = req.body;
  if (!title || !message) {
    return res.status(400).json({ success: false, error: 'Title and message are required.' });
  }
  const newAnn = {
    id: 'ann-' + Date.now(),
    title,
    message,
    image: image || 'news-expanded-broadcasting.jpg',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    active: active !== undefined ? active : true,
    priority: priority || 'normal'
  };
  cmsAnnouncements.unshift(newAnn);

  cmsActivityLog.unshift({
    id: 'act-' + Date.now(),
    staffName: staffName || 'Staff Member',
    action: 'Created Announcement',
    details: `Created banner: "${title}"`,
    timestamp: new Date().toISOString()
  });

  res.json({ success: true, message: 'Announcement created!', data: newAnn });
});

app.put('/api/cms/announcements/:id', (req, res) => {
  const { id } = req.params;
  const ann = cmsAnnouncements.find(a => a.id === id);
  if (ann) {
    Object.assign(ann, req.body);
    res.json({ success: true, message: 'Announcement updated!', data: ann });
  } else {
    res.status(404).json({ success: false, error: 'Announcement not found.' });
  }
});

app.delete('/api/cms/announcements/:id', (req, res) => {
  const { id } = req.params;
  const idx = cmsAnnouncements.findIndex(a => a.id === id);
  if (idx !== -1) cmsAnnouncements.splice(idx, 1);
  res.json({ success: true, message: 'Announcement removed.' });
});

// Media Library
app.get('/api/cms/media', (req, res) => {
  res.json(cmsMediaLibrary);
});

app.delete('/api/cms/media/:id', (req, res) => {
  const { id } = req.params;
  const idx = cmsMediaLibrary.findIndex(m => m.id === id);
  if (idx !== -1) cmsMediaLibrary.splice(idx, 1);
  res.json({ success: true, message: 'Media item deleted.' });
});

// Activity Log
app.get('/api/cms/activity-log', (req, res) => {
  res.json(cmsActivityLog);
});

// Testimonials / Listener Messages Approval Endpoint
app.put('/api/testimonials/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status, featured } = req.body; // 'approved', 'rejected', 'pending'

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

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

