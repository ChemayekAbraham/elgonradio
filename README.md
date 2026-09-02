# 📻 Elgon Radio Kapchorwa

> **"We Inform To Inspire"** — The Leading Voice of the Elgon Region  
> Broadcasting on **95.4 FM**

A modern full-stack web application built with **React (Vite)** on the frontend and **Node.js (Express) + PostgreSQL Database** on the backend, delivering live streaming radio, DJ mixes, interactive programme schedules, presenter bios, local news bulletins, listener feedback, and contact management.

---

## 🗄️ PostgreSQL Database & Port Configuration

The backend is fully configured to connect to PostgreSQL with assigned ports:

- **Backend Express API Port**: `5000` (`http://localhost:5000`)
- **PostgreSQL Database Port**: `5432` (`localhost:5432`)
- **Database Name**: `elgon_radio`
- **Default Connection String**: `postgresql://postgres:postgres@localhost:5432/elgon_radio`

### Database Credentials (`backend/.env`)

```env
PORT=5000
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=postgres
PGDATABASE=elgon_radio
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/elgon_radio
```

### Initializing Tables & Seeding Data
Run the automated schema creation (`schema.sql`) and seed script (`seed.sql`):
```bash
cd backend
npm run db:init
```

---

## 🌐 Subdomains & Network Architecture

| Subdomain | Production URL | Local Dev URL | Purpose |
| :--- | :--- | :--- | :--- |
| **Main Website** | `https://elgonradio.ug` | `http://localhost:3000` | Public website, live player, news, team bios, schedule |
| **Live Audio Stream** | `http://stream.elgonradio.ug:8000/stream` | `http://localhost:8000/elgon-radio` | Icecast / Liquidsoap audio streaming broadcast server |
| **Staff Portal** | `https://staff.elgonradio.ug` | `http://staff.localhost:3000` or `?staff` | Presenter & station staff login & internal portal |
| **Studio Admin Portal** | `https://admin.elgonradio.ug` | `http://admin.localhost:3000` or `?admin` | Management dashboard for schedule, team, and news updates |
| **REST API Server** | `https://api.elgonradio.ug` | `http://localhost:5000` | Node.js + Express backend REST API server |

---


## 🚀 Features

- **🔴 Live Stream Player**:
  - Real-time online audio player connecting to `http://stream.elgonradio.ug:8000/stream`.
  - ON-AIR glowing badge indicator.
  - Custom CSS keyframe animated equalizer visualizer bars.
- **🎧 DJ Mixes & Downloads**:
  - Curated mix catalogs for **DJ Erico**, **DJ Victor**, and **DJ Isaac Xtra**.
  - One-click download actions for offline listening.
- **📅 Interactive Programmes Schedule**:
  - Daily shows (*Morning Glory*, *Elgon Breakfast Show*, *Super Mood*, *Lunch Hour Preaching*, *The Elgon Zone Mux*, *The Konnect*, *The Night Breez*).
  - News times (English & Kupsabiny bulletins).
  - Special cultural broadcasts (*Kalenjin Show by Biyonjo Michael*).
- **🎙️ Team & Presenters Roster**:
  - Profiles and biographies for all station staff members, presenters, news anchors, and station management.
- **📰 News & Updates Hub**:
  - Station frequency expansions, sports highlights, regional skilling initiatives, and community news bulletins.
  - Floating promotional contest banner (*"Win Big with Elgon Radio"*).
- **💬 Listener Feedback & Testimonials**:
  - Interactive feedback submission form posting directly to PostgreSQL (`testimonials` table).
  - Auto-rotating listener testimonial carousel.
- **✉️ Global Contact Modal**:
  - Accessible floating envelope icon button available on all pages.
  - Contact popup modal posting to PostgreSQL (`contact_messages` table).
- **🤝 Partners Ticker**:
  - Smooth continuous scrolling sponsor logo ticker.

---

## 📁 Project Structure

```
elgonradio/
├── backend/                  # Node.js + Express REST API Server
│   ├── db/                   # PostgreSQL Database Layer
│   │   ├── index.js          # pg.Pool connection wrapper
│   │   ├── init.js           # Automated table initialization runner
│   │   ├── schema.sql        # Table DDL definitions
│   │   └── seed.sql          # Seed data script
│   ├── data/                 # Fallback JSON data models
│   ├── .env                  # Environment configuration (Port 5000, Postgres Port 5432)
│   ├── package.json          # Express, pg, CORS, Dotenv dependencies
│   └── server.js             # API server entry point
│
├── frontend/                 # Vite + React Single Page Application (SPA)
│   ├── public/               # Static image assets, logos, and media banners
│   ├── src/
│   │   ├── components/       # Reusable React Components
│   │   ├── App.jsx           # Main Application container & API fetch state
│   │   ├── index.css         # Design system & CSS keyframe animations
│   │   └── main.jsx          # React DOM root entry point
│   ├── index.html            # HTML document template
│   ├── vite.config.js        # Vite build config & backend API proxy
│   └── package.json          # React 18, Vite dependencies
```

---

## 🛠️ Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [PostgreSQL](https://www.postgresql.org/) (Running on port 5432)

---

### 1. Installation

Install dependencies for both `backend` and `frontend`:

```bash
# Install Backend Dependencies (Includes pg PostgreSQL client)
cd backend
npm install

# Install Frontend Dependencies
cd ../frontend
npm install
```

---

### 2. Running locally

#### Step A: Run Database Setup & Seeding
```bash
cd backend
npm run db:init
```

#### Step B: Start Backend API Server (Port 5000)
```bash
cd backend
npm start
```
> Server runs on `http://localhost:5000`

#### Step C: Start Frontend Development Server (Port 3000)
In a separate terminal window:
```bash
cd frontend
npm run dev
```
> Frontend app will be available at `http://localhost:3000`

---

## 📡 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/station-info` | Station metadata, frequencies, contact info, PostgreSQL status |
| `GET` | `/api/programmes` | Daily shows, news times, and special shows |
| `GET` | `/api/team` | List of presenters & station team members |
| `GET` | `/api/news` | News articles & station updates |
| `GET` | `/api/mixes` | DJ Mixes & download links |
| `GET` | `/api/testimonials` | Listener quotes & submitted testimonials |
| `POST` | `/api/feedback` | Insert listener feedback into PostgreSQL `testimonials` table |
| `POST` | `/api/contact` | Insert contact message into PostgreSQL `contact_messages` table |

---

## ✍️ Credits

- **Station**: Elgon Radio Kapchorwa (Uganda)
- **Design & Development**: **DJ SHIRLEY BEATS**
