// Public Quiet Desk data layer (guest v1).
// The UI (App.tsx / landscape.tsx / whiteboard.tsx / theme.css) is copied
// verbatim from the Muse Space. Only this file differs: profile, settings,
// conversations, flashcards, progress and streak persist in localStorage on
// the student's own device (no accounts yet), and Zion is reached through
// the /api/chat serverless function, which calls Gemini server-side.

export type DiagramKind = "plant" | "flow" | "cycle" | "compare" | "steps" | "arena" | "brain" | "atom" | "cell" | "graph" | "triangle" | "fraction" | "money" | "soccer" | "music" | "computer" | "scale" | "magnet" | "volcano" | "dna" | "keyboard" | "clock" | "wave" | "microscope" | "eye" | "car" | "pyramid" | "chess" | "basketball" | "fish" | "weather" | "sun" | "apple" | "droplet" | "book" | "rocket" | "heart" | "globe" | "person" | "signal" | "vessel" | "vesselopen" | "heartpump" | "lung" | "muscle" | "bone" | "bulb" | "gear" | "target" | "stairs" | "shield" | "spark" | "athlete" | "scientist" | "leader" | "artist" | "soldier" | "landmark" | "dog" | "cat" | "bird" | "horse" | "panda";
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
export type BoardStep = { diagram: DiagramKind; caption: string };
/* Free real photos for portrait boards / chat cards, from
   Wikipedia/Wikimedia Commons (openly licensed): 2-4 subjects the
   reply mentions (main first), each with its own caption and tiny
   credit/license under it. photo = photos[0] for backward compat
   with older stored boards/messages that only carry one. */
export type BoardPhoto = { url: string; credit: string; license: string; sourceUrl: string; caption?: string };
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
export type Board = {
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
export type ChatImage = { photo: BoardPhoto | null; photos?: BoardPhoto[]; diagram: DiagramKind | null; caption: string };
export type Profile = { name: string; grade: string; subject: string; style: string; goal: string; onboarded: boolean };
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
type Store = {
  profile: Profile; settings: Settings; conversations: Conversation[];
  flashcards: (Flashcard & { lastReviewedAt: string | null })[]; nextId: number;
};

const KEY = "quiet-desk-v1";
const emptyStore = (): Store => ({
  profile: { name: "", grade: "", subject: "", style: "", goal: "", onboarded: false },
  settings: { theme: "auto", focusMode: false, quietMode: false, showZion: true },
  conversations: [], flashcards: [], nextId: 1,
});
function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyStore();
    return { ...emptyStore(), ...(JSON.parse(raw) as Store) };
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

/* ---- Supabase sync payload: the whole per-student store as one
   jsonb row (profile/settings/conversations/flashcards; progress +
   streak derive from those). ---- */
export type UserData = Store;
export function exportUserData(): UserData { return load(); }
export function importUserData(remote: Partial<UserData> | null): UserData {
  const guest = load();
  if (!remote || typeof remote !== "object") return guest;
  const r: Store = { ...emptyStore(), ...(remote as Store) };
  const guestHasData = guest.conversations.length > 0 || guest.flashcards.length > 0 || guest.profile.onboarded;
  const remoteHasData = r.conversations.length > 0 || r.flashcards.length > 0 || r.profile.onboarded;
  if (!guestHasData) { save(r, false); return r; }
  if (!remoteHasData) return guest; // first login: guest data becomes the account's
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
    profile: r.profile.onboarded ? r.profile : guest.profile,
    settings: r.settings,
    conversations, flashcards, nextId,
  };
  save(merged, false);
  return merged;
}
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
const cardOut = (c: Store["flashcards"][number]): Flashcard => {
  const { lastReviewedAt: _ignored, ...rest } = c; return rest;
};

function insertCards(s: Store, drafts: { front: string; back: string; topic: string }[], dueAt: Date): number {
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

export const api = {
  async getState(_args: Record<string, never>) {
    const s = load();
    const now = Date.now();
    const days = [...new Set(s.conversations.flatMap((c) =>
      c.messages.filter((m) => m.role === "user").map((m) => m.createdAt.slice(0, 10))))].sort();
    return {
      profile: s.profile, settings: s.settings,
      conversations: [...s.conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 60)
        .map((c) => ({ id: c.id, mode: c.mode, title: c.title, updatedAt: c.updatedAt, messageCount: c.messages.length })),
      studyDays: days,
      cardsDue: s.flashcards.filter((c) => Date.parse(c.dueAt) <= now).length,
      cardsTotal: s.flashcards.length,
    };
  },
  async saveProfile(p: Profile) { const s = load(); s.profile = p; save(s); return { profile: s.profile }; },
  async saveSettings(next: Settings) { const s = load(); s.settings = next; save(s); return { settings: s.settings }; },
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
  }) {
    const s = load();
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
    save(s);
    try {
      const out = await callChat({ mode, text: args.text, profile: s.profile, history, image: args.image });
      const z = out?.zion ?? {};
      const board: Board | null = mode === "chat" ? null : (z.board ?? null);
      const zionMessage: Message = {
        id: s.nextId++, role: "zion", text: String(z.reply || "I'm here. Tell me a little more."),
        board, checkQuestion: mode === "chat" ? null : (z.checkQuestion ?? null),
        verifyHint: z.verifyHint ?? null,
        topic: mode === "chat" ? null : (z.topic ?? board?.title ?? null),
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
                caption: String(z.chatImage.caption || ""),
              };
            })()
          : null,
      };
      if (mode === "work" && Array.isArray(z.flashcards) && z.flashcards.length) {
        zionMessage.flashcardsSaved = insertCards(s, z.flashcards.slice(0, 3), new Date(Date.now() + 3 * 3600_000));
      }
      conv.messages.push(zionMessage);
      conv.updatedAt = new Date().toISOString();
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
    const s = load(); const card = s.flashcards.find((c) => c.id === args.id);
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
      const out = await callChat({ task: "flashcards", source });
      const created = insertCards(s, (out?.cards ?? []).slice(0, 8), new Date());
      save(s);
      return { created, error: created === 0 ? "Those cards already exist in your deck — nothing new to add." : null as string | null };
    } catch { return { created: 0, error: "Zion couldn't make cards, even after retrying. Try again in a moment." }; }
  },
  async getProgress(_args: Record<string, never>) {
    const s = load(); const now = Date.now();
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
      if (!title) continue;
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
      totals: {
        lessons: topics.reduce((n, t) => n + t.lessons, 0),
        checksAnswered: topics.reduce((n, t) => n + t.checksCorrect + t.checksPartial + t.checksIncorrect, 0),
        checksCorrect: topics.reduce((n, t) => n + t.checksCorrect, 0),
        cardsTotal: s.flashcards.length,
        cardsDue: s.flashcards.filter((c) => Date.parse(c.dueAt) <= now).length,
        cardsStrong: s.flashcards.filter((c) => c.intervalDays >= 7).length,
      },
    };
  },
};

export type ApiResponse<T, K extends keyof T> = T[K] extends (...a: any[]) => Promise<infer R> ? R : never;
