import * as THREE from "three";
import { Face } from "./face";
import type { Model } from "./model";

/* Vansh, 17 centimetres tall. The pieces come from Blender; here they get their
   colours and are hung on joints. */
const HIP = 4.62;

export type Arm = { shoulder: THREE.Group; elbow: THREE.Group };

export const buildBody = (model: Model) => {
  const paint = (color: string, roughness: number, more: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness, ...more });
  const skin = paint("#f0bd9a", 0.5, { sheen: 0.4, sheenColor: new THREE.Color("#ff8a63"), sheenRoughness: 0.5 });
  const hair = paint("#241a18", 0.5);
  const hoodie = paint("#ffffff", 0.82, { sheen: 0.25, sheenColor: new THREE.Color("#ffffff"), sheenRoughness: 0.55 });
  const trim = paint("#ffffff", 0.9);
  const trousers = paint("#ffffff", 0.86, { sheen: 0.3, sheenColor: new THREE.Color("#a7a98a"), sheenRoughness: 0.6 });
  const canvas = paint("#141414", 0.7);
  const white = paint("#f6f3ec", 0.55);
  const wood = paint("#c08a55", 0.55);
  const wheel = paint("#ffffff", 0.35);

  const part = (name: string, material: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(model.piece(name), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };

  const root = new THREE.Group(); // stands on the floor, turns
  const board = group(root);
  part("deck", wood, board);
  const wheels = [-2.5, 2.5].flatMap((x) => [-0.85, 0.85].map((z) => part("wheel", wheel, board, x, 0.46, z)));
  const ride = group(root); // as high as the board
  const squash = group(ride); // scales from the feet
  const legs = [-1, 1].map((side) => {
    const leg = group(squash, side * 1.12, HIP);
    for (const [name, material] of [["leg", trousers], ["shoe", canvas], ["sole", white], ["line", white]] as const) part(name, material, leg).scale.x = side;
    return leg;
  });
  const hips = group(squash, 0, HIP);
  part("seat", trousers, hips);
  part("top", hoodie, hips);
  part("hem", trim, hips);
  part("hood", hoodie, hips);
  part("strings", white, hips);

  const arms = [-1, 1].map((side): Arm => {
    const shoulder = group(hips, side * 2.2, 3.7);
    part("upper", hoodie, shoulder).scale.x = side;
    const elbow = group(shoulder, 0, -1.95);
    part("fore", hoodie, elbow).scale.x = side;
    part("hand", skin, elbow).scale.x = side;
    return { shoulder, elbow };
  });

  const neck = group(hips, 0, 4.6);
  const head = group(neck, 0, 3.35, 0.15);
  part("head", skin, head);
  const locks = group(head);
  part("hair", hair, locks);
  const face = new Face(head, model, skin, hair);
  return { root, ride, board, wheels, squash, legs, hips, arms, head, locks, face, clothes: { hoodie, trim, trousers, wheel } };
};
