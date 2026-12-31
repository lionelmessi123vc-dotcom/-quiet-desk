import { memo, useMemo, type CSSProperties } from "react";

/* Mature scene (V, 2026-12-31): 60/40 — DAY color lives only in the top
   ~40% (purple-blue -> red-orange sunset band pushed high), lower 60%
   near-black with layered ridge shadows. The sun visibly drifts and
   breathes, halo pulsing, rays shimmering. NIGHT is bright stars only
   (V likes it) with glow depth. No trees/houses/clouds/moon.
   Transform/opacity only, small animation budget for phone perf. */

function rng(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
type Star = { x: number; y: number; r: number; delay: number; dur: number };
function useStars() {
  return useMemo(() => {
    const rand = rng(20261231);
    const far: Star[] = Array.from({ length: 80 }, () => ({ x: rand() * 1440, y: rand() * 640, r: 0.7 + rand() * 0.9, delay: rand() * 6, dur: 3 + rand() * 4 }));
    const mid: Star[] = Array.from({ length: 55 }, () => ({ x: rand() * 1440, y: rand() * 580, r: 1.1 + rand() * 1.3, delay: rand() * 6, dur: 2.4 + rand() * 3.4 }));
    const near: Star[] = Array.from({ length: 14 }, () => ({ x: rand() * 1440, y: rand() * 500, r: 1.9 + rand() * 1.5, delay: rand() * 6, dur: 2 + rand() * 2.6 }));
    return { far, mid, near };
  }, []);
}

const SUN_X = 985, SUN_Y = 295; // inside the top-40% color band

export const Landscape = memo(function Landscape({ night, quiet }: { night: boolean; quiet: boolean }) {
  const stars = useStars();
  const skyNight: CSSProperties = { transition: night ? "opacity 1.7s ease 0.55s" : "opacity 1.2s ease 0s" };
  const starsFade: CSSProperties = { transition: night ? "opacity 1.2s ease 1.05s" : "opacity 0.7s ease 0s" };
  const groundFade: CSSProperties = { transition: "opacity 1.6s ease 0.35s" };
  const sunSink: CSSProperties = {
    transform: night ? "translate(-70px, 430px)" : "translate(0px, 0px)",
    transition: night ? "transform 1.9s cubic-bezier(.45,.02,.35,1) 0.05s" : "transform 1.95s cubic-bezier(.28,1.08,.4,1) 0.35s",
  };
  const rays = Array.from({ length: 12 }, (_, i) => (i * 360) / 12);

  return (
    <div aria-hidden="true" className="qd-landscape pointer-events-none fixed inset-0 overflow-hidden">
      <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          {/* DAY 60/40: color band in top ~40%, then falls to near-black */}
          <linearGradient id="qd-sky-sunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10163c" />
            <stop offset="11%" stopColor="#2a2260" />
            <stop offset="20%" stopColor="#5c2a63" />
            <stop offset="28%" stopColor="#a83a55" />
            <stop offset="34%" stopColor="#e05a33" />
            <stop offset="39%" stopColor="#ff8a3d" />
            <stop offset="43%" stopColor="#7a352f" />
            <stop offset="50%" stopColor="#1c0f22" />
            <stop offset="62%" stopColor="#080612" />
            <stop offset="100%" stopColor="#020208" />
          </linearGradient>
          <linearGradient id="qd-sky-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#01030c" />
            <stop offset="40%" stopColor="#060d24" />
            <stop offset="75%" stopColor="#0b1634" />
            <stop offset="100%" stopColor="#05081a" />
          </linearGradient>
          <radialGradient id="qd-sun-core" cx="42%" cy="36%" r="65%">
            <stop offset="0%" stopColor="#fffbe8" />
            <stop offset="38%" stopColor="#ffe9a8" />
            <stop offset="72%" stopColor="#ffb347" />
            <stop offset="100%" stopColor="#f2762e" />
          </radialGradient>
          <radialGradient id="qd-sun-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffc46b" stopOpacity="0.9" />
            <stop offset="34%" stopColor="#ff8a3d" stopOpacity="0.42" />
            <stop offset="68%" stopColor="#e05a33" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#e05a33" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="qd-sun-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
            <stop offset="60%" stopColor="#000000" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="qd-glow-fall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff8a3d" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#c44a4e" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="qd-ridge-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d1226" /><stop offset="100%" stopColor="#05040d" />
          </linearGradient>
          <linearGradient id="qd-ridge-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#120b1c" /><stop offset="100%" stopColor="#030309" />
          </linearGradient>
          <linearGradient id="qd-ridge-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#080614" /><stop offset="100%" stopColor="#010106" />
          </linearGradient>
          <linearGradient id="qd-ridge-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0a1128" /><stop offset="100%" stopColor="#01030a" />
          </linearGradient>
          <linearGradient id="qd-milky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#aebfff" stopOpacity="0" />
            <stop offset="50%" stopColor="#cdd8ff" stopOpacity="0.13" />
            <stop offset="100%" stopColor="#aebfff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="qd-vignette" cx="50%" cy="36%" r="82%">
            <stop offset="48%" stopColor="#000000" stopOpacity="0" />
            <stop offset="78%" stopColor="#000000" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.58" />
          </radialGradient>
          <radialGradient id="qd-top-shade" cx="50%" cy="0%" r="75%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.42" />
            <stop offset="60%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#qd-sky-sunset)" />
        <rect width="1440" height="900" fill="url(#qd-sky-night)" opacity={night ? 1 : 0} style={skyNight} />
        {/* milky-way depth band, night only */}
        <rect x="-300" y="60" width="2100" height="260" fill="url(#qd-milky)" transform="rotate(-16 720 200)" opacity={night ? 1 : 0} style={starsFade} />

        {/* faint early stars in the purple top */}
        <g opacity={night ? 0 : 0.4} style={{ transition: "opacity 1.2s ease 0.2s" }} fill="#e8ecff">
          {stars.far.slice(0, 30).map((s, i) => <circle key={`d${i}`} cx={s.x} cy={s.y * 0.3} r={s.r} opacity={0.65} />)}
        </g>

        {/* sun shadow/glow cast onto the dark below */}
        <ellipse cx={SUN_X} cy="430" rx="520" ry="120" fill="url(#qd-sun-shadow)" opacity={night ? 0 : 1} style={groundFade} />
        <rect x={SUN_X - 330} y="345" width="660" height="330" fill="url(#qd-glow-fall)" opacity={night ? 0 : 0.85} style={groundFade} />

        {/* SUN — visibly moving: slow drift arc + breathe + halo pulse + ray shimmer */}
        <g style={sunSink}>
          <g style={{ animation: quiet ? undefined : "qd-sun-drift 16s ease-in-out infinite alternate" }}>
            <g style={{ transformOrigin: `${SUN_X}px ${SUN_Y}px`, animation: quiet ? undefined : "qd-sun-halo-pulse 7s ease-in-out infinite" }}>
              <circle cx={SUN_X} cy={SUN_Y} r="360" fill="url(#qd-sun-halo)" opacity={night ? 0 : 0.95} style={{ transition: night ? "opacity 1.3s ease 0.8s" : "opacity 1.3s ease 0.5s" }} />
              <circle cx={SUN_X} cy={SUN_Y} r="165" fill="url(#qd-sun-halo)" opacity={night ? 0 : 1} style={{ transition: night ? "opacity 1.1s ease 0.9s" : "opacity 1.2s ease 0.55s" }} />
            </g>
            {/* shimmering rays, slowly rotating */}
            <g style={{ transformOrigin: `${SUN_X}px ${SUN_Y}px`, animation: quiet ? undefined : "qd-sun-rays 46s linear infinite" }} opacity={night ? 0 : 0.5}>
              {rays.map((a, i) => (
                <line key={a} x1={SUN_X} y1={SUN_Y - 86} x2={SUN_X} y2={SUN_Y - (i % 2 ? 128 : 158)}
                  stroke="#ffc46b" strokeWidth={i % 2 ? 3 : 5} strokeLinecap="round"
                  transform={`rotate(${a} ${SUN_X} ${SUN_Y})`}
                  style={{ animation: quiet ? undefined : `qd-ray-shimmer ${3.4 + (i % 4) * 0.7}s ease-in-out ${i * 0.32}s infinite` }} />
              ))}
            </g>
            <g style={{ transformOrigin: `${SUN_X}px ${SUN_Y}px`, animation: quiet ? undefined : "qd-sun-breathe 8s ease-in-out infinite" }}>
              <circle cx={SUN_X} cy={SUN_Y} r="66" fill="url(#qd-sun-core)" />
              <circle cx={SUN_X} cy={SUN_Y} r="66" fill="none" stroke="#ffd98a" strokeWidth="2" opacity="0.65" />
              <ellipse cx={SUN_X - 22} cy={SUN_Y - 26} rx="20" ry="13" fill="#ffffff" opacity="0.65" transform={`rotate(-24 ${SUN_X - 22} ${SUN_Y - 26})`} />
              <path d={`M ${SUN_X - 66} ${SUN_Y + 18} A 66 66 0 0 0 ${SUN_X + 66} ${SUN_Y + 18} A 78 52 0 0 1 ${SUN_X - 66} ${SUN_Y + 18} Z`} fill="#c44a1e" opacity="0.28" />
            </g>
          </g>
        </g>

        {/* NIGHT stars with glow halos */}
        <g opacity={night ? 1 : 0} style={starsFade} fill="#f2f4ff">
          {stars.far.map((s, i) => <circle key={`f${i}`} cx={s.x} cy={s.y} r={s.r} opacity={0.6} />)}
          {stars.mid.map((s, i) => (
            <g key={`m${i}`}>
              <circle cx={s.x} cy={s.y} r={s.r * 2.4} fill="#aebfff" opacity={0.12} />
              <circle cx={s.x} cy={s.y} r={s.r} opacity={0.92} />
            </g>
          ))}
          <g style={{ animation: quiet ? undefined : "qd-star-drift 52s linear infinite alternate" }}>
            {stars.near.map((s, i) => (
              <g key={`n${i}`}>
                <circle cx={s.x} cy={s.y} r={s.r * 3.4} fill="#cdd8ff" opacity={0.16} />
                <path d={`M ${s.x - s.r * 3.2} ${s.y} H ${s.x + s.r * 3.2} M ${s.x} ${s.y - s.r * 3.2} V ${s.y + s.r * 3.2}`} stroke="#e8ecff" strokeWidth="0.8" opacity="0.4" />
                <circle cx={s.x} cy={s.y} r={s.r} style={{ animation: quiet ? undefined : `qd-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite` }} />
              </g>
            ))}
          </g>
          {!quiet && (
            <g style={{ animation: "qd-shooting 26s linear 7s infinite" }}>
              <line x1="1120" y1="120" x2="1186" y2="92" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
              <line x1="1100" y1="128" x2="1186" y2="92" stroke="#aebfff" strokeWidth="5" strokeLinecap="round" opacity="0.18" />
            </g>
          )}
        </g>

        {/* layered dark ridges — the black 60%, each with rim light + cast shadow */}
        <g opacity={night ? 0 : 1} style={groundFade}>
          <path d="M0 452 C 260 408, 520 438, 780 452 C 1040 466, 1240 420, 1440 444 L1440 900 L0 900 Z" fill="url(#qd-ridge-far)" />
          <path d="M0 452 C 260 408, 520 438, 780 452 C 1040 466, 1240 420, 1440 444" fill="none" stroke="#ff9a4d" strokeWidth="2.6" opacity="0.6" />
          <path d="M0 470 C 260 428, 520 456, 780 470 C 1040 484, 1240 438, 1440 462 L1440 520 L0 520 Z" fill="#000000" opacity="0.34" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590 L1440 900 L0 900 Z" fill="url(#qd-ridge-mid)" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590" fill="none" stroke="#e85d3d" strokeWidth="2" opacity="0.34" />
          <path d="M0 618 C 300 572, 620 606, 920 620 C 1160 632, 1320 590, 1440 608 L1440 676 L0 676 Z" fill="#000000" opacity="0.4" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756 L1440 900 L0 900 Z" fill="url(#qd-ridge-near)" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756" fill="none" stroke="#a83a55" strokeWidth="1.7" opacity="0.3" />
        </g>
        <g opacity={night ? 1 : 0} style={groundFade}>
          <path d="M0 452 C 260 408, 520 438, 780 452 C 1040 466, 1240 420, 1440 444 L1440 900 L0 900 Z" fill="url(#qd-ridge-night)" />
          <path d="M0 452 C 260 408, 520 438, 780 452 C 1040 466, 1240 420, 1440 444" fill="none" stroke="#8fb0e8" strokeWidth="2.2" opacity="0.26" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590 L1440 900 L0 900 Z" fill="#04071a" opacity="0.94" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590" fill="none" stroke="#5f7fc0" strokeWidth="1.8" opacity="0.2" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756 L1440 900 L0 900 Z" fill="#010208" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756" fill="none" stroke="#3d548f" strokeWidth="1.5" opacity="0.22" />
        </g>

        <rect width="1440" height="900" fill="url(#qd-top-shade)" />
        <rect width="1440" height="900" fill="url(#qd-vignette)" />
      </svg>
      {/* grain + readability scrim (CSS only, no backdrop-filter) */}
      <div className="qd-grain absolute inset-0" />
      <div className="absolute inset-0" style={{
        background: "radial-gradient(ellipse 92% 58% at 50% 30%, rgba(6,4,20,.46), transparent 72%), linear-gradient(180deg, rgba(3,2,14,.44), transparent 22%, transparent 74%, rgba(0,0,0,.55))",
      }} />
    </div>
  );
});
