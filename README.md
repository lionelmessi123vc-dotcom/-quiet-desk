# Quiet Desk (public version)

A calm AI study companion. Zion teaches step by step on an always-white
whiteboard in Work Mode, and talks warmly in Chat Mode.

Plain HTML/CSS/JS, no build step. One Vercel serverless function
(`api/chat.js`) talks to Google Gemini Flash. The API key stays on the
server and is never exposed to the browser.

## Files

- `index.html` — the whole app (scene, loader, chat, whiteboard,
  flashcards, progress, profile; flashcards/progress/profile save in
  the student's own browser via localStorage)
- `api/chat.js` — serverless function: `POST /api/chat`
  `{ mode, message, history, profile, image? }` → `{ reply }`
- `vercel.json` — routing / function config

## Get a free Gemini key

1. Go to Google AI Studio (aistudio.google.com) and sign in.
2. Create an API key (free tier, no card).
3. Copy the key. Never paste it into the code or commit it to GitHub.

Note: on Gemini's free tier Google may use prompts to improve its
products, so students should not paste private information. Upgrade to
a paid tier before charging students / handling sensitive data.

## Deploy on Vercel

1. Push this folder to a GitHub repo (e.g. `quiet-desk`).
2. In Vercel: **Add New → Project**, import that repo.
   Framework preset: **Other**. No build command, no output directory.
3. In **Settings → Environment Variables** add:
   - `GEMINI_API_KEY` = your key (required)
   - `GEMINI_MODEL` = optional, defaults to `gemini-2.5-flash`.
     Set this if Google renames/retires the default model.
4. **Deploy.** Open the `*.vercel.app` URL and ask Zion something.
5. Custom domain later: Vercel → Project → Settings → Domains, add the
   domain and follow the DNS instructions. Only buy a domain after
   approving the exact price.

Changing an environment variable requires a redeploy
(Deployments → ⋯ → Redeploy) to take effect.

## Local test

```bash
node --check api/chat.js          # syntax check
python3 -m http.server 8000       # static preview at localhost:8000
```

The static preview shows the design, but `/api/chat` only runs on
Vercel (or with `vercel dev` if the Vercel CLI is installed and
`GEMINI_API_KEY` is set in a local `.env.local`, which is gitignored).

## What's next (not in this version)

- Student accounts + synced data: Supabase Auth + database
  (replace localStorage flashcards/progress/profile).
- Paid plan: Stripe checkout + plan limits enforced in `api/chat.js`.
- Stronger model: swap `GEMINI_MODEL`, or add a second provider in
  `api/chat.js` behind the same `/api/chat` contract.
- School context (grades/attendance): only with a legitimate school
  integration and consent — never ask students for school passwords.
