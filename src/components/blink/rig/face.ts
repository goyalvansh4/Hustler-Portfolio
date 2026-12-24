import * as THREE from "three";
import type { Model } from "./model";

/* Eyes with real lids, eyebrows and a mouth. An expression is a handful of numbers
   on springs, so one melts into the next. */
export type Look = "rest" | "happy" | "wide" | "bliss" | "squint" | "sleepy" | "dizzy" | "proud" | "say" | "cool";

const REST = {
  lid: 0.2, // upper lid: 0 open, 1 down to the middle of the eye
  under: 0.1, // lower lid, the same way: what makes a smile reach the eyes
  slant: 0,
  brow: 0, // up or down
  frown: 0, // > 0 worried, < 0 determined
  cock: 0, // one eyebrow higher than the other
  pupil: 1,
  wide: 0.86, // mouth: half its width
  smile: 0.24, // how far the corners go up
  crook: 0.09, // and one of them further
  open: 0.05,
};
type Shape = typeof REST;
const KEYS = Object.keys(REST) as (keyof Shape)[];

const LOOKS: Record<Look, Partial<Shape>> = {
  rest: {},
  happy: { lid: 0.12, under: 0.5, brow: 0.22, wide: 1.06, smile: 0.4, open: 0.72, crook: 0, pupil: 1.08 },
  proud: { lid: 0.4, under: 0.36, brow: 0.05, cock: 0.26, wide: 1.02, smile: 0.36, open: 0.16, crook: 0.16 },
  cool: { lid: 0.42, under: 0.24, brow: -0.06, frown: -0.14, cock: 0.12, wide: 0.92, smile: 0.26, crook: 0.2 },
  say: { lid: 0.06, under: 0.24, brow: 0.2, wide: 0.9, smile: 0.32, open: 0.5, pupil: 1.06 },
  wide: { lid: -0.25, under: 0, brow: 0.42, pupil: 0.78, wide: 0.4, smile: -0.06, open: 0.6, crook: 0 },
  bliss: { lid: 0.98, under: 0.44, brow: 0.24, frown: 0.12, wide: 1.02, smile: 0.42, open: 0.12, crook: 0 },
  squint: { lid: 0.66, under: 0.62, brow: -0.08, frown: 0.22, wide: 0.6, smile: -0.08, open: 0.05, crook: 0 },
  sleepy: { lid: 1.05, under: 0.1, brow: -0.02, wide: 0.36, smile: 0, open: 0.24, crook: 0 },
  dizzy: { lid: 0.12, under: 0.1, brow: 0.2, frown: 0.34, pupil: 0.72, wide: 0.72, smile: -0.2, open: 0.24, crook: 0 },
};

const EYE = 1.06;
const EYES: [number, number][] = [[-1.42, -0.12], [1.42, -0.12]];
const MOUTH = -1.98;
const BLINK = 0.17; // seconds, shut and open again
const ACROSS = 24;
const DOWN = 6;

type Eye = { ball: THREE.Group; dot: THREE.Mesh; upper: THREE.Group; lower: THREE.Group; brow: THREE.Group; side: number };

export class Face {
  private look: Look = "rest";
  private now: Shape = { ...REST };
  private speed = Object.fromEntries(KEYS.map((k) => [k, 0])) as Shape;
  private blinking = 0;
  private clock = 0;
  private eyes: Eye[];
  private mouth = new THREE.BufferGeometry();
  private teeth = new THREE.BufferGeometry();
  private browAt: THREE.Vector3[];

  constructor(head: THREE.Object3D, private model: Model, skin: THREE.Material, hair: THREE.Material) {
    const white = new THREE.MeshPhysicalMaterial({ color: "#fdfbf7", roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
    const iris = new THREE.MeshPhysicalMaterial({ color: "#4a2513", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.04 });
    const black = new THREE.MeshPhysicalMaterial({ color: "#090606", roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 });
    const spark = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    const lash = new THREE.MeshStandardMaterial({ color: "#1a100c", roughness: 0.7 });
    /** A round patch on a ball, facing the reader. */
    const cap = (radius: number, angle: number) => new THREE.SphereGeometry(radius, 32, 10, 0, Math.PI * 2, 0, angle).rotateX(Math.PI / 2);
    const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D) => {
      const m = new THREE.Mesh(geometry, material);
      parent.add(m);
      return m;
    };

    this.browAt = EYES.map(([x, y]) => model.onFace(x * 1.0, y + 1.42, 0.1));
    this.eyes = EYES.map(([x, y], i) => {
      const side = Math.sign(x);
      const socket = new THREE.Group();
      socket.position.copy(model.onFace(x, y, -0.6));
      socket.rotation.y = side * 0.2;
      socket.scale.set(0.98, 1.12, 0.94);
      head.add(socket);
      mesh(new THREE.SphereGeometry(EYE, 36, 24), white, socket);
      const ball = new THREE.Group();
      socket.add(ball);
      mesh(cap(EYE * 1.012, 0.64), iris, ball);
      const dot = mesh(cap(EYE * 1.024, 0.42), black, ball);
      /* The window he is standing next to. */
      mesh(cap(EYE * 1.04, 0.15), spark, ball).rotation.set(-0.27, -0.23, 0);
      mesh(cap(EYE * 1.04, 0.07), spark, ball).rotation.set(0.22, 0.22, 0);
      const lid = (up: boolean) => {
        const g = new THREE.Group();
        const shell = mesh(new THREE.SphereGeometry(EYE * 1.09, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), skin, g);
        if (!up) shell.rotation.x = Math.PI;
        else mesh(new THREE.TorusGeometry(EYE * 1.085, 0.062, 8, 40, Math.PI).rotateX(Math.PI / 2), lash, g);
        socket.add(g);
        return g;
      };
      const brow = new THREE.Group();
      brow.position.copy(this.browAt[i]);
      const curve = new THREE.CatmullRomCurve3([-0.92, -0.35, 0.3, 0.95].map((u, k) => {
        const p = model.onFace(x + side * u, y + 1.42, 0.1);
        return p.sub(this.browAt[i]).add(new THREE.Vector3(0, [-0.08, 0.12, 0.16, -0.12][k], 0));
      }));
      const tube = new THREE.TubeGeometry(curve, 20, 0.24, 10);
      const at = tube.attributes.position;
      for (let k = 0; k < at.count; k++) { // thick near the nose, thin at the end
        const t = Math.floor(k / 11) / 20;
        const middle = curve.getPoint(t);
        const slim = Math.sqrt(Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14))) * (1.08 - t * 0.5);
        at.setXYZ(k, middle.x + (at.getX(k) - middle.x) * slim, middle.y + (at.getY(k) - middle.y) * slim, middle.z + (at.getZ(k) - middle.z) * slim * 0.8);
      }
      tube.computeVertexNormals();
      mesh(tube, hair, brow);
      head.add(brow);
      return { ball, dot, upper: lid(true), lower: lid(false), brow, side };
    });

    const index: number[] = [];
    for (let i = 0; i < ACROSS; i++) for (let j = 0; j < DOWN; j++) {
      const k = i * (DOWN + 1) + j;
      index.push(k, k + 1, k + DOWN + 2, k, k + DOWN + 2, k + DOWN + 1);
    }
    for (const [geometry, color] of [[this.mouth, "#5a1f1c"], [this.teeth, "#fffaf2"]] as const) {
      geometry.setIndex(index);
      geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array((ACROSS + 1) * (DOWN + 1) * 3), 3));
      mesh(geometry, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }), head).frustumCulled = false;
    }
    this.shapeMouth();
  }

  set(look: Look) { this.look = look; }
  get is() { return this.look; }
  blink() { if (this.blinking <= 0) this.blinking = BLINK; }

  /** x and y from -1 to 1: where he looks. */
  update(dt: number, x: number, y: number) {
    this.clock += dt;
    const want = { ...REST, ...LOOKS[this.look] };
    if (this.look === "say") want.open = 0.12 + Math.abs(Math.sin(this.clock * 9)) * 0.5 * (Math.sin(this.clock * 3.1) > -0.4 ? 1 : 0.2); // chatting
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (const k of KEYS) for (let i = 0; i < steps; i++) {
      this.speed[k] += ((want[k] - this.now[k]) * 260 - this.speed[k] * 22) * h;
      this.now[k] += this.speed[k] * h;
    }

    this.blinking = Math.max(0, this.blinking - dt);
    const shut = this.blinking > 0 ? 1 - Math.abs(this.blinking / (BLINK / 2) - 1) : 0;
    const { lid, under, slant, pupil, brow, frown, cock } = this.now;
    this.eyes.forEach((eye, i) => {
      const { ball, dot, upper, lower, side } = eye;
      if (this.look === "dizzy") ball.rotation.set(Math.sin(this.clock * 9 * side) * 0.32, Math.cos(this.clock * 9 * side) * 0.32, 0);
      else ball.rotation.set(y * 0.34, x * 0.42 - side * 0.12, 0);
      dot.scale.set(pupil, pupil, 1);
      /* 0 tucks the lid away under the brow, 1 brings its edge to the middle. */
      const down = Math.min(1.08, THREE.MathUtils.lerp(lid, 1.05, shut));
      upper.rotation.set((down - 1) * 1.05, 0, side * -slant, "ZXY");
      lower.rotation.set((1 - Math.min(under + shut * 0.2, 1)) * 1.15, 0, 0);
      eye.brow.position.y = this.browAt[i].y + brow + side * cock * 0.5 - shut * 0.05;
      eye.brow.rotation.z = -side * frown;
    });
    this.shapeMouth();
  }

  private shapeMouth() {
    const { wide, smile, crook } = this.now;
    const open = Math.max(0.05, this.now.open);
    const top = (u: number) => MOUTH + smile * (u * u - 0.45) + crook * u * Math.abs(u) + open * 0.3;
    const drop = (u: number) => open * Math.max(0, 1 - u * u) ** 0.6 + 0.075 * Math.max(0, 1 - u ** 6) ** 0.5;
    const fill = (geometry: THREE.BufferGeometry, narrow: number, deep: (u: number) => number, gap: number, from: number) => {
      const at = geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i <= ACROSS; i++) {
        const u = ((i / ACROSS) * 2 - 1) * narrow;
        for (let j = 0; j <= DOWN; j++) {
          const p = this.model.onFace(u * wide, top(u) - from - (deep(u) * j) / DOWN, gap);
          at.setXYZ(i * (DOWN + 1) + j, p.x, p.y, p.z);
        }
      }
      at.needsUpdate = true;
    };
    fill(this.mouth, 1, drop, 0.035, 0);
    fill(this.teeth, 0.84, (u) => Math.max(0, Math.min(open * 0.36, drop(u) - 0.12)), 0.055, 0.03);
  }
}
