# Quiet Desk (public)

The real Quiet Desk, ported faithfully from the Muse Space: same
`App.tsx`, `landscape.tsx`, `whiteboard.tsx`, `theme.css` and self-hosted
fonts. Only the data layer changed for the public web:

- Guest v1: profile, settings, conversations, flashcards, progress and
  streak persist in the student's browser (`localStorage`). No accounts yet
  (Supabase accounts come next).
- Zion runs through `api/chat.js` (Vercel serverless) calling Google Gemini.
  The key never reaches the browser.

## Deploy on Vercel
1. Import this repo, framework preset **Vite** (or Other — `vercel.json`
   already sets build command + output).
2. Environment variables:
   - `GEMINI_API_KEY` — free from Google AI Studio (aistudio.google.com),
     no card. Note: Google's free tier may use prompts to improve its
     products; move to a paid tier before a paid plan / sensitive data.
   - `GEMINI_MODEL` — optional, defaults to `gemini-2.5-flash`.
3. Deploy. Every push to `main` redeploys automatically.

## Local
`npm install && npm run build` (output in `dist/`).
For Zion locally, run `vercel dev` with `GEMINI_API_KEY` in `.env.local`.
