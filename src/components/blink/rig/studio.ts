import * as THREE from "three";
import { loadModel } from "./model";
import { Puppet } from "./puppet";

/* Light, camera and clothes. scripts/mascot/frames.mjs takes the still pictures
   in this same studio, so nothing changes when the live one takes over. */

/** The part of the square picture to draw, as fractions of its side. */
export type View = { x: number; y: number; size: number };

/** His hoodie takes on its colour a year at a time. */
const GROWN = [0, 0, 0.3, 0.55, 0.8, 1];
const PALE = new THREE.Color("#e4dece");

export const createStudio = async (canvas: HTMLCanvasElement) => {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  const model = await loadModel();
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(17.2, 1, 20, 120);
  camera.position.set(2.5, 13.5, 66);
  camera.lookAt(0, 9.22, 0);

  /* ---------- A room with a big window on the left ---------- */
  const room = new THREE.Scene();
  const panel = (color: string, power: number, size: [number, number], at: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(...size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(50), new THREE.MeshBasicMaterial({ color: "#8f8d88", side: THREE.BackSide })));
  panel("#fff2df", 9, [14, 22], [-22, 14, 16]);
  panel("#fff2df", 5, [5, 22], [-10, 16, 26]);
  panel("#e8f1ff", 3, [26, 26], [0, 30, 0]);
  panel("#ffffff", 2.2, [8, 26], [26, 6, 6]);
  panel("#dcd6cb", 1, [60, 60], [0, -14, 0]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, 0.02).texture;
  scene.environmentIntensity = 1.05;
  pmrem.dispose();

  const light = (color: string, power: number, at: [number, number, number]) => {
    const l = new THREE.DirectionalLight(color, power);
    l.position.set(...at);
    l.target.position.set(0, 6, 0);
    scene.add(l, l.target);
    return l;
  };
  const sun = light("#fff1e0", 1.75, [-78, 81, 69]);
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 15, bottom: -13, near: 90, far: 170 });
  /* From behind, so that dark hair stands out on dark pages. */
  light("#ffffff", 2.6, [-60, 50, -50]);
  light("#ffffff", 2.2, [70, 50, -40]);
  light("#ffffff", 0.7, [20, 50, 90]);

  /* ---------- Clothes, from the page's own colours ---------- */
  const wardrobe = { hoodie: new THREE.Color(), trim: new THREE.Color(), trousers: new THREE.Color(), wheel: new THREE.Color() };
  /** Read the colours again, after the palette has changed. */
  const shop = () => {
    const css = getComputedStyle(document.documentElement);
    for (const [name, color] of Object.entries(wardrobe)) color.set(css.getPropertyValue(`--${name}`).trim());
  };
  shop();

  const puppets: Puppet[] = [];
  const hire = () => {
    const puppet = new Puppet(model);
    scene.add(puppet.body.root);
    puppets.push(puppet);
    return puppet;
  };
  const goal = new THREE.Color();
  /** `ease` from 0 to 1: how much of the way to go now. */
  const dress = ({ body: { clothes } }: Puppet, stage: number, ease = 1) => {
    const k = GROWN[stage] ?? 1;
    clothes.hoodie.color.lerp(goal.lerpColors(PALE, wardrobe.hoodie, k), ease);
    clothes.trousers.color.lerp(wardrobe.trousers, ease);
    clothes.wheel.color.lerp(wardrobe.wheel, ease);
    clothes.trim.color.lerp(goal.lerpColors(PALE, wardrobe.trim, Math.min(1, k * 0.9 + 0.1)), ease);
  };

  /* ---------- Drawing one of them, `side` pixels square ---------- */
  let widest = 0;
  const render = (puppet: Puppet, side: number, view: View) => {
    if (side > widest) { widest = side; renderer.setSize(side, side, false); }
    renderer.setViewport(0, 0, side, side);
    camera.setViewOffset(1, 1, view.x, view.y, view.size, view.size);
    for (const p of puppets) p.body.root.visible = p === puppet;
    renderer.render(scene, camera);
    return { x: 0, y: widest - side }; // where the picture is on the canvas
  };

  const warmUp = () => renderer.compileAsync(scene, camera);
  return { hire, shop, dress, render, warmUp, dispose: () => renderer.dispose() };
};
export type Studio = Awaited<ReturnType<typeof createStudio>>;
