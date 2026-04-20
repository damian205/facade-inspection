// SVG crack placeholder — procedurally drawn, looks like concrete with a crack
function CrackImage({ severity, seed = 1 }) {
  // Slight variation per seed
  const isUrgent = severity === "urgent";

  // Deterministic pseudo-random path
  function rng(s) {
    let x = Math.sin(s) * 10000;
    return x - Math.floor(x);
  }

  // Generate main crack path
  function genCrack(startX, startY, endX, endY, segments, seedOffset) {
    let path = `M ${startX} ${startY}`;
    const dx = (endX - startX) / segments;
    const dy = (endY - startY) / segments;
    for (let i = 1; i <= segments; i++) {
      const jitterX = (rng(seed + seedOffset + i * 7) - 0.5) * 24;
      const jitterY = (rng(seed + seedOffset + i * 13) - 0.5) * 24;
      path += ` L ${startX + dx * i + jitterX} ${startY + dy * i + jitterY}`;
    }
    return path;
  }

  const mainCrack = isUrgent
    ? genCrack(180, 30, 220, 370, 18, 0)
    : genCrack(60, 200, 340, 220, 14, 0);

  const branch1 = isUrgent
    ? genCrack(200, 130, 130, 180, 6, 100)
    : genCrack(180, 210, 230, 260, 5, 100);

  const branch2 = isUrgent
    ? genCrack(210, 240, 290, 280, 6, 200)
    : genCrack(240, 215, 270, 180, 4, 200);

  return (
    <svg viewBox="0 0 400 400" style={{ display: "block", width: "100%", height: "100%" }}>
      <defs>
        {/* Concrete base texture */}
        <filter id={`noise-${seed}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
          <feColorMatrix values="0 0 0 0 0.55
                                  0 0 0 0 0.52
                                  0 0 0 0 0.47
                                  0 0 0 0.35 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id={`roughen-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={seed + 5} />
          <feDisplacementMap in="SourceGraphic" scale="3" />
        </filter>
        <radialGradient id={`vignette-${seed}`} cx="50%" cy="50%" r="70%">
          <stop offset="60%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.45)" />
        </radialGradient>
        <linearGradient id={`concrete-${seed}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d4ccbc" />
          <stop offset="50%" stopColor="#b8b0a0" />
          <stop offset="100%" stopColor="#9c9484" />
        </linearGradient>
        <pattern id={`aggregate-${seed}`} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r="0.8" fill="#706a5c" opacity="0.5" />
          <circle cx="8" cy="9" r="1.1" fill="#8a8272" opacity="0.4" />
          <circle cx="10" cy="2" r="0.6" fill="#5c564a" opacity="0.6" />
        </pattern>
      </defs>

      {/* concrete base */}
      <rect width="400" height="400" fill={`url(#concrete-${seed})`} />
      <rect width="400" height="400" fill={`url(#aggregate-${seed})`} opacity="0.7" />

      {/* noise overlay */}
      <rect width="400" height="400" filter={`url(#noise-${seed})`} opacity="0.6" />

      {/* water/rust staining for urgent cracks */}
      {isUrgent && (
        <>
          <path d={mainCrack} stroke="#6b3a20" strokeWidth="18" fill="none"
                opacity="0.18" filter={`url(#roughen-${seed})`} strokeLinecap="round" />
          <path d={mainCrack} stroke="#4a2510" strokeWidth="11" fill="none"
                opacity="0.25" filter={`url(#roughen-${seed})`} strokeLinecap="round" />
        </>
      )}

      {/* crack shadow (widens shadow zone) */}
      <path d={mainCrack} stroke="#2a201a" strokeWidth={isUrgent ? 6 : 3} fill="none"
            opacity="0.55" filter={`url(#roughen-${seed})`} strokeLinecap="round" />
      <path d={branch1} stroke="#2a201a" strokeWidth={isUrgent ? 3.5 : 2} fill="none"
            opacity="0.5" filter={`url(#roughen-${seed})`} strokeLinecap="round" />
      <path d={branch2} stroke="#2a201a" strokeWidth={isUrgent ? 3 : 2} fill="none"
            opacity="0.5" filter={`url(#roughen-${seed})`} strokeLinecap="round" />

      {/* dark crack core */}
      <path d={mainCrack} stroke="#0e0a08" strokeWidth={isUrgent ? 3 : 1.4} fill="none"
            filter={`url(#roughen-${seed})`} strokeLinecap="round" />
      <path d={branch1} stroke="#0e0a08" strokeWidth={isUrgent ? 1.6 : 1} fill="none"
            filter={`url(#roughen-${seed})`} strokeLinecap="round" />
      <path d={branch2} stroke="#0e0a08" strokeWidth={isUrgent ? 1.4 : 1} fill="none"
            filter={`url(#roughen-${seed})`} strokeLinecap="round" />

      {/* efflorescence / white staining for urgent */}
      {isUrgent && (
        <path d={mainCrack} stroke="#f2ede0" strokeWidth="4" fill="none"
              opacity="0.25" filter={`url(#roughen-${seed})`} strokeLinecap="round"
              transform="translate(2,2)" />
      )}

      {/* scale indicator / ruler */}
      <g transform="translate(20, 360)">
        <rect x="0" y="0" width="100" height="18" fill="rgba(255,255,255,0.85)" stroke="#1a1a1a" strokeWidth="1" />
        <rect x="0" y="0" width="50" height="18" fill="#1a1a1a" />
        <text x="52" y="13" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#1a1a1a">50mm</text>
      </g>

      {/* timestamp overlay */}
      <g transform="translate(260, 370)">
        <rect x="-4" y="-12" width="128" height="18" fill="rgba(0,0,0,0.55)" />
        <text x="0" y="1" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#f3ead7">
          IMG_{String(seed).padStart(4,'0')} · FIELD
        </text>
      </g>

      {/* vignette */}
      <rect width="400" height="400" fill={`url(#vignette-${seed})`} />
    </svg>
  );
}

window.CrackImage = CrackImage;
