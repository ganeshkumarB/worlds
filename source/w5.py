# the sky: three clouds, a balloon, a bird with loose wings, a paper plane; laid out apart, each its own part
def puff(n_, x, balls):
    e = put(n_, x, 0, 0, 1); bm = bmesh.new()
    for a, b, h, r_ in balls: bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=r_, matrix=Matrix.Translation((a, b, h)))
    me = D.meshes.new('c'); bm.to_mesh(me); bm.free(); me.materials.append(mat('fdfaff')); o = D.objects.new('c', me); S.collection.objects.link(o); o.parent = e; m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .05; m.use_smooth_shade = True; m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 6; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = .16
puff('cloud1', -9, ((-1.35, 0, -.05, .52), (-.65, .05, .25, .74), (.25, 0, .32, .80), (1.05, .05, .10, .62), (1.62, 0, -.12, .40), (-.2, -.30, -.10, .55), (.70, -.28, -.12, .50)))
puff('cloud2', -4, ((-1.45, 0, -.10, .45), (-.85, .05, .10, .62), (.05, 0, .30, .84), (.90, .05, .22, .66), (1.50, 0, -.06, .46), (-.35, -.35, -.10, .52), (.50, -.35, -.10, .54)))
puff('cloud3', 1, ((-1.50, 0, -.08, .48), (-.80, 0, .22, .66), (.0, .05, .16, .70), (.75, 0, .34, .72), (1.45, .05, .0, .52), (-.30, -.30, -.12, .50), (.55, -.30, -.12, .50)))
bl = put('balloon', 5, 0, 0, 1); n = 48; prf = [(.20, .16), (.42, .38), (.70, .72), (.92, 1.12), (.99, 1.45), (.90, 1.80), (.66, 2.07), (.34, 2.22), (.04, 2.26)]
_c = [Vector(p) for p in prf]; prf = [tuple(.5 * (2 * _c[i] + (_c[i + 1] - _c[max(0, i - 1)]) * t + (2 * _c[max(0, i - 1)] - 5 * _c[i] + 4 * _c[i + 1] - _c[min(8, i + 2)]) * t * t + (3 * _c[i] - _c[max(0, i - 1)] - 3 * _c[i + 1] + _c[min(8, i + 2)]) * t ** 3)) for i in range(8) for t in (0, .25, .5, .75)] + [prf[-1]]
for k in range(8):   # eight clean stripes
    v = []; m = 9
    for r_, z in prf: v += [(r_ * (1 + .045 * sin(pi * q / (m - 1))) * cos(t), r_ * (1 + .045 * sin(pi * q / (m - 1))) * sin(t), z) for q in range(m) for t in (2 * pi * (k + q / (m - 1)) / 8,)]
    o = obj(bl, v, [(i * m + q, i * m + q + 1, (i + 1) * m + q + 1, (i + 1) * m + q) for i in range(len(prf) - 1) for q in range(m - 1)], ('cream', 'coral')[k % 2], 0); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
cyl(bl, 0, 0, .08, .20, .10, 'coralD', .22, .03); [ball(bl, 1.0 * cos(t + pi / 8), 1.0 * sin(t + pi / 8), 1.36, .045, 'yellow') for t in [pi * k / 4 for k in range(8)]]; box(bl, 0, 0, -.75, .54, .54, .42, 'wood', .08); [box(bl, 0, 0, -.66 + q * .13, .56, .56, .025, 'woodD', .008) for q in range(3)]; box(bl, 0, 0, -.38, .64, .64, .09, 'path', .035); [bar(bl, (a * .26, b * .26, -.34), (a * .14, b * .14, .12), .02, 'woodD', 8) for a in (-1, 1) for b in (-1, 1)]; [ball(bl, a * .32, -.32, -.55, .07, 'yellow', (1, 1, 1.3)) for a in (-1, 1)]
e = put('bird', 9, 0, 0, 1); ball(e, 0, 0, 0, .22, 'white', (1.5, .85, .9)); ball(e, .28, 0, .14, .16, 'white'); cyl(e, .41, 0, .13, .05, .16, 'yellow', .005, .01, (0, pi / 2, 0), 16); [ball(e, .36, q * .125, .19, .024, 'navy') for q in (-1, 1)]; [ball(e, .33, q * .145, .12, .03, 'pink', (1, .4, .8)) for q in (-1, 1)]; prof(e, [(-.30, .02), (-.56, .10), (-.54, -.02), (-.30, -.06)], .20, 'blue', bev=.025); ball(e, .22, 0, .015, .13, 'coral', (.8, 1.1, .35))
for n_, q in (('wingL', 1), ('wingR', -1)): e = put(n_, 11 + q, 0, 0, 1); ball(e, -.03, q * .24, 0, .26, 'blue', (.62, 1.15, .14)); ball(e, -.05, q * .34, .012, .18, 'blueD', (.6, 1.05, .16))
e = put('plane', 14, 0, 0, 1)
for a in (-1, 1): o = obj(e, [(0, -.75, 0), (a * .55, .5, .12), (a * .05, .42, .04)], [(0, 1, 2) if a > 0 else (0, 2, 1)], 'white', 0); so = o.modifiers.new('q', 'SOLIDIFY'); so.thickness = .04
o = obj(e, [(0, -.75, 0), (0, .42, .05), (0, .42, -.24)], [(0, 1, 2)], 'grey', 0); so = o.modifiers.new('q', 'SOLIDIFY'); so.thickness = .06; so.offset = 0
