# 🎵 Soundwave — Spotify Clone

A full-featured music streaming frontend built with **Next.js 14**, **Tailwind CSS**, and **HLS.js**.

## Features

- 🔍 **Search** any song using 5 different search engines
- 🎵 **Stream music** — supports both HLS (.m3u8) and direct MP3
- 🎛️ **Full player controls** — play/pause, seek, volume, skip
- 🎨 **Beautiful UI** — dark theme, smooth animations, album art
- ⚡ **No backend needed** — calls the free MusicAPI directly

## Search Engines

| Engine | Description |
|--------|-------------|
| `gaama` | Default, broad catalog |
| `seevn` | Alternative catalog |
| `hunjama` | Regional music |
| `mtmusic` | Pop/mainstream |
| `wunk` | Mixed catalog |

## Tech Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **HLS.js** — for adaptive streaming playback
- **Lucide React** — icons

## API Used

**Base URL:** `https://musicapi.x007.workers.dev`

| Endpoint | Description |
|----------|-------------|
| `GET /search?q={query}&searchEngine={engine}` | Search songs |
| `GET /fetch?id={songId}` | Get stream URL |
| `GET /lyrics?id={songId}` | Get lyrics |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run dev server
npm run dev

# 3. Open http://localhost:3000
```

## Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
├── app/
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Main page
│   └── globals.css      # Global styles
├── components/
│   ├── SearchBar.tsx    # Search input + engine selector
│   ├── SongCard.tsx     # Individual song card
│   ├── SongGrid.tsx     # Grid of song cards
│   ├── PlayerBar.tsx    # Bottom player bar
│   └── States.tsx       # Loading/empty/error states
├── hooks/
│   └── usePlayer.ts     # Audio player logic (HLS + MP3)
└── lib/
    ├── api.ts           # API functions
    └── types.ts         # TypeScript types
```

## How Playback Works

1. User searches → API returns `[{ id, title, img }]`
2. User clicks song → `GET /fetch?id=...` returns stream URL
3. If URL ends in `.m3u8` → use **HLS.js** for adaptive streaming
4. If URL is `.mp3` or other → use HTML `<audio>` directly

## Notes

- The API is a free public endpoint — no API key required
- Some songs may fail to load depending on availability
- Try different search engines if results are empty
