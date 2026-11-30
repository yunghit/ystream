# YStream

YStream is a responsive TypeScript streaming-platform demonstration. It ships with a rich, safe local catalog, discovery, player controls, simulated source fallback, subtitles/audio controls, anime episode progression, a local M3U parser, EPG display, watchlist, continue watching, and a simulated Watch2Gether room.

## Run it

```bash
npm install
npm run dev
```

Build for production with `npm run build`.

For a first-time, end-to-end launch path—GitHub, Vercel/Netlify, and Android APK creation—follow [LAUNCH_GUIDE.md](LAUNCH_GUIDE.md).

## Providers and demo mode

Copy `.env.example` to `.env.local`. The app operates fully without any variables. `VITE_TMDB_API_KEY` is reserved for a future TMDB adapter; `VITE_ANILIST_ENABLED` and `VITE_JIKAN_ENABLED` gate future metadata adapters. `VITE_BACKEND_URL` and `VITE_SOCKET_URL` are reserved for persistence and Socket.io implementations. The application never requires a provider key for its demo experience.

The included player only uses the public-domain [Big Buck Bunny](https://peach.blender.org/) sample trailer. It does not discover, scrape, proxy, or embed copyrighted streams. Production deployments must obtain appropriate provider agreements, rights, and user consent for URLs and data. See [SETUP.md](SETUP.md) for production configuration, official metadata adapters, and the playback-rights model.

## Architecture

- `src/data.ts`: typed seeded catalog and M3U parser
- `src/services.ts`: official metadata adapters and authorized-stream validation
- `src/App.tsx`: application state, routing, pages, and interactive media simulation
- `src/styles.css`: responsive UI system

Persistence is intentionally browser-local in the demo. Provider and backend integrations should be implemented server-side to protect credentials, comply with provider terms, rate-limit requests, and enforce stream rights.
