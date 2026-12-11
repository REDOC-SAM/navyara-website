/**
 * The 3D jewellery scene behind the desktop hero: a gold chain on an ivory
 * velvet bust, with a diamond ring and a bangle on a sage stand.
 *
 * Plain three.js (no React), loaded lazily: on desktop, and on phones that pass
 * the speed checks in PhoneLive. Everything it
 * needs ships with the site: models in /public/models, a studio lighting
 * environment generated in code, no CDN or HDR downloads (keeps the CSP tight).
 *
 * The camera is driven by `setProgress(0..1)`: overview, then a close-up of
 * each piece, then back out. Between stops it glides; at each stop it holds.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { stopBlend } from "./tour";

export type JewelScene = {
  /** Scroll progress through the hero, 0 (top) to 1 (end). */
  setProgress(p: number): void;
  /**
   * Loop mode (phones): show exactly frame `u` (0..1) of the pre-rendered tour
   * video, same camera path and sway, so the live scene and video match.
   */
  setLoop(u: number): void;
  /** Pointer x from -0.5 (left) to 0.5 (right), for a little parallax. */
  setPointer(x: number): void;
  /** Render at a different pixel ratio (phones drop to 1 if they struggle). */
  setPixelRatio(r: number): void;
  resize(): void;
  start(): void;
  stop(): void;
  dispose(): void;
};

const MODELS = { bust: "/models/bust.glb", ring: "/models/ring.glb", bangle: "/models/bangle.glb" };

function silkBackdrop() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(420, 330, 30, 512, 512, 820);
  gr.addColorStop(0, "#7a9a86");
  gr.addColorStop(0.45, "#3e5a4b");
  gr.addColorStop(1, "#16241c");
  g.fillStyle = gr;
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 7; i++) {
    const x = i * 170 - 120;
    const lg = g.createLinearGradient(x, 0, x + 260, 1024);
    lg.addColorStop(0, "rgba(255,255,255,0)");
    lg.addColorStop(0.5, `rgba(255,255,255,${0.035 + (i % 3) * 0.02})`);
    lg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = lg;
    g.fillRect(0, 0, 1024, 1024);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Studio the metal reflects: warm softboxes, strip lights, a dark flag. */
function studio() {
  const s = new THREE.Scene();
  const sg = new THREE.SphereGeometry(50, 48, 24);
  const top = new THREE.Color(0xf2e6cf), mid = new THREE.Color(0x9a8c74), low = new THREE.Color(0x24312a);
  const col: number[] = [];
  const c = new THREE.Color();
  const pa = sg.attributes.position;
  for (let i = 0; i < pa.count; i++) {
    const y = pa.getY(i) / 50;
    if (y > 0) c.copy(mid).lerp(top, Math.pow(y, 0.7));
    else c.copy(mid).lerp(low, Math.min(1, -y * 2.2));
    col.push(c.r, c.g, c.b);
  }
  sg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const box = (w: number, h: number, color: number, intensity: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box(18, 12, 0xfff3df, 1.5, [0, 18, 6]); // overhead softbox
  box(6, 22, 0xfff6ea, 2.1, [-16, 3, 8]); // left strip
  box(7, 22, 0xffe9c8, 1.3, [16, 3, 6]); // right strip
  box(22, 6, 0xfffaf0, 0.9, [0, 2, 20]); // front fill
  box(10, 10, 0xd6efe0, 1.0, [0, 4, -18]); // sage kicker
  box(6, 26, 0x101813, 1, [-9, 2, 14]); // dark flag for crisp edges
  return s;
}

/** Fine linen weave, used as bump and roughness on the velvet bust. */
function linen() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d")!;
  const img = x.createImageData(512, 512);
  for (let y = 0; y < 512; y++)
    for (let i = 0; i < 512; i++) {
      const warp = Math.sin(i * 1.6) * 0.5 + 0.5, weft = Math.sin(y * 1.6) * 0.5 + 0.5;
      const over = ((i >> 2) + (y >> 2)) & 1;
      const v = 150 + (over ? warp : weft) * 70 + (Math.random() - 0.5) * 40 + Math.sin(y * 0.05 + Math.sin(i * 0.02) * 3) * 10;
      const k = (y * 512 + i) * 4;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = v;
      img.data[k + 3] = 255;
    }
  x.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = 8;
  return tex;
}

/** Box-projected UVs so a texture can wrap a model that has none. */
function boxUV(geo: THREE.BufferGeometry, scale: number) {
  const p = geo.attributes.position, n = geo.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = ax >= ay && ax >= az ? [p.getZ(i), p.getY(i)] : ay >= az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u * scale;
    uv[i * 2 + 1] = v * scale;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

export type SceneOptions = {
  /** Centre the overview (phones) instead of drawing it left of the headline. */
  centred?: boolean;
  maxPixelRatio?: number;
  /**
   * Phones: skip the glow pass, render the see-through gems at half resolution
   * and use smaller shadows. Same scene and sparkle, much less GPU work.
   */
  lite?: boolean;
};

export async function createJewelScene(canvas: HTMLCanvasElement, opts: SceneOptions = {}): Promise<JewelScene> {
  const side = opts.centred ? 0 : 1;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.maxPixelRatio ?? 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  if (opts.lite) renderer.transmissionResolutionScale = 0.5;

  const scene = new THREE.Scene();
  scene.background = silkBackdrop();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = studio();
  scene.environment = pmrem.fromScene(envScene, 0.02).texture;

  const key = new THREE.DirectionalLight(0xfff0d8, 1.5);
  key.position.set(4, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(opts.lite ? 1024 : 2048);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0002;
  key.shadow.normalBias = 0.04;
  scene.add(key, new THREE.HemisphereLight(0xfff5e6, 0x1d2b23, 0.35));

  const weave = linen();
  const M: Record<string, THREE.Material> = {
    gold: new THREE.MeshPhysicalMaterial({ color: 0xeec784, metalness: 1, roughness: 0.15, envMapIntensity: 1.25 }),
    gem: new THREE.MeshPhysicalMaterial({
      color: 0xf3f5f6, roughness: 0.04, transmission: 1, thickness: 0.6, ior: 2.42, dispersion: 1.8,
      specularIntensity: 1, envMapIntensity: 2.1, flatShading: true,
    }),
    bust: new THREE.MeshPhysicalMaterial({
      color: 0xe6dccb, roughness: 0.95, sheen: 1, sheenColor: 0xfff4e2, sheenRoughness: 0.32,
      envMapIntensity: 0.4, bumpMap: weave, bumpScale: 0.6, roughnessMap: weave,
    }),
    base: new THREE.MeshPhysicalMaterial({
      color: 0x2a4337, roughness: 0.9, sheen: 0.8, sheenColor: 0x7c9c88, sheenRoughness: 0.5, envMapIntensity: 0.4,
    }),
  };

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [bust, ring, bangle] = await Promise.all(
    [MODELS.bust, MODELS.ring, MODELS.bangle].map((u) => loader.loadAsync(u).then((g) => g.scene)),
  );
  for (const root of [bust, ring, bangle])
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const k = (o.material as THREE.Material).name;
      o.material = M[k] ?? M.gold;
      o.castShadow = k !== "base";
      o.receiveShadow = true;
      if (k === "bust") boxUV(o.geometry, 0.25);
    });

  const world = new THREE.Group();
  scene.add(world);
  world.add(bust);
  const bb = new THREE.Box3().setFromObject(bust);
  const bs = bb.getSize(new THREE.Vector3());
  bust.position.sub(bb.getCenter(new THREE.Vector3()));
  const H = bs.y;
  let baseTop = -H / 2, baseR = bs.x / 2;
  let necklace: THREE.Object3D = bust;
  bust.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (o.material === M.base) {
      const b = new THREE.Box3().setFromObject(o);
      baseTop = b.max.y;
      baseR = (b.max.x - b.min.x) / 2;
    }
    if (o.material === M.gold) necklace = o;
  });

  /** Fit a piece to a size, orient it, and stand it on the stand. */
  const place = (obj: THREE.Object3D, size: number, rot: [number, number, number], x: number, z: number) => {
    const holder = new THREE.Group();
    holder.add(obj);
    obj.rotation.set(...rot);
    const s = new THREE.Box3().setFromObject(holder).getSize(new THREE.Vector3());
    holder.scale.setScalar(size / Math.max(s.x, s.y, s.z));
    const b = new THREE.Box3().setFromObject(holder);
    const c = b.getCenter(new THREE.Vector3());
    holder.position.set(x - c.x, baseTop - b.min.y, z - c.z);
    world.add(holder);
    return holder;
  };
  const ringH = place(ring, H * 0.16, [-1.27, 0, 0], -baseR * 0.6, baseR * 0.45);
  const bangleH = place(bangle, H * 0.24, [0.25, 0.6, 0], baseR * 0.58, baseR * 0.4);

  const cam = new THREE.PerspectiveCamera(28, 1, 0.01, 1000);
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const centre = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
  // Overview sits left of the headline (film offset), close-ups are centred.
  const stops = () => {
    const n = centre(necklace), rg = centre(ringH), bg = centre(bangleH);
    return [
      { pos: V3(0, H * 0.55, H * (opts.centred ? 3.5 : 3.3)), look: V3(0, -H * 0.1, 0), shift: side },
      { pos: n.clone().add(V3(H * 0.15, H * 0.12, H * 2.05)), look: n.clone().add(V3(0, -H * (opts.centred ? 0.02 : 0.06), 0)), shift: 0 },
      { pos: rg.clone().add(V3(-H * 0.2, H * 0.17, H * 0.75)), look: rg.clone().add(V3(0, H * 0.015, 0)), shift: 0 },
      { pos: bg.clone().add(V3(H * 0.2, H * 0.2, H * 0.62)), look: bg, shift: 0 },
      { pos: V3(0, H * 0.45, H * 3.2), look: V3(0, -H * 0.04, 0), shift: 0 },
    ];
  };
  const first = stops()[0];
  cam.position.copy(first.pos);
  const look = first.look.clone();
  const wantPos = cam.position.clone(), wantLook = look.clone();
  let shift = side, wantShift = side;

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, cam));
  if (!opts.lite) composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.22, 0.3, 2.4));
  composer.addPass(new OutputPass());

  let progress = 0, pointer = 0, t = 0, frame = 0, running = false;
  let loopU: number | null = null;

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  };

  const tick = () => {
    if (!running) return;
    frame = requestAnimationFrame(tick);
    if (loopU !== null) {
      // Same formulas the tour video was rendered with (ends where it starts).
      const u = loopU;
      world.rotation.y = Math.sin(u * Math.PI * 2) * 0.06;
      ringH.rotation.y = 0.5 + Math.sin(u * Math.PI * 4) * 0.3;
      world.updateMatrixWorld();
      const L = stops();
      L[L.length - 1] = L[0];
      const b = stopBlend(u, L.length);
      cam.position.lerpVectors(L[b.from].pos, L[b.to].pos, b.k);
      look.lerpVectors(L[b.from].look, L[b.to].look, b.k);
      cam.filmOffset = 0;
      cam.updateProjectionMatrix();
      cam.lookAt(look);
      composer.render();
      return;
    }
    t += 0.003;
    world.rotation.y = Math.sin(t) * 0.06 + pointer * 0.08;
    ringH.rotation.y = 0.5 + Math.sin(t * 0.8) * 0.35; // sway around its best angle, never edge-on
    world.updateMatrixWorld();
    const S = stops();
    const { from, to, k } = stopBlend(progress, S.length);
    wantPos.lerpVectors(S[from].pos, S[to].pos, k);
    wantLook.lerpVectors(S[from].look, S[to].look, k);
    wantShift = S[from].shift + (S[to].shift - S[from].shift) * k;
    cam.position.lerp(wantPos, 0.07);
    look.lerp(wantLook, 0.07);
    shift += (wantShift - shift) * 0.07;
    cam.filmOffset = shift * 7; // overview drawn left of the headline
    cam.updateProjectionMatrix();
    cam.lookAt(look);
    composer.render();
  };

  resize();
  // First frame straight away so the canvas never fades in empty.
  cam.filmOffset = side * 7;
  cam.updateProjectionMatrix();
  cam.lookAt(look);
  composer.render();

  return {
    setProgress: (p) => (progress = p),
    setLoop: (u) => (loopU = u),
    setPointer: (x) => (pointer = x),
    setPixelRatio(r) {
      renderer.setPixelRatio(r);
      composer.setPixelRatio(r);
      resize();
    },
    resize,
    start() {
      if (running) return;
      running = true;
      tick();
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      const seen = new Set<unknown>();
      const free = (root: THREE.Object3D) =>
        root.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return;
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of mats) {
            if (seen.has(m)) continue;
            seen.add(m);
            m.dispose();
          }
        });
      free(scene);
      free(envScene);
      weave.dispose();
      (scene.background as THREE.Texture).dispose();
      scene.environment?.dispose();
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
