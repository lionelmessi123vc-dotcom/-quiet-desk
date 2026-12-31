import { memo, useMemo, type CSSProperties } from "react";

/* Mature scene (V, 2026-12-31): DAY is a permanent sunset — purple-blue
   sky melting into red/orange at the horizon, one glowing sun, and a
   dark silhouette ground below. No trees, houses, clouds, or grass.
   NIGHT is bright stars only — no moon. Smooth ~2.4s cross-fade with
   the sun sinking below the horizon. Transform/opacity only, small
   animation budget (~16) for phone performance. */

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Star = { x: number; y: number; r: number; delay: number; dur: number };

function useStars() {
  return useMemo(() => {
    const rand = rng(20261231);
    const far: Star[] = Array.from({ length: 70 }, () => ({ x: rand() * 1440, y: rand() * 600, r: 0.7 + rand() * 0.9, delay: rand() * 6, dur: 3 + rand() * 4 }));
    const mid: Star[] = Array.from({ length: 55 }, () => ({ x: rand() * 1440, y: rand() * 560, r: 1.1 + rand() * 1.3, delay: rand() * 6, dur: 2.4 + rand() * 3.4 }));
    const near: Star[] = Array.from({ length: 14 }, () => ({ x: rand() * 1440, y: rand() * 480, r: 1.9 + rand() * 1.5, delay: rand() * 6, dur: 2 + rand() * 2.6 }));
    return { far, mid, near };
  }, []);
}

export const Landscape = memo(function Landscape({ night, quiet }: { night: boolean; quiet: boolean }) {
  const stars = useStars();
  const skyNight: CSSProperties = { transition: night ? "opacity 1.7s ease 0.55s" : "opacity 1.2s ease 0s" };
  const starsFade: CSSProperties = { transition: night ? "opacity 1.2s ease 1.05s" : "opacity 0.7s ease 0s" };
  const groundFade: CSSProperties = { transition: "opacity 1.6s ease 0.35s" };
  const sunMove: CSSProperties = {
    transform: night ? "translate(-40px, 340px)" : "translate(0px, 0px)",
    transition: night
      ? "transform 1.9s cubic-bezier(.45,.02,.35,1) 0.05s"
      : "transform 1.95s cubic-bezier(.28,1.08,.4,1) 0.35s",
  };

  return (
    <div aria-hidden="true" className="qd-landscape pointer-events-none fixed inset-0 overflow-hidden">
      <svg className="h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          {/* DAY: sunset — purple-blue up top, red/orange at the horizon */}
          <linearGradient id="qd-sky-sunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c2450" />
            <stop offset="30%" stopColor="#3d2c68" />
            <stop offset="52%" stopColor="#7a3564" />
            <stop offset="68%" stopColor="#c44a4e" />
            <stop offset="80%" stopColor="#ef7434" />
            <stop offset="92%" stopColor="#ffb347" />
            <stop offset="100%" stopColor="#ffd98a" />
          </linearGradient>
          {/* NIGHT: deep indigo, stars only */}
          <linearGradient id="qd-sky-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#02040f" />
            <stop offset="45%" stopColor="#081026" />
            <stop offset="78%" stopColor="#101c40" />
            <stop offset="100%" stopColor="#1a2750" />
          </linearGradient>
          <radialGradient id="qd-sun-core" cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#fff6d8" />
            <stop offset="55%" stopColor="#ffd98a" />
            <stop offset="100%" stopColor="#ff9a3c" />
          </radialGradient>
          <radialGradient id="qd-sun-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffb347" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#ff7e47" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#ff7e47" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="qd-ground-sunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#241631" />
            <stop offset="38%" stopColor="#150f24" />
            <stop offset="100%" stopColor="#070510" />
          </linearGradient>
          <linearGradient id="qd-ground-night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0a1024" />
            <stop offset="40%" stopColor="#060a18" />
            <stop offset="100%" stopColor="#02030a" />
          </linearGradient>
          <radialGradient id="qd-vignette" cx="50%" cy="40%" r="80%">
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="85%" stopColor="#000000" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.34" />
          </radialGradient>
        </defs>

        {/* sky */}
        <rect width="1440" height="900" fill="url(#qd-sky-sunset)" />
        <rect width="1440" height="900" fill="url(#qd-sky-night)" opacity={night ? 1 : 0} style={skyNight} />

        {/* faint early stars in the purple top of the sunset */}
        <g opacity={night ? 0 : 0.35} style={{ transition: "opacity 1.2s ease 0.2s" }} fill="#e8ecff">
          {stars.far.slice(0, 26).map((s, i) => (
            <circle key={`d${i}`} cx={s.x} cy={s.y * 0.42} r={s.r} opacity={0.6} />
          ))}
        </g>

        {/* sun: glowing disc low over the horizon, sinks away at night */}
        <g style={sunMove}>
          <g style={{ transformOrigin: "980px 470px", animation: quiet ? undefined : "qd-sun-breathe 9s ease-in-out infinite" }}>
            <circle cx="980" cy="470" r="340" fill="url(#qd-sun-halo)" opacity={night ? 0 : 0.9} style={{ transition: night ? "opacity 1.3s ease 0.8s" : "opacity 1.3s ease 0.5s" }} />
            <circle cx="980" cy="470" r="150" fill="url(#qd-sun-halo)" opacity={night ? 0 : 1} style={{ transition: night ? "opacity 1.1s ease 0.9s" : "opacity 1.2s ease 0.55s" }} />
            <circle cx="980" cy="470" r="62" fill="url(#qd-sun-core)" />
            <circle cx="958" cy="446" r="18" fill="#ffffff" opacity="0.55" />
          </g>
        </g>

        {/* NIGHT: bright twinkling stars, nothing else */}
        <g opacity={night ? 1 : 0} style={starsFade} fill="#f2f4ff">
          {stars.far.map((s, i) => (
            <circle key={`f${i}`} cx={s.x} cy={s.y} r={s.r} opacity={0.6} />
          ))}
          {stars.mid.map((s, i) => (
            <circle key={`m${i}`} cx={s.x} cy={s.y} r={s.r} opacity={0.9} />
          ))}
          <g style={{ animation: quiet ? undefined : "qd-star-drift 52s linear infinite alternate" }}>
            {stars.near.map((s, i) => (
              <g key={`n${i}`}>
                <circle cx={s.x} cy={s.y} r={s.r * 2.6} fill="#cdd8ff" opacity={0.18} />
                <circle cx={s.x} cy={s.y} r={s.r} style={{ animation: quiet ? undefined : `qd-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite` }} />
              </g>
            ))}
          </g>
          {!quiet && (
            <g style={{ animation: "qd-shooting 26s linear 7s infinite" }}>
              <line x1="1120" y1="120" x2="1186" y2="92" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
            </g>
          )}
        </g>

        {/* dark silhouette ground — black-ish, still visible, thin rim of light */}
        <path d="M0 640 C 240 592, 480 622, 720 638 C 980 656, 1200 606, 1440 632 L1440 900 L0 900 Z" fill="url(#qd-ground-sunset)" opacity={night ? 0 : 1} style={groundFade} />
        <path d="M0 640 C 240 592, 480 622, 720 638 C 980 656, 1200 606, 1440 632 L1440 900 L0 900 Z" fill="url(#qd-ground-night)" opacity={night ? 1 : 0} style={groundFade} />
        <path
          d="M0 640 C 240 592, 480 622, 720 638 C 980 656, 1200 606, 1440 632"
          fill="none"
          stroke={night ? "#8fb0e8" : "#ffb347"}
          strokeWidth="2.4"
          opacity={night ? 0.22 : 0.55}
          style={{ transition: "stroke 1.6s ease 0.4s, opacity 1.6s ease 0.4s" }}
        />
        {/* nearer, darker ridge */}
        <path d="M0 756 C 300 712, 620 744, 920 758 C 1160 770, 1320 734, 1440 750 L1440 900 L0 900 Z" fill="#05040d" opacity={night ? 0.92 : 0.78} style={groundFade} />
        <path
          d="M0 756 C 300 712, 620 744, 920 758 C 1160 770, 1320 734, 1440 750"
          fill="none"
          stroke={night ? "#5f7fc0" : "#e85d3d"}
          strokeWidth="1.8"
          opacity={night ? 0.16 : 0.3}
          style={{ transition: "stroke 1.6s ease 0.4s, opacity 1.6s ease 0.4s" }}
        />
        <rect width="1440" height="900" fill="url(#qd-vignette)" />
      </svg>
      {/* scrim so text stays readable over the darker scene */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 62% at 50% 34%, rgba(10,8,28,.42), transparent 72%), linear-gradient(180deg, rgba(5,4,18,.38), transparent 24%, transparent 78%, rgba(0,0,0,.42))",
        }}
      />
    </div>
  );
});
