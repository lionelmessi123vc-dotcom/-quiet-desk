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
- Zion runs through `api/chat.js` (Vercel serverless). Routing:
  OpenAI when `OPENAI_API_KEY` is set (Free = light model, Pro =
  smarter model, photos via vision), else DeepSeek text when
  `DEEPSEEK_API_KEY` is set, else Gemini. Any provider failure
  falls through to the next. Keys never reach the browser.
- **Quiet Desk Pro** (`src/pro.tsx`): Free vs Pro, Exam Mode,
  day-by-day Study Plan, weak-spot memory, free browser voice call,
  unlimited photos (Free = 10/day). **No Stripe yet** — the paywall
  is a placeholder with a waitlist + free Pro preview (planned
  $4.99/month). Set `VITE_PRO_PREVIEW=false` to disable the preview
  before a real paid launch. Before charging: verify Pro
  entitlement server-side (Stripe webhook → Supabase) instead of
  trusting the client plan flag, and move off Vercel Hobby.
- **Owner tracker** (`/owner.html`, separate page): privacy-safe
  aggregates only — visitors, questions, broad subjects, features,
  Pro clicks. No names, emails, IPs, or question text. Protected by
  `OWNER_ANALYTICS_TOKEN`; share links require the viewer to request
  access with a 6-digit code and the owner to approve before any
  numbers show, and the owner can revoke links/viewers anytime.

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
   - `OPENAI_API_KEY` — optional but recommended (platform.openai.com,
     prepaid; start ~$5-10 and set a usage limit). Turns on OpenAI
     as Zion's brain, photos included. Never paste the key in chat.
   - `OPENAI_MODEL` / `OPENAI_PRO_MODEL` — optional overrides
     (defaults `gpt-6-luna` for Free, `gpt-6.1-terra` for Pro).
     If a model name is wrong/unavailable, routing falls back to
     DeepSeek/Gemini automatically.
   - Owner tracker (server-only, NEVER `VITE_`):
     `SUPABASE_URL` (same Project URL), `SUPABASE_SERVICE_ROLE_KEY`
     (Supabase → Project Settings → API → service_role; secret!),
     `OWNER_ANALYTICS_TOKEN` (invent a long owner code),
     `ANALYTICS_SALT` (any long random string). Then run the
     analytics tables in `supabase/schema.sql` (SQL Editor → Run)
     and redeploy. Open `/owner.html` and enter the owner code.
     Without these, events are dropped silently and the desk works
     normally.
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
