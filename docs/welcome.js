// The first visit: a short guide in three steps (what is here, how to move, how to go in), and the moment a newly opened world comes unlocked.
// app.js calls tick() once a frame. Both are shown once and remembered in this browser; the page works the same without this file.
// To see them again: ?guide shows the guide, ?unlock plays the lock. The button "Guide" in the header opens the guide any time.
const LINE = ['Seven case studies', 'Ready-made UI to copy', 'Twenty mascots that make music', 'AI prompts with their results'];

export default function welcome(c) {
  const { T, W, V, K, UPCOMING, LOCK, NEW, still, mt, bit, tone, click, burst, pop, talk, go, live, nav, cameBack, newcomer } = c;
  const $ = id => document.getElementById(id), q = new URLSearchParams(location.search), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ez = u => u * u * (3 - 2 * u);
  const got = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v = '1') => { try { localStorage.setItem(k, v); } catch { /* storage off */ } };

  // ---------- the lock around the world that has just opened ----------
  const LK = 'worlds:unlocked' + NEW; let fresh = NEW >= 0 && !still.matches && (q.has('unlock') || !got(LK)), rig = null, t1 = -1, rest = 0, from = 0;
  const badge = nav.children[NEW]?.querySelector('.nw');
  if (fresh && badge) { badge.classList.add('shut'); badge.insertAdjacentHTML('afterbegin', LOCK); }
  const flip = () => { if (!badge?.classList.contains('shut')) return; badge.classList.remove('shut'); badge.classList.add('pops'); badge.querySelector('svg')?.remove(); };
  function build() {
    const g = new T.Group(), gold = mt('#ffc83a', .12), steel = mt('#8d84cf', .12), dark = mt('#2a1f5c', .05), cream = mt('#fff3da', .15), s = new T.Shape(), w = .72, h = .58, r = .24;
    s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    const lock = new T.Group(), body = bit(lock, new T.ExtrudeGeometry(s, { depth: .34, bevelSize: .07, bevelThickness: .07, bevelSegments: 4, curveSegments: 8 }), gold, 0, 0, -.17); body.castShadow = false;
    const hole = bit(lock, new T.CylinderGeometry(.15, .15, .04, 24), dark, 0, .08, .25); hole.rotation.x = Math.PI / 2; bit(lock, new T.BoxGeometry(.12, .30, .04), dark, 0, -.12, .25);
    const bow = new T.Group(); bow.position.set(.42, .5, 0); lock.add(bow); bit(bow, new T.TorusGeometry(.42, .105, 12, 28, Math.PI), steel, -.42, .30, 0); bit(bow, new T.CylinderGeometry(.105, .105, .44, 14), steel, 0, .10, 0); bit(bow, new T.CylinderGeometry(.105, .105, .44, 14), steel, -.84, .10, 0);
    // the key comes in from the front right, so its shape can be read; `spin` turns it on its own length
    const key = new T.Group(), spin = new T.Group(), pink = mt('#e8553f', .12); key.rotation.set(.28, .95, 0, 'YXZ'); key.add(spin); bit(spin, new T.TorusGeometry(.34, .11, 12, 28), pink, 0, 0, 1.42).rotation.y = Math.PI / 2; bit(spin, new T.CylinderGeometry(.085, .085, 1.1, 14), pink, 0, 0, .55).rotation.x = Math.PI / 2; bit(spin, new T.CylinderGeometry(.14, .14, .09, 16), pink, 0, 0, .98).rotation.x = Math.PI / 2; bit(spin, new T.BoxGeometry(.09, .28, .13), pink, 0, -.18, .10); bit(spin, new T.BoxGeometry(.09, .22, .11), pink, 0, -.16, .32); key.visible = false; lock.add(key);
    const at = V(0, -5.35, 1.0); lock.position.copy(at); lock.rotation.x = -.12; g.add(lock);
    const ring = new T.TorusGeometry(.17, .055, 8, 18), links = []; for (let k = 0; k < 34; k++) { const a = (k / 33 - .5) * 2.9, near = Math.cos(a), m = bit(g, ring, steel, 0, 0, 0); m.position.copy(V(5.15 * Math.sin(a), -5.1 * near, .72 + (1 - near) * .75)); m.rotation.set(k % 2 ? Math.PI / 2 : 0, -a * -1, 0, 'YXZ'); m.scale.set(1.45, 1, 1); links.push({ m, p: m.position.clone(), v: new T.Vector3(), w: Math.random() * 8 - 4, a }); }
    W[NEW].f.add(g); return { g, lock, at, bow, key, spin, links };
  }
  const IN = .55, TURN = 1.25, OPEN = 1.75, END = 3.6;   // seconds: the key arrives, turns, the lock gives way, all gone
    function play(dt, t) {
    const was = t1, { lock, at, bow, key, spin, links } = rig; t1 += dt; const hitT = s => was < s && t1 >= s;
    const fly = ez(clamp((t1 - .1) / (IN + .35))), turn = ez(clamp((t1 - TURN) / .3)); key.visible = t1 > .1; key.scale.setScalar(ez(clamp((t1 - .1) / .2)) || .001); key.position.set((1 - fly) * 3.4, .08 + (1 - fly) * 1.3, .26 + (1 - fly) * 2.4); spin.rotation.z = (1 - fly) * 6 - turn * Math.PI / 2;
    if (hitT(.1)) tone(700, .05, .4, 1300); if (hitT(IN + .4)) click(0, 1.2); if (hitT(TURN + .1)) { click(0, .8); click(.09, 1.3); }
    lock.rotation.z = t1 < OPEN ? Math.sin(t1 * 34) * .05 * clamp((t1 - TURN) / .2) : lock.rotation.z;
    if (hitT(OPEN)) {
      const p = lock.getWorldPosition(new T.Vector3()); burst('paper', p, 26); [523, 659, 784, 1047].forEach((f, k) => tone(f, .07, .5, f, k * .09)); click(0, .6);
      for (const l of links) l.v.set(Math.sin(l.a) * (2 + Math.random() * 2) + Math.random() - .5, 2.2 + Math.random() * 2.6, Math.cos(l.a) * (1.5 + Math.random() * 1.5));
      let n = 0; for (const r of live) if (r.w === NEW && r.part) setTimeout(() => { r.v = 3.4; }, 60 * (n++ % 14)); flip(); const s = c.sunny(); if (s && !s.fly) { s.busy = false; s.play('SUNNY_EXCITED', .15, true); s.sv += 2.4; } talk(`${W[NEW].name} is open`, 4); document.body.classList.add('justopen'); setTimeout(() => document.body.classList.remove('justopen'), 1600);
    }
    if (t1 > OPEN) { const u = t1 - OPEN, k = ez(clamp(u / .22)); bow.position.y = .5 + .26 * k; bow.rotation.y = -1.1 * ez(clamp((u - .12) / .3)); const d = Math.max(0, u - .55); lock.position.set(at.x, at.y + Math.min(.25, u * 1.2) - 7.5 * d * d, at.z + d * 1.6); lock.rotation.z = d * 1.3; for (const l of links) { l.v.y -= 11 * dt; l.m.position.addScaledVector(l.v, dt); l.m.rotation.x += l.w * dt; l.m.rotation.z += l.w * dt; } }
    if (t1 >= END) { rig.g.removeFromParent(); rig.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); rig = null; }
  }
  const done = () => { fresh = false; put(LK); };

  // ---------- the guide ----------
  const box = $('guide'), sayIt = s => { $('live').textContent = s; }; let page = -1, home = 0;
  const btn = (text, cls, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = f; return b; }, para = s => { const p = document.createElement('p'); p.textContent = s; return p; }, head = s => { const h = document.createElement('h2'); h.id = 'gT'; h.tabIndex = -1; h.textContent = s; return h; }, row = (...k) => { const d = document.createElement('div'); d.className = 'row'; d.append(...k); return d; }, count = n => { const p = para(`${n} of 3`); p.className = 'n'; return p; };
  const touch = matchMedia('(pointer:coarse)').matches, front = () => ((Math.round(c.to()) % c.N()) + c.N()) % c.N();
  function show(n, focus = true) {
    page = n; box.hidden = false; const B = document.body.classList; B.add('guiding'); B.toggle('g0', n === 0); B.toggle('g1', n === 1);
    if (n === 0) {
      const list = document.createElement('ul'); W.slice(0, K).forEach((w, i) => { const li = document.createElement('li'), b = btn('', 'w', () => { home = i; if (i !== front()) go(i); show(2); }), up = UPCOMING.has(i); b.innerHTML = `<img src="img/nav${i}.webp?v=9" alt="" width="56" height="56"><span><b></b><span></span></span><i class="${up ? 'up' : i === NEW ? 'nw' : ''}">${up ? LOCK + 'Upcoming' : i === NEW ? 'New' : 'Open'}</i>`; b.querySelector('b').textContent = w.name; b.querySelector('span span').textContent = LINE[i]; li.append(b); list.append(li); });
      box.replaceChildren(count(1), head('Four worlds to visit'), para('Each island is one part of my work. Two are open, two are on the way.'), list, row(btn('Show me how', 'go', () => show(1)), btn('Skip', '', close)));
    } else if (n === 1) {
      home = front(); const next = [NEW, 0, 1, 2, 3].find(i => i >= 0 && i !== home && !UPCOMING.has(i)) ?? (home + 1) % K;   // an open world, the new one first
      box.replaceChildren(count(2), head('Move between worlds'), para(touch ? 'Swipe sideways, or tap a small island below.' : 'Drag sideways, use the arrow keys, or press a small island in the corner.'), row(btn(`Go to ${W[next].name}`, 'go', () => { go(next); show(2); }), btn('Skip', '', close)));
    } else {
      const i = front(), up = UPCOMING.has(i), a = document.createElement('a'); a.className = 'go'; if (!up) { a.href = W[i].go[1]; a.textContent = W[i].go[0]; a.addEventListener('click', () => put('worlds:guide')); }
      box.replaceChildren(count(3), head(up ? 'This one opens soon' : 'Go inside'), para(up ? 'You can look around here. Its door opens when the lock is gone.' : `${touch ? 'Tap' : 'Click'} the island, or use this button. “All worlds” there brings you back.`), row(...(up ? [btn('Look around', 'go', close)] : [a, btn('Look around first', '', close)])));
    }
    if (focus) $('gT').focus({ preventScroll: true }); else sayIt('Guide: Four worlds to visit. Each island is one part of my work. Two are open, two are on the way.');
  }
  function close() { if (page < 0) return; const had = box.contains(document.activeElement); page = -1; box.hidden = true; document.body.classList.remove('guiding', 'g0', 'g1'); put('worlds:guide'); if (had) ($('links').querySelector('a,button') || nav.children[front()])?.focus({ preventScroll: true }); }
  $('how').onclick = () => { c.ham(false); c.endTour(false); show(0); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && page >= 0 && !e.defaultPrevented) close(); });
  let auto = q.has('guide') || newcomer && !cameBack && !got('worlds:guide');

  return {
    get on() { return page >= 0; }, get busy() { return t1 >= 0 && !!rig; }, close, show,
    tick(dt, t, calmly) {   // calmly: the page is open and nothing else is going on
      if (auto && calmly) { auto = false; show(0, false); }
      if (page >= 0) { const i = front(); if (i >= K) close(); else if (page === 1 && i !== home || page === 2 && i !== home) { home = i; show(2, box.contains(document.activeElement)); } }   // moved without the button: that was the lesson
      if (still.matches && (fresh || rig)) { flip(); if (rig) { rig.g.removeFromParent(); rig = null; } fresh = false; }
      if (fresh && !rig && W[NEW].parts?.base) rig = build();
      if (rig && t1 < 0) { rig.lock.rotation.z = Math.sin(t * 1.7) * .04; const here = calmly && page !== 0 && Math.abs(c.to() - c.pos()) < .02 && front() === NEW; rest = here ? rest + dt : 0; if (rest > .55) { done(); t1 = 0; } }
      else if (rig) play(dt, t);
    }
  };
}
