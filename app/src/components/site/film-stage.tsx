import { useEffect, useRef } from "react";
import type * as Three from "three";

export type FilmKind = "vinyl" | "ppf" | "colorppf" | "partial";

type ThreeModule = typeof Three;
type Layer = { mesh: Three.Object3D; base: number; lift: number };

/** One small 3D scene: a paint panel with film layers that lift off it. Drag to spin. */
export function FilmStage({ kind, label }: { kind: FilmKind; label: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let dispose: (() => void) | undefined;
    let dead = false;
    void Promise.all([
      import("three"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
    ])
      .then(([THREE, env]) => {
        if (dead) return;
        dispose = build(THREE, env.RoomEnvironment, host, kind);
        host.dataset.state = "live";
      })
      .catch(() => {
        host.dataset.state = "flat";
      });
    return () => {
      dead = true;
      dispose?.();
    };
  }, [kind]);

  return <div aria-label={label} className="bm-film" ref={hostRef} role="img" />;
}

function build(
  THREE: ThreeModule,
  RoomEnvironment: new () => Three.Scene,
  host: HTMLElement,
  kind: FilmKind,
) {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envMap;
  scene.environmentIntensity = 0.32;
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(3, 6, 2);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(28, 1.5, 0.1, 60);
  const rig = new THREE.Group();
  scene.add(rig);

  const slab = (w: number, d: number, h: number, r: number, material: Three.Material) => {
    const x = -w / 2;
    const y = -d / 2;
    const shape = new THREE.Shape();
    shape.moveTo(x + r, y);
    shape.lineTo(x + w - r, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + r);
    shape.lineTo(x + w, y + d - r);
    shape.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    shape.lineTo(x + r, y + d);
    shape.quadraticCurveTo(x, y + d, x, y + d - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);
    const bevel = Math.min(h * 0.35, 0.02);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: bevel,
      bevelThickness: bevel,
      curveSegments: 14,
      depth: h,
    });
    geometry.rotateX(-Math.PI / 2);
    geometry.center();
    return new THREE.Mesh(geometry, material);
  };
  const paint = (color: string, metalness = 0) =>
    new THREE.MeshPhysicalMaterial({
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      color,
      metalness,
      roughness: 0.38,
    });
  const film = (color: string, roughness = 0.26) =>
    new THREE.MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.05, color, roughness });

  const layers: Layer[] = [];
  const add = (mesh: Three.Object3D, base: number, lift = 0) => {
    mesh.position.y = base;
    rig.add(mesh);
    layers.push({ base, lift, mesh });
    return mesh;
  };
  const chips: { mesh: Three.Mesh; phase: number; x: number; z: number }[] = [];
  const W = 3;
  const D = 2;
  const top = 0.07;

  if (kind === "vinyl") {
    add(slab(W, D, 0.14, 0.2, paint("#a9adb3", 0.7)), 0);
    add(slab(W, D, 0.035, 0.2, film("#efd402")), top + 0.03, 0.8);
  } else if (kind === "ppf") {
    add(slab(W, D, 0.14, 0.2, paint("#b5121b")), 0);
    const clear = new THREE.MeshPhysicalMaterial({
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      color: "#ffffff",
      depthWrite: false,
      envMapIntensity: 5,
      opacity: 0.2,
      roughness: 0.04,
      transparent: true,
    });
    add(slab(W, D, 0.07, 0.2, clear), top + 0.05, 0.8);
    const stone = new THREE.MeshStandardMaterial({ color: "#a3a3a3", roughness: 0.9 });
    const spots: [number, number][] = [
      [-0.9, -0.4],
      [-0.2, 0.45],
      [0.5, -0.2],
      [1.0, 0.5],
      [0.1, -0.6],
    ];
    spots.forEach(([x, z], i) => {
      const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05 + (i % 2) * 0.015, 0), stone);
      rig.add(mesh);
      chips.push({ mesh, phase: i / spots.length, x, z });
    });
  } else if (kind === "colorppf") {
    add(slab(W, D, 0.14, 0.2, paint("#a9adb3", 0.7)), 0);
    add(slab(W, D, 0.12, 0.2, film("#01a1ac", 0.2)), top + 0.07, 0.8);
  } else {
    add(slab(W, D, 0.14, 0.2, paint("#2b2d33")), 0);
    const red = film("#ce1b03");
    add(slab(1.7, 0.24, 0.03, 0.02, red), top + 0.03, 0.6).position.set(-0.6, 0, -0.22);
    add(slab(1.7, 0.24, 0.03, 0.02, red), top + 0.03, 0.6).position.set(-0.6, 0, 0.22);
    // dashed outline of a single panel (roof or hood) that could take film on its own
    const dash = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
    const outline = new THREE.Group();
    const w = 0.95;
    const d = 1.6;
    for (let k = 0; k < 9; k++) {
      for (const z of [-d / 2, d / 2]) {
        if (k < 6) {
          const piece = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.04), dash);
          piece.position.set(-w / 2 + 0.07 + k * 0.162, 0, z);
          outline.add(piece);
        }
      }
      for (const x of [-w / 2, w / 2]) {
        const piece = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.1), dash);
        piece.position.set(x, 0, -d / 2 + 0.1 + k * 0.175);
        outline.add(piece);
      }
    }
    outline.position.set(0.88, top + 0.012, 0);
    rig.add(outline);
  }

  // soft contact shadow under the panel
  const dot = document.createElement("canvas");
  dot.width = dot.height = 128;
  const ctx = dot.getContext("2d");
  if (ctx) {
    const fade = ctx.createRadialGradient(64, 64, 6, 64, 64, 64);
    fade.addColorStop(0, "rgba(0,0,0,0.6)");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 128, 128);
  }
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 4.2),
    new THREE.MeshBasicMaterial({
      depthWrite: false,
      map: new THREE.CanvasTexture(dot),
      transparent: true,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.2;
  rig.add(shadow);

  let yaw = 0;
  let pitch = 0;
  let explode = 0;
  let explodeTarget = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let visible = false;
  let frame = 0;
  const started = performance.now();

  const size = () => {
    const w = Math.max(host.clientWidth, 1);
    const h = Math.max(host.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const pull = Math.min(Math.max(1.5 / camera.aspect, 1), 1.6);
    camera.position.set(3.9 * pull, 3.7 * pull, 5.3 * pull);
    camera.lookAt(0, 0.3, 0);
    camera.updateProjectionMatrix();
  };

  const draw = () => {
    const t = calm ? 0 : (performance.now() - started) / 1000;
    if (!dragging) {
      yaw *= 0.985;
      pitch *= 0.97;
    }
    explode += (explodeTarget - explode) * 0.08;
    rig.rotation.y = yaw + Math.sin(t * 0.45) * 0.16;
    rig.rotation.x = pitch;
    const breathe = calm ? 0 : Math.sin(t * 0.9) * 0.04;
    for (const layer of layers) {
      if (layer.lift)
        layer.mesh.position.y = layer.base + layer.lift * (0.5 + 0.5 * explode) + breathe;
    }
    if (chips.length) {
      const surface = layers[1].mesh.position.y + 0.07;
      for (const chip of chips) {
        const p = (t * 0.55 + chip.phase) % 1;
        const fall = p < 0.4;
        const u = fall ? p / 0.4 : (p - 0.4) / 0.6;
        chip.mesh.position.set(
          chip.x - (fall ? (1 - u) * 0.9 : -u * 0.7),
          fall
            ? surface + (1 - u * u) * 1.7
            : surface + Math.sin(u * Math.PI) * 0.6 * (1 - u * 0.4),
          chip.z,
        );
        chip.mesh.scale.setScalar(fall ? 1 : 1 - u * 0.85);
        chip.mesh.rotation.set(t * 3 + chip.phase * 6, t * 2, 0);
      }
    }
    renderer.render(scene, camera);
  };
  const loop = () => {
    draw();
    frame = visible ? window.requestAnimationFrame(loop) : 0;
  };

  const down = (event: PointerEvent) => {
    dragging = true;
    explodeTarget = 1;
    lastX = event.clientX;
    lastY = event.clientY;
    host.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    if (!dragging) return;
    yaw = Math.min(Math.max(yaw + (event.clientX - lastX) * 0.009, -1.1), 1.1);
    pitch = Math.min(Math.max(pitch + (event.clientY - lastY) * 0.004, -0.22), 0.3);
    lastX = event.clientX;
    lastY = event.clientY;
  };
  const up = (event: PointerEvent) => {
    dragging = false;
    if (event.pointerType !== "mouse") explodeTarget = 0;
  };
  const enter = () => (explodeTarget = 1);
  const leave = () => {
    if (!dragging) explodeTarget = 0;
  };
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  host.addEventListener("pointerenter", enter);
  host.addEventListener("pointerleave", leave);

  const resize = new ResizeObserver(() => {
    size();
    draw();
  });
  resize.observe(host);
  const watch = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = window.requestAnimationFrame(loop);
    },
    { rootMargin: "120px" },
  );
  watch.observe(host);
  size();
  draw();

  return () => {
    visible = false;
    window.cancelAnimationFrame(frame);
    resize.disconnect();
    watch.disconnect();
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerup", up);
    host.removeEventListener("pointercancel", up);
    host.removeEventListener("pointerenter", enter);
    host.removeEventListener("pointerleave", leave);
    scene.traverse((node) => {
      const mesh = node as Three.Mesh;
      mesh.geometry?.dispose();
      const material = mesh.material;
      if (Array.isArray(material)) material.forEach((m) => m.dispose());
      else material?.dispose();
    });
    envMap.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
