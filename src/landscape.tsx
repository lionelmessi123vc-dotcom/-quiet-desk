import { memo, useMemo, type CSSProperties } from "react";

/* Mature scene (V, 2026-12-31): 60/40 — DAY color lives only in the top
   ~40% (purple-blue -> red-orange sunset band pushed high), lower 60%
   near-black with layered ridge shadows. NO SUN (V final decision):
   only a soft diffuse horizon glow where it was, fading out at night.
   NIGHT is bright stars only with glow depth. No trees/houses/clouds/moon.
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

const GLOW_X = 985; // soft horizon glow centre, inside the top-40% color band

export const Landscape = memo(function Landscape({ night, quiet }: { night: boolean; quiet: boolean }) {
  const stars = useStars();
  const skyNight: CSSProperties = { transition: night ? "opacity 1.7s ease 0.55s" : "opacity 1.2s ease 0s" };
  const starsFade: CSSProperties = { transition: night ? "opacity 1.2s ease 1.05s" : "opacity 0.7s ease 0s" };
  const groundFade: CSSProperties = { transition: "opacity 1.6s ease 0.35s" };

  return (
    <div aria-hidden="true" className="qd-landscape pointer-events-none fixed inset-0 overflow-hidden">
      <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          {/* DAY 60/40: color band in top ~40%, then falls to near-black */}
          <linearGradient id="qd-sky-sunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10163c" />
            <stop offset="2%" stopColor="#12173f" />
            <stop offset="4%" stopColor="#181a47" />
            <stop offset="6%" stopColor="#1f1d50" />
            <stop offset="8%" stopColor="#252059" />
            <stop offset="10%" stopColor="#29225f" />
            <stop offset="12%" stopColor="#2c2260" />
            <stop offset="14%" stopColor="#372461" />
            <stop offset="16%" stopColor="#472762" />
            <stop offset="18%" stopColor="#562963" />
            <stop offset="20%" stopColor="#5c2a63" />
            <stop offset="22%" stopColor="#682c61" />
            <stop offset="24%" stopColor="#82325c" />
            <stop offset="26%" stopColor="#9c3857" />
            <stop offset="28%" stopColor="#a83a55" />
            <stop offset="30%" stopColor="#b7424c" />
            <stop offset="32%" stopColor="#d1523c" />
            <stop offset="34%" stopColor="#e05a33" />
            <stop offset="36%" stopColor="#eb6b37" />
            <stop offset="38%" stopColor="#fc853c" />
            <stop offset="40%" stopColor="#ea7d3b" />
            <stop offset="42%" stopColor="#8f4231" />
            <stop offset="44%" stopColor="#75332e" />
            <stop offset="46%" stopColor="#55262a" />
            <stop offset="48%" stopColor="#2f1725" />
            <stop offset="50%" stopColor="#1c0f22" />
            <stop offset="52%" stopColor="#1b0e21" />
            <stop offset="54%" stopColor="#170d1e" />
            <stop offset="56%" stopColor="#120a1a" />
            <stop offset="58%" stopColor="#0d0816" />
            <stop offset="60%" stopColor="#090713" />
            <stop offset="62%" stopColor="#080612" />
            <stop offset="64%" stopColor="#080612" />
            <stop offset="66%" stopColor="#080612" />
            <stop offset="68%" stopColor="#080611" />
            <stop offset="70%" stopColor="#070611" />
            <stop offset="72%" stopColor="#070510" />
            <stop offset="74%" stopColor="#070510" />
            <stop offset="76%" stopColor="#06050f" />
            <stop offset="78%" stopColor="#06040e" />
            <stop offset="80%" stopColor="#05040d" />
            <stop offset="82%" stopColor="#05040d" />
            <stop offset="84%" stopColor="#04040c" />
            <stop offset="86%" stopColor="#04030b" />
            <stop offset="88%" stopColor="#03030a" />
            <stop offset="90%" stopColor="#03030a" />
            <stop offset="92%" stopColor="#030209" />
            <stop offset="94%" stopColor="#020209" />
            <stop offset="96%" stopColor="#020208" />
            <stop offset="98%" stopColor="#020208" />
            <stop offset="100%" stopColor="#020208" />
          </linearGradient>
          <linearGradient id="qd-sky-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#01030c" />
            <stop offset="2%" stopColor="#01030c" />
            <stop offset="4%" stopColor="#01030d" />
            <stop offset="6%" stopColor="#01040d" />
            <stop offset="8%" stopColor="#02040e" />
            <stop offset="10%" stopColor="#020510" />
            <stop offset="12%" stopColor="#020511" />
            <stop offset="14%" stopColor="#020613" />
            <stop offset="16%" stopColor="#030714" />
            <stop offset="18%" stopColor="#030716" />
            <stop offset="20%" stopColor="#040818" />
            <stop offset="22%" stopColor="#04091a" />
            <stop offset="24%" stopColor="#04091c" />
            <stop offset="26%" stopColor="#050a1d" />
            <stop offset="28%" stopColor="#050b1f" />
            <stop offset="30%" stopColor="#050b20" />
            <stop offset="32%" stopColor="#050c22" />
            <stop offset="34%" stopColor="#060c23" />
            <stop offset="36%" stopColor="#060d23" />
            <stop offset="38%" stopColor="#060d24" />
            <stop offset="40%" stopColor="#060d24" />
            <stop offset="42%" stopColor="#060d24" />
            <stop offset="44%" stopColor="#060d25" />
            <stop offset="46%" stopColor="#060e25" />
            <stop offset="48%" stopColor="#070e26" />
            <stop offset="50%" stopColor="#070f27" />
            <stop offset="52%" stopColor="#070f28" />
            <stop offset="54%" stopColor="#08102a" />
            <stop offset="56%" stopColor="#08112b" />
            <stop offset="58%" stopColor="#09122c" />
            <stop offset="60%" stopColor="#09122e" />
            <stop offset="62%" stopColor="#09132f" />
            <stop offset="64%" stopColor="#0a1430" />
            <stop offset="66%" stopColor="#0a1531" />
            <stop offset="68%" stopColor="#0a1532" />
            <stop offset="70%" stopColor="#0b1633" />
            <stop offset="72%" stopColor="#0b1634" />
            <stop offset="74%" stopColor="#0b1634" />
            <stop offset="76%" stopColor="#0b1634" />
            <stop offset="78%" stopColor="#0b1533" />
            <stop offset="80%" stopColor="#0a1531" />
            <stop offset="82%" stopColor="#0a132f" />
            <stop offset="84%" stopColor="#09122c" />
            <stop offset="86%" stopColor="#091029" />
            <stop offset="88%" stopColor="#080f26" />
            <stop offset="90%" stopColor="#070d23" />
            <stop offset="92%" stopColor="#060b20" />
            <stop offset="94%" stopColor="#060a1e" />
            <stop offset="96%" stopColor="#05091c" />
            <stop offset="98%" stopColor="#05081a" />
            <stop offset="100%" stopColor="#05081a" />
          </linearGradient>
          <radialGradient id="qd-horizon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffc46b" stopOpacity="0.9" />
            <stop offset="5%" stopColor="#ffc46b" stopOpacity="0.896" />
            <stop offset="10%" stopColor="#ffc46b" stopOpacity="0.882" />
            <stop offset="15%" stopColor="#ffc46b" stopOpacity="0.861" />
            <stop offset="20%" stopColor="#ffc46b" stopOpacity="0.831" />
            <stop offset="25%" stopColor="#ffc46b" stopOpacity="0.793" />
            <stop offset="30%" stopColor="#ff8a3d" stopOpacity="0.748" />
            <stop offset="35%" stopColor="#ff8a3d" stopOpacity="0.697" />
            <stop offset="40%" stopColor="#ff8a3d" stopOpacity="0.641" />
            <stop offset="45%" stopColor="#ff8a3d" stopOpacity="0.581" />
            <stop offset="50%" stopColor="#ff8a3d" stopOpacity="0.517" />
            <stop offset="55%" stopColor="#ff8a3d" stopOpacity="0.451" />
            <stop offset="60%" stopColor="#ff8a3d" stopOpacity="0.385" />
            <stop offset="65%" stopColor="#e05a33" stopOpacity="0.319" />
            <stop offset="70%" stopColor="#e05a33" stopOpacity="0.254" />
            <stop offset="75%" stopColor="#e05a33" stopOpacity="0.194" />
            <stop offset="80%" stopColor="#e05a33" stopOpacity="0.137" />
            <stop offset="85%" stopColor="#e05a33" stopOpacity="0.088" />
            <stop offset="90%" stopColor="#e05a33" stopOpacity="0.046" />
            <stop offset="95%" stopColor="#e05a33" stopOpacity="0.015" />
            <stop offset="100%" stopColor="#e05a33" stopOpacity="0.0" />
          </radialGradient>
          <radialGradient id="qd-glow-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.55" />
            <stop offset="10%" stopColor="#000000" stopOpacity="0.47" />
            <stop offset="20%" stopColor="#000000" stopOpacity="0.394" />
            <stop offset="30%" stopColor="#000000" stopOpacity="0.322" />
            <stop offset="40%" stopColor="#000000" stopOpacity="0.256" />
            <stop offset="50%" stopColor="#000000" stopOpacity="0.194" />
            <stop offset="60%" stopColor="#000000" stopOpacity="0.139" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.09" />
            <stop offset="80%" stopColor="#000000" stopOpacity="0.049" />
            <stop offset="90%" stopColor="#000000" stopOpacity="0.017" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.0" />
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
          <linearGradient id="qd-ridge-shadow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.38" />
            <stop offset="45%" stopColor="#000000" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>
          <filter id="qd-soft-6" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
          <filter id="qd-soft-14" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="14" /></filter>
          <filter id="qd-dither"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        </defs>

        <rect width="1440" height="900" fill="url(#qd-sky-sunset)" />
        <rect width="1440" height="900" fill="url(#qd-sky-night)" opacity={night ? 1 : 0} style={skyNight} />
        {/* milky-way depth band, night only */}
        <rect x="-300" y="60" width="2100" height="260" fill="url(#qd-milky)" transform="rotate(-16 720 200)" opacity={night ? 1 : 0} style={starsFade} />

        {/* faint early stars in the purple top */}
        <g opacity={night ? 0 : 0.4} style={{ transition: "opacity 1.2s ease 0.2s" }} fill="#e8ecff">
          {stars.far.slice(0, 30).map((s, i) => <circle key={`d${i}`} cx={s.x} cy={s.y * 0.3} r={s.r} opacity={0.65} />)}
        </g>

        {/* soft horizon glow + shadow cast onto the dark below (no sun) */}
        <ellipse cx={GLOW_X} cy="430" rx="520" ry="120" fill="url(#qd-glow-shadow)" opacity={night ? 0 : 1} style={groundFade} />
        <rect x={GLOW_X - 330} y="345" width="660" height="330" fill="url(#qd-glow-fall)" opacity={night ? 0 : 0.85} style={groundFade} />

        {/* NO SUN — just a wide, soft horizon glow so the sunset still reads.
            It breathes very slowly and fades away at night. */}
        <g opacity={night ? 0 : 1} style={{ transition: night ? "opacity 1.6s ease 0.35s" : "opacity 1.5s ease 0.3s" }}>
          <ellipse cx={GLOW_X} cy="352" rx="560" ry="150" fill="url(#qd-horizon-glow)" opacity="0.75"
            style={{ transformOrigin: `${GLOW_X}px 352px`, animation: quiet ? undefined : "qd-glow-breathe 11s ease-in-out infinite" }} />
          <ellipse cx={GLOW_X} cy="368" rx="330" ry="82" fill="url(#qd-horizon-glow)" opacity="0.9"
            style={{ transformOrigin: `${GLOW_X}px 368px`, animation: quiet ? undefined : "qd-glow-breathe 8s ease-in-out infinite reverse" }} />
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
          <path d="M0 452 C 260 408, 520 438, 780 452 C 1040 466, 1240 420, 1440 444" fill="none" stroke="#ff9a4d" strokeWidth="7" filter="url(#qd-soft-6)" opacity="0.33" />
          <path d="M0 452 C 260 408, 520 438, 780 452 C 1040 466, 1240 420, 1440 444" fill="none" stroke="#ff9a4d" strokeWidth="2.6" opacity="0.6" />
          <path d="M0 470 C 260 428, 520 456, 780 470 C 1040 484, 1240 438, 1440 462 L1440 640 L0 640 Z" fill="url(#qd-ridge-shadow)" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590 L1440 900 L0 900 Z" fill="url(#qd-ridge-mid)" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590" fill="none" stroke="#e85d3d" strokeWidth="6" filter="url(#qd-soft-6)" opacity="0.19" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590" fill="none" stroke="#e85d3d" strokeWidth="2" opacity="0.34" />
          <path d="M0 618 C 300 572, 620 606, 920 620 C 1160 632, 1320 590, 1440 608 L1440 800 L0 800 Z" fill="url(#qd-ridge-shadow)" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756 L1440 900 L0 900 Z" fill="url(#qd-ridge-near)" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756" fill="none" stroke="#a83a55" strokeWidth="5" filter="url(#qd-soft-6)" opacity="0.17" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756" fill="none" stroke="#a83a55" strokeWidth="1.7" opacity="0.3" />
        </g>
        <g opacity={night ? 1 : 0} style={groundFade}>
          <path d="M0 452 C 260 408, 520 438, 780 452 C 1040 466, 1240 420, 1440 444 L1440 900 L0 900 Z" fill="url(#qd-ridge-night)" />
          <path d="M0 452 C 260 408, 520 438, 780 452 C 1040 466, 1240 420, 1440 444" fill="none" stroke="#8fb0e8" strokeWidth="6" filter="url(#qd-soft-6)" opacity="0.14" />
          <path d="M0 452 C 260 408, 520 438, 780 452 C 1040 466, 1240 420, 1440 444" fill="none" stroke="#8fb0e8" strokeWidth="2.2" opacity="0.26" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590 L1440 900 L0 900 Z" fill="#04071a" opacity="0.94" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590" fill="none" stroke="#5f7fc0" strokeWidth="5" filter="url(#qd-soft-6)" opacity="0.11" />
          <path d="M0 600 C 300 552, 620 588, 920 602 C 1160 614, 1320 572, 1440 590" fill="none" stroke="#5f7fc0" strokeWidth="1.8" opacity="0.2" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756 L1440 900 L0 900 Z" fill="#010208" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756" fill="none" stroke="#3d548f" strokeWidth="5" filter="url(#qd-soft-6)" opacity="0.12" />
          <path d="M0 762 C 320 718, 680 752, 1000 766 C 1200 776, 1340 742, 1440 756" fill="none" stroke="#3d548f" strokeWidth="1.5" opacity="0.22" />
        </g>

        <rect width="1440" height="900" fill="url(#qd-top-shade)" />
        <rect width="1440" height="900" fill="url(#qd-vignette)" />
        <rect width="1440" height="900" filter="url(#qd-dither)" opacity="0.05" />
      </svg>
      {/* grain + readability scrim (CSS only, no backdrop-filter) */}
      <div className="qd-grain absolute inset-0" />
      <div className="absolute inset-0" style={{
        background: "radial-gradient(ellipse 92% 58% at 50% 30%, rgba(6,4,20,.46), transparent 72%), linear-gradient(180deg, rgba(3,2,14,.44), transparent 22%, transparent 74%, rgba(0,0,0,.55))",
      }} />
    </div>
  );
});
