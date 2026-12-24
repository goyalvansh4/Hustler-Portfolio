import * as THREE from "three";
import file from "../../../assets/mascot/vansh.bin?url";

/* The pieces that scripts/mascot/character.py modelled. A header in JSON, then the
   numbers as they go to the graphics card, so there is nothing to work out here. */
type Piece = { at: number; points: number; faces: number; size: number };
type Header = { parts: Record<string, Piece>; face: { size: number; left: number; bottom: number; step: number; depth: number[] } };

export type Model = { piece: (name: string) => THREE.BufferGeometry; onFace: (x: number, y: number, gap?: number) => THREE.Vector3 };

export const loadModel = async (): Promise<Model> => {
  const reply = await fetch(file);
  if (!reply.ok) throw new Error(`The mascot's model did not load (${reply.status})`);
  const data = await reply.arrayBuffer();
  const start = 4 + new DataView(data).getUint32(0, true);
  const { parts, face } = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, start - 4))) as Header;

  const made = new Map<string, THREE.BufferGeometry>();
  /** Every copy of him on the page shares these. */
  const piece = (name: string) => {
    const known = made.get(name);
    if (known) return known;
    const { at, points, faces, size } = parts[name];
    const geometry = new THREE.BufferGeometry();
    const normals = start + at + points * 6;
    geometry.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(new Int16Array(data, start + at, points * 3), (v) => (v / 32700) * size), 3));
    geometry.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(data, normals, points * 3), 3, true));
    geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(data, normals + points * 3 + (points % 2), faces * 3), 1));
    made.set(name, geometry);
    return geometry;
  };

  /** The point of his face behind (x, y), lifted off a little. */
  const onFace = (x: number, y: number, gap = 0) => {
    const { size, left, bottom, step, depth } = face;
    const u = THREE.MathUtils.clamp((x - left) / step, 0, size - 1.001), v = THREE.MathUtils.clamp((y - bottom) / step, 0, size - 1.001);
    const i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j;
    const row = (k: number) => depth[k * size + i] * (1 - s) + depth[k * size + i + 1] * s;
    return new THREE.Vector3(x, y, row(j) * (1 - t) + row(j + 1) * t + gap);
  };
  return { piece, onFace };
};
