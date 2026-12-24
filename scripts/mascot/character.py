"""Models the mascot: a small Vansh, after the pictures in public/avatar.

    blender -b --python scripts/mascot/character.py -- src/assets/mascot/vansh.bin

Every piece is a pile of soft shapes, melted into one skin and thinned out. x is
right, y is up and z is towards the reader, as in three.js; each piece is saved
around the joint it hangs from. src/components/blink/rig/model.ts reads the file."""
import json, math, random, struct, sys, time
import bpy
import numpy as np
from mathutils import Vector, noise

OUT = sys.argv[sys.argv.index("--") + 1]
V = Vector
START = time.time()
lerp = lambda a, b, t: a + (b - a) * t


def ball(detail, cache={}):
    """Points and triangles of a unit ball."""
    if detail not in cache:
        around, down = detail, max(4, detail * 2 // 3)
        a = np.arange(around) / around * 2 * np.pi
        b = np.arange(1, down) / down * np.pi
        points = np.array([[np.sin(q) * np.cos(p), np.cos(q), np.sin(q) * np.sin(p)] for q in b for p in a] + [[0, 1, 0], [0, -1, 0]])
        n, faces = len(points), []
        for j in range(down - 2):
            for i in range(around):
                k, l = j * around + i, j * around + (i + 1) % around
                faces += [(k, l, l + around), (k, l + around, k + around)]
        for i in range(around):
            l = (i + 1) % around
            faces += [(n - 2, l, i), (n - 1, (down - 2) * around + i, (down - 2) * around + l)]
        cache[detail] = points, np.array(faces)
    return cache[detail]


class Pile:
    def __init__(self):
        self.points, self.faces, self.count = [], [], 0

    def pebble(self, at, r, n=2.0, tilt=0.0, detail=28):
        """A ball; n above 2 squares it off. tilt turns it around z."""
        p, f = ball(detail)
        p = p * (np.abs(p) ** n).sum(1, keepdims=True) ** (-1 / n) * np.array(r)
        c, s = math.cos(tilt), math.sin(tilt)
        self.points.append(np.stack([p[:, 0] * c - p[:, 1] * s, p[:, 0] * s + p[:, 1] * c, p[:, 2]], 1) + np.array(at))
        self.faces.append(f + self.count)
        self.count += len(p)
        return self

    def tube(self, points, radii, flat=1.0, sides=14, closed=False):
        """A sausage through points. Dense enough that melting hides the steps."""
        pts, count = [V(p) for p in points], 9
        rings = []
        for i in range(len(pts) if closed else len(pts) - 1):
            a, b = pts[i], pts[(i + 1) % len(pts)]
            before = pts[i - 1] if i or closed else a * 2 - b
            after = pts[(i + 2) % len(pts)] if closed or i + 2 < len(pts) else b * 2 - a
            for j in range(count):
                t = j / count
                p = 0.5 * ((2 * a) + (b - before) * t + (2 * before - 5 * a + 4 * b - after) * t * t + (3 * a - before - 3 * b + after) * t ** 3)
                rings.append((p, lerp(radii[i], radii[(i + 1) % len(radii)], t)))
        if not closed:
            rings.append((pts[-1], radii[-1]))
        for p, r in rings:
            self.pebble(p, (r, r, r * flat), detail=sides)
        return self

    def melt(self, voxel, smooth, faces, name, shape=None):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(np.concatenate(self.points).tolist(), [], np.concatenate(self.faces).tolist())
        ob = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(ob)
        bpy.context.view_layer.objects.active = ob
        for kind, settings in (("REMESH", {"mode": "VOXEL", "voxel_size": voxel}), ("SMOOTH", {"iterations": smooth, "factor": 0.5})):
            m = ob.modifiers.new(kind, kind)
            for k, v in settings.items():
                setattr(m, k, v)
            bpy.ops.object.modifier_apply(modifier=m.name)
        if shape:
            for v in ob.data.vertices:
                v.co = shape(v.co.copy(), v.normal.copy())
        m = ob.modifiers.new("thin", "DECIMATE")
        m.ratio = min(1, faces / max(1, sum(len(p.vertices) - 2 for p in ob.data.polygons)))
        bpy.ops.object.modifier_apply(modifier=m.name)
        parts[name] = ob
        print("PART", name, len(ob.data.vertices), round(time.time() - START, 1), flush=True)
        return ob


parts = {}
bpy.ops.wm.read_factory_settings(use_empty=True)


def folds(amount, size, at=(0, 0, 0)):
    """Cloth is never quite smooth."""
    def shape(p, n):
        q = V((p.x * 0.55, p.y * 1.25, p.z * 0.55)) / size + V(at)
        return p + n * amount * (1 - abs(noise.noise(q)) * 3.2)
    return shape


# ---------- Head. The face is at +z; the joint is the middle of the skull ----------
head = Pile()
head.pebble((0, 0.45, -0.1), (3.6, 3.45, 3.45), 2.25, detail=48)
head.pebble((0, -1.2, 0.3), (2.95, 2.25, 2.85), 2.15, detail=48)
head.pebble((0, -2.65, 0.95), (1.25, 0.75, 1.45), detail=32)
for s in (-1, 1):
    head.pebble((s * 1.6, -1.45, 1.55), (1.35, 1.1, 1.35), detail=32)
    head.pebble((s * 3.6, -0.4, -0.2), (0.42, 0.95, 0.68), 2.3, tilt=-s * 0.14)
head.tube([(0, 0.05, 3.2), (0, -0.55, 3.42), (0, -0.85, 3.5)], [0.2, 0.3, 0.42])
for s in (-1, 1):
    head.pebble((s * 0.3, -0.9, 3.36), (0.24, 0.22, 0.3))
head_ob = head.melt(0.1, 9, 5200, "head")

# ---------- Hair: a cap, and long locks brushed up and over to his left ----------
random.seed(4)
hair = Pile()
hair.pebble((0, 1.2, -0.8), (3.8, 2.95, 3.35), 2.2, detail=48)
hair.pebble((0, -0.5, -1.85), (3.45, 2.2, 2.0), 2.2, detail=40)
for s in (-1, 1):
    hair.tube([(s * 3.4, 1.4, 0.8), (s * 3.6, 0.3, 0.7), (s * 3.52, -0.55, 0.6)], [0.6, 0.42, 0.1], 1.3)


def lock(points, width, flat=0.72):
    """Thin where it grows, full in the middle, and a sharp end."""
    hair.tube(points, [width * 0.62, width, width * 0.86, width * 0.5, 0.05], flat, sides=16)


def swept(x, y, z, length, width, lift, over, front=0.0):
    """From the scalp up, then bending over to his left (+x)."""
    lock([(x, y, z), (x + over * 0.22, y + lift * 0.62, z + front * 0.35), (x + over * 0.62, y + lift, z + front * 0.5),
          (x + over * 1.05, y + lift * 1.02, z + front * 0.45), (x + over * 1.05 + length * 0.42, y + lift * 0.72, z + front * 0.3)], width)


# The fringe rises off the forehead; two locks fall back onto it.
for x, y, z, width, lift, over in ((-2.75, 1.75, 1.75, 0.8, 1.5, 1.0), (-1.9, 2.15, 2.4, 0.92, 1.9, 1.3), (-0.9, 2.3, 2.75, 1.0, 2.15, 1.55),
                                   (0.25, 2.35, 2.75, 1.0, 2.05, 1.6), (1.35, 2.2, 2.45, 0.92, 1.7, 1.45), (2.3, 1.8, 1.85, 0.78, 1.25, 1.1)):
    swept(x, y, z, 1.7, width, lift, over, 0.9)
lock([(-1.7, 2.75, 2.5), (-1.25, 2.95, 3.1), (-0.55, 2.55, 3.45), (0.0, 1.95, 3.5), (0.3, 1.5, 3.42)], 0.52)
lock([(0.7, 2.75, 2.6), (1.2, 2.85, 3.0), (1.85, 2.4, 3.1), (2.35, 1.8, 2.9), (2.55, 1.35, 2.7)], 0.5)
lock([(-2.3, 2.2, 2.1), (-2.45, 2.2, 2.6), (-2.3, 1.8, 2.85), (-1.95, 1.45, 3.0), (-1.7, 1.2, 3.05)], 0.4)
# Rows over the crown, each lying on the one behind it.
for z, y, reach, n, lift in ((1.15, 2.75, 2.6, 5, 1.75), (-0.2, 3.0, 2.85, 5, 1.65), (-1.6, 2.7, 2.75, 5, 1.4)):
    for i in range(n):
        x = lerp(-reach, reach, i / (n - 1)) + random.uniform(-0.2, 0.2)
        swept(x, y * (1 - 0.4 * (x / reach) ** 2), z, random.uniform(1.4, 2.0), random.uniform(0.85, 1.0), lift * random.uniform(0.85, 1.12), random.uniform(1.0, 1.5), random.uniform(-0.2, 0.3))
# The back lies flat and ends in points above the hood.
for y, reach, n in ((1.4, 2.6, 5), (-0.1, 2.7, 6)):
    for i in range(n):
        x = lerp(-reach, reach, i / (n - 1))
        z = -0.75 - 3.0 * math.sqrt(max(0.05, 1 - (x / 3.5) ** 2))
        lock([(x, y + 0.6, z + 0.3), (x * 1.05, y - 0.1, z - 0.12), (x * 1.08 + 0.1, y - 0.9, z - 0.1), (x * 1.08 + 0.2, y - 1.6, z + 0.05), (x * 1.06 + 0.4, y - 2.2, z + 0.25)], 0.72)
# Over the ears.
for s in (-1, 1):
    for y, z in ((1.6, 0.9), (1.3, -0.5)):
        lock([(s * 3.1, y + 0.7, z), (s * 3.55, y + 0.5, z), (s * 3.85, y, z), (s * 3.95, y - 0.6, z + 0.05), (s * 4.05, y - 1.15, z + 0.15)], 0.55)
hair.melt(0.085, 5, 8600, "hair")

# ---------- Hoodie. The joint is between the hips ----------
top = Pile()
top.pebble((0, 2.1, 0), (2.5, 2.35, 1.8), 2.7, detail=44)
top.pebble((0, 3.55, -0.05), (2.35, 1.35, 1.6), 2.3, detail=40)
top.pebble((0, 1.35, 1.35), (1.55, 0.85, 0.62), 3.6, detail=40)
top.melt(0.1, 5, 3000, "top", folds(0.07, 1.5))
Pile().pebble((0, 0.05, 0), (2.38, 0.52, 1.76), 3.4, detail=40).melt(0.1, 3, 900, "hem")
hood = Pile()
ring = [(0, 4.05, 1.62), (1.35, 4.55, 1.2), (2.05, 4.9, 0), (1.55, 4.95, -1.45), (0, 4.85, -2.1), (-1.55, 4.95, -1.45), (-2.05, 4.9, 0), (-1.35, 4.55, 1.2)]
hood.tube(ring, [0.42, 0.55, 0.7, 0.88, 1.0, 0.88, 0.7, 0.55], sides=18, closed=True)
hood.pebble((0, 4.0, -1.95), (1.6, 1.3, 0.75), 2.2)
hood.melt(0.1, 5, 2200, "hood", folds(0.05, 1.3, (5, 0, 0)))
strings = Pile()
for s in (-1, 1):
    strings.tube([(s * 0.62, 4.2, 1.95), (s * 0.7, 3.5, 2.05), (s * 0.66, 2.75, 2.12)], [0.1, 0.1, 0.1], sides=10)
strings.melt(0.05, 2, 700, "strings")

# ---------- Arms, hanging down from the shoulder and the elbow. Drawn for his left (+x) ----------
Pile().tube([(0, 0.1, 0), (0, -1.0, 0), (0, -2.0, 0)], [0.98, 0.95, 0.86], sides=22).melt(0.1, 4, 1100, "upper", folds(0.07, 1.0, (2, 3, 0)))
fore = Pile().tube([(0, 0, 0), (0, -0.8, 0), (0, -1.5, 0)], [0.88, 0.9, 0.84], sides=22)
fore.pebble((0, -1.85, 0), (0.74, 0.36, 0.74), 3)
fore.melt(0.09, 3, 1200, "fore", folds(0.06, 0.9, (7, 1, 0)))
hand = Pile()
hand.tube([(0, -1.8, 0), (0, -2.3, 0)], [0.46, 0.5])
hand.pebble((0, -2.72, 0), (0.42, 0.62, 0.68), 2.5)
for z, length in ((0.46, 0.56), (0.16, 0.68), (-0.16, 0.64), (-0.46, 0.48)):
    hand.tube([(0, -3.1, z), (-0.05, -3.2 - length * 0.5, z * 1.05), (-0.18, -3.2 - length, z)], [0.22, 0.21, 0.17], sides=12)
hand.tube([(-0.12, -2.4, 0.5), (-0.24, -2.75, 0.92), (-0.28, -3.08, 1.0)], [0.27, 0.23, 0.18], sides=12)
hand.melt(0.055, 4, 1600, "hand")

# ---------- Legs, hanging from the hip ----------
Pile().pebble((0, -0.15, 0), (2.2, 0.95, 1.6), 2.6, detail=40).melt(0.1, 3, 700, "seat")
leg = Pile().tube([(0, 0, 0), (0.05, -1.5, 0.05), (0.02, -2.9, 0)], [1.14, 1.05, 0.98], sides=24)
leg.pebble((0.98, -1.55, 0), (0.28, 0.72, 0.72), 3.8)
leg.pebble((1.02, -1.02, 0), (0.3, 0.24, 0.78), 3.6)
leg.pebble((0, -3.05, 0), (0.98, 0.34, 0.98), 2.6)
leg.melt(0.09, 3, 2000, "leg", folds(0.09, 0.95, (0, 9, 4)))

# ---------- Shoes: skate shoes, white sole, white line along the side ----------
shoe = Pile()
shoe.pebble((0, -3.62, 0.05), (0.92, 0.68, 1.12), 2.6)
shoe.pebble((0, -3.92, 0.95), (1.0, 0.52, 1.5), 2.5)
shoe.pebble((0, -3.5, 0.92), (0.5, 0.42, 0.78), 2.4)
shoe.melt(0.08, 4, 1300, "shoe")
Pile().pebble((0, -4.36, 0.62), (1.12, 0.26, 1.98), 3.4, detail=40).melt(0.08, 2, 700, "sole")
line = Pile()
for s in (-1, 1):
    line.tube([(s * 0.98, -3.98, 1.35), (s * 1.0, -3.72, 0.7), (s * 0.98, -3.95, 0.1), (s * 0.9, -3.65, -0.6)], [0.09, 0.09, 0.09, 0.07], sides=8)
for i in range(4):
    z, y = 0.55 + i * 0.3, -3.1 - i * 0.115
    line.tube([(-0.42, y - 0.08, z), (0, y, z + 0.02), (0.42, y - 0.08, z)], [0.085] * 3, sides=8)
line.melt(0.045, 1, 1500, "line")

# ---------- Skateboard, wheels on y = 0 ----------
deck = Pile()
for i in range(41):
    x = lerp(-4.1, 4.1, i / 40)
    kick = max(0, abs(x) - 2.7)
    wide = 1.25 * math.sqrt(max(0.02, 1 - max(0, abs(x) - 2.9) ** 2 / 1.5))
    deck.pebble((x, 1.12 + kick * kick * 0.32 + kick * 0.16, 0), (0.24, 0.13, wide), 2.8, detail=16)
deck.melt(0.06, 3, 1500, "deck")
Pile().pebble((0, 0, 0), (0.46, 0.46, 0.34), 3, detail=24).melt(0.06, 2, 300, "wheel")

# ---------- How far the face sticks out, so that the mouth can lie on it ----------
SIZE, LEFT, BOTTOM, STEP = 41, -2.8, -3.0, 0.14
depth = []
for j in range(SIZE):
    for i in range(SIZE):
        ok, at, *_ = head_ob.ray_cast(V((LEFT + i * STEP, BOTTOM + j * STEP, 9)), V((0, 0, -1)))
        depth.append(round(at.z, 3) if ok else 0)

# ---------- Save: a header, then for each piece its points, normals and triangles ----------
info, blob = {}, bytearray()
for name, ob in parts.items():
    mesh = ob.data
    mesh.calc_loop_triangles()
    size = max(max(abs(c) for c in v.co) for v in mesh.vertices)
    entry = {"at": len(blob), "points": len(mesh.vertices), "faces": len(mesh.loop_triangles), "size": round(size, 5)}
    for v in mesh.vertices:
        blob += struct.pack("<3h", *(round(c / entry["size"] * 32700) if abs(c) <= entry["size"] else int(math.copysign(32700, c)) for c in v.co))
    for v in mesh.vertices:
        blob += struct.pack("<3b", *(round(c * 127) for c in v.normal))
    blob += b"\0" * (len(blob) % 2)
    for t in mesh.loop_triangles:
        blob += struct.pack("<3H", *t.vertices)
    info[name] = entry
head_json = json.dumps({"parts": info, "face": {"size": SIZE, "left": LEFT, "bottom": BOTTOM, "step": STEP, "depth": depth}}, separators=(",", ":")).encode()
head_json += b" " * (-(len(head_json) + 4) % 4)
with open(OUT, "wb") as f:
    f.write(struct.pack("<I", len(head_json)) + head_json + blob)
print("SAVED", OUT, len(blob), {k: v["points"] for k, v in info.items()})
