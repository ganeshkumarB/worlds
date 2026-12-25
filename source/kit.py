# The Portfolio world in the clean finish: big plain shapes, soft rounded edges, one warm sun, clear soft shadows, room to breathe.
# Blender -b --factory-startup -P world.py -- still <out.png> <width> <samples>     a picture to judge
# Blender -b --factory-startup -P world.py -- bake <outdir> <texture size> <samples>  w0.glb + w0.png for the page
# Part names, pivots and the waterfall's path match what the page expects. Shapes are our own.
import bpy, bmesh, math, random, sys, time
from math import pi, cos, sin
from mathutils import Matrix, Vector
MODE, OUT, W, SPP = sys.argv[sys.argv.index('--') + 1:][:4]; W, SPP = int(W), int(SPP)
bpy.ops.wm.read_factory_settings(use_empty=True); D, C = bpy.data, bpy.context; S = C.scene; Q = random.Random(4)
P = dict(mount='a7a9dc', mountB='9496cf', wall='f3dcc6', wallB='e6c4ae', rim='dcae9c', deep='bd93a6', deepB='b291ba', deepC='a48cc4', lime='a9d65c', limeB='bfe06f', green='74c07a', greenD='4fa777', rock='f4eef0', rockB='e6deea', rockC='d6cce2', path='f3cfb0', wood='b9735a', woodD='8f5348', cream='fff1e0', white='faf5fb', blue='6a9df0', blueD='4a78d8', navy='2f3768', coral='f5836a', coralD='e2664f', yellow='ffc95c', orange='f7a14e', mint='7fdcc0', water='7fcbf5', pink='f7b3b8', glass='ffd98c', trunk='a8705c', violet='9a86ea', grey='c9c6dc')
lin = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
rgb = lambda h: [lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
M = {}
def mat(c, emit=0):
    k = (c, emit)
    if k not in M:
        m = M[k] = D.materials.new(f'{c}{emit}'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; col = (*rgb(P.get(c, c)), 1)
        b.inputs['Base Color'].default_value = col; b.inputs['Roughness'].default_value = .62; b.inputs['Specular IOR Level'].default_value = .3
        if emit: b.inputs['Emission Color'].default_value = col; b.inputs['Emission Strength'].default_value = emit
    return M[k]
root = D.objects.new('root', None); S.collection.objects.link(root)
def grp(x=0, y=0, z=0, s=1, rz=0, up=None, part=None, rx=0):
    e = D.objects.new(part or 'g', None); S.collection.objects.link(e); e.parent = up or root; e.location = (x, y, z); e.scale = (s,) * 3; e.rotation_euler = (rx, 0, rz)
    if part: e['part'] = part
    return e
def obj(g, verts, faces, c, bev=.05, seg=3, smooth=True, emit=0, loc=(0, 0, 0), rot=(0, 0, 0), ang=.5):
    me = D.meshes.new('m'); me.from_pydata(verts, [], faces); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = D.objects.new('o', me); S.collection.objects.link(o); o.parent = g; o.location = loc; o.rotation_euler = rot; me.materials.append(mat(c, emit))
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = ang; b.harden_normals = True
    return o
def rings(rs):   # stacked outlines -> closed solid
    n = len(rs[0]); v = [p for r in rs for p in r]; f = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(len(rs) - 1) for k in range(n)]
    return v, f + [tuple(range(n))[::-1], tuple(range(len(v) - n, len(v)))]
def box(g, x, y, z, w, d, h, c, bev=.05, rot=(0, 0, 0), emit=0, top=1): # z = underside
    r = lambda k, z_: [(a * w / 2 * k, b * d / 2 * k, z_) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; return obj(g, *rings([r(1, 0), r(top, h)]), c, bev, emit=emit, loc=(x, y, z), rot=rot)
def cyl(g, x, y, z, r, h, c, r2=None, bev=.05, rot=(0, 0, 0), n=40, emit=0):
    r2 = r if r2 is None else r2; q = lambda R, z_: [(R * cos(2 * pi * k / n), R * sin(2 * pi * k / n), z_) for k in range(n)]; return obj(g, *rings([q(r, 0), q(max(r2, .002), h)]), c, bev, emit=emit, loc=(x, y, z), rot=rot)
def ball(g, x, y, z, r, c, s=(1, 1, 1), emit=0, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=18, radius=r); me = D.meshes.new('b'); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mat(c, emit)); o = D.objects.new('o', me); S.collection.objects.link(o); o.parent = g; o.location = (x, y, z); o.scale = s; o.rotation_euler = rot; return o
def prof(g, pts, d, c, x=0, y=0, z=0, bev=.05, rot=(0, 0, 0), emit=0, ang=.5): # outline in x/z pushed along y
    return obj(g, *rings([[(a, -d / 2, b) for a, b in pts], [(a, d / 2, b) for a, b in pts]]), c, bev, emit=emit, loc=(x, y, z), rot=rot, ang=ang)
def tube(g, pts, r, c, emit=0):
    cu = D.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4; cu.resolution_u = 8; cu.use_fill_caps = True; s = cu.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for b, p in zip(s.bezier_points, pts): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    cu.materials.append(mat(c, emit)); o = D.objects.new('t', cu); S.collection.objects.link(o); o.parent = g; return o
# ---------- land ----------
def outline(r, n, seed, j=.07, turn=0): q = random.Random(seed); return [(r * (1 + q.uniform(-j, j)) * cos(2 * pi * (k + q.uniform(-.16, .16)) / n + turn), r * (1 + q.uniform(-j, j)) * sin(2 * pi * (k + q.uniform(-.16, .16)) / n + turn)) for k in range(n)]
def slab(g, x, y, z0, z1, ol, c, k=1.0, bev=.09): return obj(g, *rings([[(a * k, b * k, z0) for a, b in ol], [(a, b, z1) for a, b in ol]]), c, bev, loc=(x, y, 0), ang=.35)
def land(g, x, y, z, r, h, n, seed, top, side, j=.05):
    ol = outline(r, n, seed, j); slab(g, x, y, z - .20, z, ol, top, .995, .08); slab(g, x, y, z - h - .1, z - .16, [(a * .965, b * .965) for a, b in ol], side, .97, .07); return ol
g = root
def peak(x, y, r, h, sd): # one clean mountain: big faces, off-centre top, snow that follows the slope
    a = outline(r, 6, sd, .10); dx = .22 * r; lv = lambda k, z, m=1.0: [(p * k * m + dx * (1 - k), q * k * m, z) for p, q in a]
    obj(g, *rings([lv(1, 0), lv(.66, h * .40), lv(.05, h * .98)]), 'mount', .07, loc=(x, y, -.1), ang=.2)
    top = [lv(.31, h * .72, 1.16), lv(.05, h * 1.01, 1.9)]; top[0] = [(p, q, z + (.16 if k % 2 else -.20) * r) for k, (p, q, z) in enumerate(top[0])]; obj(g, *rings(top), 'white', .06, loc=(x, y, -.1), ang=.2)
def ribbon(pts, w, z, c, th=.035): # a soft flat path
    v = [Vector(p) for p in pts]; s = []
    for i in range(len(v) - 1):
        a, b, c_, d = v[max(0, i - 1)], v[i], v[i + 1], v[min(len(v) - 1, i + 2)]
        for t in [q / 8 for q in range(8)]: s.append(.5 * (2 * b + (c_ - a) * t + (2 * a - 5 * b + 4 * c_ - d) * t * t + (3 * b - a - 3 * c_ + d) * t ** 3))
    s.append(v[-1]); L, R = [], []
    for i, p in enumerate(s): t = (s[min(i + 1, len(s) - 1)] - s[max(i - 1, 0)]).normalized(); n = Vector((-t.y, t.x)) * w / 2; L.append(p + n); R.append(p - n)
    vs = [(p.x, p.y, z + th) for q in zip(L, R) for p in q] + [(p.x, p.y, z - .05) for q in zip(L, R) for p in q]; m = len(L) * 2; f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(L) - 1)] + [(2 * i, 2 * i + 2, m + 2 * i + 2, m + 2 * i) for i in range(len(L) - 1)] + [(2 * i + 1, m + 2 * i + 1, m + 2 * i + 3, 2 * i + 3) for i in range(len(L) - 1)] + [(0, m, m + 1, 1), (m - 2, m - 1, 2 * m - 1, 2 * m - 2)]
    obj(g, vs, f, c, .02, 2)
def edge(ol, a):   # how far the outline is from its middle in this direction, and which way that side faces
    d = Vector((cos(a), sin(a)))
    for i in range(len(ol)):
        p, q_ = Vector(ol[i]), Vector(ol[(i + 1) % len(ol)]); e = q_ - p; k = d.x * e.y - d.y * e.x
        if abs(k) < 1e-6: continue
        t = (p.x * e.y - p.y * e.x) / k; u = (p.x * d.y - p.y * d.x) / k
        if t > 0 and -1e-6 <= u <= 1 + 1e-6: return t, math.atan2(-e.x, e.y)
    return Vector(ol[0]).length, a
def blocks(cx, cy, ol, z, a0, a1, n, sd, k=.96, cs=('wallB', 'white', 'path'), vr=1):   # a few cut stones showing in the wall
    q = random.Random(sd); n = max(2, round(n * .4)); cs = cs[:1]   # few, tone on tone: a quiet wall
    for i in range(n): a = a0 + (a1 - a0) * (i + q.uniform(.15, .85)) / n; r, face = edge(ol, a); w_ = q.uniform(.24, .46); box(g, cx + r * k * cos(a), cy + r * k * sin(a), z + q.uniform(-.35, .32) * vr, w_, .13, q.uniform(.13, .22), q.choice(cs), .035, (0, 0, face + pi / 2))
def ivy(cx, cy, ol, z, a, n, sd):   # leaves hanging over an edge
    q = random.Random(sd)
    for i in range(n): t = i / max(1, n - 1); b = a + q.uniform(-.03, .03); r = edge(ol, b)[0] * (1.0 if t < .25 else .985); ball(g, cx + r * cos(b), cy + r * sin(b), z - t * n * .085, .105 - .05 * t, q.choice(('greenD', 'green', 'green')), (1, .8, .9))
def flower(x, y, z, c, s=1.0):
    cyl(g, x, y, z - .02, .012, .17 * s, 'greenD', bev=0, n=8); [ball(g, x + .052 * s * cos(t), y - .01, z + .19 * s + .052 * s * sin(t), .036 * s, c, (1, .55, 1)) for t in [2 * pi * k / 5 + .3 for k in range(5)]]; ball(g, x, y - .03, z + .19 * s, .030 * s, 'yellow' if c != 'yellow' else 'coral')
def tree(x, y, z, s, part=None, c='greenD', c2='green', c3='lime', fruit=None):
    e = grp(x, y, z, s, 0, None, part); cyl(e, 0, 0, -.05, .10, .62, 'trunk', .065, .02); tube(e, [(0, 0, .38), (.14, -.04, .52), (.24, -.08, .66)], .032, 'trunk'); tube(e, [(0, 0, .30), (-.13, -.03, .46), (-.22, -.06, .62)], .030, 'trunk'); [box(e, .09 * cos(a), .09 * sin(a), -.03, .12, .06, .07, 'trunk', .02, (0, 0, a)) for a in (-2.6, -1.4, -.3)]
    ball(e, 0, .03, .98, .44, c)
    for a, b, h, r_, k in ((-.36, -.06, .84, .25, c), (.36, -.04, .86, .25, c), (-.20, -.28, .92, .24, c2), (.18, -.30, .84, .24, c2), (-.02, -.20, 1.18, .27, c2), (.30, -.10, 1.12, .22, c2), (-.31, -.04, 1.14, .22, c2), (.08, -.10, 1.38, .19, c3), (-.13, -.30, 1.12, .13, c3), (.30, -.27, 1.00, .12, c3)): ball(e, a, b, h, r_, k)
    if fruit: [ball(e, a, b, h, .055, fruit) for a, b, h in ((-.30, -.32, .80), (.05, -.50, .96), (.36, -.32, .84), (-.10, -.46, 1.20), (.22, -.36, 1.24))]
def pine(x, y, z, s, part=None):
    e = grp(x, y, z, s, .3, None, part); cyl(e, 0, 0, -.05, .08, .35, 'trunk', bev=.02)
    for k in range(4): cyl(e, 0, 0, .20 + k * .27, .47 - k * .095, .46, ('greenD', 'greenD', 'green', 'green')[k], .10 - k * .028, .045, n=9, rot=(0, 0, k * .35)); cyl(e, 0, 0, .185 + k * .27, .49 - k * .095, .05, 'green' if k < 2 else 'lime', .47 - k * .095, .02, n=9, rot=(0, 0, k * .35))
def bush(x, y, z, s, c='greenD', fl=None):
    [ball(g, x + a * s, y + b * s, z + h * s, r_ * s, k, (1, 1, .85)) for a, b, h, r_, k in ((0, 0, .15, .27, c), (.27, -.08, .09, .19, 'green'), (-.24, -.07, .08, .17, 'green'), (.10, -.18, .10, .15, 'lime'), (-.07, -.05, .33, .14, 'green'))]
    if fl: [ball(g, x + a * s, y + b * s, z + h * s, .045 * s, fl) for a, b, h in ((-.10, -.24, .20), (.16, -.31, .17), (.30, -.24, .18), (.02, -.16, .40))]
def put(part, x, y, z, s, rz=0): return grp(x, y, z, s, rz, None, part)
def win(e, x, y, z, w=.34, h=.40, c='white'): box(e, x, y, z, w + .14, .10, h + .14, c, .03); box(e, x, y - .035, z + .07, w, .08, h, 'glass', .015, emit=.55); box(e, x, y - .07, z + .07, .045, .05, h, c, .01); box(e, x, y - .07, z + .05 + h / 2, w, .05, .045, c, .01)
def gable(e, w, d, z, h, c, th=.17): prof(e, [(-w / 2, 0), (0, h), (w / 2, 0), (w / 2 + .02, th * .9), (0, h + th * 1.25), (-w / 2 - .02, th * .9)], d, c, z=z, bev=.055)
star = [((.27 if k % 2 == 0 else .125) * sin(k * pi / 5), (.27 if k % 2 == 0 else .125) * cos(k * pi / 5)) for k in range(10)]
def pill(e, x, y, z, w, d, h, c, bev=.06, rot=(0, 0, 0), emit=0):   # a rounded bar seen from the front; x, z = its middle
    r_ = h / 2; pts = [(a * (w / 2 - r_) + r_ * cos(t_), r_ * sin(t_)) for a, t0 in ((1, -pi / 2), (-1, pi / 2)) for t_ in [t0 + pi * k / 14 for k in range(15)]]; return prof(e, pts, d, c, x, y, z, bev, rot, emit)
def disc(e, x, y, z, r, d, c, bev=.03, emit=0, n=36): return cyl(e, x, y, z, r, d, c, bev=bev, rot=(pi / 2, 0, 0), emit=emit, n=n)
def bar(e, a, b, r, c, n=12):   # a straight round stick between two points
    a, b = Vector(a), Vector(b); q = (b - a).to_track_quat('Z', 'Y').to_euler(); return cyl(e, *a, r, (b - a).length, c, bev=min(.012, r * .3), rot=tuple(q), n=n)
def lamp(x, y, s=1): 
    e = grp(x, y, 0, s); [box(e, .11 * cos(a), .11 * sin(a), .86, .025, .025, .24, 'woodD', 0) for a in (.6, 2.2, 3.8, 5.4)]; ball(e, 0, 0, 1.21, .045, 'yellow'); cyl(e, 0, 0, .42, .062, .05, 'yellow', bev=.01); cyl(e, 0, 0, -.02, .13, .10, 'woodD', bev=.03); cyl(e, 0, 0, 0, .045, .86, 'woodD', bev=.01); ball(e, 0, 0, .98, .15, 'glass', emit=.7); cyl(e, 0, 0, 1.08, .17, .10, 'woodD', .04, .02)
def tuft(x, y, z, a=.2, c=None): [obj(g, [(-.035, 0, 0), (.035, 0, 0), (0, .05, 0), (k * .07, 0, .20 - abs(k) * .05)], [(0, 1, 3), (1, 2, 3), (2, 0, 3), (0, 2, 1)], c or ('greenD' if z < .1 else 'green'), 0, loc=(x + k * .07, y, z - .01), rot=(0, 0, a)) for k in (-1, 0, 1)]
def stone(x, y, z, s_, c='white'): slab(g, x, y, z - .05, z + s_ * .8, outline(s_, 6, int(x * 7), .1), c, .9, .04)
def patch(x, y, r, sd, z=0, c='lime'): slab(g, x, y, z - .03, z + .018, outline(r, 12, sd, .13), c, 1, .012)
def flags(pts, z=0): [slab(g, x, y, z, z + .065, outline(r_, 7, k, .1), 'white' if k % 2 else 'rock', .96, .02) for k, (x, y, r_) in enumerate(pts)]
def under(r, sd=0, rim='rim', cs=('deep', 'deepB', 'deepC'), rocks=2):   # what hangs below the grass, sized to the island
    k_ = r / 4.85
    for z0, z1, r0, r1, t, c, n, sd_ in ((-2.15, -.9, 3.35, 4.25, .2, cs[0], 11, 3), (-3.35, -2.0, 1.95, 3.0, .5, cs[1], 9, 5), (-4.55, -3.2, .55, 1.75, .1, cs[2], 7, 8)): slab(g, 0, -.1, z0, z1, outline(r1 * k_, n, sd_ + sd, .07, t), c, r0 / r1, .10)
    for a, r_, z0, z1, w in ((-.72, 3.15, -2.75, -.95, 1.25), (-2.55, 3.1, -3.0, -.95, 1.35), (-1.72, 2.55, -3.75, -1.6, 1.15), (-1.15, 3.35, -1.9, -.95, 1.0), (-2.05, 3.45, -1.75, -.95, .9), (-.15, 3.2, -2.1, -.95, 1.2), (-3.05, 3.2, -2.0, -.95, 1.1)):
        a += .13 * sd % .5; r_ *= k_; q = outline(w * k_, 6, int(a * 9) + sd, .12); d = (-.45 * cos(a), -.45 * sin(a)); obj(g, *rings([[(p * .30 + d[0] * 1.5, u * .30 + d[1] * 1.5, z0) for p, u in q], [(p * .74 + d[0] * .6, u * .74 + d[1] * .6, z0 * .55 + z1 * .45) for p, u in q], [(p, u, z1) for p, u in q]]), cs[1] if z0 < -2.5 else cs[0], .08, loc=(r_ * cos(a), r_ * sin(a), 0), ang=.25)
    for x, y, z, s_, q_ in ((-3.7, -1.2, -3.2, .34, 1), (3.5, -1.0, -3.0, .30, 2), (-2.5, -1.6, -4.1, .22, 3), (2.4, -1.4, -3.9, .20, 4))[:rocks]: q = outline(s_, 6, q_ + sd, .14); obj(g, *rings([[(a * .25, b * .25, -s_ * 1.1) for a, b in q], [(a, b, 0) for a, b in q], [(a * .72, b * .72, s_ * .45) for a, b in q]]), cs[1], .035, loc=(x * k_, y, z), ang=.25)
def island(r, sd, top='green', rim='rim', cs=('deep', 'deepB', 'deepC'), ivies=((-2.12, 7), (-.80, 6))):
    ol = land(g, 0, -.15, 0, r, 1.0, 14, 11 + sd, top, rim, .035); under(r, sd, rim, cs); blocks(0, -.15, ol, -.60, -2.9, -.25, 12, 4 + sd, .955, ('wallB', cs[0], 'path'), .72); [ivy(0, -.15, ol, -.05, a, n, sd + k) for k, (a, n) in enumerate(ivies)]; return ol
def peakT(*a): peak(*a)
