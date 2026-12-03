# 🎙️ Elgon Radio — Streaming Service

Professional radio streaming infrastructure for Elgon Radio 95.4 FM.

## Architecture

```
DJ PC (BUTT / Mixxx)
         │
         │ connects to port 8001
         ▼
┌─────────────────────────┐
│  Liquidsoap (Auto-DJ)   │  ← plays music when DJ offline
│  port 8001              │
└────────────┬────────────┘
             │ feeds audio to
             ▼
┌─────────────────────────┐
│  Icecast2               │  ← distributes to all listeners
│  port 8000              │
└────────────┬────────────┘
             │
    ┌────────┼────────┐
    ▼        ▼        ▼
  Phone   Laptop   Website
```

---

## Quick Start

### 1. Start the streaming service

```bash
cd streaming-service/
cp .env.example .env        # then set strong, unique passwords
./generate-config.sh        # writes icecast/icecast.xml (git-ignored — never commit it)
docker compose up -d
```

Icecast is now running at:
- **Stream:** `http://localhost:8000/elgon-radio`
- **Admin:** `http://localhost:8000/admin` (login: `admin` / see `.env`)
- **Status:** `http://localhost:8000/status-json.xsl`

---

## DJ Setup — BUTT (Recommended, Free)

**Download:** https://danielnoethen.de/butt/

### Connection settings in BUTT

| Setting | Value |
|---|---|
| **Type** | IceCast |
| **Server** | `localhost` (or your server IP) |
| **Port** | `8001` |
| **Mount** | `/live` |
| **Password** | `ElgonRadio@AutoDJ2025` |
| **Format** | MP3 |
| **Bitrate** | 128 kbps |
| **Sample Rate** | 44100 Hz |

> **Note:** Port `8001` connects via **Liquidsoap** which enables Auto-DJ fallback.
> Use port `8000` mount `/elgon-radio` for direct Icecast connection (simpler, no Auto-DJ).

### Stream metadata in BUTT
Set artist/title metadata in BUTT → Settings → Song Name. Format: `Artist - Song Title`

---

## Auto-DJ (Music while DJ is offline)

Drop `.mp3` files into `streaming-service/music/`. Liquidsoap will:
- Play them in random order when no DJ is connected
- Automatically switch to live broadcast when DJ connects
- Smoothly crossfade between tracks (3 second fade)

For jingles/station IDs: drop into `streaming-service/jingles/`

---

## Listener URLs

| Format | URL |
|---|---|
| **Main stream** | `http://localhost:8000/elgon-radio` |
| **Auto-DJ only** | `http://localhost:8000/autodj` |
| **Admin panel** | `http://localhost:8000/admin` |

---

## API Endpoints (via existing website backend on port 5000)

| Endpoint | Description |
|---|---|
| `GET /api/stream/status` | LIVE/OFFLINE status + listener count |
| `GET /api/stream/now-playing` | Current artist + song title |
| `GET /api/stream/config` | Broadcaster setup instructions |

### Example responses

```bash
# Check if stream is live
curl http://localhost:5000/api/stream/status

{
  "status": "LIVE",
  "isLive": true,
  "listeners": 12,
  "streamUrl": "http://localhost:8000/elgon-radio",
  "bitrate": 128
}

# Get now-playing
curl http://localhost:5000/api/stream/now-playing

{
  "isLive": true,
  "artist": "Burna Boy",
  "title": "Last Last",
  "listeners": 12
}
```

---

## Manage the service

```bash
# Start
docker compose up -d

# Stop
docker compose down

# View logs
docker compose logs -f

# View Icecast logs only
docker compose logs -f icecast

# Restart if you change config
docker compose restart icecast
```

---

## Production Deployment

For a public server (accessible outside your network):

1. Set `ICECAST_HOSTNAME` in `.env` to your domain or server IP
2. Open ports `8000` and `8001` in your firewall
3. Change all passwords in `.env` to strong, unique values
4. Set `STREAM_URL` in `backend/.env` to `http://YOUR_DOMAIN:8000/elgon-radio`
5. Consider putting Nginx in front with SSL for HTTPS streaming

---

## Files

```
streaming-service/
├── docker-compose.yml          # Runs Icecast + Liquidsoap
├── .env                        # Passwords (DO NOT commit to git)
├── .env.example                # Template for .env
├── icecast/
│   ├── Dockerfile
│   ├── icecast.xml.template    # Icecast config (env vars substituted at startup)
│   └── entrypoint.sh
├── liquidsoap/
│   ├── Dockerfile
│   ├── autodj.liq.template     # Auto-DJ script
│   └── entrypoint.sh
├── music/                      # Drop .mp3 files here for Auto-DJ
├── jingles/                    # Station IDs, jingles
└── logs/icecast/               # Log files
```
