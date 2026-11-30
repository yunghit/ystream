# YStream online launch guide

This is a browser-first path. You do not need to run YStream on your computer. GitHub hosts the source, Vercel or Netlify builds and publishes the web app, and GitHub Actions can create a downloadable Android APK.

## What you need

Create free accounts for [GitHub](https://github.com/) and either [Vercel](https://vercel.com/) or [Netlify](https://www.netlify.com/). You do not need API keys for the initial built-in catalog.

## Step 1: Create the GitHub repository

1. On GitHub, click **+ → New repository**.
2. Name it `ystream`, select **Private**, and click **Create repository**.
3. Do not create a README, `.gitignore`, or license there; this project already includes those files.

## Step 2: Upload YStream to GitHub

1. Open the new repository and click **Add file → Upload files**.
2. Upload the YStream project files, including `src`, `public`, `android`, `package.json`, and all documentation/configuration files.
3. Do **not** upload `.env.local`, passwords, private API keys, stream credentials, or Android signing keys.
4. Write `Initial YStream platform` as the commit message and click **Commit changes**.

For a large upload, GitHub Desktop’s **Add local repository → Publish repository** flow is easier; it does not require you to run the app locally.

## Step 3: Put the backend online first

Follow [BACKEND_DEPLOY.md](BACKEND_DEPLOY.md) to deploy the API on Render and create your administrator account. Keep its URL ready for the next step.

## Step 4: Publish the website with Vercel

1. Go to [Vercel](https://vercel.com/new) and sign in with GitHub.
2. Find the `ystream` repository and click **Import**.
3. Keep the repository root selected. Vercel detects the Vite setup automatically.
4. Under **Environment Variables**, leave values blank for the built-in catalog, or add only public configuration you need:

   ```dotenv
   VITE_BACKEND_URL=https://your-api.onrender.com
   VITE_TMDB_API_KEY=your_tmdb_key
   VITE_ANILIST_ENABLED=true
   VITE_JIKAN_ENABLED=true
   VITE_BACKEND_URL=https://your-api.example
   VITE_SOCKET_URL=https://your-realtime.example
   ```

5. Click **Deploy**. When the build completes, click **Visit**—that is your live YStream site.
6. Use **Settings → Domains** in Vercel to attach a custom domain.

The included `vercel.json` keeps direct links and browser refreshes working.

## Netlify alternative

1. Go to [Netlify](https://app.netlify.com/start) and sign in with GitHub.
2. Select the `ystream` repository.
3. The included `netlify.toml` already provides the build and redirect settings.
4. Add required public environment values, then click **Deploy site**.

## Step 5: Publish website updates

1. In GitHub, open a file and click the pencil icon to edit it.
2. Click **Commit changes** when done.
3. Vercel/Netlify automatically builds and publishes the update.
4. Open the host’s deployment page to confirm it succeeded, then check the live site.

## Step 6: Create an Android APK online

1. In GitHub, open the `ystream` repository and go to **Actions**.
2. Enable workflows if GitHub asks.
3. Select **Build Android APK**, click **Run workflow**, then run the `main` branch.
4. After it finishes, open the job and find **Artifacts**.
5. Download `ystream-debug-apk`, unzip it, and install the APK on your Android phone.

This produces a private testing APK. For a public store release, use a protected signing key and a release workflow. Never commit a keystore to GitHub.

## Step 7: Public-launch checklist

- Add server-verified login and admin roles.
- Use hosted storage for watchlists, progress, rooms, and user data.
- Publish only media, playlists, artwork, subtitles, and streams you own or license.
- Keep signing keys and private provider credentials on a backend.
- Add privacy policy, terms, support contact, monitoring, and backups.
- Test the live site on desktop and mobile browsers before sharing it.

## Troubleshooting

- **Deployment failed:** open the Vercel/Netlify build log, correct the listed issue in GitHub, and commit again.
- **Page refresh shows 404:** confirm `vercel.json` or `netlify.toml` was uploaded.
- **APK workflow fails:** review its GitHub Actions log and confirm the full `android` folder and workflow file are in the repository.
- **Provider error:** disable its configured environment value, redeploy, and check the provider’s official rate limit/status page.
