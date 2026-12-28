/* The system scene: 216 solid blocks in one 3D space, drawn on a plain 2D canvas (no WebGL, so nothing to load and nothing to freeze).
   They drift loose around the question, then gather into a booked calendar, a magnet, three buildings, a rupee, a key and a machine.
   Units are blocks. x right, y down, z towards the viewer. Each picture is a list of 216 blocks plus a camera. */
window.blocks = (() => {
  const mag = document.querySelector('.magnet'), pin = mag.querySelector('.pin'), cv = mag.querySelector('canvas'), ctx = cv.getContext('2d'), list = mag.querySelector('ol'), lines = [...mag.querySelectorAll('li')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, upright = matchMedia('(max-width: 900px) and (orientation: portrait)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, m) => a + (b - a) * m;
  const N = 216, S = lines.length + 1, TAU = Math.PI * 2, rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const C = { o: [243, 226, 164], y: [222, 178, 150], s: [143, 186, 186], w: [248, 245, 239], d: [46, 88, 95] }, SHADE = [14, 40, 45], AIR = [27, 64, 70];

  // ---- the pictures ----
  const loose = i => ({ free: 1, a: rnd(i) * TAU, r: 1 + rnd(i + 300) * .5, k: .55 + rnd(i + 600) * 1.1, z: -12 + rnd(i + 900) * 21, c: [C.o, C.o, C.y, C.s, C.w, C.d][i % 6], v: rnd(i + 1200) });
  const full = a => Array.from({ length: N }, (_, i) => a[i] || { ...loose(i), z: -13 + rnd(i + 900) * 9, k: .45 + rnd(i) * .5, c: i % 3 ? C.d : C.s });
  const solid = (rows, deep = 2) => { const w = rows[0].length, out = []; for (let z = 0; z < deep; z++) rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') out.push({ x: x - (w - 1) / 2, y: y - (rows.length - 1) / 2, z: z - (deep - 1) / 2, c: C[c], k: 1 }); })); return out; };
  const intro = Array.from({ length: N }, (_, i) => loose(i));
  const cal = full([...Array.from({ length: 10 }, (_, i) => ({ x: i - 4.5, y: -5.2, z: 0, c: C.w, k: 1 })), ...[-3, 3].flatMap(x => [{ x, y: -6.2, z: .1, c: C.s, k: .7 }, { x, y: -6.85, z: .1, c: C.s, k: .7 }]), ...Array.from({ length: 90 }, (_, i) => ({ x: i % 10 - 4.5, y: Math.floor(i / 10) - 4, z: 0, c: [C.o, C.o, C.y, C.o, C.s, C.o, C.o][(i * 3 + Math.floor(i / 10)) % 7], k: .96, on: i / 90 }))]);
  const magnet = full([...solid(['www.....www', 'www.....www', 'ooo.....ooo', 'ooo.....ooo', 'ooo.....ooo', 'ooo.....ooo', 'oooo...oooo', '.ooooooooo.', '..ooooooo..', '...ooooo...']).map(q => ({ ...q, y: q.y + 2.4 })), ...Array.from({ length: 46 }, (_, i) => ({ pull: i / 46, a: i * 2.4, w: 3 + rnd(i) * 7, c: [C.y, C.s, C.w][i % 3], k: .85 }))]);
  const tower = (x0, z0, h, col, w = 3, d = 2) => { const out = []; for (let l = 0; l < h; l++) for (let z = 0; z < d; z++) for (let x = 0; x < w; x++) out.push({ x: x0 + x - (w - 1) / 2, z: z0 + z - (d - 1) / 2, y: 5.6 - l, l, c: l === h - 1 ? C.w : (x + l * 2 + z) % 5 === 1 ? C.w : col, k: .97 }); return out; };
  const homes = full([...tower(-4.4, -.6, 8, C.y), ...tower(0, -1.6, 12, C.o), ...tower(4.4, -.6, 9, C.s), ...tower(-1.6, 4, 5, C.d, 3, 2).map(q => ({ ...q, c: C.d, drop: 1 }))]);
  const rupee = full(solid(['ooooooooooo', 'ooooooooooo', '......ooo..', '.......oo..', 'ooooooooooo', 'ooooooooooo', '......ooo..', '.....ooo...', '..ooooo....', '..ooo......', '...ooo.....', '.....ooo...', '.......ooo.']));
  const key = full(solid(['.sssss.........', 'sssssss........', 'sss.sss........', 'ss...ssssssssss', 'sss.sssssssssss', 'sssssss...w.ww.', '.sssss....w.ww.']));
  const hoop = (r, n, tx, ty, spin, c, alt) => Array.from({ length: n * 2 }, (_, i) => ({ hoop: r, a: (i >> 1) / n * TAU, side: i % 2 - .5, tx, ty, spin, c: (i >> 1) % 5 ? c : alt, k: .98 }));
  const engine = full([...hoop(7, 40, .5, .35, .22, C.o, C.w), ...hoop(5.1, 29, -.75, -.4, -.34, C.y, C.o), ...hoop(3.3, 18, .2, -.95, .5, C.s, C.w), ...Array.from({ length: 27 }, (_, i) => ({ core: 1, x: i % 3 - 1, y: Math.floor(i / 3) % 3 - 1, z: Math.floor(i / 9) - 1, c: i % 2 ? C.w : C.o, k: .92 }))]);
  const pics = [intro, cal, magnet, homes, rupee, key, engine];
  // cameras: turn (from, to over the scroll of the line), tip, roll, spin about its own length, size
  const cams = [[0, 0, 0, 0, 0, 1], [-.62, -.28, -.16, 0, 0, 1.06], [.5, -.2, -.2, .06, 0, .98], [-.6, -.25, -.2, 0, 0, .97], [.7, -.32, -.14, 0, 0, 1], [-.35, .3, -.12, -.6, 1, .98], [-.3, .35, -.2, 0, 0, 1.04]];

  // how wide and tall each picture is, and where its middle sits, so each one fills the room it has: beside the words on computers, above its own line on phones
  const SIZE = [[11.4, 13.8, -1.4], [11.4, 13.8, -1.4], [12.6, 14.5, .6], [12.6, 13.6, 0], [12, 14.8, 0], [14.6, 13, 0], [15.6, 15.6, 0]]; let plan = [];

  // ---- the space ----
  const FAR = 27; let W = 0, H = 0, D = 1, cell = 40, cx = 0, cy = 0, wide = true, edge = 0, p = 0, live = false, raf = 0, mx = 0, my = 0, sx = 0, sy = 0, level = 0, slow = 0, last = 0;
  const measure = () => {
    W = pin.clientWidth; H = pin.clientHeight; wide = !upright.matches; const top = pin.getBoundingClientRect().top, l = list.getBoundingClientRect(), bar = 64;
    if (wide) { edge = l.right; const room = W - edge; plan = SIZE.map(([w, h, mid]) => { const c = Math.min(room * .98 / w, (H - bar) * .95 / h); return [c, bar + (H - bar) / 2 - mid * c, edge + room * .5]; }); }
    else plan = SIZE.map(([w, h, mid], n) => { const li = lines[Math.max(0, n - 1)], from = bar + 20, to = l.bottom - top - li.offsetHeight - 28, c = Math.min(W * .8 / w, (to - from) / h); return [c, (from + to) / 2 - mid * c, to + 28]; });
    if (said > 0) lift();
    D = Math.min(devicePixelRatio, level ? 1 : 1.5) * (level > 1 ? .7 : 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D);
  };
  const turn = (ry, rx, rz) => { const a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), d = Math.sin(rx), e = Math.cos(rz), f = Math.sin(rz); return [a * e + b * d * f, -a * f + b * d * e, b * c, c * f, c * e, -d, -b * e + a * d * f, b * f + a * d * e, a * c]; }; // turn, then tip, then roll
  const by = (A, B) => [A[0] * B[0] + A[1] * B[3] + A[2] * B[6], A[0] * B[1] + A[1] * B[4] + A[2] * B[7], A[0] * B[2] + A[1] * B[5] + A[2] * B[8], A[3] * B[0] + A[4] * B[3] + A[5] * B[6], A[3] * B[1] + A[4] * B[4] + A[5] * B[7], A[3] * B[2] + A[4] * B[5] + A[5] * B[8], A[6] * B[0] + A[7] * B[3] + A[8] * B[6], A[6] * B[1] + A[7] * B[4] + A[8] * B[7], A[6] * B[2] + A[7] * B[5] + A[8] * B[8]];
  const quarter = a => a - Math.round(a / (TAU / 4)) * TAU / 4; // a block looks the same every quarter turn, so it never spins further than it must
  const camera = (n, f, t) => { const [a, b, tip, roll, spin, k] = cams[n], e = n ? 1 : 0; return { k: k * 1, m: by(turn(mix(a, b, f) + (Math.sin(t * .45) * .05 + sx * .2) * e, tip + sy * .1 * e, roll), turn(0, spin ? mix(-.55, .75, ease(f)) : 0, 0)) }; };
  // where one block is: x, y, z, size, how visible, its own three turns, how much it is lit
  const place = (q, n, cam, t, f, i) => {
    if (q.free) { const phase = q.v * TAU, x = (.5 + Math.cos(q.a + t * .012) * q.r * (wide ? .47 : .56)) * W, y = (.52 + Math.sin(q.a + t * .012) * q.r * .46 + Math.sin(t * .3 + phase) * .012) * H, s = (FAR - q.z) / FAR; return [(x - cx) / cell * s, (y - cy) / cell * s - (n ? f * (q.z + 14) / 14 : 0), q.z, q.k, 1, t * .16 + phase, t * .11 + phase * 2, 0, 1]; }
    let x = q.x, y = q.y, z = q.z, k = q.k, a = 1, ry = 0, rx = 0, rz = 0, lit = 1;
    if (q.on !== undefined) { lit = ease(clamp((clamp(f / .62) * 1.12 - q.on) * 9)); z = lit * .55 + Math.sin(lit * Math.PI) * 1.3; k *= .8 + .2 * lit; }
    else if (q.pull !== undefined) { const u = (q.pull + t * .1) % 1, e = u * u, w = q.w * (1 - e) + 1.1 * e, g = q.a + u * 3.2; x = Math.cos(g) * w; y = -10.5 + e * 11.6; z = Math.sin(g) * w * .8; k *= 1 - e * .4; a = Math.min(1, u * 6, (1 - u) * 9); ry = u * 5 + i; rx = u * 4; }
    else if (q.drop) { const g = ease(clamp((f - .12) / .75)), o = g * 1.45, dx = x + 3.4, dy = y - 6.1; x = -3.4 + dx * Math.cos(o) + dy * Math.sin(o) - g * 2; y = 6.1 - dx * Math.sin(o) + dy * Math.cos(o) + g * g * 3; z += g * 2; rz = -o; a = 1 - clamp((g - .55) / .45); }
    else if (q.l !== undefined) y -= q.l * .75 * (1 - ease(clamp(f * 2.1 - .1))) + .001; // floors hang apart like an architect's drawing, then close up
    else if (q.hoop) { const g = q.a + t * q.spin + f * .9 * Math.sign(q.spin); rx = q.tx + Math.sin(t * .35 + q.hoop) * .22; ry = q.ty; const m = turn(ry, rx, 0), u = Math.cos(g) * q.hoop, v = Math.sin(g) * q.hoop, s = q.side; x = m[0] * u + m[1] * v + m[2] * s; y = m[3] * u + m[4] * v + m[5] * s; z = m[6] * u + m[7] * v + m[8] * s; rz = quarter(g); }
    else if (q.core) { const m = turn(t * .4, .5, t * .25), s = 1.02 + Math.sin(t * 1.6) * .07; ry = quarter(t * .4); [x, y, z] = [(m[0] * x + m[1] * y + m[2] * z) * s, (m[3] * x + m[4] * y + m[5] * z) * s, (m[6] * x + m[7] * y + m[8] * z) * s]; ry = t * .4; rx = .5; rz = t * .25; }
    const m = cam.m, s = cam.k; return [(m[0] * x + m[1] * y + m[2] * z) * s, (m[3] * x + m[4] * y + m[5] * z) * s, (m[6] * x + m[7] * y + m[8] * z) * s, k * s, a, ry, rx, rz, lit];
  };

  const L = [-.42, -.74, .53]; // the light: over the left shoulder
  const cube = (b, m) => {
    const [x, y, z, k, a] = b.v, h = k * (level ? .47 : .425), c = b.c, fog = clamp((-z - 5) / 13) * .75; ctx.globalAlpha = a;
    const q = (px, py, pz) => { const s = FAR / Math.max(4, FAR - pz) * cell; return [cx + px * s, cy + py * s]; };
    for (let n = 0; n < 3; n++) {
      let nx = m[n], ny = m[n + 3], nz = m[n + 6]; if (-(x) * nx - y * ny + (FAR - z) * nz < 0) { nx = -nx; ny = -ny; nz = -nz; } // the side of this pair that can be seen
      const fx = x + nx * h, fy = y + ny * h, fz = z + nz * h; if (-fx * nx - fy * ny + (FAR - fz) * nz <= 0) continue;
      const i = (n + 1) % 3, j = (n + 2) % 3, ax = m[i] * h, ay = m[i + 3] * h, az = m[i + 6] * h, bx = m[j] * h, by_ = m[j + 3] * h, bz = m[j + 6] * h;
      const lum = .5 + .66 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) + .14 * nz, top = Math.max(0, -ny) * .22, col = c.map((v, e) => Math.round(mix(mix(mix(SHADE[e], v, Math.min(1, lum)), 255, top), AIR[e], fog)));
      const P = [q(fx + ax + bx, fy + ay + by_, fz + az + bz), q(fx + ax - bx, fy + ay - by_, fz + az - bz), q(fx - ax - bx, fy - ay - by_, fz - az - bz), q(fx - ax + bx, fy - ay + by_, fz - az + bz)];
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let e = 1; e < 4; e++) ctx.lineTo(P[e][0], P[e][1]); ctx.closePath(); ctx.fillStyle = `rgb(${col})`; ctx.fill();
      if (!level) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = k * .1 * cell * FAR / (FAR - z); ctx.stroke(); } // soft corners
    }
  };
  const draw = ms => {
    // an old computer: first plain corners and fewer pixels, then fewer still, then it only moves with the scroll
    const gap = ms - last; last = ms; if (gap > 0 && gap < 250 && level < 3) { slow = mix(slow, gap, .06); if (slow > 27) { level++; slow = 12; measure(); } }
    step(Math.min(gap, 50) / 1000); say();
    const t = calm || level > 2 ? 3 : ms / 1000, at = clamp(pos, 0, S - .001), n = Math.floor(at), f = at - n, go = n < S - 1 ? clamp((f - .7) / .3) : 0; sx += (mx - sx) * .06; sy += (my - sy) * .06;
    const la = plan[n], lb = plan[Math.min(S - 1, n + 1)], le = ease(go), third = mix(la[2], lb[2], le); cell = mix(la[0], lb[0], le); cy = mix(la[1], lb[1], le); if (wide) cx = third; else { edge = third; cx = W / 2; }
    ctx.setTransform(D, 0, 0, D, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H); ctx.lineJoin = 'round';
    const f0 = clamp(f / .7), A = camera(n, f0, t), B = camera(Math.min(S - 1, n + 1), 0, t), out = [];
    for (let i = 0; i < N; i++) {
      const a = pics[n][i], v = place(a, n, A, t, f0, i); let c = a.c, g = A.m;
      if (v[8] < 1) c = c.map((e, k) => mix(C.d[k], e, v[8]));
      const m = go && ease(clamp(go * 1.45 - rnd(i + 50) * .45));
      if (m) { const b = pics[n + 1][i], to = place(b, n + 1, B, t, 0, i), arc = Math.sin(m * Math.PI); for (let k = 0; k < 8; k++) v[k] = mix(v[k], to[k], m); const cc = b.on !== undefined ? C.d : b.c; c = c.map((e, k) => mix(e, cc[k], m));
        const s = Math.sin(arc * .9), x = v[0]; v[0] = x * Math.cos(s) + v[2] * s; v[2] = v[2] * Math.cos(s) - x * s * .6 + arc * (rnd(i + 70) * 9 - 2); v[1] -= arc * (rnd(i + 90) - .4) * 5; v[6] += arc * 2; v[5] += arc * 1.5; g = m > .5 ? B.m : A.m; }
      if (v[4] < .02 || v[3] < .04 || v[2] > FAR - 6) continue;
      const s = FAR / (FAR - v[2]) * cell, px = cx + v[0] * s, py = cy + v[1] * s, r = v[3] * s; if (px < -r || px > W + r || py < -r || py > H + r) continue;
      // behind the words the blocks sink into the background, so every line stays easy to read
      const veil = (n ? 1 : clamp((f - .7) / .2)) * (wide ? clamp((edge + cell * .6 - px) / (cell * 2.4)) : clamp((py - edge + 34) / 34));
      if (veil) { c = c.map((e, k) => mix(e, AIR[k], veil * .93)); if (!wide) v[4] *= 1 - veil; else if (r > cell) v[4] *= 1 - veil * .6; if (v[4] < .02) continue; }
      out.push({ v, c, m: by(a.free && !m ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : g, turn(v[5], v[6], v[7])) });
    }
    out.sort((a, b) => a.v[2] - b.v[2]).forEach(b => cube(b, b.m)); ctx.globalAlpha = 1; raf = live && (pos !== goal() || (!calm && level < 3)) ? requestAnimationFrame(draw) : 0;
  };

  // ---- the timing: scrolling only chooses the picture. The flight and the building then play by the clock, always to the end, so nothing is ever left half made ----
  const DONE = .7; let pos = DONE; const goal = () => Math.min(S - 1, Math.floor(p * S)) + DONE;
  const step = dt => {
    const to = goal(), way = Math.sign(to - pos); if (!way) return; if (calm) { pos = to; return; }
    const f = pos - Math.floor(pos), flying = way > 0 ? f >= DONE - 1e-6 : f > DONE + 1e-6, rate = flying ? .3 / .95 : way > 0 ? .7 / 1.4 : .7 / .35; // flight just under a second, building about a second and a half
    pos += way * rate * dt * Math.max(1, Math.abs(to - pos) * 3 - 2); if ((to - pos) * way <= 0) pos = to; // far behind after a quick scroll: catch up faster
  };
  // the question first, on its own, then one whole line for each picture. It changes halfway through the flight
  let said = -1;
  const say = () => { const n = Math.min(S - 1, Math.floor(pos + .16)); if (n === said) return; said = n; mag.classList.toggle('open', !n); mag.classList.toggle('last', n === S - 1); lines.forEach((l, i) => l.classList.toggle('on', i === n - 1)); lift(); };
  const lift = () => mag.style.setProperty('--up', wide && said ? `${(lines[said - 1].offsetHeight - list.offsetHeight) / 2}px` : '0px'); // computers: a short line still sits in the middle of the screen, button and all
  const wake = () => { if (live && !raf) raf = requestAnimationFrame(draw); };
  new IntersectionObserver(([e]) => { live = e.isIntersecting; last = performance.now(); if (!live) { pos = goal(); say(); } wake(); }).observe(mag);
  if (matchMedia('(hover: hover)').matches && !calm) pin.addEventListener('pointermove', e => { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; }, { passive: true });
  return { measure, move: v => { p = v; if (!live) { pos = goal(); say(); } wake(); } };
})();
