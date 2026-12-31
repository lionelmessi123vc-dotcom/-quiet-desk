import { memo, useMemo, type CSSProperties } from "react";

/* Living painted landscape (cinematic ~2.4s sunset/sunrise on toggle): layered SVG, breeze gusts rolling through
   grass + wildflowers, drifting trees/seeds by day; indigo sky, three
   star layers, lit houses, chimney smoke and fireflies by night.
   Animation budget is deliberately small (~40 infinite animations):
   every animated SVG node repaints the scene, and the old ~200-node
   budget is what made phones glitch. Transforms/opacity only. */

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Blade = { x: number; h: number; lean: number; flower: boolean; delay: number; dur: number; tone: number };
type Star = { x: number; y: number; r: number; delay: number; dur: number };
type House = { x: number; y: number; s: number; windows: { dx: number; dy: number; flicker: boolean; delay: number }[]; chimney: boolean };

function useScene() {
  return useMemo(() => {
    const rand = rng(20261228);
    const blades: Blade[] = Array.from({ length: 48 }, () => {
      const x = rand() * 1440;
      return {
        x,
        h: 34 + rand() * 74,
        lean: (rand() - 0.5) * 16,
        flower: rand() < 0.16,
        // delay grows with x so a gust visibly rolls left -> right
        delay: (x / 1440) * 1.6 + rand() * 0.35,
        dur: 7 + rand() * 4,
        tone: rand(),
      };
    });
    const starsFar: Star[] = Array.from({ length: 28 }, () => ({ x: rand() * 1440, y: rand() * 520, r: 0.7 + rand() * 0.9, delay: rand() * 6, dur: 3 + rand() * 4 }));
    const starsMid: Star[] = Array.from({ length: 46 }, () => ({ x: rand() * 1440, y: rand() * 480, r: 1.1 + rand() * 1.3, delay: rand() * 6, dur: 2.4 + rand() * 3.4 }));
    const starsNear: Star[] = Array.from({ length: 10 }, () => ({ x: rand() * 1440, y: rand() * 420, r: 1.8 + rand() * 1.4, delay: rand() * 6, dur: 2 + rand() * 2.6 }));
    const houses: House[] = [
      { x: 118, y: 618, s: 1, chimney: true },
      { x: 268, y: 648, s: 0.78, chimney: false },
      { x: 536, y: 612, s: 0.7, chimney: false },
      { x: 928, y: 614, s: 0.74, chimney: true },
      { x: 1168, y: 640, s: 0.95, chimney: false },
      { x: 1318, y: 612, s: 0.8, chimney: true },
      { x: 706, y: 584, s: 0.52, chimney: false },
      { x: 862, y: 596, s: 0.58, chimney: false },
    ].map((h) => ({
      ...h,
      windows: [0, 1, 2].map((i) => ({
        dx: -16 + i * 16,
        dy: -6 + (i % 2) * 13,
        flicker: rand() < 0.4,
        delay: rand() * 14,
      })),
    }));
    const fireflies = Array.from({ length: 8 }, () => ({
      x: 60 + rand() * 1320,
      y: 720 + rand() * 130,
      delay: rand() * 9,
      dur: 7 + rand() * 6,
    }));
    const seeds = Array.from({ length: 4 }, () => ({
      x: rand() * 900,
      y: 430 + rand() * 260,
      delay: rand() * 16,
      dur: 13 + rand() * 9,
    }));
    return { blades, starsFar, starsMid, starsNear, houses, fireflies, seeds };
  }, []);
}

function Tree({ x, y, s, night, delay }: { x: number; y: number; s: number; night: boolean; delay: number }) {
  const trunk = night ? "#2a3350" : "#63452f";
  const trunkShade = night ? "#1b2338" : "#4a3222";
  const leafA = night ? "#244434" : "#3f7348";
  const leafB = night ? "#2f5340" : "#568c57";
  const leafC = night ? "#3a5f4a" : "#7fb069";
  const fade: CSSProperties = { transition: "fill 1.5s ease 0.35s, stroke 1.5s ease 0.35s, opacity 1.5s ease 0.35s" };
  const style: CSSProperties = {
    transformOrigin: `${x}px ${y}px`,
    animation: `qd-tree-drift ${9 + delay}s ease-in-out ${delay}s infinite`,
    transition: "fill 1.5s ease 0.35s",
  };
  // Scalloped, leafy canopy silhouette (one path, no extra animated nodes)
  // instead of smooth lollipop ellipses; richer greens so it reads lush,
  // not dry, with just a little shading underneath and on top.
  const canopy =
    `M ${x - 58 * s} ${y - 102 * s}` +
    ` C ${x - 70 * s} ${y - 118 * s}, ${x - 58 * s} ${y - 132 * s}, ${x - 44 * s} ${y - 134 * s}` +
    ` C ${x - 48 * s} ${y - 150 * s}, ${x - 34 * s} ${y - 160 * s}, ${x - 22 * s} ${y - 154 * s}` +
    ` C ${x - 18 * s} ${y - 172 * s}, ${x + 2 * s} ${y - 178 * s}, ${x + 12 * s} ${y - 166 * s}` +
    ` C ${x + 24 * s} ${y - 178 * s}, ${x + 42 * s} ${y - 168 * s}, ${x + 40 * s} ${y - 152 * s}` +
    ` C ${x + 58 * s} ${y - 150 * s}, ${x + 66 * s} ${y - 134 * s}, ${x + 56 * s} ${y - 122 * s}` +
    ` C ${x + 68 * s} ${y - 110 * s}, ${x + 58 * s} ${y - 94 * s}, ${x + 42 * s} ${y - 96 * s}` +
    ` C ${x + 38 * s} ${y - 82 * s}, ${x + 20 * s} ${y - 78 * s}, ${x + 10 * s} ${y - 88 * s}` +
    ` C ${x} ${y - 76 * s}, ${x - 16 * s} ${y - 78 * s}, ${x - 20 * s} ${y - 90 * s}` +
    ` C ${x - 34 * s} ${y - 80 * s}, ${x - 52 * s} ${y - 86 * s}, ${x - 58 * s} ${y - 102 * s} Z`;
  return (
    <g>
      {/* soft contact shadow on the ground — kept light, not heavy */}
      <ellipse cx={x + 30 * s} cy={y + 7 * s} rx={80 * s} ry={12 * s} fill={night ? "#050a18" : "#24402c"} opacity={night ? 0.26 : 0.13} style={fade} />
      <ellipse cx={x + 8 * s} cy={y + 4 * s} rx={40 * s} ry={8 * s} fill={night ? "#03060f" : "#1c3524"} opacity={night ? 0.28 : 0.15} style={fade} />
    <g style={style}>
      {/* trunk with a gentle root flare, a shaded side, and branches
          forking up into the leaves so it isn't just a brown stick */}
      <path d={`M ${x - 8 * s} ${y} C ${x - 5 * s} ${y - 40 * s}, ${x - 3 * s} ${y - 68 * s}, ${x} ${y - 94 * s} C ${x + 3 * s} ${y - 68 * s}, ${x + 5 * s} ${y - 40 * s}, ${x + 8 * s} ${y} Z`} fill={trunk} style={fade} />
      <path d={`M ${x + 1 * s} ${y} C ${x + 3 * s} ${y - 40 * s}, ${x + 2 * s} ${y - 68 * s}, ${x} ${y - 94 * s} C ${x + 3 * s} ${y - 68 * s}, ${x + 5 * s} ${y - 40 * s}, ${x + 8 * s} ${y} Z`} fill={trunkShade} opacity={0.55} style={fade} />
      <g fill="none" stroke={trunk} strokeLinecap="round" style={fade}>
        <path d={`M ${x} ${y - 82 * s} C ${x - 14 * s} ${y - 96 * s}, ${x - 26 * s} ${y - 104 * s}, ${x - 36 * s} ${y - 116 * s}`} strokeWidth={5 * s} />
        <path d={`M ${x} ${y - 86 * s} C ${x + 13 * s} ${y - 100 * s}, ${x + 24 * s} ${y - 108 * s}, ${x + 34 * s} ${y - 120 * s}`} strokeWidth={5 * s} />
        <path d={`M ${x} ${y - 92 * s} C ${x - 2 * s} ${y - 108 * s}, ${x - 1 * s} ${y - 120 * s}, ${x + 2 * s} ${y - 134 * s}`} strokeWidth={4 * s} />
      </g>
      <path d={canopy} fill={leafA} style={fade} />
      {/* leaf clusters: mid-tones through the middle, lighter on top */}
      <ellipse cx={x - 28 * s} cy={y - 128 * s} rx={27 * s} ry={19 * s} fill={leafB} opacity={0.8} style={fade} />
      <ellipse cx={x + 29 * s} cy={y - 134 * s} rx={25 * s} ry={18 * s} fill={leafB} opacity={0.7} style={fade} />
      <ellipse cx={x - 7 * s} cy={y - 156 * s} rx={29 * s} ry={17 * s} fill={leafC} opacity={0.9} style={fade} />
      <ellipse cx={x - 40 * s} cy={y - 146 * s} rx={13 * s} ry={9 * s} fill={leafC} opacity={0.55} style={fade} />
      <ellipse cx={x + 16 * s} cy={y - 118 * s} rx={14 * s} ry={9 * s} fill={leafC} opacity={0.4} style={fade} />
      {/* a little shading under the canopy — soft, not heavy */}
      <ellipse cx={x + 18 * s} cy={y - 96 * s} rx={46 * s} ry={24 * s} fill={night ? "#0d1a24" : "#2a4d33"} opacity={night ? 0.28 : 0.16} style={fade} />
      <ellipse cx={x - 26 * s} cy={y - 152 * s} rx={26 * s} ry={13 * s} fill={night ? "#bcd2ff" : "#eaf7c8"} opacity={night ? 0.12 : 0.18} style={fade} />
    </g>
    </g>
  );
}

export const Landscape = memo(function Landscape({ night, quiet }: { night: boolean; quiet: boolean }) {
  const scene = useScene();
  // Cinematic day/night choreography (~2.4s): sun sinks/rises behind the
  // hills, sky passes through dusk colors, stars + moon arrive late,
  // house windows light one by one. Transform/opacity only.
  const fade: CSSProperties = { transition: "opacity 1.5s ease 0.45s" };
  const fillFade: CSSProperties = { transition: "fill 1.5s ease 0.35s, stroke 1.5s ease 0.35s" };
  const skyDusk: CSSProperties = { transition: night ? "opacity 1.1s ease 0.1s" : "opacity 1.3s ease 1s" };
  const skyNight: CSSProperties = { transition: night ? "opacity 1.4s ease 0.95s" : "opacity 1s ease 0s" };
  const starsFade: CSSProperties = { transition: night ? "opacity 1.1s ease 1.15s" : "opacity 0.7s ease 0s" };
  const sunMove: CSSProperties = {
    transform: night ? "translate(-72px, 548px)" : "translate(0px, 0px)",
    transition: night
      ? "transform 1.75s cubic-bezier(.45,.02,.35,1) 0.05s"
      : "transform 1.85s cubic-bezier(.28,1.22,.4,1) 0.3s",
  };
  const moonMove: CSSProperties = {
    transform: night ? "translate(-366px, 0px)" : "translate(-320px, 528px)",
    opacity: night ? 1 : 0,
    transition: night
      ? "transform 1.65s cubic-bezier(.3,1.12,.4,1) 0.8s, opacity 0.9s ease 0.8s"
      : "transform 1.1s ease-in 0s, opacity 0.8s ease 0.15s",
  };
  const cloudFade: CSSProperties = {
    opacity: night ? 0 : 1,
    transform: night ? "translateX(-46px)" : "translateX(0px)",
    transition: night ? "opacity 1.2s ease 0.35s, transform 1.8s ease 0s" : "opacity 1.1s ease 0.55s, transform 1.8s ease 0.3s",
  };

  return (
    <div aria-hidden="true" className="qd-landscape pointer-events-none fixed inset-0 overflow-hidden">
      <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="qd-sky-day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6fabdf" />
            <stop offset="42%" stopColor="#b7def3" />
            <stop offset="78%" stopColor="#eeeccf" />
            <stop offset="100%" stopColor="#f6eed6" />
          </linearGradient>
          <linearGradient id="qd-sky-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#04081a" />
            <stop offset="45%" stopColor="#101c40" />
            <stop offset="80%" stopColor="#27355e" />
            <stop offset="100%" stopColor="#33436b" />
          </linearGradient>
          <linearGradient id="qd-sky-dusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#232c5c" />
            <stop offset="34%" stopColor="#5c3f74" />
            <stop offset="62%" stopColor="#b85a72" />
            <stop offset="84%" stopColor="#f08a54" />
            <stop offset="100%" stopColor="#ffc98a" />
          </linearGradient>
          <radialGradient id="qd-sunset-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffb347" stopOpacity="0.9" />
            <stop offset="48%" stopColor="#ff7e47" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ff7e47" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="qd-sun-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff6d8" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#ffedb5" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffedb5" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="qd-moon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8ecff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#e8ecff" stopOpacity="0" />
          </radialGradient>
          {/* day + night gradients are separate and cross-faded by opacity:
              gradient stops can't transition, so swapping stop colors snapped */}
          <linearGradient id="qd-hill-far-day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b7d6a4" /><stop offset="55%" stopColor="#93bd84" /><stop offset="100%" stopColor="#6f9a68" />
          </linearGradient>
          <linearGradient id="qd-hill-far-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#33477a" /><stop offset="55%" stopColor="#26365c" /><stop offset="100%" stopColor="#18263f" />
          </linearGradient>
          <linearGradient id="qd-hill-mid-day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94bc7e" /><stop offset="55%" stopColor="#74a366" /><stop offset="100%" stopColor="#4f7f4c" />
          </linearGradient>
          <linearGradient id="qd-hill-mid-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a4068" /><stop offset="55%" stopColor="#1e3050" /><stop offset="100%" stopColor="#12203a" />
          </linearGradient>
          <linearGradient id="qd-meadow-day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#82b26c" /><stop offset="45%" stopColor="#5f9153" /><stop offset="100%" stopColor="#35603a" />
          </linearGradient>
          <linearGradient id="qd-meadow-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#233a55" /><stop offset="45%" stopColor="#182c44" /><stop offset="100%" stopColor="#0a1626" />
          </linearGradient>
          <radialGradient id="qd-vignette-day" cx="50%" cy="42%" r="78%">
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="85%" stopColor="#000000" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.16" />
          </radialGradient>
          <radialGradient id="qd-vignette-night" cx="50%" cy="42%" r="78%">
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="85%" stopColor="#000000" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.34" />
          </radialGradient>
          <linearGradient id="qd-ground-day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" /><stop offset="100%" stopColor="#000000" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="qd-ground-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" /><stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
          </linearGradient>
          <radialGradient id="qd-window-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd98a" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ffd98a" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="qd-flower-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe9a3" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#ffe9a3" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* sky */}
        <rect width="1440" height="900" fill="url(#qd-sky-day)" />
        <rect width="1440" height="900" fill="url(#qd-sky-dusk)" opacity={night ? 1 : 0} style={skyDusk} />
        <rect width="1440" height="900" fill="url(#qd-sky-night)" opacity={night ? 1 : 0} style={skyNight} />

        {/* sun: sinks below the hills at nightfall, pops back up at dawn */}
        <g style={sunMove}>
          <circle cx="872" cy="128" r="300" fill="url(#qd-sun-glow)" opacity={night ? 0 : 1} style={{ transition: night ? "opacity 1.2s ease 0.7s" : "opacity 1.2s ease 0.4s" }} />
          <circle cx="872" cy="128" r="215" fill="url(#qd-sunset-glow)" opacity={night ? 0 : 0.55} style={{ transition: night ? "opacity 0.9s ease 1.05s" : "opacity 1.2s ease 0.45s" }} />
          <circle cx="872" cy="128" r="86" fill="url(#qd-sun-glow)" opacity={night ? 0 : 1} style={{ transition: night ? "opacity 1s ease 0.85s" : "opacity 1s ease 0.5s" }} />
          <circle cx="872" cy="128" r="44" fill={night ? "#ff9a3c" : "#fff8dc"} style={{ transition: "fill 1.4s ease 0.1s" }} />
          <circle cx="857" cy="112" r="15" fill="#ffffff" opacity={night ? 0 : 0.9} style={{ transition: "opacity 0.9s ease 0.2s" }} />
          <g stroke="#fff3c4" strokeLinecap="round" opacity={night ? 0 : 0.5} style={{ transition: "opacity 0.8s ease 0.15s" }}>
            <line x1="872" y1="34" x2="872" y2="58" strokeWidth="5" />
            <line x1="778" y1="128" x2="802" y2="128" strokeWidth="5" />
            <line x1="942" y1="128" x2="966" y2="128" strokeWidth="5" />
            <line x1="806" y1="62" x2="823" y2="79" strokeWidth="4" />
            <line x1="921" y1="79" x2="938" y2="62" strokeWidth="4" />
          </g>
        </g>
        {/* clouds drift off into the dusk */}
        <g style={cloudFade}>
          <g>
            <g fill="#8fb3cc" opacity="0.5">
              <ellipse cx="306" cy="142" rx="118" ry="24" />
              <ellipse cx="700" cy="104" rx="102" ry="20" />
            </g>
            <g fill="#ffffff" opacity="0.92">
              <ellipse cx="300" cy="130" rx="120" ry="26" />
              <ellipse cx="372" cy="114" rx="80" ry="22" />
              <ellipse cx="694" cy="92" rx="104" ry="22" />
              <ellipse cx="758" cy="78" rx="64" ry="18" />
            </g>
            <ellipse cx="338" cy="112" rx="66" ry="12" fill="#ffffff" opacity="0.95" />
            <ellipse cx="726" cy="76" rx="54" ry="10" fill="#ffffff" opacity="0.95" />
          </g>
        </g>

        {/* night stars, three layers */}
        <g opacity={night ? 1 : 0} style={starsFade} fill="#eef1ff">
          {scene.starsFar.map((s, i) => (
            <circle key={`f${i}`} cx={s.x} cy={s.y} r={s.r} opacity={0.55} />
          ))}
          {scene.starsMid.map((s, i) => (
            <circle key={`m${i}`} cx={s.x} cy={s.y} r={s.r} opacity={0.8} />
          ))}
          <g style={{ animation: "qd-star-drift 46s linear infinite alternate" }}>
            {scene.starsNear.map((s, i) => (
              <circle key={`n${i}`} cx={s.x} cy={s.y} r={s.r} style={{ animation: `qd-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite` }} />
            ))}
          </g>
          {!quiet && (
            <g style={{ animation: "qd-shooting 26s linear 7s infinite" }}>
              <line x1="1120" y1="120" x2="1186" y2="92" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
            </g>
          )}
        </g>
        {/* moon rises after the sun has set */}
        <g style={moonMove}>
          <circle cx="1226" cy="132" r="190" fill="url(#qd-moon-glow)" />
          <circle cx="1226" cy="132" r="96" fill="url(#qd-moon-glow)" />
          <path d="M 1252 92 A 46 46 0 1 0 1252 176 A 37 37 0 1 1 1252 92 Z" fill="#fbf7e2" />
          <path d="M 1224 98 A 42 42 0 0 0 1216 152" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
        </g>

        {/* far hills */}
        <rect x="0" y="520" width="1440" height="130" fill={night ? "#8fb0e8" : "#ffffff"} opacity={night ? 0.07 : 0.16} style={fade} />
        <path d="M0 620 C 220 540, 420 566, 640 596 C 880 628, 1080 548, 1440 596 L1440 900 L0 900 Z" fill="url(#qd-hill-far-day)" opacity={night ? 0 : 1} style={fade} />
        <path d="M0 620 C 220 540, 420 566, 640 596 C 880 628, 1080 548, 1440 596 L1440 900 L0 900 Z" fill="url(#qd-hill-far-night)" opacity={night ? 1 : 0} style={fade} />
        <path d="M0 620 C 220 540, 420 566, 640 596 C 880 628, 1080 548, 1440 596" fill="none" stroke={night ? "#b9cfff" : "#fff6d8"} strokeWidth="3" opacity={night ? 0.28 : 0.45} style={{ transition: "stroke 1.5s ease 0.4s" }} />
        <path d="M0 636 C 220 556, 420 582, 640 612 C 880 644, 1080 564, 1440 612 L1440 668 C 1080 620, 880 700, 640 668 C 420 638, 220 612, 0 692 Z" fill="#000000" opacity={night ? 0.15 : 0.08} style={fade} />
        {/* houses on the hills */}
        {scene.houses.map((h, i) => (
          <g key={i} transform={`translate(${h.x} ${h.y}) scale(${h.s})`}>
            {h.chimney && !quiet && (
              <g opacity={night ? 1 : 0} style={{ transition: night ? "opacity 1s ease 1.5s" : "opacity 0.5s ease 0s" }}>
                {[0, 1].map((k) => (
                  <circle key={k} cx={17} cy={-52} r={5 + k * 2} fill="#cfd6ea" style={{ animation: `qd-smoke ${5.5 + k}s ease-out ${k * 1.8}s infinite` }} />
                ))}
              </g>
            )}
            <ellipse cx="12" cy="9" rx="52" ry="8" fill="#000000" opacity={night ? 0.28 : 0.16} style={fade} />
            <rect x="-30" y="-34" width="60" height="40" rx="3" fill={night ? "#24335a" : "#f7ecd4"} style={fillFade} />
            <rect x="8" y="-34" width="22" height="40" fill="#000000" opacity={night ? 0.2 : 0.1} style={fade} />
            <rect x="-30" y="-34" width="9" height="40" fill="#ffffff" opacity={night ? 0.10 : 0.4} style={fade} />
            <path d="M -38 -32 L 0 -60 L 38 -32 Z" fill={night ? "#101a33" : "#9c6238"} style={fillFade} />
            <path d="M -38 -32 L 0 -60 L 10 -53 L -24 -32 Z" fill="#ffffff" opacity={night ? 0.14 : 0.34} style={fade} />
            <circle cx="0" cy="-4" r="42" fill="url(#qd-window-glow)" opacity={night ? 0.5 : 0} style={{ transition: night ? `opacity 0.8s ease ${1.05 + i * 0.13}s` : "opacity 0.5s ease 0s" }} />
            {h.chimney && <rect x="13" y="-58" width="9" height="18" fill={night ? "#141f3a" : "#8a5a3b"} style={fillFade} />}
            {h.windows.map((w, k) => (
              <rect
                key={k}
                x={w.dx - 5}
                y={w.dy - 6}
                width="10"
                height="12"
                rx="1.5"
                fill={night ? "#ffd98a" : "#a8c6da"}
                style={{
                  transition: "fill 0.5s ease, opacity 0.5s ease",
                  transitionDelay: night ? `${1.05 + i * 0.13 + k * 0.18}s` : "0s",
                  animation: night && w.flicker && !quiet ? `qd-window-flicker ${11 + w.delay}s linear ${w.delay}s infinite` : undefined,
                }}
              />
            ))}
          </g>
        ))}

        {/* mid hills + cloud shadows */}
        <path d="M0 700 C 260 632, 520 664, 780 690 C 1040 716, 1240 650, 1440 684 L1440 900 L0 900 Z" fill="url(#qd-hill-mid-day)" opacity={night ? 0 : 1} style={fade} />
        <path d="M0 700 C 260 632, 520 664, 780 690 C 1040 716, 1240 650, 1440 684 L1440 900 L0 900 Z" fill="url(#qd-hill-mid-night)" opacity={night ? 1 : 0} style={fade} />
        <path d="M0 700 C 260 632, 520 664, 780 690 C 1040 716, 1240 650, 1440 684" fill="none" stroke={night ? "#a9c4ff" : "#fff0bc"} strokeWidth="3" opacity={night ? 0.26 : 0.42} style={{ transition: "stroke 1.5s ease 0.4s" }} />
        <path d="M0 718 C 260 650, 520 682, 780 708 C 1040 734, 1240 668, 1440 702 L1440 760 C 1240 726, 1040 792, 780 766 C 520 740, 260 708, 0 776 Z" fill="#000000" opacity={night ? 0.17 : 0.09} style={fade} />
        {!quiet && (
          <g opacity={night ? 0 : 0.13} fill="#24402c" style={{ transition: "opacity 1s ease 0.2s" }}>
            <ellipse cx="0" cy="700" rx="330" ry="52" style={{ animation: "qd-cloud-shadow 58s linear infinite" }} />
            <ellipse cx="-500" cy="776" rx="260" ry="44" style={{ animation: "qd-cloud-shadow 74s linear 22s infinite" }} />
          </g>
        )}

        {/* trees */}
        <Tree x={96} y={742} s={1.25} night={night} delay={0.4} />
        <Tree x={1346} y={750} s={1.35} night={night} delay={1.7} />
        <Tree x={238} y={716} s={0.8} night={night} delay={2.6} />
        <Tree x={1210} y={714} s={0.85} night={night} delay={0.9} />
        <Tree x={560} y={700} s={0.55} night={night} delay={3.4} />
        <Tree x={918} y={702} s={0.6} night={night} delay={2.1} />

        {/* meadow */}
        <path d="M0 786 C 300 736, 620 768, 920 786 C 1160 800, 1320 766, 1440 780 L1440 900 L0 900 Z" fill="url(#qd-meadow-day)" opacity={night ? 0 : 1} style={fade} />
        <path d="M0 786 C 300 736, 620 768, 920 786 C 1160 800, 1320 766, 1440 780 L1440 900 L0 900 Z" fill="url(#qd-meadow-night)" opacity={night ? 1 : 0} style={fade} />
        <path d="M0 786 C 300 736, 620 768, 920 786 C 1160 800, 1320 766, 1440 780" fill="none" stroke={night ? "#9db9f2" : "#ffedb5"} strokeWidth="3.5" opacity={night ? 0.3 : 0.5} style={{ transition: "stroke 1.5s ease 0.4s" }} />
        {/* gentle light/shade patches so the grass isn't one flat color */}
        <g opacity={night ? 0 : 1} style={fade}>
          <ellipse cx="330" cy="846" rx="300" ry="42" fill="#2a4d33" opacity="0.09" />
          <ellipse cx="1080" cy="862" rx="340" ry="46" fill="#2a4d33" opacity="0.08" />
          <ellipse cx="720" cy="822" rx="280" ry="34" fill="#dff2c0" opacity="0.10" />
        </g>

        {/* grass + wildflowers, breeze gusts roll through */}
        <g strokeLinecap="round" fill="none">
          {scene.blades.map((b, i) => {
            const baseY = 900 - (b.tone * 46);
            const topX = b.x + b.lean;
            const topY = baseY - b.h;
            const color = night
              ? b.tone > 0.5 ? "#4a7060" : "#2a443c"
              : b.tone > 0.5 ? "#5da355" : "#34663c";
            return (
              <g
                key={i}
                style={{
                  transformOrigin: `${b.x}px ${baseY}px`,
                  animation: i % 2 === 1
                    ? undefined
                    : quiet
                      ? `qd-sway ${b.dur + 3}s ease-in-out ${b.delay}s infinite`
                      : `qd-gust ${b.dur}s ease-in-out ${b.delay}s infinite`,
                }}
              >
                <path d={`M ${b.x} ${baseY} Q ${b.x + b.lean * 0.4} ${baseY - b.h * 0.6}, ${topX} ${topY}`} stroke={color} strokeWidth={b.flower ? 2.6 : 3.4} style={fillFade} />
                {b.flower && (
                  <g>
                    <circle cx={topX} cy={topY} r="15" fill="url(#qd-flower-glow)" stroke="none" />
                    {[0, 72, 144, 216, 288].map((a) => (
                      <circle
                        key={a}
                        cx={topX + Math.cos((a * Math.PI) / 180) * 5.2}
                        cy={topY + Math.sin((a * Math.PI) / 180) * 5.2}
                        r="4.4"
                        fill={night ? "#d9b85c" : "#f2c94c"}
                        stroke="none"
                      />
                    ))}
                    <circle cx={topX} cy={topY} r="3.2" fill={night ? "#b98a3e" : "#d99a2b"} stroke="none" />
                  </g>
                )}
              </g>
            );
          })}
        </g>

        {/* drifting seeds (day) / fireflies (night) */}
        {!quiet && (
          <g opacity={night ? 0 : 1} style={{ transition: "opacity 0.9s ease 0.2s" }}>
          {scene.seeds.map((s, i) => (
            <g key={i} style={{ animation: `qd-seed ${s.dur}s ease-in-out ${s.delay}s infinite` }} opacity="0">
              <ellipse cx={s.x} cy={s.y} rx="5" ry="2.6" fill="#fff8e2" transform={`rotate(-24 ${s.x} ${s.y})`} />
            </g>
          ))}
          </g>
        )}
        {!quiet && (
          <g opacity={night ? 1 : 0} style={{ transition: night ? "opacity 1s ease 1.4s" : "opacity 0.6s ease 0s" }}>
          {scene.fireflies.map((f, i) => (
            <circle
              key={i}
              cx={f.x}
              cy={f.y}
              r="3"
              fill="#ffe9a3"
              style={{ animation: `qd-firefly ${f.dur}s ease-in-out ${f.delay}s infinite` }}
              opacity="0"
            />
          ))}
          </g>
        )}
        <rect x="0" y="690" width="1440" height="210" fill="url(#qd-ground-day)" opacity={night ? 0 : 1} style={fade} />
        <rect x="0" y="690" width="1440" height="210" fill="url(#qd-ground-night)" opacity={night ? 1 : 0} style={fade} />
        <rect width="1440" height="900" fill="url(#qd-vignette-day)" opacity={night ? 0 : 1} style={fade} />
        <rect width="1440" height="900" fill="url(#qd-vignette-night)" opacity={night ? 1 : 0} style={fade} />
      </svg>
      {/* soft scrim so text over the scene stays readable; day/night
          layers cross-fade by opacity (gradients can't transition) */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse 88% 60% at 50% 36%, rgba(250,246,236,.4), transparent 70%), linear-gradient(180deg, rgba(30,55,80,.1), transparent 20%, transparent 82%, rgba(20,42,28,.2))",
          opacity: night ? 0 : 1,
          transition: "opacity 1.6s ease 0.4s",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse 88% 60% at 50% 36%, rgba(8,14,36,.34), transparent 70%), linear-gradient(180deg, rgba(0,0,0,.24), transparent 22%, transparent 80%, rgba(0,0,0,.34))",
          opacity: night ? 1 : 0,
          transition: "opacity 1.6s ease 0.4s",
        }}
      />
    </div>
  );
});
