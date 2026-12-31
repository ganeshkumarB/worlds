# Mascot Gallery: Sunny and Puppy's home on a green hill
P.update(rim='e8b594', wall='f7dcc0', wallB='efc3a4', deep='cf9a92', deepB='bd90ac', deepC='ab88bc')
island(4.45, 5); T1 = land(g, .95, 1.45, .72, 2.75, .76, 12, 27, 'lime', 'wall'); T2 = land(g, 1.2, 1.6, 1.36, 2.05, .70, 10, 35, 'limeB', 'wall'); blocks(.95, 1.45, T1, .22, -2.9, -.3, 8, 6, .955, ('wallB', 'white', 'path'), .3); ivy(.95, 1.45, T1, .69, -2.35, 5, 2)
e = put('home', 1.35, .95, 1.36, .98, -.12)
box(e, 0, 0, -.05, 2.15, 1.60, .20, 'white', .06); box(e, 0, 0, .12, 1.72, 1.24, 1.14, 'cream', .07); prof(e, [(-.84, 0), (0, .84), (.84, 0)], 1.16, 'cream', z=1.22, bev=.03); [box(e, 0, -.625, .32 + k * .19, 1.62, .02, .02, 'path', 0) for k in range(5)]; gable(e, 2.18, 1.62, 1.12, 1.0, 'coral')
for a in (-1, 1):
    for k in range(4): t_ = (k + .55) / 4; box(e, a * 1.10 * (1 - t_), 0, 1.25 + 1.02 * t_, .35, 1.74, .055, 'coral' if k % 2 else 'coralD', .022, (0, a * .745, 0))
    win(e, a * .56, -.62, .50, .32, .38); box(e, a * .56, -.72, .36, .54, .18, .13, 'wood', .03); [ball(e, a * .56 + (k - 1.5) * .12, -.74, .53, .062, c) for k, c in enumerate(('yellow', 'pink', 'white', 'coral'))]
box(e, 0, 0, 2.27, .20, 1.78, .11, 'cream', .04)
box(e, 0, -.62, .13, .50, .10, .84, 'yellow', .08); box(e, 0, -.665, .20, .36, .05, .70, 'orange', .06); disc(e, 0, -.69, .74, .09, .04, 'glass', .01, emit=.5); ball(e, .13, -.72, .52, .035, 'white'); box(e, 0, -.86, -.06, .70, .34, .14, 'white', .04); box(e, 0, -.74, 1.02, .64, .24, .06, 'coralD', .02)
disc(e, 0, -.56, 1.52, .215, .11, 'yellow', .04); [ball(e, q * .075, -.68, 1.56, .025, 'navy') for q in (-1, 1)]; tube(e, [(-.075, -.685, 1.48), (0, -.69, 1.445), (.075, -.685, 1.48)], .015, 'navy')
box(e, .58, .25, 1.72, .32, .32, .72, 'white', .05); box(e, .58, .25, 2.40, .40, .40, .11, 'coralD', .03); [ball(e, .60 + k * .09, .25, 2.68 + k * .25, .12 + k * .035, 'white') for k in range(3)]
cyl(e, -.20, 0, 2.05, .034, .50, 'green', bev=.005, n=14); [ball(e, -.20 + q * .20, 0, 2.56, .19, 'lime', (1.2, .42, .52), rot=(0, -q * .3, 0)) for q in (-1, 1)]
e = put('kennel', 3.25, -.75, .02, .92, -.35); box(e, 0, .02, -.04, 1.16, .98, .12, 'white', .04); box(e, 0, 0, .06, .96, .80, .58, 'wood', .05); [box(e, 0, -.405, .18 + k * .13, .92, .02, .018, 'woodD', 0) for k in range(4)]; prof(e, [(-.47, 0), (0, .46), (.47, 0)], .74, 'wood', z=.62, bev=.02); gable(e, 1.24, 1.02, .58, .56, 'blue', .13)
[box(e, a * .62 * (1 - (k + .55) / 3), 0, .655 + .57 * (k + .55) / 3, .27, 1.08, .045, 'blue' if k % 2 else 'blueD', .018, (0, a * .74, 0)) for a in (-1, 1) for k in range(3)]; prof(e, [(-.24, 0), (-.24, .28)] + [(.24 * cos(t), .28 + .24 * sin(t)) for t in [pi - pi * k / 10 for k in range(11)]] + [(.24, 0)], .05, 'navy', y=-.40, z=.08, bev=.01)
v = grp(0, -.56, .72, 1, 0, e); bar(v, (-.13, 0, 0), (.13, 0, 0), .036, 'cream'); [ball(v, a * .15, 0, b * .036, .052, 'cream') for a in (-1, 1) for b in (-1, 1)]
e = put('bowl', 1.75, -2.95, .02, 1); cyl(e, 0, 0, 0, .33, .18, 'blue', .28, .04); cyl(e, 0, 0, .15, .30, .05, 'white', bev=.02); cyl(e, 0, 0, .17, .24, .04, 'woodD', bev=.01); [ball(e, .10 * cos(a), .10 * sin(a), .22, .07, 'wood') for a in (0, 1.3, 2.6, 3.9, 5.2)]; [ball(e, .312 * sin(t), -.312 * cos(t), .09, .035, 'white', (1, .5, 1)) for t in (-.6, 0, .6)]
e = put('toy', .25, -3.25, .24, 1); ball(e, 0, 0, 0, .25, 'coral'); tube(e, [(.243 * cos(a), .243 * sin(a) * .3 - .02, .243 * sin(a)) for a in [2 * pi * k / 16 for k in range(17)]], .034, 'white'); ball(e, .07, -.20, .10, .06, 'yellow', (1, .6, 1))
# the record player that opens the Mascot Gallery (it took the pond's place on 2026-12-31). "disc" turns on the page
e = put('player', -2.85, -1.45, 0, 1, .10); box(e, 0, 0, -.03, 1.66, 1.38, .14, 'woodD', .05); box(e, 0, 0, .09, 1.52, 1.24, .36, 'wood', .06); [disc(e, x, -.615, .27, .052, .07, 'yellow', .014) for x in (-.52, -.34, .34, .52)]; pill(e, 0, -.615, .27, .36, .06, .13, 'cream', .015)
cyl(e, -.10, -.06, .44, .575, .04, 'yellow', bev=.012, n=56); d = grp(-.10, -.06, .475, 1, 0, e, 'disc'); cyl(d, 0, 0, 0, .545, .045, 'navy', bev=.014, n=56); [tube(d, [(r_ * cos(2 * pi * k / 40), r_ * sin(2 * pi * k / 40), .046) for k in range(41)], .006, '3d467c') for r_ in (.29, .37, .45)]
cyl(d, 0, 0, .04, .20, .014, 'coral', bev=.004, n=36); cyl(d, 0, 0, .05, .12, .012, 'cream', bev=.003, n=28); [box(d, .155 * cos(t), .155 * sin(t), .052, .055, .022, .008, 'cream', .002, (0, 0, t + pi / 2)) for t in (0, pi / 2, pi, 3 * pi / 2)]; cyl(d, 0, 0, .05, .018, .07, 'yellow', bev=.005, n=14)
cyl(e, .55, .42, .43, .15, .09, 'yellow', .12, .02); tube(e, [(.55, .42, .50), (.58, .47, .86), (.50, .50, 1.14), (.30, .40, 1.27)], .052, 'yellow'); hd = Vector((-.20, -.86, .50)).to_track_quat('Z', 'Y').to_euler(); pr = [(.052, 0), (.075, .17), (.12, .35), (.215, .51), (.365, .64), (.56, .73), (.69, .76)]
for k in range(12):
    n = 5; o = obj(e, [(r_ * (1 + .05 * sin(pi * q / (n - 1)) * (i / 6)) * cos(2 * pi * (k + q / (n - 1)) / 12), r_ * (1 + .05 * sin(pi * q / (n - 1)) * (i / 6)) * sin(2 * pi * (k + q / (n - 1)) / 12), z) for i, (r_, z) in enumerate(pr) for q in range(n)], [(i * n + q, i * n + q + 1, (i + 1) * n + q + 1, (i + 1) * n + q) for i in range(6) for q in range(n - 1)], ('coral', 'coralD')[k % 2], 0, loc=(.31, .41, 1.26), rot=tuple(hd)); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .022
bar(e, (.62, -.12, .44), (.62, -.12, .66), .036, 'yellow', 16); ball(e, .62, -.12, .67, .055, 'yellow'); bar(e, (.62, -.12, .66), (.30, -.36, .60), .018, 'yellow'); box(e, .28, -.375, .525, .10, .075, .08, 'cream', .016, (0, 0, .64))
tree(-2.75, 1.05, 0, 1.55, 'tree1', fruit='coral'); tree(3.72, .55, 0, .95, 'tree2', 'orange', 'yellow', 'yellow', 'coral'); pine(-1.25, 2.35, .7, 1.25, 'tree3')
ribbon([(.75, -4.3), (.9, -3.6), (1.0, -2.7), (1.1, -1.9), (1.13, -1.35)], .60, 0, 'path'); flags(((.80, -4.0, .19), (.88, -3.55, .20), (1.02, -3.1, .19), (1.0, -2.65, .20), (1.12, -2.2, .19), (1.08, -1.78, .19)))
for k in range(7): box(g, 1.14, -1.42 + k * .235, -.05, .92, .30, .24 + k * .195, 'rock' if k % 2 else 'white', .04)
[(bar(g, (1.14 + a * .50, -1.42 + k * .235, 0), (1.14 + a * .50, -1.42 + k * .235, .62 + k * .195), .034, 'wood'), ball(g, 1.14 + a * .50, -1.42 + k * .235, .64 + k * .195, .055, 'yellow')) for a in (-1, 1) for k in (0, 3, 6)]; [bar(g, (1.14 + a * .50, -1.42, .50), (1.14 + a * .50, -.01, 1.67), .026, 'wood') for a in (-1, 1)]
F_ = [(-4.0, -.75), (-4.05, .0), (-3.8, .75), (-3.35, 1.45)]; [(cyl(g, x, y, -.05, .06, .68, 'wood', bev=.02, n=14), ball(g, x, y, .66, .065, 'yellow')) for x, y in F_]; [bar(g, (*a, h), (*b, h), .032, 'wood') for a, b in zip(F_, F_[1:]) for h in (.24, .46)]
lamp(-3.86, -1.35); bush(-3.55, -2.45, 0, .85, fl='white')
patch(-1.35, -3.55, .62, 2); patch(2.95, -2.35, .55, 4)
for x, y, z, c in ((-1.6, -3.5, 0, 'white'), (-1.38, -3.68, 0, 'pink'), (-1.1, -3.72, 0, 'yellow'), (2.85, -2.5, 0, 'white'), (3.1, -2.35, 0, 'pink')): flower(x, y, z, c)
[stone(*q) for q in ((3.7, -1.75, 0, .2),)]
