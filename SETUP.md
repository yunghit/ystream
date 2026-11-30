# YStream production setup

YStream separates **metadata** from **playback rights**. Metadata can use official public APIs. Playback must come from a service you own, a licensed distribution partner, or a URL supplied by a user who is authorized to use it.

## 1. Install and start

```bash
npm install
npm run dev
```

Use `npm.cmd run dev` on Windows if PowerShell blocks the `npm` script shim. Build with `npm.cmd run build`.

## 2. Configure metadata

Copy `.env.example` to `.env.local`:

```dotenv
VITE_TMDB_API_KEY=your_tmdb_v3_api_key
VITE_ANILIST_ENABLED=true
VITE_JIKAN_ENABLED=true
VITE_BACKEND_URL=https://api.example.com
VITE_SOCKET_URL=https://realtime.example.com
```

- **TMDB**: Obtain a key directly from [TMDB](https://www.themoviedb.org/settings/api). It provides discovery and artwork metadata, not stream rights.
- **AniList**: Use the GraphQL endpoint for anime metadata and schedules, following [AniList API terms](https://anilist.gitbook.io/anilist-apiv2-docs/).
- **Jikan**: Respect [Jikan documentation and rate limits](https://docs.api.jikan.moe/), cache responses, and present source attribution where required.

The typed adapters are in `src/services.ts`. Put secrets behind your own server—not in `VITE_*` values, which are browser-visible.

## 3. Playback and Live TV

Do not use unlicensed scraper, resolver, or mirror servers. YStream does not connect to unofficial sources associated with HiAnime, YouCine, StreamGoblin, or similar sites, and does not bypass their access controls.

For production playback, expose `GET /playback/:mediaId` from your server. Confirm viewer entitlement, then return a short-lived signed HLS/DASH URL from a licensed host. For Live TV, accept an operator-managed M3U playlist or user-imported playlist only after validating entries are authorized for redistribution.

Use your own uploaded/public-domain media, a licensed FAST/OTT provider, or a commercial video host with signed URLs. The included player only uses Big Buck Bunny, a public Blender Foundation sample.

## 4. Persistence and Watch2Gether

Implement these endpoints behind `VITE_BACKEND_URL`:

- `GET/PUT /me/watchlist`
- `GET/PUT /me/progress/:mediaId`
- `POST /rooms` and `GET /rooms/:roomId`

For `VITE_SOCKET_URL`, use Socket.io or a WebSocket gateway with authenticated membership. Broadcast `{ mediaId, position, paused, sentAt }`, store user state in PostgreSQL/Firebase, and cache provider calls in Redis.

## 5. Security checklist

- Keep provider secrets and stream-signing keys on the server.
- Validate and allowlist playback origins; do not proxy arbitrary URLs.
- Apply rate limits and caching to TMDB, AniList, and Jikan.
- Enforce authentication and per-room authorization for Watch2Gether.
- Consult rights holders and local counsel before distributing media, playlists, artwork, or subtitles.
