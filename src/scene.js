// Three.js scene with FBX model loading
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

class BuildingScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = this._makeSky();

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.5, 5000);
    this.camera.position.set(120, 70, 120);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    // Lights
    this.scene.add(new THREE.HemisphereLight(0xbfd6eb, 0x6a5a42, 0.6));

    const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
    sun.position.set(80, 140, 60);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -120;
    sun.shadow.camera.right = 120;
    sun.shadow.camera.top = 160;
    sun.shadow.camera.bottom = -40;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 400;
    sun.shadow.bias = -0.0003;
    sun.shadow.normalBias = 0.04;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0x7aa0c6, 0.55);
    fill.position.set(-60, 50, -30);
    this.scene.add(fill);

    // Ground
    this._addGround();

    // Placeholder box while FBX loads
    this.buildingGroup = new THREE.Group();
    this.scene.add(this.buildingGroup);

    // Bbox will be set after load
    this.buildingBox = new THREE.Box3(
      new THREE.Vector3(-20, 0, -15),
      new THREE.Vector3(20, 70, 15)
    );

    // Markers
    this.markerGroup = new THREE.Group();
    this.scene.add(this.markerGroup);
    this.markers = [];
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    // Controls
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.12;
    this.controls.minDistance = 20;
    this.controls.maxDistance = 400;
    this.controls.zoomSpeed = 2.2;
    this.controls.rotateSpeed = 0.9;
    this.controls.panSpeed = 1.2;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minPolarAngle = Math.PI * 0.15;
    this.controls.target.set(0, 35, 0);
    this.controls.enablePan = true;
    this.controls.screenSpacePanning = true;

    this._resize();
    window.addEventListener('resize', () => this._resize());

    this.clock = new THREE.Clock();
    this._loadBuilding();
    this._animate();
  }

  _makeSky() {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0,    '#3d6d9a');
    grad.addColorStop(0.35, '#7ba8cc');
    grad.addColorStop(0.65, '#c9d5dc');
    grad.addColorStop(0.85, '#d4c4a4');
    grad.addColorStop(1,    '#a89878');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    // soft cirrus
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 50; i++) {
      ctx.beginPath();
      ctx.ellipse(Math.random() * 512, 60 + Math.random() * 180,
                  30 + Math.random() * 90, 2 + Math.random() * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _addGround() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024; canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 30000; i++) {
      const v = 35 + Math.random() * 30;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 1, 1);
    }
    ctx.fillStyle = '#8a8880';
    ctx.fillRect(256, 256, 512, 512);
    ctx.strokeStyle = '#6a6860';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(256, 256 + i * 102); ctx.lineTo(768, 256 + i * 102); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(256 + i * 102, 256); ctx.lineTo(256 + i * 102, 768); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 16;
    const geom = new THREE.PlaneGeometry(800, 800);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0 });
    const plane = new THREE.Mesh(geom, mat);
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    this.scene.add(plane);
  }

  _loadBuilding() {
    const loader = new FBXLoader();
    const texLoader = new THREE.TextureLoader();
    const diffuse = texLoader.load('assets/millefiori_d.png');
    diffuse.colorSpace = THREE.SRGBColorSpace;
    diffuse.anisotropy = 16;
    const normal = texLoader.load('assets/millefiori_n.png');
    normal.anisotropy = 16;
    const spec = texLoader.load('assets/millefiori_s.png');
    spec.colorSpace = THREE.SRGBColorSpace;
    const ao = texLoader.load('assets/millefiori_a.png');

    // Show loading indicator
    const loadingEl = document.createElement('div');
    loadingEl.id = 'model-loading';
    loadingEl.style.cssText = `
      position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%);
      color: #e8e4dc; font-family: 'JetBrains Mono', monospace; font-size: 12px;
      letter-spacing: 0.08em; text-transform: uppercase; z-index: 5;
      background: rgba(10,12,16,0.72); padding: 14px 22px; border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.12); backdrop-filter: blur(8px);`;
    loadingEl.textContent = 'Loading building model…';
    document.body.appendChild(loadingEl);

    loader.load('assets/millefiori.fbx', (fbx) => {
      // Apply PBR material to every mesh
      const sharedMat = new THREE.MeshStandardMaterial({
        map: diffuse,
        normalMap: normal,
        normalScale: new THREE.Vector2(1.0, 1.0),
        aoMap: ao,
        aoMapIntensity: 1.0,
        roughnessMap: spec,
        roughness: 1.0,
        metalness: 0.0,
      });
      fbx.traverse((child) => {
        if (child.isMesh) {
          // duplicate UVs to channel 1 for aoMap
          if (child.geometry && child.geometry.attributes.uv && !child.geometry.attributes.uv2) {
            child.geometry.setAttribute('uv2', child.geometry.attributes.uv);
          }
          child.material = sharedMat;
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      // Compute bbox, scale + center
      const box = new THREE.Box3().setFromObject(fbx);
      const size = new THREE.Vector3(); box.getSize(size);
      const center = new THREE.Vector3(); box.getCenter(center);

      // Target building height ~ 70 units so scene proportions stay sane
      const targetH = 70;
      const scale = targetH / size.y;
      fbx.scale.setScalar(scale);

      // Re-compute bbox after scaling
      box.setFromObject(fbx);
      box.getSize(size);
      box.getCenter(center);

      // Sit on ground, center at origin XZ
      fbx.position.x -= center.x;
      fbx.position.z -= center.z;
      fbx.position.y -= box.min.y;

      this.buildingGroup.add(fbx);
      this.buildingModel = fbx;

      // Update stored bbox (post-placement)
      this.buildingBox = new THREE.Box3().setFromObject(fbx);

      // Position camera + target at the new building scale
      const h = this.buildingBox.max.y;
      this.controls.target.set(0, h * 0.5, 0);
      this.camera.position.set(size.x * 1.4, h * 0.75, size.z * 1.8 + size.x * 0.6);
      this.controls.update();

      // Now that geometry is real, reposition any pending markers
      if (this._pendingPoints) {
        this._buildMarkers(this._pendingPoints);
        this._pendingPoints = null;
      }

      loadingEl.remove();
    }, (xhr) => {
      if (xhr.lengthComputable) {
        const pct = Math.round((xhr.loaded / xhr.total) * 100);
        loadingEl.textContent = `Loading building model… ${pct}%`;
      }
    }, (err) => {
      console.error('FBX load failed:', err);
      loadingEl.textContent = 'Failed to load building model';
    });
  }

  _pointWorldPos(point) {
    // Snap the point onto the actual model surface using a raycast.
    const box = this.buildingBox;
    const size = new THREE.Vector3(); box.getSize(size);
    const center = new THREE.Vector3(); box.getCenter(center);
    const h = box.max.y;
    const y = (point.floor / 20) * h;
    const xFrac = point.x / 100;

    // Start from just outside the bounding box along the face normal
    let origin, dir;
    const pad = 5;
    if (point.face === 'front') {
      origin = new THREE.Vector3(center.x + (xFrac - 0.5) * size.x, y, box.max.z + pad);
      dir = new THREE.Vector3(0, 0, -1);
    } else if (point.face === 'back') {
      origin = new THREE.Vector3(center.x + (0.5 - xFrac) * size.x, y, box.min.z - pad);
      dir = new THREE.Vector3(0, 0, 1);
    } else if (point.face === 'right') {
      origin = new THREE.Vector3(box.max.x + pad, y, center.z + (0.5 - xFrac) * size.z);
      dir = new THREE.Vector3(-1, 0, 0);
    } else {
      origin = new THREE.Vector3(box.min.x - pad, y, center.z + (xFrac - 0.5) * size.z);
      dir = new THREE.Vector3(1, 0, 0);
    }

    // Raycast to building surface if model is loaded
    if (this.buildingModel) {
      this.raycaster.set(origin, dir);
      const hits = this.raycaster.intersectObject(this.buildingModel, true);
      if (hits.length > 0) {
        return { pos: hits[0].point, normal: dir.clone().negate() };
      }
    }
    // Fallback: place on bbox face
    const fallback = origin.clone().addScaledVector(dir, pad);
    return { pos: fallback, normal: dir.clone().negate() };
  }

  setPoints(points, onClick) {
    this.onMarkerClick = onClick;
    if (!this.buildingModel) {
      this._pendingPoints = points;
      return;
    }
    this._buildMarkers(points);
  }

  _buildMarkers(points) {
    this.markerGroup.clear();
    this.markers = [];
    for (const p of points) {
      const { pos, normal } = this._pointWorldPos(p);
      const isRed = p.severity === 'urgent';
      const color = isRed ? 0xe84a3e : 0x4cae5c;

      const dotGeom = new THREE.SphereGeometry(0.42, 24, 24);
      const dotMat = new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: 1.4, roughness: 0.3, metalness: 0,
      });
      const dot = new THREE.Mesh(dotGeom, dotMat);
      dot.position.copy(pos).addScaledVector(normal, 0.25);
      dot.userData.point = p;
      this.markerGroup.add(dot);

      const ringGeom = new THREE.RingGeometry(0.65, 0.8, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: 0.7, side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.position.copy(pos).addScaledVector(normal, 0.15);
      ring.lookAt(pos.clone().add(normal));
      this.markerGroup.add(ring);

      this.markers.push({ dot, ring, point: p, normal });
    }
  }

  setPointerFromEvent(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  pickMarker(event) {
    this.setPointerFromEvent(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const dots = this.markers.map(m => m.dot);
    const hits = this.raycaster.intersectObjects(dots, false);
    if (hits.length > 0) return hits[0].object.userData.point;
    return null;
  }

  focusOnPoint(point) {
    const { pos, normal } = this._pointWorldPos(point);
    const camPos = pos.clone().addScaledVector(normal, 45);
    camPos.y = Math.max(8, pos.y + 5);
    this._tweenCamera(camPos, pos.clone());
  }

  resetView() {
    const h = this.buildingBox.max.y;
    const size = new THREE.Vector3(); this.buildingBox.getSize(size);
    this._tweenCamera(
      new THREE.Vector3(size.x * 1.4, h * 0.75, size.z * 1.8 + size.x * 0.6),
      new THREE.Vector3(0, h * 0.5, 0)
    );
  }

  _tweenCamera(toPos, toTarget) {
    const fromPos = this.camera.position.clone();
    const fromTarget = this.controls.target.clone();
    const start = performance.now();
    const dur = 700;
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / dur);
      const e = t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2;
      this.camera.position.lerpVectors(fromPos, toPos, e);
      this.controls.target.lerpVectors(fromTarget, toTarget, e);
      this.controls.update();
      if (t < 1) requestAnimationFrame(tick);
    };
    tick();
  }

  setAutoRotate(v) {
    this.controls.autoRotate = v;
    this.controls.autoRotateSpeed = 0.6;
  }

  setSelected(id) {
    this.selectedId = id;
    for (const m of this.markers) {
      const isSel = m.point.id === id;
      m.dot.scale.setScalar(isSel ? 1.5 : 1);
    }
  }

  _resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _animate() {
    const t = this.clock.getElapsedTime();
    const speed = window.__TWEAKS__?.pulseSpeed || 1;
    for (const m of this.markers) {
      const phase = (t * speed * 0.8) % 1;
      const s = 1 + phase * 3;
      m.ring.scale.setScalar(s);
      m.ring.material.opacity = 0.7 * (1 - phase);
      m.dot.material.emissiveIntensity = 1.0 + 0.6 * Math.sin(t * speed * 3);
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(() => this._animate());
  }
}

window.BuildingScene = BuildingScene;
window.dispatchEvent(new Event('scene-ready'));
