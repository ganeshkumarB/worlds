# UI Gallery: a control desk with things you can press. dial, tog1/2, fader, slide, swL/R, pop1/2 move in the page: keep their pivots
P.update(rim='c6b2e6', wall='e6dbf6', wallB='cdbbeb', deep='b7a4e2', deepB='a08fd6', deepC='9284cc')
island(4.35, 3); T1 = land(g, 0, .95, 1.0, 2.85, 1.05, 11, 24, 'lime', 'wall'); blocks(0, .95, T1, .42, -2.8, -.35, 9, 5, .955, ('wallB', 'white', 'path'), .55)
e = grp(0, .6, 1.10, 1.35, 0, None, None, .34)   # the desk
box(e, 0, 0, -.10, 3.12, 2.26, .34, 'white', .12); box(e, 0, 0, .12, 2.98, 2.12, .16, 'violet', .07); box(e, 0, 0, .22, 2.66, 1.84, .10, 'navy', .05)
[(cyl(e, a * 1.40, b * .97, .26, .055, .05, 'yellow', bev=.012, n=18), box(e, a * 1.40, b * .97, .305, .07, .014, .012, 'orange', 0)) for a in (-1, 1) for b in (-1, 1)]
cyl(e, -.70, .18, .31, .69, .06, 'grey', bev=.02); cyl(e, -.70, .18, .35, .62, .04, 'white', bev=.015); [ball(e, -.70 + .80 * cos(t), .18 + .80 * sin(t), .33, .036, 'glass' if k < 6 else 'blue', emit=.7 if k < 6 else 0) for k, t in enumerate([pi * (1.25 - 1.5 * q / 8) for q in range(9)])]
d = put('dial', -.70, .18, .42, 1); d.parent = e; cyl(d, 0, 0, 0, .50, .10, 'coralD', bev=.03); cyl(d, 0, 0, .06, .46, .28, 'coral', .41, .06); [box(d, .465 * cos(t), .465 * sin(t), .04, .06, .055, .22, 'coralD', .02, (0, 0, t)) for t in [2 * pi * q / 16 for q in range(16)]]; cyl(d, 0, 0, .32, .27, .035, 'pink', bev=.012); box(d, 0, .25, .325, .08, .26, .05, 'white', .02)
for i, c in enumerate(('violet', 'coral')):
    y = .50 - i * .50; box(e, .70, y, .30, 1.0, .46, .06, 'grey', .03); box(e, .70, y, .33, .88, .34, .05, 'mint' if i == 0 else 'blueD', .025); [box(e, .70 + a * .30, y, .375, .05, .16, .012, 'white', 0) for a in ((-1,) if i else (1,))]
    k = put(f'tog{i + 1}', .70, y, .50, 1); k.parent = e; cyl(k, (-.22, .22)[i], 0, -.11, .17, .16, 'white', bev=.05); cyl(k, (-.22, .22)[i], 0, .05, .11, .012, 'grey', bev=.004)
box(e, 0, -.66, .30, 2.36, .24, .05, 'grey', .02); box(e, 0, -.66, .33, 2.16, .09, .04, 'mint', .015); [box(e, -1.0 + k * .20, -.53, .315, .02, .06, .03, 'white', 0) for k in range(11)]
k = put('fader', .35, -.66, .40, 1); k.parent = e; box(k, 0, 0, 0, .28, .36, .19, 'white', .06); box(k, 0, 0, .185, .05, .30, .03, 'coral', .01); [box(k, a * .08, 0, .18, .02, .24, .02, 'grey', 0) for a in (-1, 1)]
for n_, x, y, c, on in (('swL', -2.65, -1.35, 'coral', 1), ('swR', 2.65, -1.45, 'violet', -1)):   # two switches as big as benches
    v = grp(x, y, 0, 1, -x * .06, None, None, -.12); box(v, 0, .06, -.04, 1.60, .62, .20, 'white', .06); pill(v, 0, .04, .56, 1.54, .42, .94, 'white', .07); pill(v, 0, -.06, .56, 1.34, .40, .74, c, .06); pill(v, 0, -.245, .56, 1.18, .05, .60, {'coral': 'coralD', 'violet': '8472dc'}[c], .02); [box(v, on * -.34, -.275, .49, .05, .03, .15, 'white', .01)] if on > 0 else tube(v, [(.34 + .075 * cos(t), -.28, .56 + .075 * sin(t)) for t in [2 * pi * k / 10 for k in range(11)]], .018, 'white')
    [ball(v, a * .70, -.16, .18, .035, 'yellow') for a in (-1, 1)]; k = put(n_, 0, -.2, .54, 1); k.parent = v; disc(k, on * .30, .05, 0, .295, .20, 'white', .06); disc(k, on * .30, -.14, 0, .19, .04, 'cream', .015); disc(k, on * .30, -.17, 0, .07, .03, 'yellow', .01)
[(box(g, a * 1.55, -3.15, -.04, .30, .40, .44, 'white', .07), ball(g, a * 1.55, -3.37, .22, .06, 'yellow')) for a in (-1, 1)]; bar(g, (-1.5, -3.15, .20), (1.5, -3.15, .20), .085, 'grey', 20); bar(g, (-1.45, -3.17, .20), (.25, -3.17, .20), .095, 'coral', 20); 
k = put('slide', .25, -3.25, .22, 1); ball(k, 0, 0, 0, .26, 'yellow'); disc(k, 0, -.22, 0, .11, .05, 'white', .015)
for i, (x, y, h, c) in enumerate(((-2.95, 1.2, 2.0, 'violet'), (2.95, 1.3, 2.6, 'coral'))):
    e = put(f'pop{i + 1}', x, y, 0, 1); cyl(e, 0, 0, -.05, .24, .16, 'white', bev=.05); cyl(e, 0, 0, .1, .065, h - .1, 'wood', bev=.015, n=18); cyl(e, 0, 0, h * .55, .085, .06, 'yellow', bev=.015, n=18); disc(e, 0, -.02, h + .17, .45, .16, 'white', .05); disc(e, 0, -.14, h + .17, .37, .10, c, .04)
    [bar(e, a, b, .042, 'white') for a, b in ((((-.17, -.27, h + .17), (-.04, -.27, h + .05)), ((-.04, -.27, h + .05), (.18, -.27, h + .31))) if i == 0 else (((0, -.27, h - .01), (0, -.27, h + .35)), ((-.18, -.27, h + .17), (.18, -.27, h + .17))))]
    [box(e, .52 * cos(t), 0, h + .17 + .52 * sin(t), .10, .05, .035, 'yellow', .01, (0, -t, 0)) for t in (.5, 1.57, 2.64)]
# a pointer resting on the grass
v = grp(-2.30, -3.42, .02, .62, .25, None, None, -.25); prof(v, [(0, .95), (0, .12), (.19, .28), (.32, 0), (.46, .07), (.33, .34), (.58, .36)], .16, 'white', bev=.045); prof(v, [(.07, .74), (.07, .30), (.22, .42), (.40, .44)], .18, 'blue', bev=.02)
tree(3.62, .15, 0, .95, 'tree1', fruit='coral'); pine(-3.65, .05, 0, 1.15, 'tree2'); bush(-3.35, -2.2, 0, .85, fl='pink')
patch(-2.6, -2.9, .60, 2); patch(2.35, -3.0, .52, 4)
for x, y, z, c in ((-2.85, -2.82, 0, 'white'), (-2.62, -3.0, 0, 'pink'), (2.25, -3.18, 0, 'white'), (2.5, -3.02, 0, 'pink')): flower(x, y, z, c)
[stone(*q) for q in ((-3.75, -1.55, 0, .20),)]
