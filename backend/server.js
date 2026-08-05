const express = require('express');
const cors = require('cors');
const path = require('path');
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

// In-memory fallback arrays for submissions when DB is offline
const inMemoryFeedback = [];
const inMemoryContact = [];
const inMemorySubmissions = [];
const inMemorySubscribers = [];

// Static asset serving for images
app.use('/assets', express.static(path.join(__dirname, '../')));

// API Routes
app.get('/api/station-info', (req, res) => {
  res.json({
    stationName: "Elgon Radio Kapchorwa",
    tagline: "We Inform To Inspire",
    frequencies: ["95.4 FM", "101.5 FM", "102.3 FM", "98.7 FM"],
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
      const result = await db.query('SELECT id, title, published_date AS date, image_url AS image, summary, details FROM news');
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

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

