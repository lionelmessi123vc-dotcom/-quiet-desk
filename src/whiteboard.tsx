import { useId, useState, type CSSProperties, type ReactNode } from "react";
import type { ApiResponse } from "./api";
import type { api } from "./api";

export type Board = NonNullable<
  ApiResponse<typeof api, "getConversation">["messages"][number]["board"]
>;

/* The teacher's whiteboard: always warm white, aluminum frame, marker
   tray, gloss, soft black shadow. For school work the CENTERPIECE is
   board.center: 2-6 worked lines with the real numbers/terms (math
   solved line by line, science formula with numbers plugged in, essay
   outline, history timeline), written large in Caveat marker in the
   MIDDLE of the board, appearing in sequence, final line circled.
   board.mode "portrait" (who/what something looks like) instead shows
   identifying facts + a collage of 2-4 taped real Wikimedia photos
   of the subjects mentioned (main larger, others around it, each
   with caption + tiny credit), falling back to appearance drawings
   when no photo loads. No arrows/numbers. In steps mode, step pictures
   WITH short captions support below the centerpiece, smaller: 3-6
   hand-drawn marker pictures, arrows + tiny step numbers + <=6-word
   captions. English writing boards (board.essayMarkup) show the
   student's sentences with wrong phrases marker-highlighted, an
   arrow to a better version of each, why it works, a category chip,
   and a thesis/evidence/analysis outline when structure is weak —
   scrollable inside the board. Comprehensive English boards
   (board.english) show labeled sections + model/quote/wrong-vs-
   correct examples + plot-arc hill + taped author photo for
   essay/book/poem/grammar/vocab/reading/device/AP Lang/AP Lit —
   never generic book step drawings. Casual/game boards have no center
   and keep the big picture row. No emojis, ever. */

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


/* ---- expanded topic illustrations: board = mostly drawing ---- */
type IlloProps = { x: number; y: number; s: number; delay: number };
const PURPLE = "#7a4fa3";
const PINK = "#e85d9e";

function ArenaIllo({ x, y, s, delay }: IlloProps) {
  // Clash Royale-style arena: field, river + bridges, two towers, elixir bar
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -150 -92 L 150 -92 L 178 78 L -178 78 Z" fill="#8fce6e" opacity="0.75" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -150 -92 L 150 -92 L 178 78 L -178 78 Z" delay={delay} stroke={GREEN} width={4} len={700} dur={1} />
      {/* checker hint */}
      <SketchPath d="M -164 -34 L 164 -34 M -172 22 L 172 22 M -52 -92 L -62 78 M 52 -92 L 62 78" delay={delay + 0.5} stroke={GREEN} width={2} len={700} dur={0.9} opacity={0.35} />
      {/* river */}
      <path d="M -168 -14 L 168 -14 L 172 16 L -172 16 Z" fill="#7ec3ee" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.75)} />
      <SketchPath d="M -168 -14 L 168 -14 M -172 16 L 172 16" delay={delay + 0.65} stroke={BLUE} width={3.4} len={700} dur={0.8} />
      {/* bridges */}
      {[-108, 108].map((bx, i) => (
        <g key={bx}>
          <rect x={bx - 20} y={-24} width={40} height={50} rx={5} fill="#c99a63" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.95 + i * 0.15)} />
          <SketchPath d={`M ${bx - 20} -24 L ${bx + 20} -24 L ${bx + 20} 26 L ${bx - 20} 26 Z M ${bx - 20} -8 L ${bx + 20} -8 M ${bx - 20} 8 L ${bx + 20} 8`} delay={delay + 0.9 + i * 0.15} stroke="#8a5a3b" width={3.2} len={300} dur={0.7} />
        </g>
      ))}
      {/* enemy king tower (top, red) + princess towers */}
      {[{ tx: 0, ty: -66, c: RED, big: true }, { tx: -108, ty: -52, c: RED, big: false }, { tx: 108, ty: -52, c: RED, big: false },
        { tx: 0, ty: 52, c: BLUE, big: true }, { tx: -108, ty: 42, c: BLUE, big: false }, { tx: 108, ty: 42, c: BLUE, big: false }].map((t, i) => {
        const w = t.big ? 44 : 32, h = t.big ? 40 : 30;
        return (
          <g key={i} transform={`translate(${t.tx} ${t.ty})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={5} fill="#e8e2d4" opacity="0.95" className="qd-board-pop" style={vars(delay + 1.05 + i * 0.12)} />
            <SketchPath d={`M ${-w / 2} ${-h / 2} L ${w / 2} ${-h / 2} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`} delay={delay + 1 + i * 0.12} stroke={INK} width={3.2} len={220} dur={0.55} />
            <path d={`M ${-w / 2 - 3} ${-h / 2} L 0 ${-h / 2 - (t.big ? 20 : 14)} L ${w / 2 + 3} ${-h / 2} Z`} fill={t.c} opacity="0.9" className="qd-board-pop" style={vars(delay + 1.2 + i * 0.12)} />
            <SketchPath d={`M ${-w / 2 - 3} ${-h / 2} L 0 ${-h / 2 - (t.big ? 20 : 14)} L ${w / 2 + 3} ${-h / 2}`} delay={delay + 1.15 + i * 0.12} stroke={t.c} width={3.4} len={130} dur={0.45} />
            {t.big && <SketchPath d="M -9 -34 L -9 -44 L -3 -38 L 0 -46 L 3 -38 L 9 -44 L 9 -34" delay={delay + 1.45 + i * 0.1} stroke={AMBER} width={3} len={70} dur={0.4} />}
          </g>
        );
      })}
      {/* elixir bar */}
      <g transform="translate(0 98)">
        <rect x={-120} y={-10} width={240} height={20} rx={10} fill="#f3d7ea" className="qd-board-pop" style={vars(delay + 1.7)} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={-114 + i * 29} y={-6} width={24} height={12} rx={6} fill={PINK} opacity={i < 6 ? 0.95 : 0.25} className="qd-board-pop" style={vars(delay + 1.8 + i * 0.08)} />
        ))}
        <SketchPath d="M -120 0 L 120 0" delay={delay + 1.65} stroke={PINK} width={2.4} len={250} dur={0.5} opacity={0.5} />
      </g>
    </g>
  );
}

function BrainIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -8 -52 C -44 -66, -72 -38, -60 -12 C -78 8, -62 42, -34 44 C -22 60, 4 58, 8 42 L 8 -40 C 4 -52, -2 -50, -8 -52 Z M 14 -48 C 44 -60, 70 -34, 60 -10 C 76 10, 60 40, 34 42 C 24 56, 10 54, 8 42 L 8 -40 Z" fill="#f6c6d4" opacity="0.85" className="qd-board-pop" style={vars(delay + 0.55)} />
      <SketchPath d="M -8 -52 C -44 -66, -72 -38, -60 -12 C -78 8, -62 42, -34 44 C -22 60, 4 58, 8 42 L 8 -40 M 14 -48 C 44 -60, 70 -34, 60 -10 C 76 10, 60 40, 34 42 C 24 56, 10 54, 8 42" delay={delay} stroke={PINK} width={4} len={620} dur={1.1} />
      <SketchPath d="M -46 -28 Q -30 -38, -22 -24 Q -36 -14, -46 -28 M -48 14 Q -32 4, -24 18 M 34 -30 Q 50 -38, 54 -22 Q 40 -14, 34 -30 M 32 16 Q 48 8, 52 22" delay={delay + 0.9} stroke={PURPLE} width={3.2} len={320} dur={0.9} />
      <SketchPath d="M -6 58 L -6 76 M 16 56 L 16 72" delay={delay + 1.4} stroke={PINK} width={4} len={50} dur={0.4} />
    </g>
  );
}

function AtomIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 60, 120].map((a, i) => (
        <ellipse key={a} cx="0" cy="0" rx="74" ry="28" fill="none" stroke={i === 1 ? PURPLE : BLUE} strokeWidth="3.2" opacity="0.85"
          transform={`rotate(${a})`} className="qd-board-pop" style={vars(delay + 0.35 + i * 0.25)} />
      ))}
      <circle cx="0" cy="0" r="17" fill="#ffb347" className="qd-board-pop" style={vars(delay + 0.9)} />
      <SketchPath d="M -17 2 A 17 17 0 1 1 17 -2 A 17 17 0 1 1 -16 5" delay={delay + 0.8} stroke={AMBER} width={3.6} len={120} dur={0.6} />
      {[[74, 0], [-37, 64], [-37, -64]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="8" fill={PINK} className="qd-board-pop" style={vars(delay + 1.15 + i * 0.15)} />
      ))}
    </g>
  );
}

function CellIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -70 -18 C -66 -58, -18 -74, 22 -62 C 64 -50, 76 -8, 62 30 C 48 66, -6 76, -40 58 C -68 44, -74 16, -70 -18 Z" fill="#d9f0d2" opacity="0.85" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -70 -18 C -66 -58, -18 -74, 22 -62 C 64 -50, 76 -8, 62 30 C 48 66, -6 76, -40 58 C -68 44, -74 16, -70 -18" delay={delay} stroke={GREEN} width={4} len={460} dur={1} />
      <circle cx="-8" cy="0" r="26" fill="#c9a8e8" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.95)} />
      <SketchPath d="M -34 2 A 26 26 0 1 1 18 -2 A 26 26 0 1 1 -33 5" delay={delay + 0.85} stroke={PURPLE} width={3.6} len={180} dur={0.7} />
      <circle cx="-8" cy="0" r="9" fill={PURPLE} className="qd-board-pop" style={vars(delay + 1.3)} />
      <SketchPath d="M 34 -34 Q 52 -26, 44 -12 Q 30 -18, 34 -34 M -48 34 Q -32 42, -38 52 Q -52 48, -48 34 M 40 34 Q 54 42, 46 52 Q 34 46, 40 34" delay={delay + 1.2} stroke={AMBER} width={3.2} len={220} dur={0.8} />
    </g>
  );
}

function GraphIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <SketchPath d="M -64 62 L -64 -66 M -64 62 L 72 62" delay={delay} stroke={INK} width={4} len={300} dur={0.8} />
      <SketchPath d="M -72 -54 L -64 -68 L -56 -54 M 58 54 L 74 62 L 58 70" delay={delay + 0.7} stroke={INK} width={3.6} len={80} dur={0.4} />
      <SketchPath d="M -64 30 L 72 30 M -64 -2 L 72 -2 M -64 -34 L 72 -34 M -28 62 L -28 -66 M 8 62 L 8 -66 M 44 62 L 44 -66" delay={delay + 0.5} stroke={BLUE} width={1.8} len={700} dur={0.9} opacity={0.35} />
      <SketchPath d="M -56 48 C -30 44, -18 12, 2 -8 C 22 -28, 44 -44, 66 -56" delay={delay + 1} stroke={RED} width={4.6} len={240} dur={0.9} />
      {[[-30, 32], [2, -8], [40, -40]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="6.5" fill={AMBER} className="qd-board-pop" style={vars(delay + 1.5 + i * 0.15)} />
      ))}
      <SketchPath d="M -28 56 L -28 68 M 8 56 L 8 68 M 44 56 L 44 68 M -70 30 L -58 30 M -70 -2 L -58 -2 M -70 -34 L -58 -34"
        delay={delay + 0.8} stroke={INK} width={2.6} len={120} dur={0.5} />
      <text x="66" y="86" fontSize="24" fontWeight="700" fill={INK} style={{ fontFamily: "Caveat, cursive" }}>x</text>
      <text x="-84" y="-58" fontSize="24" fontWeight="700" fill={INK} style={{ fontFamily: "Caveat, cursive" }}>y</text>
      <text x="-80" y="82" fontSize="20" fontWeight="700" fill={INK} style={{ fontFamily: "Caveat, cursive" }}>0</text>
    </g>
  );
}

function TriangleIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -62 52 L 18 -62 L 68 52 Z" fill="#ffe3a8" opacity="0.8" className="qd-board-pop" style={vars(delay + 0.55)} />
      <SketchPath d="M -62 52 L 18 -62 L 68 52 Z" delay={delay} stroke={AMBER} width={4.4} len={380} dur={1} />
      <SketchPath d="M 18 -62 L 18 52" delay={delay + 0.85} stroke={BLUE} width={3.4} len={130} dur={0.6} />
      <SketchPath d="M 18 36 L 34 36 L 34 52" delay={delay + 1.25} stroke={INK} width={3} len={50} dur={0.4} />
      <SketchPath d="M -38 52 A 26 26 0 0 1 -46 28 M 44 52 A 26 26 0 0 0 46 28" delay={delay + 1.4} stroke={GREEN} width={3.2} len={90} dur={0.55} />
      <text x="10" y="-70" fontSize="24" fontWeight="700" fill={INK} style={{ fontFamily: "Caveat, cursive" }}>A</text>
      <text x="-78" y="60" fontSize="24" fontWeight="700" fill={INK} style={{ fontFamily: "Caveat, cursive" }}>B</text>
      <text x="72" y="60" fontSize="24" fontWeight="700" fill={INK} style={{ fontFamily: "Caveat, cursive" }}>C</text>
    </g>
  );
}

function FractionIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r="62" fill="#ffe3a8" opacity="0.85" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -62 2 A 62 62 0 1 1 62 -2 A 62 62 0 1 1 -61 6" delay={delay} stroke={AMBER} width={4.4} len={420} dur={1} />
      <path d="M 0 0 L 0 -62 A 62 62 0 0 1 54 31 Z" fill="#e85d4f" opacity="0.85" className="qd-board-pop" style={vars(delay + 1.05)} />
      <SketchPath d="M 0 0 L 0 -62 M 0 0 L 54 31 M 0 0 L -54 31 M 0 0 L -62 0" delay={delay + 0.85} stroke={INK} width={3.4} len={280} dur={0.8} />
      <circle cx="0" cy="0" r="5" fill={INK} className="qd-board-pop" style={vars(delay + 1.5)} />
    </g>
  );
}

function MoneyIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-72" y="-40" width="144" height="80" rx="10" fill="#bfe3c0" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -72 -40 L 72 -40 L 72 40 L -72 40 Z" delay={delay} stroke={GREEN} width={4.2} len={460} dur={1} />
      <circle cx="0" cy="0" r="27" fill="#eaf7e2" className="qd-board-pop" style={vars(delay + 0.95)} />
      <SketchPath d="M -27 1 A 27 27 0 1 1 27 -1 A 27 27 0 1 1 -26 4" delay={delay + 0.85} stroke={GREEN} width={3.4} len={190} dur={0.7} />
      <SketchPath d="M 6 -16 Q -8 -20, -7 -8 Q -6 2, 6 4 Q 14 12, 4 18 Q -6 22, -9 12 M 0 -22 L 0 24" delay={delay + 1.2} stroke={GREEN} width={4} len={120} dur={0.7} />
      {[[-52, -20], [52, 20]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="10" fill="none" stroke={GREEN} strokeWidth="3" opacity="0.7" className="qd-board-pop" style={vars(delay + 1.35 + i * 0.15)} />
      ))}
    </g>
  );
}

function SoccerIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -118 -58 L 118 -58 L 132 58 L -132 58 Z" fill="#8fce6e" opacity="0.7" className="qd-board-pop" style={vars(delay + 0.45)} />
      <SketchPath d="M -118 -58 L 118 -58 L 132 58 L -132 58 Z M 0 -58 L 0 58" delay={delay} stroke={GREEN} width={4} len={640} dur={1} />
      <ellipse cx="0" cy="0" rx="34" ry="30" fill="none" stroke="#ffffff" strokeWidth="3.4" className="qd-board-pop" style={vars(delay + 0.9)} />
      <SketchPath d="M -124 -26 L -84 -26 L -80 26 L -128 26 M 124 -26 L 84 -26 L 80 26 L 128 26" delay={delay + 0.8} stroke="#ffffff" width={3.2} len={300} dur={0.8} />
      <circle cx="52" cy="30" r="17" fill="#ffffff" className="qd-board-pop" style={vars(delay + 1.25)} />
      <SketchPath d="M 35 30 A 17 17 0 1 1 69 29 A 17 17 0 1 1 36 33 M 52 20 L 60 27 L 56 37 L 47 37 L 44 27 Z" delay={delay + 1.15} stroke={INK} width={3.2} len={170} dur={0.7} />
      <path d="M 52 20 L 60 27 L 56 37 L 47 37 L 44 27 Z" fill={INK} className="qd-board-pop" style={vars(delay + 1.55)} />
    </g>
  );
}

function MusicIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <SketchPath d="M -70 -34 L 74 -34 M -70 -14 L 74 -14 M -70 6 L 74 6 M -70 26 L 74 26 M -70 46 L 74 46" delay={delay} stroke={INK} width={2.4} len={760} dur={1} opacity={0.55} />
      <ellipse cx="-34" cy="30" rx="15" ry="11" fill={PURPLE} transform="rotate(-18 -34 30)" className="qd-board-pop" style={vars(delay + 0.85)} />
      <SketchPath d="M -20 26 L -20 -44 L 38 -56 L 38 12" delay={delay + 0.7} stroke={PURPLE} width={4.6} len={220} dur={0.8} />
      <ellipse cx="24" cy="16" rx="15" ry="11" fill={PINK} transform="rotate(-18 24 16)" className="qd-board-pop" style={vars(delay + 1.15)} />
      <SketchPath d="M -20 -44 L 38 -56 L 38 -38 L -20 -26 Z" delay={delay + 1.25} stroke={PURPLE} width={4} len={180} dur={0.6} />
      <path d="M -20 -44 L 38 -56 L 38 -38 L -20 -26 Z" fill={PURPLE} opacity="0.55" className="qd-board-pop" style={vars(delay + 1.45)} />
    </g>
  );
}

function ComputerIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-74" y="-56" width="148" height="96" rx="10" fill="#22304a" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -74 -56 L 74 -56 L 74 40 L -74 40 Z" delay={delay} stroke={INK} width={4.2} len={500} dur={1} />
      <SketchPath d="M -52 -30 L -34 -16 L -52 -2 M -24 -2 L 2 -2" delay={delay + 0.85} stroke="#7fd79b" width={4.6} len={110} dur={0.6} />
      <SketchPath d="M -52 18 L 30 18 M -52 30 L 6 30" delay={delay + 1.2} stroke={BLUE} width={3.6} len={140} dur={0.6} opacity={0.9} />
      <SketchPath d="M -16 40 L -16 58 M -44 66 L 44 66 M -16 58 L 16 58 L 16 40" delay={delay + 1.4} stroke={INK} width={4} len={140} dur={0.55} />
    </g>
  );
}

function ScaleIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <SketchPath d="M 0 -58 L 0 52 M -38 66 L 38 66 M -14 52 L 14 52 L 8 66 L -8 66 Z" delay={delay} stroke={INK} width={4.2} len={280} dur={0.9} />
      <circle cx="0" cy="-62" r="9" fill={AMBER} className="qd-board-pop" style={vars(delay + 0.7)} />
      <SketchPath d="M -74 -44 L 74 -34" delay={delay + 0.75} stroke={INK} width={4.4} len={160} dur={0.6} />
      <SketchPath d="M -74 -44 L -96 2 M -74 -44 L -52 2 M 74 -34 L 52 12 M 74 -34 L 96 12" delay={delay + 1.1} stroke={INK} width={3} len={240} dur={0.8} />
      <path d="M -104 2 A 32 18 0 0 0 -44 2 Z" fill="#ffd98a" className="qd-board-pop" style={vars(delay + 1.55)} />
      <path d="M 44 12 A 32 18 0 0 0 104 12 Z" fill="#a8d8f0" className="qd-board-pop" style={vars(delay + 1.7)} />
      <SketchPath d="M -104 2 A 32 18 0 0 0 -44 2 M 44 12 A 32 18 0 0 0 104 12" delay={delay + 1.5} stroke={AMBER} width={3.8} len={220} dur={0.7} />
      <circle cx="-74" cy="-12" r="11" fill={RED} opacity="0.9" className="qd-board-pop" style={vars(delay + 1.85)} />
      <rect x="62" y="-10" width="24" height="20" rx="4" fill={BLUE} opacity="0.9" className="qd-board-pop" style={vars(delay + 2)} />
    </g>
  );
}

function MagnetIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-14)`}>
      <path d="M -46 -62 L -46 18 A 46 46 0 0 0 46 18 L 46 -62 L 14 -62 L 14 14 A 14 14 0 0 1 -14 14 L -14 -62 Z" fill="#e85d4f" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -46 -62 L -46 18 A 46 46 0 0 0 46 18 L 46 -62 L 14 -62 L 14 14 A 14 14 0 0 1 -14 14 L -14 -62 Z" delay={delay} stroke={RED} width={4.4} len={520} dur={1.1} />
      <rect x="-46" y="-62" width="32" height="26" fill="#e8e2d4" className="qd-board-pop" style={vars(delay + 1)} />
      <rect x="14" y="-62" width="32" height="26" fill="#e8e2d4" className="qd-board-pop" style={vars(delay + 1.15)} />
      <SketchPath d="M -46 -36 L -14 -36 M 14 -36 L 46 -36" delay={delay + 1.1} stroke={INK} width={3.4} len={80} dur={0.45} />
      <SketchPath d="M -78 -52 Q -92 -20, -80 14 M 78 -52 Q 92 -20, 80 14" delay={delay + 1.4} stroke={BLUE} width={3} len={180} dur={0.7} opacity={0.7} />
    </g>
  );
}

function VolcanoIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -84 62 L -26 -34 L 26 -34 L 84 62 Z" fill="#9a7b68" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -84 62 L -26 -34 L 26 -34 L 84 62 Z" delay={delay} stroke="#6e4f3a" width={4.4} len={420} dur={1} />
      <ellipse cx="0" cy="-34" rx="27" ry="9" fill="#ff7e47" className="qd-board-pop" style={vars(delay + 0.9)} />
      <SketchPath d="M -8 -40 C -22 -66, 8 -76, 0 -98 M 16 -40 C 4 -62, 30 -70, 24 -92" delay={delay + 1} stroke={RED} width={4.4} len={180} dur={0.8} />
      <SketchPath d="M -4 -30 Q -14 4, -30 34 M 12 -30 Q 22 2, 38 30" delay={delay + 1.35} stroke="#ff7e47" width={5} len={170} dur={0.8} />
      {[[-30, -92], [34, -104], [4, -116]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={7 + i * 2} fill="#cfd6ea" opacity="0.9" className="qd-board-pop" style={vars(delay + 1.6 + i * 0.15)} />
      ))}
    </g>
  );
}

function DnaIllo({ x, y, s, delay }: IlloProps) {
  const rungs = [-52, -32, -12, 8, 28, 48];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <SketchPath d="M -34 -70 C 34 -46, -34 -22, 34 2 C -34 26, 34 50, -20 72" delay={delay} stroke={BLUE} width={4.6} len={380} dur={1.1} />
      <SketchPath d="M 34 -70 C -34 -46, 34 -22, -34 2 C 34 26, -34 50, 20 72" delay={delay + 0.35} stroke={PINK} width={4.6} len={380} dur={1.1} />
      {rungs.map((ry, i) => (
        <SketchPath key={ry} d={`M ${i % 2 ? -24 : -30} ${ry} L ${i % 2 ? 24 : 30} ${ry}`} delay={delay + 0.9 + i * 0.14} stroke={i % 2 ? GREEN : AMBER} width={4} len={70} dur={0.4} />
      ))}
    </g>
  );
}

function KeyboardIllo({ x, y, s, delay }: IlloProps) {
  const rows = [0, 1, 2];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-92" y="-48" width="184" height="96" rx="14" fill="#2c3550" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -92 -48 L 92 -48 L 92 48 L -92 48 Z" delay={delay} stroke={INK} width={4.2} len={580} dur={1} />
      {rows.map((r) =>
        [-68, -34, 0, 34, 68].map((kx, i) => (
          <rect key={`${r}-${i}`} x={kx - 13} y={-36 + r * 26} width="26" height="19" rx="5"
            fill={r === 1 && i === 2 ? "#ffb347" : "#e8ecf5"} opacity="0.95"
            className="qd-board-pop" style={vars(delay + 0.8 + r * 0.18 + i * 0.06)} />
        )),
      )}
      <rect x="-44" y="30" width="88" height="13" rx="6" fill="#e8ecf5" className="qd-board-pop" style={vars(delay + 1.6)} />
    </g>
  );
}

/* ---- more topic drawings so the board can stay images-only ---- */
function ClockIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r="62" fill="#fdf3d8" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -62 2 A 62 62 0 1 1 62 -2 A 62 62 0 1 1 -61 6" delay={delay} stroke={INK} width={4.6} len={420} dur={1} />
      {[0, 90, 180, 270].map((a, i) => { const r = (a * Math.PI) / 180; return (
        <SketchPath key={a} d={`M ${Math.sin(r) * 48} ${-Math.cos(r) * 48} L ${Math.sin(r) * 56} ${-Math.cos(r) * 56}`} delay={delay + 0.7 + i * 0.1} stroke={INK} width={4.4} len={16} dur={0.3} />); })}
      <SketchPath d="M 0 0 L 0 -40" delay={delay + 1.1} stroke={INK} width={5.4} len={46} dur={0.45} />
      <SketchPath d="M 0 0 L 30 16" delay={delay + 1.45} stroke={RED} width={4.6} len={40} dur={0.4} />
      <circle cx="0" cy="0" r="6" fill={AMBER} className="qd-board-pop" style={vars(delay + 1.8)} />
    </g>
  );
}
function WaveIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <SketchPath d="M -84 0 C -56 -52, -28 -52, 0 0 C 28 52, 56 52, 84 0" delay={delay} stroke={BLUE} width={5} len={300} dur={1} />
      <SketchPath d="M -84 34 C -56 -18, -28 -18, 0 34 C 28 86, 56 86, 84 34" delay={delay + 0.55} stroke={PURPLE} width={4} len={300} dur={1} opacity={0.75} />
      <SketchPath d="M -92 0 L 92 0" delay={delay + 1.1} stroke={INK} width={2.6} len={190} dur={0.6} opacity={0.5} />
      <SketchPath d="M -42 -38 L -42 38" delay={delay + 1.4} stroke={AMBER} width={3.6} len={84} dur={0.5} />
    </g>
  );
}
function MicroscopeIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <SketchPath d="M -18 -72 L 26 -34" delay={delay} stroke={INK} width={13} len={70} dur={0.6} />
      <SketchPath d="M -26 -80 L -8 -64 M 18 -42 L 34 -26" delay={delay + 0.5} stroke={BLUE} width={7} len={60} dur={0.5} />
      <SketchPath d="M 8 -18 C 34 -2, 36 34, 18 58" delay={delay + 0.8} stroke={INK} width={6} len={130} dur={0.8} />
      <SketchPath d="M -52 18 L 34 18" delay={delay + 1.15} stroke={AMBER} width={6} len={92} dur={0.55} />
      <circle cx="-10" cy="8" r="9" fill="#7fc98a" className="qd-board-pop" style={vars(delay + 1.45)} />
      <SketchPath d="M -58 74 L 52 74 M -8 58 L -8 74" delay={delay + 1.55} stroke={INK} width={6.4} len={140} dur={0.6} />
    </g>
  );
}
function EyeIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -84 0 Q 0 -66, 84 0 Q 0 66, -84 0 Z" fill="#ffffff" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -84 0 Q 0 -66, 84 0 Q 0 66, -84 0" delay={delay} stroke={INK} width={4.6} len={380} dur={1} />
      <circle cx="0" cy="0" r="30" fill="#7a4fa3" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.9)} />
      <circle cx="0" cy="0" r="14" fill={INK} className="qd-board-pop" style={vars(delay + 1.2)} />
      <circle cx="-8" cy="-9" r="5" fill="#ffffff" className="qd-board-pop" style={vars(delay + 1.45)} />
      <SketchPath d="M -52 -34 L -62 -50 M 0 -44 L 0 -62 M 52 -34 L 62 -50" delay={delay + 1.5} stroke={INK} width={4} len={70} dur={0.5} />
    </g>
  );
}
function CarIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -88 34 L -80 2 Q -78 -12, -58 -14 L -34 -42 Q -28 -50, -12 -50 L 30 -50 Q 46 -50, 58 -34 L 76 -14 Q 90 -10, 90 8 L 88 34 Z" fill="#e85d4f" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -88 34 L -80 2 Q -78 -12, -58 -14 L -34 -42 Q -28 -50, -12 -50 L 30 -50 Q 46 -50, 58 -34 L 76 -14 Q 90 -10, 90 8 L 88 34" delay={delay} stroke={RED} width={4.4} len={520} dur={1.1} />
      <path d="M -28 -42 L -6 -42 L -6 -16 L -46 -16 Z M 4 -42 L 28 -42 L 48 -16 L 4 -16 Z" fill="#a8d8f0" className="qd-board-pop" style={vars(delay + 1)} />
      <SketchPath d="M -88 34 L 88 34" delay={delay + 1.1} stroke={INK} width={4} len={180} dur={0.55} />
      {[-52, 54].map((cx, i) => (
        <g key={cx}>
          <circle cx={cx} cy="40" r="17" fill={INK} className="qd-board-pop" style={vars(delay + 1.3 + i * 0.15)} />
          <circle cx={cx} cy="40" r="7" fill="#e8ecf5" className="qd-board-pop" style={vars(delay + 1.5 + i * 0.15)} />
        </g>
      ))}
      <SketchPath d="M -96 62 L 98 62" delay={delay + 1.7} stroke={INK} width={3.4} len={200} dur={0.55} opacity={0.55} />
    </g>
  );
}
function PyramidIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 -70 L 84 56 L 0 56 Z" fill="#e8c98a" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.5)} />
      <path d="M 0 -70 L -84 56 L 0 56 Z" fill="#c99a63" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.6)} />
      <SketchPath d="M 0 -70 L 84 56 L -84 56 Z M 0 -70 L 0 56" delay={delay} stroke="#8a5a3b" width={4.4} len={460} dur={1.05} />
      <SketchPath d="M -56 14 L 56 14 M -34 -28 L 34 -28" delay={delay + 0.95} stroke="#8a5a3b" width={3} len={200} dur={0.7} opacity={0.7} />
      <SketchPath d="M -96 68 L 96 68" delay={delay + 1.4} stroke={AMBER} width={4} len={200} dur={0.55} />
    </g>
  );
}
function ChessIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 0, 1].map((r) => [-1, 0, 1].map((c) => (
        <rect key={`${r}${c}`} x={c * 40 - 20} y={r * 40 - 20} width="40" height="40"
          fill={(r + c) % 2 === 0 ? "#e8dcc4" : "#8a5a3b"} opacity="0.9"
          className="qd-board-pop" style={vars(delay + 0.4 + (r + 1) * 0.12 + (c + 1) * 0.06)} />
      )))}
      <SketchPath d="M -60 -60 L 60 -60 L 60 60 L -60 60 Z" delay={delay} stroke={INK} width={4.4} len={500} dur={1} />
      <path d="M -14 34 L -10 2 Q -26 -6, -18 -26 Q -12 -40, 4 -38 L 2 -24 Q 16 -18, 12 -2 L 16 34 Z" fill={INK} className="qd-board-pop" style={vars(delay + 1.15)} />
      <SketchPath d="M -22 44 L 24 44" delay={delay + 1.5} stroke={INK} width={5} len={52} dur={0.4} />
    </g>
  );
}
function BasketballIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r="62" fill="#f08a3d" opacity="0.92" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -62 2 A 62 62 0 1 1 62 -2 A 62 62 0 1 1 -61 6" delay={delay} stroke="#8a4a1e" width={4.4} len={420} dur={1} />
      <SketchPath d="M -62 0 L 62 0 M 0 -62 L 0 62" delay={delay + 0.8} stroke="#8a4a1e" width={3.6} len={260} dur={0.8} />
      <SketchPath d="M -44 -44 C -18 -18, -18 18, -44 44 M 44 -44 C 18 -18, 18 18, 44 44" delay={delay + 1.15} stroke="#8a4a1e" width={3.6} len={300} dur={0.9} />
    </g>
  );
}
function FishIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -70 0 Q -20 -48, 36 -30 L 78 -56 L 68 0 L 78 56 L 36 30 Q -20 48, -70 0 Z" fill="#7ec3ee" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -70 0 Q -20 -48, 36 -30 L 78 -56 L 68 0 L 78 56 L 36 30 Q -20 48, -70 0" delay={delay} stroke={BLUE} width={4.4} len={460} dur={1.05} />
      <circle cx="-38" cy="-10" r="6" fill={INK} className="qd-board-pop" style={vars(delay + 1.05)} />
      <SketchPath d="M -18 -28 Q -4 0, -18 28 M 14 -30 Q 28 0, 14 30" delay={delay + 1.15} stroke={BLUE} width={3.4} len={160} dur={0.7} opacity={0.8} />
      {[[-58, -58], [-34, -76]].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={7 + i * 3} fill="none" stroke={BLUE} strokeWidth="3" opacity="0.7" className="qd-board-pop" style={vars(delay + 1.5 + i * 0.18)} />
      ))}
    </g>
  );
}
function WeatherIllo({ x, y, s, delay }: IlloProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -52 22 Q -78 20, -76 -2 Q -74 -24, -50 -26 Q -42 -50, -14 -50 Q 12 -50, 20 -30 Q 48 -32, 54 -10 Q 76 -4, 70 16 Q 64 28, 44 26 L -52 22 Z" fill="#dfe9f5" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.5)} />
      <SketchPath d="M -52 22 Q -78 20, -76 -2 Q -74 -24, -50 -26 Q -42 -50, -14 -50 Q 12 -50, 20 -30 Q 48 -32, 54 -10 Q 76 -4, 70 16 Q 64 28, 44 26" delay={delay} stroke={BLUE} width={4.4} len={420} dur={1.05} />
      {[-44, -12, 20, 48].map((rx, i) => (
        <SketchPath key={rx} d={`M ${rx} 40 L ${rx - 10} 68`} delay={delay + 1 + i * 0.14} stroke={BLUE} width={4.4} len={36} dur={0.4} />
      ))}
    </g>
  );
}


/* ---- stage / anatomy / generic-step drawings (tasteful, educational) ---- */
function PersonIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="0" cy="-52" r="20" fill="#f2c9a4" opacity="0.95" className="qd-board-pop" style={vars(delay+0.5)} />
    <SketchPath d="M -20 -50 A 20 20 0 1 1 20 -53 A 20 20 0 1 1 -19 -46" delay={delay} stroke={INK} width={3.8} len={140} dur={0.7} />
    <path d="M -24 -28 Q 0 -38, 24 -28 L 20 26 L -20 26 Z" fill="#7ec3ee" opacity="0.9" className="qd-board-pop" style={vars(delay+0.8)} />
    <SketchPath d="M -24 -28 Q 0 -38, 24 -28 L 20 26 L -20 26 Z M -22 -20 L -46 14 M 22 -20 L 46 14" delay={delay+0.65} stroke={BLUE} width={3.8} len={300} dur={0.9} />
    <SketchPath d="M -12 26 L -14 66 M 12 26 L 14 66 M -14 66 L -26 66 M 14 66 L 26 66" delay={delay+1.2} stroke={INK} width={4.2} len={130} dur={0.7} />
  </g>);
}
function SignalIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 8 -74 L -34 6 L -4 6 L -16 74 L 40 -14 L 8 -14 Z" fill="#ffd94d" opacity="0.95" className="qd-board-pop" style={vars(delay+0.55)} />
    <SketchPath d="M 8 -74 L -34 6 L -4 6 L -16 74 L 40 -14 L 8 -14 Z" delay={delay} stroke={AMBER} width={4.4} len={360} dur={1} />
    <SketchPath d="M -62 -40 Q -74 0, -62 40 M 62 -40 Q 74 0, 62 40" delay={delay+0.95} stroke={PURPLE} width={3.6} len={180} dur={0.8} opacity={0.8} />
  </g>);
}
function VesselIllo({ x, y, s, delay, open=false }: IlloProps & { open?: boolean }) {
  const w = open ? 40 : 17;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M -78 ${-w-16} Q 0 ${-w-30}, 78 ${-w-16} L 78 ${w+16} Q 0 ${w+30}, -78 ${w+16} Z`} fill="#f2a7a7" opacity="0.85" className="qd-board-pop" style={vars(delay+0.5)} />
    <path d={`M -78 ${-w} Q 0 ${-w-12}, 78 ${-w} L 78 ${w} Q 0 ${w+12}, -78 ${w} Z`} fill="#e85d4f" opacity={open?0.95:0.75} className="qd-board-pop" style={vars(delay+0.75)} />
    <SketchPath d={`M -78 ${-w-16} Q 0 ${-w-30}, 78 ${-w-16} M -78 ${w+16} Q 0 ${w+30}, 78 ${w+16}`} delay={delay} stroke={RED} width={4.2} len={340} dur={0.9} />
    {(open?[-52,-18,18,52]:[-40,0,40]).map((cx,i)=>(
      <ellipse key={cx} cx={cx} cy={i%2?8:-8} rx="13" ry="9" fill="#ffb3ab" opacity="0.95" className="qd-board-pop" style={vars(delay+1+i*0.14)} />))}
    <Arrow x1={-64} y1={0} x2={64} y2={0} delay={delay+1.25} color="#ffffff" bend={0} />
  </g>);
}
function HeartPumpIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <SketchPath d="M -34 -44 Q -34 -72, -8 -70 M 6 -58 Q 6 -82, 30 -78 M 34 -44 Q 52 -66, 66 -52" delay={delay} stroke={RED} width={9} len={180} dur={0.8} />
    <path d="M -38 -46 C -66 -30, -58 28, -18 58 Q 0 72, 16 54 C 48 22, 54 -34, 28 -52 C 8 -64, -18 -60, -38 -46 Z" fill="#e85d4f" opacity="0.92" className="qd-board-pop" style={vars(delay+0.55)} />
    <SketchPath d="M -38 -46 C -66 -30, -58 28, -18 58 Q 0 72, 16 54 C 48 22, 54 -34, 28 -52 C 8 -64, -18 -60, -38 -46" delay={delay+0.35} stroke={RED} width={4.4} len={420} dur={1} />
    <SketchPath d="M -8 -52 C -4 -18, -2 18, 2 50" delay={delay+1.1} stroke="#ffffff" width={3.6} len={120} dur={0.7} opacity={0.85} />
    <SketchPath d="M -72 -8 Q -88 10, -72 28 M 66 -6 Q 82 12, 66 30" delay={delay+1.35} stroke={PINK} width={3.6} len={110} dur={0.7} />
  </g>);
}
function LungIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <SketchPath d="M 0 -72 L 0 -34 M 0 -34 Q -18 -24, -30 -8 M 0 -34 Q 18 -24, 30 -8" delay={delay} stroke={BLUE} width={6} len={130} dur={0.7} />
    <path d="M -30 -12 C -62 -6, -70 44, -52 64 Q -28 76, -14 58 L -12 -2 Z" fill="#f6a8c1" opacity="0.9" className="qd-board-pop" style={vars(delay+0.7)} />
    <path d="M 30 -12 C 62 -6, 70 44, 52 64 Q 28 76, 14 58 L 12 -2 Z" fill="#f28ba0" opacity="0.9" className="qd-board-pop" style={vars(delay+0.85)} />
    <SketchPath d="M -30 -12 C -62 -6, -70 44, -52 64 Q -28 76, -14 58 L -12 -2 M 30 -12 C 62 -6, 70 44, 52 64 Q 28 76, 14 58 L 12 -2" delay={delay+0.55} stroke={PINK} width={4} len={420} dur={1} />
  </g>);
}
function MuscleIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s}) rotate(-18)`}>
    <path d="M -70 26 Q -76 -34, -18 -46 Q 44 -58, 66 -16 Q 78 22, 34 40 Q -30 56, -70 26 Z" fill="#e88a7a" opacity="0.92" className="qd-board-pop" style={vars(delay+0.5)} />
    <SketchPath d="M -70 26 Q -76 -34, -18 -46 Q 44 -58, 66 -16 Q 78 22, 34 40 Q -30 56, -70 26" delay={delay} stroke={RED} width={4.4} len={420} dur={1} />
    <SketchPath d="M -52 -18 Q 0 -34, 50 -14 M -54 8 Q 0 -8, 52 12" delay={delay+0.9} stroke="#ffffff" width={3.6} len={240} dur={0.8} opacity={0.85} />
  </g>);
}
function BoneIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s}) rotate(-32)`}>
    <path d="M -58 -18 A 20 20 0 1 1 -58 18 L 58 18 A 20 20 0 1 1 58 -18 Z" fill="#fdf6e3" opacity="0.97" className="qd-board-pop" style={vars(delay+0.5)} />
    <SketchPath d="M -58 -18 A 20 20 0 1 1 -58 18 L 58 18 A 20 20 0 1 1 58 -18 Z" delay={delay} stroke={INK} width={4.2} len={380} dur={1} />
  </g>);
}
function HandIllo({ x, y, s, delay }: IlloProps) {
  // Big open hand, palm facing you: four fingers + thumb, nails,
  // knuckle creases, palm lines. Fills its box — never a tiny bone.
  const fingers = [
    { cx: -54, top: -58, w: 25, label: "index" },
    { cx: -18, top: -84, w: 26, label: "middle" },
    { cx: 18, top: -72, w: 25, label: "ring" },
    { cx: 52, top: -44, w: 22, label: "pinky" },
  ];
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* thumb, angled out from the palm */}
    <path d="M -58 34 Q -96 18, -92 -22 Q -90 -40, -74 -38 Q -58 -36, -52 2 Q -48 26, -58 34 Z"
      fill="#f2c9a4" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.5)} />
    <SketchPath d="M -58 34 Q -96 18, -92 -22 Q -90 -40, -74 -38 Q -58 -36, -52 2" delay={delay} stroke={INK} width={4} len={260} dur={0.8} />
    <ellipse cx="-80" cy="-26" rx="8" ry="11" fill="#fdf0e2" transform="rotate(18 -80 -26)" className="qd-board-pop" style={vars(delay + 1.1)} />
    {/* palm + wrist */}
    <path d="M -66 -6 L 64 -6 Q 70 44, 58 74 L 34 96 L -34 96 L -56 70 Q -70 36, -66 -6 Z"
      fill="#f2c9a4" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.65)} />
    <SketchPath d="M -66 -6 Q -70 36, -56 70 L -34 96 M 64 -6 Q 70 44, 58 74 L 34 96 M -34 96 L 34 96"
      delay={delay + 0.3} stroke={INK} width={4} len={340} dur={0.9} />
    {/* fingers */}
    {fingers.map((f, i) => (
      <g key={f.label}>
        <rect x={f.cx - f.w / 2} y={f.top} width={f.w} height={-f.top + 6} rx={f.w / 2}
          fill="#f2c9a4" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.55 + i * 0.14)} />
        <SketchPath d={`M ${f.cx - f.w / 2} 4 L ${f.cx - f.w / 2} ${f.top + f.w / 2} A ${f.w / 2} ${f.w / 2} 0 0 1 ${f.cx + f.w / 2} ${f.top + f.w / 2} L ${f.cx + f.w / 2} 4`}
          delay={delay + 0.25 + i * 0.14} stroke={INK} width={4} len={240} dur={0.7} />
        <ellipse cx={f.cx} cy={f.top + 15} rx={f.w * 0.3} ry="9" fill="#fdf0e2" className="qd-board-pop" style={vars(delay + 1.05 + i * 0.12)} />
        <SketchPath d={`M ${f.cx - f.w / 2 + 4} ${f.top + 38} Q ${f.cx} ${f.top + 43}, ${f.cx + f.w / 2 - 4} ${f.top + 38}`}
          delay={delay + 1.15 + i * 0.12} stroke="#c98d5e" width={2.8} len={40} dur={0.35} />
      </g>
    ))}
    {/* palm lines */}
    <SketchPath d="M -48 30 Q -8 16, 44 28 M -44 56 Q 0 44, 40 58" delay={delay + 1.5} stroke="#c98d5e" width={3} len={180} dur={0.6} />
  </g>);
}
function BulbIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="0" cy="-18" r="46" fill="#ffe98a" opacity="0.9" className="qd-board-pop" style={vars(delay+0.5)} />
    <SketchPath d="M -44 -16 A 46 46 0 1 1 44 -20 A 46 46 0 0 1 22 22 L -22 22 A 46 46 0 0 1 -44 -16" delay={delay} stroke={AMBER} width={4.4} len={340} dur={1} />
    <SketchPath d="M -18 -34 L -6 -2 L 6 -34 L 16 -4" delay={delay+0.9} stroke={AMBER} width={3.8} len={110} dur={0.6} />
    <SketchPath d="M -20 34 L 20 34 M -20 48 L 20 48 M -12 62 L 12 62" delay={delay+1.25} stroke={INK} width={4.4} len={110} dur={0.6} />
    <SketchPath d="M -70 -52 L -58 -40 M 70 -52 L 58 -40 M 0 -82 L 0 -68" delay={delay+1.5} stroke={AMBER} width={4} len={70} dur={0.45} />
  </g>);
}
function GearIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0,45,90,135,180,225,270,315].map((a,i)=>{const r=a*Math.PI/180;return(
      <rect key={a} x="-11" y="-72" width="22" height="26" rx="5" fill="#9aa6ae" opacity="0.95"
        transform={`rotate(${a})`} className="qd-board-pop" style={vars(delay+0.35+i*0.08)} />);})}
    <circle cx="0" cy="0" r="50" fill="#c3ccd2" opacity="0.97" className="qd-board-pop" style={vars(delay+0.8)} />
    <SketchPath d="M -50 2 A 50 50 0 1 1 50 -2 A 50 50 0 1 1 -49 6" delay={delay+0.65} stroke={INK} width={4} len={330} dur={0.9} />
    <circle cx="0" cy="0" r="20" fill="#ffffff" className="qd-board-pop" style={vars(delay+1.25)} />
    <SketchPath d="M -20 1 A 20 20 0 1 1 20 -1 A 20 20 0 1 1 -19 4" delay={delay+1.15} stroke={INK} width={3.8} len={140} dur={0.65} />
  </g>);
}
function TargetIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {[62,44,26].map((r,i)=>(<circle key={r} cx="0" cy="0" r={r} fill={i%2?"#ffffff":"#f28ba0"} opacity="0.95" className="qd-board-pop" style={vars(delay+0.4+i*0.22)} />))}
    <SketchPath d="M -62 2 A 62 62 0 1 1 62 -2 A 62 62 0 1 1 -61 6" delay={delay} stroke={RED} width={4.4} len={420} dur={1} />
    <circle cx="0" cy="0" r="10" fill={RED} className="qd-board-pop" style={vars(delay+1.1)} />
    <SketchPath d="M 58 -58 L 8 -8 M 58 -58 L 40 -60 M 58 -58 L 56 -40" delay={delay+1.25} stroke={INK} width={4.4} len={110} dur={0.6} />
  </g>);
}
function StairsIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -84 62 L -84 30 L -42 30 L -42 -2 L 0 -2 L 0 -34 L 42 -34 L 42 -66 L 84 -66 L 84 62 Z" fill="#a8d8f0" opacity="0.85" className="qd-board-pop" style={vars(delay+0.55)} />
    <SketchPath d="M -84 62 L -84 30 L -42 30 L -42 -2 L 0 -2 L 0 -34 L 42 -34 L 42 -66 L 84 -66 L 84 62 Z" delay={delay} stroke={BLUE} width={4.4} len={560} dur={1.1} />
    <circle cx="62" cy="-84" r="10" fill="#ffd94d" className="qd-board-pop" style={vars(delay+1.35)} />
  </g>);
}
function ShieldIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -70 L 56 -48 L 56 6 Q 56 52, 0 76 Q -56 52, -56 6 L -56 -48 Z" fill="#a8d8f0" opacity="0.9" className="qd-board-pop" style={vars(delay+0.5)} />
    <SketchPath d="M 0 -70 L 56 -48 L 56 6 Q 56 52, 0 76 Q -56 52, -56 6 L -56 -48 Z" delay={delay} stroke={BLUE} width={4.4} len={440} dur={1} />
    <SketchPath d="M -26 2 L -6 24 L 32 -26" delay={delay+0.95} stroke={GREEN} width={6} len={100} dur={0.6} />
  </g>);
}
function SparkIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -76 Q 10 -22, 66 -12 Q 16 0, 8 62 Q -2 8, -62 -4 Q -12 -16, 0 -76 Z" fill="#ffd94d" opacity="0.95" className="qd-board-pop" style={vars(delay+0.5)} />
    <SketchPath d="M 0 -76 Q 10 -22, 66 -12 Q 16 0, 8 62 Q -2 8, -62 -4 Q -12 -16, 0 -76" delay={delay} stroke={AMBER} width={4.2} len={420} dur={1} />
    <circle cx="52" cy="52" r="7" fill={PINK} className="qd-board-pop" style={vars(delay+1.2)} />
    <circle cx="-56" cy="44" r="5" fill={BLUE} className="qd-board-pop" style={vars(delay+1.35)} />
  </g>);
}

/* ---- appearance / portrait drawings: how a person, place, animal
   or thing LOOKS (board.mode = "portrait"). Stylized marker sketches
   of the recognizable look — kit, coat, uniform, landmark, animal. ---- */
function Head({ delay, skin = "#f2c9a4", hair }: { delay: number; skin?: string; hair?: ReactNode }) {
  return (<>
    <circle cx="0" cy="-56" r="21" fill={skin} opacity="0.97" className="qd-board-pop" style={vars(delay + 0.45)} />
    <SketchPath d="M -21 -54 A 21 21 0 1 1 21 -57 A 21 21 0 1 1 -20 -50" delay={delay} stroke={INK} width={3.8} len={145} dur={0.7} />
    <circle cx="-7" cy="-54" r="2.6" fill={INK} className="qd-board-pop" style={vars(delay + 0.85)} />
    <circle cx="8" cy="-54" r="2.6" fill={INK} className="qd-board-pop" style={vars(delay + 0.9)} />
    <SketchPath d="M -7 -43 Q 0 -38, 8 -43" delay={delay + 0.95} stroke={INK} width={3} len={30} dur={0.35} />
    {hair}
  </>);
}
function AthleteIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <Head delay={delay} hair={<SketchPath d="M -21 -64 Q 0 -84, 21 -64 L 21 -56 Q 0 -68, -21 -56 Z" delay={delay + 0.7} stroke={RED} width={5} len={90} dur={0.5} />} />
    <path d="M -27 -30 L 27 -30 L 22 18 L -22 18 Z" fill="#e85d4f" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.8)} />
    <SketchPath d="M -27 -30 L 27 -30 L 22 18 L -22 18 Z M -25 -22 L -52 6 M 25 -22 L 48 -2" delay={delay + 0.65} stroke={RED} width={4} len={300} dur={0.9} />
    <path d="M -22 18 L 22 18 L 20 44 L 4 44 L 0 30 L -4 44 L -20 44 Z" fill="#22304a" opacity="0.95" className="qd-board-pop" style={vars(delay + 1.1)} />
    <SketchPath d="M -12 44 L -14 74 M 12 44 L 16 74 M -14 74 L -28 74 M 16 74 L 30 74" delay={delay + 1.25} stroke={INK} width={4.4} len={120} dur={0.65} />
    <circle cx="56" cy="58" r="19" fill="#ffffff" className="qd-board-pop" style={vars(delay + 1.45)} />
    <SketchPath d="M 37 58 A 19 19 0 1 1 75 57 A 19 19 0 1 1 38 61 M 56 47 L 64 54 L 60 65 L 51 65 L 48 54 Z" delay={delay + 1.35} stroke={INK} width={3.2} len={170} dur={0.7} />
  </g>);
}
function ScientistIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <Head delay={delay} hair={<SketchPath d="M -20 -66 Q -30 -88, -12 -80 Q -8 -96, 2 -82 Q 14 -96, 16 -80 Q 30 -86, 21 -64" delay={delay + 0.7} stroke="#9aa6ae" width={4.4} len={130} dur={0.65} />} />
    <circle cx="-8" cy="-54" r="8" fill="none" stroke={INK} strokeWidth="2.8" className="qd-board-pop" style={vars(delay + 1)} />
    <circle cx="9" cy="-54" r="8" fill="none" stroke={INK} strokeWidth="2.8" className="qd-board-pop" style={vars(delay + 1.05)} />
    <path d="M -28 -30 L 28 -30 L 34 62 L -34 62 Z" fill="#ffffff" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.8)} />
    <SketchPath d="M -28 -30 L 28 -30 L 34 62 L -34 62 Z M 0 -30 L 0 62 M -14 -30 L 0 -8 L 14 -30" delay={delay + 0.65} stroke={INK} width={3.8} len={380} dur={1} />
    <SketchPath d="M -26 -20 L -50 16 M 26 -20 L 46 4" delay={delay + 1.15} stroke={INK} width={4} len={110} dur={0.6} />
    <path d="M 40 -16 L 52 -16 L 52 -2 L 66 26 Q 68 36, 56 36 L 36 36 Q 24 36, 28 24 L 40 -2 Z" fill="#7fd79b" opacity="0.9" className="qd-board-pop" style={vars(delay + 1.4)} />
    <SketchPath d="M 40 -16 L 52 -16 L 52 -2 L 66 26 Q 68 36, 56 36 L 36 36 Q 24 36, 28 24 L 40 -2" delay={delay + 1.3} stroke={GREEN} width={3.6} len={180} dur={0.75} />
    <circle cx="44" cy="18" r="4" fill="#ffffff" className="qd-board-pop" style={vars(delay + 1.8)} />
    <circle cx="54" cy="8" r="3" fill="#ffffff" className="qd-board-pop" style={vars(delay + 1.9)} />
  </g>);
}
function LeaderIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <Head delay={delay} hair={<SketchPath d="M -21 -62 Q -6 -80, 21 -64 Q 8 -72, -21 -62" delay={delay + 0.7} stroke="#5a4632" width={5} len={80} dur={0.5} />} />
    <path d="M -30 -30 L 30 -30 L 26 34 L -26 34 Z" fill="#22304a" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.8)} />
    <SketchPath d="M -30 -30 L 30 -30 L 26 34 L -26 34 Z M -16 -30 L 0 -6 L 16 -30" delay={delay + 0.65} stroke={INK} width={4} len={320} dur={0.9} />
    <path d="M -6 -28 L 6 -28 L 3 22 L 0 30 L -3 22 Z" fill={RED} opacity="0.95" className="qd-board-pop" style={vars(delay + 1.15)} />
    <SketchPath d="M -28 -20 L -48 18 M 28 -20 L 48 18" delay={delay + 1.1} stroke={INK} width={4.2} len={110} dur={0.6} />
    <path d="M -44 34 L 44 34 L 36 78 L -36 78 Z" fill="#8a5a3b" opacity="0.95" className="qd-board-pop" style={vars(delay + 1.35)} />
    <SketchPath d="M -44 34 L 44 34 L 36 78 L -36 78 Z" delay={delay + 1.25} stroke="#6e4f3a" width={4} len={280} dur={0.8} />
    <circle cx="0" cy="56" r="11" fill="none" stroke="#ffd94d" strokeWidth="3.4" className="qd-board-pop" style={vars(delay + 1.7)} />
  </g>);
}
function ArtistIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <Head delay={delay} hair={<>
      <ellipse cx="-2" cy="-74" rx="30" ry="11" fill={PURPLE} opacity="0.95" transform="rotate(-8 -2 -74)" className="qd-board-pop" style={vars(delay + 0.75)} />
      <circle cx="4" cy="-84" r="4" fill={PURPLE} className="qd-board-pop" style={vars(delay + 0.9)} />
    </>} />
    <path d="M -27 -30 L 27 -30 L 30 58 L -30 58 Z" fill="#7a4fa3" opacity="0.9" className="qd-board-pop" style={vars(delay + 0.8)} />
    <SketchPath d="M -27 -30 L 27 -30 L 30 58 L -30 58 Z" delay={delay + 0.65} stroke={PURPLE} width={4} len={320} dur={0.9} />
    <SketchPath d="M -25 -20 L -52 10 M 25 -20 L 50 -6" delay={delay + 1.1} stroke={INK} width={4.2} len={110} dur={0.6} />
    <path d="M -78 6 Q -52 -14, -34 4 Q -28 30, -52 40 Q -80 44, -84 22 Q -86 12, -78 6 Z" fill="#e8c98a" opacity="0.97" className="qd-board-pop" style={vars(delay + 1.3)} />
    <SketchPath d="M -78 6 Q -52 -14, -34 4 Q -28 30, -52 40 Q -80 44, -84 22" delay={delay + 1.2} stroke="#8a5a3b" width={3.6} len={190} dur={0.75} />
    {[[RED, -68, 8], [BLUE, -50, 2], ["#ffd94d", -40, 18], [GREEN, -58, 28]].map(([c, cx, cy], i) => (
      <circle key={i} cx={cx as number} cy={cy as number} r="7" fill={c as string} className="qd-board-pop" style={vars(delay + 1.55 + i * 0.12)} />
    ))}
    <SketchPath d="M 50 -6 L 76 -40" delay={delay + 1.5} stroke="#8a5a3b" width={4.6} len={55} dur={0.45} />
    <path d="M 76 -40 L 86 -56 L 68 -48 Z" fill={BLUE} className="qd-board-pop" style={vars(delay + 1.8)} />
  </g>);
}
function SoldierIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <Head delay={delay} hair={<>
      <path d="M -30 -58 A 31 24 0 0 1 30 -58 L 34 -50 L -34 -50 Z" fill="#5f7a4a" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.75)} />
      <SketchPath d="M -30 -58 A 31 24 0 0 1 30 -58 L 34 -50 L -34 -50" delay={delay + 0.65} stroke={GREEN} width={4} len={150} dur={0.65} />
    </>} />
    <path d="M -29 -30 L 29 -30 L 25 34 L -25 34 Z" fill="#6b8a52" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.85)} />
    <SketchPath d="M -29 -30 L 29 -30 L 25 34 L -25 34 Z M -18 -28 L -14 32 M 18 -28 L 14 32" delay={delay + 0.7} stroke={GREEN} width={4} len={340} dur={0.95} />
    <rect x="-20" y="-8" width="16" height="14" rx="3" fill="#54703f" className="qd-board-pop" style={vars(delay + 1.25)} />
    <rect x="5" y="-8" width="16" height="14" rx="3" fill="#54703f" className="qd-board-pop" style={vars(delay + 1.35)} />
    <SketchPath d="M -27 -20 L -50 16 M 27 -20 L 50 16" delay={delay + 1.15} stroke={GREEN} width={4.6} len={110} dur={0.6} />
    <path d="M -25 34 L 25 34 L 22 72 L 6 72 L 0 48 L -6 72 L -22 72 Z" fill="#54703f" opacity="0.95" className="qd-board-pop" style={vars(delay + 1.45)} />
    <SketchPath d="M -30 78 L -8 78 M 8 78 L 30 78" delay={delay + 1.7} stroke={INK} width={5} len={60} dur={0.45} />
  </g>);
}
function LandmarkIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -16 -84 L 16 -84 L 30 66 L -30 66 Z" fill="#d9c9a8" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.55)} />
    <SketchPath d="M -16 -84 L 16 -84 L 30 66 L -30 66 Z M -22 -30 L 22 -30 M -26 18 L 26 18" delay={delay} stroke="#8a5a3b" width={4.2} len={460} dur={1.05} />
    <path d="M 0 -84 L 0 -108" stroke={INK} strokeWidth="4" className="qd-board-pop" style={vars(delay + 1)} />
    <path d="M 0 -108 L 30 -100 L 0 -90 Z" fill={RED} opacity="0.95" className="qd-board-pop" style={vars(delay + 1.1)} />
    {[-12, 0, 12].map((cx, i) => (
      <rect key={cx} x={cx - 5} y={-66 + i * 0} width="10" height="16" rx="4" fill="#7ec3ee" className="qd-board-pop" style={vars(delay + 1.15 + i * 0.12)} />
    ))}
    {[-14, 8].map((cx, i) => (
      <rect key={cx} x={cx} y={-14} width="11" height="18" rx="4" fill="#7ec3ee" className="qd-board-pop" style={vars(delay + 1.4 + i * 0.12)} />
    ))}
    <path d="M -9 66 L -9 34 Q 0 24, 9 34 L 9 66 Z" fill="#6e4f3a" opacity="0.95" className="qd-board-pop" style={vars(delay + 1.6)} />
    <SketchPath d="M -72 76 L 72 76" delay={delay + 1.75} stroke={GREEN} width={4.4} len={150} dur={0.55} />
    <SketchPath d="M -58 76 Q -62 52, -48 44 Q -36 54, -42 76 M 58 76 Q 62 52, 48 44 Q 36 54, 42 76" delay={delay + 1.9} stroke={GREEN} width={3.6} len={130} dur={0.65} />
  </g>);
}
function DogIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -58 6 Q -66 -34, -28 -42 L 22 -42 Q 58 -40, 64 -8 L 60 30 L 34 30 L 30 62 L 12 62 L 8 32 L -34 32 L -38 62 L -56 62 Z" fill="#d9a066" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.55)} />
    <SketchPath d="M -58 6 Q -66 -34, -28 -42 L 22 -42 Q 58 -40, 64 -8 L 60 30 M -38 62 L -38 32 M 30 62 L 30 32" delay={delay} stroke="#8a5a3b" width={4.2} len={420} dur={1} />
    <circle cx="-52" cy="-34" r="27" fill="#e5b47e" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.85)} />
    <SketchPath d="M -79 -32 A 27 27 0 1 1 -25 -36 A 27 27 0 1 1 -78 -27" delay={delay + 0.7} stroke="#8a5a3b" width={4} len={185} dur={0.8} />
    <path d="M -72 -52 Q -92 -30, -78 -4 Q -62 -16, -60 -42 Z" fill="#8a5a3b" opacity="0.95" className="qd-board-pop" style={vars(delay + 1.1)} />
    <ellipse cx="-74" cy="-20" rx="13" ry="10" fill="#f2d3ac" className="qd-board-pop" style={vars(delay + 1.25)} />
    <circle cx="-84" cy="-24" r="5.5" fill={INK} className="qd-board-pop" style={vars(delay + 1.4)} />
    <circle cx="-48" cy="-40" r="4" fill={INK} className="qd-board-pop" style={vars(delay + 1.45)} />
    <SketchPath d="M 62 -30 Q 88 -52, 92 -78" delay={delay + 1.5} stroke="#8a5a3b" width={6} len={80} dur={0.55} />
    <SketchPath d="M -66 66 L 66 66" delay={delay + 1.75} stroke={GREEN} width={4} len={140} dur={0.5} opacity={0.7} />
  </g>);
}
function CatIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -46 62 Q -58 6, -30 -22 L 30 -22 Q 58 6, 46 62 Z" fill="#9aa6ae" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.7)} />
    <SketchPath d="M -46 62 Q -58 6, -30 -22 L 30 -22 Q 58 6, 46 62" delay={delay + 0.5} stroke={INK} width={4.2} len={320} dur={0.95} />
    <circle cx="0" cy="-42" r="31" fill="#b7c1c9" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.5)} />
    <path d="M -28 -62 L -34 -92 L -6 -72 Z M 28 -62 L 34 -92 L 6 -72 Z" fill="#9aa6ae" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.75)} />
    <path d="M -25 -68 L -28 -84 L -12 -70 Z M 25 -68 L 28 -84 L 12 -70 Z" fill="#f6a8c1" className="qd-board-pop" style={vars(delay + 0.95)} />
    <SketchPath d="M -31 -40 A 31 31 0 1 1 31 -44 A 31 31 0 1 1 -30 -35" delay={delay} stroke={INK} width={4.2} len={210} dur={0.85} />
    <ellipse cx="-11" cy="-44" rx="4.5" ry="7" fill={GREEN} className="qd-board-pop" style={vars(delay + 1.15)} />
    <ellipse cx="12" cy="-44" rx="4.5" ry="7" fill={GREEN} className="qd-board-pop" style={vars(delay + 1.2)} />
    <path d="M -4 -30 L 5 -30 L 0 -23 Z" fill={PINK} className="qd-board-pop" style={vars(delay + 1.35)} />
    <SketchPath d="M -16 -26 L -44 -32 M -16 -20 L -42 -14 M 16 -26 L 44 -32 M 16 -20 L 42 -14" delay={delay + 1.45} stroke={INK} width={2.6} len={130} dur={0.6} opacity={0.8} />
    <SketchPath d="M 44 54 Q 84 48, 80 4 Q 78 -22, 60 -30" delay={delay + 1.6} stroke={INK} width={6} len={130} dur={0.75} />
    <SketchPath d="M -30 62 Q 0 50, 30 62" delay={delay + 1.8} stroke={INK} width={3.6} len={80} dur={0.5} />
  </g>);
}
function BirdIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -58 30 Q -70 -26, -16 -48 Q 34 -64, 54 -24 Q 66 22, 24 48 Q -30 66, -58 30 Z" fill="#7ec3ee" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.55)} />
    <SketchPath d="M -58 30 Q -70 -26, -16 -48 Q 34 -64, 54 -24 Q 66 22, 24 48 Q -30 66, -58 30" delay={delay} stroke={BLUE} width={4.4} len={420} dur={1} />
    <path d="M -34 2 Q 6 -26, 34 4 Q 8 40, -28 34 Q -46 18, -34 2 Z" fill="#2b5ea7" opacity="0.85" className="qd-board-pop" style={vars(delay + 0.95)} />
    <SketchPath d="M -34 2 Q 6 -26, 34 4 Q 8 40, -28 34" delay={delay + 0.85} stroke={BLUE} width={3.8} len={220} dur={0.8} />
    <circle cx="34" cy="-34" r="5" fill={INK} className="qd-board-pop" style={vars(delay + 1.25)} />
    <path d="M 52 -36 L 86 -26 L 52 -14 Z" fill="#ffb347" opacity="0.97" className="qd-board-pop" style={vars(delay + 1.35)} />
    <SketchPath d="M 52 -36 L 86 -26 L 52 -14" delay={delay + 1.3} stroke={AMBER} width={3.8} len={90} dur={0.55} />
    <path d="M -54 34 L -92 58 L -62 62 L -84 78 L -38 58 Z" fill="#2b5ea7" opacity="0.9" className="qd-board-pop" style={vars(delay + 1.5)} />
    <SketchPath d="M -8 58 L -8 78 M 14 54 L 14 78 M -18 80 L 2 80 M 4 80 L 24 80" delay={delay + 1.7} stroke={AMBER} width={3.8} len={90} dur={0.55} />
  </g>);
}
function HorseIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -64 -6 Q -70 -40, -30 -46 L 34 -46 Q 66 -44, 70 -12 L 64 26 L 42 26 L 40 66 L 24 66 L 20 28 L -38 28 L -42 66 L -58 66 Z" fill="#b07a4f" opacity="0.95" className="qd-board-pop" style={vars(delay + 0.55)} />
    <SketchPath d="M -64 -6 Q -70 -40, -30 -46 L 34 -46 Q 66 -44, 70 -12 L 64 26 M -42 66 L -40 28 M 40 66 L 42 26" delay={delay} stroke="#6e4f3a" width={4.2} len={440} dur={1} />
    <path d="M -56 -40 L -88 -84 Q -94 -96, -80 -98 L -52 -88 Q -34 -70, -34 -42 Z" fill="#c08a5c" opacity="0.97" className="qd-board-pop" style={vars(delay + 0.85)} />
    <SketchPath d="M -56 -40 L -88 -84 Q -94 -96, -80 -98 L -52 -88 Q -34 -70, -34 -42" delay={delay + 0.7} stroke="#6e4f3a" width={4.2} len={220} dur={0.85} />
    <path d="M -62 -92 L -58 -112 L -42 -94 Z" fill="#b07a4f" className="qd-board-pop" style={vars(delay + 1.1)} />
    <path d="M -48 -96 Q -24 -72, -28 -34 Q -40 -58, -52 -78 Z" fill="#5a3d28" opacity="0.95" className="qd-board-pop" style={vars(delay + 1.2)} />
    <circle cx="-66" cy="-78" r="4.2" fill={INK} className="qd-board-pop" style={vars(delay + 1.35)} />
    <ellipse cx="-86" cy="-88" rx="5" ry="3.4" fill={INK} opacity="0.8" className="qd-board-pop" style={vars(delay + 1.45)} />
    <SketchPath d="M 68 -38 Q 92 -6, 84 44" delay={delay + 1.5} stroke="#5a3d28" width={7} len={110} dur={0.7} />
    <SketchPath d="M -78 72 L 78 72" delay={delay + 1.75} stroke={GREEN} width={4} len={160} dur={0.5} opacity={0.7} />
  </g>);
}

function PandaIllo({ x, y, s, delay }: IlloProps) {
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* bamboo stalk the panda is munching */}
    <path d="M 76 -78 L 84 -78 L 84 72 L 76 72 Z" fill="#7fae5a" opacity="0.95" className="qd-board-pop" style={vars(delay + 1.2)} />
    <SketchPath d="M 76 -78 L 84 -78 L 84 72 M 76 -38 L 84 -38 M 76 2 L 84 2 M 76 42 L 84 42" delay={delay + 1.1} stroke={GREEN} width={3.6} len={340} dur={0.8} />
    <path d="M 80 -66 Q 104 -84, 112 -62 Q 94 -48, 80 -58 Z M 80 -24 Q 102 -36, 108 -18 Q 92 -8, 80 -16 Z" fill="#5f9e4a" opacity="0.95" className="qd-board-pop" style={vars(delay + 1.45)} />
    {/* round white body + black arms/feet */}
    <ellipse cx="-6" cy="34" rx="56" ry="48" fill="#ffffff" opacity="0.98" className="qd-board-pop" style={vars(delay + 0.55)} />
    <SketchPath d="M -62 34 A 56 48 0 1 1 50 30 A 56 48 0 1 1 -61 40" delay={delay} stroke={INK} width={4.2} len={330} dur={0.95} />
    <ellipse cx="-58" cy="30" rx="15" ry="34" fill="#2b2f36" opacity="0.97" transform="rotate(18 -58 30)" className="qd-board-pop" style={vars(delay + 0.9)} />
    <ellipse cx="48" cy="26" rx="14" ry="32" fill="#2b2f36" opacity="0.97" transform="rotate(-24 48 26)" className="qd-board-pop" style={vars(delay + 0.95)} />
    <ellipse cx="-38" cy="76" rx="20" ry="12" fill="#2b2f36" opacity="0.97" className="qd-board-pop" style={vars(delay + 1.05)} />
    <ellipse cx="28" cy="76" rx="20" ry="12" fill="#2b2f36" opacity="0.97" className="qd-board-pop" style={vars(delay + 1.1)} />
    {/* head: black ears, white face, black eye patches */}
    <circle cx="-42" cy="-70" r="17" fill="#2b2f36" className="qd-board-pop" style={vars(delay + 0.7)} />
    <circle cx="30" cy="-70" r="17" fill="#2b2f36" className="qd-board-pop" style={vars(delay + 0.75)} />
    <circle cx="-6" cy="-38" r="43" fill="#ffffff" opacity="0.99" className="qd-board-pop" style={vars(delay + 0.8)} />
    <SketchPath d="M -49 -38 A 43 43 0 1 1 37 -42 A 43 43 0 1 1 -48 -32" delay={delay + 0.6} stroke={INK} width={4.2} len={280} dur={0.85} />
    <ellipse cx="-24" cy="-44" rx="10" ry="15" fill="#2b2f36" transform="rotate(-18 -24 -44)" className="qd-board-pop" style={vars(delay + 1.15)} />
    <ellipse cx="12" cy="-44" rx="10" ry="15" fill="#2b2f36" transform="rotate(18 12 -44)" className="qd-board-pop" style={vars(delay + 1.2)} />
    <circle cx="-23" cy="-46" r="3.6" fill="#ffffff" className="qd-board-pop" style={vars(delay + 1.35)} />
    <circle cx="11" cy="-46" r="3.6" fill="#ffffff" className="qd-board-pop" style={vars(delay + 1.4)} />
    <ellipse cx="-6" cy="-24" rx="7" ry="5" fill={INK} className="qd-board-pop" style={vars(delay + 1.5)} />
    <SketchPath d="M -6 -19 Q -6 -12, -14 -12 M -6 -19 Q -6 -12, 2 -12" delay={delay + 1.55} stroke={INK} width={3.2} len={40} dur={0.4} />
    <SketchPath d="M -72 88 L 72 88" delay={delay + 1.75} stroke={GREEN} width={4} len={150} dur={0.5} opacity={0.7} />
  </g>);
}

type IlloKind = "plant" | "sun" | "apple" | "droplet" | "book" | "rocket" | "heart" | "globe" | "sprout" | "arena" | "brain" | "atom" | "cell" | "graph" | "triangle" | "fraction" | "money" | "soccer" | "music" | "computer" | "scale" | "magnet" | "volcano" | "dna" | "keyboard" | "clock" | "wave" | "microscope" | "eye" | "car" | "pyramid" | "chess" | "basketball" | "fish" | "weather" | "person" | "signal" | "vessel" | "vesselopen" | "heartpump" | "lung" | "muscle" | "bone" | "hand" | "bulb" | "gear" | "target" | "stairs" | "shield" | "spark" | "athlete" | "scientist" | "leader" | "artist" | "soldier" | "landmark" | "dog" | "cat" | "bird" | "horse" | "panda";

const DIAGRAM_KINDS: IlloKind[] = ["arena","brain","atom","cell","graph","triangle","fraction","money","soccer","music","computer","scale","magnet","volcano","dna","keyboard","clock","wave","microscope","eye","car","pyramid","chess","basketball","fish","weather","person","signal","vessel","vesselopen","heartpump","lung","muscle","bone","hand","bulb","gear","target","stairs","shield","spark","athlete","scientist","leader","artist","soldier","landmark","dog","cat","bird","horse","panda","plant","sun","apple","droplet","book","rocket","heart","globe"];

type BoardStepView = { kind: IlloKind; caption: string; detail: string };

const shortCaption = (s: unknown): string =>
  String(s ?? "").replace(/\s+/g, " ").trim().replace(/\.+$/, "")
    .split(" ").filter(Boolean).slice(0, 6).join(" ");

const KIND_ALIAS: Record<string, IlloKind> = { flow: "spark", cycle: "gear", compare: "scale", steps: "stairs" };
const asKind = (d: unknown): IlloKind | null =>
  (DIAGRAM_KINDS as string[]).includes(d as string) ? (d as IlloKind) : (KIND_ALIAS[d as string] ?? null);

function pickSteps(board: Board): BoardStepView[] {
  // New shape: steps[{diagram, caption}] — the source of truth.
  const GENERIC_STEP_KINDS = new Set(["spark", "bulb", "target", "stairs", "shield", "gear", "scale"]);
  const fromSteps = (board.steps ?? [])
    .map((s: any) => {
      let kind = asKind(s?.diagram);
      const caption = shortCaption(s.caption);
      const text = `${caption} ${s.detail ?? ""}`.toLowerCase();
      // Old-history QA: wrong/generic drawings never re-render.
      if (kind === "bone" && /finger|hand|thumb|palm/.test(text)) kind = "hand";
      if (kind === "dog" && /panda/.test(text)) kind = "panda";
      if (kind && GENERIC_STEP_KINDS.has(kind) && !text.includes(kind)) kind = null;
      return { kind, caption, detail: String(s.detail ?? s.description ?? "").replace(/\s+/g," ").trim().slice(0,180) };
    })
    .filter((s): s is BoardStepView => !!s.kind);
  if (fromSteps.length) return fromSteps.slice(0, 6);
  // Legacy stored boards: diagrams[] (+ old {label,detail} steps, whose
  // labels become captions when they line up).
  const legacyLabels = (board.steps ?? []).map((s: any) => shortCaption(s?.label));
  const chosen = (board.diagrams ?? []).map(asKind).filter((d): d is IlloKind => !!d);
  if (chosen.length) return chosen.slice(0, 6).map((kind, i) => ({ kind, caption: legacyLabels[i] ?? "", detail: "" }));
  if (board.diagram === "plant") return [
    { kind: "sun", caption: "Sunlight hits the leaf", detail: "Chlorophyll catches the light energy." },
    { kind: "plant", caption: "Plant makes its food", detail: "That energy builds sugar from air and water." },
    { kind: "droplet", caption: "Water feeds the roots", detail: "Roots pull water up to every leaf." },
  ];
  const single = asKind(board.diagram);
  if (single) return [{ kind: single, caption: legacyLabels[0] ?? "", detail: "" }];
  const hay = `${board.title} ${board.keyIdea} ${(board.steps ?? []).map((s: any) => `${s.caption ?? s.label ?? ""} ${s.detail ?? ""}`).join(" ")}`.toLowerCase();
  const picks: IlloKind[] = [];
  const test = (kind: IlloKind, words: string[]) => {
    if (words.some((w) => hay.includes(w))) picks.push(kind);
  };
  test("arena", ["clash", "elixir", "golem", "hog rider", "tower", "arena", "deck", "counter-push", "lane"]);
  test("brain", ["brain", "emotion", "feeling", "memory", "neuron", "mind", "psychology"]);
  test("atom", ["atom", "electron", "proton", "neutron", "element", "periodic", "molecule", "bond"]);
  test("cell", ["cell", "mitochondria", "nucleus", "organelle", "bacteria", "biology"]);
  test("dna", ["dna", "gene", "genetic", "chromosome", "heredity", "trait"]);
  test("graph", ["graph", "slope", "function", "coordinate", "linear", "parabola", "axis", "data"]);
  test("triangle", ["triangle", "angle", "pythagor", "hypotenuse", "geometry", "trigonometry", "sine", "cosine"]);
  test("fraction", ["fraction", "percent", "ratio", "proportion", "decimal", "pizza"]);
  test("money", ["money", "budget", "interest", "price", "cost", "dollar", "econom", "saving", "tax"]);
  test("soccer", ["soccer", "football", "goal", "kick", "striker", "penalty"]);
  test("music", ["music", "note", "rhythm", "melody", "chord", "beat", "instrument"]);
  test("computer", ["computer", "code", "coding", "program", "algorithm", "software", "python", "javascript"]);
  test("keyboard", ["keyboard", "typing", "key"]);
  test("scale", ["balance", "scale", "weight", "mass", "equal", "equation", "compare", "versus", " vs "]);
  test("magnet", ["magnet", "magnetic", "electric", "circuit", "voltage", "current"]);
  test("volcano", ["volcano", "lava", "eruption", "earthquake", "tectonic", "magma"]);
  test("apple", ["apple", "food", "eat", "nutrition"]);
  test("sun", ["sun", "light", "energy", "heat", "solar", "star"]);
  test("droplet", ["water", "rain", "ocean", "river", "liquid", "evaporat", "condens"]);
  test("rocket", ["space", "planet", "rocket", "orbit", "moon", "gravity"]);
  test("heart", ["heart", "blood", "body", "muscle", "health"]);
  test("globe", ["earth", "geography", "continent", "country", "map", "climate"]);
  test("book", ["read", "story", "essay", "grammar", "verb", "noun", "write", "literature", "history"]);
  test("clock", ["time", "clock", "hour", "minute", "schedule", "deadline"]);
  test("wave", ["wave", "sound", "frequency", "wavelength", "vibration", "pitch"]);
  test("microscope", ["microscope", "specimen", "lab", "experiment"]);
  test("eye", ["eye", "vision", "see", "sight", "lens", "retina"]);
  test("car", ["car", "vehicle", "speed", "velocity", "acceleration", "motion", "driving"]);
  test("pyramid", ["pyramid", "egypt", "ancient", "pharaoh", "civilization"]);
  test("chess", ["chess", "strategy", "checkmate", "knight"]);
  test("basketball", ["basketball", "hoop", "dunk", "nba"]);
  test("fish", ["fish", "ocean", "sea", "shark", "whale", "marine"]);
  test("weather", ["weather", "cloud", "storm", "snow", "thunder", "forecast"]);
  test("athlete", ["athlete", "player", "olympic", "sprinter", "footballer", "striker", "jersey"]);
  test("scientist", ["scientist", "physicist", "chemist", "biologist", "inventor", "laboratory", "lab coat"]);
  test("leader", ["president", "prime minister", "king", "queen", "leader", "senator", "governor"]);
  test("artist", ["artist", "painter", "sculptor", "palette"]);
  test("soldier", ["soldier", "general", "army", "warrior", "knight"]);
  test("landmark", ["tower", "landmark", "monument", "statue", "castle", "palace", "bridge", "building", "eiffel"]);
  test("panda", ["panda"]);
  test("dog", ["dog", "puppy", "retriever", "poodle"]);
  test("cat", ["cat", "kitten", "tiger", "lion", "leopard"]);
  test("bird", ["bird", "eagle", "owl", "penguin", "parrot", "duck"]);
  test("horse", ["horse", "pony", "stallion", "mare"]);
  test("plant", ["plant", "leaf", "grow", "seed", "tree"]);
  test("vesselopen", ["blood flow", "blood flows", "erection", "arousal", "blood vessel", "circulation"]);
  test("signal", ["signal", "nerve", "impulse", "electricity", "voltage"]);
  test("person", ["person", "human", "man ", "men ", "woman", "body"]);
  test("lung", ["lung", "breath", "oxygen", "respir"]);
  test("muscle", ["muscle", "strength", "exercise", "workout"]);
  test("hand", ["finger", "thumb", "palm", " hand"]); test("bone", ["bone", "skeleton", "fracture"]);
  test("bulb", ["idea", "invent", "light bulb", "understand"]);
  test("gear", ["machine", "engine", "mechanism", "how it works"]);
  test("target", ["goal", "aim", "target", "accuracy"]);
  test("stairs", ["step by step", "improve", "level up", "progress"]);
  test("shield", ["protect", "safety", "immune", "defense", "defend"]);
  if (picks.length === 0) picks.push("sprout");
  return picks.slice(0, 6).map((kind, i) => ({ kind, caption: legacyLabels[i] ?? "", detail: "" }));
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
    case "arena": return <ArenaIllo x={x} y={y} s={s} delay={delay} />;
    case "brain": return <BrainIllo x={x} y={y} s={s} delay={delay} />;
    case "atom": return <AtomIllo x={x} y={y} s={s} delay={delay} />;
    case "cell": return <CellIllo x={x} y={y} s={s} delay={delay} />;
    case "graph": return <GraphIllo x={x} y={y} s={s} delay={delay} />;
    case "triangle": return <TriangleIllo x={x} y={y} s={s} delay={delay} />;
    case "fraction": return <FractionIllo x={x} y={y} s={s} delay={delay} />;
    case "money": return <MoneyIllo x={x} y={y} s={s} delay={delay} />;
    case "soccer": return <SoccerIllo x={x} y={y} s={s} delay={delay} />;
    case "music": return <MusicIllo x={x} y={y} s={s} delay={delay} />;
    case "computer": return <ComputerIllo x={x} y={y} s={s} delay={delay} />;
    case "scale": return <ScaleIllo x={x} y={y} s={s} delay={delay} />;
    case "magnet": return <MagnetIllo x={x} y={y} s={s} delay={delay} />;
    case "volcano": return <VolcanoIllo x={x} y={y} s={s} delay={delay} />;
    case "dna": return <DnaIllo x={x} y={y} s={s} delay={delay} />;
    case "keyboard": return <KeyboardIllo x={x} y={y} s={s} delay={delay} />;
    case "clock": return <ClockIllo x={x} y={y} s={s} delay={delay} />;
    case "wave": return <WaveIllo x={x} y={y} s={s} delay={delay} />;
    case "microscope": return <MicroscopeIllo x={x} y={y} s={s} delay={delay} />;
    case "eye": return <EyeIllo x={x} y={y} s={s} delay={delay} />;
    case "car": return <CarIllo x={x} y={y} s={s} delay={delay} />;
    case "pyramid": return <PyramidIllo x={x} y={y} s={s} delay={delay} />;
    case "chess": return <ChessIllo x={x} y={y} s={s} delay={delay} />;
    case "basketball": return <BasketballIllo x={x} y={y} s={s} delay={delay} />;
    case "fish": return <FishIllo x={x} y={y} s={s} delay={delay} />;
    case "weather": return <WeatherIllo x={x} y={y} s={s} delay={delay} />;
    case "person": return <PersonIllo x={x} y={y} s={s} delay={delay} />;
    case "signal": return <SignalIllo x={x} y={y} s={s} delay={delay} />;
    case "heartpump": return <HeartPumpIllo x={x} y={y} s={s} delay={delay} />;
    case "lung": return <LungIllo x={x} y={y} s={s} delay={delay} />;
    case "muscle": return <MuscleIllo x={x} y={y} s={s} delay={delay} />;
    case "bone": return <BoneIllo x={x} y={y} s={s} delay={delay} />;
    case "hand": return <HandIllo x={x} y={y} s={s} delay={delay} />;
    case "bulb": return <BulbIllo x={x} y={y} s={s} delay={delay} />;
    case "gear": return <GearIllo x={x} y={y} s={s} delay={delay} />;
    case "target": return <TargetIllo x={x} y={y} s={s} delay={delay} />;
    case "stairs": return <StairsIllo x={x} y={y} s={s} delay={delay} />;
    case "shield": return <ShieldIllo x={x} y={y} s={s} delay={delay} />;
    case "spark": return <SparkIllo x={x} y={y} s={s} delay={delay} />;
    case "vessel": return <VesselIllo x={x} y={y} s={s} delay={delay} />;
    case "vesselopen": return <VesselIllo x={x} y={y} s={s} delay={delay} open />;
    case "athlete": return <AthleteIllo x={x} y={y} s={s} delay={delay} />;
    case "scientist": return <ScientistIllo x={x} y={y} s={s} delay={delay} />;
    case "leader": return <LeaderIllo x={x} y={y} s={s} delay={delay} />;
    case "artist": return <ArtistIllo x={x} y={y} s={s} delay={delay} />;
    case "soldier": return <SoldierIllo x={x} y={y} s={s} delay={delay} />;
    case "landmark": return <LandmarkIllo x={x} y={y} s={s} delay={delay} />;
    case "dog": return <DogIllo x={x} y={y} s={s} delay={delay} />;
    case "cat": return <CatIllo x={x} y={y} s={s} delay={delay} />;
    case "bird": return <BirdIllo x={x} y={y} s={s} delay={delay} />;
    case "horse": return <HorseIllo x={x} y={y} s={s} delay={delay} />;
    case "panda": return <PandaIllo x={x} y={y} s={s} delay={delay} />;
    default: return <PlantIllo x={x} y={y} s={s * 0.92} delay={delay} />;
  }
}

/* ---- Pretty math for ALL maths, board + left text ----
   Converts keyboard math (x^2, x2, sqrt(x), +/-, a/b, pi, <=, ->,
   sin^2, log_2, integral/sum limits...) into proper notation:
   superscripts, subscripts, √( ) with overline, stacked fractions,
   ± π θ ∠ ° △ ∫ ∑ ∞ → ≠ ≤ ≥. Old stored messages render pretty too. */
const GREEK: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", theta: "θ",
  lambda: "λ", mu: "μ", pi: "π", sigma: "σ", phi: "φ", omega: "ω",
};
const UNIT_TOKENS = new Set(["m", "s", "kg", "g", "cm", "mm", "km", "h", "hr", "min", "l", "ml", "n", "j", "w", "pa", "hz", "mol", "a", "v", "ohm"]);
const MATH_FUNCS = ["sin", "cos", "tan", "sec", "csc", "cot", "arcsin", "arccos", "arctan", "sinh", "cosh", "tanh", "log", "ln", "lim", "max", "min", "det", "gcd", "lcm"];

function matchingParen(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === "(" || text[i] === "[") depth++;
    else if (text[i] === ")" || text[i] === "]") { depth--; if (depth === 0) return i; }
  }
  return -1;
}

function Fraction({ top, bottom }: { top: string; bottom: string }) {
  const strip = (s: string) => {
    const t = s.trim();
    return t.startsWith("(") && matchingParen(t, 0) === t.length - 1 ? t.slice(1, -1) : t;
  };
  return (
    <span className="mx-[0.12em] inline-flex flex-col items-center align-middle leading-[1.15]"
      style={{ fontSize: "0.86em", transform: "translateY(-0.08em)" }}>
      <span className="px-[0.35em]"><MathText text={strip(top)} /></span>
      <span className="w-full px-[0.35em] text-center" style={{ borderTop: "0.07em solid currentColor" }}>
        <MathText text={strip(bottom)} />
      </span>
    </span>
  );
}

/* Split off ONE stacked fraction if present: a whole-line fraction
   after "=" (x = (5 ± √(1)) / 2) or a simple token/token (3/4, dy/dx).
   Units (m/s², km/h), dates and words (and/or) stay inline. */
function splitFraction(text: string): { before: string; top: string; bottom: string; after: string } | null {
  const whole = text.match(/^(.*?(?:=|≈|≤|≥|<|>|→)\s*)(.+?)\s*\/\s*(\(.+\)|[\w.]+)\s*$/);
  if (whole && /[+\-±()√]/.test(whole[2]!) && !/[={}]/.test(whole[2]!) && !/[{}]/.test(whole[1]!)
    && !UNIT_TOKENS.has(whole[2]!.trim().toLowerCase())) {
    return { before: whole[1]!, top: whole[2]!, bottom: whole[3]!, after: "" };
  }
  const re = /(\([^()]*\)|(?<![\w/.])(?:\d+(?:\.\d+)?|[A-Za-zπθ]{1,3}))\s*\/\s*(\([^()]*\)|\d+(?:\.\d+)?|[A-Za-zπθ]{1,3})(?![\w/])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const top = m[1]!, bottom = m[2]!;
    // sin(x)/2 is a function call, not (x)/2; n(n+1)/2 is multiplication.
    if (top.startsWith("(") && /[A-Za-z]{2,}$/.test(text.slice(0, m.index))) continue;
    const topWord = top.replace(/[()]/g, "").toLowerCase();
    const botWord = bottom.replace(/[()]/g, "").toLowerCase();
    if (UNIT_TOKENS.has(topWord) && UNIT_TOKENS.has(botWord.replace(/\d+$/, ""))) continue;
    const mathy = (s: string) => /\d/.test(s) || s.length <= 2 || ["dy", "dx", "dt", "dr"].includes(s.toLowerCase());
    if (!mathy(topWord) || !mathy(botWord)) continue;
    return { before: text.slice(0, m.index), top, bottom, after: text.slice(m.index + m[0].length) };
  }
  return null;
}

function preprocessMath(text: string): string {
  let t = text;
  t = t.replace(/\+\/-|\+\\-/g, "±").replace(/-\/\+/g, "∓");
  t = t.replace(/<=/g, "≤").replace(/>=/g, "≥").replace(/!=|≠=/g, "≠")
    .replace(/~=/g, "≈").replace(/->/g, "→").replace(/<-/g, "←")
    .replace(/=>/g, "⇒").replace(/\.\.\./g, "…");
  t = t.replace(/(\d)\s*[x*]\s*(?=\d|\()/g, "$1 × ").replace(/\s\*\s/g, " × ");
  t = t.replace(/(\d+(?:\.\d+)?)\s*degrees?\b/gi, "$1°");
  t = t.replace(/\binfinity\b/gi, "∞");
  // Greek names only in math context (next to digits/operators/=/parens)
  t = t.replace(new RegExp(`\\b(${Object.keys(GREEK).join("|")})\\b(?=\\s*(?:[=<>≤≥≈+\\-×/)^]|\\d|rad\\b))`, "gi"),
    (w) => GREEK[w.toLowerCase()] ?? w);
  t = t.replace(new RegExp(`(?<=[=<>≤≥≈+\\-×/(\\d]\\s*)\\b(${Object.keys(GREEK).join("|")})\\b`, "gi"),
    (w) => GREEK[w.toLowerCase()] ?? w);
  t = t.replace(/\\(pi|theta|alpha|beta|gamma|delta|lambda|sigma|omega|phi|mu|infty|angle|triangle|degree|pm|times|div|leq|geq|neq|approx|rightarrow|leftarrow|Rightarrow|int|sum|prod|sqrt|cdot|parallel|perp|cong|sim|in|notin|subset|union|cap|cup|emptyset|forall|exists)\b/g,
    (_m, cmd: string) => ({ pi: "π", theta: "θ", alpha: "α", beta: "β", gamma: "γ", delta: "δ", lambda: "λ", sigma: "σ", omega: "ω", phi: "φ", mu: "μ", infty: "∞", angle: "∠", triangle: "△", degree: "°", pm: "±", times: "×", div: "÷", leq: "≤", geq: "≥", neq: "≠", approx: "≈", rightarrow: "→", leftarrow: "←", Rightarrow: "⇒", int: "∫", sum: "∑", prod: "∏", sqrt: "√", cdot: "·", parallel: "∥", perp: "⊥", cong: "≅", sim: "∼", in: "∈", notin: "∉", subset: "⊂", union: "∪", cap: "∩", cup: "∪", emptyset: "∅", forall: "∀", exists: "∃" } as Record<string, string>)[cmd] ?? cmd);
  return t;
}

/* Inline (prose) fractions stay on the line at full readable size —
   (5 + 1)/2, 3/4 — never the tiny stacked board style. Stacked
   fractions are display-only: board centerpiece, tables, facts. */
function InlineFraction({ top, bottom }: { top: string; bottom: string }) {
  const wrap = (part: string) => {
    const t = part.trim();
    const already = t.startsWith("(") && matchingParen(t, 0) === t.length - 1;
    const needs = !already && /[+\-±×÷\s]/.test(t);
    return (<>{needs && "("}<MathText text={t} variant="inline" />{needs && ")"}</>);
  };
  return (
    <span className="whitespace-nowrap" style={{ fontSize: "1em" }}>
      {wrap(top)}<span aria-hidden="true">/</span>{wrap(bottom)}
    </span>
  );
}

export function MathText({ text, variant = "display" }: { text: string; variant?: "display" | "inline" }) {
  const t = preprocessMath(String(text ?? ""));
  const frac = splitFraction(t);
  if (frac) {
    return (<>{frac.before && <MathText text={frac.before} variant={variant} />}
      {variant === "inline"
        ? <InlineFraction top={frac.top} bottom={frac.bottom} />
        : <Fraction top={frac.top} bottom={frac.bottom} />}
      {frac.after && <MathText text={frac.after} variant={variant} />}</>);
  }
  const nodes: ReactNode[] = [];
  let buf = "";
  let key = 0;
  const flush = () => { if (buf) { nodes.push(buf); buf = ""; } };
  const push = (node: ReactNode) => { flush(); nodes.push(<span key={key++}>{node}</span>); };
  let i = 0;
  while (i < t.length) {
    const rest = t.slice(i);
    // sqrt(...) / cbrt(...) / \sqrt{...} with overline
    const root = rest.match(/^(sqrt|cbrt|√|∛)\s*(\(|\{)/);
    if (root) {
      const open = i + root[0].length - 1;
      const close = root[2] === "{" ? t.indexOf("}", open) : matchingParen(t, open);
      if (close > open) {
        const inner = t.slice(open + 1, close);
        const sym = root[1] === "cbrt" || root[1] === "∛" ? "∛" : "√";
        push(<span className="whitespace-nowrap">{sym}<span style={{ borderTop: "0.07em solid currentColor", padding: "0 0.12em" }}><MathText text={inner} variant={variant} /></span></span>);
        i = close + 1; continue;
      }
    }
    // \frac{a}{b}
    const fracCmd = rest.match(/^\\d?frac\{([^{}]*)\}\{([^{}]*)\}/);
    if (fracCmd) {
      push(variant === "inline"
        ? <InlineFraction top={fracCmd[1]!} bottom={fracCmd[2]!} />
        : <Fraction top={fracCmd[1]!} bottom={fracCmd[2]!} />);
      i += fracCmd[0].length; continue;
    }
    // trig/log functions upright, incl. sin^2 / sin^-1 handled by ^ below
    const fn = rest.match(new RegExp(`^(${MATH_FUNCS.join("|")})(?![A-Za-z])`));
    if (fn && (i === 0 || !/[A-Za-z]/.test(t[i - 1]!))) {
      push(<span style={{ fontStyle: "normal" }}>{fn[1]}</span>);
      i += fn[0].length; continue;
    }
    // exponents / subscripts: ^2 ^{...} ^-1 _2 _{...} _(i=1)
    const script = rest.match(/^(\^|_)(?:\{([^{}]*)\}|\(([^()]*)\)|(-?\d+(?:\.\d+)?|-?[A-Za-z]))/);
    if (script && buf !== undefined && (i > 0)) {
      const content = script[2] ?? script[3] ?? script[4] ?? "";
      const Tag = script[1] === "^" ? "sup" : "sub";
      push(<Tag style={{ fontSize: "0.62em", lineHeight: 0 }}><MathText text={content} variant={variant} /></Tag>);
      i += script[0].length; continue;
    }
    // bare exponent x2 / r2 / (x+1)2 / cm2 ; chemistry H2O / CO2 subscript
    const ch = t[i]!;
    if (/[2-9]/.test(ch) && i > 0 && !/\d/.test(t[i + 1] ?? "")) {
      const prev = t[i - 1]!;
      if (/[a-z)\]]/.test(prev)) {
        push(<sup style={{ fontSize: "0.62em", lineHeight: 0 }}>{ch}</sup>);
        i++; continue;
      }
      if (/[A-Z]/.test(prev) && /[A-Z]/.test(t[i + 1] ?? " ") || (/[A-Z]/.test(prev) && i + 1 >= t.length && /[A-Z][A-Z]$/.test(t.slice(0, i)))) {
        push(<sub style={{ fontSize: "0.62em", lineHeight: 0 }}>{ch}</sub>);
        i++; continue;
      }
    }
    buf += ch;
    i++;
  }
  flush();
  return <>{nodes}</>;
}

/* Step pictures + short captions: big centered drawings, arrows
   between, tiny number above, <=6-word Caveat caption below. They
   sketch in one after another like a hand-drawn mini-video.
   1-4 steps = one row; 5-6 steps wrap to 2 rows (snake order, so the
   arrow from step 3 drops straight down to step 4) with smaller art. */
const CAPTION_COLORS = [GREEN, AMBER, BLUE, PURPLE, RED, GREEN];
/* Rough half-width of each drawing in its own units, so wide art
   (arena, soccer field) shrinks to fit its cell instead of overlapping. */
const ILLO_HALF_WIDTH: Partial<Record<IlloKind, number>> = {
  arena: 182, soccer: 136, hand: 96, bone: 84, dog: 98, horse: 98, panda: 104, bird: 94, artist: 92, scale: 112, keyboard: 96, vessel: 82,
  vesselopen: 82, car: 94, weather: 82, fish: 84, chess: 78,
};

function captionLines(caption: string, maxChars: number): string[] {
  if (!caption) return [];
  if (caption.length <= maxChars) return [caption];
  const words = caption.split(" ");
  let best = 1, bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (diff < bestDiff) { bestDiff = diff; best = i; }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

/* Standalone hand-drawn illustration for Chat Mode image cards:
   one marker drawing on its own, sketching in, sized to fit its
   frame. Kinds with no dedicated drawing map to the closest one. */
const CHAT_KIND_MAP: Record<string, IlloKind> = {
  cycle: "gear", compare: "scale", steps: "stairs", sprout: "plant",
};
export function ChatDrawing({ kind }: { kind: string }) {
  const illo: IlloKind = (DIAGRAM_KINDS as string[]).includes(kind)
    ? (kind as IlloKind)
    : (CHAT_KIND_MAP[kind] ?? "bulb");
  const half = ILLO_HALF_WIDTH[illo] ?? 88;
  // Fill the box: tight viewBox + scale up (tiny-bone bug was
  // s=0.82 inside a 360-wide viewBox — drawing lost in white).
  const s = Math.min(1.3, 138 / half);
  return (
    <svg viewBox="-152 -128 304 256" preserveAspectRatio="xMidYMid meet" className="mx-auto block aspect-[6/5] h-auto max-h-[280px] w-full" role="img"
      aria-label={`Hand-drawn illustration: ${kind}`}>
      <Illustration kind={illo} x={0} y={0} s={s} delay={0.15} />
    </svg>
  );
}

function IllustrationRow({ board, baseDelay, compact = false }: { board: Board; baseDelay: number; compact?: boolean }) {
  const steps = pickSteps(board);
  if (!steps.length) return null;
  const imgW = compact ? "min(34cqw,118px)" : "min(38cqw,168px)";
  return (
    <div className="mx-auto w-full max-w-[720px] px-3 py-2 sm:px-6" role="img"
      aria-label={`Step by step for ${board.title || "this topic"}: ${steps.map((s, i) => `${i + 1}. ${s.caption || s.kind}${s.detail ? ` — ${s.detail}` : ""}`).join("; ")}`}>
      {steps.map((step, i) => {
        const color = CAPTION_COLORS[i % CAPTION_COLORS.length]!;
        const delay = baseDelay + i * 0.65;
        return (
          <div key={`${step.kind}-${i}`}>
            {i > 0 && (
              <div aria-hidden="true" className="qd-board-pop flex justify-start pl-[52px] sm:pl-[76px]" style={vars(delay - 0.3)}>
                <svg width="34" height="42" viewBox="0 0 34 42">
                  <path d="M17 3 C 10 15, 24 24, 17 34" fill="none" stroke={i % 2 ? AMBER : GREEN} strokeWidth="3.6" strokeLinecap="round" />
                  <path d="M8 28 L17 39 L26 28" fill="none" stroke={i % 2 ? AMBER : GREEN} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
            <div className="flex items-center gap-3 sm:gap-5">
              {/* number badge in its OWN column — can never overlap words */}
              <div aria-hidden="true" className="qd-board-pop flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[22px] font-bold sm:h-11 sm:w-11"
                style={{ ...vars(delay), border: `3px solid ${color}`, color: INK, fontFamily: "Caveat, cursive", boxShadow: "0 2px 6px rgba(30,42,58,.18)" }}>
                {i + 1}
              </div>
              {/* image on the side */}
              <div className="shrink-0" style={{ width: imgW }}>
                <svg viewBox="-212 -152 424 304" className="block h-auto w-full" aria-hidden="true">
                  <Illustration kind={step.kind} x={0} y={0} s={Math.min(1.15, 150 / (ILLO_HALF_WIDTH[step.kind] ?? 88))} delay={delay} />
                </svg>
              </div>
              {/* description beside image, wraps fully, never clipped */}
              <div className="qd-board-pop min-w-0 flex-1 py-1" style={vars(delay + 0.35)}>
                {step.caption && (
                  <p className="break-words leading-tight" style={{ color, fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: compact ? "clamp(1.15rem,5.4cqw,1.7rem)" : "clamp(1.25rem,6cqw,1.95rem)" }}>
                    {step.caption}
                  </p>
                )}
                {step.detail && (
                  <p className="mt-0.5 break-words leading-snug" style={{ color: INK, fontFamily: "Caveat, cursive", fontWeight: 600, fontSize: compact ? "clamp(1rem,4.8cqw,1.45rem)" : "clamp(1.05rem,5.2cqw,1.55rem)" }}>
                    {step.detail}
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* The centerpiece: worked lines in the MIDDLE of the board, large
   Caveat marker, centered, appearing one by one like a teacher
   writing. Final line is bigger and circled in red marker. */
const CENTER_COLORS = [INK, BLUE, INK, PURPLE, INK, BLUE];

function centerLines(board: Board): string[] {
  const lines = (board.center ?? [])
    .map((line) => String(line ?? "").replace(/\s+/g, " ").trim().slice(0, 110))
    .filter(Boolean)
    .slice(0, 6);
  if (lines.length) return lines;
  // Legacy boards that only stored an equation still get it centered.
  return board.equation ? [String(board.equation).trim().slice(0, 110)].filter(Boolean) : [];
}

/* Plug-in arrows: a few clean curved marker arrows showing where each
   number goes (a = 1 -> 2a, b = -5 -> -b). Zion may send board.plugs;
   when it doesn't, derive them from an assignments line (a = 1, b = -5,
   c = 6) so the quadratic/science case always shows. Max 3, never
   clutter: no assignments/formula, no arrows. */
export type PlugIn = { from: string; into: string };

const normPlugText = (s: string) => s.toLowerCase().replace(/\s+/g, "");

function derivePlugs(lines: string[], given?: PlugIn[] | null): PlugIn[] {
  const seen = new Set<string>();
  const clean = (given ?? [])
    .map((pl) => ({ from: String(pl?.from ?? "").trim().slice(0, 32), into: String(pl?.into ?? "").trim().slice(0, 32) }))
    .filter((pl) => {
      if (!pl.from || !pl.into) return false;
      if (normPlugText(pl.from) === normPlugText(pl.into)) return false;
      const key = `${normPlugText(pl.from)}→${normPlugText(pl.into)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 3);
  if (clean.length) return clean;
  const assignLine = lines.find((l) => (l.match(/[A-Za-z]\s*=\s*-?[\d.]+/g) ?? []).length >= 2);
  if (!assignLine) return [];
  const vars = [...assignLine.matchAll(/([A-Za-z])\s*=\s*(-?[\d.]+)/g)]
    .map((m) => ({ v: m[1]!, val: m[2]! }));
  const rest = lines.filter((l) => l !== assignLine).join(" ");
  const names = new Set(vars.map((x) => x.v));
  if (names.has("a") && names.has("b") && names.has("c") && /2a|4ac|-b|√/.test(rest)) {
    const get = (v: string) => vars.find((x) => x.v === v)!;
    return [
      { from: `a = ${get("a").val}`, into: "2a" },
      { from: `b = ${get("b").val}`, into: "-b, b²" },
      { from: `c = ${get("c").val}`, into: "4ac" },
    ];
  }
  return vars
    .filter(({ v }) => new RegExp(`(^|[^A-Za-z])${v}([^A-Za-z]|$)`).test(rest))
    .slice(0, 3)
    .map(({ v, val }) => ({ from: `${v} = ${val}`, into: v }));
}

/* If the plug row already shows the assignments (u = x³, v = sin(x)
   -> u·v' + u'·v), the same assignments must not repeat as the next
   center line. Returns the display lines plus where the plug row
   sits (index of the line it follows; -1 = above the first line). */
function dedupePlugLine(lines: string[], plugs: PlugIn[]): { display: string[]; plugAfter: number } {
  if (!plugs.length || lines.length < 3) {
    const assignIdx = lines.findIndex((l) => (l.match(/[A-Za-z]\s*=/g) ?? []).length >= 2);
    return { display: lines, plugAfter: plugs.length ? Math.min(assignIdx >= 0 ? assignIdx : 0, lines.length - 2) : -1 };
  }
  const fromsNorm = plugs.map((pl) => normPlugText(pl.from));
  const fromsJoined = fromsNorm.join(";");
  const dupIdx = lines.findIndex((line, i) => {
    if (i === lines.length - 1) return false; // never drop the answer
    const lineNorm = normPlugText(line);
    if (fromsJoined.includes(lineNorm)) return true;
    if (fromsNorm.some((f) => f.length >= 5 && lineNorm.includes(f))) return true;
    // Assignments line whose every variable is shown in the plugs
    // (a = 1, b = -5, c = 6 with plugs a = 1 / b = -5 / c = 6).
    const vars = [...line.matchAll(/(?:^|[,;]\s*)([A-Za-z])\s*=/g)].map((m) => m[1]!);
    return vars.length >= 2 && vars.every((v) =>
      plugs.some((pl) => new RegExp(`(?:^|[,;])\\s*${v}\\s*=`).test(pl.from)));
  });
  if (dupIdx < 0) {
    const assignIdx = lines.findIndex((l) => (l.match(/[A-Za-z]\s*=/g) ?? []).length >= 2);
    return { display: lines, plugAfter: Math.min(assignIdx >= 0 ? assignIdx : 0, lines.length - 2) };
  }
  const display = lines.filter((_, i) => i !== dupIdx);
  return { display, plugAfter: Math.min(dupIdx - 1, display.length - 2) };
}

function PlugArrows({ plugs, delay }: { plugs: PlugIn[]; delay: number }) {
  if (!plugs.length) return null;
  const colors = [BLUE, PURPLE, GREEN];
  // Long labels (u = x³, v = sin(x) -> u·v' + u'·v) stack one per
  // row with breathing room instead of squeezing side by side.
  const stacked = plugs.some((pl) => pl.from.length + pl.into.length > 20);
  return (
    <div aria-hidden="true"
      className={`my-2 flex max-w-full items-center justify-center px-3 py-1.5 ${stacked ? "flex-col gap-y-2.5" : "flex-wrap gap-x-8 gap-y-2.5"}`}>
      {plugs.map((pl, i) => (
        <span key={i} className="qd-board-pop inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 text-center"
          style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1rem, 4.6cqw, 1.5rem)", lineHeight: 1.25, color: colors[i % 3], ...vars(delay + i * 0.18) }}>
          <MathText text={pl.from} />
          <svg viewBox="0 0 44 22" className="w-10 shrink-0 sm:w-12" aria-hidden="true">
            <SketchPath d="M 3 5 Q 22 20, 38 12" delay={delay + i * 0.18} stroke={colors[i % 3]} width={3.4} len={60} dur={0.45} />
            <SketchPath d="M 30 6 L 39 12 L 30 17" delay={delay + i * 0.18 + 0.35} stroke={colors[i % 3]} width={3.4} len={30} dur={0.3} />
          </svg>
          <MathText text={pl.into} />
        </span>
      ))}
    </div>
  );
}

function Centerpiece({ lines, plugs: givenPlugs }: { lines: string[]; plugs?: PlugIn[] | null }) {
  // Pipe rows = a real table (x | 0 | 1 | 2 / y | 1 | 3 | 5).
  const isTable = lines.filter((l) => l.includes("|")).length >= 2;
  if (isTable) {
    const rows = lines.map((l) => l.split("|").map((c) => c.trim()));
    return (
      <div className="relative mx-auto w-full min-w-0 max-w-full overflow-x-auto px-1 pt-3" role="img"
        aria-label={`Table: ${lines.join("; ")}`}>
        <table className="mx-auto border-collapse" style={{ fontFamily: "Caveat, cursive", fontWeight: 700 }}>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} className="qd-board-item" style={vars(0.15 + ri * 0.45)}>
                {row.map((cell, ci) => (
                  <td key={ci} className="px-4 py-1 text-center leading-tight"
                    style={{
                      fontSize: "clamp(1.15rem, 6cqw, 2.2rem)",
                      color: ri === 0 || ci === 0 ? BLUE : INK,
                      border: `2.5px solid ${ri === 0 ? GREEN : "#b9c6bb"}`,
                      background: ri === 0 ? "rgba(46,125,79,.08)" : "transparent",
                    }}>
                    <MathText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  const plugs = derivePlugs(lines, givenPlugs);
  // Plug row shows the assignments, so a center line repeating those
  // same assignments is dropped (AP bug: u = x³, v = sin(x) twice).
  const { display, plugAfter } = dedupePlugLine(lines, plugs);
  return (
    <div className="relative mx-auto flex w-full min-w-0 max-w-full flex-col items-center px-1 pt-4 text-center"
      role="img" aria-label={`Worked lines: ${display.join("; ")}${plugs.length ? `. Plug in: ${plugs.map((pl) => `${pl.from} into ${pl.into}`).join(", ")}` : ""}`}>
      {plugAfter < 0 && plugs.length > 0 && <PlugArrows plugs={plugs} delay={0.3} />}
      {display.map((line, i) => {
        const last = i === display.length - 1 && display.length > 1;
        const delay = 0.15 + i * 0.55;
        // Auto-shrink per line by length + line count; wrap as backstop.
        // A long formula shrinks/wraps inside the board, never cut off.
        const len = line.length;
        // Size off BOARD width (cqw), not viewport: on desktop the board
        // is ~half the screen, so vw sizing overflowed the right edge.
        const base = display.length <= 3 ? 9.5 : display.length <= 4 ? 8.4 : 7.4;
        const cqw = Math.max(3.4, Math.min(base, base * (len <= 16 ? 1 : len <= 24 ? 0.8 : len <= 34 ? 0.62 : len <= 46 ? 0.5 : 0.4)));
        const size = `clamp(1.05rem, ${cqw.toFixed(2)}cqw, 3.1rem)`;
        return (
          <div key={i} className="flex w-full flex-col items-center py-0.5">
            {i > 0 && i - 1 !== plugAfter && (
              <svg aria-hidden="true" viewBox="0 0 24 26" className="-my-0.5 w-4">
                <SketchPath d="M 7 3 Q 16 12, 12 21" delay={delay - 0.18} stroke={AMBER} width={3.2} len={34} dur={0.4} />
                <SketchPath d="M 5 16 L 12 22 L 18 15" delay={delay + 0.14} stroke={AMBER} width={3.2} len={24} dur={0.3} />
              </svg>
            )}
            <div className="qd-board-item w-full min-w-0 max-w-full px-1 leading-[1.18]"
              style={{
                fontFamily: "Caveat, cursive", fontWeight: 700,
                fontSize: last ? `calc(${size} * 1.12)` : size,
                color: last ? GREEN : CENTER_COLORS[i % CENTER_COLORS.length],
                overflowWrap: "anywhere", wordBreak: "break-word",
                ...vars(delay),
              }}>
              <span className="inline-block max-w-full align-top" style={{ overflowWrap:"anywhere", transform: `rotate(${last ? -1.1 : i % 2 === 0 ? -0.4 : 0.35}deg)` }}>
                {last ? (
                  <span className="qd-board-pop inline-block max-w-full px-4 py-0.5"
                    style={{
                      border: `3.5px solid ${RED}`,
                      borderRadius: "48% 52% 55% 45% / 62% 48% 52% 38%",
                      ...vars(delay + 0.45),
                    }}>
                    <MathText text={line} />
                  </span>
                ) : <MathText text={line} />}
              </span>
            </div>
            {i === plugAfter && <PlugArrows plugs={plugs} delay={delay + 0.3} />}
          </div>
        );
      })}
      <svg viewBox="0 0 320 14" className="mt-2 w-[min(52%,320px)]" aria-hidden="true">
        <SketchPath d="M 6 8 Q 80 2, 160 8 Q 240 13, 314 5" delay={0.15 + display.length * 0.55}
          stroke={AMBER} width={3.6} len={330} dur={0.6} />
      </svg>
    </div>
  );
}

/* Real plotted graph: the curve is SAMPLED from board.graph params
   (mathematically accurate), drawn marker-style with axes, grid,
   ticks and labeled key-point dots. Graphing boards show this large
   in the center instead of generic step drawings. */
type BoardGraphView = NonNullable<Board["graph"]>;

function graphValue(g: BoardGraphView, x: number): number {
  const { a, b, c, d, h, k } = g;
  switch (g.type) {
    case "linear": return a * x + b;
    case "quadratic": return a * x * x + b * x + c;
    case "cubic": return a * x ** 3 + b * x * x + c * x + d;
    case "abs": return a * Math.abs(x - h) + k;
    case "sqrt": return x >= h ? a * Math.sqrt(x - h) + k : NaN;
    case "exp": return a * Math.pow(b || Math.E, x) + k;
    case "log": return x > h ? a * (Math.log(x - h) / Math.log(b > 0 && b !== 1 ? b : 10)) + k : NaN;
    case "sin": return a * Math.sin((b || 1) * (x - h)) + k;
    case "cos": return a * Math.cos((b || 1) * (x - h)) + k;
    case "tan": return a * Math.tan((b || 1) * (x - h)) + k;
    case "reciprocal": return x !== h ? a / (x - h) + k : NaN;
    default: return NaN;
  }
}

function niceStep(span: number): number {
  const raw = span / 8;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  return (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
}
const tickFmt = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return Object.is(r, -0) ? "0" : String(r);
};

function GraphPlot({ graph }: { graph: BoardGraphView }) {
  const clipId = useId().replace(/[^A-Za-z0-9]/g, "");
  // Square viewport (whole graph square fits inside board, V) with a
  // smart window: a far y-intercept (0,60) must not squash the parabola.
  // Core = vertex/roots/start points; outlier intercepts stay in header
  // text, off the plot. Equal x/y spans keep the square honest.
  const W = 640, H = 640;
  const L = 64, R = 44, T = 40, B = 56;
  const pw = W - L - R, ph = H - T - B;
  if (!(graph.xMax > graph.xMin) || !(graph.yMax > graph.yMin)) return null;
  const allPts = (graph.points ?? []).filter((q) => Number.isFinite(q?.x) && Number.isFinite(q?.y));
  const core = allPts.filter((q) => !/y-intercept/i.test(q.label || ""));
  const focus = core.length >= 2 ? core : allPts;
  let xMin = graph.xMin, xMax = graph.xMax, yMin = graph.yMin, yMax = graph.yMax;
  if (focus.length) {
    const fx = focus.map((q) => q.x), fy = focus.map((q) => q.y);
    const cx = (Math.min(...fx) + Math.max(...fx)) / 2;
    const cy = (Math.min(...fy) + Math.max(...fy)) / 2;
    let span = Math.max(Math.max(...fx) - Math.min(...fx), Math.max(...fy) - Math.min(...fy), 6) * 1.9;
    // Quadratic/abs: show arms rising either side of vertex.
    if (graph.type === "quadratic" || graph.type === "abs") span = Math.max(span, 10);
    const givenSpan = Math.max(graph.xMax - graph.xMin, graph.yMax - graph.yMin);
    if (givenSpan > span * 1.6 || graph.type === "quadratic" || graph.type === "abs") {
      xMin = cx - span / 2; xMax = cx + span / 2;
      // Vertex near lower third for upward parabola, upper for downward.
      const up = graph.a >= 0;
      yMin = cy - span * (up ? 0.32 : 0.68); yMax = cy + span * (up ? 0.68 : 0.32);
      if (focus.some((q) => q.y < yMin)) yMin = Math.min(...fy) - span * 0.15;
      if (focus.some((q) => q.y > yMax)) yMax = Math.max(...fy) + span * 0.15;
    }
  }
  const px = (x: number) => L + ((x - xMin) / (xMax - xMin)) * pw;
  const py = (y: number) => T + (1 - (y - yMin) / (yMax - yMin)) * ph;
  const xStep = niceStep(xMax - xMin), yStep = niceStep(yMax - yMin);
  const ticks = (min: number, max: number, step: number) => {
    const out: number[] = [];
    for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-6; v += step) out.push(Math.round(v * 1e6) / 1e6);
    return out;
  };
  const xTicks = ticks(xMin, xMax, xStep), yTicks = ticks(yMin, yMax, yStep);
  // Sample the function; break the path at discontinuities / far
  // out-of-window values (tan, reciprocal, log asymptotes).
  const segments: string[] = [];
  let seg: string[] = [], segLen = 0, lastPt: [number, number] | null = null;
  const yLo = yMin - (yMax - yMin) * 0.35, yHi = yMax + (yMax - yMin) * 0.35;
  const flush = () => { if (seg.length > 1) segments.push(seg.join(" ")); seg = []; lastPt = null; };
  if (graph.type !== "points") {
    const N = 360;
    for (let i = 0; i <= N; i++) {
      const x = xMin + ((xMax - xMin) * i) / N;
      const y = graphValue(graph, x);
      if (!Number.isFinite(y) || y < yLo || y > yHi) { flush(); continue; }
      const X = px(x), Y = py(y);
      if (lastPt && Math.abs(Y - lastPt[1]) > ph * 0.9) flush();
      if (lastPt) segLen += Math.hypot(X - lastPt[0], Y - lastPt[1]);
      seg.push(`${seg.length ? "L" : "M"} ${X.toFixed(1)} ${Y.toFixed(1)}`);
      lastPt = [X, Y];
    }
    flush();
  }
  const points = (graph.points ?? []).filter((p) =>
    Number.isFinite(p?.x) && Number.isFinite(p?.y) &&
    p.x >= xMin && p.x <= xMax && p.y >= yMin && p.y <= yMax).slice(0, 6);
  const labelFor = (p: { x: number; y: number; label: string }) =>
    p.label || `(${tickFmt(p.x)}, ${tickFmt(p.y)})`;
  const asymptoteX = ["reciprocal", "log"].includes(graph.type) && graph.h > xMin && graph.h < xMax ? graph.h : null;
  const asymptoteY = ["reciprocal", "exp"].includes(graph.type) && graph.k > yMin && graph.k < yMax ? graph.k : null;
  const summary = `Plotted graph of ${graph.type} function, x from ${tickFmt(xMin)} to ${tickFmt(xMax)}, y from ${tickFmt(yMin)} to ${tickFmt(yMax)}${points.length ? `. Labeled points: ${points.map(labelFor).join("; ")}` : ""}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto aspect-square w-full max-w-[min(92%,560px)]" role="img" aria-label={summary}>
      <defs>
        <clipPath id={clipId}><rect x={L} y={T} width={pw} height={ph} /></clipPath>
      </defs>
      {/* grid */}
      {xTicks.map((x) => (
        <line key={`gx${x}`} x1={px(x)} y1={T} x2={px(x)} y2={T + ph}
          stroke="#c9d4c9" strokeWidth="1.4" strokeDasharray="5 7" opacity="0.8" />
      ))}
      {yTicks.map((y) => (
        <line key={`gy${y}`} x1={L} y1={py(y)} x2={L + pw} y2={py(y)}
          stroke="#c9d4c9" strokeWidth="1.4" strokeDasharray="5 7" opacity="0.8" />
      ))}
      {/* asymptotes */}
      {asymptoteX != null && (
        <line x1={px(asymptoteX)} y1={T} x2={px(asymptoteX)} y2={T + ph}
          stroke={RED} strokeWidth="2.4" strokeDasharray="9 8" opacity="0.65" className="qd-board-pop" style={vars(0.25)} />
      )}
      {asymptoteY != null && (
        <line x1={L} y1={py(asymptoteY)} x2={L + pw} y2={py(asymptoteY)}
          stroke={RED} strokeWidth="2.4" strokeDasharray="9 8" opacity="0.65" className="qd-board-pop" style={vars(0.25)} />
      )}
      {/* axes (through 0 when in window, else plot edge) */}
      {(() => {
        const axisY = yMin <= 0 && yMax >= 0 ? py(0) : T + ph;
        const axisX = xMin <= 0 && xMax >= 0 ? px(0) : L;
        return (
          <g>
            <SketchPath d={`M ${L - 8} ${axisY} L ${L + pw + 14} ${axisY}`} delay={0.1} stroke={INK} width={3.6} len={pw + 30} dur={0.55} />
            <SketchPath d={`M ${L + pw + 2} ${axisY - 8} L ${L + pw + 16} ${axisY} L ${L + pw + 2} ${axisY + 8}`} delay={0.6} stroke={INK} width={3.6} len={40} dur={0.3} />
            <SketchPath d={`M ${axisX} ${T + ph + 8} L ${axisX} ${T - 14}`} delay={0.18} stroke={INK} width={3.6} len={ph + 30} dur={0.55} />
            <SketchPath d={`M ${axisX - 8} ${T - 2} L ${axisX} ${T - 16} L ${axisX + 8} ${T - 2}`} delay={0.68} stroke={INK} width={3.6} len={40} dur={0.3} />
            <text x={L + pw + 18} y={axisY + 8} fontSize="30" fontWeight="700" fill={INK}
              style={{ fontFamily: "Caveat, cursive" }} className="qd-board-pop">x</text>
            <text x={axisX + 12} y={T - 12} fontSize="30" fontWeight="700" fill={INK}
              style={{ fontFamily: "Caveat, cursive" }} className="qd-board-pop">y</text>
          </g>
        );
      })()}
      {/* tick marks + numbers */}
      {xTicks.map((x) => (
        <g key={`tx${x}`} className="qd-board-pop" style={vars(0.45)}>
          <line x1={px(x)} y1={(yMin <= 0 && yMax >= 0 ? py(0) : T + ph) - 6}
            x2={px(x)} y2={(yMin <= 0 && yMax >= 0 ? py(0) : T + ph) + 6} stroke={INK} strokeWidth="2.6" />
          <text x={px(x)} y={T + ph + 34} textAnchor="middle" fontSize="23" fontWeight="700" fill={INK} opacity="0.78"
            style={{ fontFamily: "Caveat, cursive" }}>{tickFmt(x)}</text>
        </g>
      ))}
      {yTicks.map((y) => (
        <g key={`ty${y}`} className="qd-board-pop" style={vars(0.5)}>
          <line x1={(xMin <= 0 && xMax >= 0 ? px(0) : L) - 6} y1={py(y)}
            x2={(xMin <= 0 && xMax >= 0 ? px(0) : L) + 6} y2={py(y)} stroke={INK} strokeWidth="2.6" />
          <text x={L - 14} y={py(y) + 8} textAnchor="end" fontSize="23" fontWeight="700" fill={INK} opacity="0.78"
            style={{ fontFamily: "Caveat, cursive" }}>{tickFmt(y)}</text>
        </g>
      ))}
      {/* the curve, marker over a faint offset pass for hand-drawn feel */}
      <g clipPath={`url(#${clipId})`}>
        {segments.map((d, i) => (
          <path key={`shadow${i}`} d={d} fill="none" stroke={BLUE} strokeWidth="7" strokeLinecap="round"
            strokeLinejoin="round" opacity="0.14" transform="translate(2.5 3)" />
        ))}
        {segments.map((d, i) => (
          <SketchPath key={`curve${i}`} d={d} delay={0.55 + i * 0.25} stroke={BLUE} width={5}
            len={Math.max(300, Math.ceil(segLen))} dur={1.25} />
        ))}
      </g>
      {/* labeled key points */}
      {(() => { const placed: {x:number;y:number;w:number}[] = []; return points.map((p, i) => {
        const X = px(p.x), Y = py(p.y);
        const label = labelFor(p).replace(/y,ertex|y_vertex|yvertex/gi, "vertex");
        const isVertex = /vertex|start|max|min/i.test(label);
        const anchor = X > L + pw * 0.72 ? "end" : X < L + pw * 0.28 ? "start" : "middle";
        const wEst = label.length * 13;
        let lx = anchor === "end" ? X - 14 : anchor === "start" ? X + 14 : X;
        lx = Math.max(L + (anchor === "middle" ? wEst/2 : 4), Math.min(L + pw - (anchor === "middle" ? wEst/2 : 4), lx));
        let ly = isVertex ? Y + 40 : Y - 20;
        // stagger down/up until no overlap with earlier labels
        for (let tries = 0; tries < 6; tries++) {
          const hit = placed.some((q) => Math.abs(q.y - ly) < 30 && Math.abs(q.x - lx) < (q.w + wEst) / 2 + 8);
          if (!hit) break;
          ly += ly < Y ? -32 : 32;
        }
        ly = Math.max(T + 26, Math.min(T + ph - 6, ly));
        placed.push({ x: lx, y: ly, w: wEst });
        return (
          <g key={`${p.x},${p.y},${i}`} className="qd-board-pop" style={vars(1.15 + i * 0.28)}>
            <circle cx={X} cy={Y} r="11" fill="#ffffff" opacity="0.9" />
            <circle cx={X} cy={Y} r="7.5" fill={isVertex ? GREEN : RED} stroke="#ffffff" strokeWidth="2.4" />
            <text x={lx} y={Math.max(T + 24, Math.min(T + ph - 8, ly))} textAnchor={anchor}
              fontSize="28" fontWeight="700" fill={isVertex ? GREEN : RED}
              style={{ fontFamily: "Caveat, cursive", paintOrder: "stroke", stroke: "#fdfdf7", strokeWidth: 5 }}>
              {label}
            </text>
          </g>
        );
      }); })()}
    </svg>
  );
}

/* Compact worked lines above a graph: equation big, key points
   smaller — support only, the plotted graph is the main event. */
function GraphHeader({ lines }: { lines: string[] }) {
  if (!lines.length) return null;
  return (
    <div className="relative mx-auto flex w-full max-w-[760px] flex-col items-center px-2 pt-2 text-center"
      role="img" aria-label={`Graph key lines: ${lines.join("; ")}`}>
      {lines.slice(0, 4).map((rawLine, i) => { const line = rawLine.replace(/y,ertex|y_vertex|yvertex/gi, "vertex"); return (
        <div key={i} className="qd-board-item max-w-full leading-[1.2]"
          style={{
            fontFamily: "Caveat, cursive", fontWeight: 700,
            fontSize: i === 0 ? "clamp(1.9rem, 8.50cqw, 2.9rem)" : "clamp(1.25rem, 5.78cqw, 1.8rem)",
            color: i === 0 ? INK : CENTER_COLORS[i % CENTER_COLORS.length],
            overflowWrap: "break-word", ...vars(0.12 + i * 0.3),
          }}>
          <MathText text={line} />
        </div>
      ); })}
    </div>
  );
}

/* Portrait mode: HOW IT LOOKS, not a process. Identifying facts
   centered on top (name big, then dates/role, known-for), ONE large
   central appearance drawing, optional signature object/place drawn
   smaller at the sides, feature captions under each. No arrows, no
   step numbers — this is a likeness sketch, not a sequence. */
const PORTRAIT_KINDS: IlloKind[] = ["athlete", "scientist", "leader", "artist", "soldier", "landmark", "dog", "cat", "bird", "horse", "panda"];

function PortraitFacts({ lines }: { lines: string[] }) {
  return (
    <div className="relative mx-auto flex w-full max-w-[680px] flex-col items-center px-3 pt-3 text-center"
      role="img" aria-label={`Identifying facts: ${lines.join("; ")}`}>
      {lines.map((line, i) => (
        <div key={i} className="qd-board-item max-w-full break-words leading-[1.25]"
          style={{
            fontFamily: "Caveat, cursive", fontWeight: 700,
            fontSize: i === 0 ? "clamp(2.4rem, 10.88cqw, 3.8rem)" : "clamp(1.55rem, 7.14cqw, 2.3rem)",
            color: i === 0 ? INK : CENTER_COLORS[i % CENTER_COLORS.length],
            ...vars(0.15 + i * 0.4),
          }}>
          <span className="inline-block" style={{ transform: `rotate(${i % 2 === 0 ? -0.5 : 0.4}deg)` }}><MathText text={line} /></span>
        </div>
      ))}
      <svg viewBox="0 0 320 14" className="mt-1 w-[min(52%,320px)]" aria-hidden="true">
        <SketchPath d="M 6 8 Q 80 2, 160 8 Q 240 13, 314 5" delay={0.15 + lines.length * 0.4}
          stroke={GREEN} width={3.6} len={330} dur={0.6} />
      </svg>
    </div>
  );
}

function PortraitRow({ board, baseDelay }: { board: Board; baseDelay: number }) {
  const steps = pickSteps(board).slice(0, 3);
  const [main, ...side] = steps;
  if (!main) return null;
  const W = 800, H = 500;
  const mainHalf = ILLO_HALF_WIDTH[main.kind] ?? 88;
  const mainS = Math.min(2.05, 300 / mainHalf);
  const placed = [
    { ...main, x: W / 2, y: 218, s: mainS, extent: 96 * mainS, main: true },
    ...side.map((step, i) => {
      const half = ILLO_HALF_WIDTH[step.kind] ?? 88;
      const s = Math.min(0.95, 128 / half);
      return { ...step, x: i === 0 ? 138 : W - 138, y: 248, s, extent: 96 * s, main: false };
    }),
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[820px]" role="img"
      aria-label={`Drawn likeness for ${board.title || "this subject"}: ${steps.map((s) => s.caption || s.kind).join("; ")}`}>
      {placed.map(({ kind, caption, x, y, s, extent, main: isMain }, i) => {
        const color = CAPTION_COLORS[i % CAPTION_COLORS.length]!;
        const fontSize = isMain ? 34 : 27;
        const lines = captionLines(caption, isMain ? 30 : 20);
        return (
          <g key={`${kind}-${i}`}>
            <Illustration kind={kind} x={x} y={y} s={s} delay={baseDelay + i * 0.7} />
            {lines.length > 0 && (
              <text x={x} y={y + extent + 42} textAnchor="middle" fontSize={fontSize} fontWeight="700"
                fill={color} className="qd-board-pop"
                style={{ fontFamily: "Caveat, cursive", ...vars(baseDelay + i * 0.7 + 0.65) }}>
                {lines.map((line, li) => (
                  <tspan key={li} x={x} dy={li === 0 ? 0 : fontSize * 0.92}>{line}</tspan>
                ))}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}


/* Real free photos (Wikipedia/Wikimedia Commons) for portrait
   boards: a collage of 2-4 taped photos showing what the
   description talks about — main subject larger, the trophy /
   place / object / context it mentions smaller around it. Each
   keeps the loved design: white marker frame, slight tilt, tape
   corners, Caveat caption, tiny credit. A photo that fails to load
   drops out; if none load, the drawing fallback takes over. Older
   boards with only board.photo still show their single photo. */
function PortraitPhoto({ board, baseDelay }: { board: Board; baseDelay: number }) {
  const [failed, setFailed] = useState<string[]>([]);
  const steps = pickSteps(board).slice(0, 3);
  const stored = (board.photos ?? []).filter((ph) => ph?.url);
  const all = stored.length ? stored : board.photo?.url ? [board.photo] : [];
  const photos = all.filter((ph) => !failed.includes(ph.url)).slice(0, 4);
  if (!photos.length) return <PortraitRow board={board} baseDelay={baseDelay} />;
  const tilts = [-1.1, 1.4, -1.8, 1];
  const captionColors = [GREEN, AMBER, BLUE, "#7a4fa3"];
  return (
    <div className="relative mx-auto flex w-full max-w-[700px] flex-wrap items-end justify-center gap-x-3 gap-y-2 px-5 pb-4 pt-6"
      role="img"
      aria-label={`Real photos for ${board.title || "this subject"} from Wikimedia Commons: ${photos.map((ph, i) => ph.caption || steps[i]?.caption || board.title || "photo").join("; ")}`}>
      {photos.map((photo, i) => {
        const main = i === 0;
        const caption = photo.caption || steps[i]?.caption || (main ? steps[0]?.caption : "");
        return (
          <figure key={photo.url}
            className="qd-board-pop relative flex flex-col items-center"
            style={{
              ...vars(baseDelay + i * 0.28),
              flex: main ? "1 1 190px" : "1 1 135px",
              maxWidth: main ? 220 : 180,
              minWidth: main ? 162 : 122,
            }}>
            <div className="relative w-full" style={{ transform: `rotate(${tilts[i % tilts.length]}deg)` }}>
              {/* marker frame */}
              <div className="rounded-[14px] p-[7px]"
                style={{
                  background: "#ffffff",
                  border: `3.5px solid ${INK}`,
                  borderRadius: "16px 20px 15px 22px / 20px 15px 22px 16px",
                  boxShadow: "0 3px 6px rgba(30,42,58,.28), 0 18px 36px rgba(30,42,58,.30), inset 0 1px 0 rgba(255,255,255,.9)",
                }}>
                <img src={photo.url} alt={caption || board.title || "Photo"} loading="lazy"
                  onError={() => setFailed((f) => [...f, photo.url])}
                  className="block aspect-[4/3] w-full rounded-[9px] object-contain"
                  style={{ background: "#f4f1e8" }} />
              </div>
              {/* tape corners */}
              <div aria-hidden="true" className="absolute -left-3 -top-2.5 h-5 w-16 rounded-[3px]"
                style={{ background: "rgba(255,233,138,.75)", transform: "rotate(-38deg)", boxShadow: "0 2px 4px rgba(30,42,58,.18)" }} />
              <div aria-hidden="true" className="absolute -right-3 -top-2.5 h-5 w-16 rounded-[3px]"
                style={{ background: "rgba(255,233,138,.75)", transform: "rotate(38deg)", boxShadow: "0 2px 4px rgba(30,42,58,.18)" }} />
            </div>
            {caption && (
              <figcaption className="mt-2 text-center leading-tight"
                style={{
                  fontFamily: "Caveat, cursive", fontWeight: 700,
                  fontSize: main ? "clamp(1.3rem,5.78cqw,1.75rem)" : "clamp(1.08rem,4.76cqw,1.35rem)",
                  color: captionColors[i % captionColors.length],
                  transform: `rotate(${i % 2 === 0 ? -0.6 : 0.5}deg)`,
                }}>
                {caption}
              </figcaption>
            )}
            <div className="mt-0.5 max-w-full break-words text-center text-[11px] leading-snug" style={{ color: "#6b7a6d" }}
              title={`${photo.credit} · ${photo.license}`}>
              Photo: {photo.credit} · {photo.license} ·{" "}
              <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{photo.provider || "Wikimedia Commons"}</a>
            </div>
          </figure>
        );
      })}
    </div>
  );
}

/* English writing markup: the student's own sentences on the board,
   wrong phrases swiped with marker highlight, an arrow down to a
   better version of the same sentence, and why it works. Category
   chip per markup (grammar / word choice / flow / thesis / ...).
   A thesis-evidence-analysis outline sits on top when the essay's
   structure is weak. Long markup scrolls inside the board. */
type EssayMarkupView = NonNullable<Board["essayMarkup"]>[number];

const ESSAY_CATEGORY_META: Record<string, { label: string; ink: string; chip: string; mark: string }> = {
  grammar: { label: "Grammar", ink: RED, chip: "rgba(192,57,43,.12)", mark: "linear-gradient(100deg, rgba(255,120,110,.0), rgba(255,120,110,.45) 8%, rgba(255,120,110,.45) 92%, rgba(255,120,110,.0))" },
  punctuation: { label: "Punctuation", ink: RED, chip: "rgba(192,57,43,.12)", mark: "linear-gradient(100deg, rgba(255,120,110,.0), rgba(255,120,110,.45) 8%, rgba(255,120,110,.45) 92%, rgba(255,120,110,.0))" },
  "word choice": { label: "Word choice", ink: AMBER, chip: "rgba(196,123,18,.14)", mark: "linear-gradient(100deg, rgba(255,217,77,.0), rgba(255,217,77,.65) 8%, rgba(255,217,77,.65) 92%, rgba(255,217,77,.0))" },
  flow: { label: "Flow", ink: BLUE, chip: "rgba(43,94,167,.12)", mark: "linear-gradient(100deg, rgba(126,195,238,.0), rgba(126,195,238,.5) 8%, rgba(126,195,238,.5) 92%, rgba(126,195,238,.0))" },
  clarity: { label: "Clarity", ink: AMBER, chip: "rgba(196,123,18,.14)", mark: "linear-gradient(100deg, rgba(255,217,77,.0), rgba(255,217,77,.65) 8%, rgba(255,217,77,.65) 92%, rgba(255,217,77,.0))" },
  thesis: { label: "Thesis", ink: PURPLE, chip: "rgba(122,79,163,.13)", mark: "linear-gradient(100deg, rgba(201,168,232,.0), rgba(201,168,232,.55) 8%, rgba(201,168,232,.55) 92%, rgba(201,168,232,.0))" },
  evidence: { label: "Evidence", ink: BLUE, chip: "rgba(43,94,167,.12)", mark: "linear-gradient(100deg, rgba(126,195,238,.0), rgba(126,195,238,.5) 8%, rgba(126,195,238,.5) 92%, rgba(126,195,238,.0))" },
  analysis: { label: "Analysis", ink: GREEN, chip: "rgba(46,125,79,.13)", mark: "linear-gradient(100deg, rgba(127,201,138,.0), rgba(127,201,138,.55) 8%, rgba(127,201,138,.55) 92%, rgba(127,201,138,.0))" },
};

function cleanEssayMarkup(board: Board): EssayMarkupView[] {
  return (board.essayMarkup ?? [])
    .filter((m) => m && String(m.original ?? "").trim() && String(m.suggestion ?? "").trim())
    .map((m) => ({
      original: String(m.original).replace(/\s+/g, " ").trim().slice(0, 360),
      highlight: (Array.isArray(m.highlight) ? m.highlight : [])
        .map((h) => String(h ?? "").replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .slice(0, 4),
      suggestion: String(m.suggestion).replace(/\s+/g, " ").trim().slice(0, 360),
      why: String(m.why ?? "").replace(/\s+/g, " ").trim().slice(0, 180),
      category: (ESSAY_CATEGORY_META[String(m.category)] ? m.category : "grammar") as EssayMarkupView["category"],
    }))
    .slice(0, 6);
}

/* Split the original sentence around the highlighted phrases
   (exact substrings, case-insensitive, first match each). */
function HighlightedOriginal({ markup }: { markup: EssayMarkupView }) {
  const meta = ESSAY_CATEGORY_META[markup.category] ?? ESSAY_CATEGORY_META.grammar!;
  const lower = markup.original.toLowerCase();
  const intervals: { start: number; end: number }[] = [];
  for (const phrase of markup.highlight) {
    const start = lower.indexOf(phrase.toLowerCase());
    if (start < 0) continue;
    const end = start + phrase.length;
    if (intervals.some((iv) => start < iv.end && end > iv.start)) continue;
    intervals.push({ start, end });
  }
  intervals.sort((a, b) => a.start - b.start);
  const parts: { text: string; hot: boolean }[] = [];
  let cursor = 0;
  for (const iv of intervals) {
    if (iv.start > cursor) parts.push({ text: markup.original.slice(cursor, iv.start), hot: false });
    parts.push({ text: markup.original.slice(iv.start, iv.end), hot: true });
    cursor = iv.end;
  }
  if (cursor < markup.original.length) parts.push({ text: markup.original.slice(cursor), hot: false });
  if (!parts.length) parts.push({ text: markup.original, hot: false });
  return (
    <p className="leading-[1.45]" style={{ fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(1.02rem, 4.59cqw, 1.22rem)", color: INK }}>
      {parts.map((part, i) => part.hot ? (
        <mark key={i} className="rounded-[4px] px-[3px] py-[1px]"
          style={{
            background: meta.mark, color: "inherit",
            textDecoration: `underline wavy ${meta.ink} 1.6px`,
            textUnderlineOffset: "4px",
            boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone",
          }}>
          {part.text}
        </mark>
      ) : <span key={i}>{part.text}</span>)}
    </p>
  );
}

function EssayMarkupBoard({ board, embedded = false }: { board: Board; embedded?: boolean }) {
  const markups = cleanEssayMarkup(board);
  const outline = (board.essayOutline?.length ? board.essayOutline : centerLines(board))
    .map((line) => String(line ?? "").replace(/\s+/g, " ").trim().slice(0, 140))
    .filter(Boolean)
    .slice(0, 5);
  const inner = (
      <div className="mx-auto w-full max-w-[780px] pb-4 pt-2">
        <div className="qd-board-item flex flex-wrap items-end justify-between gap-x-4 gap-y-1" style={vars(0.1)}>
          <h3 className="leading-none" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.9rem, 8.50cqw, 2.6rem)", color: INK, transform: "rotate(-0.7deg)" }}>
            {embedded ? "Your sentences" : "Essay markup"}
          </h3>
          <span className="pb-1 leading-tight" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.05rem, 4.76cqw, 1.3rem)", color: RED }}>
            highlighted = fix this part
          </span>
        </div>
        {outline.length > 0 && (
          <section aria-label="Stronger structure outline"
            className="qd-board-item mt-3 rounded-[14px] px-4 py-3 sm:px-5"
            style={{ border: `2.5px dashed rgba(46,125,79,.55)`, background: "rgba(46,125,79,.06)", ...vars(0.3) }}>
            <h4 className="leading-none" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.4rem, 6.46cqw, 1.8rem)", color: GREEN }}>
              Stronger structure
            </h4>
            <ol className="mt-2 space-y-1.5">
              {outline.map((line, i) => (
                <li key={i} className="flex items-baseline gap-2.5 leading-snug"
                  style={{ fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(0.98rem, 4.42cqw, 1.13rem)", color: INK }}>
                  <span aria-hidden="true" className="shrink-0 leading-none"
                    style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "1.35rem", color: [PURPLE, BLUE, GREEN, AMBER, RED][i % 5] }}>
                    {i + 1}.
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        <div>
          {markups.map((markup, i) => {
            const meta = ESSAY_CATEGORY_META[markup.category] ?? ESSAY_CATEGORY_META.grammar!;
            const delay = 0.45 + i * 0.4;
            return (
              <article key={i}
                aria-label={`${meta.label}: you wrote "${markup.original}" Better: "${markup.suggestion}"${markup.why ? ` Why: ${markup.why}` : ""}`}
                className="qd-board-item py-4"
                style={{ borderBottom: i < markups.length - 1 ? "2px dashed rgba(30,42,58,.16)" : "none", ...vars(delay) }}>
                <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="leading-none" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.25rem, 5.78cqw, 1.55rem)", color: RED, transform: "rotate(-0.6deg)" }}>
                    You wrote
                  </span>
                  <span className="rounded-full px-2.5 py-[3px] text-[11px] font-bold uppercase tracking-[0.08em]"
                    style={{ background: meta.chip, color: meta.ink, border: `1.5px solid ${meta.ink}55` }}>
                    {meta.label}
                  </span>
                </div>
                <HighlightedOriginal markup={markup} />
                <div className="mt-2 flex items-start gap-2.5 pl-1 sm:pl-4">
                  <svg aria-hidden="true" viewBox="0 0 44 34" className="mt-1 w-9 shrink-0 sm:w-11">
                    <SketchPath d="M 6 3 Q 8 24, 30 26" delay={delay + 0.25} stroke={GREEN} width={3.6} len={60} dur={0.45} />
                    <SketchPath d="M 21 18 L 31 26 L 20 31" delay={delay + 0.6} stroke={GREEN} width={3.6} len={34} dur={0.3} />
                  </svg>
                  <div className="min-w-0">
                    <span className="mr-2 leading-none" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.3rem, 6.12cqw, 1.65rem)", color: GREEN }}>
                      Better:
                    </span>
                    <span className="leading-[1.45]"
                      style={{ fontFamily: "Newsreader, Georgia, serif", fontWeight: 600, fontSize: "clamp(1.02rem, 4.59cqw, 1.22rem)", color: "#1d5736" }}>
                      {markup.suggestion}
                    </span>
                    {markup.why && (
                      <p className="mt-1 leading-tight" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.12rem, 5.10cqw, 1.38rem)", color: BLUE }}>
                        Why: {markup.why}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
  );
  if (embedded) return inner;
  return (
    <div
      tabIndex={0}
      aria-label={`Essay markup: ${markups.length} highlighted sentence${markups.length === 1 ? "" : "s"} with better versions${outline.length ? ", plus a stronger structure outline" : ""}. Scroll for more.`}
      className="relative z-[1] w-full overflow-x-hidden overflow-y-auto overscroll-contain px-1 pr-2 text-left outline-none sm:px-3 sm:pr-4"
      style={{ minHeight: "clamp(300px, 52svh, 540px)", maxHeight: "min(72svh, 760px)", scrollbarWidth: "thin" }}
    >
      {inner}
    </div>
  );
}

/* Comprehensive English board: essay structure with labeled model
   examples, book/poem characters-themes-symbols-plot arc-quote
   analysis (+ taped author photo), grammar rule with wrong-vs-
   correct, vocab, reading, rhetorical devices, AP Lang/Lit.
   Sections + labeled examples + plot-arc hill, scrollable inside
   the board; essay markup renders below when present. Never
   generic book step drawings. */
type EnglishView = NonNullable<Board["english"]>;
const ENGLISH_KIND_LABEL: Record<string, string> = {
  essay: "Essay", book: "Book", poem: "Poem", grammar: "Grammar",
  vocab: "Vocab", reading: "Reading", device: "Literary device",
  "ap-lang": "AP Lang", "ap-lit": "AP Lit",
  science: "Science", history: "History", language: "Language",
  geography: "Geography", cs: "Computer Science", art: "Art",
  music: "Music", health: "Health / PE", business: "Business / Econ",
  ap: "AP",
};
function cleanEnglish(board: Board): EnglishView | null {
  const lesson: any = board.lesson;
  if (lesson && ENGLISH_KIND_LABEL[String(lesson.kind)]) {
    const cleanL = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
    const sections = (Array.isArray(lesson.sections) ? lesson.sections : [])
      .map((sec: any) => ({ label: cleanL(sec?.label, 48),
        items: (Array.isArray(sec?.items) ? sec.items : []).map((it: unknown) => cleanL(it, 220)).filter(Boolean).slice(0, 6) }))
      .filter((sec: any) => sec.label && sec.items.length).slice(0, 6);
    const examples = (Array.isArray(lesson.examples) ? lesson.examples : [])
      .map((ex: any) => ({ label: cleanL(ex?.label, 48) || "Example", text: cleanL(ex?.text, 520), note: cleanL(ex?.note, 300) }))
      .filter((ex: any) => ex.text).slice(0, 4);
    if (sections.length || examples.length || lesson.table || lesson.code || (lesson.timeline?.length >= 2)) {
      return { kind: lesson.kind, title: cleanL(lesson.title, 90) || board.title || "Lesson",
        subtitle: cleanL(lesson.subtitle, 180), sections, examples, arc: [] } as unknown as EnglishView;
    }
  }
  const raw: any = board.english;
  const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  if (raw && ENGLISH_KIND_LABEL[String(raw.kind)]) {
    const sections = (Array.isArray(raw.sections) ? raw.sections : [])
      .map((sec: any) => ({
        label: clean(sec?.label, 48),
        items: (Array.isArray(sec?.items) ? sec.items : []).map((it: unknown) => clean(it, 220)).filter(Boolean).slice(0, 6),
      }))
      .filter((sec: any) => sec.label && sec.items.length).slice(0, 6);
    const examples = (Array.isArray(raw.examples) ? raw.examples : [])
      .map((ex: any) => ({ label: clean(ex?.label, 48) || "Example", text: clean(ex?.text, 520), note: clean(ex?.note, 300) }))
      .filter((ex: any) => ex.text).slice(0, 4);
    const arc = (Array.isArray(raw.arc) ? raw.arc : []).map((a: unknown) => clean(a, 140)).filter(Boolean).slice(0, 6);
    if (sections.length || examples.length || arc.length >= 3) {
      return {
        kind: raw.kind, title: clean(raw.title, 90) || board.title || "English",
        subtitle: clean(raw.subtitle, 160), sections, examples,
        arc: arc.length >= 3 ? arc : [],
      };
    }
  }
  // Older stored board QA: English center over repeated book steps
  // (4 identical books) renders as a structure board, not drawings.
  const lines = centerLines(board);
  const diagrams = (board.steps ?? []).map((st: any) => st?.diagram);
  const repeatedBook = diagrams.length >= 2 && diagrams.every((d: string) => d === "book");
  const englishCenter = lines.some((line) =>
    /\b(thesis|evidence|analysis|conclusion|counterargument|rebuttal|body \d|theme|symbol|character|metaphor|simile|grammar|vocab|main idea|rhetorical)\b/i.test(line));
  if (lines.length && (repeatedBook || (englishCenter && diagrams.includes("book")))) {
    return {
      kind: "essay", title: board.title || "Essay structure", subtitle: "",
      sections: [{ label: "Structure", items: lines.slice(0, 6) }],
      examples: [], arc: [],
    };
  }
  return null;
}

function PlotArc({ arc }: { arc: string[] }) {
  const n = arc.length;
  const W = 720, H = 150;
  const pts = arc.map((_, i) => {
    const x = 50 + (i * (W - 100)) / Math.max(1, n - 1);
    // Hill: rise to climax (~65% across), then fall.
    const t = n === 1 ? 0 : i / (n - 1);
    const y = H - 22 - Math.sin(Math.min(1, t * 1.18) * Math.PI * 0.82) * (H - 58);
    return { x, y };
  });
  const path = pts.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" ");
  return (
    <section aria-label={`Plot arc: ${arc.join("; ")}`} className="qd-board-item mt-4" style={vars(0.35)}>
      <h4 className="leading-none" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.4rem, 6.46cqw, 1.8rem)", color: PURPLE }}>
        Plot arc
      </h4>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[720px]" aria-hidden="true">
        <SketchPath d={`M 24 ${H - 18} L ${W - 24} ${H - 18}`} delay={0.45} stroke={INK} width={2.6} len={700} dur={0.6} opacity={0.45} />
        <SketchPath d={path} delay={0.6} stroke={PURPLE} width={4} len={900} dur={1.1} />
        {pts.map((pt, i) => (
          <circle key={i} cx={pt.x} cy={pt.y} r={i === Math.round((n - 1) * 0.62) ? 9 : 7}
            fill={i === Math.round((n - 1) * 0.62) ? RED : "#fff"} stroke={PURPLE} strokeWidth={3}
            className="qd-board-pop" style={vars(0.8 + i * 0.22)} />
        ))}
      </svg>
      <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {arc.map((stage, i) => {
          const [head, ...rest] = stage.split(/:\s*/);
          return (
            <li key={i} className="min-w-0 text-center leading-snug">
              <span className="block" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.02rem, 4.59cqw, 1.3rem)", color: [BLUE, GREEN, RED, AMBER, PURPLE, INK][i % 6] }}>
                {rest.length ? head : `Stage ${i + 1}`}
              </span>
              <span className="block" style={{ fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(0.8rem, 3.57cqw, 0.94rem)", color: INK }}>
                {rest.length ? rest.join(": ") : stage}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function cleanLessonExtras(board: Board) {
  const lesson: any = board.lesson;
  if (!lesson) return { subject: "", timeline: [] as string[], table: null as any, code: null as any };
  const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  const timeline = (Array.isArray(lesson.timeline) ? lesson.timeline : [])
    .map((t: unknown) => clean(t, 160)).filter(Boolean).slice(0, 7);
  let table = null;
  if (lesson.table?.headers?.length && lesson.table?.rows?.length) {
    table = { title: clean(lesson.table.title, 70),
      headers: lesson.table.headers.map((h: unknown) => clean(h, 40)).filter(Boolean).slice(0, 5),
      rows: lesson.table.rows.map((row: unknown[]) => (Array.isArray(row) ? row : [])
        .map((c) => clean(c, 60)).slice(0, 5)).filter((row: string[]) => row.some(Boolean)).slice(0, 9) };
    if (!table.headers.length || !table.rows.length) table = null;
  }
  const code = lesson.code?.text
    ? { language: clean(lesson.code.language, 30) || "code",
        text: String(lesson.code.text).replace(/\r/g, "").slice(0, 1600),
        note: clean(lesson.code.note, 300) }
    : null;
  return { subject: clean(lesson.subject, 48), timeline: timeline.length >= 2 ? timeline : [], table, code };
}

function LessonTimeline({ timeline }: { timeline: string[] }) {
  return (
    <section aria-label={`Timeline: ${timeline.join("; ")}`} className="qd-board-item mt-4" style={vars(0.35)}>
      <h4 className="leading-none" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.4rem, 6.46cqw, 1.8rem)", color: BLUE }}>
        Timeline
      </h4>
      <ol className="relative ml-3 mt-3 space-y-3 pl-6" style={{ borderLeft: `3px solid ${BLUE}55` }}>
        {timeline.map((entry, i) => {
          const [head, ...rest] = entry.split(/:\s*| — | - /);
          return (
            <li key={i} className="relative leading-snug">
              <span aria-hidden="true" className="absolute -left-[31px] top-[5px] h-3.5 w-3.5 rounded-full"
                style={{ background: "#fff", border: `3px solid ${[BLUE, GREEN, AMBER, PURPLE, RED][i % 5]}` }} />
              <span style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.15rem, 5.10cqw, 1.4rem)", color: [BLUE, GREEN, AMBER, PURPLE, RED][i % 5] }}>
                {rest.length ? head : ""}
              </span>{" "}
              <span style={{ fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(0.96rem, 4.33cqw, 1.1rem)", color: INK }}>
                <MathText text={rest.length ? rest.join(" — ") : entry} variant="inline" />
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function LessonTable({ table }: { table: { title: string; headers: string[]; rows: string[][] } }) {
  return (
    <section aria-label={table.title || "Table"} className="qd-board-item mt-4" style={vars(0.45)}>
      {table.title && (
        <h4 className="leading-none" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.4rem, 6.46cqw, 1.8rem)", color: GREEN }}>
          {table.title}
        </h4>
      )}
      <div className="mt-2 overflow-x-auto overscroll-x-contain rounded-[12px]" style={{ border: `2.5px solid ${GREEN}44` }}>
        <table className="w-full border-collapse text-left" style={{ minWidth: "min(520px, 100%)" }}>
          <thead>
            <tr style={{ background: "rgba(46,125,79,.1)" }}>
              {table.headers.map((h, i) => (
                <th key={i} scope="col" className="px-3 py-2 leading-snug"
                  style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.1rem, 4.93cqw, 1.35rem)", color: "#1d5736", borderBottom: `2.5px solid ${GREEN}55` }}>
                  <MathText text={h} variant="inline" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i} style={{ background: i % 2 ? "rgba(30,42,58,.035)" : "transparent" }}>
                {table.headers.map((_, j) => (
                  <td key={j} className="px-3 py-2 align-top leading-snug"
                    style={{ fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(0.94rem, 4.25cqw, 1.08rem)", color: INK, borderTop: i ? "1.5px dashed rgba(30,42,58,.14)" : "none" }}>
                    <MathText text={row[j] ?? ""} variant="inline" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function LessonCode({ code }: { code: { language: string; text: string; note: string } }) {
  const lines = code.text.split("\n").slice(0, 40);
  return (
    <section aria-label={`${code.language} code`} className="qd-board-item mt-4" style={vars(0.45)}>
      <h4 className="leading-none" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.4rem, 6.46cqw, 1.8rem)", color: INK }}>
        Code · {code.language}
      </h4>
      <div className="mt-2 overflow-x-auto overscroll-x-contain rounded-[12px] px-4 py-3"
        style={{ background: "#16202e", boxShadow: "inset 0 1px 0 rgba(255,255,255,.14), 0 6px 18px rgba(22,32,46,.35)" }}>
        <pre className="leading-[1.55]" style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", fontSize: "clamp(0.82rem, 3.91cqw, 0.95rem)", color: "#e8eef4" }}>
          {lines.map((line, i) => {
            const commentAt = line.search(/(\/\/|#(?!!))/);
            const codePart = commentAt >= 0 ? line.slice(0, commentAt) : line;
            const comment = commentAt >= 0 ? line.slice(commentAt) : "";
            return (
              <div key={i} className="flex gap-3 whitespace-pre">
                <span aria-hidden="true" className="w-6 shrink-0 select-none text-right" style={{ color: "#7d8ea3" }}>{i + 1}</span>
                <span>{codePart}<span style={{ color: "#8fd0a4" }}>{comment}</span>{" "}</span>
              </div>
            );
          })}
        </pre>
      </div>
      {code.note && (
        <p className="mt-1.5 leading-tight" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.12rem, 5.10cqw, 1.38rem)", color: BLUE }}>
          {code.note}
        </p>
      )}
    </section>
  );
}


function EnglishBoard({ board }: { board: Board }) {
  const english = cleanEnglish(board);
  const markups = cleanEssayMarkup(board);
  const [photoOk, setPhotoOk] = useState(true);
  const extras = cleanLessonExtras(board);
  const centerWork = board.lesson ? centerLines(board) : [];
  const photos = ((board.photos ?? []).filter((ph) => ph?.url).length
    ? (board.photos ?? []).filter((ph) => ph?.url)
    : board.photo?.url ? [board.photo] : []).slice(0, board.lesson ? 2 : 1);
  const photo = photos[0] ?? null;
  if (!english && !markups.length) return null;
  const exampleMeta = (label: string) =>
    /wrong|✗/i.test(label) ? { ink: RED, bg: "rgba(192,57,43,.07)" }
    : /correct|✓|better/i.test(label) ? { ink: GREEN, bg: "rgba(46,125,79,.07)" }
    : /quote/i.test(label) ? { ink: PURPLE, bg: "rgba(122,79,163,.07)" }
    : { ink: BLUE, bg: "rgba(43,94,167,.06)" };
  return (
    <div
      tabIndex={0}
      aria-label={`${english ? `${ENGLISH_KIND_LABEL[english.kind]} board: ${english.title}` : "Essay markup"}${markups.length ? `, plus ${markups.length} highlighted sentences` : ""}. Scroll for more.`}
      className="relative z-[1] w-full overflow-x-hidden overflow-y-auto overscroll-contain px-1 pr-2 text-left outline-none sm:px-3 sm:pr-4"
      style={{ minHeight: "clamp(300px, 52svh, 540px)", maxHeight: "min(72svh, 760px)", scrollbarWidth: "thin" }}
    >
      <div className="mx-auto w-full max-w-[780px] pb-4 pt-2">
        {english && (
          <>
            <div className="qd-board-item flex flex-wrap items-start justify-between gap-x-5 gap-y-3" style={vars(0.1)}>
              <div className="min-w-0 flex-1">
                <span className="rounded-full px-2.5 py-[3px] text-[11px] font-bold uppercase tracking-[0.08em]"
                  style={{ background: "rgba(122,79,163,.12)", color: PURPLE, border: `1.5px solid ${PURPLE}55` }}>
                  {extras.subject || ENGLISH_KIND_LABEL[english.kind]}
                </span>
                <h3 className="mt-1.5 leading-[1.05]" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.9rem, 8.50cqw, 2.6rem)", color: INK, transform: "rotate(-0.6deg)" }}>
                  {english.title}
                </h3>
                {english.subtitle && (
                  <p className="mt-1 leading-snug" style={{ fontFamily: "Newsreader, Georgia, serif", fontStyle: "italic", fontSize: "clamp(0.98rem, 4.42cqw, 1.13rem)", color: "#44536a" }}>
                    <MathText text={english.subtitle} variant="inline" />
                  </p>
                )}
              </div>
              {photo && photoOk && (
                <div className="flex max-w-full shrink flex-wrap gap-3">{photos.map((photo, photoIdx) => (
                <figure key={photoIdx} className="relative w-[118px] shrink-0 sm:w-[142px]" style={{ transform: "rotate(1.6deg)" }}>
                  <span aria-hidden="true" className="absolute -top-2 left-1/2 z-[1] h-5 w-16 -translate-x-1/2 rounded-[2px]"
                    style={{ background: "rgba(245,222,130,.75)", boxShadow: "0 1px 3px rgba(0,0,0,.18)" }} />
                  <div className="overflow-hidden rounded-[6px] bg-[#f7f3e8] p-1.5"
                    style={{ boxShadow: "0 4px 14px rgba(30,42,58,.28)", border: "1px solid rgba(30,42,58,.14)" }}>
                    <img src={photo.url} alt={photo.caption || "Author portrait"} loading="lazy"
                      onError={() => setPhotoOk(false)}
                      className="aspect-[4/3] w-full rounded-[3px] object-contain" />
                  </div>
                  <figcaption className="mt-1 text-center leading-tight">
                    {photo.caption && (
                      <span className="block" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "1.05rem", color: INK }}>
                        {photo.caption}
                      </span>
                    )}
                    <span className="block text-[10px] leading-tight" style={{ color: "#6b7686" }}>
                      Photo: {photo.credit} · {photo.license} ·{" "}
                      <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="underline">{photo.provider || "Wikimedia Commons"}</a>
                    </span>
                  </figcaption>
                </figure>))}</div>
              )}
            </div>
            {english.arc.length >= 3 && <PlotArc arc={english.arc} />}
            {centerWork.length > 0 && (
              <div className="qd-board-item mt-2" style={vars(0.3)}>
                <Centerpiece lines={centerWork} plugs={board.plugs} />
              </div>
            )}
            {board.lesson && board.graph && board.graph.xMax > board.graph.xMin && board.graph.yMax > board.graph.yMin && (
              <div className="qd-board-item mt-2" style={vars(0.4)}>
                <GraphPlot graph={board.graph} />
              </div>
            )}
            {extras.timeline.length >= 2 && <LessonTimeline timeline={extras.timeline} />}
            {extras.table && <LessonTable table={extras.table} />}
            {extras.code && <LessonCode code={extras.code} />}
            {english.sections.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {english.sections.map((sec, i) => {
                  const ink = [PURPLE, BLUE, GREEN, AMBER, RED, INK][i % 6]!;
                  return (
                    <section key={i} aria-label={sec.label}
                      className={`qd-board-item rounded-[14px] px-4 py-3 ${english.sections.length % 2 === 1 && i === english.sections.length - 1 ? "sm:col-span-2" : ""}`}
                      style={{ border: `2.5px solid ${ink}44`, background: `${ink}0d`, ...vars(0.3 + i * 0.28) }}>
                      <h4 className="leading-none" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.35rem, 6.12cqw, 1.7rem)", color: ink }}>
                        {sec.label}
                      </h4>
                      <ul className="mt-2 space-y-1.5">
                        {sec.items.map((item, j) => (
                          <li key={j} className="flex items-baseline gap-2 leading-snug"
                            style={{ fontFamily: "Newsreader, Georgia, serif", fontSize: "clamp(0.96rem, 4.33cqw, 1.1rem)", color: INK }}>
                            <span aria-hidden="true" className="shrink-0 font-bold" style={{ color: ink }}>–</span>
                            <span><MathText text={item} variant="inline" /></span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            )}
            {english.examples.length > 0 && (
              <div className="mt-4 space-y-3">
                {english.examples.map((ex, i) => {
                  const meta = exampleMeta(ex.label);
                  return (
                    <article key={i} aria-label={`${ex.label}: ${ex.text}${ex.note ? ` ${ex.note}` : ""}`}
                      className="qd-board-item rounded-[14px] px-4 py-3 sm:px-5"
                      style={{ borderLeft: `5px solid ${meta.ink}`, background: meta.bg, ...vars(0.55 + i * 0.35) }}>
                      <span className="rounded-full px-2.5 py-[3px] text-[11px] font-bold uppercase tracking-[0.08em]"
                        style={{ background: "#ffffffb8", color: meta.ink, border: `1.5px solid ${meta.ink}55` }}>
                        {ex.label}
                      </span>
                      <p className="mt-2 leading-[1.5]"
                        style={{ fontFamily: "Newsreader, Georgia, serif", fontStyle: /quote|model/i.test(ex.label) ? "italic" : "normal", fontSize: "clamp(1rem, 4.59cqw, 1.18rem)", color: INK }}>
                        {/quote/i.test(ex.label)
                          ? <>“<MathText text={ex.text.replace(/^["“]|["”]$/g, "")} variant="inline" />”</>
                          : <MathText text={ex.text} variant="inline" />}
                      </p>
                      {ex.note && (
                        <p className="mt-1.5 leading-tight" style={{ fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.12rem, 5.10cqw, 1.38rem)", color: meta.ink }}>
                          <MathText text={ex.note} variant="inline" />
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
        {markups.length > 0 && (
          <div className={english ? "mt-5" : ""} style={english ? { borderTop: "2px dashed rgba(30,42,58,.18)" } : undefined}>
            <EssayMarkupBoard board={board} embedded={!!english} />
          </div>
        )}
      </div>
    </div>
  );
}

function BoardFrame({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label}
      className="relative mx-auto w-full min-w-0 max-w-[min(880px,100%)]"
    >
      {/* aluminum frame with a liquid-glass edge (board stays always-white) */}
      <div
        className="qd-board-frame rounded-[18px] p-[9px]"
        style={{
          background: "linear-gradient(145deg,#d7dde2 0%,#9aa6ae 28%,#e8edf0 52%,#8b979f 78%,#c3ccd2 100%)",
          boxShadow: "0 2px 5px rgba(0,0,0,.55), 0 14px 30px rgba(0,0,0,.58), 0 38px 72px rgba(0,0,0,.52), 0 70px 120px rgba(0,0,0,.36), inset 0 1px 2px rgba(255,255,255,.95), inset 0 -3px 6px rgba(0,0,0,.45), inset 2px 0 4px rgba(255,255,255,.5), inset -2px 0 5px rgba(0,0,0,.28)",
        }}
      >
        {/* board surface — always white, day and night */}
        <div
          className="qd-board-surface relative min-w-0 overflow-hidden rounded-[7px] px-3 py-4 sm:px-6 sm:py-5"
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



export type QuizAnswerState = { selected: number | null; typed: string; correct: boolean } | null;
function QuizBoard({ board, state, onAnswer, onContinue, busy }: {
  board: Board; state?: QuizAnswerState;
  onAnswer?: (selected: number | null, typed: string) => void;
  onContinue?: () => void; busy?: boolean;
}) {
  const quiz = board.quiz!;
  const [typed, setTyped] = useState("");
  const answered = !!state;
  return (
    <div className="relative mx-auto flex w-full min-w-0 max-w-full flex-col items-stretch px-1 pb-3 pt-2">
      <h3 className="qd-board-pop text-center leading-tight" style={{ color: INK, fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.7rem, 8cqw, 2.6rem)" }}>
        Quiz time
        <span aria-hidden="true" className="mx-auto mt-1 block h-[4px] w-2/5 rounded-full" style={{ background: AMBER }} />
      </h3>
      <p className="qd-board-pop mx-auto mt-2 max-w-full text-center font-semibold leading-snug" style={{ color: INK, fontSize: "clamp(1.05rem, 4.8cqw, 1.45rem)", overflowWrap: "anywhere" }}>
        <MathText text={quiz.question} variant="inline" />
      </p>
      <div className="mx-auto mt-4 grid w-full max-w-[620px] gap-2.5" role="group" aria-label="Quiz options">
        {quiz.options.map((opt, i) => {
          const isCorrect = i === quiz.correctIndex;
          const isPicked = state?.selected === i;
          const bg = answered && isCorrect ? "rgba(46,125,79,.18)" : answered && isPicked ? "rgba(192,57,43,.16)" : "rgba(255,255,255,.65)";
          const border = answered && isCorrect ? GREEN : answered && isPicked ? RED : "#b9c6bb";
          return (
            <button key={i} type="button" disabled={answered || busy || !onAnswer}
              onClick={() => onAnswer?.(i, "")}
              aria-label={`Option ${"ABCD"[i]}: ${opt}`}
              className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition enabled:hover:-translate-y-px enabled:active:scale-[.99] disabled:cursor-default"
              style={{ background: bg, border: `2.5px solid ${border}`, color: INK, boxShadow: "0 4px 14px rgba(30,42,58,.10)" }}>
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[15px] font-bold text-white"
                style={{ background: answered && isCorrect ? GREEN : answered && isPicked ? RED : BLUE }}>
                {answered && isCorrect ? "✓" : answered && isPicked ? "✗" : "ABCD"[i]}
              </span>
              <span className="min-w-0 flex-1 text-[16px] font-medium leading-snug" style={{ overflowWrap: "anywhere" }}>
                <MathText text={opt} variant="inline" />
              </span>
            </button>
          );
        })}
      </div>
      {!answered && (
        <form className="mx-auto mt-3 flex w-full max-w-[620px] gap-2" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) onAnswer?.(null, typed.trim()); }}>
          <input value={typed} onChange={(e) => setTyped(e.target.value)} disabled={busy}
            placeholder="…or type your answer (A, B, C, D, or the answer)"
            aria-label="Type your quiz answer"
            className="min-h-[48px] min-w-0 flex-1 rounded-full px-4 text-[15px] outline-none"
            style={{ background: "rgba(255,255,255,.75)", border: "2px solid #b9c6bb", color: INK }} />
          <button type="submit" disabled={busy || !typed.trim()}
            className="min-h-[48px] shrink-0 rounded-full px-5 text-[15px] font-bold text-white transition active:scale-[.97] disabled:opacity-50"
            style={{ background: GREEN }}>Check</button>
        </form>
      )}
      {answered && (
        <div role="status" className="qd-board-pop mx-auto mt-4 w-full max-w-[620px] rounded-2xl px-4 py-3 text-center"
          style={{ background: state.correct ? "rgba(46,125,79,.14)" : "rgba(192,57,43,.10)", border: `2px solid ${state.correct ? GREEN : RED}`, color: INK }}>
          <p className="text-[17px] font-bold">{state.correct ? "✓ Correct — nice work!" : `✗ Not quite — the answer is ${"ABCD"[quiz.correctIndex]}.`}</p>
          {quiz.explanation && <p className="mt-1 text-[15px] leading-snug" style={{ overflowWrap: "anywhere" }}><MathText text={quiz.explanation} variant="inline" /></p>}
          {onContinue && (
            <button type="button" disabled={busy} onClick={onContinue}
              className="mt-3 min-h-[48px] rounded-full px-6 text-[15px] font-bold text-white transition hover:-translate-y-px active:scale-[.97] disabled:opacity-50"
              style={{ background: GREEN, boxShadow: "0 6px 18px rgba(46,125,79,.35)" }}>
              {busy ? "Zion is writing…" : "Next question →"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function Whiteboard({ board, boardKey, quizState, onQuizAnswer, onQuizContinue, quizBusy }: { board: Board; boardKey: number; quizState?: QuizAnswerState; onQuizAnswer?: (selected: number | null, typed: string) => void; onQuizContinue?: () => void; quizBusy?: boolean }) {
  if (board.quiz?.options?.length >= 2) return (<BoardFrame><div key={boardKey} className="relative"><QuizBoard board={board} state={quizState} onAnswer={onQuizAnswer} onContinue={onQuizContinue} busy={quizBusy} /></div></BoardFrame>);
  const lines = centerLines(board);
  // Portrait = how it looks. Older boards without mode infer it only
  // when the main drawing is an appearance kind.
  const firstKind = (board.steps?.[0] as any)?.diagram ?? board.diagrams?.[0] ?? board.diagram;
  const isPortrait = board.mode === "portrait" ||
    (board.mode === undefined && (PORTRAIT_KINDS as string[]).includes(firstKind));
  // English writing board: highlighted essay markup + better
  // sentences + structure outline, scrollable inside the board.
  // No generic step drawings, no graph/portrait mixing.
  if (cleanEnglish(board) || cleanEssayMarkup(board).length) {
    return (
      <BoardFrame>
        <div key={boardKey} className="relative">
          <EnglishBoard board={board} />
        </div>
      </BoardFrame>
    );
  }
  // Graphing board: large accurate plotted graph, compact key lines
  // above, NO generic step drawings underneath.
  if (!isPortrait && board.graph && board.graph.xMax > board.graph.xMin && board.graph.yMax > board.graph.yMin) {
    return (
      <BoardFrame>
        <div key={boardKey} className="relative flex flex-col items-center justify-center gap-1 py-2"
          style={{ minHeight: "clamp(300px, 52svh, 540px)" }}>
          <GraphHeader lines={lines} />
          <GraphPlot graph={board.graph} />
        </div>
      </BoardFrame>
    );
  }
  if (isPortrait) {
    return (
      <BoardFrame>
        <div key={boardKey} className="relative flex flex-col items-center justify-start gap-1 px-2 pb-4 pt-3"
          style={{ minHeight: "clamp(300px, 52svh, 540px)" }}>
          {lines.length > 0 && <PortraitFacts lines={lines.slice(0, 4)} />}
          <PortraitPhoto board={board} baseDelay={0.3 + lines.length * 0.4} />
        </div>
      </BoardFrame>
    );
  }
  const hasSteps = (board.steps ?? []).length > 0 || (board.diagrams ?? []).length > 0 ||
    (DIAGRAM_KINDS as string[]).includes(board.diagram);
  // Explaining boards: title first, then steps going DOWN. Center lines
  // that merely re-state the steps in numbered prose (bone-growth bug:
  // "2. Osteoblasts..." over the same captions) are dropped — center is
  // only for worked school lines (equations/numbers/formulas).
  const stepCaptions = pickSteps(board).map((s) => s.caption.toLowerCase());
  const workedLines = lines.filter((line) => {
    const bare = line.replace(/^\d+[.)]\s*/, "").toLowerCase();
    const dup = stepCaptions.some((c) => c && (bare.includes(c.split(" ").slice(0, 3).join(" ")) || c.includes(bare.split(" ").slice(0, 3).join(" "))));
    const numberedProse = /^\d+[.)]\s*[A-Za-z]/.test(line) && !/[=<>+\-*/^]/.test(line.replace(/^\d+[.)]\s*/, ""));
    return !(hasSteps && (dup || numberedProse));
  });
  const boardTitle = (board.title || "").trim();
  if (!workedLines.length) {
    return (
      <BoardFrame>
        <div key={boardKey} className="relative flex flex-col items-center justify-start gap-1 py-3">
          {boardTitle && (
            <h3 className="qd-board-pop max-w-full px-2 text-center leading-tight" style={{ ...vars(0.05), color: INK, fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.7rem, 8cqw, 2.6rem)", overflowWrap: "anywhere" }}>
              {boardTitle}
              <span aria-hidden="true" className="mx-auto mt-1 block h-[4px] w-3/5 rounded-full" style={{ background: AMBER }} />
            </h3>
          )}
          <IllustrationRow board={board} baseDelay={0.25} />
        </div>
      </BoardFrame>
    );
  }
  return (
    <BoardFrame>
      <div key={boardKey} className="relative flex flex-col items-center justify-start gap-1 py-2">
        {boardTitle && workedLines.length > 0 && !/[=<>]/.test(boardTitle) && (
          <h3 className="qd-board-pop max-w-full px-2 text-center leading-tight" style={{ ...vars(0.05), color: INK, fontFamily: "Caveat, cursive", fontWeight: 700, fontSize: "clamp(1.55rem, 7.2cqw, 2.35rem)", overflowWrap: "anywhere" }}>
            {boardTitle}
          </h3>
        )}
        <Centerpiece lines={workedLines} plugs={board.plugs} />
        {hasSteps && pickSteps(board).some((st) => st.caption) && (
          <IllustrationRow board={board} compact baseDelay={0.35 + workedLines.length * 0.55} />
        )}
      </div>
    </BoardFrame>
  );
}

/* A fresh board: blank white with one faint sprout + question mark —
   the subtle "ask me" state. Never a leftover picture. */
export function EmptyBoard() {
  return (
    <BoardFrame label="Blank whiteboard, ready for a new question">
      <div className="relative flex items-center justify-center overflow-hidden" style={{ minHeight: "clamp(300px, 52svh, 540px)" }}>
        <div aria-hidden="true" className="qd-board-wipe" />
        <svg viewBox="0 0 300 300" className="w-[min(46%,260px)] opacity-45" aria-hidden="true">
          <PlantIllo x={138} y={168} s={0.95} delay={0.15} />
          <circle cx="228" cy="72" r="34" fill="none" stroke={GREEN} strokeWidth="3.4" strokeDasharray="7 9" className="qd-board-pop" style={vars(0.7)} />
          <text x="228" y="90" textAnchor="middle" fontSize="52" fontWeight="700" fill={GREEN}
            style={{ fontFamily: "Caveat, cursive" }} className="qd-board-pop">?</text>
        </svg>
      </div>
    </BoardFrame>
  );
}

/* Board wiped the instant a new question is sent: eraser sheen, then a
   marker sketching faint dashed step circles 1-2-3 while Zion thinks.
   The old picture is gone immediately — it can never linger. */
export function SketchingBoard() {
  return (
    <BoardFrame label="Whiteboard wiped, Zion is sketching the new answer">
      <div className="relative flex items-center justify-center overflow-hidden" style={{ minHeight: "clamp(300px, 52svh, 540px)" }}>
        <div aria-hidden="true" className="qd-board-wipe" />
        <svg viewBox="0 0 800 450" className="mx-auto w-full max-w-[820px]" aria-hidden="true">
          {[150, 400, 650].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy={225} r="86" fill="none" stroke={i % 2 === 0 ? GREEN : AMBER}
                strokeWidth="3.6" strokeDasharray="10 12" opacity="0.55"
                className="qd-board-pop" style={vars(0.25 + i * 0.45)} />
              <text x={cx} y={240} textAnchor="middle" fontSize="54" fontWeight="700" fill={INK} opacity="0.5"
                style={{ fontFamily: "Caveat, cursive" }} className="qd-board-pop">{i + 1}</text>
              {i < 2 && <Arrow x1={cx + 104} y1={225} x2={cx + 146} y2={225} delay={0.6 + i * 0.45} color={INK} bend={26} />}
            </g>
          ))}
          {/* little marker, mid-sketch */}
          <g transform="translate(668 118) rotate(38)" className="qd-board-pop" style={vars(1.5)}>
            <rect x="-11" y="-64" width="22" height="62" rx="8" fill={GREEN} />
            <path d="M -11 -2 L 0 20 L 11 -2 Z" fill={INK} />
          </g>
        </svg>
      </div>
    </BoardFrame>
  );
}
