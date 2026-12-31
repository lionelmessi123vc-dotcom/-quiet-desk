import type { CSSProperties, ReactNode } from "react";
import type { ApiResponse } from "./api";
import type { api } from "./api";

export type Board = NonNullable<
  ApiResponse<typeof api, "getConversation">["messages"][number]["board"]
>;

/* The teacher's whiteboard: always warm white, aluminum frame, marker
   tray, gloss, soft black shadow. Content is CENTERED and balanced,
   arrows show the flow, and hand-drawn-style illustrations (sun, plant,
   apple, droplet...) sit alongside the marker writing. No emojis, ever.
   Everything sketches itself in stroke by stroke. */

const INK = "#1e2a3a";
const GREEN = "#2e7d4f";
const AMBER = "#c47b12";
const RED = "#c0392b";
const BLUE = "#2b5ea7";

function vars(delay: number, len = 600, dur = 0.8): CSSProperties {
  return { "--delay": `${delay}s`, "--len": len, "--dur": `${dur}s` } as CSSProperties;
}

function SketchPath({
  d, delay, stroke = INK, width = 3.4, len = 500, dur = 0.8, fill = "none", opacity = 1,
}: {
  d: string; delay: number; stroke?: string; width?: number; len?: number; dur?: number; fill?: string; opacity?: number;
}) {
  return (
    <path
      d={d}
      className="qd-draw-path"
      style={vars(delay, len, dur)}
      fill={fill}
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    />
  );
}

function Arrow({ x1, y1, x2, y2, delay, color = INK, bend = 18 }: {
  x1: number; y1: number; x2: number; y2: number; delay: number; color?: string; bend?: number;
}) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 - bend;
  const angle = Math.atan2(y2 - my, x2 - mx);
  const a1 = angle + Math.PI * 0.82;
  const a2 = angle - Math.PI * 0.82;
  const head = 13;
  return (
    <g>
      <SketchPath d={`M ${x1} ${y1} Q ${mx} ${my}, ${x2} ${y2}`} delay={delay} stroke={color} width={3.6} len={260} dur={0.55} />
      <SketchPath
        d={`M ${x2 + Math.cos(a1) * head} ${y2 + Math.sin(a1) * head} L ${x2} ${y2} L ${x2 + Math.cos(a2) * head} ${y2 + Math.sin(a2) * head}`}
        delay={delay + 0.45} stroke={color} width={3.6} len={60} dur={0.3}
      />
    </g>
  );
}

/* ---- little marker illustrations ---- */

function SunIllo({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r="30" fill="#ffd94d" opacity="0.55" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -30 2 A 30 30 0 1 1 30 -3 A 30 30 0 1 1 -29 6" delay={delay} stroke={AMBER} width={4} len={220} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => {
        const r1 = 40, r2 = 56;
        const rad = (a * Math.PI) / 180;
        return (
          <SketchPath
            key={a}
            d={`M ${Math.cos(rad) * r1} ${Math.sin(rad) * r1} L ${Math.cos(rad) * r2} ${Math.sin(rad) * r2}`}
            delay={delay + 0.35 + i * 0.07} stroke={AMBER} width={4} len={30} dur={0.3}
          />
        );
      })}
      <circle cx="-10" cy="-4" r="3" fill={INK} className="qd-board-pop" style={vars(delay + 0.9)} />
      <circle cx="11" cy="-4" r="3" fill={INK} className="qd-board-pop" style={vars(delay + 0.95)} />
      <SketchPath d="M -11 9 Q 0 19, 12 8" delay={delay + 1} stroke={INK} width={3.2} len={40} dur={0.35} />
    </g>
  );
}

function PlantIllo({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* soil line */}
      <SketchPath d="M -88 62 Q -30 55, 8 61 Q 48 67, 90 59" delay={delay} stroke="#8a5a3b" width={4} len={200} />
      {/* roots */}
      <SketchPath d="M 0 62 Q -4 82, -18 98 M 0 62 Q 2 86, -2 104 M 0 62 Q 8 80, 20 94" delay={delay + 0.5} stroke="#8a5a3b" width={3} len={160} />
      {/* stem */}
      <SketchPath d="M 0 62 C -3 30, 3 0, 0 -38" delay={delay + 0.25} stroke={GREEN} width={4.4} len={130} />
      {/* leaves */}
      <path d="M 0 -6 C -34 -26, -56 -20, -64 -44 C -38 -50, -8 -38, 0 -6 Z" fill="#7fc98a" opacity="0.75" className="qd-board-pop" style={vars(delay + 0.85)} />
      <SketchPath d="M 0 -6 C -34 -26, -56 -20, -64 -44 C -38 -50, -8 -38, 0 -6" delay={delay + 0.7} stroke={GREEN} width={3.6} len={190} />
      <path d="M 1 -26 C 34 -48, 58 -42, 66 -66 C 40 -72, 9 -58, 1 -26 Z" fill="#5cb877" opacity="0.75" className="qd-board-pop" style={vars(delay + 1.05)} />
      <SketchPath d="M 1 -26 C 34 -48, 58 -42, 66 -66 C 40 -72, 9 -58, 1 -26" delay={delay + 0.9} stroke={GREEN} width={3.6} len={190} />
      {/* flower on top */}
      {[0, 72, 144, 216, 288].map((a, i) => {
        const rad = (a * Math.PI) / 180;
        return (
          <ellipse
            key={a}
            cx={Math.cos(rad) * 15}
            cy={-58 + Math.sin(rad) * 15}
            rx="12" ry="9"
            fill="#f6a8c1" opacity="0.85"
            transform={`rotate(${a} ${Math.cos(rad) * 15} ${-58 + Math.sin(rad) * 15})`}
            className="qd-board-pop"
            style={vars(delay + 1.25 + i * 0.1)}
          />
        );
      })}
      <circle cx="0" cy="-58" r="9" fill="#ffd94d" className="qd-board-pop" style={vars(delay + 1.8)} />
    </g>
  );
}

function AppleIllo({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 -34 C -26 -52, -58 -34, -56 2 C -54 38, -26 62, -4 54 C 2 52, 6 52, 12 54 C 34 62, 58 36, 56 0 C 54 -34, 26 -52, 0 -34 Z" fill="#e85d4f" opacity="0.8" className="qd-board-pop" style={vars(delay + 0.6)} />
      <SketchPath d="M 0 -34 C -26 -52, -58 -34, -56 2 C -54 38, -26 62, -4 54 C 2 52, 6 52, 12 54 C 34 62, 58 36, 56 0 C 54 -34, 26 -52, 0 -34" delay={delay} stroke={RED} width={4} len={380} dur={1} />
      <SketchPath d="M 0 -36 C 2 -52, 8 -60, 16 -66" delay={delay + 0.7} stroke="#8a5a3b" width={4} len={50} dur={0.4} />
      <path d="M 16 -66 C 34 -78, 52 -72, 56 -84 C 40 -92, 18 -84, 16 -66 Z" fill="#5cb877" opacity="0.85" className="qd-board-pop" style={vars(delay + 1.05)} />
      <SketchPath d="M 16 -66 C 34 -78, 52 -72, 56 -84 C 40 -92, 18 -84, 16 -66" delay={delay + 0.9} stroke={GREEN} width={3.4} len={110} dur={0.5} />
      <SketchPath d="M -34 -18 Q -42 4, -32 26" delay={delay + 1.15} stroke="#ffffff" width={5} len={70} dur={0.4} opacity={0.75} />
    </g>
  );
}

function DropletIllo({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 -62 C 26 -26, 44 -4, 44 22 A 44 42 0 1 1 -44 22 C -44 -4, -26 -26, 0 -62 Z" fill="#7ec3ee" opacity="0.7" className="qd-board-pop" style={vars(delay + 0.55)} />
      <SketchPath d="M 0 -62 C 26 -26, 44 -4, 44 22 A 44 42 0 1 1 -44 22 C -44 -4, -26 -26, 0 -62" delay={delay} stroke={BLUE} width={4} len={330} dur={1} />
      <SketchPath d="M -22 12 Q -26 34, -10 46" delay={delay + 0.8} stroke="#ffffff" width={5} len={60} dur={0.4} opacity={0.8} />
      <SketchPath d="M -64 76 Q -32 64, 0 76 Q 32 88, 64 74" delay={delay + 1} stroke={BLUE} width={3.6} len={150} dur={0.6} />
    </g>
  );
}

function BookIllo({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 -40 C -24 -54, -52 -54, -70 -44 L -70 44 C -52 34, -24 34, 0 48 C 24 34, 52 34, 70 44 L 70 -44 C 52 -54, 24 -54, 0 -40 Z" fill="#fdf3d8" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.55)} />
      <SketchPath d="M 0 -40 C -24 -54, -52 -54, -70 -44 L -70 44 C -52 34, -24 34, 0 48 C 24 34, 52 34, 70 44 L 70 -44 C 52 -54, 24 -54, 0 -40 M 0 -40 L 0 48" delay={delay} stroke={INK} width={3.8} len={520} dur={1.1} />
      <SketchPath d="M -54 -26 Q -28 -34, -12 -26 M -54 -8 Q -28 -16, -12 -8 M -54 10 Q -28 2, -12 10" delay={delay + 0.8} stroke={BLUE} width={3} len={180} dur={0.7} />
      <SketchPath d="M 12 -26 Q 28 -34, 54 -26 M 12 -8 Q 28 -16, 54 -8 M 12 10 Q 28 2, 54 10" delay={delay + 1.1} stroke={GREEN} width={3} len={180} dur={0.7} />
    </g>
  );
}

function RocketIllo({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(18)`}>
      <path d="M 0 -76 C 30 -44, 36 6, 24 44 L -24 44 C -36 6, -30 -44, 0 -76 Z" fill="#dfe9f5" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.55)} />
      <SketchPath d="M 0 -76 C 30 -44, 36 6, 24 44 L -24 44 C -36 6, -30 -44, 0 -76" delay={delay} stroke={INK} width={3.8} len={380} dur={1} />
      <circle cx="0" cy="-22" r="15" fill="#7ec3ee" opacity="0.85" className="qd-board-pop" style={vars(delay + 0.95)} />
      <SketchPath d="M -15 -22 A 15 15 0 1 1 15 -23 A 15 15 0 1 1 -14 -19" delay={delay + 0.8} stroke={BLUE} width={3.6} len={110} dur={0.6} />
      <SketchPath d="M -24 26 C -44 40, -48 58, -46 72 L -22 52 M 24 26 C 44 40, 48 58, 46 72 L 22 52" delay={delay + 1.05} stroke={RED} width={3.8} len={180} dur={0.7} />
      <SketchPath d="M -12 52 Q 0 88, 12 52 Q 0 66, -12 52" delay={delay + 1.4} stroke={AMBER} width={3.8} len={110} dur={0.6} />
    </g>
  );
}

function HeartIllo({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 56 C -58 14, -66 -22, -42 -44 C -22 -62, -2 -48, 0 -30 C 2 -48, 22 -62, 42 -44 C 66 -22, 58 14, 0 56 Z" fill="#f28ba0" opacity="0.8" className="qd-board-pop" style={vars(delay + 0.55)} />
      <SketchPath d="M 0 56 C -58 14, -66 -22, -42 -44 C -22 -62, -2 -48, 0 -30 C 2 -48, 22 -62, 42 -44 C 66 -22, 58 14, 0 56" delay={delay} stroke={RED} width={4} len={380} dur={1} />
      <SketchPath d="M -38 -6 L -18 -6 L -10 -24 L 2 14 L 10 -6 L 38 -6" delay={delay + 0.9} stroke="#ffffff" width={4} len={130} dur={0.7} />
    </g>
  );
}

function GlobeIllo({ x, y, s, delay }: { x: number; y: number; s: number; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r="56" fill="#a8d8f0" opacity="0.65" className="qd-board-pop" style={vars(delay + 0.55)} />
      <SketchPath d="M -56 2 A 56 56 0 1 1 56 -3 A 56 56 0 1 1 -55 7" delay={delay} stroke={BLUE} width={4} len={380} dur={1} />
      <SketchPath d="M -56 0 Q 0 16, 56 0 M -48 -32 Q 0 -16, 48 -32 M -48 34 Q 0 50, 48 34" delay={delay + 0.7} stroke={BLUE} width={2.8} len={340} dur={0.9} opacity={0.75} />
      <SketchPath d="M 0 -56 C -26 -24, -26 24, 0 56 C 26 24, 26 -24, 0 -56" delay={delay + 1} stroke={BLUE} width={2.8} len={320} dur={0.9} opacity={0.75} />
      <path d="M -34 -30 Q -14 -42, -6 -26 Q -20 -12, -34 -18 Z M 14 12 Q 36 4, 40 22 Q 26 36, 14 28 Z" fill="#7fc98a" opacity="0.9" className="qd-board-pop" style={vars(delay + 1.3)} />
    </g>
  );
}

type IlloKind = "plant" | "sun" | "apple" | "droplet" | "book" | "rocket" | "heart" | "globe" | "sprout";

function pickIllustrations(board: Board): IlloKind[] {
  if (board.diagram === "plant") return ["sun", "plant", "droplet"];
  const hay = `${board.title} ${board.keyIdea} ${board.steps.map((s) => `${s.label} ${s.detail}`).join(" ")}`.toLowerCase();
  const picks: IlloKind[] = [];
  const test = (kind: IlloKind, words: string[]) => {
    if (words.some((w) => hay.includes(w))) picks.push(kind);
  };
  test("apple", ["apple", "fraction", "pizza", "food", "eat", "nutrition"]);
  test("sun", ["sun", "light", "energy", "heat", "solar", "star"]);
  test("droplet", ["water", "rain", "ocean", "river", "liquid", "evaporat", "condens"]);
  test("rocket", ["space", "planet", "rocket", "orbit", "moon", "gravity", "solar system"]);
  test("heart", ["heart", "blood", "body", "muscle", "health"]);
  test("globe", ["earth", "geography", "continent", "country", "map", "climate"]);
  test("book", ["read", "story", "essay", "grammar", "verb", "noun", "write", "literature", "history"]);
  test("plant", ["plant", "leaf", "grow", "seed", "tree"]);
  if (picks.length === 0) picks.push("sprout");
  return picks.slice(0, 3);
}

function Illustration({ kind, x, y, s, delay }: { kind: IlloKind; x: number; y: number; s: number; delay: number }) {
  switch (kind) {
    case "sun": return <SunIllo x={x} y={y} s={s} delay={delay} />;
    case "plant": return <PlantIllo x={x} y={y} s={s} delay={delay} />;
    case "apple": return <AppleIllo x={x} y={y} s={s} delay={delay} />;
    case "droplet": return <DropletIllo x={x} y={y} s={s} delay={delay} />;
    case "book": return <BookIllo x={x} y={y} s={s} delay={delay} />;
    case "rocket": return <RocketIllo x={x} y={y} s={s} delay={delay} />;
    case "heart": return <HeartIllo x={x} y={y} s={s} delay={delay} />;
    case "globe": return <GlobeIllo x={x} y={y} s={s} delay={delay} />;
    default: return <PlantIllo x={x} y={y} s={s * 0.92} delay={delay} />;
  }
}

/* Centered illustration row with arrows flowing between the pictures */
function IllustrationRow({ board, baseDelay }: { board: Board; baseDelay: number }) {
  const kinds = pickIllustrations(board);
  const W = 800;
  const cy = 118;
  const positions =
    kinds.length === 1 ? [W / 2] : kinds.length === 2 ? [W / 2 - 150, W / 2 + 150] : [W / 2 - 235, W / 2, W / 2 + 235];
  return (
    <svg viewBox={`0 0 ${W} 236`} className="mx-auto w-full max-w-[560px]" role="img" aria-label={`Drawn diagram for ${board.title}`}>
      {positions.slice(0, -1).map((x, i) => {
        const next = positions[i + 1] ?? x;
        return (
          <Arrow
            key={i}
            x1={x + 88} y1={cy} x2={next - 88} y2={cy}
            delay={baseDelay + 0.85 + i * 0.6}
            color={i % 2 === 0 ? GREEN : AMBER}
            bend={26}
          />
        );
      })}
      {board.diagram === "cycle" && positions.length > 1 && (
        <Arrow
          x1={(positions[positions.length - 1] ?? W / 2) + 30} y1={cy + 86}
          x2={(positions[0] ?? W / 2) - 30} y2={cy + 86}
          delay={baseDelay + 1.9} color={BLUE} bend={-34}
        />
      )}
      {kinds.map((kind, i) => (
        <Illustration key={`${kind}-${i}`} kind={kind} x={positions[i] ?? W / 2} y={cy} s={kinds.length === 1 ? 1.12 : 0.98} delay={baseDelay + i * 0.6} />
      ))}
    </svg>
  );
}

function StepArrow({ delay }: { delay: number }) {
  return (
    <svg viewBox="0 0 44 24" className="h-5 w-6 shrink-0 self-center sm:w-9" aria-hidden="true">
      <Arrow x1={3} y1={15} x2={38} y2={11} delay={delay} color={GREEN} bend={7} />
    </svg>
  );
}

function BoardFrame({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      className="relative mx-auto w-full max-w-[880px]"
    >
      {/* aluminum frame */}
      <div
        className="rounded-[14px] p-[9px]"
        style={{
          background: "linear-gradient(145deg,#d7dde2 0%,#9aa6ae 28%,#e8edf0 52%,#8b979f 78%,#c3ccd2 100%)",
          boxShadow: "0 16px 26px rgba(0,0,0,.3), inset 0 1px 2px rgba(255,255,255,.9), inset 0 -2px 4px rgba(0,0,0,.35)",
        }}
      >
        {/* board surface — always white, day and night */}
        <div
          className="relative rounded-[7px] px-4 py-4 sm:px-7 sm:py-5"
          style={{
            background: "linear-gradient(158deg,#ffffff 0%,#fdfdf7 55%,#f4f4ea 100%)",
            boxShadow: "inset 0 2px 14px rgba(30,42,58,.14), inset 0 0 0 1px rgba(30,42,58,.06)",
          }}
        >
          {/* gloss on the clean surface */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[7px]" style={{ background: "linear-gradient(112deg, rgba(255,255,255,.9) 0%, rgba(255,255,255,.28) 22%, rgba(255,255,255,0) 42%), linear-gradient(180deg, rgba(255,255,255,.65), transparent 30%), radial-gradient(ellipse 70% 90% at 50% 115%, rgba(30,42,58,.16), transparent 65%)" }} />
          {children}
        </div>
      </div>
      {/* marker tray */}
      <div
        aria-hidden="true"
        className="relative mx-auto -mt-[3px] flex h-[15px] w-[72%] items-start justify-center gap-5 rounded-b-[8px] px-6"
        style={{
          background: "linear-gradient(180deg,#c9d2d8,#8b979f)",
          boxShadow: "0 3px 6px rgba(0,0,0,.26), inset 0 1px 0 rgba(255,255,255,.85)",
        }}
      >
        {[
          { body: "#22302a", cap: "#10181f" },
          { body: "#2e7d4f", cap: "#1d5736" },
          { body: "#c47b12", cap: "#8f5a0c" },
        ].map((m, i) => (
          <div key={i} className="-mt-[7px] flex items-center" style={{ transform: `rotate(${i === 1 ? 1.6 : -1.2}deg)` }}>
            <div className="h-[9px] w-[52px] rounded-l-full" style={{ background: m.body, boxShadow: "0 2px 3px rgba(0,0,0,.35)" }} />
            <div className="h-[10px] w-[16px] rounded-r-[3px]" style={{ background: m.cap, boxShadow: "0 2px 3px rgba(0,0,0,.35)" }} />
          </div>
        ))}
      </div>
    </div>
  );
}


export function Whiteboard({ board, boardKey }: { board: Board; boardKey: number }) {
  const stepsDelay = 1.95;
  return (
    <BoardFrame>
      <div key={boardKey} className="relative flex flex-col items-center text-center">
            {/* title, centered, marker-written */}
            <h3
              className="qd-board-item font-[family-name:var(--font-marker)] text-[clamp(1.9rem,5.4vw,2.9rem)] font-bold leading-none"
              style={{ ...vars(0.05), color: INK }}
            >
              {board.title}
            </h3>
            <svg viewBox="0 0 320 14" className="mt-1 w-[min(320px,70%)]" aria-hidden="true">
              <SketchPath d="M 6 9 Q 90 3, 168 8 Q 246 13, 314 6" delay={0.45} stroke={GREEN} width={4.4} len={330} dur={0.55} />
            </svg>
            <p
              className="qd-board-item mt-1 max-w-[560px] font-[family-name:var(--font-marker)] text-[clamp(1.25rem,3.4vw,1.6rem)] font-semibold leading-tight"
              style={{ ...vars(0.7), color: "#3c4c5e" }}
            >
              {board.keyIdea}
            </p>

            {/* centered illustrations + arrows */}
            <IllustrationRow board={board} baseDelay={0.95} />

            {/* steps flow, centered, arrows between */}
            <div className="mt-1 flex max-w-[760px] flex-wrap items-stretch justify-center gap-y-3">
              {board.steps.map((step, i) => (
                <div key={i} className="flex items-stretch">
                  {i > 0 && <StepArrow delay={stepsDelay + i * 0.45 - 0.28} />}
                  <div
                    className="qd-board-item w-[126px] px-2.5 py-2.5 sm:w-[168px] sm:px-3"
                    style={{
                      ...vars(stepsDelay + i * 0.45),
                      border: `2.6px solid ${i % 3 === 1 ? GREEN : i % 3 === 2 ? AMBER : INK}`,
                      borderRadius: "255px 14px 225px 14px/14px 225px 14px 255px",
                      transform: `rotate(${i % 2 === 0 ? -0.7 : 0.7}deg)`,
                      background: "linear-gradient(160deg, rgba(255,255,255,.92), rgba(244,246,238,.55))", boxShadow: "3px 6px 12px rgba(30,42,58,.20), inset 0 1px 0 rgba(255,255,255,.9)",
                    }}
                  >
                    <div className="font-[family-name:var(--font-marker)] text-[1.32rem] font-bold leading-[1.02]" style={{ color: INK }}>
                      {step.label}
                    </div>
                    <div className="mt-1 font-[family-name:var(--font-marker)] text-[1.08rem] font-medium leading-[1.12]" style={{ color: "#45566a" }}>
                      {step.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* equation, centered + underlined with one confident stroke */}
            {board.equation && (
              <div className="qd-board-item mt-4" style={vars(stepsDelay + board.steps.length * 0.45 + 0.25)}>
                <div className="font-[family-name:var(--font-marker)] text-[clamp(1.45rem,4vw,2rem)] font-bold leading-none" style={{ color: INK }}>
                  {board.equation}
                </div>
                <svg viewBox="0 0 340 12" className="mx-auto mt-1 w-[min(340px,80vw)]" aria-hidden="true">
                  <SketchPath
                    d="M 5 8 Q 110 2, 180 7 Q 262 12, 335 5"
                    delay={stepsDelay + board.steps.length * 0.45 + 0.6}
                    stroke={AMBER} width={4.6} len={350} dur={0.55}
                  />
                </svg>
              </div>
            )}
      </div>
    </BoardFrame>
  );
}

/* A fresh board: completely blank white, no past work, no placeholder
   drawing. A soft eraser-wipe sheen sweeps across when it appears so
   the clear reads as intentional. */
export function EmptyBoard() {
  return (
    <BoardFrame label="Blank whiteboard, ready for a new problem">
      <div className="relative overflow-hidden" style={{ minHeight: "clamp(300px, 52svh, 540px)" }}>
        <div aria-hidden="true" className="qd-board-wipe" />
      </div>
    </BoardFrame>
  );
}
