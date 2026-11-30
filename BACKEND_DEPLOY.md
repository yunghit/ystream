# Put the YStream backend online

The website needs the API for sign-in, administrator access, watchlists, playback authorization, progress, and Watch2Gether rooms.

## Deploy on Render

1. Open [Render](https://render.com/), sign in with GitHub, and choose **New → Blueprint**.
2. Select `yunghit/ystream`. Render detects `render.yaml` and creates `ystream-api`.
3. Set these values in Render:
   - `ADMIN_EMAIL`: your real administrator email.
   - `ADMIN_PASSWORD`: a long unique password; never use the example value.
   - `CLIENT_ORIGIN`: your final Vercel/Netlify URL, e.g. `https://ystream.vercel.app`.
   - `JWT_SECRET`: Render generates one; replace it with a securely managed random value where required.
4. Click **Apply** and wait for the deploy.
5. Open `https://YOUR-RENDER-SERVICE.onrender.com/health`. It should return `{ "ok": true, "media": 4 }`.

## Connect the website

1. In Vercel/Netlify set `VITE_BACKEND_URL` to the Render service URL, without a trailing slash.
2. Redeploy the website.
3. Click **Sign in** and use the `ADMIN_EMAIL` / `ADMIN_PASSWORD` you created. Only then will the Admin button appear.

## Important notes

- Free Render services can sleep; the first request may be slow.
- This starter persists data to a local JSON file. Move users, watchlists, progress, and rooms to PostgreSQL/Firebase before onboarding people on a service without a persistent disk.
- The four starter videos are legal Blender/open-movie samples. Add only content you are authorized to distribute.
- Update `CLIENT_ORIGIN` whenever your web domain changes; this protects the API from cross-origin use.
