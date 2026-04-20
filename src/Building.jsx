const { useMemo } = React;

// ============ Scene containers ============
const buildingStyles = {
  scene: {
    position: "absolute",
    inset: 0,
    perspective: "3200px",
    perspectiveOrigin: "62% 50%",
    overflow: "hidden",
  },
  sky: {
    position: "absolute", inset: 0,
    background:
      "linear-gradient(180deg, #6ba0c9 0%, #9ec2db 45%, #dde5eb 78%, #d2c8b5 100%)",
    pointerEvents: "none",
  },
  contactShadow: {
    position: "absolute",
    left: "62%", top: "88%",
    width: "640px", height: "180px",
    transform: "translate(-50%, -50%) rotateX(90deg)",
    background:
      "radial-gradient(ellipse at center, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.22) 45%, rgba(0,0,0,0) 78%)",
    pointerEvents: "none",
    filter: "blur(8px)",
  },
};

// ============ Palette from reference ============
// Cream limestone, darker rusticated base, green spandrels
const PAL = {
  stoneLight: "#e8dcc4",
  stoneMid:   "#d6c7a8",
  stoneShade: "#b9a881",
  stoneDark:  "#9b8a65",
  baseStone:  "#6e6355",
  basePlinth: "#4a4237",
  spandrel:   "#6a7a6a",     // muted green panels
  spandrelDk: "#4a5a4e",
  glass:      "#3a4856",
  glassHi:    "#6d8498",
  frame:      "#2a241c",
  mortar:     "rgba(0,0,0,0.18)",
};

// ============ Floor classification ============
// Tripartite composition: base (floors 1-2), shaft (3-18), capital (19-20)
function floorRole(floor, total) {
  if (floor <= 2) return "base";
  if (floor >= total - 1) return "capital";
  if (floor === total - 2) return "arched"; // the tall arched top of the shaft
  return "shaft";
}

// ============ A single window ============
function Win({ arched = false, tall = false }) {
  return (
    <div style={{
      position: "relative",
      width: "100%",
      height: "100%",
      borderRadius: arched ? "50% 50% 4px 4px / 30% 30% 4px 4px" : 2,
      background: `linear-gradient(180deg, ${PAL.glassHi} 0%, ${PAL.glass} 65%, #1c2530 100%)`,
      border: `1.5px solid ${PAL.frame}`,
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 2px 6px rgba(255,255,255,0.12), inset 0 -3px 8px rgba(0,0,0,0.45), 0 1px 2px rgba(0,0,0,0.3)",
      overflow: "hidden",
    }}>
      {/* reflection */}
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(115deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.1) 22%, rgba(255,255,255,0) 42%)",
      }} />
      {/* horizontal muntin */}
      <div style={{
        position: "absolute", left: 0, right: 0,
        top: tall ? "30%" : "50%",
        height: 1.5, background: PAL.frame,
      }} />
      {/* vertical mullion */}
      <div style={{
        position: "absolute", top: 0, bottom: 0, left: "50%",
        width: 1.5, background: PAL.frame, transform: "translateX(-0.75px)",
      }} />
      {/* occasional warm interior glow */}
      {Math.random() < 0.08 && (
        <div style={{
          position: "absolute", inset: 2,
          background: "linear-gradient(180deg, rgba(255,220,150,0.28), rgba(255,200,120,0.1))",
          mixBlendMode: "screen",
        }} />
      )}
    </div>
  );
}

// ============ A bay (pilaster + recessed window column) ============
function Bay({ width, height, floors, floorH, pilasterW, facadeKind }) {
  // one tall recessed channel with spandrel panels between windows
  const windowAreaH = height - floorH * 2; // leaves base floors separate
  return null; // not used; we render per-floor rows instead
}

// ============ Main facade builder ============
function Facade({ face, width, height, points, selectedId, onPointClick }) {
  const floors = BUILDING.floors;
  const floorH = height / floors;
  const bays = face === "front" || face === "back" ? 7 : 5;

  // Pilaster width in px, scaled to facade width
  const pilasterW = Math.max(10, width * 0.022);
  const bayAreaW = width - pilasterW * (bays + 1);
  const bayW = bayAreaW / bays;

  // ---------- Stone background (whole facade) ----------
  const stoneBg = (
    <div style={{
      position: "absolute", inset: 0,
      background: `
        linear-gradient(180deg,
          ${PAL.stoneLight} 0%,
          ${PAL.stoneMid} 55%,
          ${PAL.stoneShade} 100%)
      `,
    }}>
      {/* subtle vertical stone joints */}
      <div style={{
        position: "absolute", inset: 0,
        background: `repeating-linear-gradient(0deg,
          transparent 0 ${floorH - 1}px,
          rgba(0,0,0,0.08) ${floorH - 1}px ${floorH}px)`,
        pointerEvents: "none",
      }} />
      {/* weathering */}
      <div style={{
        position: "absolute", inset: 0,
        background: `
          repeating-linear-gradient(180deg,
            rgba(0,0,0,0.03) 0 2px,
            transparent 2px 40px)
        `,
        mixBlendMode: "multiply",
        pointerEvents: "none",
      }} />
    </div>
  );

  // ---------- Rusticated base (floors 1-2) ----------
  const baseHeight = floorH * 2;
  const base = (
    <div style={{
      position: "absolute",
      left: 0, right: 0, bottom: 0,
      height: baseHeight,
      background: `
        linear-gradient(180deg, ${PAL.baseStone} 0%, #554a3e 55%, ${PAL.basePlinth} 100%)
      `,
      boxShadow: "inset 0 4px 0 rgba(0,0,0,0.15), inset 0 -4px 0 rgba(0,0,0,0.3)",
    }}>
      {/* rustication — horizontal courses */}
      <div style={{
        position: "absolute", inset: 0,
        background: `repeating-linear-gradient(0deg,
          transparent 0 ${floorH * 0.22}px,
          rgba(0,0,0,0.38) ${floorH * 0.22}px ${floorH * 0.22 + 1.5}px)`,
        pointerEvents: "none",
      }} />
      {/* Storefront arched openings on front only */}
      {face === "front" && (
        <div style={{
          position: "absolute",
          left: "4%", right: "4%",
          bottom: floorH * 0.12, height: floorH * 1.6,
          display: "grid",
          gridTemplateColumns: `repeat(${bays}, 1fr)`,
          gap: 6,
        }}>
          {Array.from({ length: bays }).map((_, i) => (
            <div key={i} style={{
              background: "linear-gradient(180deg, #0f1620 0%, #060a10 100%)",
              borderTopLeftRadius: "50% 40%",
              borderTopRightRadius: "50% 40%",
              border: `2px solid ${PAL.stoneShade}`,
              boxShadow: "inset 0 0 24px rgba(0,0,0,0.75), 0 0 0 1px rgba(0,0,0,0.4)",
              position: "relative",
              overflow: "hidden",
            }}>
              <div style={{
                position: "absolute", inset: 0,
                background: "linear-gradient(125deg, rgba(255,255,255,0.1) 0 2px, transparent 2px 34px)",
              }} />
            </div>
          ))}
        </div>
      )}
      {face !== "front" && (
        <div style={{
          position: "absolute",
          left: "6%", right: "6%",
          bottom: floorH * 0.2, height: floorH * 1.5,
          display: "grid",
          gridTemplateColumns: `repeat(${Math.max(3, bays - 1)}, 1fr)`,
          gap: 4,
        }}>
          {Array.from({ length: Math.max(3, bays - 1) }).map((_, i) => (
            <div key={i} style={{
              background: "#0e1218",
              border: `1.5px solid ${PAL.stoneDark}`,
              boxShadow: "inset 0 0 16px rgba(0,0,0,0.7)",
            }} />
          ))}
        </div>
      )}
      {/* Base cornice (where rustication meets shaft) */}
      <div style={{
        position: "absolute", top: -6, left: 0, right: 0, height: 8,
        background: `linear-gradient(180deg, ${PAL.stoneLight} 0%, ${PAL.stoneShade} 100%)`,
        boxShadow: "inset 0 -2px 0 rgba(0,0,0,0.35), 0 2px 3px rgba(0,0,0,0.2)",
      }} />
    </div>
  );

  // ---------- Shaft: pilasters + recessed window channels ----------
  // Shaft spans from top of base up to bottom of capital
  const capitalH = floorH * 1.3;                 // top floor + cornice
  const archedH  = floorH * 1.5;                 // tall arched row
  const shaftTop = baseHeight;                   // from bottom
  const shaftH   = height - baseHeight - capitalH - archedH;
  const shaftFloors = floors - 2 - 2;            // floors occupying shaft
  const shaftFloorH = shaftH / shaftFloors;

  const pilasters = Array.from({ length: bays + 1 }).map((_, i) => {
    const left = i * (bayW + pilasterW);
    return (
      <div key={i} style={{
        position: "absolute",
        left, bottom: baseHeight,
        width: pilasterW,
        height: shaftH + archedH,
        background: `linear-gradient(90deg,
          ${PAL.stoneShade} 0%,
          ${PAL.stoneLight} 50%,
          ${PAL.stoneShade} 100%)`,
        boxShadow: "inset 1px 0 0 rgba(255,255,255,0.15), inset -1px 0 0 rgba(0,0,0,0.3)",
      }}>
        {/* capital block on top of pilaster */}
        <div style={{
          position: "absolute", top: -4, left: -3, right: -3,
          height: 10,
          background: `linear-gradient(180deg, ${PAL.stoneLight}, ${PAL.stoneShade})`,
          boxShadow: "inset 0 -2px 0 rgba(0,0,0,0.3)",
        }} />
      </div>
    );
  });

  // Window channels (between pilasters)
  const channels = Array.from({ length: bays }).map((_, b) => {
    const left = pilasterW + b * (bayW + pilasterW);
    return (
      <div key={b} style={{
        position: "absolute",
        left, bottom: baseHeight,
        width: bayW,
        height: shaftH + archedH,
        // recessed dark background behind windows
        background: "linear-gradient(180deg, #3a3428 0%, #2a251c 100%)",
        boxShadow: "inset 2px 0 6px rgba(0,0,0,0.5), inset -2px 0 6px rgba(0,0,0,0.5)",
      }}>
        {/* Shaft floors */}
        {Array.from({ length: shaftFloors }).map((_, f) => (
          <div key={f} style={{
            position: "absolute",
            left: 3, right: 3,
            bottom: f * shaftFloorH,
            height: shaftFloorH,
          }}>
            {/* window */}
            <div style={{
              position: "absolute",
              left: 0, right: 0,
              top: "12%", height: "56%",
            }}>
              <Win tall />
            </div>
            {/* green spandrel panel below */}
            <div style={{
              position: "absolute",
              left: 0, right: 0,
              bottom: 0, height: "28%",
              background: `linear-gradient(180deg, ${PAL.spandrel} 0%, ${PAL.spandrelDk} 100%)`,
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15), inset 0 -1px 0 rgba(0,0,0,0.35)",
            }}>
              {/* panel pattern */}
              <div style={{
                position: "absolute", inset: 4,
                border: `1px solid ${PAL.spandrelDk}`,
                boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.04)",
              }} />
            </div>
          </div>
        ))}

        {/* Arched top window */}
        <div style={{
          position: "absolute",
          left: 3, right: 3,
          bottom: shaftH,
          height: archedH,
          padding: "6px 0 4px",
        }}>
          <div style={{ position: "absolute", inset: "6px 0 4px 0" }}>
            <Win arched tall />
          </div>
          {/* arch keystone */}
          <div style={{
            position: "absolute",
            left: "50%", top: -2,
            transform: "translateX(-50%)",
            width: 14, height: 12,
            background: `linear-gradient(180deg, ${PAL.stoneLight}, ${PAL.stoneShade})`,
            clipPath: "polygon(20% 0, 80% 0, 100% 100%, 0 100%)",
            zIndex: 2,
          }} />
        </div>
      </div>
    );
  });

  // ---------- Capital: top floor + cornice ----------
  const capitalTop = 0; // top of facade
  const capital = (
    <div style={{
      position: "absolute",
      left: 0, right: 0, top: 0,
      height: capitalH,
      background: `linear-gradient(180deg, ${PAL.stoneLight} 0%, ${PAL.stoneMid} 100%)`,
    }}>
      {/* Top-floor small square windows */}
      <div style={{
        position: "absolute",
        left: "4%", right: "4%",
        top: capitalH * 0.28, height: capitalH * 0.32,
        display: "grid",
        gridTemplateColumns: `repeat(${bays * 2}, 1fr)`,
        gap: 4,
      }}>
        {Array.from({ length: bays * 2 }).map((_, i) => (
          <div key={i} style={{ aspectRatio: "1 / 1.1" }}>
            <Win />
          </div>
        ))}
      </div>

      {/* Cornice */}
      <div style={{
        position: "absolute",
        left: -6, right: -6,
        bottom: 0,
        height: capitalH * 0.28,
      }}>
        {/* main cornice slab */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          height: "42%",
          background: `linear-gradient(180deg, ${PAL.stoneLight} 0%, ${PAL.stoneShade} 100%)`,
          boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.35), 0 3px 6px rgba(0,0,0,0.25)",
        }} />
        {/* bracket row */}
        <div style={{
          position: "absolute", bottom: "42%", left: 0, right: 0,
          height: "40%",
          background: `repeating-linear-gradient(90deg,
            ${PAL.stoneLight} 0 18px,
            ${PAL.stoneShade} 18px 22px,
            ${PAL.stoneDark} 22px 24px,
            ${PAL.stoneShade} 24px 28px,
            ${PAL.stoneLight} 28px 46px)`,
          boxShadow: "inset 0 -1px 0 rgba(0,0,0,0.3)",
        }} />
        {/* dentil row / blue frieze accent */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0,
          height: "18%",
          background: `repeating-linear-gradient(90deg,
            #5a6a7a 0 4px,
            #3a4a58 4px 6px)`,
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.4)",
        }} />
      </div>

      {/* Parapet cap (roofline accent blocks) */}
      <div style={{
        position: "absolute", top: -8, left: "30%", width: "40%",
        height: 14,
        background: `linear-gradient(180deg, ${PAL.stoneLight}, ${PAL.stoneMid})`,
        boxShadow: "inset 0 -2px 0 rgba(0,0,0,0.3)",
      }} />
    </div>
  );

  // ---------- Base cornice / belt course between base and shaft ----------
  const beltCourse = (
    <div style={{
      position: "absolute",
      left: -4, right: -4,
      bottom: baseHeight,
      height: 10,
      background: `linear-gradient(180deg, ${PAL.stoneLight}, ${PAL.stoneMid} 60%, ${PAL.stoneShade})`,
      boxShadow: "inset 0 -2px 0 rgba(0,0,0,0.35), 0 2px 4px rgba(0,0,0,0.25)",
      zIndex: 3,
    }} />
  );

  // ---------- Markers (project onto facade floors) ----------
  const facePoints = points.filter(p => p.face === face);

  return (
    <div style={{ position: "relative", width, height, overflow: "hidden" }}>
      {stoneBg}
      {channels}
      {pilasters}
      {base}
      {beltCourse}
      {capital}

      {/* Markers */}
      {facePoints.map(p => (
        <Marker
          key={p.id}
          point={p}
          floorH={floorH}
          selected={selectedId === p.id}
          onClick={() => onPointClick(p)}
        />
      ))}
    </div>
  );
}

function Marker({ point, floorH, selected, onClick }) {
  const bottom = (point.floor - 0.5) * floorH;
  const isRed = point.severity === "urgent";
  const color = isRed ? "#e84a3e" : "#4cae5c";
  const ring = isRed ? "rgba(232,74,62,0.55)" : "rgba(76,174,92,0.55)";

  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      style={{
        position: "absolute",
        left: `${point.x}%`,
        bottom,
        transform: "translate(-50%, 50%)",
        width: 26, height: 26,
        borderRadius: "50%",
        border: "none",
        padding: 0,
        background: "transparent",
        cursor: "pointer",
        zIndex: 10,
      }}
      aria-label={`Inspection point ${point.id}`}
    >
      <span className={`pulse ${isRed ? "pulse-red" : "pulse-green"}`} style={{
        position: "absolute", inset: 0, borderRadius: "50%", background: ring,
      }} />
      <span className={`pulse pulse-delay ${isRed ? "pulse-red" : "pulse-green"}`} style={{
        position: "absolute", inset: 0, borderRadius: "50%", background: ring,
      }} />
      <span style={{
        position: "absolute", left: "50%", top: "50%",
        transform: "translate(-50%,-50%)",
        width: selected ? 16 : 12, height: selected ? 16 : 12,
        borderRadius: "50%",
        background: color,
        boxShadow: `0 0 0 3px rgba(255,255,255,0.9), 0 0 0 ${selected ? 5 : 4}px ${color}, 0 2px 8px rgba(0,0,0,0.4)`,
        transition: "all 0.15s ease",
      }} />
    </button>
  );
}

function Roof({ width, depth }) {
  return (
    <div style={{
      width, height: depth,
      position: "relative",
      background: `linear-gradient(180deg, #3e382d 0%, #24201a 100%)`,
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", left: "22%", top: "30%",
        width: "30%", height: "36%",
        background: "linear-gradient(180deg, #7a7162 0%, #4e4739 100%)",
        border: "1px solid #1c1813",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.15)",
      }} />
      <div style={{
        position: "absolute", right: "14%", top: "18%",
        width: "20%", height: "22%",
        background: "radial-gradient(circle at 30% 30%, #8e8472 0%, #3e382d 100%)",
        borderRadius: "50%",
        boxShadow: "inset 0 2px 4px rgba(0,0,0,0.4)",
      }} />
      {/* parapet */}
      <div style={{
        position: "absolute", inset: 3,
        border: `5px solid ${PAL.stoneShade}`,
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.4)",
        pointerEvents: "none",
      }} />
    </div>
  );
}

function Building({ rotX, rotY, zoom, points, onPointClick, selectedId, autoRotate }) {
  const { width, depth, floorHeight, floors } = BUILDING;
  const height = floorHeight * floors;

  const halfW = width / 2;
  const halfD = depth / 2;

  const buildingTransform = {
    position: "absolute",
    left: "62%", top: "88%",
    width, height,
    transformStyle: "preserve-3d",
    transformOrigin: "50% 100%",
    transform: `
      translate(-50%, -100%)
      scale(${zoom})
      rotateX(${rotX}deg)
      rotateY(${rotY}deg)
    `,
    transition: autoRotate ? "none" : "transform 0.05s linear",
  };

  const faceBase = {
    position: "absolute",
    left: "50%", top: 0,
    transformStyle: "preserve-3d",
    backfaceVisibility: "hidden",
  };

  return (
    <div style={buildingStyles.scene}>
      <div style={buildingStyles.sky} />

      <div style={buildingTransform}>
        {/* Front */}
        <div style={{ ...faceBase, width, height, transform: `translateX(-50%) translateZ(${halfD}px)` }}>
          <Facade face="front" width={width} height={height}
                  points={points} onPointClick={onPointClick} selectedId={selectedId} />
        </div>
        {/* Back */}
        <div style={{ ...faceBase, width, height, transform: `translateX(-50%) translateZ(-${halfD}px) rotateY(180deg)` }}>
          <Facade face="back" width={width} height={height}
                  points={points} onPointClick={onPointClick} selectedId={selectedId} />
        </div>
        {/* Right */}
        <div style={{ ...faceBase, width: depth, height, left: "50%",
          transform: `translateX(-50%) translateX(${halfW}px) rotateY(90deg) translateZ(${depth/2}px)` }}>
          <Facade face="right" width={depth} height={height}
                  points={points} onPointClick={onPointClick} selectedId={selectedId} />
        </div>
        {/* Left */}
        <div style={{ ...faceBase, width: depth, height, left: "50%",
          transform: `translateX(-50%) translateX(-${halfW}px) rotateY(-90deg) translateZ(${depth/2}px)` }}>
          <Facade face="left" width={depth} height={height}
                  points={points} onPointClick={onPointClick} selectedId={selectedId} />
        </div>
        {/* Roof */}
        <div style={{
          position: "absolute", left: "50%", top: 0,
          width, height: depth,
          transformStyle: "preserve-3d",
          transform: `translateX(-50%) rotateX(90deg) translateZ(${depth/2}px)`,
        }}>
          <Roof width={width} depth={depth} />
        </div>
      </div>

      <div style={buildingStyles.contactShadow} />
    </div>
  );
}

Object.assign(window, { Building, Facade, Win, Marker, Roof });
