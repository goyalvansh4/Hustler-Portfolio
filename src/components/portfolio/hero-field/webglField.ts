import {
  BufferAttribute, BufferGeometry, Color, PerspectiveCamera, Points,
  Scene, ShaderMaterial, WebGLRenderer, AdditiveBlending,
} from "three";
import type { FieldRenderer } from "./canvasField";

/* Desktop hero backdrop: ~9k points on a plane, displaced in the vertex
   shader so the CPU does nothing per frame but update two uniforms.
   Loaded via dynamic import, so three.js never ships to mobile. */

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2  uPointer;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float w1 = sin(p.x * 0.55 + uTime * 0.9 + p.z * 0.35);
    float w2 = cos(p.z * 0.8 - uTime * 0.6 + uPointer.x * 1.2);
    float w3 = sin(length(p.xz - vec2(uPointer.x * 6.0, 0.0)) * 0.9 - uTime * 1.6) * 0.35;
    p.y += (w1 * 0.55 + w2 * 0.35 + w3) * 0.75;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (2.2 + aSeed * 1.6) * (14.0 / -mv.z);

    float crest = smoothstep(-0.6, 1.2, p.y);
    float far   = smoothstep(-26.0, -6.0, mv.z);
    vAlpha = (0.25 + crest * 0.75) * far;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vAlpha * 0.85);
  }
`;

export const createWebglField = (canvas: HTMLCanvasElement): FieldRenderer => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 60);
  camera.position.set(0, 3.2, 9);
  camera.lookAt(0, 0, -4);

  const COLS = 150;
  const ROWS = 60;
  const pos = new Float32Array(COLS * ROWS * 3);
  const seed = new Float32Array(COLS * ROWS);
  for (let r = 0, i = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++, i++) {
      pos[i * 3] = (c / (COLS - 1) - 0.5) * 34;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = -(r / (ROWS - 1)) * 26 + 4;
      seed[i] = Math.random();
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new BufferAttribute(seed, 1));

  const mat = new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: { x: 0, y: 0 } },
      uColor: { value: new Color("hsl(38, 94%, 60%)") },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  scene.add(new Points(geo, mat));

  /* Pointer is eased toward its target every frame — the field drifts
     after the cursor instead of snapping to it. */
  const target = { x: 0, y: 0 };
  const current = mat.uniforms.uPointer.value as { x: number; y: number };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const frame = (t: number) => {
    mat.uniforms.uTime.value = t * 0.001;
    current.x += (target.x - current.x) * 0.04;
    current.y += (target.y - current.y) * 0.04;
    camera.position.x = current.x * 0.6;
    camera.lookAt(0, 0, -4);
    renderer.render(scene, camera);
  };

  resize();
  return {
    resize,
    frame,
    pointer: (x, y) => { target.x = x; target.y = y; },
    dispose: () => {
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
};
