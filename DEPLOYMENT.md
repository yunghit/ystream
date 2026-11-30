# Deploy YStream

## Web hosting

Before publishing, configure production API URLs in your host's environment-variable dashboard. Do not place stream credentials or provider secrets in `VITE_*` values; they are public to browser users.

### Vercel

1. Push this folder to a private Git repository.
2. Import the repository in Vercel.
3. Select Vite (or keep the detected settings), then add the values from `.env.example` as needed.
4. Deploy. `vercel.json` supplies the single-page app fallback.

### Netlify

1. Import the repository in Netlify.
2. The included `netlify.toml` supplies the build command, publish directory, and app fallback.
3. Add production environment values, then deploy.

## Android APK

Install Android Studio and its Android SDK first. Then run:

```bash
npm install
npm run build
npx cap add android
npm run mobile:sync
npm run mobile:open
```

In Android Studio, use **Build → Build APK(s)**. Release APKs must be signed with your own keystore. Run `npm run mobile:sync` after every web build before producing another APK.

## Admin access

The client-side admin view is a visual prototype. In production, protect the `/admin` route through your backend and require server-verified roles. Never rely on client-side checks for editorial, billing, or access-control permissions.
