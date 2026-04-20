const { useEffect: useEffect_UI, useState: useState_UI } = React;

function Sidebar({ points, selectedId, onSelect }) {
  const urgent = points.filter(p => p.severity === "urgent");
  const minor = points.filter(p => p.severity === "minor");

  return (
    <aside style={{
      position: "absolute", left: 0, top: 0, bottom: 0, width: 320,
      background: "rgba(14,16,20,0.88)",
      backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
      borderRight: "1px solid rgba(255,255,255,0.08)",
      display: "flex", flexDirection: "column",
      color: "#e8e4dc", zIndex: 20,
    }}>
      <div style={{ padding: "22px 22px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="mono" style={{ fontSize: 10, letterSpacing: 2, color: "#8a8680", marginBottom: 6 }}>
          FACADE INSPECTION · LL11/98
        </div>
        <div style={{ fontSize: 19, fontWeight: 600, letterSpacing: -0.2, lineHeight: 1.15 }}>
          {BUILDING.name}
        </div>
        <div style={{ fontSize: 12.5, color: "#a8a399", marginTop: 4 }}>
          {BUILDING.floors} floors · {BUILDING.units} units · built {BUILDING.yearBuilt}
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 16 }}>
          <div>
            <div className="mono" style={{ fontSize: 9, letterSpacing: 1.5, color: "#8a8680" }}>URGENT</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: "#e84a3e" }}>{urgent.length}</div>
          </div>
          <div>
            <div className="mono" style={{ fontSize: 9, letterSpacing: 1.5, color: "#8a8680" }}>MINOR</div>
            <div style={{ fontSize: 22, fontWeight: 600, color: "#72c083" }}>{minor.length}</div>
          </div>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <div className="mono" style={{ fontSize: 9, letterSpacing: 1.5, color: "#8a8680" }}>LAST SCAN</div>
            <div style={{ fontSize: 12, fontWeight: 500, marginTop: 4 }}>{BUILDING.lastInspection}</div>
          </div>
        </div>
      </div>

      <div style={{ overflowY: "auto", flex: 1, padding: "6px 0 20px" }}>
        {urgent.length > 0 && <SectionHeader label="Urgent" color="#e84a3e" />}
        {urgent.map(p => <PointRow key={p.id} point={p} active={selectedId===p.id} onClick={() => onSelect(p)} />)}
        {minor.length > 0 && <SectionHeader label="Minor" color="#72c083" />}
        {minor.map(p => <PointRow key={p.id} point={p} active={selectedId===p.id} onClick={() => onSelect(p)} />)}
      </div>

      <div style={{
        padding: "14px 22px", borderTop: "1px solid rgba(255,255,255,0.08)",
        fontSize: 11, color: "#8a8680",
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <span className="mono">INSP-2026-042</span>
        <span>Drag · scroll · right-drag to pan</span>
      </div>
    </aside>
  );
}

function SectionHeader({ label, color }) {
  return (
    <div style={{ padding: "14px 22px 6px", display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />
      <span className="mono" style={{ fontSize: 10, letterSpacing: 1.8, color: "#c8c2b6", fontWeight: 600 }}>
        {label.toUpperCase()}
      </span>
    </div>
  );
}

function PointRow({ point, active, onClick }) {
  const isRed = point.severity === "urgent";
  return (
    <div className={`sidebar-item ${active ? "active" : ""}`} onClick={onClick}
         style={{
           padding: "10px 22px",
           borderLeft: `3px solid ${active ? (isRed ? "#e84a3e" : "#72c083") : "transparent"}`,
         }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <span className="mono" style={{ fontSize: 10.5, fontWeight: 600, color: "#f0ebe0" }}>{point.id}</span>
        <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{point.title}</span>
      </div>
      <div style={{ fontSize: 11.5, color: "#8a8680", marginTop: 3 }}>{point.location}</div>
    </div>
  );
}

// ============ Inspection Card — hyper-detailed, dark, engineer-grade ============
function InspectionCard({ point, onClose }) {
  if (!point) return null;
  const isUrgent = point.severity === "urgent";
  const severityColor = point.severityLabel === "CRITICAL" ? "#e84a3e" :
                        point.severityLabel === "WARNING"  ? "#f2b135" : "#72c083";

  return (
    <div style={{
      position: "absolute", right: 20, top: 20, bottom: 20,
      width: 880,
      maxWidth: "calc(100vw - 360px)",
      background: "#12110e",
      borderRadius: 10,
      boxShadow: "0 28px 72px -12px rgba(0,0,0,0.6), 0 2px 10px rgba(0,0,0,0.2)",
      border: "1px solid rgba(255,255,255,0.08)",
      display: "grid",
      gridTemplateColumns: "1.2fr 1fr",
      color: "#e8e4dc",
      overflow: "hidden",
      zIndex: 30,
      animation: "slideIn 0.28s ease-out",
    }}>
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(16px); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>

      {/* Close */}
      <button onClick={onClose} style={{
        position: "absolute", top: 14, right: 14,
        width: 32, height: 32, borderRadius: "50%",
        border: "1px solid rgba(255,255,255,0.18)",
        background: "rgba(0,0,0,0.6)",
        color: "#f2efe7", cursor: "pointer",
        fontSize: 16, lineHeight: 1, zIndex: 5,
        display: "flex", alignItems: "center", justifyContent: "center",
      }} aria-label="Close">✕</button>

      {/* Left: crack photo */}
      <div style={{ position: "relative", background: "#000", overflow: "hidden" }}>
        <img src="assets/crack-photo.png" alt="Crack photo"
             style={{
               width: "100%", height: "100%",
               objectFit: "cover", display: "block",
             }} />
        {/* corner tag */}
        <div style={{
          position: "absolute", top: 14, left: 14,
          display: "flex", gap: 6, alignItems: "center",
          background: "rgba(0,0,0,0.75)",
          padding: "6px 10px", borderRadius: 4,
          border: "1px solid rgba(255,255,255,0.1)",
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: "50%",
            background: severityColor,
            boxShadow: `0 0 10px ${severityColor}`,
          }} />
          <span className="mono" style={{
            fontSize: 10.5, color: "#f3ead7", letterSpacing: 1.5, fontWeight: 700,
          }}>
            {point.id} · {point.severityLabel}
          </span>
        </div>
        {/* bottom metadata strip */}
        <div style={{
          position: "absolute", left: 14, right: 14, bottom: 14,
          background: "rgba(0,0,0,0.72)",
          border: "1px solid rgba(255,255,255,0.1)",
          padding: "8px 12px", borderRadius: 4,
          display: "flex", justifyContent: "space-between",
          fontSize: 11,
        }}>
          <span className="mono">IMG_{point.id.replace(/\D/g,'').padStart(4,'0')} · {point.observed}</span>
          <span className="mono" style={{ color: "#72c083" }}>{point.inspector}</span>
        </div>
      </div>

      {/* Right: details */}
      <div style={{
        padding: "28px 30px 24px",
        overflowY: "auto",
        background: "linear-gradient(180deg, #18150f 0%, #0e0c08 100%)",
      }}>
        <div style={{
          fontSize: 22, fontWeight: 800, letterSpacing: 2,
          color: "#f5f0e2", marginBottom: 22,
        }}>
          CRACK DETAILS
        </div>

        {/* DIMENSIONS */}
        <Section label="DIMENSIONS:">
          <DetailLine k="Length" v={point.length} />
          <DetailLine k="Width" v={point.width} />
        </Section>

        {/* SEVERITY */}
        <div style={{
          margin: "22px 0",
          padding: "18px 22px",
          background: "rgba(30,24,12,0.6)",
          border: `2px solid ${severityColor}`,
          borderRadius: 6,
        }}>
          <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: 1, color: "#f5f0e2" }}>
            SEVERITY: <span style={{ color: severityColor }}>{point.severityLabel}</span>
          </div>
          <div style={{ fontSize: 14, color: "#d8d3c5", marginTop: 6, marginBottom: 16 }}>
            {point.severityNote}
          </div>
          <button style={{
            width: "100%",
            padding: "14px 18px",
            background: severityColor,
            border: "none", borderRadius: 4,
            fontSize: 14, fontWeight: 800, letterSpacing: 2,
            color: "#1a1710", cursor: "pointer",
            fontFamily: "Inter, sans-serif",
          }}>
            LEARN MORE
          </button>
        </div>

        {/* LOCATION DATA */}
        <Section label="LOCATION DATA">
          <DetailLine k="GPS" v={BUILDING.gps} />
          <DetailLine k="Facing" v={point.facing} />
          <DetailLine k="Floor" v={point.floorLabel} />
          <DetailLine k="Distance" v={point.distance} />
        </Section>

        {/* FIELD NOTES */}
        <div style={{ marginTop: 22 }}>
          <div className="mono" style={{
            fontSize: 11, letterSpacing: 1.8, color: "#8a8680", fontWeight: 700, marginBottom: 8,
          }}>FIELD NOTES</div>
          <div style={{ fontSize: 13.5, lineHeight: 1.55, color: "#d8d3c5" }}>
            {point.notes}
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{
        fontSize: 14, fontWeight: 800, letterSpacing: 1.5,
        color: "#c8c2b6", marginBottom: 8,
      }}>
        {label}
      </div>
      {children}
    </div>
  );
}

function DetailLine({ k, v }) {
  return (
    <div style={{ fontSize: 14.5, lineHeight: 1.7, color: "#e8e4dc" }}>
      <span style={{ color: "#a8a399" }}>{k}: </span>
      <span style={{ fontWeight: 500 }}>{v}</span>
    </div>
  );
}

function ViewControls({ onReset, autoRotate, setAutoRotate }) {
  return (
    <>
      <div style={{
        position: "absolute", top: 20, right: 20,
        display: "flex", gap: 8, zIndex: 15,
      }}>
        <button className="btn" onClick={() => setAutoRotate(!autoRotate)}>
          {autoRotate ? "⏸ Stop" : "↻ Auto-rotate"}
        </button>
        <button className="btn" onClick={onReset}>Reset view</button>
      </div>

      {/* Legend */}
      <div style={{
        position: "absolute", bottom: 20, left: 340,
        display: "flex", gap: 14,
        background: "rgba(14,16,20,0.78)",
        backdropFilter: "blur(10px)",
        padding: "10px 14px", borderRadius: 8,
        border: "1px solid rgba(255,255,255,0.1)",
        fontSize: 12, color: "#e8e4dc",
        zIndex: 15,
      }}>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{
            width: 10, height: 10, borderRadius: "50%",
            background: "#e84a3e",
            boxShadow: "0 0 0 2px rgba(255,255,255,0.9), 0 0 8px #e84a3e",
          }} />
          <span>Urgent</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span style={{
            width: 10, height: 10, borderRadius: "50%",
            background: "#4cae5c",
            boxShadow: "0 0 0 2px rgba(255,255,255,0.9), 0 0 8px #4cae5c",
          }} />
          <span>Minor</span>
        </div>
      </div>
    </>
  );
}

function TweaksPanel({ visible, tweaks, setTweaks }) {
  if (!visible) return null;
  return (
    <div style={{
      position: "absolute", right: 24, bottom: 80,
      width: 260,
      background: "#12110e", color: "#e8e4dc",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: 10,
      boxShadow: "0 16px 40px -8px rgba(0,0,0,0.5)",
      zIndex: 40, overflow: "hidden",
    }}>
      <div style={{
        padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.1)",
      }}>
        <span className="mono" style={{ fontSize: 10.5, letterSpacing: 2, fontWeight: 600 }}>TWEAKS</span>
      </div>
      <div style={{ padding: "14px 16px 18px", display: "flex", flexDirection: "column", gap: 14 }}>
        <label style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 13 }}>
          <span>Auto-rotate</span>
          <input type="checkbox" checked={tweaks.autoRotate}
                 onChange={(e) => setTweaks({ ...tweaks, autoRotate: e.target.checked })} />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
          <span style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Pulse speed</span>
            <span className="mono" style={{ color: "#8a8680" }}>{tweaks.pulseSpeed.toFixed(1)}×</span>
          </span>
          <input type="range" min="0.2" max="3" step="0.1" value={tweaks.pulseSpeed}
                 onChange={(e) => setTweaks({ ...tweaks, pulseSpeed: parseFloat(e.target.value) })} />
        </label>
      </div>
    </div>
  );
}

Object.assign(window, { Sidebar, InspectionCard, ViewControls, TweaksPanel });
