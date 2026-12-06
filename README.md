# Portfolio – React + TypeScript + Tailwind + Netlify Functions + MongoDB + Cloudinary

```
React (Vite) ──► /api/* Netlify Functions ──► MongoDB Atlas
      └──────── signed upload ───────────────► Cloudinary
```

## Setup (about 15 minutes)

1. `npm install` and `npm i -g netlify-cli`
2. **MongoDB Atlas**: create a free cluster, a DB user, and allow network access `0.0.0.0/0`
   (Netlify functions have no fixed IP, so use a long random password).
3. **Cloudinary**: create a free account, copy cloud name, API key and secret.
4. `cp .env.example .env` and fill it in. Make your admin hash with `npm run hash -- "your-password"`.
5. `npm run dev` → http://localhost:8888 (site) and http://localhost:8888/admin

## Deploy

Push to GitHub → Netlify "Import project". Add every variable from `.env` under
Site settings → Environment variables. Never prefix secrets with `VITE_`.

## Layout

| Path | What |
|---|---|
| `src/pages/Home.tsx` | Public site (falls back to `src/lib/fallback.ts` if the DB is empty) |
| `src/pages/Admin.tsx` | Login + Skills manager (add/delete/reorder) + Gallery uploader |
| `src/lib/api.ts` | Typed client for every endpoint |
| `netlify/functions/content.ts` | Public GET, CDN-cached 60s |
| `netlify/functions/admin.ts` | Generic admin CRUD + reorder for all collections |
| `netlify/functions/login.ts` | bcrypt check → httpOnly JWT cookie |
| `netlify/functions/sign-upload.ts` | Cloudinary upload signature |
| `netlify/functions/review.ts` | Public review submit (hidden until approved) |

## Next steps
- Admin managers for projects, achievements, reviews (approve toggle) and site settings: copy `SkillsManager`.
- Review submit form on the homepage (`api.sendReview`).
- Weekly backup: export collections to JSON.
