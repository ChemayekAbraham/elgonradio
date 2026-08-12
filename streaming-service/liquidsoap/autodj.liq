#!/usr/bin/liquidsoap
# ─────────────────────────────────────────────────────────────
#  Elgon Radio Auto-DJ (Liquidsoap 2.x)
#  Mounted at: /etc/liquidsoap/autodj.liq
# ─────────────────────────────────────────────────────────────

# Read passwords from environment variables
let icecast_pass     = environment.get("ICECAST_SOURCE_PASSWORD")
let icecast_host     = environment.get("ICECAST_HOST")
let icecast_port_str = environment.get("ICECAST_PORT")
let harbor_pass      = environment.get("LIQUIDSOAP_PASSWORD")
let icecast_port     = int_of_string(default=8000, icecast_port_str)

# Settings
settings.log.file.set(false)
settings.log.stdout.set(true)
settings.log.level.set(3)

# ── Music Playlist (Auto-DJ) ──────────────────────────────────
# Drop .mp3 files into streaming-service/music/
music = playlist(
  "/music",
  mode="randomize",
  reload=60
)

# ── Silence fallback (empty music folder) ─────────────────────
silence = blank()

# ── Combined Auto-DJ source ───────────────────────────────────
autodj = fallback(track_sensitive=true, [music, silence])
autodj = crossfade(duration=3.0, autodj)

# ── Live input via Harbor ─────────────────────────────────────
# DJs connect here: server=<ip>  port=8001  mount=/live  password=<harbor_pass>
live = input.harbor("/live", port=8001, password=harbor_pass, icy=true)

# ── Main radio output ─────────────────────────────────────────
# Live takes priority; Auto-DJ fallback when DJ disconnects
radio = fallback(track_sensitive=false, [live, autodj])

# ── Feed main stream to Icecast /elgon-radio ─────────────────
output.icecast(
  %mp3(bitrate=128, samplerate=44100, stereo=true),
  host=icecast_host,
  port=icecast_port,
  password=icecast_pass,
  mount="/elgon-radio",
  name="Elgon Radio 95.4 FM",
  description="We Inform To Inspire — Kapchorwa, Uganda",
  url="http://elgonradio.ug",
  genre="Various / Talk / Music",
  public=true,
  radio
)

# ── Feed Auto-DJ to Icecast /autodj (Icecast fallback mount) ─
output.icecast(
  %mp3(bitrate=128, samplerate=44100, stereo=true),
  host=icecast_host,
  port=icecast_port,
  password=icecast_pass,
  mount="/autodj",
  name="Elgon Radio Auto-DJ",
  description="Keeping you entertained",
  public=false,
  autodj
)
