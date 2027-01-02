// Public Quiet Desk data layer (guest v1).
// The UI (App.tsx / landscape.tsx / whiteboard.tsx / theme.css) is copied
// verbatim from the Muse Space. Only this file differs: profile, settings,
// conversations, flashcards, progress and streak persist in localStorage on
// the student's own device (no accounts yet), and Zion is reached through
// the /api/chat serverless function, which calls Gemini server-side.

export type DiagramKind = "plant" | "flow" | "cycle" | "compare" | "steps" | "arena" | "brain" | "atom" | "cell" | "graph" | "triangle" | "fraction" | "money" | "soccer" | "music" | "computer" | "scale" | "magnet" | "volcano" | "dna" | "keyboard" | "clock" | "wave" | "microscope" | "eye" | "car" | "pyramid" | "chess" | "basketball" | "fish" | "weather" | "sun" | "apple" | "droplet" | "book" | "rocket" | "heart" | "globe" | "person" | "signal" | "vessel" | "vesselopen" | "heartpump" | "lung" | "muscle" | "bone" | "hand" | "bulb" | "gear" | "target" | "stairs" | "shield" | "spark" | "athlete" | "scientist" | "leader" | "artist" | "soldier" | "landmark" | "dog" | "cat" | "bird" | "horse" | "panda";
/* Board mode: "steps" = process/working sequence; "portrait" = how a
   person/place/animal/thing LOOKS (one large central appearance
   drawing + feature captions, center = identifying facts). Absent on
   older stored boards = steps.
   Board = CENTERPIECE + step pictures. For school work, center holds
   2-6 short worked lines (real numbers/terms, e.g. "2x + 70 = 122" ->
   "2x = 52" -> "x = 26") written large in the middle of the board;
   steps = 3-6 supporting stages below it, each a drawing + a <=6-word
   marker caption. center is null for casual/game topics (pictures
   only) and absent on older stored boards, which still render.
   diagrams mirrors steps[].diagram for backward compat. */
export type BoardStep = { diagram: DiagramKind; caption: string; detail?: string };
/* Free real photos for portrait boards / chat cards, from
   Wikipedia/Wikimedia Commons (openly licensed): 2-4 subjects the
   reply mentions (main first), each with its own caption and tiny
   credit/license under it. photo = photos[0] for backward compat
   with older stored boards/messages that only carry one. */
export type BoardPhoto = { url: string; credit: string; license: string; sourceUrl: string; caption?: string; provider?: string };
/* Plug-in arrows on the board: where each number goes in the formula
   (a = 1 into 2a). Max 3; absent on older stored boards, where the
   whiteboard derives them from an assignments line when it can. */
export type BoardPlug = { from: string; into: string };
/* Real plotted graph for graphing questions: the whiteboard samples
   the function from these params and draws an accurate curve with
   axes/grid/ticks + labeled key points (vertex/intercepts).
   linear y=ax+b · quadratic y=ax²+bx+c · cubic y=ax³+bx²+cx+d ·
   abs/sqrt y=a·f(x-h)+k · exp y=a·bˣ+k · log y=a·log_b(x-h)+k ·
   sin/cos/tan y=a·f(b(x-h))+k · reciprocal y=a/(x-h)+k ·
   points = labeled points only. Absent/null on non-graph boards. */
export type BoardGraphType = "quadratic" | "linear" | "cubic" | "abs" | "sqrt" | "exp" | "log" | "sin" | "cos" | "tan" | "reciprocal" | "points";
export type BoardGraphPoint = { x: number; y: number; label: string };
export type BoardGraph = {
  type: BoardGraphType;
  a: number; b: number; c: number; d: number; h: number; k: number;
  points: BoardGraphPoint[];
  xMin: number; xMax: number; yMin: number; yMax: number;
};
/* English writing markup: the student's own weak sentences on the
   whiteboard, wrong phrases highlighted, a better version of each
   sentence under an arrow, and why it works. Max ~6. essayOutline
   carries a thesis/evidence/analysis/conclusion structure when the
   essay's shape is weak. Absent/null on non-writing boards. */
export type EssayMarkupCategory = "grammar" | "punctuation" | "word choice" | "flow" | "clarity" | "thesis" | "evidence" | "analysis";
export type BoardEssayMarkup = {
  original: string;
  highlight: string[];
  suggestion: string;
  why: string;
  category: EssayMarkupCategory;
};
/* Comprehensive English board: essay structure with labeled model
   examples, book/poem characters-themes-symbols-plot arc-quote
   analysis (+ author photo in Board.photos), grammar rule with
   wrong-vs-correct examples, vocab, reading, rhetorical devices,
   AP Lang/Lit. Sections + labeled examples + optional plot arc.
   Absent/null on non-English and older stored boards. */
export type EnglishKind = "essay" | "book" | "poem" | "grammar" | "vocab" | "reading" | "device" | "ap-lang" | "ap-lit";
export type BoardEnglishSection = { label: string; items: string[] };
export type BoardEnglishExample = { label: string; text: string; note: string };
export type BoardEnglish = {
  kind: EnglishKind;
  title: string;
  subtitle: string;
  sections: BoardEnglishSection[];
  examples: BoardEnglishExample[];
  arc: string[];
};
/* Every-subject lesson board: science/history/language/geography/
   CS/art/music/health/business/AP. Sections + labeled examples +
   timeline (history), table (conjugation/data), code block (CS)
   as the subject needs; worked formula lines may ride in center,
   a real curve in graph, place/artwork photos in photos. */
export type LessonKind = "science" | "history" | "language" | "geography" | "cs" | "art" | "music" | "health" | "business" | "ap";
export type BoardLesson = {
  kind: LessonKind;
  subject: string;
  title: string;
  subtitle: string;
  sections: BoardEnglishSection[];
  examples: BoardEnglishExample[];
  timeline: string[];
  table: { title: string; headers: string[]; rows: string[][] } | null;
  code: { language: string; text: string; note: string } | null;
};
/* Quiz Me multiple choice on the board: clickable A-D options,
   answer checked on the SAME board (no new board for the answer). */
export type BoardQuiz = { question: string; options: string[]; correctIndex: number; explanation: string };
export type Board = {
  quiz?: BoardQuiz | null;
  mode?: "steps" | "portrait";
  plugs?: BoardPlug[] | null;
  graph?: BoardGraph | null;
  essayMarkup?: BoardEssayMarkup[] | null;
  essayOutline?: string[] | null;
  english?: BoardEnglish | null;
  lesson?: BoardLesson | null;
  title: string;
  diagram: DiagramKind;
  diagrams?: DiagramKind[];
  keyIdea: string;
  center?: string[] | null;
  steps: BoardStep[];
  equation: string | null;
  photo?: BoardPhoto | null;
  photos?: BoardPhoto[];
};
/* Chat Mode images: 2-4 pictures showing what Zion is talking
   about — free Wikimedia photos of the subjects mentioned (main
   first), else a hand-drawn diagram kind for a concept with no
   photographable subjects. Null/absent for small talk, Work Mode,
   and older stored messages (which may carry only photo). */
export type ChatImage = { photo: BoardPhoto | null; photos?: BoardPhoto[]; diagram: DiagramKind | null; caption: string; description?: string; question?: string };
export type EssayLevel = "Regular" | "Honors" | "AP" | "Dual Credit" | "College";
/* Quiet Desk Pro (placeholder billing — no Stripe yet): plan lives in
   the student's own store and syncs with their desk. "pro" right now
   means the free Pro PREVIEW the student turned on while payments are
   being set up — no card, no charge. When Stripe lands, entitlement
   must be verified server-side (Supabase) before smarter-model
   routing trusts this flag. */
export type PlanTier = "free" | "pro";
export type Plan = { tier: PlanTier; preview: boolean; waitlistAt: string | null; since: string | null };
export const FREE_PHOTOS_PER_DAY = 10;
export type StudyPlanTask = { id: string; label: string; minutes: number; done: boolean };
export type StudyPlanDay = { date: string; focus: string; tasks: StudyPlanTask[] };
export type StudyPlan = {
  subject: string; goal: string; examDate: string; minutesPerDay: number;
  createdAt: string; days: StudyPlanDay[];
};
export type WeakSpot = {
  topic: string; score: number; reason: string; nextStep: string;
  checksIncorrect: number; checksPartial: number; cardsDue: number; againCount: number;
};
export type Profile = { name: string; grade: string; subject: string; style: string; goal: string; essayLevel: EssayLevel | ""; onboarded: boolean };
export type Settings = { theme: "auto" | "day" | "night"; focusMode: boolean; quietMode: boolean; showZion: boolean };
export type Message = {
  id: number; role: "user" | "zion"; text: string; board: Board | null;
  checkQuestion: string | null; verifyHint: string | null; topic: string | null;
  checkResult: "correct" | "partial" | "incorrect" | null;
  flashcardsSaved: number; imageUrl: string | null; createdAt: string;
  chatImage?: ChatImage | null;
};
export type Flashcard = {
  id: number; front: string; back: string; topic: string; dueAt: string;
  intervalDays: number; reviews: number; goodCount: number; againCount: number; createdAt: string;
};
type Conversation = { id: number; mode: "work" | "chat"; title: string; updatedAt: string; messages: Message[] };
/* Per-day study log powering weekly/monthly/yearly recaps. activeSeconds
   is real tracked time (visible tab + not idle); estimatedSeconds is
   backfilled from old conversation timestamps from before tracking
   existed, and is labeled as estimated in the UI. The whole log rides
   inside the same localStorage store / Supabase user_data payload. */
export type StudyDay = {
  date: string; activeSeconds: number; estimatedSeconds: number;
  sessions: number; questions: number;
  topics: Record<string, number>; subjects: Record<string, number>;
  cardsReviewed: number; cardsCreated: number;
};
type Store = {
  profile: Profile; settings: Settings; conversations: Conversation[];
  flashcards: (Flashcard & { lastReviewedAt: string | null })[]; nextId: number;
  studyLog: Record<string, StudyDay>; studyBackfillV1?: boolean;
  plan: Plan; studyPlan: StudyPlan | null;
  usage: { photoDate: string; photosToday: number };
};

const KEY = "quiet-desk-v1";
const emptyStore = (): Store => ({
  profile: { name: "", grade: "", subject: "", style: "", goal: "", essayLevel: "", onboarded: false },
  settings: { theme: "auto", focusMode: false, quietMode: false, showZion: true },
  conversations: [], flashcards: [], nextId: 1, studyLog: {},
  plan: { tier: "free", preview: false, waitlistAt: null, since: null },
  studyPlan: null, usage: { photoDate: "", photosToday: 0 },
});
export function normalizePlan(raw: unknown): Plan {
  const p = (raw && typeof raw === "object" ? raw : {}) as Partial<Plan>;
  return {
    tier: p.tier === "pro" ? "pro" : "free",
    preview: Boolean(p.preview),
    waitlistAt: typeof p.waitlistAt === "string" ? p.waitlistAt : null,
    since: typeof p.since === "string" ? p.since : null,
  };
}
function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as Store;
    return {
      ...emptyStore(), ...parsed,
      profile: { ...emptyStore().profile, ...(parsed.profile ?? {}) },
      plan: normalizePlan((parsed as Store).plan),
      studyPlan: (parsed as Store).studyPlan ?? null,
      usage: { photoDate: "", photosToday: 0, ...((parsed as Store).usage ?? {}) },
    };
  } catch { return emptyStore(); }
}
let syncHandler: (() => void) | null = null;
/* Registered by supabase.ts when a student is signed in; every local
   save then schedules a debounced cloud upsert. Guest = no handler. */
export function setSyncHandler(fn: (() => void) | null) { syncHandler = fn; }
function save(s: Store, sync = true) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full: keep session usable */ }
  if (sync) syncHandler?.();
}


/* ---- study recaps: per-day log, backfill, subject guessing ---- */
export function localDayKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function emptyDay(date: string): StudyDay {
  return { date, activeSeconds: 0, estimatedSeconds: 0, sessions: 0, questions: 0, topics: {}, subjects: {}, cardsReviewed: 0, cardsCreated: 0 };
}
function dayOf(s: Store, date: string): StudyDay {
  s.studyLog ??= {};
  return (s.studyLog[date] ??= emptyDay(date));
}
function bump(map: Record<string, number>, key: string | null | undefined) {
  const k = (key ?? "").trim().slice(0, 60);
  if (k) map[k] = (map[k] ?? 0) + 1;
}
const SUBJECT_RULES: [RegExp, string][] = [
  [/\b(algebra|geometry|calculus|trig|fraction|equation|quadratic|derivative|integral|math|statistics|probability|graphing|polynomial|logarithm|factoring|quadratic equations)\b/i, "Math"],
  [/\b(essay|grammar|vocab|reading|poem|novel|book|thesis|english|literature|rhetoric|gatsby|shakespeare)\b/i, "English"],
  [/\b(biology|cell|photosynthesis|dna|genetics|ecosystem|organism|anatomy)\b/i, "Biology"],
  [/\b(chemistry|atom|molecule|reaction|periodic|acid|mole)\b/i, "Chemistry"],
  [/\b(physics|force|velocity|momentum|energy|circuit|gravity|wave)\b/i, "Physics"],
  [/\b(history|revolution|war|century|empire|civilization|government|civics)\b/i, "History"],
  [/\b(spanish|french|german|conjugation|hablar|vocabulary in|language)\b/i, "Languages"],
  [/\b(geography|continent|country|capital|climate|map)\b/i, "Geography"],
  [/\b(code|coding|python|java|javascript|programming|algorithm|computer science)\b/i, "Computer Science"],
  [/\b(econ|supply|demand|market|business|budget|money)\b/i, "Business & Econ"],
  [/\b(art|music|painting|instrument|song)\b/i, "Art & Music"],
  [/\b(health|body|muscle|nutrition|exercise|psychology)\b/i, "Health"],
];
export function subjectFor(topic: string | null | undefined, board?: Board | null): string {
  if (board?.lesson?.subject) return board.lesson.subject.trim().slice(0, 60);
  if (board?.english) return "English";
  if (board?.graph || ["graph", "triangle", "fraction"].includes(board?.diagram ?? "")) return "Math";
  if (board?.diagram === "book") return "English";
  const text = `${topic ?? ""} ${board?.title ?? ""}`;
  for (const [re, name] of SUBJECT_RULES) if (re.test(text)) return name;
  if (board?.lesson?.kind) return board.lesson.kind[0]!.toUpperCase() + board.lesson.kind.slice(1);
  return "General";
}
/* One-time backfill from what already exists: question/topic/card
   counts from timestamps, sessions from >30min gaps, and an honest
   time estimate (message-span gaps capped + ~2min/question) kept in
   estimatedSeconds so real tracked time is never faked. */
function backfillStudyLog(s: Store) {
  if (s.studyBackfillV1) return;
  s.studyBackfillV1 = true;
  s.studyLog ??= {};
  const todayKey = localDayKey(new Date());
  const stamps: { ms: number; day: string }[] = [];
  for (const c of s.conversations) for (const m of c.messages) {
    const ms = Date.parse(m.createdAt);
    if (!ms) continue;
    const day = localDayKey(new Date(ms));
    stamps.push({ ms, day });
    const d = dayOf(s, day);
    if (m.role === "user") d.questions += 1;
    else if (m.topic || m.board?.title) {
      bump(d.topics, m.topic ?? m.board?.title);
      bump(d.subjects, subjectFor(m.topic, m.board));
    }
  }
  stamps.sort((a, b) => a.ms - b.ms);
  let prev: { ms: number; day: string } | null = null;
  for (const st of stamps) {
    const d = dayOf(s, st.day);
    if (!prev || st.ms - prev.ms > 30 * 60_000 || st.day !== prev.day) d.sessions += 1;
    else if (st.day < todayKey) d.estimatedSeconds += Math.min((st.ms - prev.ms) / 1000, 600);
    prev = st;
  }
  for (const d of Object.values(s.studyLog)) {
    if (d.date < todayKey && d.questions > 0) {
      d.estimatedSeconds = Math.round(Math.min(Math.max(d.estimatedSeconds, d.questions * 120), 4 * 3600));
    }
  }
  for (const c of s.flashcards) {
    const createdMs = Date.parse(c.createdAt);
    if (createdMs) dayOf(s, localDayKey(new Date(createdMs))).cardsCreated += 1;
    if (c.lastReviewedAt && c.reviews > 0) {
      const ms = Date.parse(c.lastReviewedAt);
      if (ms) dayOf(s, localDayKey(new Date(ms))).cardsReviewed += c.reviews;
    }
  }
}
function ensureLog(s: Store): Store {
  s.studyLog ??= {};
  if (!s.studyBackfillV1) { backfillStudyLog(s); save(s, false); }
  return s;
}
function mergeStudyLogs(a: Record<string, StudyDay> = {}, b: Record<string, StudyDay> = {}): Record<string, StudyDay> {
  // Max per field: re-importing the same data never double-counts.
  const out: Record<string, StudyDay> = {};
  for (const date of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[date] ?? emptyDay(date); const y = b[date] ?? emptyDay(date);
    const mergeMap = (m: Record<string, number>, n: Record<string, number>) => {
      const r: Record<string, number> = { ...m };
      for (const [k, v] of Object.entries(n)) r[k] = Math.max(r[k] ?? 0, v);
      return r;
    };
    out[date] = {
      date,
      activeSeconds: Math.max(x.activeSeconds, y.activeSeconds),
      estimatedSeconds: Math.max(x.estimatedSeconds, y.estimatedSeconds),
      sessions: Math.max(x.sessions, y.sessions),
      questions: Math.max(x.questions, y.questions),
      topics: mergeMap(x.topics ?? {}, y.topics ?? {}),
      subjects: mergeMap(x.subjects ?? {}, y.subjects ?? {}),
      cardsReviewed: Math.max(x.cardsReviewed, y.cardsReviewed),
      cardsCreated: Math.max(x.cardsCreated, y.cardsCreated),
    };
  }
  return out;
}
/* Active-time tracker entry point (App calls this on a timer).
   Credits only visible, non-idle seconds; a >30min gap since the
   last credit starts a new session. Local save every credit, cloud
   sync only when flush=true (periodically / tab hidden) so Supabase
   is not written every few seconds. */
let lastCreditMs = 0;
export function recordStudySeconds(seconds: number, flush = false) {
  if (!(seconds > 0)) return;
  const s = ensureLog(load());
  const now = Date.now();
  const d = dayOf(s, localDayKey(new Date(now)));
  if (!lastCreditMs || now - lastCreditMs > 30 * 60_000) d.sessions += 1;
  lastCreditMs = now;
  d.activeSeconds += Math.round(Math.min(seconds, 120));
  save(s, flush);
}
export function flushStudySync() { syncHandler?.(); }

export type RecapPeriod = "week" | "month" | "year";
export type Recap = {
  period: RecapPeriod; label: string; totalSeconds: number; estimatedSeconds: number;
  sessions: number; questions: number; cardsReviewed: number; cardsCreated: number;
  activeDays: number; streak: number;
  topTopics: { name: string; count: number }[];
  topSubjects: { name: string; count: number }[];
  bestDay: { date: string; seconds: number; questions: number } | null;
  bars: { label: string; seconds: number; questions: number }[];
  previous: { totalSeconds: number; questions: number };
  deltaPct: number | null; summary: string;
};
const daySeconds = (d: StudyDay) => d.activeSeconds + d.estimatedSeconds;
function summarize(days: StudyDay[]) {
  const topics = new Map<string, number>(); const subjects = new Map<string, number>();
  for (const d of days) {
    for (const [k, v] of Object.entries(d.topics ?? {})) topics.set(k, (topics.get(k) ?? 0) + v);
    for (const [k, v] of Object.entries(d.subjects ?? {})) subjects.set(k, (subjects.get(k) ?? 0) + v);
  }
  const top = (m: Map<string, number>) => [...m.entries()].map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, 5);
  return {
    totalSeconds: days.reduce((n, d) => n + daySeconds(d), 0),
    estimatedSeconds: days.reduce((n, d) => n + d.estimatedSeconds, 0),
    sessions: days.reduce((n, d) => n + d.sessions, 0),
    questions: days.reduce((n, d) => n + d.questions, 0),
    cardsReviewed: days.reduce((n, d) => n + d.cardsReviewed, 0),
    cardsCreated: days.reduce((n, d) => n + d.cardsCreated, 0),
    activeDays: days.filter((d) => daySeconds(d) > 0 || d.questions > 0 || d.cardsReviewed > 0).length,
    topTopics: top(topics), topSubjects: top(subjects),
  };
}
function streakFromLog(log: Record<string, StudyDay>): number {
  const has = (d: Date) => { const x = log[localDayKey(d)]; return !!x && (daySeconds(x) > 0 || x.questions > 0 || x.cardsReviewed > 0); };
  const today = new Date();
  let cursor = has(today) ? today : new Date(today.getTime() - 86400_000);
  if (!has(cursor)) return 0;
  let n = 0;
  while (has(cursor)) { n += 1; cursor = new Date(cursor.getTime() - 86400_000); }
  return n;
}
function buildRecap(s: Store, period: RecapPeriod): Recap {
  const log = s.studyLog ?? {};
  const now = new Date();
  const get = (d: Date) => log[localDayKey(d)] ?? emptyDay(localDayKey(d));
  let days: StudyDay[] = []; let prevDays: StudyDay[] = [];
  let bars: Recap["bars"] = []; let label = "";
  const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  if (period === "week") {
    label = "Last 7 days";
    days = Array.from({ length: 7 }, (_, i) => get(addDays(now, i - 6)));
    prevDays = Array.from({ length: 7 }, (_, i) => get(addDays(now, i - 13)));
    bars = days.map((d) => ({
      label: new Date(`${d.date}T12:00:00`).toLocaleDateString([], { weekday: "narrow" }),
      seconds: daySeconds(d), questions: d.questions,
    }));
  } else if (period === "month") {
    // Rolling 30 days (not calendar month) so the recap is never
    // empty on the 1st despite a month of work behind it.
    label = "Last 30 days";
    days = Array.from({ length: 30 }, (_, i) => get(addDays(now, i - 29)));
    prevDays = Array.from({ length: 30 }, (_, i) => get(addDays(now, i - 59)));
    for (let w = 0; w < 5; w++) {
      const slice = w === 0 ? days.slice(0, 2) : days.slice(w * 7 - 5, w * 7 + 2);
      bars.push({
        label: w === 4 ? "Now" : `${4 - w}w ago`,
        seconds: slice.reduce((n, d) => n + daySeconds(d), 0),
        questions: slice.reduce((n, d) => n + d.questions, 0),
      });
    }
  } else {
    label = "Last 12 months";
    const start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const prevStart = new Date(now.getFullYear(), now.getMonth() - 23, 1);
    const inRange = (from: Date, to: Date) => Object.values(log)
      .filter((d) => d.date >= localDayKey(from) && d.date <= localDayKey(to));
    days = inRange(start, now);
    prevDays = inRange(prevStart, new Date(start.getTime() - 86400_000));
    bars = Array.from({ length: 12 }, (_, i) => {
      const m = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
      const prefix = localDayKey(m).slice(0, 7);
      const inMonth = days.filter((d) => d.date.startsWith(prefix));
      return {
        label: m.toLocaleDateString([], { month: "narrow" }),
        seconds: inMonth.reduce((n, d) => n + daySeconds(d), 0),
        questions: inMonth.reduce((n, d) => n + d.questions, 0),
      };
    });
  }
  const cur = summarize(days); const prev = summarize(prevDays);
  const best = [...days].filter((d) => daySeconds(d) > 0 || d.questions > 0)
    .sort((a, b) => daySeconds(b) - daySeconds(a) || b.questions - a.questions)[0];
  const deltaPct = prev.totalSeconds > 0 ? Math.round(((cur.totalSeconds - prev.totalSeconds) / prev.totalSeconds) * 100) : null;
  const mins = Math.round(cur.totalSeconds / 60);
  const topSubject = cur.topSubjects[0]?.name;
  const summary = cur.questions === 0 && cur.totalSeconds === 0
    ? "Nothing logged here yet — one question with Zion starts the recap."
    : `${mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins} min`} across ${cur.activeDays} ${cur.activeDays === 1 ? "day" : "days"}${topSubject ? `, mostly ${topSubject}` : ""}. ${deltaPct != null && deltaPct > 0 ? `That's ${deltaPct}% more time than the ${period === "week" ? "week" : period} before — keep it gentle and keep it going.` : cur.cardsReviewed > 0 ? `${cur.cardsReviewed} card ${cur.cardsReviewed === 1 ? "review" : "reviews"} in — that's how it sticks.` : "Small, steady sessions beat one big cram."}`;
  return {
    period, label, ...cur, streak: streakFromLog(log),
    bestDay: best ? { date: best.date, seconds: daySeconds(best), questions: best.questions } : null,
    bars, previous: { totalSeconds: prev.totalSeconds, questions: prev.questions }, deltaPct, summary,
  };
}

/* ---- Supabase sync payload: the whole per-student store as one
   jsonb row (profile/settings/conversations/flashcards; progress +
   streak derive from those). ---- */
export type UserData = Store;
export function exportUserData(): UserData { return load(); }
export function clearLocalData(): void {
  try {
    localStorage.removeItem(KEY);
    for (const k of ["qd-tutorial-seen-v1","qd-facts-seen-v1","qd-quiz-answers-v1","qd-board-scroll-v1","qd-chat-scroll-v1","qd-voice-uri","qd-visitor-id","qd-owner-token"]) localStorage.removeItem(k);
  } catch { /* private mode */ }
  save(emptyStore(), false);
}
export function importUserData(remote: Partial<UserData> | null): UserData {
  const guest = load();
  if (!remote || typeof remote !== "object") return guest;
  const r: Store = { ...emptyStore(), ...(remote as Store) };
  const guestHasData = guest.conversations.length > 0 || guest.flashcards.length > 0 || guest.profile.onboarded || Object.keys(guest.studyLog ?? {}).length > 0;
  const remoteHasData = r.conversations.length > 0 || r.flashcards.length > 0 || r.profile.onboarded || Object.keys(r.studyLog ?? {}).length > 0;
  if (!guestHasData) { save(ensureLog(r), false); return r; }
  if (!remoteHasData) return ensureLog(guest); // first login: guest data becomes the account's
  // Both sides have data: union, dedupe, re-id guest items that would
  // collide with remote ids (ids are per-device counters).
  let nextId = Math.max(r.nextId || 1, guest.nextId || 1);
  const convKey = (c: Conversation) => `${c.title}|${c.messages[0]?.createdAt ?? c.updatedAt}`;
  const seenConv = new Set(r.conversations.map(convKey));
  const conversations = [...r.conversations];
  for (const c of guest.conversations) {
    if (seenConv.has(convKey(c))) continue;
    conversations.push({ ...c, id: nextId++, messages: c.messages.map((m) => ({ ...m, id: nextId++ })) });
  }
  const seenCard = new Set(r.flashcards.map((c) => norm(c.front)));
  const flashcards = [...r.flashcards];
  for (const c of guest.flashcards) {
    if (seenCard.has(norm(c.front))) continue;
    flashcards.push({ ...c, id: nextId++ });
  }
  const merged: Store = {
    // A completed personalization always wins; otherwise fill blanks
    // from either side so a skipped/incomplete profile never erases
    // answers the student already gave (they'll be prompted to finish).
    profile: (() => {
      const full = (x: Profile) => Boolean(x.name?.trim() && x.grade && x.subject && x.style && x.goal);
      if (full(r.profile)) return r.profile;
      if (full(guest.profile)) return guest.profile;
      const base = r.profile.onboarded ? r.profile : guest.profile;
      const other = base === r.profile ? guest.profile : r.profile;
      return {
        name: base.name || other.name, grade: base.grade || other.grade,
        subject: base.subject || other.subject, style: base.style || other.style,
        goal: base.goal || other.goal, essayLevel: base.essayLevel || other.essayLevel,
        onboarded: base.onboarded || other.onboarded,
      };
    })(),
    settings: r.settings,
    // Pro wins over free (a preview turned on anywhere follows the
    // student); newest study plan wins; photo usage takes the max
    // for today so switching devices can't reset the free limit.
    plan: (() => {
      const rp = normalizePlan(r.plan), gp = normalizePlan(guest.plan);
      const base = rp.tier === "pro" ? rp : gp.tier === "pro" ? gp : rp;
      return { ...base, waitlistAt: base.waitlistAt || rp.waitlistAt || gp.waitlistAt };
    })(),
    studyPlan: (() => {
      const a = r.studyPlan, b = guest.studyPlan;
      if (!a) return b ?? null; if (!b) return a;
      return (a.createdAt >= b.createdAt ? a : b);
    })(),
    usage: (() => {
      const today = localDayKey(new Date());
      const ru = r.usage?.photoDate === today ? r.usage.photosToday : 0;
      const gu = guest.usage?.photoDate === today ? guest.usage.photosToday : 0;
      return { photoDate: today, photosToday: Math.max(ru, gu) };
    })(),
    conversations, flashcards, nextId,
    studyLog: mergeStudyLogs(r.studyLog, guest.studyLog),
    studyBackfillV1: Boolean(r.studyBackfillV1 || guest.studyBackfillV1),
  };
  save(merged, false);
  return merged;
}
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const cardOut = (c: Store["flashcards"][number]): Flashcard => {
  const { lastReviewedAt: _ignored, ...rest } = c; return rest;
};

function insertCards(s0: Store, drafts: { front: string; back: string; topic: string }[], dueAt: Date): number {
  const s = ensureLog(s0); // before pushing, so backfill can't double-count new cards
  const seen = new Set(s.flashcards.map((c) => norm(c.front)));
  let created = 0;
  for (const d of drafts ?? []) {
    if (!d?.front || !d?.back) continue;
    const key = norm(d.front);
    if (seen.has(key)) continue;
    seen.add(key);
    s.flashcards.push({
      id: s.nextId++, front: d.front.trim(), back: d.back.trim(),
      topic: (d.topic || "General").trim() || "General",
      dueAt: dueAt.toISOString(), intervalDays: 0, reviews: 0, goodCount: 0, againCount: 0,
      createdAt: new Date().toISOString(), lastReviewedAt: null,
    });
    created += 1;
  }
  if (created > 0) dayOf(s, localDayKey(new Date())).cardsCreated += created;
  return created;
}

export async function fileToBase64(blob: Blob): Promise<{ dataBase64: string; mimeType: string }> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return { dataBase64: btoa(bin), mimeType: blob.type || "image/jpeg" };
}

async function callChatOnce(payload: unknown): Promise<any> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60000);
  try {
    const res = await fetch("/api/chat", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify(payload), signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`chat ${res.status}`);
    return await res.json();
  } finally { clearTimeout(timer); }
}
// Auto-retry once before ever showing an error: free-tier Gemini can
// hiccup (429/503/timeout), and one quiet retry fixes most of it.
async function callChat(payload: unknown): Promise<any> {
  try { return await callChatOnce(payload); }
  catch {
    await new Promise((r) => setTimeout(r, 1400));
    return callChatOnce(payload);
  }
}

/* Weak spots (Pro memory): topics where checks went wrong/close,
   cards keep coming back "Again", or reviews are piling up. Purely
   derived from the student's own desk — nothing leaves the device
   except the short topic names Zion is told to revisit. */
export function computeWeakSpots(s: Store): WeakSpot[] {
  type Agg = { topic: string; incorrect: number; partial: number; correct: number; due: number; again: number; lessons: number };
  const byKey = new Map<string, Agg>();
  const now = Date.now();
  const ensure = (name: string): Agg => {
    const key = norm(name) || "general";
    let a = byKey.get(key);
    if (!a) { a = { topic: name.trim() || "General", incorrect: 0, partial: 0, correct: 0, due: 0, again: 0, lessons: 0 }; byKey.set(key, a); }
    return a;
  };
  for (const c of s.conversations) for (const m of c.messages) {
    if (m.role !== "zion") continue;
    const title = m.topic ?? m.board?.title;
    if (!title || (!m.board && !m.checkResult)) continue;
    const a = ensure(title);
    if (m.board) a.lessons += 1;
    if (m.checkResult === "incorrect") a.incorrect += 1;
    if (m.checkResult === "partial") a.partial += 1;
    if (m.checkResult === "correct") a.correct += 1;
  }
  for (const c of s.flashcards) {
    const a = ensure(c.topic);
    if (Date.parse(c.dueAt) <= now) a.due += 1;
    a.again += c.againCount;
  }
  return [...byKey.values()]
    .map((a) => {
      const score = a.incorrect * 3 + a.partial * 1.5 + a.again * 1.2 + Math.min(a.due, 8) * 0.6 - a.correct * 0.4;
      const bits: string[] = [];
      if (a.incorrect) bits.push(`${a.incorrect} check${a.incorrect === 1 ? "" : "s"} to revisit`);
      if (a.partial) bits.push(`${a.partial} close call${a.partial === 1 ? "" : "s"}`);
      if (a.again) bits.push(`${a.again} card${a.again === 1 ? "" : "s"} marked Again`);
      if (a.due) bits.push(`${a.due} card${a.due === 1 ? "" : "s"} due`);
      return {
        topic: a.topic, score: Math.round(score * 10) / 10,
        reason: bits.join(" · ") || "Needs another look",
        nextStep: a.due >= 3 ? "Review the due cards, then one fresh practice question"
          : a.incorrect ? "Re-teach the missed step, then try a twin problem"
          : "One short practice question to lock it in",
        checksIncorrect: a.incorrect, checksPartial: a.partial,
        cardsDue: a.due, againCount: a.again,
      };
    })
    .filter((w) => w.score > 0.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}

export const api = {
  async getState(_args: Record<string, never>) {
    const s = ensureLog(load());
    const now = Date.now();
    const days = [...new Set([
      ...Object.values(s.studyLog).filter((d) => daySeconds(d) > 0 || d.questions > 0 || d.cardsReviewed > 0).map((d) => d.date),
      ...s.conversations.flatMap((c) => c.messages.filter((m) => m.role === "user")
        .map((m) => localDayKey(new Date(m.createdAt)))),
    ])].sort();
    return {
      profile: s.profile, settings: s.settings,
      conversations: [...s.conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 60)
        .map((c) => ({ id: c.id, mode: c.mode, title: c.title, updatedAt: c.updatedAt, messageCount: c.messages.length })),
      studyDays: days,
      cardsDue: s.flashcards.filter((c) => Date.parse(c.dueAt) <= now).length,
      cardsTotal: s.flashcards.length,
      plan: normalizePlan(s.plan),
      studyPlan: s.studyPlan ?? null,
      weakSpots: computeWeakSpots(s),
      photosToday: s.usage?.photoDate === localDayKey(new Date()) ? s.usage.photosToday : 0,
      freePhotosPerDay: FREE_PHOTOS_PER_DAY,
    };
  },
  async saveProfile(p: Profile) { const s = load(); s.profile = p; save(s); return { profile: s.profile }; },
  async saveSettings(next: Settings) { const s = load(); s.settings = next; save(s); return { settings: s.settings }; },
  async savePlan(plan: Plan) { const s = load(); s.plan = normalizePlan(plan); save(s); return { plan: s.plan }; },
  async saveStudyPlan(plan: StudyPlan | null) { const s = load(); s.studyPlan = plan; save(s); return { studyPlan: s.studyPlan }; },
  async togglePlanTask(args: { date: string; taskId: string }) {
    const s = load();
    if (s.studyPlan) {
      s.studyPlan = {
        ...s.studyPlan,
        days: s.studyPlan.days.map((d) => d.date !== args.date ? d : {
          ...d, tasks: d.tasks.map((t) => t.id === args.taskId ? { ...t, done: !t.done } : t),
        }),
      };
      save(s);
    }
    return { studyPlan: s.studyPlan };
  },
  async getConversation(args: { id: number }) {
    const c = load().conversations.find((x) => x.id === args.id);
    if (!c) return { conversation: null, messages: [] as Message[] };
    return { conversation: { id: c.id, mode: c.mode, title: c.title }, messages: c.messages };
  },
  async deleteConversation(args: { id: number }) {
    const s = load(); s.conversations = s.conversations.filter((c) => c.id !== args.id); save(s);
    return { ok: true };
  },
  async sendMessage(args: {
    conversationId: number | null; mode: "work" | "chat"; text: string;
    image: { dataBase64: string; mimeType: string; filename?: string } | null;
    essayLevel?: string; essayConfirmed?: boolean;
    proContext?: { exam?: string; voice?: boolean } | null;
  }) {
    const s = ensureLog(load());
    // Level picked in the essay popup: remember it in the profile
    // (local + Supabase sync) AND use it for THIS answer, even if the
    // profile save has not landed yet.
    if (args.essayLevel && ["Regular", "Honors", "AP", "Dual Credit", "College"].includes(args.essayLevel)) {
      s.profile = { ...s.profile, essayLevel: args.essayLevel as EssayLevel };
    }
    let conv = args.conversationId != null ? s.conversations.find((c) => c.id === args.conversationId) : undefined;
    const mode = conv?.mode ?? args.mode;
    if (!conv) {
      conv = {
        id: s.nextId++, mode,
        title: args.text.length > 52 ? `${args.text.slice(0, 52)}…` : args.text,
        updatedAt: new Date().toISOString(), messages: [],
      };
      s.conversations.push(conv);
    }
    const imageUrl = args.image && args.image.dataBase64.length < 900_000
      ? `data:${args.image.mimeType};base64,${args.image.dataBase64}` : null;
    const userMessage: Message = {
      id: s.nextId++, role: "user", text: args.text, board: null, checkQuestion: null,
      verifyHint: null, topic: null, checkResult: null, flashcardsSaved: 0,
      imageUrl, createdAt: new Date().toISOString(), chatImage: null,
    };
    const history = conv.messages.slice(-20).map((m) => ({
      role: m.role, text: m.text, checkQuestion: m.checkQuestion, hasPhoto: !!m.imageUrl,
      // Last image subject, so "show me an image" inherits it server-side.
      topic: m.topic, chatImageCaption: m.chatImage?.caption || m.chatImage?.photos?.[0]?.caption || null,
    }));
    conv.messages.push(userMessage);
    conv.updatedAt = new Date().toISOString();
    dayOf(s, localDayKey(new Date())).questions += 1;
    if (args.image) {
      const today = localDayKey(new Date());
      s.usage = s.usage?.photoDate === today
        ? { photoDate: today, photosToday: s.usage.photosToday + 1 }
        : { photoDate: today, photosToday: 1 };
    }
    save(s);
    try {
      const out = await callChat({
        mode, text: args.text, profile: s.profile, history, image: args.image,
        essayAsk: !!args.essayConfirmed,
        plan: normalizePlan(s.plan).tier,
        proContext: {
          exam: args.proContext?.exam ? String(args.proContext.exam).slice(0, 240) : undefined,
          voice: args.proContext?.voice === true,
          weakSpots: normalizePlan(s.plan).tier === "pro"
            ? computeWeakSpots(s).slice(0, 5).map((w) => w.topic.slice(0, 60)) : [],
          studyFocus: s.studyPlan ? `${s.studyPlan.subject} — ${s.studyPlan.goal}`.slice(0, 160) : undefined,
        },
      });
      const z = out?.zion ?? {};
      const board: Board | null = mode === "chat" ? null : (z.board ?? null);
      const zionMessage: Message = {
        id: s.nextId++, role: "zion", text: String(z.reply || "I'm here. Tell me a little more."),
        board, checkQuestion: mode === "chat" ? null : (z.checkQuestion ?? null),
        verifyHint: z.verifyHint ?? null,
        topic: z.topic ?? board?.title ?? null,
        checkResult: mode === "chat" ? null : (z.checkResult ?? null),
        flashcardsSaved: 0, imageUrl: null, createdAt: new Date().toISOString(),
        chatImage: mode === "chat" && z.chatImage &&
          ((Array.isArray(z.chatImage.photos) && z.chatImage.photos.some((ph: any) => ph?.url)) ||
            z.chatImage.photo?.url || z.chatImage.diagram)
          ? (() => {
              const photos = (Array.isArray(z.chatImage.photos) ? z.chatImage.photos : [])
                .filter((ph: any) => ph?.url).slice(0, 4);
              if (!photos.length && z.chatImage.photo?.url) photos.push(z.chatImage.photo);
              return {
                photo: photos[0] ?? null,
                photos,
                diagram: z.chatImage.diagram ?? null,
                caption: String(z.chatImage.caption || ""), description: String(z.chatImage.description || ""), question: String(z.chatImage.question || ""),
              };
            })()
          : null,
      };
      if (mode === "work" && Array.isArray(z.flashcards) && z.flashcards.length) {
        zionMessage.flashcardsSaved = insertCards(s, z.flashcards.slice(0, 3), new Date(Date.now() + 3 * 3600_000));
      }
      conv.messages.push(zionMessage);
      conv.updatedAt = new Date().toISOString();
      if (zionMessage.topic) {
        const d = dayOf(s, localDayKey(new Date()));
        bump(d.topics, zionMessage.topic);
        bump(d.subjects, subjectFor(zionMessage.topic, board));
      }
      save(s);
      return { conversationId: conv.id, userMessage, zionMessage, error: null as string | null };
    } catch {
      return {
        conversationId: conv.id, userMessage, zionMessage: null as Message | null,
        error: args.image
          ? "Zion couldn't read that photo, even after retrying automatically. Your photo is saved here — send it again in a moment, or try a clearer, closer photo."
          : "Zion couldn't answer, even after retrying automatically. Your message is saved — send it again in a moment and he should pick it up.",
      };
    }
  },
  async getFlashcards(_args: Record<string, never>) {
    const s = load(); const now = Date.now();
    const cards = [...s.flashcards].sort((a, b) => a.dueAt.localeCompare(b.dueAt) || a.id - b.id).slice(0, 500);
    return { cards: cards.map(cardOut), dueCount: cards.filter((c) => Date.parse(c.dueAt) <= now).length, total: s.flashcards.length };
  },
  async reviewFlashcard(args: { id: number; grade: "again" | "good" }) {
    const s = ensureLog(load()); // before mutating, so backfill can't double-count
    const card = s.flashcards.find((c) => c.id === args.id);
    if (!card) return { card: null as Flashcard | null };
    const now = new Date();
    if (args.grade === "again") { card.intervalDays = 0; card.dueAt = new Date(now.getTime() + 10 * 60_000).toISOString(); }
    else {
      const steps = [1, 3, 7, 14, 30, 60];
      card.intervalDays = steps.find((x) => x > card.intervalDays) ?? 60;
      card.dueAt = new Date(now.getTime() + card.intervalDays * 86400_000).toISOString();
    }
    card.reviews += 1;
    if (args.grade === "good") card.goodCount += 1; else card.againCount += 1;
    card.lastReviewedAt = now.toISOString();
    dayOf(s, localDayKey(now)).cardsReviewed += 1;
    save(s);
    return { card: cardOut(card) };
  },
  async addFlashcard(args: { front: string; back: string; topic: string }) {
    const s = load();
    const dupe = s.flashcards.find((c) => norm(c.front) === norm(args.front));
    if (dupe) return { card: cardOut(dupe), created: false };
    insertCards(s, [{ front: args.front, back: args.back, topic: args.topic || "General" }], new Date());
    save(s);
    return { card: cardOut(s.flashcards[s.flashcards.length - 1]!), created: true };
  },
  async deleteFlashcard(args: { id: number }) {
    const s = load(); s.flashcards = s.flashcards.filter((c) => c.id !== args.id); save(s);
    return { ok: true };
  },
  async generateFlashcards(args: { conversationId: number }) {
    const s = load();
    const conv = s.conversations.find((c) => c.id === args.conversationId);
    const teachable = (conv?.messages ?? []).filter((m) => m.role === "zion" && (m.board || m.checkQuestion));
    if (!teachable.length) return { created: 0, error: "That chat doesn't have a lesson to turn into cards yet. Ask Zion to teach something first." };
    const source = teachable.slice(-8).map((m) => `Zion: ${m.text}${m.board ? `\nBoard: ${m.board.title}${m.board.keyIdea ? ` — ${m.board.keyIdea}` : ""}\n${(m.board.steps ?? []).map((x: any, i: number) => `- Step ${i + 1}: ${x.caption ?? x.label ?? x.diagram ?? ""}${x.detail ? ` — ${x.detail}` : ""}`).join("\n")}${m.board.center?.length ? `\nWorked lines:\n${m.board.center.join("\n")}` : m.board.equation ? `\n${m.board.equation}` : ""}` : ""}`).join("\n\n");
    try {
      const out = await callChat({ task: "flashcards", source, plan: normalizePlan(s.plan).tier });
      const created = insertCards(s, (out?.cards ?? []).slice(0, 8), new Date());
      save(s);
      return { created, error: created === 0 ? "Those cards already exist in your deck — nothing new to add." : null as string | null };
    } catch { return { created: 0, error: "Zion couldn't make cards, even after retrying. Try again in a moment." }; }
  },
  async getProgress(_args: Record<string, never>) {
    const s = ensureLog(load()); const now = Date.now();
    type Agg = { topic: string; lessons: number; checksCorrect: number; checksPartial: number; checksIncorrect: number; cardsTotal: number; cardsDue: number; cardsStrong: number; lastMs: number };
    const byKey = new Map<string, Agg>();
    const ensure = (name: string): Agg => {
      const key = norm(name) || "general";
      let a = byKey.get(key);
      if (!a) { a = { topic: name.trim() || "General", lessons: 0, checksCorrect: 0, checksPartial: 0, checksIncorrect: 0, cardsTotal: 0, cardsDue: 0, cardsStrong: 0, lastMs: 0 }; byKey.set(key, a); }
      return a;
    };
    for (const c of s.conversations) for (const m of c.messages) {
      if (m.role !== "zion") continue;
      const title = m.topic ?? m.board?.title;
      if (!title || (!m.board && !m.checkResult)) continue; // chat topics feed recaps, not mastery
      const a = ensure(title);
      if (m.board) a.lessons += 1;
      if (m.checkResult === "correct") a.checksCorrect += 1;
      if (m.checkResult === "partial") a.checksPartial += 1;
      if (m.checkResult === "incorrect") a.checksIncorrect += 1;
      a.lastMs = Math.max(a.lastMs, Date.parse(m.createdAt) || 0);
    }
    for (const c of s.flashcards) {
      const a = ensure(c.topic);
      a.cardsTotal += 1;
      if (Date.parse(c.dueAt) <= now) a.cardsDue += 1;
      if (c.intervalDays >= 7) a.cardsStrong += 1;
      a.lastMs = Math.max(a.lastMs, Date.parse(c.createdAt) || 0, c.lastReviewedAt ? Date.parse(c.lastReviewedAt) : 0);
    }
    const topics = [...byKey.values()].sort((a, b) => b.lastMs - a.lastMs).map((a) => ({
      topic: a.topic, lessons: a.lessons, checksCorrect: a.checksCorrect, checksPartial: a.checksPartial,
      checksIncorrect: a.checksIncorrect, cardsTotal: a.cardsTotal, cardsDue: a.cardsDue, cardsStrong: a.cardsStrong,
      lastAt: new Date(a.lastMs || now).toISOString(),
    }));
    return {
      topics,
      weakSpots: computeWeakSpots(s),
      totals: {
        lessons: topics.reduce((n, t) => n + t.lessons, 0),
        checksAnswered: topics.reduce((n, t) => n + t.checksCorrect + t.checksPartial + t.checksIncorrect, 0),
        checksCorrect: topics.reduce((n, t) => n + t.checksCorrect, 0),
        cardsTotal: s.flashcards.length,
        cardsDue: s.flashcards.filter((c) => Date.parse(c.dueAt) <= now).length,
        cardsStrong: s.flashcards.filter((c) => c.intervalDays >= 7).length,
      },
      recaps: {
        week: buildRecap(s, "week"),
        month: buildRecap(s, "month"),
        year: buildRecap(s, "year"),
      },
    };
  },
};

export type ApiResponse<T, K extends keyof T> = T[K] extends (...a: any[]) => Promise<infer R> ? R : never;
