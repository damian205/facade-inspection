const { useState, useEffect, useRef, useCallback } = React;

function App() {
  const [selected, setSelected] = useState(null);
  const [tweaks, setTweaks] = useState(window.__TWEAKS__);
  const [tweaksVisible, setTweaksVisible] = useState(false);
  const sceneRef = useRef(null);
  const [sceneReady, setSceneReady] = useState(false);

  // Initialize the Three.js scene once
  useEffect(() => {
    if (!window.BuildingScene) {
      const handler = () => init();
      window.addEventListener('scene-ready', handler);
      return () => window.removeEventListener('scene-ready', handler);
    }
    init();

    function init() {
      const canvas = document.getElementById('canvas3d');
      const scene = new window.BuildingScene(canvas);
      sceneRef.current = scene;
      scene.setPoints(POINTS, (p) => setSelected(p));
      setSceneReady(true);

      // Click handling
      let downX = 0, downY = 0;
      canvas.addEventListener('pointerdown', (e) => {
        downX = e.clientX; downY = e.clientY;
      });
      canvas.addEventListener('pointerup', (e) => {
        // Treat as click only if pointer barely moved
        if (Math.abs(e.clientX - downX) < 5 && Math.abs(e.clientY - downY) < 5) {
          const p = scene.pickMarker(e);
          if (p) {
            setSelected(p);
            scene.focusOnPoint(p);
          }
        }
      });
    }
  }, []);

  useEffect(() => {
    if (sceneRef.current) sceneRef.current.setSelected(selected?.id);
  }, [selected]);

  useEffect(() => {
    if (sceneRef.current) sceneRef.current.setAutoRotate(tweaks.autoRotate);
  }, [tweaks.autoRotate, sceneReady]);

  // Host edit-mode protocol
  useEffect(() => {
    const onMsg = (ev) => {
      if (ev.data?.type === "__activate_edit_mode") setTweaksVisible(true);
      if (ev.data?.type === "__deactivate_edit_mode") setTweaksVisible(false);
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "__edit_mode_available" }, "*");
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const updateTweaks = (next) => {
    setTweaks(next);
    window.__TWEAKS__ = next;
    window.parent.postMessage({ type: "__edit_mode_set_keys", edits: next }, "*");
  };

  const handleSelect = (p) => {
    setSelected(p);
    if (sceneRef.current) sceneRef.current.focusOnPoint(p);
  };

  const handleReset = () => {
    if (sceneRef.current) sceneRef.current.resetView();
  };

  return (
    <>
      <Sidebar points={POINTS} selectedId={selected?.id} onSelect={handleSelect} />
      <ViewControls
        onReset={handleReset}
        autoRotate={tweaks.autoRotate}
        setAutoRotate={(v) => updateTweaks({ ...tweaks, autoRotate: v })}
      />
      {selected && <InspectionCard point={selected} onClose={() => setSelected(null)} />}
      <TweaksPanel visible={tweaksVisible} tweaks={tweaks} setTweaks={updateTweaks} />
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
