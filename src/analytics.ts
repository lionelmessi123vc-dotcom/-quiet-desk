/* Privacy-safe owner analytics (aggregate only).
   What leaves the device: an event name from a fixed list, a broad
   subject category (Math, English, ...), a feature name, free/pro,
   and a random visitor id the SERVER hashes with a salt + date
   before storing (raw id, IP, name, email, and question text are
   never stored). If analytics storage isn't configured on the
   server, events are dropped silently and the desk works as before. */

export type AnalyticsEvent =
  | "pageview" | "question" | "photo_question" | "feature"
  | "pro_click" | "pro_waitlist" | "pro_preview_on";

const SUBJECTS = new Set([
  "Math", "English", "Biology", "Chemistry", "Physics", "History",
  "Languages", "Geography", "Computer Science", "Business & Econ",
  "Art & Music", "Health", "General", "Other",
]);
const FEATURES = new Set([
  "exam_mode", "study_plan", "weak_spots", "voice_call", "pro_hub",
  "flashcards", "progress", "essay_help", "focus_music", "tutorial",
  "work_mode", "chat_mode", "photo", "quiz", "listen", "account",
]);

function visitorId(): string {
  try {
    let id = window.localStorage.getItem("qd-visitor-id");
    if (!id) {
      id = (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`).slice(0, 64);
      window.localStorage.setItem("qd-visitor-id", id);
    }
    return id;
  } catch {
    return "ephemeral";
  }
}

export function track(
  event: AnalyticsEvent,
  opts: { subject?: string; feature?: string; plan?: "free" | "pro"; mode?: "work" | "chat" } = {},
) {
  try {
    const payload = JSON.stringify({
      event,
      subject: opts.subject && SUBJECTS.has(opts.subject) ? opts.subject : undefined,
      feature: opts.feature && FEATURES.has(opts.feature) ? opts.feature : undefined,
      plan: opts.plan === "pro" ? "pro" : "free",
      mode: opts.mode === "chat" ? "chat" : opts.mode === "work" ? "work" : undefined,
      visitor: visitorId(),
    });
    // keepalive so a tap that navigates still counts; never block UI.
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => { /* analytics must never break studying */ });
  } catch { /* ignore */ }
}

let pageviewSent = false;
export function trackPageview(plan: "free" | "pro") {
  if (pageviewSent) return;
  pageviewSent = true;
  track("pageview", { plan });
}
