import * as THREE from "three";
import type { Mood } from "../Blink";
import { buildBody } from "./body";
import type { Look } from "./face";
import type { Model } from "./model";

/* How he moves. A pose is a handful of numbers, each on its own spring, so any
   mood can interrupt any other and he still moves like one body. */
const REST = {
  turn: 0, lean: 0, bow: 0, // whole body: around, sideways, forwards
  headTurn: 0, headNod: 0, headTilt: 0,
  leftOut: 0.2, leftUp: 0, leftBend: 0.25, // arms: away from the body, forwards, elbow
  rightOut: 0.2, rightUp: 0, rightBend: 0.25,
  stretch: 0, // > 0 tall and thin, < 0 squashed
  stride: 0,
  stance: 0, // feet apart, as on a board
};
type Pose = typeof REST;
type Channel = keyof Pose;
const CHANNELS = Object.keys(REST) as Channel[];

/* [stiffness, damping]: the body is heavy, the hands are quick, squash rings. */
const spring = (c: Channel): [number, number] =>
  c === "stretch" ? [420, 15] : c.startsWith("head") ? [120, 17] : c === "turn" || c === "lean" || c === "bow" ? [80, 14] : [170, 17];

const { clamp } = THREE.MathUtils;
const wave = (t: number, speed: number) => Math.sin(t * speed);

export type Act = Mood | "jump";
/** `fall` runs from -1, going up fast, to 1, coming down fast. */
type Doing = { look: Look; board?: boolean; pose: (t: number, fall: number) => Partial<Pose> };

const DOING: Record<Act, Doing> = {
  idle: { look: "rest", pose: () => ({}) },
  happy: { look: "happy", pose: (t) => ({ leftOut: 2.25 + wave(t, 13) * 0.24, rightOut: 2.25 - wave(t, 13) * 0.24, leftBend: 0.1, rightBend: 0.1, headTilt: wave(t, 6.5) * 0.1, headNod: -0.1, stretch: wave(t, 13) * 0.045 }) },
  hello: { look: "happy", pose: (t) => ({ leftOut: 2.25 + wave(t, 11) * 0.2, leftBend: 0.15 + wave(t, 11) * 0.4, headTilt: 0.14, lean: 0.05 }) },
  oops: { look: "squint", pose: (t) => ({ leftOut: 0.5, leftUp: 1.7, leftBend: 1.3, rightOut: 0.5, rightUp: 1.7, rightBend: 1.3, headNod: 0.16, headTurn: 0, headTilt: wave(t, 24) * 0.05, stretch: wave(t, 28) * 0.02 }) },
  dig: { look: "squint", pose: (t) => ({ leftOut: 0.45, rightOut: 0.45, leftUp: 1.3 + wave(t, 17) * 0.75, rightUp: 1.3 - wave(t, 17) * 0.75, leftBend: 0.7, rightBend: 0.7, stance: 0.2, bow: 0.16, headNod: 0.36, headTurn: wave(t, 8.5) * 0.12, stretch: wave(t, 34) * 0.012 }) },
  sleep: { look: "sleepy", pose: (t) => ({ leftOut: 0.08, rightOut: 0.08, headNod: 0.36 + wave(t, 1.7) * 0.06, headTilt: 0.14, headTurn: 0, bow: 0.05, stretch: wave(t, 1.7) * 0.014 }) },
  dash: { look: "cool", board: true, pose: (t) => ({ leftOut: 1.2 + wave(t, 5) * 0.16, rightOut: 1.1 - wave(t, 5) * 0.16, leftBend: 0.35, rightBend: 0.35, stance: 0.28, bow: 0.1, lean: 0.06 + wave(t, 3) * 0.05, stretch: -0.05 }) },
  jump: { look: "wide", pose: (_, fall) => ({ leftOut: 1.35 + fall * 0.7, rightOut: 1.35 + fall * 0.7, leftBend: 0.3, rightBend: 0.3, stance: 0.18, stride: 0.55 - fall * 0.35, headNod: -0.08 + fall * 0.24, stretch: 0.02 + Math.abs(fall) * 0.075 }) },
};

/** Eyes on something: angles from straight ahead, sideways and down. */
export type Gaze = { yaw: number; pitch: number };

export class Puppet {
  readonly body: ReturnType<typeof buildBody>;
  /** Which way he is heading: -1 left, 1 right, 0 towards the reader. */
  heading = 0;
  gaze: Gaze | null = null;

  private act: Act = "idle";
  private acted = 0;
  private now: Pose = { ...REST };
  private speed = Object.fromEntries(CHANNELS.map((c) => [c, 0])) as Pose;
  private clock = Math.random() * 20;
  private nextBlink = 1.5;
  private boarding = 0; // 1: standing on the skateboard
  private rolled = 0;
  private locks = { x: 0, z: 0, vx: 0, vz: 0 };
  private lastHead = new THREE.Vector3();
  private lastSpeed = new THREE.Vector3();
  private tip = new THREE.Vector3();

  constructor(model: Model) { this.body = buildBody(model); }

  /** Nothing left of the last movement but breathing. */
  get settled() { return CHANNELS.every((c) => Math.abs(this.speed[c]) < 0.35); }

  do(act: Act) {
    if (act === this.act) return;
    if (this.act === "jump") this.speed.stretch = -4.6; // he lands
    if (act === "jump") this.speed.stretch = 5;
    if (act === "oops") this.speed.stretch = 4;
    this.act = act;
    this.acted = 0;
    this.body.face.set(DOING[act].look);
  }

  /** Start over, standing still: for a copy of him that has only just appeared. */
  reset() {
    this.do("idle");
    this.now = { ...REST };
    for (const c of CHANNELS) this.speed[c] = 0;
    this.heading = this.boarding = 0;
    this.gaze = null;
    this.locks = { x: 0, z: 0, vx: 0, vz: 0 };
  }

  /** `at` is where he is on the page, in his own units: his hair lags behind it. */
  update(dt: number, at: { x: number; y: number }, fall: number) {
    this.clock += dt;
    this.acted += dt;
    const { clock } = this;
    const { pose, board } = DOING[this.act];

    const want: Pose = { ...REST, turn: this.heading * (board ? 0.55 : 0.7) };
    const breath = wave(clock, 1.9);
    want.stretch = breath * 0.009;
    want.leftOut += breath * 0.03;
    want.rightOut += breath * 0.03;

    let gazeX = 0;
    let gazeY = 0;
    if (this.gaze && !this.heading) {
      const { yaw, pitch } = this.gaze;
      want.turn += yaw * 0.28;
      want.headTurn = yaw * 0.62;
      want.headNod = pitch * 0.7;
      want.headTilt = -yaw * 0.06;
      gazeX = clamp(yaw * 0.95, -1, 1);
      gazeY = clamp(pitch * 1.5, -1, 1);
    } else if (!this.heading) {
      /* Nobody to look at: he takes in the room. */
      want.headTurn = wave(clock, 0.43) * 0.3 + wave(clock, 0.9) * 0.1;
      want.headNod = wave(clock, 0.61) * 0.07;
      gazeX = clamp(want.headTurn * 2, -1, 1);
    }
    Object.assign(want, pose(this.acted, fall));

    this.boarding += (Number(Boolean(board)) - this.boarding) * (1 - Math.exp(-(board ? 14 : 9) * dt));

    /* ---------- Springs, in steps small enough to stay stable ---------- */
    const steps = Math.max(1, Math.ceil(dt / 0.008));
    const h = dt / steps;
    for (const c of CHANNELS) {
      const [k, d] = spring(c);
      for (let i = 0; i < steps; i++) {
        this.speed[c] += ((want[c] - this.now[c]) * k - this.speed[c] * d) * h;
        this.now[c] += this.speed[c] * h;
      }
    }

    this.nextBlink -= dt;
    if (this.nextBlink < 0) {
      if (this.act === "idle" || this.act === "dash") this.body.face.blink();
      this.nextBlink = Math.random() < 0.18 ? 0.24 : 1.8 + Math.random() * 3.2;
    }
    this.body.face.update(dt, gazeX, gazeY);
    this.pose(at, h, steps);
  }

  private pose(at: { x: number; y: number }, h: number, steps: number) {
    const { root, ride, board, wheels, squash, legs, hips, arms, head, locks } = this.body;
    const p = this.now;
    const s = clamp(p.stretch, -0.32, 0.3);
    ride.position.y = this.boarding * 1.27;
    board.visible = this.boarding > 0.04;
    board.scale.setScalar(Math.min(1, this.boarding * 1.15));
    board.rotation.y = -p.turn; // it points where it goes, whichever way he looks
    for (const w of wheels) w.rotation.z = -this.rolled / 0.46;
    root.rotation.y = p.turn;
    squash.scale.set(1 - s * 0.55, 1 + s, 1 - s * 0.55);
    squash.rotation.set(p.bow, 0, -p.lean);
    legs[0].rotation.set(p.stride * 0.7, 0, -p.stance);
    legs[1].rotation.set(-p.stride * 0.55, 0, p.stance);
    hips.rotation.y = p.headTurn * 0.12;
    head.rotation.set(p.headNod, p.headTurn, -p.headTilt, "YXZ");
    arms[0].shoulder.rotation.set(-p.leftUp, 0, -p.leftOut, "ZXY");
    arms[0].elbow.rotation.set(-p.leftBend * 0.55, 0, -p.leftBend * 0.5);
    arms[1].shoulder.rotation.set(-p.rightUp, 0, p.rightOut, "ZXY");
    arms[1].elbow.rotation.set(-p.rightBend * 0.55, 0, p.rightBend * 0.5);
    /* A cartoonist's cheat: raised arms grow, or they would not clear his head. */
    [p.leftOut, p.rightOut].forEach((out, i) => {
      const reach = THREE.MathUtils.smoothstep(out, 1.3, 2.1);
      arms[i].shoulder.scale.set(1 + reach * 0.1, 1 + reach * 0.3, 1 + reach * 0.1);
    });

    /* His hair is loose: it lags behind and settles late. */
    const seconds = h * steps;
    if (!seconds) return;
    root.updateMatrixWorld(true);
    const tip = head.getWorldPosition(this.tip);
    tip.x += Math.sin(p.turn + p.headTurn) * 3 - p.headTilt * 3 + at.x;
    tip.y += at.y;
    const speed = tip.clone().sub(this.lastHead).divideScalar(seconds);
    const pull = speed.clone().sub(this.lastSpeed);
    if (pull.length() < 400) {
      this.rolled += (tip.x - this.lastHead.x) * Number(this.boarding > 0.04);
      const cos = Math.cos(p.turn);
      const sin = Math.sin(p.turn);
      this.locks.vz += clamp((pull.x * cos - pull.z * sin) * 0.05, -4, 4);
      this.locks.vx -= clamp((pull.x * sin + pull.z * cos + pull.y * 0.5) * 0.05, -4, 4);
    }
    for (let i = 0; i < steps; i++) {
      for (const [a, v] of [["x", "vx"], ["z", "vz"]] as const) {
        this.locks[v] += (-this.locks[a] * 190 - this.locks[v] * 7) * h;
        this.locks[a] = clamp(this.locks[a] + this.locks[v] * h, -0.7, 0.7);
      }
    }
    this.lastHead.copy(tip);
    this.lastSpeed.copy(speed);
    locks.rotation.set(this.locks.x * 0.16, 0, this.locks.z * 0.2);
    locks.scale.set(1, 1 + clamp(p.stretch, -0.2, 0.2) * 0.5, 1);
  }
}
