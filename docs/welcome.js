// The first visit: a short guide in three steps (what is here, how to move, how to go in), and the moment a newly opened world comes unlocked.
// app.js calls tick() once a frame. Both are shown once and remembered in this browser; the page works the same without this file.
// To see them again: ?guide shows the guide, ?unlock plays the lock. The button "Guide" in the header opens the guide any time.
const LINE = ['Seven case studies', 'Ready-made UI to copy', 'Twenty mascots that make music', 'AI prompts with their results'];

export default function welcome(c) {
  const { T, W, V, K, UPCOMING, LOCK, NEW, still, tone, click, talk, go, nav, cameBack, newcomer } = c;
  const $ = id => document.getElementById(id), q = new URLSearchParams(location.search), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ez = u => u * u * (3 - 2 * u);
  const got = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v = '1') => { try { localStorage.setItem(k, v); } catch { /* storage off */ } };

  // ---------- the lock around the world that has just opened ----------
  // one small lock over the island: it opens, becomes the New tag, and the tag goes to its place in the row of worlds
  const LK = 'worlds:unlocked' + NEW, OPEN = .25, TAG = .7, GO = 1.5, END = 2.05; let fresh = NEW >= 0 && !still.matches && (q.has('unlock') || !got(LK)), el = null, t1 = -1, rest = 0; const v = new T.Vector3();
  const badge = nav.children[NEW]?.querySelector('.nw');
  if (fresh && badge) { badge.classList.add('shut'); document.body.classList.add('shutnow'); badge.insertAdjacentHTML('afterbegin', LOCK); }
  const flip = () => { if (!badge?.classList.contains('shut')) return; badge.classList.remove('shut'); document.body.classList.remove('shutnow'); badge.classList.add('pops'); badge.querySelector('svg')?.remove(); };
  const build = () => { const d = document.createElement('div'); d.className = 'ulk'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<svg viewBox="0 0 24 24" width="34" height="34"><path class="sh" d="M8.500 11V8a3.500 3.500 0 0 1 7 0v3"/><rect x="6" y="11" width="12" height="8.500" rx="1.500"/></svg><b>New</b>'; document.body.append(d); return d; };
  function place(t, u) {   // u: 0 over the island, 1 on the row of worlds
    v.copy(V(0, 0, 4.1)).applyMatrix4(W[NEW].f.matrixWorld).project(c.cam()); const x = (v.x + 1) / 2 * innerWidth, y = Math.max(104, (1 - v.y) / 2 * innerHeight) + Math.sin(t * 2) * 3 * (1 - u), r = badge.getBoundingClientRect(), k = ez(u);
    el.style.transform = `translate(${x + (r.left + r.width / 2 - x) * k}px,${y + (r.top + r.height / 2 - y) * k - Math.sin(Math.PI * k) * 50}px) translate(-50%,-50%) scale(${1 - .45 * k})`; el.style.visibility = v.z < 1 && Math.abs(v.x) < .8 ? 'visible' : 'hidden';
  }
  function play(dt, t) {
    const was = t1; t1 += dt; const hit = s => was < s && t1 >= s; place(t, clamp((t1 - GO) / (END - GO)));
    if (hit(OPEN)) { el.classList.add('open'); click(0, 1.1); } if (hit(TAG)) { el.classList.add('new'); tone(659, .05, .3); tone(988, .05, .45, 988, .1); }
    if (t1 >= END) { flip(); tone(1319, .04, .4); talk(`${W[NEW].name} is open`, 4); document.body.classList.add('justopen'); setTimeout(() => document.body.classList.remove('justopen'), 1600); el.remove(); el = null; }
  }
  const done = () => { fresh = false; put(LK); };

  // ---------- the guide ----------
  const box = $('guide'), sayIt = s => { $('live').textContent = s; }; let page = -1, home = 0;
  const btn = (text, cls, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.onclick = f; return b; }, para = s => { const p = document.createElement('p'); p.textContent = s; return p; }, head = s => { const h = document.createElement('h2'); h.id = 'gT'; h.tabIndex = -1; h.textContent = s; return h; }, row = (...k) => { const d = document.createElement('div'); d.className = 'row'; d.append(...k); return d; }, count = n => { const p = para(`${n} of 3`); p.className = 'n'; return p; };
  const touch = matchMedia('(pointer:coarse)').matches, front = () => ((Math.round(c.to()) % c.N()) + c.N()) % c.N();
  function show(n, focus = true) {
    page = n; box.hidden = false; const B = document.body.classList; B.add('guiding'); B.toggle('g0', n === 0); B.toggle('g1', n === 1);
    if (n === 0) {
      const list = document.createElement('ul'); W.slice(0, K).forEach((w, i) => { const li = document.createElement('li'), b = btn('', 'w', () => { home = i; if (i !== front()) go(i); show(2); }), up = UPCOMING.has(i); b.innerHTML = `<img src="img/nav${i}.webp?v=10" alt="" width="56" height="56"><span><b></b><span></span></span><i class="${up ? 'up' : i === NEW ? 'nw' : ''}">${up ? LOCK + 'Upcoming' : i === NEW ? 'New' : 'Open'}</i>`; b.querySelector('b').textContent = w.name; b.querySelector('span span').textContent = LINE[i]; li.append(b); list.append(li); });
      box.replaceChildren(count(1), head('Four worlds to visit'), para('Each island is one part of my work. Three are open, one is on the way.'), list, row(btn('Show me how', 'go', () => show(1)), btn('Skip', '', close)));
    } else if (n === 1) {
      home = front(); const next = [NEW, 0, 1, 2, 3].find(i => i >= 0 && i !== home && !UPCOMING.has(i)) ?? (home + 1) % K;   // an open world, the new one first
      box.replaceChildren(count(2), head('Move between worlds'), para(touch ? 'Swipe sideways, or tap a small island below.' : 'Drag sideways, use the arrow keys, or press a small island in the corner.'), row(btn(`Go to ${W[next].name}`, 'go', () => { go(next); show(2); }), btn('Skip', '', close)));
    } else {
      const i = front(), up = UPCOMING.has(i), a = document.createElement('a'); a.className = 'go'; if (!up) { a.href = W[i].go[1]; a.textContent = W[i].go[0]; a.addEventListener('click', () => put('worlds:guide')); }
      box.replaceChildren(count(3), head(up ? 'This one opens soon' : 'Go inside'), para(up ? 'You can look around here. Its door opens when the lock is gone.' : `${touch ? 'Tap' : 'Click'} the island, or use this button. “All worlds” there brings you back.`), row(...(up ? [btn('Look around', 'go', close)] : [a, btn('Look around first', '', close)])));
    }
    if (focus) $('gT').focus({ preventScroll: true }); else sayIt('Guide: Four worlds to visit. Each island is one part of my work. Three are open, one is on the way.');
  }
  function close() { if (page < 0) return; const had = box.contains(document.activeElement); page = -1; box.hidden = true; document.body.classList.remove('guiding', 'g0', 'g1'); put('worlds:guide'); if (had) ($('links').querySelector('a,button') || nav.children[front()])?.focus({ preventScroll: true }); }
  $('how').onclick = () => { c.ham(false); c.endTour(false); show(0); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && page >= 0 && !e.defaultPrevented) close(); });
  let auto = q.has('guide') || newcomer && !cameBack && !got('worlds:guide');

  return {
    get on() { return page >= 0; }, get busy() { return t1 >= 0 && !!el; }, close, show,
    tick(dt, t, calmly) {   // calmly: the page is open and nothing else is going on
      if (auto && calmly) { auto = false; show(0, false); }
      if (page >= 0) { const i = front(); if (i >= K) close(); else if (page === 1 && i !== home || page === 2 && i !== home) { home = i; show(2, box.contains(document.activeElement)); } }   // moved without the button: that was the lesson
      if (still.matches && (fresh || el)) { flip(); el?.remove(); el = null; fresh = false; }
      if (fresh && !el && W[NEW].parts?.base) el = build();
      if (el && t1 < 0) { const near = front() === NEW && Math.abs(c.to() - c.pos()) < .3; el.classList.toggle('on', near); place(t, 0); rest = near && calmly && page !== 0 && Math.abs(c.to() - c.pos()) < .02 ? rest + dt : 0; if (rest > .55) { done(); t1 = 0; } }
      else if (el) play(dt, t);
    }
  };
}
