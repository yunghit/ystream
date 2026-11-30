# Configuring stream sources

The API exposes source records for existing media titles. Configure only streams and subtitles you are authorized to distribute.

- `POST /api/media/:mediaId/servers` requires an administrator bearer token and replaces the title's full source list. Submit `{ "servers": [...] }`.
- `GET /api/media/:mediaId/sources` returns the configured list. If no list has been configured, it returns the title's existing sample URL, when present. An explicitly empty list returns no sources.

Each server needs a unique `id`, `serverName`, and HTTPS `url`. Optional fields are `mode` (`sub`, `dub`, or `original`), `quality`, `subtitles` (array of `{ "label", "language", "url" }`), and `skipTimes` (object of non-negative seconds). URLs must be accessible to viewers and the provider must permit the browser's origin through CORS.

An optional proxy is available at `GET /api/proxy?mediaId=...&sourceId=...`. Set `STREAM_PROXY_HOSTS` to a comma-separated list of exact HTTPS hostnames approved for streaming, including any permitted playlist, segment, and key hosts. The proxy requires a configured source, validates all resolved IPs as public, pins each connection to the checked IP, refuses redirects, limits response sizes and time, and rewrites allowed playlist references. `url` may select a referenced playlist or segment on an allowlisted host; it cannot select an arbitrary Internet host. Optional `referer` is set only by an administrator in the saved source, never accepted from the viewer. CDN providers must explicitly permit your use of their streams.

The admin **Sources** page manages sources, and the player supports MP4 and HLS (using native HLS or hls.js), source selection, and fallback. The proxy is disabled by default when `STREAM_PROXY_HOSTS` is empty. It returns relative URLs pointing to the API host, and the player resolves them against the API origin. It does not support providers requiring redirects or dynamic hostnames. Browser CORS must be enabled by the authorized source provider for direct streams and subtitles.

For durable source records, set `STREAM_STORAGE=firestore` and `FIREBASE_SERVICE_ACCOUNT_JSON` in Render's server-side environment. The latter must contain the complete JSON service-account credential for a server account authorized to access the YStream Firestore database. Never put this value in GitHub, frontend environment variables, or chat. The API must be restarted after configuration. If Firestore is selected and credentials are invalid or missing, the server does not silently fall back to temporary storage. Source records are stored in the `stream_sources` collection and are not automatically migrated from old local files.

Only stream-source records use Firestore in this implementation. The existing media catalog, administrator records, watchlists, progress, and rooms still use the original local JSON store (or browser storage) and require their own migration before production use. Firestore access and real-world HLS playback must be tested with the configured service and authorized media before launch.
