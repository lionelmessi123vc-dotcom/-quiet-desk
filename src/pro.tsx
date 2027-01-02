/* Quiet Desk Pro: free-vs-Pro, paywall placeholder (no Stripe yet —
   free Pro preview + waitlist), Exam Mode setup, Study Plan,
   Weak Spots memory, and a free browser Voice Call with Zion.
   Liquid-glass styling to match the desk; nothing here charges
   money or asks for a card. */
import { useEffect, useMemo, useRef, useState } from "react";
import { api, localDayKey, type Plan, type StudyPlan, type WeakSpot } from "./api";
import { track } from "./analytics";

export type ProFeature = "exam" | "plan" | "weak" | "voice" | "photos" | "brain" | "general";

export const PRO_PRICE_LABEL = "$4.99/month";
const PREVIEW_ENABLED = (import.meta.env.VITE_PRO_PREVIEW as string | undefined) !== "false";

const FEATURE_ROWS: { label: string; free: string; pro: string }[] = [
  { label: "Zion's brain", free: "Standard brain", pro: "Smarter brain, priority answers" },
  { label: "Questions", free: "Generous daily use", pro: "Unlimited*" },
  { label: "Photo help", free: "10 photos a day", pro: "Unlimited photos*" },
  { label: "Exam Mode", free: "—", pro: "Timed practice exams + scoring" },
  { label: "Study Plan", free: "—", pro: "Day-by-day plan to your test" },
  { label: "Weak-spot memory", free: "Progress topics", pro: "Zion remembers + revisits weak spots" },
  { label: "Voice call with Zion", free: "—", pro: "Talk it out, hands-free" },
  { label: "Whiteboard, flashcards, music", free: "Included", pro: "Included" },
];

export function ProBadge({ plan }: { plan: Plan }) {
  if (plan.tier !== "pro") return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#3a2a05]"
      style={{ background: "linear-gradient(150deg,#ffe9a8,#f5c542 60%,#e0a81e)", boxShadow: "0 2px 8px rgba(224,168,30,.45), inset 0 1px 0 rgba(255,255,255,.8)" }}>
      ★ Pro{plan.preview ? " preview" : ""}
    </span>
  );
}

function GoldButton({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-6 text-[15.5px] font-bold text-[#3a2a05] transition hover:-translate-y-px active:scale-[.98] disabled:opacity-60"
      style={{ background: "linear-gradient(155deg,#ffe9a8,#f5c542 55%,#e0a81e)", boxShadow: "0 4px 14px rgba(224,168,30,.4), 0 14px 30px rgba(0,0,0,.28), inset 0 1.5px 0 rgba(255,255,255,.9)", textShadow: "0 1px 0 rgba(255,255,255,.5)" }}>
      {children}
    </button>
  );
}

export function ComparisonTable() {
  return (
    <div className="overflow-hidden rounded-[20px]" style={{ border: "1px solid var(--border)" }}>
      <table className="w-full text-left text-[13.5px]" aria-label="Free versus Pro">
        <thead>
          <tr style={{ background: "rgba(127,168,140,.18)" }}>
            <th className="px-3.5 py-2.5 font-semibold text-[var(--dim)]"> </th>
            <th className="px-3 py-2.5 font-bold text-[var(--text)]">Free</th>
            <th className="px-3 py-2.5 font-bold text-[#8a6508]">★ Pro</th>
          </tr>
        </thead>
        <tbody>
          {FEATURE_ROWS.map((r, i) => (
            <tr key={r.label} style={i % 2 ? { background: "rgba(127,168,140,.08)" } : undefined}>
              <th className="px-3.5 py-2.5 font-semibold text-[var(--text)]">{r.label}</th>
              <td className="px-3 py-2.5 text-[var(--dim)]">{r.free}</td>
              <td className="px-3 py-2.5 font-medium text-[var(--text)]">{r.pro}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-3.5 py-2 text-[12px] text-[var(--dim)]">* Fair use applies so Zion stays fast for everyone.</p>
    </div>
  );
}

const FEATURE_COPY: Record<ProFeature, { title: string; body: string }> = {
  exam: { title: "Exam Mode is a Pro feature", body: "Timed practice exams, one question at a time, scored at the end with exactly what to review." },
  plan: { title: "Study Plans are a Pro feature", body: "Tell Zion your test date and minutes a day — get a day-by-day plan that targets your weak spots." },
  weak: { title: "Weak-spot memory is a Pro feature", body: "Zion remembers where checks went wrong and cards keep slipping, then brings those topics back until they stick." },
  voice: { title: "Voice calls are a Pro feature", body: "Talk to Zion out loud and hear him answer — perfect for reviewing on a walk or before bed." },
  photos: { title: "You've used today's free photos", body: "Free includes 10 photo questions a day. Pro makes photo help unlimited." },
  brain: { title: "The smarter brain is Pro", body: "Pro routes Zion to a stronger model for harder problems, essays, and AP work." },
  general: { title: "Quiet Desk Pro", body: "A smarter brain, Exam Mode, study plans, weak-spot memory, voice calls, and unlimited photos." },
};

/* Paywall placeholder: payments (Stripe) are not connected yet, so
   this never asks for a card. Students can join the waitlist or —
   while V is testing — turn on the free Pro preview. */
export function Paywall({ feature, plan, onClose, onPlanChange }: {
  feature: ProFeature; plan: Plan; onClose: () => void; onPlanChange: (p: Plan) => void;
}) {
  const copy = FEATURE_COPY[feature];
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => { track("pro_click", { feature: "pro_hub", plan: plan.tier }); }, [plan.tier]);

  const joinWaitlist = async () => {
    setBusy(true);
    const next = { ...plan, waitlistAt: new Date().toISOString() };
    await api.savePlan(next);
    onPlanChange(next);
    track("pro_waitlist", { feature: "pro_hub", plan: plan.tier });
    setNote("You're on the list. We'll tell you here when Pro opens — no card needed.");
    setBusy(false);
  };
  const startPreview = async () => {
    setBusy(true);
    const next: Plan = { tier: "pro", preview: true, waitlistAt: plan.waitlistAt, since: new Date().toISOString() };
    await api.savePlan(next);
    onPlanChange(next);
    track("pro_preview_on", { feature: "pro_hub", plan: "pro" });
    setBusy(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Quiet Desk Pro" onClick={onClose}>
      <div className="glass-lite qd-liquid qd-fade-rise max-h-[90dvh] w-full max-w-lg overflow-x-hidden overflow-y-auto rounded-[32px] p-6 sm:p-7" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#3a2a05]"
              style={{ background: "linear-gradient(150deg,#ffe9a8,#f5c542 60%,#e0a81e)" }}>★ Quiet Desk Pro</span>
            <h2 className="mt-2.5 font-[family-name:var(--font-serif)] text-[27px] font-semibold leading-tight text-[var(--text)]">{copy.title}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--dim)]">{copy.body}</p>
          </div>
          <button type="button" autoFocus aria-label="Close Pro" onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)] transition hover:text-[var(--text)] active:scale-95">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-[family-name:var(--font-serif)] text-[34px] font-bold leading-none text-[var(--text)]">{PRO_PRICE_LABEL}</span>
          <span className="text-sm text-[var(--dim)]">planned price · cancel anytime</span>
        </div>
        <p className="mt-2 rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-snug text-[var(--text)]" style={{ background: "rgba(245,197,66,.18)", border: "1px solid rgba(245,197,66,.45)" }}>
          Payments aren't connected yet, so nothing can charge you today. Join the waitlist, or turn on the free Pro preview while we finish building it.
        </p>

        <div className="mt-4"><ComparisonTable /></div>

        {note && <p role="status" className="mt-3 text-center text-sm font-medium text-[#2e7d4f]">{note}</p>}
        <div className="mt-5 space-y-2.5">
          {PREVIEW_ENABLED && (
            <GoldButton onClick={() => void startPreview()} disabled={busy}>
              {busy ? "One sec…" : "★ Turn on free Pro preview"}
            </GoldButton>
          )}
          <button type="button" onClick={() => void joinWaitlist()} disabled={busy || !!plan.waitlistAt}
            className="glass-lite flex min-h-[52px] w-full items-center justify-center rounded-full px-6 text-[15px] font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98] disabled:opacity-60">
            {plan.waitlistAt ? "You're on the Pro waitlist ✓" : "Join the Pro waitlist"}
          </button>
          <button type="button" onClick={onClose}
            className="flex min-h-[48px] w-full items-center justify-center rounded-full text-sm font-medium text-[var(--dim)] transition active:scale-[.98]">
            Keep using Free
          </button>
        </div>
        <p className="mt-2 text-center text-[12px] leading-snug text-[var(--dim)]">
          Free stays free: whiteboard teaching, flashcards, essay help, and focus music included.
        </p>
      </div>
    </div>
  );
}

/* ---------------- Study Plan builder (local, honest) ---------------- */
export function buildStudyPlan(args: {
  subject: string; goal: string; examDate: string; minutesPerDay: number; weakSpots: WeakSpot[];
}): StudyPlan {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const exam = args.examDate ? new Date(`${args.examDate}T00:00:00`) : new Date(today.getTime() + 7 * 86400000);
  const totalDays = Math.max(1, Math.min(30, Math.round((exam.getTime() - today.getTime()) / 86400000) + 1));
  const mins = Math.max(10, Math.min(180, args.minutesPerDay || 30));
  const weak = args.weakSpots.map((w) => w.topic);
  const focuses = weak.length
    ? [...weak, `${args.subject} mixed practice`, "Flashcard review", "Timed mini-quiz"]
    : [`${args.subject} core ideas`, `${args.subject} worked examples`, "Mixed practice", "Flashcard review", "Timed mini-quiz"];
  const days = Array.from({ length: totalDays }, (_, i) => {
    const date = new Date(today.getTime() + i * 86400000);
    const isExamDay = i === totalDays - 1 && !!args.examDate;
    const focus = isExamDay ? "Test day — light review only" : focuses[i % focuses.length]!;
    const learn = Math.round(mins * 0.45), practice = Math.round(mins * 0.4), review = Math.max(5, mins - learn - practice);
    const tasks = isExamDay
      ? [
          { id: `${i}-a`, label: "Skim your flashcards once, calmly", minutes: 10, done: false },
          { id: `${i}-b`, label: "One easy warm-up question with Zion", minutes: 5, done: false },
          { id: `${i}-c`, label: "Stop early. Sleep is part of the plan.", minutes: 0, done: false },
        ]
      : [
          { id: `${i}-a`, label: `Learn: ask Zion to teach ${focus}`, minutes: learn, done: false },
          { id: `${i}-b`, label: `Practice: Quiz me on ${focus} (aim for 4 right in a row)`, minutes: practice, done: false },
          { id: `${i}-c`, label: "Review due flashcards", minutes: review, done: false },
        ];
    return { date: localDayKey(date), focus, tasks };
  });
  return {
    subject: args.subject.trim() || "Study", goal: args.goal.trim() || "Be ready",
    examDate: args.examDate, minutesPerDay: mins, createdAt: new Date().toISOString(), days,
  };
}

/* ---------------- Pro hub view ---------------- */
export function ProHub({ plan, studyPlan, weakSpots, photosToday, freePhotosPerDay, profileSubject, onBack, onPlanChange, onStudyPlanChange, onToggleTask, onStartExam, onAskZion, onVoiceCall, onOpenCards }: {
  plan: Plan; studyPlan: StudyPlan | null; weakSpots: WeakSpot[];
  photosToday: number; freePhotosPerDay: number; profileSubject: string;
  onBack: () => void; onPlanChange: (p: Plan) => void;
  onStudyPlanChange: (p: StudyPlan | null) => void;
  onToggleTask: (date: string, taskId: string) => void;
  onStartExam: (exam: { subject: string; topic: string; minutes: number; questions: number }) => void;
  onAskZion: (text: string) => void;
  onVoiceCall: () => void; onOpenCards: () => void;
}) {
  const isPro = plan.tier === "pro";
  const [paywall, setPaywall] = useState<ProFeature | null>(null);
  const [examSubject, setExamSubject] = useState(profileSubject && profileSubject !== "Something else" ? profileSubject : "");
  const [examTopic, setExamTopic] = useState("");
  const [examMinutes, setExamMinutes] = useState(20);
  const [examQuestions, setExamQuestions] = useState(10);
  const [planSubject, setPlanSubject] = useState(profileSubject && profileSubject !== "Something else" ? profileSubject : "");
  const [planGoal, setPlanGoal] = useState("");
  const [planDate, setPlanDate] = useState("");
  const [planMinutes, setPlanMinutes] = useState(30);
  const [showAllDays, setShowAllDays] = useState(false);

  useEffect(() => { track("feature", { feature: "pro_hub", plan: plan.tier }); }, [plan.tier]);
  const gate = (feature: ProFeature, run: () => void) => {
    if (!isPro) { track("pro_click", { feature: "pro_hub", plan: plan.tier }); setPaywall(feature); return; }
    run();
  };
  const planProgress = useMemo(() => {
    if (!studyPlan) return null;
    const all = studyPlan.days.flatMap((d) => d.tasks);
    return { done: all.filter((t) => t.done).length, total: all.length };
  }, [studyPlan]);
  const visibleDays = studyPlan ? (showAllDays ? studyPlan.days : studyPlan.days.slice(0, 7)) : [];
  const inputCls = "min-h-[48px] w-full rounded-2xl px-3.5 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--dim)]";
  const inputStyle = { background: "rgba(127,168,140,.14)", border: "1px solid var(--border)" } as const;

  return (
    <main className="qd-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-6" aria-label="Quiet Desk Pro">
      <div className="mx-auto w-full max-w-[720px] px-1 pt-1">
        <button type="button" onClick={onBack} className="glass-lite flex min-h-[44px] items-center gap-1 rounded-full px-3 text-sm font-medium text-[var(--text)] transition hover:-translate-y-px active:scale-[.97]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg> Desk
        </button>
        <div className="mt-3 text-center">
          <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#3a2a05]"
            style={{ background: "linear-gradient(150deg,#ffe9a8,#f5c542 60%,#e0a81e)", boxShadow: "0 3px 12px rgba(224,168,30,.45)" }}>★ Quiet Desk Pro</span>
          <h2 className="qd-headline-shadow mt-2.5 font-[family-name:var(--font-serif)] text-[32px] font-semibold leading-tight text-[var(--ink-on-scene)]">
            {isPro ? "Your Pro desk" : "Study smarter, not longer"}
          </h2>
          <p className="qd-scene-text mx-auto mt-1 max-w-[520px] text-sm leading-relaxed text-[var(--ink-on-scene)] opacity-90">
            {isPro
              ? plan.preview
                ? "Pro preview is on — free while payments are being set up. No card, no charge."
                : "Pro is on. Exam Mode, plans, weak spots, and voice calls are yours."
              : `Planned at ${PRO_PRICE_LABEL}. Payments aren't connected yet — preview it free or join the waitlist.`}
          </p>
          <p className="mt-2 text-[13px] font-medium text-[var(--ink-on-scene)] opacity-90">
            Photos today: {isPro ? `${photosToday} · unlimited` : `${photosToday} of ${freePhotosPerDay} free`}
          </p>
        </div>

        {!isPro && (
          <div className="glass qd-fade-rise mt-5 rounded-[28px] p-5">
            <ComparisonTable />
            <div className="mt-4">
              <GoldButton onClick={() => setPaywall("general")}>★ See Pro — preview free</GoldButton>
            </div>
          </div>
        )}
        {isPro && plan.preview && (
          <div className="glass-lite mt-5 flex flex-wrap items-center justify-between gap-2 rounded-[22px] px-4 py-3">
            <span className="text-sm font-medium text-[var(--text)]">Pro preview · {PRO_PRICE_LABEL} when payments open</span>
            <button type="button" className="min-h-[44px] rounded-full px-3 text-sm font-medium text-[var(--dim)] underline underline-offset-2 active:scale-[.97]"
              onClick={() => void api.savePlan({ tier: "free", preview: false, waitlistAt: plan.waitlistAt, since: null }).then((r) => onPlanChange(r.plan))}>
              Turn preview off
            </button>
          </div>
        )}

        {/* Exam Mode */}
        <section className="glass qd-fade-rise mt-4 rounded-[28px] p-5" aria-label="Exam Mode">
          <h3 className="font-[family-name:var(--font-serif)] text-[22px] font-semibold text-[var(--text)]">Exam Mode {!isPro && "★"}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">A timed practice exam with Zion: one question at a time, no hints until the end, then your score and what to review.</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <label className="block text-[13px] font-semibold text-[var(--dim)]">Subject
              <input value={examSubject} onChange={(e) => setExamSubject(e.target.value)} placeholder="Algebra, Biology, APUSH…" className={`${inputCls} mt-1`} style={inputStyle} />
            </label>
            <label className="block text-[13px] font-semibold text-[var(--dim)]">Topic (optional)
              <input value={examTopic} onChange={(e) => setExamTopic(e.target.value)} placeholder="Quadratics, cells, the Revolution…" className={`${inputCls} mt-1`} style={inputStyle} />
            </label>
            <label className="block text-[13px] font-semibold text-[var(--dim)]">Minutes
              <select value={examMinutes} onChange={(e) => setExamMinutes(Number(e.target.value))} className={`${inputCls} mt-1`} style={inputStyle} aria-label="Exam minutes">
                {[10, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} minutes</option>)}
              </select>
            </label>
            <label className="block text-[13px] font-semibold text-[var(--dim)]">Questions
              <select value={examQuestions} onChange={(e) => setExamQuestions(Number(e.target.value))} className={`${inputCls} mt-1`} style={inputStyle} aria-label="Exam questions">
                {[5, 10, 15, 20].map((m) => <option key={m} value={m}>{m} questions</option>)}
              </select>
            </label>
          </div>
          <div className="mt-4">
            <GoldButton onClick={() => gate("exam", () => {
              track("feature", { feature: "exam_mode", plan: "pro" });
              onStartExam({ subject: examSubject.trim() || "Mixed review", topic: examTopic.trim(), minutes: examMinutes, questions: examQuestions });
            })}>Start exam</GoldButton>
          </div>
        </section>

        {/* Weak spots */}
        <section className="glass qd-fade-rise mt-4 rounded-[28px] p-5" aria-label="Your weak spots">
          <h3 className="font-[family-name:var(--font-serif)] text-[22px] font-semibold text-[var(--text)]">Weak spots Zion remembers {!isPro && "★"}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">From your check questions and flashcards — the topics most worth revisiting, brought back until they stick.</p>
          {weakSpots.length === 0 ? (
            <p className="mt-3 rounded-2xl px-3.5 py-3 text-sm text-[var(--dim)]" style={{ background: "rgba(127,168,140,.12)" }}>
              Nothing flagged yet. Answer Zion's check questions and review cards — anything shaky will show up here.
            </p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {(isPro ? weakSpots : weakSpots.slice(0, 1)).map((w) => (
                <div key={w.topic} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-3" style={{ background: "rgba(227,185,78,.14)", border: "1px solid rgba(227,185,78,.35)" }}>
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-semibold text-[var(--text)]">{w.topic}</span>
                    <span className="block text-[13px] text-[var(--dim)]">{w.reason} · {w.nextStep}</span>
                  </span>
                  <button type="button" className="glass-lite min-h-[44px] shrink-0 rounded-full px-4 text-sm font-semibold text-[var(--text)] transition active:scale-[.97]"
                    onClick={() => gate("weak", () => {
                      track("feature", { feature: "weak_spots", plan: "pro" });
                      if (w.cardsDue >= 3) onOpenCards();
                      else onAskZion(`Help me fix my weak spot: ${w.topic}. Re-teach the part I keep missing in smaller steps, then give me one practice question and wait for my answer.`);
                    })}>
                    Fix this
                  </button>
                </div>
              ))}
              {!isPro && weakSpots.length > 1 && (
                <button type="button" onClick={() => setPaywall("weak")} className="min-h-[44px] w-full rounded-full text-sm font-semibold text-[#8a6508] underline underline-offset-2">
                  ★ {weakSpots.length - 1} more weak {weakSpots.length - 1 === 1 ? "spot" : "spots"} with Pro
                </button>
              )}
            </div>
          )}
        </section>

        {/* Study plan */}
        <section className="glass qd-fade-rise mt-4 rounded-[28px] p-5" aria-label="Study plan">
          <h3 className="font-[family-name:var(--font-serif)] text-[22px] font-semibold text-[var(--text)]">Study Plan {!isPro && "★"}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">Your test date and minutes a day become a calm day-by-day plan — weak spots first, light review on test day.</p>
          {studyPlan && isPro ? (
            <>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[15px] font-semibold text-[var(--text)]">
                  {studyPlan.subject} · {studyPlan.goal}
                  {studyPlan.examDate ? ` · test ${studyPlan.examDate}` : ""}
                </p>
                {planProgress && <span className="text-[13px] font-medium text-[var(--dim)]">{planProgress.done}/{planProgress.total} done</span>}
              </div>
              {planProgress && planProgress.total > 0 && (
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-black/15" role="img" aria-label={`Study plan ${planProgress.done} of ${planProgress.total} tasks done`}>
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.round((planProgress.done / planProgress.total) * 100)}%`, background: "linear-gradient(90deg,#f5c542,#2e7d4f)" }} />
                </div>
              )}
              <div className="mt-3 space-y-3">
                {visibleDays.map((day) => (
                  <div key={day.date} className="rounded-2xl px-3.5 py-3" style={{ background: "rgba(127,168,140,.10)", border: "1px solid var(--border)" }}>
                    <p className="text-sm font-bold text-[var(--text)]">
                      {new Date(`${day.date}T00:00:00`).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}
                      <span className="font-medium text-[var(--dim)]"> · {day.focus}</span>
                    </p>
                    <div className="mt-1.5 space-y-1">
                      {day.tasks.map((t) => (
                        <label key={t.id} className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1 transition hover:bg-white/10">
                          <input type="checkbox" checked={t.done} onChange={() => onToggleTask(day.date, t.id)}
                            className="h-5 w-5 shrink-0 accent-[#2e7d4f]" aria-label={t.label} />
                          <span className={`text-sm leading-snug ${t.done ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}>
                            {t.label}{t.minutes ? <span className="text-[var(--dim)]"> · {t.minutes} min</span> : null}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {studyPlan.days.length > 7 && (
                  <button type="button" onClick={() => setShowAllDays((v) => !v)} className="glass-lite min-h-[44px] rounded-full px-4 text-sm font-semibold text-[var(--text)] active:scale-[.97]">
                    {showAllDays ? "Show first week" : `Show all ${studyPlan.days.length} days`}
                  </button>
                )}
                <button type="button" className="glass-lite min-h-[44px] rounded-full px-4 text-sm font-semibold text-[var(--text)] active:scale-[.97]"
                  onClick={() => onAskZion(`Here is my study plan for ${studyPlan.subject} (${studyPlan.goal}${studyPlan.examDate ? `, test on ${studyPlan.examDate}` : ""}, ${studyPlan.minutesPerDay} minutes a day). Today's focus is ${studyPlan.days.find((d) => d.date >= localDayKey(new Date()))?.focus ?? studyPlan.subject}. Teach me today's focus step by step, then quiz me.`)}>
                  Start today's session
                </button>
                <button type="button" className="min-h-[44px] rounded-full px-3 text-sm font-medium text-[var(--dim)] underline underline-offset-2 active:scale-[.97]"
                  onClick={() => void api.saveStudyPlan(null).then(() => onStudyPlanChange(null))}>
                  Delete plan
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                <label className="block text-[13px] font-semibold text-[var(--dim)]">Subject
                  <input value={planSubject} onChange={(e) => setPlanSubject(e.target.value)} placeholder="Chemistry, Spanish, AP Lang…" className={`${inputCls} mt-1`} style={inputStyle} />
                </label>
                <label className="block text-[13px] font-semibold text-[var(--dim)]">Goal
                  <input value={planGoal} onChange={(e) => setPlanGoal(e.target.value)} placeholder="Pass the final, raise my grade…" className={`${inputCls} mt-1`} style={inputStyle} />
                </label>
                <label className="block text-[13px] font-semibold text-[var(--dim)]">Test date
                  <input type="date" value={planDate} onChange={(e) => setPlanDate(e.target.value)} className={`${inputCls} mt-1`} style={inputStyle} aria-label="Test date" />
                </label>
                <label className="block text-[13px] font-semibold text-[var(--dim)]">Minutes a day
                  <select value={planMinutes} onChange={(e) => setPlanMinutes(Number(e.target.value))} className={`${inputCls} mt-1`} style={inputStyle} aria-label="Minutes a day">
                    {[15, 30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} minutes</option>)}
                  </select>
                </label>
              </div>
              <div className="mt-4">
                <GoldButton onClick={() => gate("plan", () => {
                  track("feature", { feature: "study_plan", plan: "pro" });
                  const built = buildStudyPlan({
                    subject: planSubject || "Study", goal: planGoal || "Be ready",
                    examDate: planDate, minutesPerDay: planMinutes, weakSpots,
                  });
                  void api.saveStudyPlan(built).then(() => onStudyPlanChange(built));
                })}>Build my plan</GoldButton>
              </div>
            </>
          )}
        </section>

        {/* Voice call */}
        <section className="glass qd-fade-rise mt-4 rounded-[28px] p-5" aria-label="Voice call with Zion">
          <h3 className="font-[family-name:var(--font-serif)] text-[22px] font-semibold text-[var(--text)]">Call Zion {!isPro && "★"}</h3>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">Talk out loud, Zion answers out loud. Uses your browser's free voice — nothing extra to install. Best in Chrome.</p>
          <div className="mt-4">
            <GoldButton onClick={() => gate("voice", () => { track("feature", { feature: "voice_call", plan: "pro" }); onVoiceCall(); })}>
              🎙 Start voice call
            </GoldButton>
          </div>
        </section>

        {isPro && (
          <div className="glass-lite mt-4 rounded-[22px] px-4 py-3.5">
            <p className="text-sm font-semibold text-[var(--text)]">Free vs Pro</p>
            <div className="mt-2.5"><ComparisonTable /></div>
          </div>
        )}
      </div>
      {paywall && (
        <Paywall feature={paywall} plan={plan} onClose={() => setPaywall(null)}
          onPlanChange={(p) => { onPlanChange(p); }} />
      )}
    </main>
  );
}

/* ---------------- Voice call (free browser speech) ----------------
   SpeechRecognition (mic -> text) + speechSynthesis (Zion's voice,
   same natural-voice picker rules as Listen). Push-to-talk or
   auto-listen after Zion speaks. Typed fallback always available. */
type Rec = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string }; isFinal?: boolean } } }) => void) | null;
  onend: (() => void) | null; onerror: ((e: { error?: string }) => void) | null;
  start: () => void; stop: () => void;
};
function spokenClean(raw: string): string {
  return raw
    .replace(/https?:\/\/\S+/g, "").replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[*_`#>|]/g, " ")
    .replace(/([A-Za-z0-9])²/g, "$1 squared").replace(/([A-Za-z0-9])³/g, "$1 cubed")
    .replace(/√\s*\(?([^)\s]+)\)?/g, "square root of $1")
    .replace(/π/g, " pi ").replace(/θ/g, " theta ").replace(/Δ/g, " delta ")
    .replace(/(\d+)\s*\/\s*(\d+)/g, "$1 over $2")
    .replace(/=/g, " equals ").replace(/\+/g, " plus ").replace(/×/g, " times ")
    .replace(/[✓✔✗✕•·—–]/g, ", ").replace(/[^\x00-\x7F]/g, " ")
    .replace(/\s+/g, " ").trim();
}
function bestVoice(): SpeechSynthesisVoice | null {
  try {
    const voices = [...window.speechSynthesis.getVoices()]
      .filter((v) => (v.lang || "").toLowerCase().startsWith("en"));
    const saved = window.localStorage.getItem("qd-voice-uri");
    const score = (v: SpeechSynthesisVoice) => {
      const n = v.name.toLowerCase(); let s = 0;
      if (/natural|neural|premium|enhanced/.test(n)) s += 60;
      if (/aria|jenny|ana|michelle|samantha|karen|moira|tessa|zira|female|woman/.test(n)) s += 55;
      if (/google us english/.test(n)) s += 45;
      if (/guy|christopher|eric|daniel|david|mark|male/.test(n)) s -= 45;
      if (/compact|espeak|robot|eloquence/.test(n)) s -= 80;
      return s;
    };
    return voices.find((v) => v.voiceURI === saved) ?? voices.sort((a, b) => score(b) - score(a))[0] ?? null;
  } catch { return null; }
}

export function VoiceCall({ onAsk, onClose }: {
  onAsk: (text: string) => Promise<string>;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const [heard, setHeard] = useState("");
  const [reply, setReply] = useState("Hi, I'm Zion. Tap the mic and ask me anything — or type below.");
  const [typed, setTyped] = useState("");
  const [autoListen, setAutoListen] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<Rec | null>(null);
  const aliveRef = useRef(true);
  const autoRef = useRef(autoListen);
  autoRef.current = autoListen;
  const supported = typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) &&
    "speechSynthesis" in window;

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) { setStatus("idle"); return; }
    window.speechSynthesis.cancel();
    const clean = spokenClean(text).slice(0, 1400);
    if (!clean) { setStatus("idle"); return; }
    setStatus("speaking");
    const sentences = clean.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g) ?? [clean];
    let i = 0;
    const next = () => {
      if (!aliveRef.current) return;
      if (i >= sentences.length) {
        setStatus("idle");
        if (autoRef.current && supported) window.setTimeout(() => { if (aliveRef.current) listen(); }, 450);
        return;
      }
      const u = new SpeechSynthesisUtterance(sentences[i++]!.trim());
      const voice = bestVoice();
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US";
      u.rate = 0.95; u.pitch = 0.98;
      u.onend = () => window.setTimeout(next, 180);
      u.onerror = () => window.setTimeout(next, 120);
      window.speechSynthesis.speak(u);
    };
    next();
  };

  const ask = async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setHeard(clean);
    setStatus("thinking");
    setError(null);
    try {
      const answer = await onAsk(clean);
      if (!aliveRef.current) return;
      setReply(answer);
      speak(answer);
    } catch {
      if (!aliveRef.current) return;
      setStatus("idle");
      setError("Zion couldn't answer just now. Try again in a moment.");
    }
  };

  const listen = () => {
    const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) { setError("Voice input isn't supported in this browser — type below instead. Chrome works best."); return; }
    try { window.speechSynthesis?.cancel(); } catch { /* noop */ }
    const rec = new Ctor();
    recRef.current = rec;
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = 0; i < 10; i++) {
        const r = e.results[i];
        if (!r) break;
        const t = r[0]?.transcript ?? "";
        if (r.isFinal) finalText += t; else interim += t;
      }
      setHeard((finalText + interim).trim());
    };
    rec.onerror = (e) => {
      if (!aliveRef.current) return;
      setStatus("idle");
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setError("Microphone is blocked. Allow mic access for this site, or type below.");
      } else if (e.error !== "aborted" && e.error !== "no-speech") {
        setError("I couldn't hear that — tap the mic and try again.");
      }
    };
    rec.onend = () => {
      if (!aliveRef.current) return;
      const text = finalText.trim();
      if (text) void ask(text);
      else setStatus((s) => (s === "listening" ? "idle" : s));
    };
    setError(null);
    setStatus("listening");
    try { rec.start(); } catch { setStatus("idle"); }
  };

  const stopAll = () => {
    try { recRef.current?.stop(); } catch { /* noop */ }
    try { window.speechSynthesis?.cancel(); } catch { /* noop */ }
    setStatus("idle");
  };
  useEffect(() => () => {
    aliveRef.current = false;
    try { recRef.current?.stop(); } catch { /* noop */ }
    try { window.speechSynthesis?.cancel(); } catch { /* noop */ }
  }, []);

  const statusLabel = status === "listening" ? "Listening… speak now"
    : status === "thinking" ? "Zion is thinking…"
    : status === "speaking" ? "Zion is talking — tap mic to interrupt"
    : supported ? "Tap the mic to talk" : "Type below to talk";

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/55 p-3" role="dialog" aria-modal="true" aria-label="Voice call with Zion">
      <div className="glass-lite qd-liquid qd-fade-rise flex max-h-[92dvh] w-full max-w-md flex-col overflow-x-hidden overflow-y-auto rounded-[32px] p-6 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full"
          style={{
            background: "radial-gradient(circle at 35% 30%, #eafff0, #bfe6c8 60%, #7fc98a)",
            boxShadow: status === "listening"
              ? "0 0 0 6px rgba(245,197,66,.55), 0 0 44px rgba(245,197,66,.6)"
              : status === "speaking"
                ? "0 0 0 6px rgba(127,201,138,.5), 0 0 44px rgba(127,201,138,.65)"
                : "0 10px 28px rgba(6,16,11,.35), inset 0 2px 0 rgba(255,255,255,.8)",
            transition: "box-shadow .4s ease",
          }}>
          <svg width="54" height="54" viewBox="0 0 64 64" role="img" aria-label="Zion">
            <path d="M32 12 C31 7 33 3 37 1 C38 6 36 10 32 12 Z" fill="#5cb877" />
            <rect x="10" y="13" width="44" height="38" rx="15" fill="#dcefe0" stroke="#2e7d4f" strokeWidth="2.6" />
            <circle cx="24" cy="31" r="3.4" fill="#22302a" /><circle cx="40" cy="31" r="3.4" fill="#22302a" />
            <path d="M25 41 Q32 47 39 41" fill="none" stroke="#22302a" strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="17" cy="39" r="3.4" fill="#f6a8c1" opacity="0.8" /><circle cx="47" cy="39" r="3.4" fill="#f6a8c1" opacity="0.8" />
          </svg>
        </div>
        <h2 className="mt-3 font-[family-name:var(--font-serif)] text-[26px] font-semibold text-[var(--text)]">Call with Zion</h2>
        <p role="status" className="mt-1 text-sm font-medium text-[var(--dim)]">{statusLabel}</p>
        {!supported && (
          <p className="mt-2 rounded-2xl px-3.5 py-2.5 text-[13.5px] text-[var(--text)]" style={{ background: "rgba(245,197,66,.18)" }}>
            This browser can't do voice input — Chrome works best. You can still type and Zion will answer out loud if speech is available.
          </p>
        )}
        {heard && <p className="mt-3 rounded-2xl px-3.5 py-2.5 text-left text-[14.5px] text-[var(--text)]" style={{ background: "rgba(127,168,140,.16)" }}><strong>You:</strong> {heard}</p>}
        <p className="mt-2.5 max-h-40 overflow-y-auto rounded-2xl px-3.5 py-2.5 text-left text-[14.5px] leading-relaxed text-[var(--text)]" style={{ background: "rgba(255,255,255,.35)" }}>
          <strong>Zion:</strong> {reply.replace(/\*\*/g, "")}
        </p>
        {error && <p role="alert" className="mt-2 text-sm font-medium text-[#b42318]">{error}</p>}

        <div className="mt-5 flex items-center justify-center gap-3">
          <button type="button" aria-label={status === "listening" ? "Stop listening" : "Talk to Zion"}
            onClick={() => (status === "listening" ? stopAll() : listen())}
            disabled={status === "thinking"}
            className="flex h-16 w-16 items-center justify-center rounded-full text-[#3a2a05] transition hover:-translate-y-px active:scale-95 disabled:opacity-50"
            style={{ background: "linear-gradient(155deg,#ffe9a8,#f5c542 55%,#e0a81e)", boxShadow: "0 6px 20px rgba(224,168,30,.5), inset 0 1.5px 0 rgba(255,255,255,.9)" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5 11a7 7 0 0 0 14 0M12 18v3" />
            </svg>
          </button>
          <button type="button" aria-label="End call" onClick={() => { stopAll(); onClose(); }}
            className="flex h-14 w-14 items-center justify-center rounded-full text-white transition hover:-translate-y-px active:scale-95"
            style={{ background: "linear-gradient(155deg,#e0655a,#b42318)", boxShadow: "0 6px 18px rgba(180,35,24,.45), inset 0 1.5px 0 rgba(255,255,255,.5)" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <label className="mx-auto mt-4 flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium text-[var(--text)]">
          <input type="checkbox" checked={autoListen} onChange={(e) => setAutoListen(e.target.checked)} className="h-5 w-5 accent-[#2e7d4f]" />
          Keep listening after Zion answers
        </label>
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = typed; setTyped(""); void ask(t); }}>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Or type your question…"
            aria-label="Type your question for the call"
            className="min-h-[48px] min-w-0 flex-1 rounded-full px-4 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--dim)]"
            style={{ background: "rgba(127,168,140,.14)", border: "1px solid var(--border)" }} />
          <button type="submit" disabled={!typed.trim() || status === "thinking"}
            className="qd-primary min-h-[48px] shrink-0 rounded-full px-5 text-sm font-semibold transition active:scale-[.97] disabled:opacity-50">
            Ask
          </button>
        </form>
        <p className="mt-3 text-[12px] leading-snug text-[var(--dim)]">Free browser voice. Your mic only listens when the gold ring is on.</p>
      </div>
    </div>
  );
}
