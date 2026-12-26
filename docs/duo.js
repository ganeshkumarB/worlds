// Sunny and Puppy as a pair: Sunny talks, Puppy does. Puppy also feels the weather and the festival, plays with Sunny when nobody
// touches anything, and now and then runs off with a bone. app.js calls tick() once a frame, after both have been placed.
// Every act is a generator: one `yield` is one frame. Any drag, tour, book or trip to another world ends it, and Puppy slides home.
// Nothing here runs in still mode. Places are [x, y] on the island, y negative = towards the visitor, all on free ground.
const PLACE = [   // front: a clear spot in front of Sunny · side: beside Sunny · far: where Puppy runs off to
  { front: [-1.0, -4.45], side: [-2.0, -3.75], far: [1.55, -4.35] },
  { front: [-1.0, -3.6], side: [-.30, -2.95], far: [1.95, -3.45] },
  { front: [-.8, -3.35], side: [-.1, -2.75], far: [1.05, -3.95] },
  { front: [-1.25, -3.6], side: [-.6, -3.0], far: [1.5, -3.4] },
  { front: [-1.2, -3.6], side: [-.65, -2.95], far: [.9, -3.55] }
];

export default function duo(c) {
  const { T, W, V, FEST, wx, talk, tone, pop, burst, mt, bit, scene, hop, press, woof, seen } = c, FLOOR = .04, TAU = Math.PI * 2;
  const mod = (a, n) => ((a % n) + n) % n, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ez = u => u * u * (3 - 2 * u), v = new T.Vector3(), w = new T.Vector3(), ax = new T.Vector3(), qa = new T.Quaternion(), qb = new T.Quaternion();
  let gen = null, name = '', world = -1, dt = 0, t = 0, calmT = 0, P = null, yaw = 0, aim = 0, lift = 0, nod = 0, nodTo = 0, shake = 0, shiver = 0, glance = 0, glanceTo = 0, held = null, twirl = 0, hold = 0, wetT = 5, snowT = 5, playT = 0, turn = 0, away = 0, head = null, muzzle = null;
  const off = new T.Vector3(), base = {};   // base: where Puppy stays after an act (beside the camp fire)
  const at = (p, out, h = 0) => out.copy(V(p[0], p[1], FLOOR + h)).applyMatrix4(W[world].f.matrixWorld);
  const home = () => base[world] || W[world].pup, sun = () => W[world].sunny;
  const act = (n, once = false) => { const p = c.pup(); if (p.cur === n && !once) return; p.busy = false; p.play(n, .16, once); };
  const joy = (n, once = true) => { const s = c.sunny(); if (!c.asleep()) { s.busy = false; s.play(n, .2, once); } };
  const say = (s, sec = 3) => talk(s, sec, true);   // shown above Sunny, not read out: a screen reader is not interrupted by play
  const to = (a, b) => Math.atan2(b[0] - a[0], -(b[1] - a[1]));
  const face = b => { aim = to([P.x, P.y], b); };
  const bark = () => { act('Bark', true); tone(470, .10, .12, 190); tone(250, .06, .14, 120); };

  // ---- small steps
  function* wait(s) { while ((s -= dt) > 0) yield; }
  function* run(p, speed = 3.6) { act('Run'); for (let n = 0; n < 600; n++) { const x = p[0] - P.x, y = p[1] - P.y, d = Math.hypot(x, y), s = speed * dt; if (d <= s) { P.x = p[0]; P.y = p[1]; break; } aim = Math.atan2(x, -y); P.x += x / d * s; P.y += y / d * s; lift = Math.abs(Math.sin(t * 13)) * .09; act('Run'); yield; } lift = 0; }
  function* back() { yield* path([P.x, P.y], home()); aim = 0; act(base[world] ? 'Sit_Idle' : 'Idle_Tail_Wag'); yield* wait(.7); act('Sit_Idle'); }
  function* path(a, b, speed) { const s = sun(), f = PLACE[world].front; if (Math.min(a[0], b[0]) < s[0] && Math.max(a[0], b[0]) > s[0] && Math.max(a[1], b[1]) > f[1] + .35) yield* run(f, speed); yield* run(b, speed); }   // never through Sunny: round the front
  function* fly(o, a, b, h, sec) { for (let u = 0; u < 1; u += dt / sec) { o.position.lerpVectors(a, b, u); o.position.y += Math.sin(Math.PI * u) * h; o.rotation.x += dt * 7; o.rotation.z += dt * 4; yield; } o.position.copy(b); }
  function* spin(sec) { for (let u = 0; u < 1; u += dt / sec) { twirl = ez(u) * TAU; yield; } twirl = 0; }
  function* leap(h = .55, sec = .5) { for (let u = 0; u < 1; u += dt / sec) { lift = Math.sin(Math.PI * u) * h; yield; } lift = 0; c.pup().sv = -2.6; }
  function* shakeOff(sec = 1.1) { for (let u = 0; u < 1; u += dt / sec) { shake = Math.sin(Math.PI * u); yield; } shake = 0; }

  // ---- things to carry. Made when first needed, never on a visit that does not get there
  const made = {}, thing = n => made[n] ??= THINGS[n](new T.Group()), show = (n, on = true) => { const o = thing(n); o.visible = on; return o; };
  const THINGS = {
    ball(g) { bit(g, new T.SphereGeometry(.2, 22, 16), mt('#ff6a4a'), 0, 0, 0); const r = bit(g, new T.TorusGeometry(.2, .028, 8, 28), mt('#fff6e6'), 0, 0, 0); r.rotation.x = 1.2; return g; },
    bone(g) { const m = mt('#fff6e6'); bit(g, new T.CylinderGeometry(.06, .06, .4, 12), m, 0, 0, 0).rotation.z = Math.PI / 2; for (const s of [-1, 1]) for (const y of [-1, 1]) bit(g, new T.SphereGeometry(.09, 12, 9), m, s * .21, y * .065, 0); return g; },
    cane(g) { ['#8d5a9b', '#7c4d8c', '#8d5a9b', '#7c4d8c', '#8d5a9b'].forEach((k, i) => { bit(g, new T.CylinderGeometry(.06, .06, .30, 12), mt(k), (i - 2) * .31, 0, 0).rotation.z = Math.PI / 2; if (i) bit(g, new T.CylinderGeometry(.07, .07, .03, 12), mt('#d8c06a'), (i - 2.5) * .31, 0, 0).rotation.z = Math.PI / 2; }); for (const a of [-.5, 0, .5]) { const l = bit(g, new T.ConeGeometry(.045, .5, 6), mt('#5fa544'), .98, a * .3, 0); l.rotation.z = -Math.PI / 2 + a; } return g; },
    gift(g) { bit(g, new T.BoxGeometry(.4, .34, .4), mt('#3f9d6a'), 0, 0, 0); bit(g, new T.BoxGeometry(.09, .35, .41), mt('#ffd15c'), 0, 0, 0); bit(g, new T.BoxGeometry(.41, .35, .09), mt('#ffd15c'), 0, 0, 0); for (const s of [-1, 1]) { const o = bit(g, new T.TorusGeometry(.08, .025, 8, 18), mt('#ffd15c'), s * .08, .22, 0); o.rotation.z = s * .5; } return g; },
    egg(g) { bit(g, new T.SphereGeometry(.19, 20, 14), mt('#ff9fbd'), 0, 0, 0).scale.y = 1.3; for (const y of [-.07, .08]) bit(g, new T.TorusGeometry(.18, .022, 8, 26), mt('#fff6e6'), 0, y, 0).rotation.x = Math.PI / 2; return g; },
    flag(g) { bit(g, new T.CylinderGeometry(.02, .02, .8, 8), mt('#e8d3a8'), 0, .12, 0); ['#ff9933', '#ffffff', '#138808'].forEach((k, i) => bit(g, new T.BoxGeometry(.5, .105, .02), mt(k), .26, .44 - i * .105, 0)); return g; },
    flower(g) { const y = mt('#ffc93a'), o = mt('#f58a1e'); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; bit(g, new T.SphereGeometry(.075, 10, 8), k % 2 ? y : o, Math.cos(a) * .15, Math.sin(a) * .15, 0); } bit(g, new T.SphereGeometry(.1, 12, 9), o, 0, 0, .03); return g; }
  };
  const drop = o => { if (o === held) held = null; scene.attach(o); return o; };
  const take = n => { if (held) held.visible = false; held = show(n); c.pup().root.add(held); held.rotation.set(0, 0, 0); held.scale.setScalar(1 / c.pup().s * .82); return held; };
  const loose = (n, p) => { const o = show(n); scene.add(o); o.scale.setScalar(.82); o.position.copy(p); return o; };
  const clear = () => { for (const k in made) made[k].visible = false; held = null; };

  // ---- 1 · Sunny talks, Puppy does: once in every world
  const SHOW = [
    function* () { const b = W[0].parts.brand; say('Puppy, show them the work', 3.2); joy('SUNNY_HELLO'); yield* wait(1); yield* path([P.x, P.y], [-.7, -4.45]); yield* run([1.35, -4.1]); face([1.25, -2.7]); yield* wait(.35); bark(); if (b?.userData.r) hop(b.userData.r, 1.8); yield* wait(.7); aim = 0; act('Greeting', true); say('Tap a building to open it', 4); yield* wait(1.8); yield* back(); },
    function* () { const s = W[1].parts.slide; say('Press it, Puppy', 3); joy('SUNNY_HELLO'); yield* wait(.9); yield* run([.75, -3.95]); yield* run([.95, -3.5]); face([.25, -3.25]); act('Play_Bow', true); yield* wait(.5); if (s?.userData.r) press(s.userData.r); yield* leap(.35, .4); act('Happy_Bounce', true); yield* wait(.5); say('Good dog. Now you try one', 4); aim = 0; yield* wait(1.3); yield* run([.55, -3.95]); yield* back(); },
    function* () { say('Dance, Puppy', 3); joy('SUNNY_CELEBRATE'); yield* run([.55, -3.9]); aim = 0; act('Happy_Bounce'); const h = c.host(); h?.play('celebrate', .2, true); for (let k = 0; k < 4; k++) { [523, 659, 784, 1046].slice(k, k + 1).forEach(f => tone(f, .05, .22, f)); if (k === 2) yield* spin(.55); else yield* wait(.55); } act('Paw_Wave', true); yield* wait(1); yield* back(); },
    function* () { const h = c.host(); say('Ask Pixi something, Puppy', 3); joy('SUNNY_THINK'); yield* run([.75, -3.3]); face([1.55, -2.2]); yield* wait(.3); bark(); yield* wait(.8); h?.play('power', .15, true); yield* wait(.8); say('It wants more treats', 3.5); joy('SUNNY_LAUGH'); aim = 0; act('Love_Face', true); yield* wait(1.6); yield* back(); },
    function* () { say('Come sit by the fire, Puppy', 3.5); joy('SUNNY_HELLO'); yield* wait(.8); base[4] = [.62, -1.75]; yield* run([1.0, -2.2]); yield* run(base[4]); aim = -.5; act('Idle_Tail_Wag'); yield* wait(1.2); act('Sit_Idle'); }
  ];

  // ---- 2 · the weather and the festival
  function* rain() { act('Idle_Tail_Wag'); yield* wait(.3); at([P.x, P.y], v, .8); burst('drop', v, 12); burst('drop', w.copy(v).add(ax.set(.4, .2, .2)), 8); c.noise(1500, .05, .5, .7); yield* shakeOff(); if (turn++ % 2 === 0) { say(['Hey, I just dried off', 'Not on me, Puppy'][(turn >> 1) % 2], 3); joy('STATE_SURPRISED'); c.sunny().sv -= 1.6; } act('Sit_Idle'); yield* wait(.5); }
  function* snow() { act('Play_Bow', true); nodTo = -.5; yield* wait(.7); act('Happy_Bounce'); yield* leap(.6, .55); yield* wait(.1); yield* leap(.45, .5); nodTo = 0; bark(); if (turn++ % 2 === 0) say('You caught one, Puppy', 3); yield* wait(.8); act('Sit_Idle'); }
  function* storm() { const s = PLACE[world].side; act('Run'); yield* path([P.x, P.y], s, 5); aim = world ? -.5 : .5; act('Sit_Idle'); shiver = 1; nodTo = .32; glanceTo = world ? .4 : -.4; yield* wait(.4); say('It’s only thunder, Puppy', 4); joy('STATE_CURIOUS'); while (wx.storm > .4) yield; shiver = 0; nodTo = 0; say('See? All gone', 3); act('Greeting', true); yield* wait(1); yield* back(); }
  const PROP = { pongal: ['cane', 'That’s for Pongal, Puppy', 'Puppy found the sugarcane'], tamil: ['flower', 'Puppy brought a flower'], onam: ['flower', 'One more flower, Puppy'], ganesh: ['flower', 'Puppy brought a flower'], navaratri: ['flower', 'Puppy brought a flower'], diwali: ['flower', 'Puppy brought a flower'], eid: ['gift', 'A gift from Puppy'], flag: ['flag', 'Hold it high, Puppy'], christmas: ['gift', 'Is that one for me?'], newyear: ['gift', 'Is that one for me?'], lunar: ['gift', 'Is that one for me?'], easter: ['egg', 'Puppy found an egg'], halloween: ['bone', 'Spooky snack, Puppy'], holi: ['ball', 'Colours everywhere'] }[FEST];
  function* parade() { const [o, l] = PROP, p = PLACE[world]; say(PROP[2] || l, 3.4); take(o); joy('SUNNY_EXCITED'); yield* path([P.x, P.y], p.far); if (FEST === 'holi') { at([P.x, P.y], v, 1); burst('paper', v, 20); } yield* path([P.x, P.y], p.front); aim = 0; act('Happy_Bounce'); yield* spin(.9); aim = Math.PI - .5 * Math.sign(sun()[0] - P.x || 1); if (FEST === 'pongal') say(l, 3); const g = drop(thing(o)); yield* fly(g, g.position.clone(), at(sun(), new T.Vector3(), 1.1), .5, .4); g.visible = false; at(sun(), v, 1.6); burst('heart', v, 4); joy('SUNNY_LAUGH'); yield* wait(.8); yield* back(); }

  // ---- 3 · little plays, when nobody has touched anything for a while
  function* ball() { const p = PLACE[world], s = new T.Vector3(), f = new T.Vector3(), b = loose('ball', at(sun(), s, 1.0)); glanceTo = .35; say('Fetch!', 1.8); joy('SUNNY_JUMP'); c.sunny().sv += 2; tone(420, .05, .16, 700); at(p.far, f, .18); act('Play_Bow'); const go = path([P.x, P.y], [p.far[0] - .45, p.far[1]], 4.4); yield* both(fly(b, s.clone(), f, 1.9, .95), late(go, .35)); pop(300); take('ball'); act('Idle_Tail_Wag'); aim = 0; yield* wait(.45); yield* path([P.x, P.y], p.front); aim = Math.PI; yield* wait(.15); const g = drop(b); at(sun(), f, 1.1); yield* fly(g, g.position.clone(), f, .7, .4); g.visible = false; pop(420); say('Good catch', 2.4); joy('SUNNY_CELEBRATE'); glanceTo = 0; aim = 0; act('Happy_Bounce'); yield* wait(1.1); yield* back(); }
  function* sneak() { const s = PLACE[world].side; joy('SUNNY_IDLE', false); glanceTo = world ? -.5 : .5; act('Play_Bow'); yield* wait(.8); yield* path([P.x, P.y], s, 1.1); face(sun()); yield* wait(.55); bark(); c.sunny().sv += 3.4; joy('STATE_SURPRISED'); yield* wait(.7); say('Puppy!', 2); glanceTo = world ? .45 : -.45; act('Happy_Bounce'); yield* wait(.8); joy('SUNNY_LAUGH'); yield* wait(1.2); glanceTo = 0; yield* back(); }
  function* laps() { const p = PLACE[world]; act('Play_Bow', true); yield* wait(.6); for (let k = 0; k < 2; k++) { yield* path([P.x, P.y], p.far, 4.8); glanceTo = .5; yield* path([P.x, P.y], p.front, 4.8); glanceTo = -.2; c.sunny().sv += 1.6; } joy('SUNNY_LAUGH'); say('Slow down, Puppy', 2.6); aim = 0; glanceTo = 0; act('Greeting', true); yield* wait(1.1); yield* back(); }
  function* off_(bone) { const p = PLACE[world]; if (!bone) { act('Play_Bow', true); yield* wait(.5); } yield* path([P.x, P.y], p.far, 4.6); aim = .6; if (!bone) act('Happy_Bounce'); else act('Idle_Tail_Wag'); glanceTo = .5; yield* wait(.5); say('Hey, come back!', 2.8); joy('SUNNY_JUMP'); yield* wait(1.1); aim = -1.2; act('Sit_Idle'); nodTo = .15; yield* wait(1); nodTo = 0; glanceTo = .2; yield* path([P.x, P.y], p.front, 3); aim = 0; act('Love_Face', true); at([P.x, P.y], v, 1.2); burst('heart', v, 5); tone(520, .05, .3, 780); yield* wait(.5); say('I can’t stay cross with you', 3); yield* wait(1); if (bone) clear(); glanceTo = 0; yield* back(); }
  function* bone(r) { const f = at(PLACE[world].front, new T.Vector3(), .1), s = r.o.getWorldPosition(new T.Vector3()); s.y += (r.o.userData.h || 1) * .8; const o = loose('bone', s); tone(330, .06, .2, 620); face(PLACE[world].front); act('Idle_Tail_Wag'); yield* fly(o, s, f, 1.5, .85); pop(260); const x = PLACE[world].front; yield* path([P.x, P.y], x, 4.6); take('bone'); yield* wait(.2); yield* off_(true); }
  function* doze() { const s = PLACE[world].side; if (!base[world]) yield* path([P.x, P.y], s, 1.8); aim = world ? -.35 : .35; act('Sit_Idle'); nodTo = .62; while (c.asleep()) { lift = Math.sin(t * 1.5) * .008; yield; } lift = 0; nodTo = 0; act('Greeting', true); yield* wait(.9); if (!base[world]) yield* back(); }
  function* late(g, s) { yield* wait(s); yield* g; }
  function* both(a, b) { let x = false, y = false; while (!(x && y)) { x ||= a.next().done; y ||= b.next().done; if (!(x && y)) yield; } }

  const PLAYS = [ball, sneak, laps, off_];
  const start = (n, g) => { name = n; gen = g; if (!P) { const h = home(); P = { x: h[0], y: h[1] }; yaw = aim = 0; } };
  const cancel = () => { if (gen) { gen = null; name = ''; away = .6; const p = c.pup(); p.busy = false; } clear(); lift = twirl = nodTo = shake = shiver = glanceTo = 0; };

  function tick(d, now, free) {   // free: nothing else is going on (no drag, tour, book, trip, intro)
    dt = d; t = now; const p = c.pup(), s = c.sunny(); if (!p || !s) return; head ??= p.body.getObjectByName('Head'); muzzle ??= p.body.getObjectByName('Muzzle');
    const i = mod(Math.round(c.pos()), c.N()), ok = free && Math.abs(c.pos() - Math.round(c.pos())) < .02 && !p.fly && !s.fly;
    if (!ok || i !== world) { cancel(); P = null; calmT = 0; world = i; for (const k in base) if (+k !== i) delete base[k]; }
    else { calmT += dt;
      if (!gen && calmT > .4) { const idle = c.idle(), quiet = !c.talking() && !p.busy && !s.busy;
        wetT -= dt; snowT -= dt;
        if (c.asleep()) start('doze', doze());
        else if (wx.storm > .6 && calmT > 1.5) start('storm', storm());
        else if (quiet && !seen.has(i) && calmT > 2.6) { seen.add(i); start('show', SHOW[i]()); playT = 0; }
        else if (quiet && wx.rain > .4 && wetT < 0) { wetT = 11 + Math.random() * 5; start('rain', rain()); }
        else if (quiet && wx.snow > .4 && snowT < 0) { snowT = 14 + Math.random() * 6; start('snow', snow()); }
        else if (quiet && idle > 7 && (playT -= dt) < 0) { playT = 7; const n = turn++; start('play', PROP && n % 3 === 0 ? parade() : PLAYS[n % PLAYS.length]()); }
      }
      let done = false; if (gen) try { done = gen.next().done; } catch (e) { console.error(e); done = true; P = null; }   /* a slip in an act never stops the page */
      if (done) { gen = null; name = ''; clear(); nodTo = glanceTo = 0; if (p.cur === 'Run') act('Sit_Idle'); }
    }
    // put Puppy where the act says, on top of where app.js has placed it
    if (P) { at([P.x, P.y], v); at(W[world].pup, w); off.subVectors(v, w); if (!gen && off.lengthSq() < 1e-4) P = null; } else { off.multiplyScalar(Math.exp(-9 * dt)); if (off.lengthSq() < 1e-5) off.set(0, 0, 0); }
    away = Math.max(0, away - dt);
    p.root.position.add(off); p.sh.position.x += off.x; p.sh.position.z += off.z; if (lift) { p.root.position.y += lift; p.sh.scale.setScalar(1 - clamp(lift) * .45); }
    { const k = mod(aim - yaw + Math.PI, TAU) - Math.PI; yaw += k * (1 - Math.exp(-11 * dt)); hold += ((P ? 1 : 0) - hold) * (1 - Math.exp(-9 * dt)); if (hold > .002) { const y = p.root.rotation.y; p.root.rotation.y = y + (mod(yaw - y + Math.PI, TAU) - Math.PI) * hold + twirl; } else yaw = 0; }
    if (shake) { p.root.rotation.y += Math.sin(t * 40) * .34 * shake; p.root.rotation.z += Math.sin(t * 40 + 1.2) * .13 * shake; } if (shiver) p.root.position.x += Math.sin(t * 62) * .011 * shiver;
    nod += (nodTo - nod) * (1 - Math.exp(-6 * dt)); if (head && Math.abs(nod) > .004) { p.root.updateMatrixWorld(true); p.kept = [head, head.quaternion.clone()]; ax.set(1, 0, 0).applyQuaternion(p.root.quaternion); head.parent.getWorldQuaternion(qa); qb.setFromAxisAngle(ax, nod); head.quaternion.premultiply(qa.clone().invert().multiply(qb).multiply(qa)); }
    glance += (glanceTo - glance) * (1 - Math.exp(-5 * dt)); if (Math.abs(glance) > .004) s.root.rotation.y += glance;
    if (held) mouth(held);
  }
  function mouth(o, down = .02) { const p = c.pup(); if (!muzzle) return; p.root.updateMatrixWorld(true); muzzle.getWorldPosition(v); p.root.worldToLocal(v); o.position.set(v.x, v.y - down, v.z + .24); }
  return { tick, mouth, cancel, find: r => { if (!gen && r.o && /^(tree|toy|bowl|pencil)/.test(r.part || '') && world === r.w && !c.asleep()) start('bone', bone(r)); }, get on() { return !!gen || away > 0; }, get act() { return name; }, get P() { return P; }, play(n, ...a) { cancel(); P = null; start(n, ({ ball, sneak, laps, off: off_, parade, rain, snow, storm, show: SHOW[world] })[n](...a)); }, get world() { return world; } };
}
