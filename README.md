# Quiet Desk (public)

The real Quiet Desk, ported faithfully from the Muse Space: same
`App.tsx`, `landscape.tsx`, `whiteboard.tsx`, `theme.css` and self-hosted
fonts. Only the data layer changed for the public web:

- Guest mode: profile, settings, conversations, flashcards, progress and
  streak persist in the student's browser (`localStorage`).
- Student accounts (Supabase, optional): email + password sign-up/in in
  Desk settings; the whole desk syncs to a per-student `user_data` row
  (RLS: own row only) and merges guest work on first login. Activates
  only when the two `VITE_SUPABASE_*` env vars below are set — without
  them the app stays guest-only and says accounts are being set up.
- Zion runs through `api/chat.js` (Vercel serverless). Text/reasoning
  uses DeepSeek (`deepseek-flash`) when `DEEPSEEK_API_KEY` is set;
  Gemini is the fallback and always handles photos. Keys never reach
  the browser. No DeepSeek key = Gemini-only, nothing breaks.

## Deploy on Vercel
1. Import this repo, framework preset **Vite** (or Other — `vercel.json`
   already sets build command + output).
2. Environment variables:
   - `GEMINI_API_KEY` — free from Google AI Studio (aistudio.google.com),
     no card. Note: Google's free tier may use prompts to improve its
     products; move to a paid tier before a paid plan / sensitive data.
   - `GEMINI_MODEL` — optional override.
   - `DEEPSEEK_API_KEY` — optional, from platform.deepseek.com (API
     keys; small prepaid top-up). Turns on DeepSeek text/reasoning.
   - `DEEPSEEK_MODEL` — optional, defaults to `deepseek-flash`.
3. Deploy. Every push to `main` redeploys automatically.

## Turn on student accounts (Supabase, free tier)
1. supabase.com → New project (free). Pick a strong database password
   and save it somewhere safe; region closest to your students.
2. In the project: **SQL Editor → New query**, paste all of
   `supabase/schema.sql`, **Run**. (Creates `user_data` + RLS policies.)
3. **Authentication → Providers → Email**: make sure Email is enabled.
   Optional but easier for students: turn **Confirm email** OFF so
   sign-up works instantly (leave ON if you prefer verified emails —
   the app tells them to check their inbox).
4. **Authentication → URL Configuration**: set Site URL to your live
   site (e.g. `https://quiet-desk-app.vercel.app`) and add it under
   Redirect URLs too.
5. **Project Settings → API**: copy **Project URL** and the **anon /
   public** key. Never copy `service_role` into the frontend/Vercel
   `VITE_` vars.
6. Vercel → project → **Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL` = the Project URL
   - `VITE_SUPABASE_ANON_KEY` = the anon/public key
   Apply to Production (and Preview if you want), then **redeploy**
   (Deployments → ⋯ → Redeploy) — Vite bakes `VITE_` vars in at build.
7. Open the site → profile icon → Desk settings → Student account:
   create an account, ask Zion something, then sign in on another
   device/browser and confirm the desk follows you.

## Local
`npm install && npm run build` (output in `dist/`).
For Zion locally, run `vercel dev` with `GEMINI_API_KEY` in `.env.local`.

## Legal / platform launch checklist (not legal advice)
- **Gemini age terms:** Google's Gemini API terms say the API must not be part of a site/app directed toward or likely to be accessed by under-18s, and unpaid-tier content may be used to improve Google products with possible human review. Quiet Desk is a student app, so resolve this before public/school launch: get written permission, use a provider/plan whose terms allow minors, or restrict the Gemini-backed service accordingly. A privacy policy does not cure a provider-terms conflict.
- **DeepSeek:** operated from China; its policy says personal data is processed/stored in China and de-identified inputs/outputs may improve services unless the applicable opt-out is used. Disclose this (the in-app Privacy Policy does) and decide whether that is acceptable for students/schools.
- **Children:** in-app policy is 13+ (under-13 only with parent/guardian approval + supervision). If marketing to or knowingly collecting data from under-13s, COPPA verifiable parental consent, parent review/deletion, retention, and security-program duties apply. Publish a working privacy contact before public/paid launch.
- **Vercel Hobby:** personal/non-commercial only; move to Pro (or another host) before charging, ads, or other commercial use.
- **Claims:** do not promise grade/test improvement without competent evidence. **School use:** a custom domain does not guarantee filter passage; ask school IT for categorization/allowlisting. **Paid plan:** add pricing/renewal/cancellation/refund, tax, and consumer terms before charging.
