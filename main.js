(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), phone = matchMedia('(max-width: 900px), (max-height: 500px)');

  // header: solid once the page moves, current section marked, menu on small screens
  const nav = $('#nav'), links = $$('#links a'), menu = $('.nav__menu');
  const stuck = () => { nav.classList.toggle('stuck', scrollY > innerHeight * .72); nav.classList.toggle('past', scrollY > innerHeight * .75); };
  const toggle = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open'))); links.forEach(a => a.addEventListener('click', () => toggle(false)));
  addEventListener('pointerdown', e => { if (!nav.contains(e.target)) toggle(false); }); addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' }); $$('section').forEach(s => seen.observe(s));

  // ---- Ninety squares ---- each picture is a list of 90 places: x, y in squares from the middle, colour, size, and how it moves
  const mag = $('.magnet'), cv = mag.querySelector('canvas'), ctx = cv.getContext('2d'), lines = $$('.magnet li'), S = lines.length, N = 90;
  const C = { o: [243, 226, 164], y: [222, 178, 150], s: [143, 186, 186], w: [248, 245, 239], d: [42, 80, 86] };
  const art = (rows, col) => { const w = Math.max(...rows.map(r => r.length)), out = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') out.push({ x: x - (w - 1) / 2, y: y - (rows.length - 1) / 2, c: C[c] || C[col], k: 1 }); })); return out; };
  const fill = (list, more) => Array.from({ length: N }, (_, i) => list[i] || (more ? more(i - list.length) : { ...list[i % list.length], k: 0 }));
  const cal = Array.from({ length: N }, (_, i) => ({ x: i % 10 - 4.5, y: Math.floor(i / 10) - 4, c: [C.o, C.y, C.s, C.w][(i * 7 + Math.floor(i / 10) * 3) % 4], k: 1, on: i / N }));
  const magnet = fill(art(['www.....www', 'www.....www', 'ooo.....ooo', 'ooo.....ooo', 'ooo.....ooo', 'ooo.....ooo', 'oooo...oooo', '.ooooooooo.', '..ooooooo..', '...ooooo...'], 'o').map(t => ({ ...t, y: t.y + 1.6 })), i => ({ x: (i * 2.6 % 4.4) - 2.2, y: 0, c: i % 2 ? C.y : C.s, k: .8, fall: i / 25 }));
  const pipe = Array.from({ length: N }, (_, i) => { const b = Math.floor(i / 25), j = i - b * 25; return b < 3 ? { x: j % 5 - 2 + (b - 1) * 5.6, y: Math.floor(j / 5) - 4.2, c: [C.o, C.y, C.s][b], k: 1 } : { x: j % 5 - 2, y: 4.2 + Math.floor(j / 5), c: C.d, k: 1, drop: 1 }; }).map(q => ({ ...q, x: q.x * .88, y: q.y * .88, k: .88 }));
  const rupee = fill(art(['yyyyyyyyyyy', 'yyyyyyyyyyy', '......yyy..', '.......yy..', 'yyyyyyyyyyy', 'yyyyyyyyyyy', '......yyy..', '.....yyy...', '..yyyyy....', '..yyy......', '...yyy.....', '.....yyy...', '.......yyy.'], 'y'));
  const key = fill(art(['.sssss.........', 'sssssss........', 'sss.sss........', 'ss...ssssssssss', 'sss.sssssssssss', 'sssssss...s.ss.', '.sssss....s.ss.'], 's')).map(t => ({ ...t, x: t.x * .8 + t.y * .6, y: -t.x * .6 + t.y * .8, r: -.6435 }));
  const wheel = Array.from({ length: N }, (_, i) => { const a = i < 42 ? 0 : i < 72 ? 1 : 2, n = [42, 30, 18][a], j = i - [0, 42, 72][a]; return { ring: [6.7, 4.75, 2.8][a], a0: j / n * 6.2832, spin: [.16, -.24, .4][a], c: [C.o, C.y, C.s][a], k: a === 0 && j % 3 === 0 ? 1.1 : .76 }; });
  const pics = [cal, magnet, pipe, rupee, key, wheel]; const turns = pics.map(a => a.some(q => q.ring || q.fall !== undefined)); let X = 0, Y = 0, drawn = -1, W = 0, H = 0, D = 1, cell = 40, cx = 0, cy = 0, p = 0, live = false, raf = 0;
  const fit = () => { D = Math.min(devicePixelRatio, 1.5); W = cv.parentNode.clientWidth; H = cv.parentNode.clientHeight; const wide = !phone.matches || W > H; const bar = 64, room = $('.magnet h2').getBoundingClientRect().top - cv.parentNode.getBoundingClientRect().top - bar; /* phones: the shape gets whatever is free between the header and the heading */ cell = wide ? Math.min(W * .47 / 13, H * .74 / 13.5, (H - bar - 24) / 14.6) : Math.min(W * .86 / 15, (room - 40) / 14.6); cx = wide ? Math.min(W * .745, W - cell * 8) : W / 2; cy = wide ? Math.max(H * .52, bar + 12 + cell * 7.3) : bar + room / 2; X = Math.max(0, Math.floor(cx - cell * 9)); const w = Math.min(W, Math.ceil(cx + cell * 9)) - X; Y = Math.max(0, Math.floor(cy - cell * 10.4)); const h = Math.min(H, Math.ceil(cy + cell * 11.6)) - Y; cv.style.top = Y + 'px'; cv.style.height = h + 'px'; cv.style.left = X + 'px'; cv.style.width = w + 'px'; cv.width = Math.round(w * D); cv.height = Math.round(h * D); drawn = -1; };
  const place = (q, t, f, i) => { // where a square is in one picture, at this moment
    if (q.ring) { const a = q.a0 + t * q.spin + f * .8; return [Math.cos(a) * q.ring, Math.sin(a) * q.ring, q.k, a, 1]; }
    if (q.fall !== undefined) { const u = (q.fall + t * .11) % 1; return [q.x * (1 - u * .45), -8.6 + u * 10.6, q.k * (1 - u * .35), u * 2.2 + i, Math.min(1, u * 5, (1 - u) * 6)]; }
    if (q.drop) return [q.x + f * 1.2, q.y + f * 2.4, q.k, f * .35, 1 - f * .72];
    return [q.x, q.y, q.k, q.r || 0, 1];
  };
  const draw = ms => {
    const t = calm ? 0 : ms / 1000, at = clamp(p * S, 0, S - .001), n = Math.floor(at), f = at - n, go = n < S - 1 ? clamp((f - .74) / .26) : 0; 
    if (at === drawn && !turns[n] && !(go && turns[n + 1])) { raf = 0; return; } drawn = at; // nothing moved: sleep until the next scroll
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < N; i++) {
      const a = pics[n][i], b = pics[Math.min(S - 1, n + 1)][i], A = place(a, t, clamp(f / .74), i), m = go && ease(clamp(go * 1.5 - (i % 15) / 30)), v = [...A]; let c = a.c;
      if (a.on !== undefined) { const lit = ease(clamp((clamp(f / .58) * 1.15 - a.on) * 9)); c = C.d.map((d, k) => d + (a.c[k] - d) * lit); v[2] *= .82 + .18 * lit; }
      if (m) { const B = place(b, t, 0, i); for (let k = 0; k < 5; k++) v[k] = A[k] + (B[k] - A[k]) * m; const to = b.on !== undefined ? C.d : b.c; c = c.map((d, k) => d + (to[k] - d) * m); const arc = Math.sin(m * Math.PI); v[1] -= arc * (1 + i % 5 * .35); v[3] += arc * .8; }
      const s = cell * .84 * v[2]; if (s < .5 || v[4] < .02) continue; const x = cx - X + v[0] * cell, y = cy - Y + v[1] * cell;
      const box = (dx, fillc, al) => { ctx.globalAlpha = al; ctx.fillStyle = fillc; ctx.setTransform(D * Math.cos(v[3]), D * Math.sin(v[3]), -D * Math.sin(v[3]), D * Math.cos(v[3]), D * (x + dx), D * y); ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-s / 2, -s / 2, s, s, s * .16) : ctx.rect(-s / 2, -s / 2, s, s); ctx.fill(); };
      box(0, `rgb(${c.map(Math.round)})`, v[4]);
    }
    ctx.globalAlpha = 1; raf = live && !calm ? requestAnimationFrame(draw) : 0;
  };
  let said = ''; const say = () => { const at = clamp(p * S, 0, S - .001), n = Math.floor(at), f = clamp((at - n) / .6), now = n + ':' + Math.ceil(f * lines[n].children.length); if (now === said) return; said = now; lines.forEach((l, i) => { l.classList.toggle('on', i === n); if (i === n) { const w = l.children, k = calm ? w.length : Math.ceil(f * w.length) + 1; for (let j = 0; j < w.length; j++) w[j].classList.toggle('lit', j < k); } }); };
  new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live && !raf) raf = requestAnimationFrame(draw); }).observe(mag);

  // ---- Messages: the columns slide against each other, the number changes ----
  const res = $('.results'), cols = $$('.wall__col'), wins = $$('.wins li'), ready = $('.ready'), swipes = matchMedia('(max-width: 900px), (max-height: 500px)');
  const prog = e => { const r = e.getBoundingClientRect(); return [clamp(-r.top / Math.max(1, r.height - innerHeight)), r]; };
  const shot = $('.ready__photo'); let zoomed = null, heights = []; const measure = () => { fit(); heights = cols.map(c => c.offsetHeight); move(); };
  const move = () => {
    const [mp, r] = prog(mag), [q, b] = prog(res), y = ready.getBoundingClientRect(); p = mp; stuck(); /* all reading before any writing: one layout, not three */ if (r.top < innerHeight && r.bottom > 0) { say(); if (!raf && live) raf = requestAnimationFrame(draw); }
    if (b.top < innerHeight && b.bottom > 0 && !swipes.matches) {
      const all = clamp((innerHeight - b.top) / (b.height + innerHeight)); cols.forEach((c, i) => { const far = heights[i] - innerHeight * .8, u = i % 2 ? 1 - all : all; c.style.transform = `translate3d(0, ${(innerHeight * .05 - u * far).toFixed(1)}px, 0)`; });
      const n = Math.min(wins.length - 1, Math.floor(q * wins.length));  wins.forEach((w, i) => w.classList.toggle('on', i === n));
    }
    const zoom = swipes.matches ? '' : `scale(${(1.08 - ease(clamp((innerHeight - y.top) / (innerHeight * 1.35))) * .08).toFixed(4)})`; if (zoom !== zoomed) shot.style.transform = zoomed = zoom;
  };
  addEventListener('scroll', move, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure); document.fonts.ready.then(measure); measure();

  // messages and the last photo are unpacked a screen or two early, not in the middle of a scroll
  const early = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { early.unobserve(e.target); (e.target === ready ? [shot] : $$('.rev img')).forEach(i => { i.loading = 'eager'; i.decode().catch(() => {}); }); } }), { rootMargin: '150% 0px' }); [res, ready].forEach(e => early.observe(e));

  // One message at a time, with previous, next and close
  const view = $('#view'), big = view.querySelector('img'), revs = $$('.rev').sort((a, b) => a.style.order - b.style.order); let cur = 0;
  const show = k => { cur = (k + revs.length) % revs.length; big.src = revs[cur].firstElementChild.src; view.classList.toggle('wide', big.naturalWidth > big.naturalHeight * 2.6 || revs[cur].firstElementChild.width > revs[cur].firstElementChild.height * 2.6); view.querySelector('.view__pic').scrollTop = 0; if (!view.open) view.showModal(); };
  revs.forEach((b, i) => b.addEventListener('click', () => show(i))); $$('.view [data-by]').forEach(b => b.addEventListener('click', () => show(cur + +b.dataset.by)));
  view.addEventListener('click', e => { if (!e.target.closest('.view__pic, [data-by]')) view.close(); }); view.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });

  // Phones: rows to swipe, with dots that show where you are
  $$('.swipe, .wins').forEach(row => {
    const items = [...row.children].filter(c => !c.classList.contains('tile--pic')), dots = document.createElement('div'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true'); dots.innerHTML = '<i></i>'.repeat(items.length); row.after(dots);
    row.addEventListener('scroll', () => { const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4, n = end ? items.length - 1 : Math.round(row.scrollLeft / (items[1].offsetLeft - items[0].offsetLeft || 1)); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === n)); }, { passive: true }); dots.children[0].classList.add('on');
  });
})();
