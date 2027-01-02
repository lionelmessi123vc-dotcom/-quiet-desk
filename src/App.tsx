import {
  memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, clearLocalData, exportUserData, fileToBase64, flushStudySync, localDayKey, recordStudySeconds, subjectFor, type ApiResponse, type Recap, type RecapPeriod } from "./api";
import {
  deleteSyncedData, getAccountState, initAccounts, onAccountChange, signIn, signOut, signUp, type AccountState,
} from "./supabase";
import { Landscape } from "./landscape";
import { detectEssayAsk } from "./essayDetect";
import { Paywall, ProBadge, ProHub, VoiceCall, type ProFeature } from "./pro";
import { track, trackPageview } from "./analytics";
import { Whiteboard, EmptyBoard, SketchingBoard, ChatDrawing, MathText, type Board, type QuizAnswerState } from "./whiteboard";

type Mode = "work" | "chat";
type Msg = ApiResponse<typeof api, "getConversation">["messages"][number];
type Profile = ApiResponse<typeof api, "getState">["profile"];
type Settings = ApiResponse<typeof api, "getState">["settings"];
type Flashcard = ApiResponse<typeof api, "getFlashcards">["cards"][number];
type Attachment = { dataBase64: string; mimeType: string; filename: string; previewUrl: string };

/* ---------------- little drawn marks ---------------- */

export function SproutMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 42 C23 32 25 24 24 15" fill="none" stroke="#2e7d4f" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M24 24 C15 22 9 16 8 7 C17 8 23 13 24 24 Z" fill="#5cb877" />
      <path d="M24 18 C32 15 37 9 38 1 C30 3 25 8 24 18 Z" fill="#2e7d4f" />
      <path d="M12 43 Q24 39 36 43" fill="none" stroke="#8a5a3b" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function ZionAvatar({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Zion" className="shrink-0">
      <path d="M32 12 C31 7 33 3 37 1 C38 6 36 10 32 12 Z" fill="#5cb877" />
      <rect x="10" y="13" width="44" height="38" rx="15" fill="#dcefe0" stroke="#2e7d4f" strokeWidth="2.6" />
      <circle cx="24" cy="31" r="3.4" fill="#22302a" />
      <circle cx="40" cy="31" r="3.4" fill="#22302a" />
      <path d="M25 41 Q32 47 39 41" fill="none" stroke="#22302a" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="17" cy="39" r="3.4" fill="#f6a8c1" opacity="0.8" />
      <circle cx="47" cy="39" r="3.4" fill="#f6a8c1" opacity="0.8" />
      <rect x="24" y="53" width="16" height="6" rx="3" fill="#2e7d4f" />
    </svg>
  );
}

function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const I = {
  menu: "M4 7h16M4 12h16M4 17h16",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  moon: "M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5Z",
  send: "M12 19V5M5 12l7-7 7 7",
  mic: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5 11a7 7 0 0 0 14 0M12 18v3",
  plus: "M12 5v14M5 12h14",
  x: "M6 6l12 12M18 6L6 18",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  board: "M3 4h18v12H3zM12 16v3M8 21h8M7 12l3.5-4 3 2.5L17 6",
  chat: "M21 12a8 8 0 0 1-8 8H4l2.2-2.8A8 8 0 1 1 21 12Z",
  check: "M4 12.5l5 5L20 6.5",
  home: "M4 11l8-7 8 7M6 9.5V20h12V9.5",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1",
  camera: "M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  cards: "M5 4h13a1 1 0 0 1 1 1v13M3 8a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8ZM7 12h6M7 16h4",
  chart: "M4 20V10M10 20V4M16 20v-8M22 20H2",
  back: "M15 5l-7 7 7 7",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.8.3-.9 1-.9 1.7M12 17h.01",
  flame: "M12 3c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5-.3 1.2-1 2-2 2.5C13.6 7.6 13 5 12 3Z",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.2-1.1 2.1h-4.8c-.1-.9-.4-1.6-1.1-2.1A6 6 0 0 1 12 3Z",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM12 13.2a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z",
};

/* Help row under Zion's newest teaching reply: one tap sends a clear
   follow-up so a stuck student never has to type "I don't get it".
   The sent wording is what Zion's prompt keys on (api/chat.js). */
type HelpKind = "still" | "example" | "quiz";
const HELP_TEXT: Record<HelpKind, string> = {
  still: "Still don't understand — can you explain it a simpler, different way, in smaller steps with a real-life example? Check where I'm getting lost.",
  example: "Give me an example — a real-life one, worked through step by step.",
  quiz: "Quiz me on this — one question at a time, and wait for my answer.",
};
const HELP_PILLS: { kind: HelpKind; label: string; icon: string; aria: string }[] = [
  { kind: "still", label: "Still don't understand?", icon: I.help, aria: "Still don't understand? Ask Zion to explain it a simpler, different way" },
  { kind: "example", label: "Give me an example", icon: I.bulb, aria: "Ask Zion for a real-life example, step by step" },
  { kind: "quiz", label: "Quiz me", icon: I.target, aria: "Ask Zion to quiz you, one question at a time" },
];

/* ---------------- loading: the sprout film ---------------- */

function Loader({ done }: { done: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t1 = setTimeout(() => setLeaving(true), reduced ? 250 : 1380);
    const t2 = setTimeout(done, reduced ? 450 : 1920);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [done]);
  const leaf = (delay: number, origin: string): CSSProperties => ({
    transformBox: "fill-box", transformOrigin: origin, opacity: 0,
    animation: `qd-leaf-unfurl .62s cubic-bezier(.22,.8,.3,1) ${delay}s forwards`,
  });
  return (
    <div
      aria-label="Quiet Desk is opening"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{
        background: "radial-gradient(ellipse 70% 55% at 50% 44%, #fffdf2 0%, #f7f2e7 62%, #efe6d2 100%)",
        opacity: leaving ? 0 : 1,
        transform: leaving ? "scale(1.035)" : "scale(1)",
        transition: "opacity .6s ease, transform .6s ease",
        pointerEvents: leaving ? "none" : "auto",
      }}
    >
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[78%] h-16 w-16 -translate-x-1/2 rounded-full border-2 border-[#b9d8a8]"
          style={{ animation: "qd-ripple .9s ease-out 1.02s both" }}
        />
        <svg width="190" height="220" viewBox="0 0 190 220" aria-hidden="true">
          <path d="M38 196 Q95 186 152 196" fill="none" stroke="#8a5a3b" strokeWidth="4" strokeLinecap="round"
            className="qd-draw-path" style={{ "--len": 130, "--dur": ".5s", "--delay": ".05s" } as CSSProperties} />
          <path d="M95 194 C90 150 100 112 95 70" fill="none" stroke="#2e7d4f" strokeWidth="5" strokeLinecap="round"
            className="qd-draw-path" style={{ "--len": 140, "--dur": ".65s", "--delay": ".2s" } as CSSProperties} />
          <g style={leaf(0.4, "100% 100%")}>
            <path d="M94 128 C62 124 42 104 38 74 C70 78 90 98 94 128 Z" fill="#5cb877" />
            <path d="M92 124 C76 108 58 92 42 78" fill="none" stroke="#2e7d4f" strokeWidth="2.6" strokeLinecap="round" />
          </g>
          <g style={leaf(0.62, "0% 100%")}>
            <path d="M96 104 C128 100 148 80 152 50 C120 54 100 74 96 104 Z" fill="#7fc98a" />
            <path d="M98 100 C114 84 132 68 148 54" fill="none" stroke="#2e7d4f" strokeWidth="2.6" strokeLinecap="round" />
          </g>
          <g style={leaf(0.84, "50% 100%")}>
            <path d="M95 74 C80 56 78 38 86 20 C100 34 102 56 95 74 Z" fill="#4da866" />
          </g>
          {[0, 72, 144, 216, 288].map((a, i) => {
            const rad = (a * Math.PI) / 180;
            const cx = 95 + Math.cos(rad) * 17;
            const cy = 44 + Math.sin(rad) * 17;
            return (
              <ellipse key={a} cx={cx} cy={cy} rx="14" ry="10.5" fill="#f6a8c1"
                transform={`rotate(${a} ${cx} ${cy})`}
                style={{
                  transformBox: "fill-box", transformOrigin: "center", opacity: 0,
                  animation: `qd-petal .5s cubic-bezier(.22,.8,.3,1) ${1.02 + i * 0.08}s forwards`,
                }} />
            );
          })}
          <circle cx="95" cy="44" r="10" fill="#ffd94d"
            style={{ transformBox: "fill-box", transformOrigin: "center", opacity: 0, animation: "qd-petal .45s ease-out 1.38s forwards" }} />
        </svg>
      </div>
      <div className="mt-2 font-[family-name:var(--font-serif)] text-3xl font-medium tracking-tight text-[#2f4a3a]" aria-hidden="true">
        {"Quiet Desk.".split("").map((ch, i) => (
          <span key={i} className="inline-block" style={{ opacity: 0, animation: `qd-letter-in .45s ease-out ${0.78 + i * 0.04}s forwards` }}>
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- composer ---------------- */

function Composer({
  value, setValue, onSend, placeholder, autoFocus, busy, compact, attachment, onPhotoClick, onRemovePhoto,
}: {
  value: string; setValue: (v: string) => void; onSend: () => void;
  placeholder: string; autoFocus?: boolean; busy?: boolean; compact?: boolean;
  attachment: Attachment | null; onPhotoClick: () => void; onRemovePhoto: () => void;
}) {
  const [focused, setFocused] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const speechSupported = typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const dictate = () => {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? "";
      if (text) setValue(value ? `${value} ${text}` : text);
      ref.current?.focus();
    };
    rec.start();
  };

  const canSend = Boolean(value.trim() || attachment);
  return (
    <form
      className="glass qd-liquid flex w-full flex-col gap-2 rounded-[26px] p-2 pl-4"
      style={{
        transform: focused ? "translateY(-2px)" : "none",
        boxShadow: focused
          ? "0 2px 6px rgba(6,16,11,.18), 0 14px 32px rgba(6,16,11,.22), 0 0 0 3px rgba(110,200,145,.5), inset 0 1px 0 rgba(255,255,255,.8)"
          : undefined,
      }}
      onSubmit={(e: FormEvent) => { e.preventDefault(); if (canSend && !busy) onSend(); }}
    >
      {attachment && (
        <div className="qd-fade-rise flex items-center gap-3 pt-1">
          <img src={attachment.previewUrl} alt="Photo you attached for Zion" className="h-14 w-14 shrink-0 rounded-xl object-cover shadow" />
          <span className="min-w-0 flex-1 text-left">
            <span className="block truncate text-sm font-medium text-[var(--text)]">{attachment.filename}</span>
            <span className="block text-[13px] text-[var(--dim)]">Zion will read this photo. Add a question, or just send.</span>
          </span>
          <button type="button" onClick={onRemovePhoto} aria-label="Remove attached photo"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)] transition hover:text-[var(--text)] active:scale-95">
            <Icon d={I.x} size={18} />
          </button>
        </div>
      )}
      <div className="flex w-full items-end gap-1.5">
      <button
        type="button" data-tour="photo" onClick={onPhotoClick} aria-label="Attach a photo of your notes or worksheet"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)] transition hover:bg-white/10 hover:text-[var(--text)] active:scale-95"
      >
        <Icon d={I.camera} size={21} />
      </button>
      <textarea
        ref={ref}
        data-qd-composer="true"
        aria-label="Message Zion"
        value={value}
        autoFocus={autoFocus}
        rows={compact ? 1 : 2}
        placeholder={placeholder}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (canSend && !busy) onSend();
          }
        }}
        className="qd-scroll max-h-32 min-h-[44px] min-w-0 flex-1 resize-none bg-transparent py-2 text-base text-[var(--text)] outline-none placeholder:text-[var(--dim)]"
      />
      {speechSupported && (
        <button
          type="button" onClick={dictate} aria-label="Dictate your question"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)] transition hover:bg-white/10 hover:text-[var(--text)] active:scale-95"
        >
          <Icon d={I.mic} />
        </button>
      )}
      <button
        type="submit"
        aria-label="Send message"
        disabled={!canSend || busy}
        className="qd-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[transform,opacity] duration-200 active:scale-95 disabled:pointer-events-none"
        style={{
          opacity: canSend ? 1 : 0.45,
          transform: canSend ? "scale(1)" : "scale(.88)",
        }}
      >
        <Icon d={I.send} size={19} />
      </button>
      </div>
    </form>
  );
}

type SpeechRec = {
  lang: string;
  onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  start: () => void;
};

/* ---------------- listen (opt-in TTS) ---------------- */

/* Natural free TTS: pick the best English voice the device offers
   (neural/natural/premium first), clean markdown/math into spoken
   words, natural rate/pitch, real pauses between sentences. */
function spokenText(raw: string): string {
  return raw
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[*_`#>|]/g, " ")
    .replace(/([A-Za-z0-9])²/g, "$1 squared").replace(/([A-Za-z0-9])³/g, "$1 cubed")
    .replace(/√\s*\(?([^)\s]+)\)?/g, "square root of $1")
    .replace(/π/g, " pi ").replace(/θ/g, " theta ").replace(/Δ/g, " delta ")
    .replace(/(\d+)\s*\/\s*(\d+)/g, "$1 over $2")
    .replace(/=/g, " equals ").replace(/\+/g, " plus ").replace(/×/g, " times ")
    .replace(/÷/g, " divided by ").replace(/→/g, " becomes ").replace(/≈/g, " is about ")
    .replace(/≤/g, " is at most ").replace(/≥/g, " is at least ").replace(/≠/g, " is not ")
    .replace(/(\d)\s*-\s*(\d)/g, "$1 minus $2").replace(/^-/gm, "")
    .replace(/[✓✔✗✕•·—–]/g, ", ").replace(/[^\x00-\x7F]/g, " ")
    .replace(/\s+/g, " ").trim();
}
function voiceScore(v: SpeechSynthesisVoice): number {
  const name = v.name.toLowerCase(); const lang = (v.lang || "").toLowerCase();
  if (!lang.startsWith("en")) return -100;
  let score = lang === "en-us" ? 30 : lang.startsWith("en-") ? 18 : 10;
  if (/natural|neural|premium|enhanced|wavenet|journey|studio/.test(name)) score += 60;
  // Default: warm natural woman teacher voice (V).
  if (/aria|jenny|ana|michelle|samantha|karen|moira|tessa|fiona|zira|hazel|susan|catherine|joanna|salli|kendra|kimberly|amy|emma|nicole|victoria|allison|ava|serena|female|woman/.test(name)) score += 55;
  if (/google us english/.test(name)) score += 45; // female on Chrome
  if (/microsoft (aria|jenny|ana|michelle)/.test(name)) score += 45;
  if (/guy|christopher|eric|alex|daniel|david|mark|george|male|man\b/.test(name)) score -= 45;
  if (/google/.test(name)) score += 20;
  if (/microsoft/.test(name)) score += 12;
  if (v.localService) score += 4;
  if (/compact|espeak|robot|eloquence|fred|albert|zarvox|trinoids|whisper|bad news|good news|bells|boing|bubbles|cellos|deranged|hysterical|pipe organ|superstar/.test(name)) score -= 80;
  return score;
}
function rankedVoices(): SpeechSynthesisVoice[] {
  try {
    return [...window.speechSynthesis.getVoices()]
      .filter((v) => (v.lang || "").toLowerCase().startsWith("en"))
      .sort((a, b) => voiceScore(b) - voiceScore(a));
  } catch { return []; }
}
function ListenButton({ text, onSentence }: { text: string; onSentence: (i: number) => void }) {
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceUri, setVoiceUri] = useState<string>(() => {
    try { return window.localStorage.getItem("qd-voice-uri") ?? ""; } catch { return ""; }
  });
  const timerRef = useRef<number | null>(null);
  const sentences = useMemo(() => text.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g) ?? [text], [text]);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => setVoices(rankedVoices());
    load();
    window.speechSynthesis.addEventListener?.("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", load);
  }, []);
  const stop = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    onSentence(-1);
  };
  useEffect(() => () => { window.speechSynthesis?.cancel(); }, []);
  const toggle = () => {
    if (!("speechSynthesis" in window)) return;
    if (speaking) { stop(); return; }
    window.speechSynthesis.cancel();
    const available = voices.length ? voices : rankedVoices();
    const voice = available.find((v) => v.voiceURI === voiceUri) ?? available[0];
    setSpeaking(true);
    let i = 0;
    const speakNext = () => {
      if (i >= sentences.length) { setSpeaking(false); onSentence(-1); return; }
      const clean = spokenText(sentences[i]!);
      const idx = i; i += 1;
      if (!clean) { speakNext(); return; }
      const u = new SpeechSynthesisUtterance(clean);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US";
      u.rate = 0.93; u.pitch = 0.98; u.volume = 1;
      u.onstart = () => onSentence(idx);
      u.onend = () => { timerRef.current = window.setTimeout(speakNext, /[?]$/.test(clean) ? 320 : 210); };
      u.onerror = () => { timerRef.current = window.setTimeout(speakNext, 120); };
      window.speechSynthesis.speak(u);
    };
    speakNext();
  };
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <button
        type="button" onClick={toggle}
        aria-label={speaking ? "Stop listening" : "Listen to Zion read this aloud"}
        className="glass-lite inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]"
      >
        {speaking ? (
          <span className="flex h-4 items-center gap-[3px]" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="w-[3px] rounded-full bg-[#2e7d4f]" style={{ height: 14, animation: `qd-sound-bar .7s ease-in-out ${i * 0.13}s infinite` }} />
            ))}
          </span>
        ) : (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" />
          </svg>
        )}
        {speaking ? "Stop" : "Listen"}
      </button>
      {voices.length > 1 && (
        <select aria-label="Zion's voice" value={voiceUri || voices[0]!.voiceURI}
          onChange={(e) => { setVoiceUri(e.target.value); try { window.localStorage.setItem("qd-voice-uri", e.target.value); } catch { /* session */ } if (speaking) stop(); }}
          className="glass-lite min-h-[44px] max-w-[168px] rounded-full px-3 text-[13px] font-medium text-[var(--text)] outline-none">
          {voices.slice(0, 8).map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>{v.name.replace(/^(Microsoft|Google)\s+/i, "")}</option>
          ))}
        </select>
      )}
    </span>
  );
}

/* Highlight rule (V): marker ONLY on the few things to remember —
   key terms and the final answer. Never every equation/number
   (screenshot QA: a wall of yellow is hard to read), in any mode,
   including old stored replies. Chat math/problem = none. */
type MarkMode = "full" | "info" | "none";
function MarkedText({ text, marks = "full" }: { text: string; marks?: MarkMode }) {
  if (marks === "none") return <MathText text={text.replace(/\*\*([^*]+)\*\*/g, "$1")} variant="inline" />;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  // Pick at most 4 highlights per paragraph: short key terms and the
  // final answer win; long worked equations / bare numbers never do.
  const cand = parts.map((part,i)=>{
    if(!(part.startsWith("**")&&part.endsWith("**"))) return null;
    const inner=part.slice(2,-2).trim();
    if(/^\d{1,2}\s*[.)]/.test(inner)) return null;
    let score=0;
    if(inner.length<=26) score+=3; else if(inner.length<=40) score+=1; else score-=4;
    if(/^[A-Za-z][A-Za-z'’ -]{2,30}$/.test(inner)) score+=3; // key term/name
    if(/^[A-Za-z](?:\s*=\s*[-+\d./]+)(?:\s+and\s+[A-Za-z]\s*=\s*[-+\d./]+)?$/.test(inner)) score+=6; // final answer x = ..
    if(/\b(1[5-9]\d\d|20\d\d)\b/.test(inner)&&inner.length<=30) score+=2; // date fact
    if((inner.match(/\d/g)??[]).length>=5) score-=5;
    if(/[=+\-*/^<>]/.test(inner)&&!/^[A-Za-z]\s*=/.test(inner)) score-=4;
    return {i,score};
  }).filter(Boolean) as {i:number;score:number}[];
  const chosen=new Set(cand.filter(c=>c.score>0).sort((a,b)=>b.score-a.score||b.i-a.i).slice(0,4).map(c=>c.i));
  return (<>{parts.map((part,i)=>{
    if(part.startsWith("**")&&part.endsWith("**")){
      const inner=part.slice(2,-2);
      if(/^\s*\d{1,2}\s*[.)]/.test(inner)||!chosen.has(i))
        return <strong key={i} className="font-semibold"><MathText text={inner} variant="inline" /></strong>;
      return <mark key={i} className="rounded-[4px] px-1 font-semibold text-inherit" style={{background:"linear-gradient(100deg, rgba(250,204,21,.5), rgba(250,204,21,.34))",boxDecorationBreak:"clone",WebkitBoxDecorationBreak:"clone"}}><MathText text={inner} variant="inline" /></mark>;
    }
    return <span key={i}><MathText text={part} variant="inline" /></span>;
  })}</>);
}
const SENTENCE_RE = /(?:[^.!?]|\.(?=\d))+[.!?]+["']?\s*|(?:[^.!?]|\.(?=\d))+$/g;
function sentenceCount(t: string) { return (t.match(SENTENCE_RE) ?? [t]).length; }

/* Clean boxes (V): each numbered answer gets its own glass section,
   and the follow-up question sits in its own little glass box after
   the text — never buried inside the paragraph. */
function splitZionReply(text: string): { intro: string; sections: string[]; followUp: string } {
  let body = text.trim();
  let followUp = "";
  // Trailing standalone follow-up paragraph (server appends it this way).
  const para = body.match(/\n\s*\n([^\n]{8,240}\?\s*["')\]]?)\s*$/);
  if (para && /^(want|would|what|which|how|can|could|do|did|are|is|shall|ready)\b/i.test(para[1].trim())
      && !/^\*{0,2}\s*\d{1,2}\s*[.)]/.test(para[1].trim())) {
    followUp = para[1].trim();
    body = body.slice(0, para.index).trim();
  } else if (!/(?:^|\n)\s*\*{0,2}\s*\d{1,2}\s*[.)]\s+\S[\s\S]*\n\s*\*{0,2}\s*\d{1,2}\s*[.)]\s+\S/.test(body)) {
    // Follow-up as the last sentence of the final paragraph — ANY
    // interrogative opener ("Which finger is your strongest one?"
    // was buried in the paragraph: only Want/Would matched before).
    // Numbered worksheet answers keep their text untouched.
    const sent = body.match(/(?:^|[.!]\s+)((?:Want|Would|What|Which|How|Can|Could|Do|Did|Are|Is|Shall|Ready|Why|When|Where|Who)\b[^.!?]{4,220}\?)\s*$/);
    if (sent && body.length > sent[1].length + 80) {
      followUp = sent[1].trim();
      body = body.slice(0, body.length - sent[1].length).trim();
    }
  }
  const starts = [...body.matchAll(/(?:^|\n)\s*(?=\*{0,2}\s*\d{1,2}\s*[.)]\s+\S)/g)]
    .map((m) => (m.index ?? 0) + m[0].length);
  if (starts.length < 2) return { intro: body, sections: [], followUp };
  const intro = body.slice(0, starts[0]).trim();
  const sections = starts.map((start, i) =>
    body.slice(start, i + 1 < starts.length ? starts[i + 1] : undefined).trim()).filter(Boolean);
  return { intro, sections, followUp };
}

function ZionParagraph({ text, highlight, marks }: { text: string; highlight: number; marks: MarkMode }) {
  const sentences = text.match(SENTENCE_RE) ?? [text];
  return (
    <p className="qd-wrap-anywhere whitespace-pre-wrap text-[16px] leading-relaxed sm:text-[17px]">
      {sentences.map((s, i) => (
        <span key={i} className="rounded px-0.5 transition-colors duration-300"
          style={i === highlight ? { background: "rgba(227,185,78,.4)" } : undefined}>
          <MarkedText text={s} marks={marks} />
        </span>
      ))}
    </p>
  );
}

function ZionText({ text, highlight, marks = "full", onFollowUp, followUpDisabled, suppressFollowUp }: {
  text: string; highlight: number; marks?: MarkMode;
  onFollowUp?: (question: string) => void; followUpDisabled?: boolean; suppressFollowUp?: boolean;
}) {
  const split = splitZionReply(text);
  const { intro, sections } = split;
  // Duplicate guard: a quick-check / quiz question IS the question —
  // never also show a follow-up box asking the same thing.
  const followUp = suppressFollowUp ? "" : split.followUp;
  let offset = 0;
  const block = (t: string, key: string) => {
    const start = offset;
    offset += sentenceCount(t);
    return <ZionParagraph key={key} text={t} highlight={highlight - start} marks={marks} />;
  };
  return (
    <div className="flex flex-col gap-2.5">
      {intro && intro.split(/\n\s*\n/).filter(Boolean).map((para, i) => block(para.trim(), `intro-${i}`))}
      {sections.map((sec, i) => (
        <section key={i} aria-label={`Answer ${i + 1}`}
          className="glass-lite qd-inset-well rounded-2xl px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_6px_18px_rgba(0,0,0,.14)]">
          {block(sec, `sec-${i}`)}
        </section>
      ))}
      {followUp && (
        <button
          type="button"
          disabled={!onFollowUp || followUpDisabled}
          onClick={() => onFollowUp?.(followUp)}
          aria-label={`Ask Zion: ${followUp.replace(/\*\*/g, "")}`}
          title="Tap to ask Zion this"
          className="glass-lite qd-liquid group mt-0.5 flex w-full items-start gap-2 rounded-2xl px-3.5 py-2.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,.4),0_8px_22px_rgba(0,0,0,.16)] transition hover:-translate-y-px hover:shadow-[inset_0_1px_0_rgba(255,255,255,.5),0_12px_28px_rgba(0,0,0,.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(46,125,79,.75)] active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[rgba(46,125,79,.85)] text-[12px] font-bold text-white">?</span>
          <span className="qd-wrap-anywhere min-w-0 flex-1 text-[15.5px] font-medium leading-snug">
            <MarkedText text={followUp} marks={marks} />
            <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2e7d4f]">
              {followUpDisabled ? "Zion is answering…" : "Tap to ask Zion →"}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

/* ---------------- personalization (6 steps, REQUIRED) ----------------
   First-time onboarding only: no skip, so name, grade, essay level,
   subject, learning style, and goal must all be answered before the
   desk can be used. Existing profiles missing a field are
   prompted to finish just that step. (Essay level is NOT a
   personalization step — it is only asked in the essay popup.) */

const GRADE_OPTS = ["Elementary", "Middle school", "High school", "College", "Just curious"];
const SUBJECT_OPTS = ["Math", "Science", "English", "History", "Languages", "Something else"];
const STYLE_OPTS = ["Step by step", "Examples first", "Draw it for me", "Practice questions"];
const ESSAY_LEVEL_OPTS = ["Regular", "Honors", "AP", "Dual Credit", "College"];
const profileComplete = (p: Profile | null | undefined): boolean =>
  Boolean(p && p.name.trim() && p.grade && p.subject && STYLE_OPTS.includes(p.style) && p.goal);
const GOAL_OPTS = ["Pass my class", "Ace the test", "Understand deeply", "Build a daily habit"];

function Personalize({
  initial, onSave, onLegal,
}: {
  initial: Profile;
  onSave: (p: Profile) => void;
  onLegal: (kind: "privacy" | "terms") => void;
}) {
  // Returning students who skipped before start at their first
  // unanswered step instead of redoing everything.
  const [step, setStep] = useState(() => {
    const done = [Boolean(initial.name.trim()), Boolean(initial.grade), Boolean(initial.subject), STYLE_OPTS.includes(initial.style), Boolean(initial.goal)];
    const first = done.indexOf(false);
    return first === -1 ? 0 : first;
  });
  const [draft, setDraft] = useState<Profile>({ ...initial, onboarded: true });
  const steps: { title: string; sub: string; body: ReactNode }[] = [
    {
      title: "What should Zion call you?",
      sub: "Just a first name is perfect.",
      body: (
        <input
          aria-label="Your name" value={draft.name} autoFocus placeholder="Your name"
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          className="glass-lite w-full rounded-2xl px-4 py-3.5 text-base text-[var(--text)] outline-none placeholder:text-[var(--dim)]"
        />
      ),
    },
    {
      title: "Where are you in school?",
      sub: "So Zion pitches things at the right level.",
      body: <Chips options={GRADE_OPTS} value={draft.grade} pick={(v) => setDraft({ ...draft, grade: v })} label="Grade level" />,
    },
    {
      title: "What's your hardest subject?",
      sub: "No judgment. That's exactly what the desk is for.",
      body: <Chips options={SUBJECT_OPTS} value={draft.subject} pick={(v) => setDraft({ ...draft, subject: v })} label="Hardest subject" />,
    },
    {
      title: "How do you learn best?",
      sub: "Zion will lean into this every time.",
      body: <Chips options={STYLE_OPTS} value={draft.style} pick={(v) => setDraft({ ...draft, style: v })} label="Learning style" />,
    },
    {
      title: "What are you working toward?",
      sub: "One goal is plenty. You can change it anytime.",
      body: <Chips options={GOAL_OPTS} value={draft.goal} pick={(v) => setDraft({ ...draft, goal: v })} label="Your goal" />,
    },
  ];
  const current = steps[step];
  if (!current) return null;
  const last = step === steps.length - 1;
  const answered = [Boolean(draft.name.trim()), Boolean(draft.grade), Boolean(draft.subject), STYLE_OPTS.includes(draft.style), Boolean(draft.goal)];
  const canContinue = answered[step];

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/30 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Make Quiet Desk yours">
      <div className="glass-lite qd-liquid qd-fade-rise w-full max-w-md rounded-[32px] p-6">
        <div className="flex items-start justify-between gap-3">
          <SproutMark size={34} />
          <span className="rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--dim)]">
            Step {step + 1} of {steps.length} · Required
          </span>
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">Zion uses this to help you your way — that's why there's no skip. Use a first name or nickname only — never your full name, address, school ID, or passwords.</p>
        <div className="mt-3 flex gap-1.5" aria-hidden="true">
          {steps.map((_, i) => (
            <span key={i} className="h-1.5 flex-1 rounded-full transition-all duration-500" style={{ background: i <= step ? "#2e7d4f" : "rgba(127,168,140,.3)" }} />
          ))}
        </div>
        <h2 className="mt-5 font-[family-name:var(--font-serif)] text-[28px] font-medium leading-tight text-[var(--text)]">{current.title}</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">{current.sub}</p>
        <div className="mt-5">{current.body}</div>
        {!canContinue && <p className="mt-4 text-sm font-medium text-[var(--dim)]">Answer this step to continue.</p>}
        <div className="mt-6 flex items-center justify-between">
          <button
            type="button" disabled={step === 0} onClick={() => setStep(step - 1)}
            className="min-h-[44px] rounded-full px-4 text-sm font-medium text-[var(--dim)] transition enabled:hover:text-[var(--text)] disabled:opacity-0"
          >
            Back
          </button>
          <button
            type="button" disabled={!canContinue}
            onClick={() => {
              if (!canContinue) return;
              if (last) { if (answered.every(Boolean)) onSave({ ...draft, name: draft.name.trim(), onboarded: true }); }
              else setStep(step + 1);
            }}
            className="min-h-[48px] rounded-full qd-primary px-6 text-[15px] font-semibold transition enabled:hover:-translate-y-px enabled:active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {last ? "Start learning" : "Continue"}
          </button>
        </div>
        <p className="mt-4 text-center text-[12.5px] leading-relaxed text-[var(--dim)]">
          Quiet Desk is for ages 13+. If you are under 13, a parent or guardian must approve and supervise use. By continuing you agree to the{" "}
          <button type="button" onClick={() => onLegal("terms")} className="font-semibold underline underline-offset-2">Terms</button>{" "}
          and{" "}
          <button type="button" onClick={() => onLegal("privacy")} className="font-semibold underline underline-offset-2">Privacy Policy</button>.
        </p>
      </div>
    </div>
  );
}

function Chips({ options, value, pick, label }: { options: string[]; value: string; pick: (v: string) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o} type="button" aria-pressed={value === o} onClick={() => pick(o)}
          className="min-h-[48px] rounded-full px-4 py-2.5 text-[15px] font-medium transition active:scale-[.97]"
          style={
            value === o
              ? { background: "linear-gradient(155deg,#426f55,#22392c)", color: "#f7f2e7", boxShadow: "0 2px 6px rgba(6,16,11,.22), 0 8px 18px rgba(6,16,11,.18), inset 0 1px 0 rgba(255,255,255,.4)", textShadow: "0 1px 2px rgba(0,0,0,.3)" }
              : { background: "rgba(127,168,140,.16)", color: "var(--text)", border: "1px solid var(--border)" }
          }
        >
          {o}
        </button>
      ))}
    </div>
  );
}

/* ---------------- settings + drawer ---------------- */

function Toggle({ label, sub, value, onChange }: { label: string; sub: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button" role="switch" aria-checked={value} aria-label={label} onClick={() => onChange(!value)}
      className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl px-3 py-2 text-left transition hover:bg-white/10"
    >
      <span>
        <span className="block text-[15px] font-medium text-[var(--text)]">{label}</span>
        <span className="block text-[13px] text-[var(--dim)]">{sub}</span>
      </span>
      <span className="relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-300" style={{ background: value ? "linear-gradient(155deg,#4da866,#1d5736)" : "linear-gradient(155deg,rgba(150,165,155,.65),rgba(90,105,95,.55))", boxShadow: "inset 0 1px 4px rgba(0,0,0,.28), 0 1px 4px rgba(6,16,11,.2)" }}>
        <span className="absolute left-1 top-1 h-6 w-6 rounded-full transition-transform duration-300" style={{ transform: value ? "translateX(20px)" : "translateX(0)", background: "radial-gradient(circle at 34% 28%, #ffffff, #dfe6dd 70%, #b9c4b8)", boxShadow: "0 2px 5px rgba(0,0,0,.3), inset 0 1px 0 #fff" }} />
      </span>
    </button>
  );
}

function streakFrom(days: string[]): number {
  const set = new Set(days);
  const key = (d: Date) => localDayKey(d); // local day, not UTC — evenings still count as today
  const today = new Date();
  let cursor = set.has(key(today)) ? today : new Date(today.getTime() - 86400000);
  if (!set.has(key(cursor))) return 0;
  let n = 0;
  while (set.has(key(cursor))) {
    n += 1;
    cursor = new Date(cursor.getTime() - 86400000);
  }
  return n;
}

/* The clock ticks in its own component: when it lived in App state,
   every tick re-rendered the entire screen (scene included). */
function HeaderClock({ night }: { night: boolean }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000);
    return () => clearInterval(t);
  }, []);
  const label = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return (
    <span className="hidden items-center gap-1.5 text-sm font-medium text-[var(--ink-on-scene)] sm:flex" aria-label={`Current time ${label}`}>
      <Icon d={night ? I.moon : I.sun} size={16} /> {label}
    </span>
  );
}

/* ---------------- focus music (WebAudio, generated, no files) ----------------
   Genuinely relaxing focus sound, made in-browser: soft generative piano,
   a warm slow ambient pad, and deep soft brown noise. Everything fades
   in/out and runs through a gentle compressor so nothing is harsh or
   clicks. Never autoplays — only starts when the student presses play. */
type FocusTrack = "piano" | "pad" | "brown";

type RunningTrack = { bus: GainNode; stop: () => void };

function FocusMusic() {
  const [track, setTrack] = useState<FocusTrack>("piano");
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.32);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const runningRef = useRef<RunningTrack | null>(null);
  const genRef = useRef(0);

  const buildTrack = useCallback((ctx: AudioContext, dest: GainNode, kind: FocusTrack) => {
    const cleanups: (() => void)[] = [];
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };

    // soft generated reverb so notes feel like a quiet room, not a beep
    const makeReverb = (wetLevel: number) => {
      const conv = ctx.createConvolver();
      const len = Math.floor(ctx.sampleRate * 2.8);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
      }
      conv.buffer = buf;
      const wet = ctx.createGain(); wet.gain.value = wetLevel;
      conv.connect(wet).connect(dest);
      return conv;
    };

    if (kind === "brown") {
      // Deep, soft brown noise: seamless loop, double low-passed, very low
      const seconds = 8;
      const len = ctx.sampleRate * seconds;
      const fade = ctx.sampleRate;
      const raw = new Float32Array(len + fade);
      let last = 0;
      for (let i = 0; i < raw.length; i++) {
        last = (last + 0.018 * (Math.random() * 2 - 1)) / 1.018;
        raw[i] = last * 3.2;
      }
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        let l = ch * 0.7;
        const rawCh = new Float32Array(len + fade);
        for (let i = 0; i < rawCh.length; i++) {
          l = (l + 0.016 * (Math.random() * 2 - 1)) / 1.016;
          rawCh[i] = l * 3.0;
        }
        for (let i = 0; i < len; i++) {
          data[i] = i < fade ? rawCh[i]! * (i / fade) + rawCh[len + i]! * (1 - i / fade) : rawCh[i]!;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      const lp1 = ctx.createBiquadFilter(); lp1.type = "lowpass"; lp1.frequency.value = 320;
      const lp2 = ctx.createBiquadFilter(); lp2.type = "lowpass"; lp2.frequency.value = 180;
      const g = ctx.createGain(); g.gain.value = 0.5;
      src.connect(lp1).connect(lp2).connect(g).connect(dest);
      // barely-there breathing swell, like distant ocean air
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05;
      const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.05;
      lfo.connect(lfoGain).connect(g.gain);
      src.start(); lfo.start();
      cleanups.push(() => { src.stop(); lfo.stop(); });
    } else if (kind === "pad") {
      // Warm slow pad: low sine chords, long attack/release, gentle filter drift
      const chords = [
        [110, 164.81, 196, 261.63],   // Am7
        [87.31, 130.81, 164.81, 220], // Fmaj7
        [98, 146.83, 196, 246.94],    // G6
        [130.81, 164.81, 196, 246.94],// Cmaj7
      ];
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 760; lp.Q.value = 0.35;
      const g = ctx.createGain(); g.gain.value = 0.1;
      const verb = makeReverb(0.35);
      lp.connect(g); g.connect(dest); g.connect(verb);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.04;
      const lfoGain = ctx.createGain(); lfoGain.gain.value = 90;
      lfo.connect(lfoGain).connect(lp.frequency); lfo.start();
      cleanups.push(() => lfo.stop());
      let step = 0;
      let oscs: OscillatorNode[] = [];
      const playChord = () => {
        const now = ctx.currentTime;
        oscs.forEach((o) => { try { o.stop(now + 6); } catch { /* noop */ } });
        oscs = [];
        (chords[step % chords.length] ?? chords[0]!).forEach((f, i) => {
          [-4, 4].forEach((cents) => {
            const o = ctx.createOscillator();
            o.type = i < 2 ? "sine" : "triangle";
            o.frequency.value = f;
            o.detune.value = cents;
            const og = ctx.createGain();
            const peak = i === 0 ? 0.34 : 0.17;
            og.gain.setValueAtTime(0, now);
            og.gain.linearRampToValueAtTime(peak, now + 4.5);
            og.gain.setValueAtTime(peak, now + 8);
            og.gain.linearRampToValueAtTime(0, now + 13.5);
            o.connect(og).connect(lp);
            o.start(now); o.stop(now + 13.7);
            oscs.push(o);
          });
        });
        step += 1;
      };
      playChord();
      const timer = window.setInterval(playChord, 11000);
      cleanups.push(() => { window.clearInterval(timer); oscs.forEach((o) => { try { o.stop(); } catch { /* noop */ } }); });
    } else {
      // Warm generative piano: real chord progression (Cmaj7-Am7-Fmaj7-G6),
      // bass + gentle arpeggio + sparse melody that follows the chords,
      // inharmonic partials + per-note velocity filter so it feels like
      // felt piano in a quiet room, not a synth beep. Free, in-browser.
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
      const g = ctx.createGain(); g.gain.value = 0.9;
      const verb = makeReverb(0.42);
      lp.connect(g); g.connect(dest); g.connect(verb);
      // [bass, chord tones (Hz)] — C major / A minor family, always consonant
      const progression: [number, number[]][] = [
        [130.81, [261.63, 329.63, 392, 493.88]], // Cmaj7
        [110, [220, 261.63, 329.63, 392]],       // Am7
        [87.31, [174.61, 220, 261.63, 329.63]],  // Fmaj7
        [98, [196, 246.94, 293.66, 329.63]],     // G6
      ];
      let bar = 0;
      let alive = true;
      const note = (freq: number, peak: number, when = 0, decay = 5.5) => {
        const now = ctx.currentTime + when;
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0, now);
        ng.gain.linearRampToValueAtTime(peak, now + 0.012); // hammer
        ng.gain.exponentialRampToValueAtTime(peak * 0.35, now + 0.55); // settle
        ng.gain.exponentialRampToValueAtTime(0.0001, now + decay); // damper tail
        const nf = ctx.createBiquadFilter(); nf.type = "lowpass";
        nf.frequency.setValueAtTime(1400 + peak * 9000, now); // brighter when struck harder
        nf.frequency.exponentialRampToValueAtTime(700, now + 1.6);
        const pan = ctx.createStereoPanner();
        pan.pan.value = Math.max(-0.45, Math.min(0.45, (Math.log2(freq / 261.63)) * 0.22));
        ng.connect(nf).connect(pan).connect(lp);
        // inharmonic partials like a real string + soft hammer noise
        [[1, 1, "triangle"], [2.001, 0.38, "sine"], [3.01, 0.14, "sine"], [4.02, 0.05, "sine"], [5.4, 0.018, "sine"]].forEach(([mult, amp, type]) => {
          const o = ctx.createOscillator();
          o.type = type as OscillatorType;
          o.frequency.value = freq * (mult as number);
          const og = ctx.createGain(); og.gain.value = amp as number;
          o.connect(og).connect(ng);
          o.start(now); o.stop(now + decay + 0.2);
        });
      };
      const scheduleBar = () => {
        if (!alive) return;
        const [bass, tones] = progression[bar % progression.length]!;
        bar += 1;
        const barLen = 7.2; // slow, breathing tempo
        note(bass, 0.16, 0, 7); // warm root
        note(bass * 2, 0.045, 0.03, 6);
        // gentle arpeggio up the chord, human timing/velocity
        tones.forEach((f, i) => {
          note(f, 0.075 + Math.random() * 0.025, 0.9 + i * 1.15 + (Math.random() - 0.5) * 0.14, 5.5);
        });
        // one or two melody notes from chord tones an octave up
        if (Math.random() < 0.85) {
          const mel = tones[Math.floor(Math.random() * tones.length)]! * 2;
          note(mel, 0.055 + Math.random() * 0.02, 2.6 + Math.random() * 2.4, 6);
        }
        if (Math.random() < 0.4) {
          const mel2 = tones[Math.floor(Math.random() * tones.length)]! * 2;
          note(mel2, 0.04, 5.2 + Math.random() * 1.2, 5.5);
        }
        later(scheduleBar, barLen * 1000);
      };
      scheduleBar();
      cleanups.push(() => { alive = false; });
    }
    return {
      stop: () => {
        timers.forEach((t) => window.clearTimeout(t));
        cleanups.forEach((fn) => { try { fn(); } catch { /* noop */ } });
      },
    };
  }, []);

  const ensureCtx = useCallback(() => {
    if (!ctxRef.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -24; comp.knee.value = 18; comp.ratio.value = 4;
      comp.attack.value = 0.01; comp.release.value = 0.4;
      comp.connect(ctx.destination);
      masterRef.current = ctx.createGain();
      masterRef.current.gain.value = volume;
      masterRef.current.connect(comp);
      ctxRef.current = ctx;
    }
    return ctxRef.current;
  }, [volume]);

  const fadeOutRunning = useCallback((seconds = 0.9) => {
    const ctx = ctxRef.current;
    const running = runningRef.current;
    runningRef.current = null;
    if (!ctx || !running) return;
    const now = ctx.currentTime;
    running.bus.gain.cancelScheduledValues(now);
    running.bus.gain.setValueAtTime(running.bus.gain.value, now);
    running.bus.gain.linearRampToValueAtTime(0, now + seconds);
    window.setTimeout(() => { running.stop(); try { running.bus.disconnect(); } catch { /* noop */ } }, seconds * 1000 + 80);
  }, []);

  const startTrack = useCallback((kind: FocusTrack) => {
    const ctx = ensureCtx();
    if (!masterRef.current) return;
    fadeOutRunning(1.1); // crossfade from whatever was playing
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.8);
    bus.connect(masterRef.current);
    const built = buildTrack(ctx, bus, kind);
    runningRef.current = { bus, stop: built.stop };
  }, [ensureCtx, fadeOutRunning, buildTrack]);

  const toggle = useCallback(async () => {
    const gen = ++genRef.current;
    if (playing) {
      setPlaying(false);
      fadeOutRunning(0.9);
      window.setTimeout(() => { if (genRef.current === gen) void ctxRef.current?.suspend(); }, 1000);
    } else {
      const ctx = ensureCtx();
      await ctx.resume();
      if (genRef.current !== gen) return;
      startTrack(track);
      setPlaying(true);
    }
  }, [ensureCtx, playing, fadeOutRunning, startTrack, track]);

  const pick = useCallback((kind: FocusTrack) => {
    setTrack(kind);
    if (playing) startTrack(kind);
  }, [playing, startTrack]);

  useEffect(() => {
    if (masterRef.current && ctxRef.current) {
      masterRef.current.gain.setTargetAtTime(volume, ctxRef.current.currentTime, 0.08);
    }
  }, [volume]);

  useEffect(() => () => {
    genRef.current += 1;
    runningRef.current?.stop();
    void ctxRef.current?.close();
  }, []);

  const tracks: { k: FocusTrack; label: string }[] = [
    { k: "piano", label: "Piano" },
    { k: "pad", label: "Pad" },
    { k: "brown", label: "Brown" },
  ];
  return (
    <div data-tour="focus-music" className="glass-lite qd-liquid flex max-w-full min-w-0 shrink-0 items-center gap-0.5 overflow-visible rounded-full py-1 pl-1.5 pr-1.5 sm:gap-1 sm:pl-2.5 sm:pr-2" role="group" aria-label="Focus music">
      <span className="hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dim)] min-[900px]:block">Focus music</span>
      <button
        type="button" onClick={() => void toggle()}
        aria-label={playing ? "Pause focus music" : "Play focus music"} aria-pressed={playing}
        className="qd-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition active:scale-95 sm:h-8 sm:w-8"
        style={{ minHeight: 32 }}
      >
        {playing ? (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.4" /><rect x="14" y="4" width="5" height="16" rx="1.4" /></svg>
        ) : (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
        )}
      </button>
      {tracks.map((t) => (
        <button
          key={t.k} type="button" onClick={() => pick(t.k)} aria-pressed={track === t.k}
          className="shrink-0 whitespace-nowrap rounded-full px-1.5 text-[11.5px] font-semibold transition active:scale-95 sm:px-2 sm:text-[12px]"
          style={{
            minHeight: 32,
            ...(track === t.k
              ? { background: "rgba(255,179,71,.28)", color: "var(--text)", boxShadow: "inset 0 0 0 1px rgba(255,179,71,.55)" }
              : { color: "var(--dim)" }),
          }}
        >
          {t.label}
        </button>
      ))}
      <input
        type="range" min={0} max={1} step={0.01} value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label="Focus music volume"
        className="hidden w-16 shrink accent-[#ffb347] xl:block"
      />
    </div>
  );
}


/* ---------------- flashcards + spaced review ---------------- */

function CardsView({ latestConversationId, onBack, onStudy }: {
  latestConversationId: number | null; onBack: () => void; onStudy: () => void;
}) {
  const queryClient = useQueryClient();
  const cardsQuery = useQuery({ queryKey: ["flashcards"], queryFn: () => api.getFlashcards({}) });
  const cards = cardsQuery.data?.cards ?? [];
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const [queue, setQueue] = useState<number[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [topic, setTopic] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (cardsQuery.data && queue === null) {
      const now = Date.now();
      setQueue(cardsQuery.data.cards.filter((c) => new Date(c.dueAt).getTime() <= now).map((c) => c.id));
    }
  }, [cardsQuery.data, queue]);

  const review = useMutation({
    mutationFn: (args: { id: number; grade: "again" | "good" }) => api.reviewFlashcard(args),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["state"] });
      void queryClient.invalidateQueries({ queryKey: ["progress"] });
    },
    onError: () => setNotice("That review didn't save. Check your connection and tap again."),
  });
  const generate = useMutation({
    mutationFn: (id: number) => api.generateFlashcards({ conversationId: id }),
    onSuccess: async (data) => {
      if (data.error) setNotice(data.error);
      else setNotice(`Zion made ${data.created} new ${data.created === 1 ? "card" : "cards"} from your latest chat.`);
      const fresh = await queryClient.fetchQuery({ queryKey: ["flashcards"], queryFn: () => api.getFlashcards({}) });
      const now = Date.now();
      setQueue(fresh.cards.filter((c) => new Date(c.dueAt).getTime() <= now).map((c) => c.id));
      setReviewed(0); setFlipped(false);
      void queryClient.invalidateQueries({ queryKey: ["state"] });
    },
    onError: () => setNotice("Zion couldn't make cards just now. Try again in a moment."),
  });
  const addCard = useMutation({
    mutationFn: () => api.addFlashcard({ front: front.trim(), back: back.trim(), topic: topic.trim() }),
    onSuccess: async (data) => {
      setFront(""); setBack(""); setTopic(""); setAdding(false); setFormError(null);
      setNotice(data.created ? "Card saved. It's in your review queue now." : "You already have a card with that question.");
      const fresh = await queryClient.fetchQuery({ queryKey: ["flashcards"], queryFn: () => api.getFlashcards({}) });
      setQueue((q) => {
        const base = q ?? [];
        return base.includes(data.card.id) ? base : [...base, data.card.id];
      });
      void fresh;
      void queryClient.invalidateQueries({ queryKey: ["state"] });
    },
    onError: (e) => setFormError(e instanceof Error ? e.message : "That card didn't save. Try again."),
  });
  const deleteCard = useMutation({
    mutationFn: (id: number) => api.deleteFlashcard({ id }),
    onSuccess: (_d, id) => {
      setQueue((q) => (q ?? []).filter((x) => x !== id));
      setFlipped(false);
      void queryClient.invalidateQueries({ queryKey: ["flashcards"] });
      void queryClient.invalidateQueries({ queryKey: ["state"] });
    },
  });

  const current: Flashcard | undefined = queue && queue.length > 0 ? byId.get(queue[0] ?? -1) : undefined;
  const total = cardsQuery.data?.total ?? 0;
  const dueCount = cardsQuery.data?.dueCount ?? 0;

  const grade = (g: "again" | "good") => {
    if (!current || !queue) return;
    review.mutate({ id: current.id, grade: g });
    setReviewed((n) => n + 1);
    setFlipped(false);
    setQueue(g === "good" ? queue.slice(1) : queue.length > 1 ? [...queue.slice(1), current.id] : queue);
  };

  return (
    <main data-tour="flashcards" className="qd-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-4" aria-label="Flashcards">
      <div className="mx-auto w-full max-w-[640px] px-1 pt-1">
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={onBack} className="glass-lite flex min-h-[44px] items-center gap-1 rounded-full px-3 text-sm font-medium text-[var(--text)] transition hover:-translate-y-px active:scale-[.97]">
            <Icon d={I.back} size={16} /> Desk
          </button>
          <p className="qd-scene-text text-sm font-medium text-[var(--ink-on-scene)]" aria-live="polite">
            {total === 0 ? "No cards yet" : `${dueCount} due · ${total} ${total === 1 ? "card" : "cards"} total`}
          </p>
        </div>

        <h2 className="qd-headline-shadow mt-3 text-center font-[family-name:var(--font-serif)] text-[32px] font-medium leading-tight text-[var(--ink-on-scene)]">
          Flashcards
        </h2>
        <p className="qd-scene-text mt-1 text-center text-sm text-[var(--ink-on-scene)] opacity-90">
          A few minutes of review beats re-reading. Cards you know come back later; tricky ones come back sooner.
        </p>

        {notice && (
          <div role="status" className="glass-lite qd-fade-rise mt-4 rounded-[20px] px-4 py-3 text-center text-sm text-[var(--text)]">{notice}</div>
        )}

        {cardsQuery.isLoading ? (
          <p className="mt-10 text-center text-sm italic text-[var(--ink-on-scene)]">Gathering your cards…</p>
        ) : current ? (
          <div className="mt-5">
            <div className="flex items-center justify-between text-[13px] font-medium text-[var(--ink-on-scene)]">
              <span className="qd-scene-text">{queue?.length} left in this round</span>
              <span className="qd-scene-text">{reviewed} reviewed</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-black/15" aria-hidden="true">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, (reviewed / Math.max(1, reviewed + (queue?.length ?? 0))) * 100)}%`, background: "linear-gradient(90deg,#5cb877,#2e7d4f)" }} />
            </div>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? `Answer: ${current.back}. Tap to see the question again.` : `Flashcard question: ${current.front}. Tap to flip and see the answer.`}
              className="glass qd-liquid qd-fade-rise mt-4 flex min-h-[280px] w-full flex-col items-center justify-center rounded-[32px] px-6 py-8 text-center transition active:scale-[.99]"
              key={`${current.id}-${flipped ? "back" : "front"}`}
            >
              <span className="rounded-full bg-[rgba(127,168,140,.25)] px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--text)]">
                {current.topic}
              </span>
              <span className="mt-2 text-[12px] font-semibold uppercase tracking-[0.22em] text-[var(--dim)]">
                {flipped ? "Answer" : "Question"}
              </span>
              <span className={`mt-3 font-[family-name:var(--font-serif)] font-medium leading-snug text-[var(--text)] ${flipped ? "text-[22px]" : "text-[26px]"}`}>
                {flipped ? current.back : current.front}
              </span>
              <span className="mt-5 text-[13px] italic text-[var(--dim)]">
                {flipped ? "Tap to see the question" : "Think of your answer, then tap to flip"}
              </span>
            </button>

            {flipped ? (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button type="button" onClick={() => grade("again")} className="glass-lite min-h-[56px] rounded-full px-4 text-[15px] font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
                  Again<span className="block text-[12px] font-normal text-[var(--dim)]">back in ~10 minutes</span>
                </button>
                <button type="button" onClick={() => grade("good")} className="qd-primary min-h-[56px] rounded-full px-4 text-[15px] font-semibold transition hover:-translate-y-px active:scale-[.98]">
                  Good<span className="block text-[12px] font-normal opacity-85">space it further out</span>
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => setFlipped(true)} className="qd-primary mt-4 min-h-[52px] w-full rounded-full text-[15px] font-semibold transition hover:-translate-y-px active:scale-[.98]">
                Show answer
              </button>
            )}
            <div className="mt-3 text-center">
              <button type="button" onClick={() => deleteCard.mutate(current.id)} aria-label={`Delete this flashcard: ${current.front}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[var(--ink-on-scene)] opacity-80 transition hover:opacity-100 active:scale-[.97]">
                <Icon d={I.trash} size={15} /> Delete this card
              </button>
            </div>
          </div>
        ) : (
          <div className="glass qd-fade-rise mt-5 rounded-[28px] px-6 py-8 text-center">
            <div className="flex justify-center"><SproutMark size={52} /></div>
            <p className="mt-3 font-[family-name:var(--font-serif)] text-[24px] font-medium leading-tight text-[var(--text)]">
              {total === 0 ? "Your deck is empty — for now." : reviewed > 0 ? "Round done. Nicely done." : "Nothing due right now."}
            </p>
            <p className="mx-auto mt-2 max-w-[420px] text-sm leading-relaxed text-[var(--dim)]">
              {total === 0
                ? "When Zion teaches you something in Work Mode, flashcards are saved here automatically. You can also make cards from your latest chat, or write your own."
                : "Your next cards will show up here when they're due. A little review each day is how it sticks."}
            </p>
            <div className="mt-5 flex flex-col items-center gap-2.5">
              {total > 0 && (
                <button type="button" onClick={() => { setQueue(cards.map((c) => c.id)); setReviewed(0); setFlipped(false); }}
                  className="qd-primary min-h-[52px] w-full max-w-[340px] rounded-full text-[15px] font-semibold transition hover:-translate-y-px active:scale-[.98]">
                  Practice all {total} {total === 1 ? "card" : "cards"} anyway
                </button>
              )}
              {latestConversationId != null && (
                <button type="button" disabled={generate.isPending} onClick={() => generate.mutate(latestConversationId)}
                  className="glass-lite min-h-[52px] w-full max-w-[340px] rounded-full text-[15px] font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98] disabled:opacity-60">
                  {generate.isPending ? "Zion is making cards…" : "Make cards from my latest chat"}
                </button>
              )}
              <button type="button" onClick={onStudy}
                className="glass-lite min-h-[52px] w-full max-w-[340px] rounded-full text-[15px] font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
                Study with Zion
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 text-center">
          <button type="button" onClick={() => setAdding((a) => !a)} aria-expanded={adding}
            className="glass-lite inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
            <Icon d={I.plus} size={16} /> Add my own card
          </button>
        </div>
        {adding && (
          <form
            className="glass-lite qd-fade-rise mt-3 space-y-3 rounded-[24px] p-5"
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              if (!front.trim() || !back.trim()) { setFormError("Write both a question and its answer first."); return; }
              addCard.mutate();
            }}
          >
            <label className="block text-left">
              <span className="text-sm font-medium text-[var(--text)]">Question (front)</span>
              <textarea aria-label="Flashcard question" value={front} onChange={(e) => setFront(e.target.value)} rows={2} placeholder="What does the mitochondria do?"
                className="mt-1 w-full resize-none rounded-2xl border border-[var(--border)] bg-white/10 px-3.5 py-3 text-base text-[var(--text)] outline-none placeholder:text-[var(--dim)]" />
            </label>
            <label className="block text-left">
              <span className="text-sm font-medium text-[var(--text)]">Answer (back)</span>
              <textarea aria-label="Flashcard answer" value={back} onChange={(e) => setBack(e.target.value)} rows={2} placeholder="Makes most of the cell's energy (ATP)."
                className="mt-1 w-full resize-none rounded-2xl border border-[var(--border)] bg-white/10 px-3.5 py-3 text-base text-[var(--text)] outline-none placeholder:text-[var(--dim)]" />
            </label>
            <label className="block text-left">
              <span className="text-sm font-medium text-[var(--text)]">Topic</span>
              <input aria-label="Flashcard topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Biology — cells"
                className="mt-1 w-full rounded-2xl border border-[var(--border)] bg-white/10 px-3.5 py-3 text-base text-[var(--text)] outline-none placeholder:text-[var(--dim)]" />
            </label>
            {formError && <p role="alert" className="text-sm font-medium text-[#b03a2e]">{formError}</p>}
            <button type="submit" disabled={addCard.isPending}
              className="qd-primary min-h-[52px] w-full rounded-full text-[15px] font-semibold transition hover:-translate-y-px active:scale-[.98] disabled:opacity-60">
              {addCard.isPending ? "Saving…" : "Save card"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

/* ---------------- mastery / progress ---------------- */


/* ---------------- study recaps: week / month / year ---------------- */

function fmtStudyTime(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 1) return seconds > 0 ? "<1 min" : "0 min";
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m`;
}

function RecapCard({ recap }: { recap: Recap }) {
  const maxBar = Math.max(1, ...recap.bars.map((b) => b.seconds));
  const stats = [
    { label: "Study time", value: fmtStudyTime(recap.totalSeconds) },
    { label: "Sessions", value: String(recap.sessions) },
    { label: "Questions asked", value: String(recap.questions) },
    { label: "Cards reviewed", value: String(recap.cardsReviewed) },
    { label: "Cards created", value: String(recap.cardsCreated) },
    { label: "Active days", value: String(recap.activeDays) },
  ];
  return (
    <section className="glass qd-liquid qd-fade-rise mt-4 rounded-[28px] px-5 py-5" aria-label={`${recap.label} study recap`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-[family-name:var(--font-serif)] text-[24px] font-semibold leading-tight text-[var(--text)]">
          {recap.label} recap
        </h3>
        {recap.streak > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgba(255,179,71,.22)] px-3 py-1 text-[13px] font-semibold text-[var(--text)]">
            <Icon d={I.flame} size={15} /> {recap.streak}-day streak
          </span>
        )}
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{recap.summary}</p>
      {recap.deltaPct != null && (
        <p className="mt-1 text-[13px] font-medium text-[var(--text)]">
          {recap.deltaPct >= 0 ? "▲" : "▼"} {Math.abs(recap.deltaPct)}% study time vs the {recap.period === "week" ? "7 days" : recap.period} before
          {" "}({fmtStudyTime(recap.previous.totalSeconds)} · {recap.previous.questions} questions)
        </p>
      )}

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {stats.map((st) => (
          <div key={st.label} className="glass-lite rounded-[18px] px-3 py-3 text-center">
            <span className="block font-[family-name:var(--font-serif)] text-[22px] font-semibold leading-none text-[var(--text)]">{st.value}</span>
            <span className="mt-1 block text-[12px] leading-snug text-[var(--dim)]">{st.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-5" role="img" aria-label={`Study time chart: ${recap.bars.map((b) => `${b.label} ${fmtStudyTime(b.seconds)}`).join(", ")}`}>
        <div className="flex h-[104px] items-end gap-1.5">
          {recap.bars.map((b, i) => (
            <div key={i} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5" title={`${b.label}: ${fmtStudyTime(b.seconds)} · ${b.questions} questions`}>
              <span className="text-[11px] font-semibold text-[var(--dim)]">{b.seconds > 0 ? fmtStudyTime(b.seconds) : ""}</span>
              <div
                className="w-full max-w-[44px] rounded-t-[10px] transition-all duration-700"
                style={{
                  height: `${Math.max(b.seconds > 0 ? 10 : 3, (b.seconds / maxBar) * 72)}px`,
                  background: b.seconds > 0
                    ? "linear-gradient(180deg,#8fd49a,#2e7d4f)"
                    : "rgba(127,168,140,.25)",
                  boxShadow: b.seconds > 0 ? "inset 0 1px 0 rgba(255,255,255,.55), 0 4px 10px rgba(20,60,35,.25)" : undefined,
                }}
              />
              <span className="text-[12px] font-medium text-[var(--dim)]">{b.label}</span>
            </div>
          ))}
        </div>
      </div>

      {(recap.topSubjects.length > 0 || recap.topTopics.length > 0 || recap.bestDay) && (
        <div className="mt-4 space-y-2.5 text-sm">
          {recap.topSubjects.length > 0 && (
            <p className="text-[var(--dim)]">
              <span className="font-semibold text-[var(--text)]">Top subjects: </span>
              {recap.topSubjects.map((t) => `${t.name} (${t.count})`).join(" · ")}
            </p>
          )}
          {recap.topTopics.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {recap.topTopics.map((t) => (
                <span key={t.name} className="rounded-full bg-[rgba(127,168,140,.22)] px-3 py-1 text-[13px] font-medium text-[var(--text)]">
                  {t.name} · {t.count}
                </span>
              ))}
            </div>
          )}
          {recap.bestDay && (
            <p className="text-[var(--dim)]">
              <span className="font-semibold text-[var(--text)]">Best day: </span>
              {new Date(`${recap.bestDay.date}T12:00:00`).toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}
              {" "}— {fmtStudyTime(recap.bestDay.seconds)}, {recap.bestDay.questions} {recap.bestDay.questions === 1 ? "question" : "questions"}
            </p>
          )}
        </div>
      )}
      {recap.estimatedSeconds > 0 && (
        <p className="mt-3 text-[12px] italic text-[var(--dim)]">
          Time from before tracking existed is estimated from your past chats; new study time is tracked while the tab is open and you're active.
        </p>
      )}
    </section>
  );
}

function ProgressView({ onBack, onCards, onStudy }: { onBack: () => void; onCards: () => void; onStudy: () => void }) {
  const progress = useQuery({ queryKey: ["progress"], queryFn: () => api.getProgress({}), refetchInterval: 30000 });
  const [recapPeriod, setRecapPeriod] = useState<RecapPeriod>("week");
  const recap = progress.data?.recaps?.[recapPeriod];
  const topics = progress.data?.topics ?? [];
  const totals = progress.data?.totals;
  const stats = totals ? [
    { label: "Lessons with Zion", value: String(totals.lessons) },
    { label: "Check questions right", value: totals.checksAnswered > 0 ? `${totals.checksCorrect}/${totals.checksAnswered}` : "—" },
    { label: "Cards getting strong", value: `${totals.cardsStrong}/${totals.cardsTotal}` },
    { label: "Cards due now", value: String(totals.cardsDue) },
  ] : [];
  return (
    <main className="qd-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-4" aria-label="My progress">
      <div className="mx-auto w-full max-w-[680px] px-1 pt-1">
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={onBack} className="glass-lite flex min-h-[44px] items-center gap-1 rounded-full px-3 text-sm font-medium text-[var(--text)] transition hover:-translate-y-px active:scale-[.97]">
            <Icon d={I.back} size={16} /> Desk
          </button>
          <button type="button" onClick={onCards} className="glass-lite flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.97]">
            <Icon d={I.cards} size={17} /> Review cards
          </button>
        </div>
        <h2 className="qd-headline-shadow mt-3 text-center font-[family-name:var(--font-serif)] text-[32px] font-medium leading-tight text-[var(--ink-on-scene)]">
          My progress
        </h2>
        <p className="qd-scene-text mt-1 text-center text-sm text-[var(--ink-on-scene)] opacity-90">
          What you've practiced, and how it's sticking. Gaps here are just signposts, not grades.
        </p>

        <div className="glass-lite qd-liquid mx-auto mt-4 flex w-fit rounded-full p-1" role="tablist" aria-label="Recap period">
          {(["week", "month", "year"] as RecapPeriod[]).map((per) => (
            <button
              key={per} type="button" role="tab" aria-selected={recapPeriod === per}
              onClick={() => setRecapPeriod(per)}
              className={`min-h-[44px] rounded-full px-5 text-sm font-semibold capitalize transition active:scale-[.97] ${recapPeriod === per ? "qd-primary" : "text-[var(--text)] hover:bg-white/10"}`}
            >
              {per === "week" ? "Week" : per === "month" ? "Month" : "Year"}
            </button>
          ))}
        </div>
        {recap && <RecapCard recap={recap} />}

        {progress.isLoading ? (
          <p className="mt-10 text-center text-sm italic text-[var(--ink-on-scene)]">Looking over your desk…</p>
        ) : topics.length === 0 ? (
          <div className="glass qd-fade-rise mt-5 rounded-[28px] px-6 py-8 text-center">
            <div className="flex justify-center"><SproutMark size={52} /></div>
            <p className="mt-3 font-[family-name:var(--font-serif)] text-[24px] font-medium leading-tight text-[var(--text)]">
              Nothing planted yet.
            </p>
            <p className="mx-auto mt-2 max-w-[420px] text-sm leading-relaxed text-[var(--dim)]">
              Ask Zion to teach you something in Work Mode — or snap a photo of your notes — and your topics, check questions, and flashcards will grow here.
            </p>
            <button type="button" onClick={onStudy} className="qd-primary mt-5 min-h-[52px] w-full max-w-[340px] rounded-full text-[15px] font-semibold transition hover:-translate-y-px active:scale-[.98]">
              Study with Zion
            </button>
          </div>
        ) : (
          <>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((st) => (
                <div key={st.label} className="glass rounded-[22px] px-4 py-4 text-center">
                  <span className="block font-[family-name:var(--font-serif)] text-[28px] font-semibold leading-none text-[var(--text)]">{st.value}</span>
                  <span className="mt-1.5 block text-[13px] leading-snug text-[var(--dim)]">{st.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-3">
              {topics.map((t) => {
                const answered = t.checksCorrect + t.checksPartial + t.checksIncorrect;
                const pct = answered > 0 ? Math.round(((t.checksCorrect + t.checksPartial * 0.5) / answered) * 100) : null;
                return (
                  <section key={t.topic} className="glass rounded-[24px] px-5 py-4" aria-label={`Progress in ${t.topic}`}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-[family-name:var(--font-serif)] text-[19px] font-semibold min-[420px]:text-[21px] leading-tight text-[var(--text)]">{t.topic}</h3>
                      <span className="text-[13px] text-[var(--dim)]">
                        {t.lessons} {t.lessons === 1 ? "lesson" : "lessons"}
                        {t.cardsTotal > 0 ? ` · ${t.cardsStrong}/${t.cardsTotal} cards strong` : ""}
                        {t.cardsDue > 0 ? ` · ${t.cardsDue} due` : ""}
                      </span>
                    </div>
                    {pct != null ? (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[13px] text-[var(--dim)]">
                          <span>Check questions: {t.checksCorrect} right{t.checksPartial > 0 ? `, ${t.checksPartial} close` : ""}{t.checksIncorrect > 0 ? `, ${t.checksIncorrect} to revisit` : ""}</span>
                          <span className="font-semibold text-[var(--text)]">{pct}%</span>
                        </div>
                        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-black/15" role="img" aria-label={`Check question score ${pct} percent in ${t.topic}`}>
                          <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#7fc98a,#2e7d4f)" }} />
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm italic text-[var(--dim)]">No check questions answered here yet — Zion will ask as you learn.</p>
                    )}
                    {t.cardsDue > 0 && (
                      <button type="button" onClick={onCards} className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[rgba(127,168,140,.25)] px-4 text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
                        <Icon d={I.cards} size={16} /> Review {t.cardsDue} due {t.cardsDue === 1 ? "card" : "cards"}
                      </button>
                    )}
                  </section>
                );
              })}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

/* ---------------- tutorial: first-visit guided tour ----------------
   Coach marks over the real UI. Steps that live on another screen
   (whiteboard, flashcards) navigate there first, then highlight.
   Seen once (localStorage), replayable from drawer/settings. */

const TOUR_KEY = "qd-tutorial-seen-v1";
type TourStepId = "modes" | "ask" | "photo" | "whiteboard" | "flashcards" | "music" | "daynight";
const TOUR_STEPS: { id: TourStepId; target: string; title: string; body: string }[] = [
  { id: "modes", target: "modes", title: "Work Mode or Chat Mode", body: "Work Mode teaches step by step on the whiteboard. Chat Mode is just talking it out with Zion — no board, no pressure." },
  { id: "ask", target: "ask", title: "Ask Zion anything", body: "Type a homework question, a concept you're stuck on, or who someone was. Zion explains it fully, with examples." },
  { id: "photo", target: "photo", title: "Snap your notes", body: "Tap the camera to attach a photo of your worksheet or notes. Zion reads it and teaches from your actual page." },
  { id: "whiteboard", target: "whiteboard", title: "The whiteboard", body: "In Work Mode, Zion draws here: numbers and working in the middle for school work, step-by-step pictures with short descriptions under them." },
  { id: "flashcards", target: "flashcards", title: "Flashcards, saved for you", body: "When Zion teaches something, flashcards are saved here automatically. Review a few minutes a day and they space out as you learn them." },
  { id: "music", target: "focus-music", title: "Focus music", body: "Soft piano, warm pad, or deep brown noise to lock in. It never autoplays — you press play when you want it." },
  { id: "daynight", target: "day-night", title: "Day or night", body: "Sunset or stars, your pick. The whiteboard stays white either way, like a real board." },
];

function Tutorial({ onPrepare, onClose }: { onPrepare: (id: TourStepId) => void; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const step = TOUR_STEPS[index] ?? TOUR_STEPS[0]!;
  const last = index === TOUR_STEPS.length - 1;
  const nextRef = useRef<HTMLButtonElement>(null);

  const measure = useCallback(() => {
    const el = document.querySelector(`[data-tour="${step.target}"]`);
    setRect(el ? el.getBoundingClientRect() : null);
  }, [step.target]);

  useEffect(() => {
    onPrepare(step.id);
    setRect(null);
    // view switch + entrance animations settle, then measure (retry a few)
    const timers = [60, 240, 520, 900].map((ms) => window.setTimeout(measure, ms));
    const raf = window.requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    nextRef.current?.focus({ preventScroll: true });
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [step.id, onPrepare, measure]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const vw = typeof window !== "undefined" ? window.innerWidth : 390;
  const vh = typeof window !== "undefined" ? window.innerHeight : 700;
  const pad = 8;
  const ring = rect
    ? {
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: Math.min(vw - 8, rect.width + pad * 2),
        height: rect.height + pad * 2,
      }
    : null;
  // tooltip: below the target when there's room, above otherwise, clamped
  const cardW = Math.min(360, vw - 24);
  const cardH = 196;
  let cardTop = vh / 2 - cardH / 2;
  let cardLeft = vw / 2 - cardW / 2;
  if (ring) {
    const below = ring.top + ring.height + 16;
    cardTop = below + cardH < vh - 12 ? below : Math.max(12, ring.top - cardH - 16);
    cardLeft = Math.min(Math.max(12, ring.left + ring.width / 2 - cardW / 2), vw - cardW - 12);
  }

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={`Tutorial: ${step.title}`}>
      {/* invisible blocker: tour owns the screen until Skip/Done */}
      <div className="absolute inset-0" aria-hidden="true" style={ring ? undefined : { background: "rgba(4,3,14,.62)" }} />
      {ring && (
        <div
          aria-hidden="true"
          className="qd-tour-ring"
          style={{ top: ring.top, left: ring.left, width: ring.width, height: ring.height }}
        />
      )}
      <div
        key={step.id}
        className="glass-lite qd-liquid qd-tour-card qd-tour-in fixed z-[62] rounded-[28px] p-5"
        style={{ top: cardTop, left: cardLeft, width: cardW }}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex items-center gap-2">
            <SproutMark size={24} />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--dim)]">
              Tour · {index + 1} of {TOUR_STEPS.length}
            </span>
          </span>
          <button
            type="button" onClick={onClose}
            className="min-h-[44px] shrink-0 rounded-full px-3 text-sm font-medium text-[var(--dim)] transition hover:text-[var(--text)] active:scale-95"
          >
            Skip
          </button>
        </div>
        <h2 className="mt-1 font-[family-name:var(--font-serif)] text-[24px] font-semibold leading-tight text-[var(--text)]">{step.title}</h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--dim)]">{step.body}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            {TOUR_STEPS.map((s, i) => (
              <span
                key={s.id}
                className="rounded-full transition-all duration-300"
                style={{
                  width: i === index ? 22 : 7, height: 7,
                  background: i === index ? "var(--accent)" : "rgba(255,255,255,.28)",
                }}
              />
            ))}
          </span>
          <span className="flex items-center gap-2">
            <button
              type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}
              className="min-h-[44px] rounded-full px-4 text-sm font-medium text-[var(--dim)] transition enabled:hover:text-[var(--text)] disabled:opacity-0"
            >
              Back
            </button>
            <button
              ref={nextRef}
              type="button"
              onClick={() => (last ? onClose() : setIndex(index + 1))}
              className="qd-primary min-h-[48px] rounded-full px-6 text-[15px] font-semibold transition hover:-translate-y-px active:scale-[.98]"
            >
              {last ? "Start learning" : "Next"}
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}


/* ---------------- first-open facts: why Quiet Desk works ----------------
   Shown once, right after personalization + tutorial: what Zion can
   actually do and how it helps grades/studying. Honest mechanisms,
   no invented statistics or grade guarantees. */
const FACTS_KEY = "qd-facts-seen-v1";
const QD_FACTS: { title: string; body: string }[] = [
  { title: "A brain that reasons", body: "Zion thinks problems through step by step — math, science, essays, AP classes — and explains the why, not just the answer." },
  { title: "The whiteboard shows the work", body: "Numbers in the middle, arrows where they plug in, real graphs plotted, essay sentences marked up. You see it happen." },
  { title: "Snap a photo, get taught", body: "Worksheets and notes: Zion reads your actual page and answers every numbered question, clean and in order." },
  { title: "It remembers how you learn", body: "Your grade, hardest subject, and learning style shape every explanation — examples first, step by step, your way." },
  { title: "Flashcards that stick", body: "Cards save from your lessons and return for spaced review. A few minutes a day can help practice add up." },
  { title: "See your progress", body: "Weekly, monthly, and yearly recaps show what you studied, how long, and what's getting stronger — so you can spot patterns." },
  { title: "Music made for focus", body: "Slow, low, no lyrics, no surprises — Piano, Pad, or Brown, built to sit quietly under your thinking and help you lock in. It never starts on its own; you press play when you want it." },
];
function QuietDeskFacts({ onContinue }: { onContinue: () => void }) {
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { btnRef.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-label="Why Quiet Desk works">
      <div className="absolute inset-0" aria-hidden="true" style={{ background: "rgba(4,3,14,.55)" }} />
      <div className="glass-lite qd-liquid qd-tour-in relative z-[62] my-auto w-full max-w-2xl rounded-[32px] p-6 sm:p-8">
        <span className="flex items-center gap-2">
          <SproutMark size={26} />
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--dim)]">Before you start</span>
        </span>
        <h2 className="mt-2 font-[family-name:var(--font-serif)] text-[30px] font-semibold leading-tight text-[var(--text)] sm:text-[34px]">
          This desk is built to help you learn.
        </h2>
        <p className="mt-2 text-[15.5px] leading-relaxed text-[var(--dim)]">
          Not by doing the thinking for you — by helping hard things click, then helping them stick. Results depend on practice and your classes; no grade is guaranteed. Here is what Quiet Desk can do:
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {QD_FACTS.map((f, i) => (
            <section key={f.title} className={`glass-lite qd-inset-well rounded-2xl px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_6px_18px_rgba(0,0,0,.14)]${i === QD_FACTS.length - 1 ? " sm:col-span-2" : ""}`}>
              <h3 className="text-[15px] font-semibold text-[var(--text)]">{f.title}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-[var(--dim)]">{f.body}</p>
            </section>
          ))}
        </div>
        <p className="mt-5 text-center text-[14.5px] font-medium text-[var(--text)]">
          Small steps, every day. That is how learning adds up.
        </p>
        <button
          ref={btnRef} type="button" onClick={onContinue}
          className="qd-primary mx-auto mt-4 flex min-h-[52px] items-center justify-center rounded-full px-8 text-[16px] font-semibold transition hover:-translate-y-px active:scale-[.98]"
        >
          Continue to my desk →
        </button>
      </div>
    </div>
  );
}

/* ---------------- main app ---------------- */


/* ---------------- privacy + terms ---------------- */
function LegalModal({ kind, onClose }: { kind: "privacy" | "terms"; onClose: () => void }) {
  const privacy = kind === "privacy";
  const sections: [string, string][] = privacy ? [
    ["Who this is for", "Quiet Desk is for students age 13 and older. A child under 13 may use it only with verifiable parent or guardian approval and supervision. Do not use Quiet Desk to share another person's private information."],
    ["What Quiet Desk collects", "Your first name or nickname, grade level, hardest subject, learning style, and goal (essay level only if you pick one in the essay popup); messages and photos you send Zion; conversations, boards, flashcards, settings, study time, topics, and progress. If you create an account, your email address and a password handled by Supabase Auth. Quiet Desk does not ask for your home address, school ID, payment card, or precise location."],
    ["Where it is stored", "Guest data is stored in your browser's local storage on your device. If you sign in, your desk (profile, settings, conversations including smaller copies of photos you sent, flashcards, and study log) syncs to a Supabase database row protected by row-level security so your account can read only its own row. Hosting and logs are provided by Vercel."],
    ["AI providers — read this", "Messages, relevant conversation history, your personalization answers, and photos are sent to AI providers to generate Zion's replies. Photos go to Google Gemini. Text and photos may go to OpenAI when enabled by the operator; text may also go to Google Gemini or DeepSeek when enabled. On Google's unpaid Gemini tier, Google says submitted content and responses may be used to improve Google products and human reviewers may read them; do not send sensitive, confidential, or personal information. DeepSeek is operated from China, says personal data is collected, processed, and stored in China, and may use de-identified inputs and outputs to improve its services unless the applicable opt-out is used. Quiet Desk cannot control a provider's retention or training after data is sent."],
    ["Photos and images", "Only upload worksheets, notes, or images you have the right to share. Avoid faces, names, addresses, school IDs, medical details, and other private information in photos. Photos shown by Zion may come from Wikimedia Commons, Openverse, Pixabay, or Unsplash and include the credit, license, and source link supplied by the provider."],
    ["Aggregate analytics", "Quiet Desk counts privacy-safe totals so the operator can see growth: visitors per day, number of questions, broad subject categories (like Math or Biology), features used, and Pro clicks. Analytics never store your name, email, IP address, or the text of your questions — a random visitor id is hashed with the date only to count visitors."],
    ["Pro preview", "Quiet Desk Pro is not charging money yet: there is no payment form and no card is collected. A free Pro preview or waitlist choice is stored with your desk. If paid plans open later, price, renewal, cancellation, and refund terms will be shown before any purchase."],
    ["How data is used", "To personalize explanations, remember your desk, sync an account, show progress and recaps, operate and secure the service, and prevent abuse. Quiet Desk does not sell personal information and does not use it for targeted advertising."],
    ["Your choices", "You can delete individual conversations, export your desk data, delete data on this device, and delete synced desk data from Desk settings. Deleting synced desk data signs you out and removes the synced row; deleting the login account itself may require contacting the operator. Browser storage can also be cleared in your browser. AI providers and hosting providers may retain logs or submitted content under their own policies."],
    ["Security and limits", "API keys stay on the server and account rows use access controls, but no online service is perfectly secure. Do not send passwords, financial information, government IDs, exact location, or sensitive health information to Zion."],
    ["Changes and contact", "This policy may change as Quiet Desk grows; the date below will update. Before a public or paid launch, the operator must publish a working privacy contact here and keep provider settings consistent with this policy."],
  ] : [
    ["Using Quiet Desk", "Quiet Desk is a study aid for ages 13 and older; under-13 use requires parent or guardian approval and supervision. You are responsible for following your school's rules, including rules about AI help, citations, exams, and submitting work. If your teacher requires disclosure of AI help, disclose it."],
    ["Zion can be wrong", "Zion is AI, not a teacher, doctor, lawyer, counselor, or emergency service. Answers, boards, images, flashcards, and essays can be incomplete or wrong. Check important work against your class materials and ask a teacher or qualified professional when it matters. In an emergency or if you might hurt yourself, contact local emergency services or a trusted adult right away."],
    ["No grade guarantee", "Quiet Desk is designed to support studying and practice. It does not guarantee grades, test scores, admissions, or any other result."],
    ["Your content", "You keep ownership of content you submit. You give Quiet Desk and its service providers permission to process, store, transmit, and display it only as needed to operate, secure, and improve Quiet Desk and generate replies. Only submit content you have the right to share."],
    ["Copyright", "Do not ask Zion to reproduce long copyrighted text, song lyrics, textbook chapters, or other protected work. Short quotations for study, summaries, and original explanations are the intended use. Images are credited to their providers and remain subject to their licenses."],
    ["Acceptable use", "Do not use Quiet Desk for harassment, threats, fraud, impersonation, illegal activity, malware, attempts to extract API keys or other users' data, or automated abuse that overloads the service. Access may be limited or stopped for abuse, security risk, provider requirements, or legal reasons."],
    ["Accounts and availability", "Keep your password private and use an email you control. Quiet Desk may change, pause, or discontinue features, models, or the service. Free services and AI providers can be slow, unavailable, or rate-limited."],
    ["Paid features", "If paid plans are offered later, price, renewal, cancellation, and refund terms will be shown before purchase. Do not buy a plan unless the payment terms are clear."],
    ["Changes", "These terms may change as Quiet Desk grows; the date below will update. Continuing to use Quiet Desk after a change means you accept the updated terms."],
  ];
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={privacy ? "Privacy Policy" : "Terms of Use"} onClick={onClose}>
      <div className="glass-lite qd-liquid qd-fade-rise max-h-[88dvh] w-full max-w-2xl overflow-y-auto rounded-[32px] p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-serif)] text-[30px] font-semibold leading-tight text-[var(--text)]">{privacy ? "Privacy Policy" : "Terms of Use"}</h2>
            <p className="mt-1 text-[13px] text-[var(--dim)]">Last updated January 2, 2027 · Plain-language summary for Quiet Desk students and families.</p>
          </div>
          <button type="button" autoFocus aria-label="Close" onClick={onClose} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)] transition hover:text-[var(--text)] active:scale-95"><Icon d={I.x} /></button>
        </div>
        <div className="mt-5 space-y-5">
          {sections.map(([title, body]) => (
            <section key={title}>
              <h3 className="text-[15px] font-semibold text-[var(--text)]">{title}</h3>
              <p className="mt-1 text-[14.5px] leading-relaxed text-[var(--dim)]">{body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Student account (Supabase): sign up/in, sign out, sync status.
   Guest mode is untouched when env vars are missing — this just says
   accounts are being set up. Liquid glass to match Desk settings. */
function AccountSection({ onLegal }: { onLegal: (kind: "privacy" | "terms") => void }) {
  const [account, setAccount] = useState<AccountState>(getAccountState());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  useEffect(() => onAccountChange(setAccount), []);
  const run = async (fn: () => Promise<string | null>) => {
    setBusy(true); setNote(null);
    const err = await fn();
    setBusy(false);
    if (err) setNote(err);
    else setPassword("");
  };
  const inputCls = "glass-lite min-h-[48px] w-full rounded-2xl px-4 text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--dim)]";
  return (
    <div className="mt-6">
      <h3 className="text-[12px] font-semibold uppercase tracking-[0.24em] text-[var(--dim)]">Student account</h3>
      {!account.configured ? (
        <p className="glass-lite qd-liquid mt-2 rounded-2xl px-4 py-3 text-[13px] leading-relaxed text-[var(--dim)]">
          Accounts are being set up — you're in guest mode, and everything
          saves on this device. Once accounts turn on, signing in will sync
          your desk across devices.
        </p>
      ) : account.user ? (
        <div className="glass-lite qd-liquid mt-2 rounded-2xl px-4 py-3">
          <p className="text-[15px] font-semibold text-[var(--text)]">{account.user.email}</p>
          <p className="mt-0.5 text-[13px] text-[var(--dim)]" role="status">
            {account.syncStatus === "synced" && "Synced — your desk follows you across devices."}
            {account.syncStatus === "saving" && "Saving to your account…"}
            {account.syncStatus === "loading" && "Loading your desk…"}
            {account.syncStatus === "error" && `Sync hit a problem${account.syncError ? `: ${account.syncError}` : ""}. Your work is still saved on this device.`}
            {account.syncStatus === "guest" && "Signed in."}
          </p>
          <button type="button" disabled={busy}
            onClick={() => void run(async () => { await signOut(); return null; })}
            className="glass-lite mt-3 flex min-h-[48px] w-full items-center justify-center rounded-full text-sm font-semibold text-[var(--text)] transition active:scale-[.98] disabled:opacity-60">
            Sign out
          </button>
          <button type="button" disabled={busy}
            onClick={() => {
              if (!window.confirm("Delete your synced desk data and sign out? This cannot be undone.")) return;
              void run(async () => { const err = await deleteSyncedData(); if (!err) { clearLocalData(); window.location.reload(); } return err; });
            }}
            className="mt-2 flex min-h-[48px] w-full items-center justify-center rounded-full text-sm font-semibold text-[#b42318] transition active:scale-[.98] disabled:opacity-60">
            Delete synced desk data
          </button>
        </div>
      ) : (
        <form className="mt-2 space-y-2" onSubmit={(e) => { e.preventDefault(); void run(() => signIn(email, password)); }}>
          <p className="text-[13px] leading-relaxed text-[var(--dim)]">
            Sign in to sync your profile, chats, flashcards and progress across devices. Guest work on this device comes with you.
          </p>
          <input type="email" required autoComplete="email" placeholder="Email" value={email}
            onChange={(e) => setEmail(e.target.value)} className={inputCls} aria-label="Email" />
          <input type="password" required minLength={6} autoComplete="current-password" placeholder="Password (6+ characters)" value={password}
            onChange={(e) => setPassword(e.target.value)} className={inputCls} aria-label="Password" />
          <label className="flex items-start gap-2.5 rounded-2xl px-1 py-1 text-[13px] leading-relaxed text-[var(--dim)]">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0" />
            <span>I am 13 or older (or a parent/guardian approves and supervises my use) and I agree to the{" "}
              <button type="button" onClick={() => onLegal("terms")} className="font-semibold underline underline-offset-2">Terms</button>{" "}and{" "}
              <button type="button" onClick={() => onLegal("privacy")} className="font-semibold underline underline-offset-2">Privacy Policy</button>.
            </span>
          </label>
          {note && <p className="text-[13px] font-medium text-[var(--text)]" role="status">{note}</p>}
          <div className="grid grid-cols-2 gap-2">
            <button type="submit" disabled={busy}
              className="flex min-h-[52px] items-center justify-center rounded-full qd-primary text-[15px] font-semibold transition active:scale-[.98] disabled:opacity-60">
              {busy ? "One sec…" : "Sign in"}
            </button>
            <button type="button" disabled={busy || !agreed}
              onClick={() => void run(() => signUp(email, password))}
              className="glass-lite flex min-h-[52px] items-center justify-center rounded-full text-[15px] font-semibold text-[var(--text)] transition active:scale-[.98] disabled:opacity-60">
              Create account
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  useEffect(() => {
    // No-op in guest mode (no Supabase env vars). On login, cloud data
    // merges in and every query refreshes to the student's real desk.
    initAccounts(() => { void queryClient.invalidateQueries(); });
  }, [queryClient]);

  // Study-time tracking for recaps: credit only visible, non-idle time.
  // Idle = no pointer/key/touch for 5 minutes (reading the board still
  // counts for a while, a forgotten open tab does not). Local save on
  // every credit; cloud sync flushed every ~2 min and on tab hide.
  useEffect(() => {
    let lastActivity = Date.now();
    let lastTick = Date.now();
    let ticks = 0;
    const bump = () => { lastActivity = Date.now(); };
    const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "touchstart", "wheel"];
    events.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const id = window.setInterval(() => {
      const now = Date.now();
      const elapsed = (now - lastTick) / 1000;
      lastTick = now;
      if (document.hidden) return;
      if (now - lastActivity > 5 * 60_000) return;
      ticks += 1;
      recordStudySeconds(Math.min(elapsed, 30), ticks % 8 === 0);
    }, 15000);
    const onHide = () => { if (document.hidden) flushStudySync(); };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flushStudySync);
    return () => {
      window.clearInterval(id);
      events.forEach((e) => window.removeEventListener(e, bump));
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flushStudySync);
      flushStudySync();
    };
  }, []);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"home" | "chat" | "cards" | "progress" | "pro">("home");
  const [mode, setMode] = useState<Mode>("work");
  // Each mode keeps its OWN conversation + draft + pending question, so
  // Work -> Chat -> Work returns exactly where the student left off
  // (question, image and board all still there).
  const [modeConv, setModeConv] = useState<Record<Mode, number | null>>({ work: null, chat: null });
  const conversationId = modeConv[mode];
  const setConversationId = useCallback((id: number | null, m?: Mode) => {
    setModeConv((prev) => ({ ...prev, [m ?? mode]: id }));
  }, [mode]);
  // Drafts belong to a conversation, not just a mode: opening an old
  // chat must not show another chat's half-typed draft.
  const [modeDraft, setModeDraft] = useState<Record<string, string>>({});
  const draftKey = `${mode}:${modeConv[mode] ?? "new"}`;
  const composer = modeDraft[draftKey] ?? "";
  const setComposer = useCallback((v: string, m?: Mode) => {
    const mm = m ?? mode;
    setModeDraft((prev) => ({ ...prev, [`${mm}:${modeConv[mm] ?? "new"}`]: v }));
  }, [mode, modeConv]);
  const [pending, setPending] = useState<{ mode: Mode; text: string; photo: string | null } | null>(null);
  const pendingText = pending && pending.mode === mode ? pending.text : null;
  const setPendingText = (text: string | null, m: Mode = mode) =>
    setPending(text ? { mode: m, text, photo: null } : null);
  const [thinkSecs, setThinkSecs] = useState(0);
  useEffect(() => {
    if (!pendingText) { setThinkSecs(0); return; }
    const started = Date.now();
    const id = window.setInterval(() => setThinkSecs(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [pendingText]);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const pendingPhoto = pending && pending.mode === mode ? pending.photo : null;
  const setPendingPhoto = (photo: string | null) =>
    setPending((prev) => (prev ? { ...prev, photo } : prev));
  const [attachError, setAttachError] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [workPrompt, setWorkPrompt] = useState<{ text: string; convId: number | null; hasPhoto: boolean } | null>(null);
  // Essay level popup: fires BEFORE Zion answers on any essay write /
  // fix / pasted draft / uploaded essay photo. Draft + photo stay put
  // until a level is tapped (that tap saves the level and sends).
  const [essayPrompt, setEssayPrompt] = useState<{ text: string; mode: Mode; convId: number | null; uncertain: boolean; explicitLevel: string | null } | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [personalizeOpen, setPersonalizeOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [factsOpen, setFactsOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState<"privacy" | "terms" | null>(null);
  const [essayHelpOpen, setEssayHelpOpen] = useState(false);
  const [paywallFeature, setPaywallFeature] = useState<ProFeature | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [exam, setExam] = useState<{ subject: string; minutes: number; endsAt: number; convId: number | null } | null>(null);
  const [examLeft, setExamLeft] = useState(0);
  useEffect(() => {
    if (!exam) return;
    const tick = () => setExamLeft(Math.max(0, Math.round((exam.endsAt - Date.now()) / 1000)));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [exam]);
  const [homeKey, setHomeKey] = useState(0);
  // The board is explicit state tied to the NEWEST reply — never derived
  // by scanning back for any older message with a board (that resurrected
  // the previous question's picture whenever the newest reply had no
  // board, failed, or the message list had not refreshed yet).
  // "sketching": wiped the instant a question is sent.
  // "board"/"empty": exactly what the newest reply brought (empty if it
  // brought no board — blank ask state, never the old image).
  // "derive": just opened a saved conversation; show its last reply's
  // board (or blank if that reply had none).
  type BoardView =
    | { kind: "sketching"; convId: number | null }
    | { kind: "board"; board: Board; key: number; convId: number | null }
    | { kind: "empty"; convId: number | null }
    | { kind: "derive"; convId: number | null };
  const [boardView, setBoardView] = useState<BoardView>({ kind: "empty", convId: null });
  // Quiz answers live ON the quiz board itself (keyed by message id),
  // persisted locally: answering never sends a message or new board.
  const [quizAnswers, setQuizAnswers] = useState<Record<string, QuizAnswerState>>(() => {
    try { return JSON.parse(window.localStorage.getItem("qd-quiz-answers-v1") ?? "{}"); } catch { return {}; }
  });
  const saveQuizAnswer = (key: string, state: QuizAnswerState) =>
    setQuizAnswers((prev) => {
      const next = { ...prev, [key]: state };
      try { window.localStorage.setItem("qd-quiz-answers-v1", JSON.stringify(next)); } catch { /* keep session */ }
      return next;
    });
  const [now, setNow] = useState(new Date());
  const scrollRef = useRef<HTMLDivElement>(null);
  // Bumped when a send starts and when New chat is tapped, so a reply that
  // lands after the student has already left for the main page cannot pull
  // the old conversation back into view.
  const sendEpochRef = useRef(0);

  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const profile = state.data?.profile;
  const plan = state.data?.plan ?? { tier: "free" as const, preview: false, waitlistAt: null, since: null };
  useEffect(() => { if (state.data) trackPageview(plan.tier); }, [state.data, plan.tier]);
  // Settings apply locally the instant they're tapped; the server save
  // happens behind it (waiting on the round-trip made night mode lag).
  const [settingsOverride, setSettingsOverride] = useState<Settings | null>(null);
  const settings: Settings = settingsOverride ?? state.data?.settings ?? { theme: "auto", focusMode: false, quietMode: false, showZion: true };
  const hour = now.getHours();
  const night = settings.theme === "night" || (settings.theme === "auto" && (hour >= 19 || hour < 6));

  const conversation = useQuery({
    queryKey: ["conversation", conversationId],
    queryFn: () => api.getConversation({ id: conversationId ?? 0 }),
    enabled: conversationId != null,
    staleTime: Infinity, // local store; invalidated on send/delete
  });
  // Exact restore: never render another conversation's cached messages
  // while this one loads (blank/different history bug).
  const messages: Msg[] = conversationId != null && conversation.data?.conversation?.id === conversationId
    ? conversation.data.messages : [];
  // Help pills live only under the NEWEST Zion reply: tapping one on an
  // old reply would re-explain the wrong thing, and a row under every
  // reply would crowd the conversation.
  let latestZionId: number | null = null;
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    if (messages[i]?.role === "zion") { latestZionId = messages[i]!.id; break; }
  }
  // Board history: EVERY question keeps its own board (Board 1, Board 2,
  // ...), scrollable up/down in Work Mode. A board not yet in messages
  // (just landed) is appended; sketching shows as the next board.
  const boardHistory = useMemo(() => {
    const out: { board: Board; key: number; question: string }[] = [];
    let lastQuestion = "";
    for (const m of messages) {
      if (m.role === "user") lastQuestion = m.text;
      else if (m.board) out.push({ board: m.board, key: m.id, question: lastQuestion });
    }
    if (boardView.kind === "board" && boardView.convId === conversationId && !out.some((b) => b.key === boardView.key)) {
      out.push({ board: boardView.board, key: boardView.key, question: lastQuestion });
    }
    return out;
  }, [messages, boardView, conversationId]);
  const boardScrollRef = useRef<HTMLDivElement>(null);
  const boardScrollPos = useRef<Record<string, number>>((() => { try { return JSON.parse(window.localStorage.getItem("qd-board-scroll-v1") ?? "{}"); } catch { return {}; } })());
  const chatScrollPos = useRef<Record<string, number>>((() => { try { return JSON.parse(window.localStorage.getItem("qd-chat-scroll-v1") ?? "{}"); } catch { return {}; } })());
  const saveScroll = (store: typeof boardScrollPos, key: string, top: number, lsKey: string) => {
    store.current[key] = top;
    try { window.localStorage.setItem(lsKey, JSON.stringify(store.current)); } catch { /* session only */ }
  };
  const boardScrollKey = `${modeConv.work ?? "new"}`;
  useEffect(() => {
    if (mode !== "work" || view !== "chat") return;
    const el = boardScrollRef.current;
    if (!el) return;
    const saved = boardScrollPos.current[boardScrollKey];
    // New board / sketching: jump to the newest board at the bottom.
    // Returning from Chat: restore exactly where they left it.
    el.scrollTop = pendingText || saved == null ? el.scrollHeight : saved;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, view, boardHistory.length, pendingText]);

  // Only the hour matters here (auto day/night); re-render only when it flips.
  useEffect(() => {
    const t = setInterval(() => {
      setNow((prev) => {
        const next = new Date();
        return next.getHours() === prev.getHours() ? prev : next;
      });
    }, 60000);
    return () => clearInterval(t);
  }, []);

  // Pause the ambient scene while the loader plays or the tab is hidden.
  const [tabHidden, setTabHidden] = useState(false);
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  const finishLoading = useCallback(() => setLoading(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setDrawer(false); setSettingsOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!loading && profile && !profileComplete(profile)) {
      const t = setTimeout(() => setPersonalizeOpen(true), 700);
      return () => clearTimeout(t);
    }
  }, [loading, profile]);

  // First visit: guided tour once, after required personalization.
  useEffect(() => {
    if (loading || !profileComplete(profile) || personalizeOpen || tutorialOpen) return;
    let seen = true;
    try { seen = window.localStorage.getItem(TOUR_KEY) === "1"; } catch { seen = true; }
    if (seen) return;
    const t = setTimeout(() => { setView("home"); setTutorialOpen(true); }, 650);
    return () => clearTimeout(t);
  }, [loading, profile, personalizeOpen, tutorialOpen]);

  // First open after personalization + tutorial: facts screen, once.
  useEffect(() => {
    if (loading || !profileComplete(profile) || personalizeOpen || tutorialOpen || factsOpen) return;
    let tourSeen = false; let factsSeen = true;
    try {
      tourSeen = window.localStorage.getItem(TOUR_KEY) === "1";
      factsSeen = window.localStorage.getItem(FACTS_KEY) === "1";
    } catch { return; }
    if (!tourSeen || factsSeen) return;
    const t = setTimeout(() => setFactsOpen(true), 500);
    return () => clearTimeout(t);
  }, [loading, profile, personalizeOpen, tutorialOpen, factsOpen]);

  const lastChatKeyRef = useRef<string>("");
  const lastMsgCountRef = useRef(0);
  useEffect(() => {
    if (view !== "chat") return;
    const el = scrollRef.current;
    if (!el) return;
    const key = `${mode}:${conversationId ?? "new"}`;
    const opened = lastChatKeyRef.current !== key;
    const grew = messages.length > lastMsgCountRef.current;
    lastChatKeyRef.current = key;
    lastMsgCountRef.current = messages.length;
    // Opening an old chat restores ITS scroll (or latest if never
    // scrolled); only a new question/reply jumps to the bottom.
    const saved = chatScrollPos.current[key];
    const go = () => {
      el.scrollLeft = 0;
      el.scrollTop = opened && !pendingText && saved != null ? saved : el.scrollHeight;
    };
    if (opened || grew || pendingText || sendError) {
      go();
      const raf = requestAnimationFrame(() => requestAnimationFrame(go));
      const t = setTimeout(go, 380);
      return () => { cancelAnimationFrame(raf); clearTimeout(t); };
    }
  }, [messages.length, pendingText, view, mode, sendError, conversationId]);

  const saveProfile = useMutation({
    mutationFn: (p: Profile) => api.saveProfile(p),
    onSuccess: () => { setPersonalizeOpen(false); void queryClient.invalidateQueries({ queryKey: ["state"] }); },
  });
  const saveSettings = useMutation({
    mutationFn: (s: Settings) => api.saveSettings(s),
    onSuccess: (data) => {
      queryClient.setQueryData(["state"], (old: typeof state.data) =>
        old ? { ...old, settings: data.settings } : old);
    },
    onError: () => setSettingsOverride(null),
  });
  const settingsSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const updateSettings = (next: Settings) => {
    setSettingsOverride(next);
    if (settingsSaveTimer.current) clearTimeout(settingsSaveTimer.current);
    settingsSaveTimer.current = setTimeout(() => saveSettings.mutate(next), 500);
  };
  const deleteConv = useMutation({
    mutationFn: (id: number) => api.deleteConversation({ id }),
    onSuccess: (_d, id) => {
      setModeConv((prev) => ({ work: prev.work === id ? null : prev.work, chat: prev.chat === id ? null : prev.chat }));
      if (id === conversationId) { setBoardView({ kind: "empty", convId: null }); setView("home"); setHomeKey((k) => k + 1); }
      void queryClient.invalidateQueries({ queryKey: ["state"] });
    },
  });

  const send = useMutation({
    mutationFn: (args: { text: string; mode: Mode; conversationId: number | null; image: { dataBase64: string; mimeType: string; filename: string } | null; epoch: number; essayLevel?: string; essayConfirmed?: boolean; proContext?: { exam?: string; voice?: boolean } }) =>
      api.sendMessage({ text: args.text, mode: args.mode, conversationId: args.conversationId, image: args.image, essayLevel: args.essayLevel, essayConfirmed: args.essayConfirmed, proContext: args.proContext }),
    onSuccess: (data, variables) => {
      // Privacy-safe aggregate only: broad subject, never the question.
      track(variables.image ? "photo_question" : "question", {
        subject: subjectFor(data.zionMessage?.topic, data.zionMessage?.board),
        plan: plan.tier, mode: variables.mode,
        feature: variables.image ? "photo" : variables.mode === "work" ? "work_mode" : "chat_mode",
      });
      void queryClient.invalidateQueries({ queryKey: ["conversation", data.conversationId] });
      void queryClient.invalidateQueries({ queryKey: ["state"] });
      void queryClient.invalidateQueries({ queryKey: ["progress"] });
      // The student tapped New chat while Zion was thinking: the reply is
      // saved in the drawer, but the main page stays put.
      if (variables.epoch !== sendEpochRef.current) return;
      setConversationId(data.conversationId, variables.mode);
      if (variables.proContext?.exam) setExam((prev) => (prev && prev.convId == null ? { ...prev, convId: data.conversationId } : prev));
      // Newest reply decides the board, full stop: its pictures, or blank
      // if it brought none / could not answer. Never the previous image.
      if (variables.mode === "work") setBoardView(data.zionMessage?.board
        ? { kind: "board", board: data.zionMessage.board, key: data.zionMessage.id, convId: data.conversationId }
        : { kind: "derive", convId: data.conversationId });
      setPending(null);
      setSendError(data.error);
    },
    onError: (e, variables) => {
      if (variables.epoch !== sendEpochRef.current) return;
      if (variables.mode === "work") setBoardView({ kind: "derive", convId: variables.conversationId });
      setPending(null);
      setSendError(e instanceof Error && e.message ? e.message : "That didn't go through. Check your connection and try again.");
    },
  });

  const processPhoto = async (file: File) => {
    setAttachError(null);
    if (!file.type.startsWith("image/")) {
      setAttachError("That file isn't a photo. Attach a picture of your notes or worksheet.");
      return;
    }
    setPhotoBusy(true);
    try {
      let blob: Blob | null = null;
      try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const ctx2d = canvas.getContext("2d");
        if (!ctx2d) throw new Error("no canvas");
        ctx2d.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();
        blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
      } catch {
        blob = null;
      }
      if (!blob) {
        if (file.type === "image/jpeg" || file.type === "image/png") blob = file;
        else throw new Error("unsupported");
      }
      const encoded = await fileToBase64(blob);
      if (attachment) URL.revokeObjectURL(attachment.previewUrl);
      setAttachment({
        dataBase64: encoded.dataBase64,
        mimeType: encoded.mimeType === "image/png" ? "image/png" : "image/jpeg",
        filename: file.name || "photo.jpg",
        previewUrl: URL.createObjectURL(blob),
      });
    } catch {
      setAttachError("Zion couldn't open that photo type. Try a screenshot of it, or a JPG/PNG photo.");
    } finally {
      setPhotoBusy(false);
    }
  };

  const removePhoto = () => {
    if (attachment) URL.revokeObjectURL(attachment.previewUrl);
    setAttachment(null);
  };

  const doSend = (text: string, m: Mode = mode, convId: number | null = conversationId, opts?: { keepDraft?: boolean; skipWorkPrompt?: boolean; skipEssayPrompt?: boolean; essayLevel?: string; essayConfirmed?: boolean; proContext?: { exam?: string; voice?: boolean } }) => {
    // Personalization is required before use (modal normally covers
    // the desk; this guards keyboard/programmatic sends too).
    if (!profileComplete(profile)) { setPersonalizeOpen(true); return; }
    // Essay level popup — BEFORE anything is sent or cleared. Writing,
    // fixing, a pasted draft, or an uploaded essay photo (even with no
    // caption) asks Regular/Honors/AP/Dual Credit/College first, so
    // Zion's recommendations match the student's actual class.
    if (!opts?.keepDraft && !opts?.skipEssayPrompt && !send.isPending) {
      const det = detectEssayAsk(text, { hasPhoto: !!attachment, filename: attachment?.filename });
      if (det.isEssay && (text.trim() || attachment)) {
        setEssayPrompt({ text, mode: m, convId, uncertain: det.uncertain, explicitLevel: det.explicitLevel });
        return;
      }
    }
    // Typed quiz answer (letter / exact option) while a quiz board is
    // waiting: check it ON that board — no message, no new board.
    if (m === "work" && activeQuiz && !opts?.keepDraft && !attachment) {
      const t = text.trim();
      const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9.\-/= ]/g, " ").replace(/\s+/g, " ").trim();
      const isLetter = /^[a-dA-D][.)]?$/.test(t);
      const isOption = activeQuiz.quiz.options.some((o) => norm(o) === norm(t));
      if (isLetter || isOption) {
        answerQuiz(activeQuiz.msg.id, activeQuiz.quiz, null, t);
        setComposer("", m);
        return;
      }
    }
    // Chat Mode problem detection — BEFORE solving. Math/science/
    // calculus/geometry/physics/chemistry problems (typed or photo)
    // belong in Work Mode: popup steers there strongly, Solve here
    // stays available. Essay writing/corrections and simple
    // questions/biography stay in Chat with NO popup.
    if (m === "chat" && !opts?.skipWorkPrompt && !opts?.keepDraft) {
      const hasPhoto = !!attachment;
      const t = text.trim();
      const writingAsk = /\b(essay|paragraph|thesis|grammar|punctuation|spelling|proofread|proofreading|writing|composition|topic sentence|conclusion|introduction)\b/i.test(t)
        || /\b(fix|edit|rewrite|revise|correct|improve|check)\b[^.?!]{0,40}\b(my|this|the)?\s*(essay|paragraph|writing|sentence|grammar|draft|paper)\b/i.test(t)
        || /\b(write|help me write|draft)\b[^.?!]{0,40}\b(essay|paragraph|paper|story|letter)\b/i.test(t);
      const simpleAsk = /^(who|what|when|where|why|how)\b/i.test(t)
        && !/\b(solve|calculate|compute|find|determine|prove|graph|balance|homework|worksheet|problem)\b/i.test(t)
        && !/\d\s*[-+*/=x×÷^]\s*\d/.test(t);
      const problemWords = /\b(solve|calculate|compute|evaluate|factor|simplify|expand|differentiate|integrate|derive|prove|graph|plot|sketch|homework|worksheet|problem set|equation|inequality|quadratic|polynomial|stoichiometry|molarity|chemical (equation|reaction)|balance (the|this|it)|punnett|is this (right|correct)|check my (work|answer|math|solution)|help me with (this|my) (problem|homework|worksheet|equation))\b/i.test(t)
        || /\b(derivative|integral|limit|slope|intercept|vertex|area|volume|perimeter|circumference|hypotenuse)\b[^.?!]{0,30}\b(of|is|at|when|=|\d)/i.test(t)
        || /\b(algebra|geometry|trigonometry|calculus|precalculus|physics|chemistry|biology|science|math)\b[^.?!]{0,40}\b(problem|homework|worksheet|question|help|solve|\d)/i.test(t)
        || /\b(triangle|circle|angle|parabola|function)\b[^.?!]{0,40}(\d|=|sides?|radius|diameter|degrees?|°)/i.test(t)
        || /\bfind\b[^.?!]{0,40}\b(x|y|the (value|angle|area|perimeter|volume|slope|derivative|integral|length|measure|solution|roots?|zeros?|vertex|intercept|force|velocity|acceleration|mass|energy|moles?|concentration))\b/i.test(t);
      const equationLike = /\d\s*[-+*/=×÷^]\s*\d/.test(t)
        || /\b[a-z]\s*=\s*[-\d(]/i.test(t)
        || /\bf\s*\(\s*x\s*\)\s*=/i.test(t)
        || /\b(sin|cos|tan|log|ln|sqrt)\s*\(/i.test(t)
        || /\b\d+(\.\d+)?\s*(kg|g|mg|m\/s|m\/s²|km\/h|mph|newtons?|joules?|watts?|volts?|amps?|ohms?|moles?|mol|liters?|ml|cm|mm|meters?|feet|ft|inches|in)\b/i.test(t)
        || /[²³√∫∑πθ°∠△]/.test(t);
      const strongProblem = problemWords || equationLike;
      // Writing wins over weak signals; an explicit solve/equation
      // ask still counts as a problem even if it mentions an essay.
      const explicitSolve = /\b(solve|calculate|compute|graph|equation|derivative|integral)\b/i.test(t) || equationLike;
      const isProblem = writingAsk && !explicitSolve
        ? false
        : hasPhoto
          ? !(writingAsk || (simpleAsk && /\b(who|what) is (this|that|he|she)\b/i.test(t)))
          : strongProblem;
      if (isProblem && (t || hasPhoto)) {
        setWorkPrompt({ text, convId, hasPhoto });
        return;
      }
    }
    // Help pills (keepDraft) send their own message only — they must
    // never swallow a half-typed draft or an attached photo.
    const photo = opts?.keepDraft ? null : attachment;
    // Free photo limit (Pro = unlimited): paywall BEFORE sending,
    // draft + photo stay exactly where they are.
    if (photo && plan.tier !== "pro" && (state.data?.photosToday ?? 0) >= (state.data?.freePhotosPerDay ?? 10)) {
      setPaywallFeature("photos");
      return;
    }
    const trimmed = text.trim() || (photo ? "Can you help me with this photo? Teach me from it step by step." : "");
    if (!trimmed || send.isPending) return;
    if (!opts?.keepDraft) setComposer("", m);
    setSendError(null);
    setAttachError(null);
    setPending({ mode: m, text: trimmed, photo: photo?.previewUrl ?? null });
    if (!opts?.keepDraft) setAttachment(null);
    setView("chat");
    setMode(m);
    setConversationId(convId, m);
    if (m === "work") setBoardView({ kind: "sketching", convId });
    sendEpochRef.current += 1;
    send.mutate({
      text: trimmed, mode: m, conversationId: convId,
      image: photo ? { dataBase64: photo.dataBase64, mimeType: photo.mimeType, filename: photo.filename } : null,
      epoch: sendEpochRef.current,
      essayLevel: opts?.essayLevel, essayConfirmed: opts?.essayConfirmed,
      proContext: opts?.proContext ?? (exam && convId != null && exam.convId === convId
        ? { exam: `${exam.subject} exam, ${exam.minutes} minutes` } : undefined),
    });
  };


  // Latest unanswered quiz board in this conversation, if any.
  const activeQuiz = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const m = messages[i]!;
      if (m.role === "zion" && m.board?.quiz) {
        return quizAnswers[String(m.id)] ? null : { msg: m, quiz: m.board.quiz };
      }
      if (m.role === "zion") return null;
    }
    return null;
  })();
  const answerQuiz = (msgId: number, quiz: NonNullable<Board["quiz"]>, selected: number | null, typed: string) => {
    if (quizAnswers[String(msgId)]) return;
    let picked = selected;
    if (picked == null && typed) {
      const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9.\-/= ]/g, " ").replace(/\s+/g, " ").trim();
      const t = norm(typed);
      const letter = typed.trim().match(/^[a-dA-D](?:[.)\s]|$)/);
      if (letter) picked = "abcd".indexOf(typed.trim()[0]!.toLowerCase());
      else {
        const idx = quiz.options.findIndex((o) => { const n = norm(o); return n === t || (t.length >= 2 && (n.includes(t) || t.includes(n))); });
        picked = idx >= 0 ? idx : -1;
      }
    }
    saveQuizAnswer(String(msgId), { selected: picked, typed, correct: picked === quiz.correctIndex });
  };
  const continueQuiz = () => {
    if (send.isPending || photoBusy || conversationId == null) return;
    doSend("Next quiz question please — one multiple-choice question on this topic, options on the board, and wait for my answer.", mode, conversationId, { keepDraft: true });
  };

  // "Still don't understand?" row under Zion's newest teaching reply.
  const askForHelp = (kind: HelpKind) => {
    if (send.isPending || photoBusy || conversationId == null) return;
    doSend(HELP_TEXT[kind], mode, conversationId, { keepDraft: true });
  };

  // Clickable follow-up (V): tapping Zion's follow-up glass box sends
  // that exact question straight back to Zion in the SAME mode and
  // conversation — no retyping. keepDraft so a half-typed message or
  // attached photo is never swallowed, and skipWorkPrompt so a
  // follow-up that mentions a problem does not pop the Work Mode
  // prompt over a question Zion himself just suggested in Chat.
  const askFollowUp = (question: string) => {
    if (send.isPending || photoBusy || conversationId == null) return;
    const clean = question.replace(/\*\*/g, "").trim();
    if (!clean) return;
    doSend(clean, mode, conversationId, { keepDraft: true, skipWorkPrompt: true });
  };

  // Quick check is for the STUDENT to answer, so clicking it must not
  // send the question back to Zion to answer himself — it just puts
  // the cursor in the composer, ready to type the answer.
  const answerCheck = () => {
    document.querySelector<HTMLTextAreaElement>('[data-qd-composer="true"]')?.focus();
  };

  const goHome = () => {
    setView("home");
    setConversationId(null, mode);
    if (mode === "work") setBoardView({ kind: "empty", convId: null });
    setComposer("", mode);
    setSendError(null);
    setAttachError(null);
    setHomeKey((k) => k + 1);
    setDrawer(false);
  };

  const prepareTourStep = useCallback((id: TourStepId) => {
    if (id === "whiteboard") {
      setMode("work");
      setView("chat");
    } else if (id === "flashcards") {
      setView("cards");
    } else {
      setView("home");
    }
  }, []);
  const closeTutorial = useCallback(() => {
    try { window.localStorage.setItem(TOUR_KEY, "1"); } catch { /* private mode */ }
    setTutorialOpen(false);
    setView("home");
  }, []);
  const replayTutorial = () => {
    setDrawer(false);
    setSettingsOpen(false);
    setView("home");
    setTutorialOpen(true);
  };

  // New chat / New conversation always lands on the MAIN page — headline,
  // Work/Chat mode choice, quick prompts — never back inside the old
  // Work Mode (or Chat Mode) view. The old conversation is fully detached
  // (so the whiteboard starts blank for the next problem), the draft and
  // any attached photo are cleared, and a reply still in flight is not
  // allowed to resurrect the old chat when it lands.
  const startNewConversation = () => {
    sendEpochRef.current += 1;
    removePhoto();
    setPending(null);
    setSettingsOpen(false);
    goHome();
  };

  const openConversation = (id: number, m: Mode) => {
    // Prefetch the exact stored conversation so restore is instant
    // and identical: same messages, boards, images, mode.
    void queryClient.prefetchQuery({
      queryKey: ["conversation", id],
      queryFn: () => api.getConversation({ id }),
      staleTime: Infinity,
    });
    removePhoto(); // an attachment from another chat must not leak in
    setConversationId(id, m);
    setBoardView(m === "work" ? { kind: "derive", convId: id } : { kind: "empty", convId: null });
    setMode(m);
    setView("chat");
    setDrawer(false);
    setSendError(null);
  };

  const quickPrompt = (kind: string) => {
    if (kind === "practice") {
      const subject = profile?.subject && profile.subject !== "Something else" ? profile.subject : "something at my level";
      doSend(`Practice with me: give me one ${subject} question at my level, then wait for my answer.`, "work", null);
      setMode("work");
      return;
    }
    if (kind === "summarize") {
      setMode("work");
      setComposer("Summarize my notes in this photo into the key ideas.", "work");
      photoInputRef.current?.click();
      return;
    }
    if (kind === "essay") {
      track("feature", { feature: "essay_help", plan: plan.tier });
      setEssayHelpOpen((v) => !v);
      return;
    }
    if (kind === "pro") {
      setView("pro");
      return;
    }
    const templates: Record<string, string> = {
      explain: "Explain this concept step by step: ",
      solve: "Help me solve this problem, one step at a time: ",
    };
    setMode("work");
    setComposer(templates[kind] ?? "", "work");
  };

  const streak = streakFrom(state.data?.studyDays ?? []);
  const conversations = state.data?.conversations ?? [];

  return (
    <div className={`qd-root relative overflow-hidden ${night ? "qd-night" : ""} ${loading || tabHidden ? "qd-paused" : ""}`} style={{ backgroundColor: "var(--bg)" }}>
      {!settings.focusMode && <Landscape night={night} quiet={settings.quietMode} />}
      {settings.focusMode && (
        <div aria-hidden="true" className="fixed inset-0" style={{ backgroundColor: night ? "#0a1026" : "#1d1838", transition: "background-color 1.8s ease 0.3s" }} />
      )}
      {loading && <Loader done={finishLoading} />}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        aria-label="Attach a photo of your notes or worksheet"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void processPhoto(file);
        }}
      />

      <div className="relative z-10 mx-auto flex h-full w-full min-w-0 max-w-[1560px] flex-col px-3 pb-safe sm:px-6">
        {/* header */}
        <header className="flex min-w-0 max-w-full items-start justify-between gap-2 pt-safe">
          <div className="qd-header-bar flex min-w-0 shrink items-center gap-1.5 py-2">
            <button
              type="button" aria-label="Open menu" onClick={() => setDrawer(true)}
              className="glass-lite qd-liquid qd-header-btn flex h-11 w-11 items-center justify-center rounded-full text-[var(--text)] transition hover:-translate-y-px active:scale-95"
            >
              <Icon d={I.menu} />
            </button>
            <button type="button" onClick={goHome} aria-label="Quiet Desk home" className="flex min-h-[44px] items-center gap-1.5 rounded-full px-2 transition active:scale-[.98]">
              <SproutMark size={30} />
              <span className="whitespace-nowrap font-[family-name:var(--font-serif)] text-[19px] font-semibold min-[420px]:text-[21px] tracking-tight text-[var(--ink-on-scene)] sm:text-[26px]" style={{ textShadow: "0 1px 8px rgba(0,0,0,.55)" }}>
                Quiet Desk.
              </span>
            </button>
          </div>
          <div className="qd-header-bar flex shrink-0 flex-col items-end gap-1.5 py-2">
            <div className="flex min-w-0 max-w-full items-center gap-2">
            <HeaderClock night={night} />
            <div data-tour="day-night" className="glass-lite qd-liquid flex rounded-full p-1" role="group" aria-label="Day or night">
              <button
                type="button" aria-label="Day mode" aria-pressed={!night}
                onClick={() => updateSettings({ ...settings, theme: "day" })}
                className="flex h-10 w-11 items-center justify-center rounded-full transition active:scale-95"
                style={!night ? { background: "linear-gradient(150deg,#426f55,#22392c)", color: "#f7f2e7", boxShadow: "0 2px 7px rgba(6,16,11,.26), inset 0 1px 0 rgba(255,255,255,.4)" } : { color: "var(--dim)" }}
              >
                <Icon d={I.sun} size={18} />
              </button>
              <button
                type="button" aria-label="Night mode" aria-pressed={night}
                onClick={() => updateSettings({ ...settings, theme: "night" })}
                className="flex h-10 w-11 items-center justify-center rounded-full transition active:scale-95"
                style={night ? { background: "linear-gradient(150deg,#ffffff,#c9d4f5)", color: "#1d2a4a", boxShadow: "0 2px 8px rgba(0,0,0,.34), 0 0 12px rgba(200,215,255,.3), inset 0 1px 0 #fff" } : { color: "var(--dim)" }}
              >
                <Icon d={I.moon} size={18} />
              </button>
            </div>
            <button
              type="button" aria-label="Your profile and settings" onClick={() => setSettingsOpen(true)}
              className="qd-primary qd-header-btn flex h-11 w-11 items-center justify-center rounded-full font-[family-name:var(--font-serif)] text-lg font-semibold transition hover:-translate-y-px active:scale-95"
            >
              {(profile?.name?.trim()?.[0] ?? "G").toUpperCase()}
            </button>
            </div>
            <FocusMusic />
          </div>
        </header>

        {view === "cards" ? (
          <CardsView
            latestConversationId={conversations[0]?.id ?? null}
            onBack={goHome}
            onStudy={goHome}
          />
        ) : view === "progress" ? (
          <ProgressView onBack={goHome} onCards={() => setView("cards")} onStudy={goHome} />
        ) : view === "pro" ? (
          <ProHub
            plan={plan}
            studyPlan={state.data?.studyPlan ?? null}
            weakSpots={state.data?.weakSpots ?? []}
            photosToday={state.data?.photosToday ?? 0}
            freePhotosPerDay={state.data?.freePhotosPerDay ?? 10}
            profileSubject={profile?.subject ?? ""}
            onBack={goHome}
            onPlanChange={() => void queryClient.invalidateQueries({ queryKey: ["state"] })}
            onStudyPlanChange={() => void queryClient.invalidateQueries({ queryKey: ["state"] })}
            onToggleTask={(date, taskId) => void api.togglePlanTask({ date, taskId })
              .then(() => queryClient.invalidateQueries({ queryKey: ["state"] }))}
            onStartExam={({ subject, topic, minutes, questions }) => {
              const label = topic ? `${subject} — ${topic}` : subject;
              setExam({ subject: label, minutes, endsAt: Date.now() + minutes * 60000, convId: null });
              doSend(
                `EXAM MODE: Give me a timed practice exam on ${label}. ${questions} questions, ${minutes} minutes total. Rules: ask ONE question at a time and wait for my answer. Do not give hints or tell me if I am right until the exam ends. Number each question like "Question 3 of ${questions}". When I say "end exam" or finish, score me, show every mistake with the correct answer and why, and tell me exactly what to review. Start with Question 1 now.`,
                "work", null, { skipWorkPrompt: true, skipEssayPrompt: true, proContext: { exam: `${label}, ${questions} questions, ${minutes} minutes` } },
              );
            }}
            onAskZion={(text) => doSend(text, "work", null, { skipWorkPrompt: true, skipEssayPrompt: true })}
            onVoiceCall={() => setVoiceOpen(true)}
            onOpenCards={() => setView("cards")}
          />
        ) : view === "home" ? (
          <main key={homeKey} className="qd-home flex min-h-0 flex-1 flex-col items-center justify-center text-center">
            <h1
              className="qd-home-title qd-headline-shadow font-[family-name:var(--font-serif)] font-bold leading-[1.03] tracking-tight text-[var(--ink-on-scene)]"
              style={{ fontSize: "clamp(2.1rem, min(11.5vw, 8.6svh), 5rem)" }}
            >
              {"What are you working on?".split(" ").map((w, i) => (
                <span key={i} className="qd-word" style={{ animationDelay: `${0.12 + i * 0.11}s`, ["--d" as string]: `${0.12 + i * 0.11}s` } as React.CSSProperties}>
                  {w}{i < 4 ? "\u00A0" : ""}
                </span>
              ))}
            </h1>

            {/* mode cards */}
            <div data-tour="modes" className="qd-fade-rise mt-5 grid w-full max-w-[min(700px,100%)] shrink-0 grid-cols-2 gap-3 sm:gap-4" style={{ animationDelay: ".74s" }}>
              {([
                { m: "work" as Mode, icon: I.board, title: "Work Mode", sub: "Learn step by step, with Zion drawing on the whiteboard." },
                { m: "chat" as Mode, icon: I.chat, title: "Chat Mode", sub: "Just talk it out. No whiteboard, no pressure." },
              ]).map((card) => (
                <button
                  key={card.m} type="button" aria-pressed={mode === card.m} onClick={() => setMode(card.m)}
                  className="glass qd-liquid qd-mode-card group relative rounded-[28px] text-left hover:-translate-y-1 active:scale-[.98]"
                  style={mode === card.m ? { boxShadow: "0 2px 5px rgba(0,0,0,.4), 0 18px 38px rgba(0,0,0,.5), 0 0 0 2px rgba(125,230,165,.85), 0 0 26px rgba(90,200,140,.35), inset 0 1px 0 rgba(255,255,255,.8), inset 0 -16px 26px rgba(0,0,0,.28)", backgroundColor: "var(--glass-strong)" } : undefined}
                >
                  <span className="flex items-center justify-between">
                    <span className="qd-chip-dark qd-mode-icon flex items-center justify-center rounded-2xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                      <Icon d={card.icon} size={21} />
                    </span>
                    {mode === card.m && (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full text-white" style={{ animation: "qd-pop-in .45s cubic-bezier(.22,.8,.3,1) both", background: "radial-gradient(circle at 32% 28%, #7fd79b, #2e7d4f 62%, #1d5736)", boxShadow: "0 3px 8px rgba(6,16,11,.28), inset 0 1px 0 rgba(255,255,255,.55)" }}>
                        <Icon d={I.check} size={15} />
                      </span>
                    )}
                  </span>
                  <span className="qd-mode-title block font-[family-name:var(--font-serif)] font-semibold text-[var(--text)]">{card.title}</span>
                  <span className="qd-mode-sub mt-1 block text-[var(--dim)]">{card.sub}</span>
                </button>
              ))}
            </div>

            {/* composer */}
            <div data-tour="ask" className="qd-fade-rise mt-4 w-full max-w-[min(700px,100%)] shrink-0" style={{ animationDelay: ".86s" }}>
              <Composer
                compact
                value={composer} setValue={setComposer} busy={send.isPending || photoBusy}
                placeholder={mode === "work" ? "Ask a study question…" : "Talk to Zion…"}
                onSend={() => doSend(composer, mode, null)}
                attachment={attachment}
                onPhotoClick={() => photoInputRef.current?.click()}
                onRemovePhoto={removePhoto}
              />
              {photoBusy && <p role="status" className="qd-scene-text mt-2 text-[13px] italic text-[var(--ink-on-scene)]">Preparing your photo…</p>}
              {attachError && <p role="alert" className="glass-lite mt-2 rounded-2xl px-4 py-2.5 text-sm text-[var(--text)]">{attachError}</p>}
            </div>

            {/* quick prompts */}
            {!settings.quietMode && (
              <div className="qd-quick-row qd-fade-rise mt-4 flex max-w-[min(700px,100%)] shrink-0 flex-wrap justify-center gap-2" style={{ animationDelay: ".98s" }}>
                {[
                  { k: "explain", label: "Explain a concept" },
                  { k: "solve", label: "Solve a problem" },
                  { k: "summarize", label: "Summarize my notes" },
                  { k: "practice", label: "Practice with me" },
                  { k: "essay", label: "Essay help" },
                  { k: "pro", label: "★ Quiet Desk Pro" },
                ].map((q) => (
                  <button
                    key={q.k} type="button" onClick={() => quickPrompt(q.k)}
                    className="glass-lite qd-quick-btn rounded-full px-4 py-2 text-sm font-medium text-[var(--text)] transition hover:-translate-y-px active:scale-[.97]"
                    style={q.k === "pro" ? { background: "linear-gradient(155deg,#ffe9a8,#f5c542 55%,#e0a81e)", color: "#3a2a05", fontWeight: 700 } : undefined}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            )}

            {essayHelpOpen && profile && (
              <div className="glass-lite qd-liquid qd-fade-rise mt-3 w-full max-w-[min(700px,100%)] shrink-0 rounded-[24px] p-4 text-left" role="group" aria-label="Essay help">
                <p className="text-sm font-semibold text-[var(--text)]">Essay level</p>
                <p className="mt-0.5 text-[13px] text-[var(--dim)]">Zion matches vocabulary, complexity, and feedback to this level — only for essay help.</p>
                <div className="mt-3">
                  <Chips options={ESSAY_LEVEL_OPTS} value={profile.essayLevel} label="Essay level"
                    pick={(v) => saveProfile.mutate({ ...profile, essayLevel: v as Profile["essayLevel"] })} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="glass-lite min-h-[44px] rounded-full px-4 text-sm font-semibold text-[var(--text)] transition active:scale-[.97]"
                    onClick={() => { setMode("work"); setComposer("Write me an essay about: ", "work"); }}>
                    Write an essay
                  </button>
                  <button type="button" className="glass-lite min-h-[44px] rounded-full px-4 text-sm font-semibold text-[var(--text)] transition active:scale-[.97]"
                    onClick={() => { setMode("work"); setComposer("Fix my essay and show me what's wrong:\n\n", "work"); }}>
                    Fix my essay
                  </button>
                </div>
              </div>
            )}

            {(state.data?.cardsDue ?? 0) > 0 && (
              <div className="qd-fade-rise flex flex-wrap items-center justify-center" style={{ animationDelay: "1.1s" }}>
                <button type="button" onClick={() => setView("cards")}
                  className="glass-lite inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.97]">
                  <Icon d={I.cards} size={16} /> {state.data?.cardsDue} {state.data?.cardsDue === 1 ? "flashcard" : "flashcards"} due
                </button>
              </div>
            )}
          </main>
        ) : (
          <main className="flex min-h-0 min-w-0 max-w-full flex-1 flex-col pb-2">
            <div className="flex min-w-0 max-w-full items-center justify-between gap-2 pb-2">
              <div className="glass-lite flex rounded-full p-1" role="group" aria-label="Mode">
                {([
                  { m: "work" as Mode, label: "Work Mode", icon: I.board },
                  { m: "chat" as Mode, label: "Chat Mode", icon: I.chat },
                ]).map((t) => (
                  <button
                    key={t.m} type="button" aria-pressed={mode === t.m}
                    onClick={() => { if (t.m !== mode) { setMode(t.m); setSendError(null); } }}
                    className="flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-semibold transition active:scale-[.97] sm:gap-2 sm:px-4 sm:text-sm"
                    style={mode === t.m ? { background: "linear-gradient(155deg,#426f55,#22392c)", color: "#f7f2e7", boxShadow: "0 2px 7px rgba(6,16,11,.26), inset 0 1px 0 rgba(255,255,255,.4)", textShadow: "0 1px 3px rgba(0,0,0,.45)" } : { color: "var(--dim)" }}
                  >
                    <Icon d={t.icon} size={16} /> {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button" onClick={startNewConversation}
                className="glass-lite flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-medium text-[var(--text)] transition hover:-translate-y-px active:scale-[.97] sm:gap-2 sm:px-4 sm:text-sm"
              >
                <Icon d={I.plus} size={16} /> New chat
              </button>
            </div>

            <div className={`grid min-h-0 min-w-0 max-w-full flex-1 gap-3 sm:gap-4 ${mode === "work" ? "grid-rows-[minmax(0,1.02fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-1" : ""}`}>
              {/* conversation column */}
              <section className="flex min-h-0 min-w-0 max-w-full flex-col" aria-label="Conversation with Zion">
                <div ref={scrollRef} onScroll={(e) => saveScroll(chatScrollPos, `${mode}:${conversationId ?? "new"}`, e.currentTarget.scrollTop, "qd-chat-scroll-v1")} className="qd-scroll min-h-0 min-w-0 max-w-full flex-1 space-y-4 overflow-x-hidden overflow-x-hidden overflow-y-auto px-1 py-2">
                  {conversationId != null && conversation.isLoading && messages.length === 0 && (
                    <p role="status" className="py-10 text-center text-sm italic text-[var(--ink-on-scene)]">Restoring this conversation…</p>
                  )}
                  {messages.length === 0 && !pendingText && !conversation.isLoading && (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <SproutMark size={52} />
                      <p className="mt-3 max-w-[300px] font-[family-name:var(--font-serif)] text-xl text-[var(--ink-on-scene)]">
                        {mode === "work" ? "What shall we figure out together?" : "I'm here. What's on your mind?"}
                      </p>
                    </div>
                  )}
                  {messages.map((m, idx) => (
                    <MessageBubble key={m.id} msg={m} mode={mode} prevUserText={[...messages.slice(0, idx)].reverse().find((x) => x.role === "user")?.text ?? ""} showZion={settings.showZion} onOpenCards={() => setView("cards")}
                      onHelp={m.id === latestZionId && !pendingText && !send.isPending ? askForHelp : undefined}
                      onFollowUp={askFollowUp} followUpDisabled={send.isPending || !!pendingText || photoBusy}
                      onAnswerCheck={answerCheck} />
                  ))}
                  {pendingText && (
                    <>
                      <div className="qd-fade-rise flex justify-end">
                        <div className="max-w-[88%] qd-wrap-anywhere qd-user-bubble rounded-[22px] rounded-br-md px-4 py-3 text-[16px] sm:text-[17px] leading-relaxed text-[#f7f2e7]">
                          {pendingPhoto && (
                            <img src={pendingPhoto} alt="Photo you sent Zion" className="mb-2 max-h-56 w-full rounded-2xl object-cover" />
                          )}
                          {pendingText}
                        </div>
                      </div>
                      <div className="qd-fade-rise flex items-center gap-3">
                        {settings.showZion && <ZionAvatar size={36} />}
                        <div className="glass-lite flex min-w-0 max-w-[88%] items-center gap-2 rounded-[22px] rounded-bl-md px-4 py-3.5" role="status" aria-label="Zion is thinking">
                          {[0, 1, 2].map((i) => (
                            <span key={i} className="h-2.5 w-2.5 rounded-full bg-[#2e7d4f]" style={{ animation: `qd-breathe-dot 1.5s ease-in-out ${i * 0.22}s infinite` }} />
                          ))}
                          <span className="ml-1 text-sm italic text-[var(--dim)]">
                            {thinkSecs < 8 ? "Zion is thinking…" : thinkSecs < 20 ? `Still thinking… (${thinkSecs}s) — almost there` : `Taking a little longer (${thinkSecs}s) — hang tight, he retries automatically if needed`}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                  {sendError && (
                    <div role="alert" className="qd-fade-rise glass-lite rounded-[20px] px-4 py-3 text-sm text-[var(--text)]">
                      {sendError}
                    </div>
                  )}
                </div>
                <div className="pt-2">
                  <Composer
                    value={composer} setValue={setComposer} busy={send.isPending || photoBusy} compact
                    placeholder={mode === "work" ? "Answer Zion, or ask…" : "Message Zion…"}
                    onSend={() => doSend(composer)}
                    attachment={attachment}
                    onPhotoClick={() => photoInputRef.current?.click()}
                    onRemovePhoto={removePhoto}
                  />
                  {photoBusy && <p role="status" className="qd-scene-text mt-1.5 text-center text-[13px] italic text-[var(--ink-on-scene)]">Preparing your photo…</p>}
                  {attachError && <p role="alert" className="glass-lite mt-2 rounded-2xl px-4 py-2.5 text-sm text-[var(--text)]">{attachError}</p>}
                  <p className="qd-chat-caption qd-scene-text mt-1.5 text-center text-[13px] italic text-[var(--ink-on-scene)] opacity-80">
                    Zion is AI and can make mistakes. Check important work. Don't share private information.
                  </p>
                </div>
              </section>

              {/* whiteboard column */}
              {mode === "work" && (
                <section data-tour="whiteboard" ref={boardScrollRef}
                  onScroll={(e) => saveScroll(boardScrollPos, boardScrollKey, e.currentTarget.scrollTop, "qd-board-scroll-v1")}
                  className="qd-scroll order-first min-h-0 min-w-0 max-w-full space-y-4 overflow-x-hidden overflow-x-hidden overflow-y-auto py-1 lg:order-none lg:py-3" aria-label="Teaching whiteboards">
                  {boardHistory.length === 0 && !pendingText && <EmptyBoard />}
                  {boardHistory.map((b, i) => (
                    <div key={b.key}>
                      <p className="qd-scene-text px-2 pb-1.5 text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--ink-on-scene)]">
                        Board {i + 1}{b.question ? <span className="qd-wrap-anywhere normal-case tracking-normal"> · {b.question.slice(0, 70)}</span> : null}
                      </p>
                      <Whiteboard board={b.board} boardKey={b.key}
                        quizState={quizAnswers[String(b.key)] ?? null}
                        onQuizAnswer={b.board.quiz ? (sel, typed) => answerQuiz(b.key, b.board.quiz!, sel, typed) : undefined}
                        onQuizContinue={b.board.quiz && b.key === boardHistory[boardHistory.length - 1]?.key ? continueQuiz : undefined}
                        quizBusy={send.isPending || !!pendingText} />
                    </div>
                  ))}
                  {pendingText && (
                    <div>
                      <p className="qd-scene-text px-2 pb-1.5 text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--ink-on-scene)]">
                        Board {boardHistory.length + 1} · {pendingText.slice(0, 70)}
                      </p>
                      <SketchingBoard />
                    </div>
                  )}
                </section>
              )}
            </div>
          </main>
        )}
      </div>

      {/* Essay level popup: choose before Zion answers, remembered */}
      {essayPrompt && profile && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="What level is this essay?"
          style={{ background: "rgba(5,8,18,.45)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
          onClick={() => setEssayPrompt(null)}>
          <div className="qd-fade-rise w-full max-w-[460px] rounded-[30px] p-6"
            style={{
              background: "linear-gradient(155deg, rgba(255,255,255,.34), rgba(255,255,255,.13) 45%, rgba(180,220,255,.16))",
              backdropFilter: "blur(26px) saturate(1.7)", WebkitBackdropFilter: "blur(26px) saturate(1.7)",
              border: "1px solid rgba(255,255,255,.55)",
              boxShadow: "0 30px 70px rgba(0,0,0,.55), 0 8px 24px rgba(0,0,0,.4), inset 0 1.5px 0 rgba(255,255,255,.85), inset 0 -18px 30px rgba(255,255,255,.12), inset 1px 0 0 rgba(255,255,255,.35)",
            }}
            onClick={(e) => e.stopPropagation()}>
            <p className="text-center font-[family-name:var(--font-serif)] text-[26px] font-bold leading-tight text-white" style={{ textShadow: "0 2px 14px rgba(0,0,0,.45)" }}>
              {essayPrompt.uncertain && attachment ? "Is this an essay?" : "What level is this essay?"}
            </p>
            <p className="mt-2 text-center text-[15px] leading-relaxed text-white/90" style={{ textShadow: "0 1px 8px rgba(0,0,0,.4)" }}>
              What level of English do you want Zion's recommendations in?
              Regular won't sound like AP. Your pick is remembered{profile.grade ? ` · ${profile.grade}` : ""}.
            </p>
            <div className="mt-5 flex flex-col gap-2.5" role="group" aria-label="Essay level">
              {([
                ["Regular", "Regular English class — clear, everyday writing"],
                ["Honors", "Honors — stronger analysis, still high-school voice"],
                ["AP", "AP Lang / Lit — nuanced thesis, rhetorical choices"],
                ["Dual Credit", "Dual credit — college standard, explained plainly"],
                ["College", "College — mature academic writing"],
              ] as const).map(([level, sub]) => {
                const remembered = (essayPrompt.explicitLevel || profile.essayLevel) === level;
                return (
                  <button key={level} type="button" autoFocus={remembered}
                    onClick={() => {
                      const ep = essayPrompt;
                      setEssayPrompt(null);
                      saveProfile.mutate({ ...profile, essayLevel: level as Profile["essayLevel"] });
                      doSend(ep.text, ep.mode, ep.convId, { skipEssayPrompt: true, skipWorkPrompt: true, essayLevel: level, essayConfirmed: true });
                    }}
                    className="min-h-[54px] rounded-[20px] px-4 py-2.5 text-left transition hover:-translate-y-0.5 active:scale-[.98]"
                    style={remembered ? {
                      background: "linear-gradient(155deg, rgba(74,222,128,.85), rgba(22,163,74,.75) 55%, rgba(21,128,61,.8))",
                      backdropFilter: "blur(18px) saturate(1.6)", WebkitBackdropFilter: "blur(18px) saturate(1.6)",
                      border: "1px solid rgba(255,255,255,.6)",
                      boxShadow: "0 16px 34px rgba(22,163,74,.45), 0 4px 12px rgba(0,0,0,.35), inset 0 1.5px 0 rgba(255,255,255,.9), inset 0 -12px 20px rgba(0,60,25,.35)",
                    } : {
                      background: "linear-gradient(155deg, rgba(255,255,255,.38), rgba(255,255,255,.14))",
                      backdropFilter: "blur(20px) saturate(1.6)", WebkitBackdropFilter: "blur(20px) saturate(1.6)",
                      border: "1px solid rgba(255,255,255,.65)",
                      boxShadow: "0 16px 34px rgba(0,0,0,.4), inset 0 1.5px 0 rgba(255,255,255,.95), inset 0 -12px 20px rgba(255,255,255,.14)",
                    }}>
                    <span className="block text-[16px] font-bold text-white" style={{ textShadow: "0 1px 8px rgba(0,0,0,.45)" }}>
                      {level}{remembered ? " · remembered" : ""}
                    </span>
                    <span className="block text-[13px] text-white/85" style={{ textShadow: "0 1px 6px rgba(0,0,0,.4)" }}>{sub}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {essayPrompt.uncertain && (
                <button type="button"
                  onClick={() => { const ep = essayPrompt; setEssayPrompt(null); doSend(ep.text, ep.mode, ep.convId, { skipEssayPrompt: true }); }}
                  className="min-h-[44px] rounded-full px-4 text-sm font-semibold text-white transition active:scale-[.97]"
                  style={{ background: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.5)", textShadow: "0 1px 6px rgba(0,0,0,.4)" }}>
                  This isn't an essay — just send it
                </button>
              )}
              <button type="button" onClick={() => setEssayPrompt(null)}
                className="min-h-[44px] rounded-full px-4 text-sm font-semibold text-white/90 transition active:scale-[.97]"
                style={{ textShadow: "0 1px 6px rgba(0,0,0,.4)" }}>
                Keep editing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat problem -> Work Mode offer: liquid glass popup */}
      {workPrompt && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-label="Zion spotted a problem"
          style={{ background: "rgba(5,8,18,.45)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
          onClick={() => setWorkPrompt(null)}>
          <div className="qd-fade-rise w-full max-w-[430px] rounded-[30px] p-6 text-center"
            style={{
              background: "linear-gradient(155deg, rgba(255,255,255,.34), rgba(255,255,255,.13) 45%, rgba(180,220,255,.16))",
              backdropFilter: "blur(26px) saturate(1.7)", WebkitBackdropFilter: "blur(26px) saturate(1.7)",
              border: "1px solid rgba(255,255,255,.55)",
              boxShadow: "0 30px 70px rgba(0,0,0,.55), 0 8px 24px rgba(0,0,0,.4), inset 0 1.5px 0 rgba(255,255,255,.85), inset 0 -18px 30px rgba(255,255,255,.12), inset 1px 0 0 rgba(255,255,255,.35)",
            }}
            onClick={(e) => e.stopPropagation()}>
            <p className="font-[family-name:var(--font-serif)] text-[26px] font-bold leading-tight text-white" style={{ textShadow: "0 2px 14px rgba(0,0,0,.45)" }}>
              Zion spotted a problem
            </p>
            <p className="mt-2 text-[15px] leading-relaxed text-white/90" style={{ textShadow: "0 1px 8px rgba(0,0,0,.4)" }}>
              {workPrompt.hasPhoto ? "That photo is a problem, and problems belong in Work Mode. " : "Problems belong in Work Mode. "}
              Zion will solve it step by step on the whiteboard — that's where it makes sense.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button type="button" autoFocus
                onClick={() => { const wp = workPrompt; setWorkPrompt(null); doSend(wp.text, "work", modeConv.work, { skipWorkPrompt: true }); }}
                className="min-h-[54px] rounded-full text-[16px] font-bold text-white transition hover:-translate-y-0.5 active:scale-[.98]"
                style={{
                  background: "linear-gradient(155deg, rgba(74,222,128,.85), rgba(22,163,74,.75) 55%, rgba(21,128,61,.8))",
                  backdropFilter: "blur(18px) saturate(1.6)", WebkitBackdropFilter: "blur(18px) saturate(1.6)",
                  border: "1px solid rgba(255,255,255,.6)",
                  boxShadow: "0 16px 34px rgba(22,163,74,.45), 0 4px 12px rgba(0,0,0,.35), inset 0 1.5px 0 rgba(255,255,255,.9), inset 0 -12px 20px rgba(0,60,25,.35)",
                  textShadow: "0 1px 6px rgba(0,60,25,.5)",
                }}>
                Go to Work Mode
              </button>
              <button type="button"
                onClick={() => { const wp = workPrompt; setWorkPrompt(null); doSend(wp.text, "chat", wp.convId, { skipWorkPrompt: true }); }}
                className="min-h-[54px] rounded-full text-[16px] font-bold text-white transition hover:-translate-y-0.5 active:scale-[.98]"
                style={{
                  background: "linear-gradient(155deg, rgba(255,255,255,.38), rgba(255,255,255,.14))",
                  backdropFilter: "blur(20px) saturate(1.6)", WebkitBackdropFilter: "blur(20px) saturate(1.6)",
                  border: "1px solid rgba(255,255,255,.65)",
                  boxShadow: "0 16px 34px rgba(0,0,0,.4), inset 0 1.5px 0 rgba(255,255,255,.95), inset 0 -12px 20px rgba(255,255,255,.14)",
                  textShadow: "0 1px 8px rgba(0,0,0,.45)",
                }}>
                Solve here
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exam Mode banner: countdown + end/score */}
      {exam && view === "chat" && (
        <div className="glass-lite qd-liquid qd-fade-rise pointer-events-auto fixed left-1/2 top-[calc(env(safe-area-inset-top,0px)+76px)] z-30 flex -translate-x-1/2 items-center gap-3 rounded-full py-2 pl-4 pr-2" role="status" aria-label="Exam in progress">
          <span className="whitespace-nowrap text-sm font-bold text-[var(--text)]">
            ★ Exam · {exam.subject} · {Math.floor(examLeft / 60)}:{String(examLeft % 60).padStart(2, "0")}
            {examLeft === 0 ? " · time!" : ""}
          </span>
          <button type="button" className="min-h-[44px] shrink-0 rounded-full px-4 text-sm font-bold text-[#3a2a05] transition active:scale-[.97]"
            style={{ background: "linear-gradient(155deg,#ffe9a8,#f5c542 55%,#e0a81e)" }}
            onClick={() => {
              const label = exam.subject;
              setExam(null);
              doSend(`End exam. Score my ${label} exam now: my score, every mistake with the correct answer and why, what I did well, and exactly what to review next.`,
                "work", conversationId, { keepDraft: true, skipWorkPrompt: true, skipEssayPrompt: true, proContext: { exam: `${label} — scoring` } });
            }}>
            End &amp; score
          </button>
        </div>
      )}

      {paywallFeature && (
        <Paywall feature={paywallFeature} plan={plan} onClose={() => setPaywallFeature(null)}
          onPlanChange={() => { void queryClient.invalidateQueries({ queryKey: ["state"] }); setPaywallFeature(null); }} />
      )}
      {voiceOpen && (
        <VoiceCall
          onClose={() => setVoiceOpen(false)}
          onAsk={async (text) => {
            const data = await api.sendMessage({
              text, mode: "chat", conversationId: modeConv.chat, image: null,
              proContext: { voice: true },
            });
            track("question", { subject: subjectFor(data.zionMessage?.topic, data.zionMessage?.board), plan: plan.tier, mode: "chat", feature: "voice_call" });
            setConversationId(data.conversationId, "chat");
            void queryClient.invalidateQueries({ queryKey: ["conversation", data.conversationId] });
            void queryClient.invalidateQueries({ queryKey: ["state"] });
            if (data.error && !data.zionMessage) throw new Error(data.error);
            return data.zionMessage?.text ?? "Hmm, I lost that. Ask me again?";
          }}
        />
      )}

      {/* drawer */}
      {drawer && (
        <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setDrawer(false)}>
          <aside
            className="glass-lite qd-liquid qd-fade-rise flex h-full w-[min(340px,88vw)] flex-col rounded-r-[32px] p-5 pt-safe"
            onClick={(e) => e.stopPropagation()}
            aria-label="Menu"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <SproutMark size={28} />
                <span className="font-[family-name:var(--font-serif)] text-[22px] font-semibold text-[var(--text)]">Quiet Desk.</span>
              </span>
              <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--dim)] transition hover:text-[var(--text)] active:scale-95">
                <Icon d={I.x} />
              </button>
            </div>

            <button
              type="button" onClick={startNewConversation}
              className="mt-5 flex min-h-[52px] items-center justify-center gap-2 rounded-full qd-primary text-[15px] font-semibold transition hover:-translate-y-px active:scale-[.98]"
            >
              <Icon d={I.plus} size={17} /> New conversation
            </button>

            <div className="mt-5 flex items-center gap-3 rounded-2xl px-2 py-1">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[rgba(227,185,78,.25)] text-[#b98a1e]">
                <Icon d={I.flame} size={20} />
              </span>
              <span className="text-sm text-[var(--text)]">
                {streak > 0 ? <><strong>{streak}-day</strong> study streak. Keep it gentle.</> : "No streak yet — today can be day one."}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { setDrawer(false); setView("cards"); }}
                className="glass-lite flex min-h-[64px] flex-col items-start justify-center gap-0.5 rounded-2xl px-3.5 py-2.5 text-left transition hover:-translate-y-px active:scale-[.98]">
                <span className="flex items-center gap-2 text-[15px] font-semibold text-[var(--text)]"><Icon d={I.cards} size={18} /> Flashcards</span>
                <span className="text-[13px] text-[var(--dim)]">
                  {(state.data?.cardsTotal ?? 0) === 0 ? "None yet" : `${state.data?.cardsDue ?? 0} due · ${state.data?.cardsTotal} total`}
                </span>
              </button>
              <button type="button" onClick={() => { setDrawer(false); setView("progress"); }}
                className="glass-lite flex min-h-[64px] flex-col items-start justify-center gap-0.5 rounded-2xl px-3.5 py-2.5 text-left transition hover:-translate-y-px active:scale-[.98]">
                <span className="flex items-center gap-2 text-[15px] font-semibold text-[var(--text)]"><Icon d={I.chart} size={18} /> My progress</span>
                <span className="text-[13px] text-[var(--dim)]">Topics &amp; check questions</span>
              </button>
            </div>

            <h2 className="mt-5 text-[12px] font-semibold uppercase tracking-[0.24em] text-[var(--dim)]">Conversations</h2>
            <div className="qd-scroll mt-2 min-h-0 flex-1 space-y-1.5 overflow-x-hidden overflow-y-auto pr-1">
              {conversations.length === 0 && (
                <div className="flex flex-col items-center py-8 text-center">
                  <SproutMark size={40} />
                  <p className="mt-2 text-sm text-[var(--dim)]">Nothing here yet.<br />Your first question plants the seed.</p>
                </div>
              )}
              {conversations.map((c) => (
                <div key={c.id} className="group flex items-center gap-1 rounded-2xl transition hover:bg-white/10" style={c.id === conversationId ? { background: "rgba(127,168,140,.22)" } : undefined}>
                  <button type="button" onClick={() => openConversation(c.id, c.mode)} className="min-h-[52px] min-w-0 flex-1 px-3 py-2 text-left">
                    <span className="block truncate text-[15px] font-medium text-[var(--text)]">{c.title}</span>
                    <span className="block text-[12px] text-[var(--dim)]">
                      {c.mode === "work" ? "Work Mode" : "Chat Mode"} · {c.messageCount} messages
                    </span>
                  </button>
                  <button
                    type="button" aria-label={`Delete conversation ${c.title}`}
                    onClick={() => deleteConv.mutate(c.id)}
                    className="mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)] opacity-70 transition hover:text-[#c0392b] active:scale-95"
                  >
                    <Icon d={I.trash} size={17} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1 border-t border-[var(--border)] pt-3">
              <button type="button" onClick={() => { setDrawer(false); setView("pro"); }} className="flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-3 text-[15px] font-semibold text-[var(--text)] transition hover:bg-white/10">
                <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full text-[13px] text-[#3a2a05]" style={{ background: "linear-gradient(150deg,#ffe9a8,#e0a81e)" }}>★</span>
                Quiet Desk Pro{plan.tier === "pro" ? " · on" : ""}
              </button>
              <button type="button" onClick={() => { setDrawer(false); setPersonalizeOpen(true); }} className="flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-3 text-[15px] font-medium text-[var(--text)] transition hover:bg-white/10">
                <SproutMark size={22} /> Make it yours{profile?.name ? ` (${profile.name})` : ""}
              </button>
              <button type="button" onClick={() => { setDrawer(false); setSettingsOpen(true); }} className="flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-3 text-[15px] font-medium text-[var(--text)] transition hover:bg-white/10">
                <Icon d={I.gear} size={20} /> Desk settings
              </button>
              <button type="button" onClick={replayTutorial} className="flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-3 text-[15px] font-medium text-[var(--text)] transition hover:bg-white/10">
                <Icon d={I.help} size={20} /> Tutorial
              </button>
              <div className="flex gap-2 px-3 pt-1 text-[13px] font-medium text-[var(--dim)]">
                <button type="button" onClick={() => setLegalOpen("privacy")} className="min-h-[44px] underline underline-offset-2">Privacy</button>
                <button type="button" onClick={() => setLegalOpen("terms")} className="min-h-[44px] underline underline-offset-2">Terms</button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* settings / profile */}
      {settingsOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/30 p-3 sm:items-center" onClick={() => setSettingsOpen(false)}>
          <div
            className="glass-lite qd-liquid qd-fade-rise max-h-[88dvh] w-full max-w-md overflow-x-hidden overflow-y-auto rounded-[32px] p-6"
            onClick={(e) => e.stopPropagation()}
            role="dialog" aria-modal="true" aria-label="Desk settings"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full qd-primary font-[family-name:var(--font-serif)] text-xl font-semibold">
                  {(profile?.name?.trim()?.[0] ?? "G").toUpperCase()}
                </span>
                <span>
                  <span className="block font-[family-name:var(--font-serif)] text-xl font-semibold text-[var(--text)]">
                    {profile?.name?.trim() || "Guest"}
                  </span>
                  <span className="block text-[13px] text-[var(--dim)]">
                    {[profile?.grade, profile?.subject && `hardest: ${profile.subject}`, streak > 0 && `${streak}-day streak`].filter(Boolean).join(" · ") || "Your quiet little desk"}
                  </span>
                </span>
              </div>
              <button type="button" aria-label="Close settings" onClick={() => setSettingsOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--dim)] transition hover:text-[var(--text)] active:scale-95">
                <Icon d={I.x} />
              </button>
            </div>

            <AccountSection onLegal={setLegalOpen} />

            <h3 className="mt-6 text-[12px] font-semibold uppercase tracking-[0.24em] text-[var(--dim)]">Environment</h3>
            <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Environment">
              {([
                { v: "auto" as const, label: "Auto" },
                { v: "day" as const, label: "Day" },
                { v: "night" as const, label: "Night" },
              ]).map((o) => (
                <button
                  key={o.v} type="button" aria-pressed={settings.theme === o.v}
                  onClick={() => updateSettings({ ...settings, theme: o.v })}
                  className="min-h-[48px] rounded-2xl text-[15px] font-medium transition active:scale-[.97]"
                  style={settings.theme === o.v
                    ? { background: "linear-gradient(155deg,#426f55,#22392c)", color: "#f7f2e7", boxShadow: "0 2px 7px rgba(6,16,11,.26), inset 0 1px 0 rgba(255,255,255,.4)", textShadow: "0 1px 3px rgba(0,0,0,.45)" }
                    : { background: "rgba(127,168,140,.16)", color: "var(--text)", border: "1px solid var(--border)" }}
                >
                  {o.label}
                </button>
              ))}
            </div>

            <div className="mt-4 divide-y divide-[var(--border)]">
              <Toggle label="Focus mode" sub="Hide the landscape. Just you and the work." value={settings.focusMode} onChange={(v) => updateSettings({ ...settings, focusMode: v })} />
              <Toggle label="Quiet mode" sub="Calmer scene, fewer prompts on screen." value={settings.quietMode} onChange={(v) => updateSettings({ ...settings, quietMode: v })} />
              <Toggle label="Show Zion" sub="Zion's face beside replies." value={settings.showZion} onChange={(v) => updateSettings({ ...settings, showZion: v })} />
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { setSettingsOpen(false); setView("cards"); }}
                className="glass-lite flex min-h-[52px] items-center justify-center gap-2 rounded-full text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
                <Icon d={I.cards} size={17} /> Flashcards{(state.data?.cardsDue ?? 0) > 0 ? ` (${state.data?.cardsDue} due)` : ""}
              </button>
              <button type="button" onClick={() => { setSettingsOpen(false); setView("progress"); }}
                className="glass-lite flex min-h-[52px] items-center justify-center gap-2 rounded-full text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
                <Icon d={I.chart} size={17} /> My progress
              </button>
            </div>
            <button
              type="button" onClick={replayTutorial}
              className="glass-lite mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]"
            >
              <Icon d={I.help} size={17} /> Tutorial
            </button>
            <h3 className="mt-6 text-[12px] font-semibold uppercase tracking-[0.24em] text-[var(--dim)]">Quiet Desk Pro</h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <ProBadge plan={plan} />
              <button type="button" onClick={() => { setSettingsOpen(false); setView("pro"); }}
                className="glass-lite flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
                ★ {plan.tier === "pro" ? "Your Pro desk" : "Exam Mode, plans & voice calls"}
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button"
                onClick={() => {
                  const shareData = { title: "Quiet Desk — calm AI study companion", text: "Quiet Desk: Zion teaches step by step on a whiteboard, turns photos of worksheets into lessons, and makes flashcards for you.", url: "https://quiet-desk-app.vercel.app/" };
                  if (navigator.share) void navigator.share(shareData).catch(() => {});
                  else void navigator.clipboard?.writeText(shareData.url).then(() => window.alert("Link copied — send it to a friend!")).catch(() => window.prompt("Copy this link:", shareData.url));
                }}
                className="glass-lite flex min-h-[52px] items-center justify-center rounded-full text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
                Share Quiet Desk
              </button>
              <a href="/owner.html" className="glass-lite flex min-h-[52px] items-center justify-center rounded-full text-sm font-semibold text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
                Owner tracker
              </a>
            </div>
            <h3 className="mt-6 text-[12px] font-semibold uppercase tracking-[0.24em] text-[var(--dim)]">Your data</h3>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => {
                  const blob = new Blob([JSON.stringify(exportUserData(), null, 2)], { type: "application/json" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url; a.download = "quiet-desk-data.json"; a.click();
                  URL.revokeObjectURL(url);
                }}
                className="glass-lite flex min-h-[52px] items-center justify-center rounded-full text-sm font-semibold text-[var(--text)] transition active:scale-[.98]">
                Export my data
              </button>
              <button type="button" onClick={() => {
                  if (!window.confirm("Delete Quiet Desk data on this device? If you are signed in, use Delete synced desk data above too. This cannot be undone.")) return;
                  clearLocalData(); window.location.reload();
                }}
                className="glass-lite flex min-h-[52px] items-center justify-center rounded-full text-sm font-semibold text-[#b42318] transition active:scale-[.98]">
                Delete device data
              </button>
            </div>
            <div className="mt-2 flex gap-4 px-1 text-[13px] font-medium text-[var(--dim)]">
              <button type="button" onClick={() => setLegalOpen("privacy")} className="min-h-[44px] underline underline-offset-2">Privacy Policy</button>
              <button type="button" onClick={() => setLegalOpen("terms")} className="min-h-[44px] underline underline-offset-2">Terms of Use</button>
            </div>
            <button
              type="button"
              onClick={() => { setSettingsOpen(false); setPersonalizeOpen(true); }}
              className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full qd-primary text-[15px] font-semibold transition hover:-translate-y-px active:scale-[.98]"
            >
              <SproutMark size={20} /> Edit personalization
            </button>
          </div>
        </div>
      )}

      {tutorialOpen && !loading && (
        <Tutorial onPrepare={prepareTourStep} onClose={closeTutorial} />
      )}

      {factsOpen && !loading && !tutorialOpen && !personalizeOpen && (
        <QuietDeskFacts onContinue={() => {
          try { window.localStorage.setItem(FACTS_KEY, "1"); } catch { /* private mode */ }
          setFactsOpen(false);
          setView("home");
        }} />
      )}

      {legalOpen && <LegalModal kind={legalOpen} onClose={() => setLegalOpen(null)} />}

      {personalizeOpen && profile && (
        <Personalize
          initial={profile}
          onSave={(p) => saveProfile.mutate(p)}
          onLegal={setLegalOpen}
        />
      )}
    </div>
  );
}

/* Chat Mode image card: 3-4 COMPACT pictures showing what Zion is
   talking about, inside the bubble in a liquid-glass frame — a
   small grid (never one giant image), each taped up like the
   whiteboard collage with its own caption + tiny Wikimedia
   credit. Photo boxes are 4:3, max ~220px wide each, and the
   WHOLE photo fits inside (object-contain) — never a wide
   panorama crop that cuts off the subject's head.
   Photos that fail to load drop out; none left (or a concept with
   no photographable subjects) -> small hand-drawn illustration on
   warm white. Older messages with only image.photo still show
   their single (compact) photo. */
const GENERIC_CHAT_DIAGRAMS = new Set(["spark", "bulb", "target", "stairs", "shield", "flow", "steps", "cycle", "compare"]);
function ChatImageCard({ image, problem = false }: { image: NonNullable<Msg["chatImage"]>; problem?: boolean }) {
  const [failed, setFailed] = useState<string[]>([]);
  const [lightbox, setLightbox] = useState<{ url: string; caption: string; credit?: string; license?: string; sourceUrl?: string; provider?: string } | null>(null);
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLightbox(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);
  const stored = (image.photos ?? []).filter((ph) => ph?.url);
  const all = stored.length ? stored : image.photo?.url ? [image.photo] : [];
  // Old-history QA: faint diagrams/anatomy plates/maps/logos stored
  // by older versions never re-render; subject drawing replaces them.
  const photos = all.filter((ph) => !failed.includes(ph.url)
    && !/(diagram|anatomy|schematic|labelled|labeled|engraving|map|logo|herbarium|microscop)/i.test(`${ph.url} ${ph.caption ?? ""}`)).slice(0, 4);
  const subjectText = `${image.caption} ${image.description ?? ""}`.toLowerCase();
  const subjectDiagram = /finger|hand|thumb|palm/.test(subjectText) ? "hand"
    : /panda/.test(subjectText) ? "panda"
    : /computer|laptop/.test(subjectText) ? "computer"
    : /heart/.test(subjectText) ? "heartpump" : null;
  const diagram = subjectDiagram
    ?? (image.diagram && !GENERIC_CHAT_DIAGRAMS.has(image.diagram)
      && !(image.diagram === "bone" && /finger|hand/.test(subjectText))
      && !(image.diagram === "dog" && /panda/.test(subjectText)) ? image.diagram : null);
  // Chat math/problem: no card at all unless specific diagram.
  if (problem && !["graph", "triangle", "fraction"].includes(diagram ?? "")) return null;
  if (!photos.length && !diagram) return null;
  const tilts = [-1, 1.3, -1.6, 0.9];
  const description = (image.description || "").trim();
  const question = (image.question || "").trim();
  return (
    <figure className="glass-lite qd-liquid mt-2.5 max-w-full overflow-visible rounded-[18px] p-2 pb-2.5">
      {photos.length ? (
        <div className={
          photos.length === 1 ? "mx-auto w-full max-w-[min(520px,100%)]"
          : photos.length === 2 ? "mx-auto grid w-full max-w-[min(600px,100%)] grid-cols-2 gap-2.5"
          : "mx-auto grid w-full max-w-[min(600px,100%)] grid-cols-2 gap-2.5"
        }>
          {photos.map((photo, i) => {
            const main = i === 0;
            const caption = photo.caption || (main ? image.caption : "");
            return (
              <div key={photo.url} className="min-w-0 max-w-full" style={{ transform: `rotate(${tilts[i % tilts.length]}deg)` }}>
                <button type="button" aria-label={`View ${caption || "image"} up close`}
                  onClick={() => setLightbox({ url: photo.url, caption: caption || image.caption || "", credit: photo.credit, license: photo.license, sourceUrl: photo.sourceUrl, provider: photo.provider })}
                  className="relative block w-full cursor-zoom-in rounded-[12px] p-[5px] text-left transition hover:scale-[1.015] active:scale-[.99]"
                  style={{
                    background: "#ffffff",
                    border: "2.5px solid #1e2a3a",
                    borderRadius: "13px 16px 12px 17px / 16px 12px 17px 13px",
                    boxShadow: "0 2px 5px rgba(30,42,58,.25), 0 10px 22px rgba(30,42,58,.28)",
                  }}>
                  <img src={photo.url} alt={caption || image.caption || "Photo"} loading="lazy"
                    onError={() => setFailed((f) => [...f, photo.url])}
                    className="block aspect-[4/3] w-full rounded-[8px] object-contain" style={{ background: "#f4f1e8" }} />
                  <div aria-hidden="true" className="absolute left-1 top-1 h-3.5 w-9 rounded-[2px]"
                    style={{ background: "rgba(255,233,138,.8)", transform: "rotate(-38deg)", boxShadow: "0 1px 3px rgba(30,42,58,.18)" }} />
                  <div aria-hidden="true" className="absolute right-1 top-1 h-3.5 w-9 rounded-[2px]"
                    style={{ background: "rgba(255,233,138,.8)", transform: "rotate(38deg)", boxShadow: "0 1px 3px rgba(30,42,58,.18)" }} />
                  <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">Tap to zoom</span>
                  {caption && (
                    <span className="block w-full whitespace-normal break-words px-1 pb-1 pt-2 text-center text-[15px] font-bold leading-snug text-[var(--text)]">
                      {caption}
                    </span>
                  )}
                </button>
                <div className="break-words px-1 pb-0.5 text-center text-[10.5px] leading-snug opacity-70"
                  title={`${photo.credit} · ${photo.license}`}>
                  Photo: {photo.credit} · {photo.license} ·{" "}
                  <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{photo.provider || "Wikimedia Commons"}</a>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="mx-auto w-full max-w-[min(440px,100%)] rounded-[14px] px-3 py-2"
            style={{ background: "linear-gradient(158deg,#ffffff 0%,#fdfdf7 55%,#f4f4ea 100%)", boxShadow: "inset 0 2px 14px rgba(30,42,58,.14)" }}>
            <ChatDrawing kind={diagram!} />
          </div>
          {image.caption && (
            <figcaption className="w-full whitespace-normal break-words px-1.5 pb-1 pt-2 text-center text-[15px] font-bold leading-snug text-[var(--text)]">
              {image.caption}
            </figcaption>
          )}
        </>
      )}
      {/* detailed description, its own block — not all together */}
      {description && (
        <p className="mx-auto max-w-full px-2 pb-1 pt-2 text-[14.5px] leading-relaxed text-[var(--text)]">
          {description}
        </p>
      )}
      {/* the question under the image, in bold */}
      {question && (
        <p className="mx-auto max-w-full px-2 pb-1.5 pt-1 text-[15px] font-bold leading-snug text-[var(--text)]">
          {question}
        </p>
      )}
      {lightbox && createPortal(
        <div role="dialog" aria-modal="true" aria-label={lightbox.caption || "Image close-up"}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-3 bg-black/90 p-4"
          onClick={() => setLightbox(null)}>
          <img src={lightbox.url} alt={lightbox.caption || "Image close-up"}
            className="max-h-[78svh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
            style={{ background: "#f4f1e8" }} onClick={(e) => e.stopPropagation()} />
          {lightbox.caption && <p className="max-w-[640px] text-center text-lg font-bold text-white">{lightbox.caption}</p>}
          {description && <p className="max-w-[640px] text-center text-[15px] leading-relaxed text-white/85">{description}</p>}
          {lightbox.credit && (
            <p className="text-center text-xs text-white/60">
              Photo: {lightbox.credit} · {lightbox.license}
              {lightbox.sourceUrl && <> · <a href={lightbox.sourceUrl} target="_blank" rel="noreferrer" className="underline" onClick={(e) => e.stopPropagation()}>{lightbox.provider || "Wikimedia Commons"}</a></>}
            </p>
          )}
          <button type="button" onClick={() => setLightbox(null)}
            className="min-h-[44px] rounded-full bg-white px-5 text-sm font-bold text-black active:scale-95">
            Close
          </button>
        </div>, document.body
      )}
    </figure>
  );
}

const MessageBubble = memo(function MessageBubble({ msg, showZion, onOpenCards, onHelp, onFollowUp, followUpDisabled, onAnswerCheck, mode = "work", prevUserText = "" }: {
  msg: Msg; showZion: boolean; onOpenCards: () => void; onHelp?: (kind: HelpKind) => void;
  onFollowUp?: (question: string) => void; followUpDisabled?: boolean; onAnswerCheck?: () => void;
  mode?: Mode; prevUserText?: string;
}) {
  const [highlight, setHighlight] = useState(-1);
  if (msg.role === "user") {
    return (
      <div className="qd-fade-rise flex justify-end">
        <div className="max-w-[88%] whitespace-pre-wrap qd-wrap-anywhere qd-user-bubble rounded-[22px] rounded-br-md px-4 py-3 text-[16px] sm:text-[17px] leading-relaxed text-[#f7f2e7]">
          {msg.imageUrl && (
            <img src={msg.imageUrl} alt="Photo you sent Zion" loading="lazy" className="mb-2 max-h-64 w-full rounded-2xl object-cover" />
          )}
          {msg.text}
        </div>
      </div>
    );
  }
  const problemAsk = /\b(solve|calculate|compute|factor|simplify|evaluate|homework|worksheet|equation|derivative|integral|graph|prove|conjugate|balance|essay|grammar|completing the square|quadratic|algebra|is this right|is this correct|check my)\b/i.test(prevUserText)
    || /\d\s*[-+*/=x×÷]\s*\d/.test(prevUserText) || /[a-z]\s*=\s*[-\d(]/i.test(prevUserText)
    || /\b(problem|equation)\s+\d+\b/i.test(msg.text) || !!msg.verifyHint;
  return (
    <div className="qd-fade-rise flex items-start gap-2.5">
      {showZion && <ZionAvatar size={36} />}
      <div className="min-w-0 max-w-[92%] sm:max-w-[90%]">
        <div className="glass-lite qd-wrap-anywhere max-w-full overflow-hidden rounded-[22px] rounded-bl-md px-4 py-3 text-[16px] leading-relaxed text-[var(--text)] sm:text-[17px]">
          <ZionText text={msg.text} highlight={highlight} onFollowUp={onFollowUp} followUpDisabled={followUpDisabled} suppressFollowUp={!!msg.checkQuestion || !!msg.board?.quiz} marks={mode === "work" ? "full" : (/^\s*\*{0,2}\s*1\s*[.)]\s/m.test(msg.text) && /^\s*\*{0,2}\s*2\s*[.)]\s/m.test(msg.text) ? "info" : problemAsk ? "none" : "info")} />
          {msg.chatImage && mode === "chat" && <ChatImageCard image={msg.chatImage} problem={problemAsk} />}
          {msg.verifyHint && (
            <p className="mt-3 flex items-start gap-2 rounded-2xl bg-[rgba(227,185,78,.2)] px-3.5 py-2.5 text-[13.5px] leading-snug text-[var(--text)]">
              <span className="mt-0.5 shrink-0 text-[#9a7414]"><Icon d={I.check} size={15} /></span>
              <span><strong className="font-semibold">Double-check:</strong> <MathText text={msg.verifyHint} variant="inline" /></span>
            </p>
          )}
          {msg.checkQuestion && !msg.board?.quiz && (
            <button
              type="button"
              onClick={onAnswerCheck}
              disabled={!onAnswerCheck || followUpDisabled}
              aria-label={`Answer the quick check: ${msg.checkQuestion}`}
              title="Tap to answer"
              className="qd-inset-well mt-3 block w-full rounded-2xl bg-[rgba(127,168,140,.22)] px-3.5 py-2.5 text-left transition hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(46,125,79,.75)] active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#2e7d4f]">Quick check</span>
              <span className="mt-0.5 block text-[15px] font-medium leading-snug"><MathText text={msg.checkQuestion} variant="inline" /></span>
              <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2e7d4f]">Tap to answer ↓</span>
            </button>
          )}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {msg.flashcardsSaved > 0 && (
            <button type="button" onClick={onOpenCards}
              className="glass-lite inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[var(--text)] transition hover:-translate-y-px active:scale-[.98]">
              <Icon d={I.cards} size={16} /> {msg.flashcardsSaved} {msg.flashcardsSaved === 1 ? "flashcard" : "flashcards"} saved
            </button>
          )}
          <ListenButton text={msg.checkQuestion && !msg.text.includes(msg.checkQuestion) ? `${msg.text} ${msg.checkQuestion}` : msg.text} onSentence={setHighlight} />
        </div>
        {onHelp && (msg.board || msg.checkQuestion || msg.verifyHint || msg.chatImage) && (
          <div className="qd-fade-rise mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Need more help with this?">
            {HELP_PILLS.map((pill) => (
              <button key={pill.kind} type="button" aria-label={pill.aria} onClick={() => onHelp(pill.kind)}
                className={`glass-lite qd-liquid inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] transition hover:-translate-y-px active:scale-[.97] ${pill.kind === "still" ? "font-semibold text-[#2e7d4f]" : "font-medium text-[var(--text)]"}`}>
                <Icon d={pill.icon} size={15} /> {pill.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});
