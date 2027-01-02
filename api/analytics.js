// Quiet Desk owner analytics — privacy-safe AGGREGATES only.
//
// What is stored (Supabase `analytics_events`): day, event name from
// a fixed allowlist, broad subject category, feature name, free/pro,
// work/chat, and a SALTED HASH of a random visitor id + date (so
// "visitors today" can be counted). Raw visitor id, IP address,
// name, email, and question text are NEVER stored.
//
// Dashboard data requires the owner token (OWNER_ANALYTICS_TOKEN)
// OR an approved share viewer token. Share flow:
//   owner creates a share link -> viewer opens it and requests
//   access (gets a 6-digit code) -> owner approves/denies the code
//   in the dashboard -> approved viewer gets a read-only token ->
//   owner can revoke the share or any viewer at any time.
//
// Storage: Supabase REST with the SERVICE ROLE key, server-side
// only (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in Vercel env —
// never VITE_ vars, never in the browser). Without those env vars
// events are dropped silently (202) and the dashboard explains
// setup instead of breaking the desk.

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const EVENTS = new Set(["pageview", "question", "photo_question", "feature", "pro_click", "pro_waitlist", "pro_preview_on"]);
const SUBJECTS = new Set(["Math", "English", "Biology", "Chemistry", "Physics", "History", "Languages", "Geography", "Computer Science", "Business & Econ", "Art & Music", "Health", "General", "Other"]);
const FEATURES = new Set(["exam_mode", "study_plan", "weak_spots", "voice_call", "pro_hub", "flashcards", "progress", "essay_help", "focus_music", "tutorial", "work_mode", "chat_mode", "photo", "quiz", "listen", "account"]);

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const OWNER_TOKEN = process.env.OWNER_ANALYTICS_TOKEN || "";
const SALT = process.env.ANALYTICS_SALT || OWNER_TOKEN || "quiet-desk-analytics";
const configured = () => Boolean(SUPABASE_URL && SERVICE_KEY);

const sha = (text) => createHash("sha256").update(`${SALT}:${text}`).digest("hex");
const newToken = () => randomBytes(32).toString("base64url");
const today = () => new Date().toISOString().slice(0, 10);

function safeEqual(a, b) {
  const ba = Buffer.from(String(a || "")), bb = Buffer.from(String(b || ""));
  return ba.length === bb.length && ba.length > 0 && timingSafeEqual(ba, bb);
}
function isOwner(req) {
  const header = String(req.headers?.authorization || "");
  const token = header.replace(/^Bearer\s+/i, "");
  return Boolean(OWNER_TOKEN) && safeEqual(token, OWNER_TOKEN);
}
function sameOrigin(req) {
  const origin = req.headers?.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers?.host; } catch { return false; }
}
const buckets = new Map();
function rateLimited(req, limit = 120) {
  const ip = String(req.headers?.["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  const bucket = (buckets.get(ip) ?? []).filter((t) => now - t < 60000);
  bucket.push(now);
  buckets.set(ip, bucket);
  if (buckets.size > 5000) buckets.clear();
  return bucket.length > limit;
}

async function sb(path, { method = "GET", body, prefer } = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: SERVICE_KEY,
      authorization: `Bearer ${SERVICE_KEY}`,
      "content-type": "application/json",
      ...(prefer ? { prefer } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) {
    const err = new Error(`supabase ${res.status}: ${text.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

/* ---------------- aggregate dashboard data ---------------- */
async function aggregate(days = 30) {
  const since = new Date(Date.now() - (days - 1) * 86400000).toISOString().slice(0, 10);
  const rows = await sb(
    `analytics_events?select=day,event,subject,feature,plan,mode,visitor_hash&day=gte.${since}&order=day.asc&limit=50000`,
  );
  const byDay = new Map();
  const visitors = new Set(), visitorsToday = new Set();
  const subjects = {}, features = {}, plans = { free: 0, pro: 0 };
  let pageviews = 0, questions = 0, photoQuestions = 0, proClicks = 0, waitlist = 0, previews = 0;
  for (const r of rows ?? []) {
    const d = byDay.get(r.day) ?? { day: r.day, visitors: new Set(), questions: 0, pageviews: 0, proClicks: 0 };
    if (r.visitor_hash) {
      d.visitors.add(r.visitor_hash);
      visitors.add(`${r.day}:${r.visitor_hash}`);
      if (r.day === today()) visitorsToday.add(r.visitor_hash);
    }
    if (r.event === "pageview") { pageviews++; d.pageviews++; }
    if (r.event === "question" || r.event === "photo_question") { questions++; d.questions++; }
    if (r.event === "photo_question") photoQuestions++;
    if (r.event === "pro_click") { proClicks++; d.proClicks++; }
    if (r.event === "pro_waitlist") waitlist++;
    if (r.event === "pro_preview_on") previews++;
    if (r.subject && (r.event === "question" || r.event === "photo_question")) {
      subjects[r.subject] = (subjects[r.subject] || 0) + 1;
    }
    if (r.feature) features[r.feature] = (features[r.feature] || 0) + 1;
    if (r.plan === "pro" || r.plan === "free") plans[r.plan]++;
    byDay.set(r.day, d);
  }
  // Fill empty days so charts read honestly (zeros, not gaps).
  const series = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const d = byDay.get(day);
    series.push({
      day,
      visitors: d ? d.visitors.size : 0,
      questions: d?.questions ?? 0,
      pageviews: d?.pageviews ?? 0,
      proClicks: d?.proClicks ?? 0,
    });
  }
  const top = (obj) => Object.entries(obj).map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count).slice(0, 12);
  return {
    days, since,
    totals: {
      visitors: visitors.size, // visitor-days (privacy-safe unique per day)
      visitorsToday: visitorsToday.size,
      pageviews, questions, photoQuestions, proClicks, waitlist, previews,
    },
    series, subjects: top(subjects), features: top(features), plans,
  };
}

/* ---------------- share links + approval ---------------- */
async function findShare(shareParam) {
  const [id, secret] = String(shareParam || "").split(".");
  if (!id || !secret || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await sb(`analytics_shares?id=eq.${id}&select=*&limit=1`);
  const share = rows?.[0];
  if (!share || share.revoked_at) return null;
  if (share.expires_at && Date.parse(share.expires_at) < Date.now()) return null;
  if (!safeEqual(sha(secret), share.token_hash)) return null;
  return share;
}
async function viewerShare(req) {
  const header = String(req.headers?.authorization || "");
  const token = header.replace(/^Bearer\s+/i, "");
  if (!token.startsWith("viewer.")) return null;
  const rows = await sb(
    `analytics_share_requests?viewer_token_hash=eq.${sha(token)}&status=eq.approved&select=id,share_id,viewer_name,expires_at&limit=1`,
  );
  const request = rows?.[0];
  if (!request) return null;
  if (request.expires_at && Date.parse(request.expires_at) < Date.now()) return null;
  const shares = await sb(`analytics_shares?id=eq.${request.share_id}&select=id,label,revoked_at,expires_at&limit=1`);
  const share = shares?.[0];
  if (!share || share.revoked_at) return null;
  if (share.expires_at && Date.parse(share.expires_at) < Date.now()) return null;
  return { request, share };
}

export default async function handler(req, res) {
  res.setHeader("cache-control", "no-store");
  if (!sameOrigin(req)) return res.status(403).json({ error: "Forbidden" });
  const body = typeof req.body === "string"
    ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })()
    : (req.body ?? {});
  const action = String(body.action || req.query?.action || "");

  try {
    /* ---- track an aggregate event (public, allowlisted) ---- */
    if (req.method === "POST" && !action) {
      if (rateLimited(req)) return res.status(429).json({ error: "Slow down" });
      const event = String(body.event || "");
      if (!EVENTS.has(event)) return res.status(400).json({ error: "Unknown event" });
      if (!configured()) return res.status(202).json({ stored: false, reason: "analytics-not-configured" });
      const visitor = String(body.visitor || "").slice(0, 64);
      await sb("analytics_events", {
        method: "POST",
        body: {
          day: today(),
          event,
          subject: SUBJECTS.has(body.subject) ? body.subject : null,
          feature: FEATURES.has(body.feature) ? body.feature : null,
          plan: body.plan === "pro" ? "pro" : "free",
          mode: body.mode === "chat" ? "chat" : body.mode === "work" ? "work" : null,
          visitor_hash: visitor ? sha(`${today()}:${visitor}`).slice(0, 32) : null,
        },
        prefer: "return=minimal",
      });
      return res.status(202).json({ stored: true });
    }

    /* ---- viewer requests access from a share link ---- */
    if (req.method === "POST" && action === "share-request") {
      if (rateLimited(req, 20)) return res.status(429).json({ error: "Too many requests. Wait a minute." });
      if (!configured()) return res.status(503).json({ error: "Tracker storage is not set up yet." });
      const share = await findShare(body.share);
      if (!share) return res.status(404).json({ error: "This share link is not valid, expired, or was revoked." });
      const name = String(body.name || "").trim().slice(0, 40) || "Viewer";
      const code = String(Math.floor(100000 + Math.random() * 900000));
      const rows = await sb("analytics_share_requests", {
        method: "POST",
        body: {
          share_id: share.id, viewer_name: name,
          code_hash: sha(`code:${share.id}:${code}`), status: "pending",
        },
        prefer: "return=representation",
      });
      const request = rows?.[0];
      return res.status(201).json({
        requestId: request.id, code, label: share.label,
        message: "Show this code to the owner. When they approve it, this page opens the tracker.",
      });
    }

    /* ---- viewer polls approval with request id + code ---- */
    if (req.method === "POST" && action === "share-status") {
      if (rateLimited(req, 60)) return res.status(429).json({ error: "Slow down" });
      if (!configured()) return res.status(503).json({ error: "Tracker storage is not set up yet." });
      const id = String(body.requestId || "");
      if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "Bad request" });
      const rows = await sb(`analytics_share_requests?id=eq.${id}&select=*&limit=1`);
      const request = rows?.[0];
      if (!request) return res.status(404).json({ error: "Request not found" });
      if (!safeEqual(sha(`code:${request.share_id}:${String(body.code || "")}`), request.code_hash)) {
        return res.status(403).json({ error: "Wrong code" });
      }
      if (request.status !== "approved") {
        return res.status(200).json({ status: request.status });
      }
      // Approved: mint (or rotate) the read-only viewer token once
      // per poll with the correct code; only its hash is stored.
      const token = `viewer.${newToken()}`;
      const expires = new Date(Date.now() + 7 * 86400000).toISOString();
      await sb(`analytics_share_requests?id=eq.${id}`, {
        method: "PATCH",
        body: { viewer_token_hash: sha(token), expires_at: expires },
        prefer: "return=minimal",
      });
      return res.status(200).json({ status: "approved", viewerToken: token, expiresAt: expires });
    }

    /* ---- owner-only share management ---- */
    if (req.method === "POST" && action.startsWith("share-")) {
      if (!isOwner(req)) return res.status(401).json({ error: "Owner code required" });
      if (!configured()) return res.status(503).json({ error: "Tracker storage is not set up yet." });

      if (action === "share-create") {
        const secret = newToken();
        const days = Math.max(1, Math.min(90, Number(body.days) || 30));
        const rows = await sb("analytics_shares", {
          method: "POST",
          body: {
            label: String(body.label || "Tracker share").slice(0, 60),
            token_hash: sha(secret),
            expires_at: new Date(Date.now() + days * 86400000).toISOString(),
          },
          prefer: "return=representation",
        });
        const share = rows?.[0];
        return res.status(201).json({
          share: { id: share.id, label: share.label, expiresAt: share.expires_at, createdAt: share.created_at },
          link: `/owner.html?share=${share.id}.${secret}`,
        });
      }
      if (action === "share-decide") {
        const id = String(body.requestId || "");
        const decision = body.decision === "approved" ? "approved" : "denied";
        if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "Bad request" });
        await sb(`analytics_share_requests?id=eq.${id}&status=eq.pending`, {
          method: "PATCH",
          body: { status: decision, decided_at: new Date().toISOString() },
          prefer: "return=minimal",
        });
        return res.status(200).json({ ok: true, status: decision });
      }
      if (action === "share-revoke") {
        const id = String(body.shareId || "");
        if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "Bad request" });
        await sb(`analytics_shares?id=eq.${id}`, {
          method: "PATCH", body: { revoked_at: new Date().toISOString() }, prefer: "return=minimal",
        });
        await sb(`analytics_share_requests?share_id=eq.${id}&status=eq.approved`, {
          method: "PATCH", body: { status: "revoked", viewer_token_hash: null }, prefer: "return=minimal",
        });
        return res.status(200).json({ ok: true });
      }
      if (action === "viewer-revoke") {
        const id = String(body.requestId || "");
        if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: "Bad request" });
        await sb(`analytics_share_requests?id=eq.${id}`, {
          method: "PATCH", body: { status: "revoked", viewer_token_hash: null }, prefer: "return=minimal",
        });
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ error: "Unknown action" });
    }

    /* ---- dashboard data: owner OR approved viewer ---- */
    if (req.method === "GET") {
      const owner = isOwner(req);
      const viewer = owner ? null : await viewerShare(req).catch(() => null);
      if (!owner && !viewer) {
        return res.status(401).json({
          error: OWNER_TOKEN ? "Owner code required" : "Set OWNER_ANALYTICS_TOKEN in Vercel to protect the tracker.",
          setup: !configured() || !OWNER_TOKEN,
        });
      }
      if (!configured()) {
        return res.status(503).json({
          error: "Tracker storage is not set up yet. Add SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in Vercel and run supabase/schema.sql.",
          setup: true,
        });
      }
      const days = Math.max(7, Math.min(90, Number(req.query?.days) || 30));
      const data = await aggregate(days);
      if (!owner) return res.status(200).json({ ...data, role: "viewer", label: viewer.share.label });
      const [shares, requests] = await Promise.all([
        sb("analytics_shares?select=id,label,expires_at,revoked_at,created_at&order=created_at.desc&limit=50"),
        sb("analytics_share_requests?select=id,share_id,viewer_name,status,created_at,decided_at,expires_at&order=created_at.desc&limit=100"),
      ]);
      return res.status(200).json({ ...data, role: "owner", shares: shares ?? [], requests: requests ?? [] });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    console.error("quiet-desk analytics error:", err?.message || err);
    return res.status(502).json({ error: "Tracker storage hiccup. Try again in a moment." });
  }
}
