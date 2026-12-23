// Utsav's head follows the pointer: 133 frames, from looking left, through the photograph itself (frame 65), to looking right.
// They only hold the part of the photo that moves and lie exactly on it. Bake: _source/bake_turn.py, which prints N, MID and MOVE.
// MOVE is how far the face travels between two frames: positions are counted in distance and the two nearest frames are mixed,
// which is what keeps the turn smooth on every refresh.
(() => {
  const cv = document.querySelector('#person'), hero = document.querySelector('.hero'), ctx = cv.getContext('2d'), N = 133, MID = 65, KEEP = 10;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches, small = matchMedia('(max-width: 900px), (max-height: 500px)').matches;
  const MOVE = '6 7 6 7 6 6 6 7 6 9 6 8 11 15 17 14 14 12 12 13 14 15 17 16 15 16 18 19 23 22 20 17 15 14 15 17 20 24 26 31 32 31 30 29 25 21 16 10 8 6 10 9 9 7 6 6 7 6 8 9 8 6 7 8 7 9 6 6 6 7 8 9 7 7 7 9 9 8 9 9 6 8 7 8 9 6 6 7 11 15 20 21 23 23 20 16 14 14 14 15 15 14 15 15 17 18 16 14 12 10 9 9 11 11 8 7 7 8 9 10 9 7 8 7 6 8 7 9 7 7 8 8'.split(' ').map(Number);
  const sum = (a, b) => MOVE.slice(a, b).reduce((x, y) => x + y, 0), L = sum(0, MID), R = sum(MID, N - 1);
  const at = Array.from({ length: N }, (_, i) => i <= MID ? MID * sum(0, i) / L : MID + (N - 1 - MID) * sum(MID, i) / R);
  const frameAt = p => { let i = Math.max(0, Math.min(N - 2, Math.floor(p))); while (i > 0 && at[i] > p) i--; while (i < N - 2 && at[i + 1] <= p) i++; return i + Math.max(0, Math.min(1, (p - at[i]) / (at[i + 1] - at[i]))); };
  const url = i => `assets/turn/${small ? 's' : cv.clientWidth * devicePixelRatio > 820 ? 'm' : 'l'}/${String(i).padStart(3, '0')}.webp`;
  const files = [], ready = new Map(), busy = new Set(); let shown = -1, pos = MID, vel = 0, px = null, moved = 0, raf = 0, last = 0, on = true;
  const paint = () => {
    const want = frameAt(pos), i = Math.floor(want), mix = Math.round((want - i) * 16) / 16; let a = mix > .5 ? i + 1 : i, b = null, f = 0;
    if (ready.has(i) && ready.has(i + 1) && mix > 0 && mix < 1) { a = i; b = ready.get(i + 1); f = mix; }
    else if (!ready.has(a)) { let best = -1; for (const k of ready.keys()) if (best < 0 || Math.abs(k - want) < Math.abs(best - want)) best = k; if (best < 0) return; a = best; }
    if (a + f === shown) return; const m = ready.get(a); if (cv.width !== m.width) { cv.width = m.width; cv.height = m.height; }
    ctx.globalCompositeOperation = 'copy'; ctx.globalAlpha = 1 - f; ctx.drawImage(m, 0, 0);
    if (b) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = f; ctx.drawImage(b, 0, 0); }
    if (shown < 0) cv.classList.add('live'); shown = a + f;
  };
  const decode = async i => { if (i < 0 || i >= N || ready.has(i) || busy.has(i) || !files[i]) return; busy.add(i); try { ready.set(i, await createImageBitmap(files[i])); } catch { files[i] = null; } busy.delete(i); paint(); };
  const ahead = () => { const c = Math.round(frameAt(pos)); for (let d = 0; d <= KEEP && busy.size < 8; d++) { decode(c + d); decode(c - d); } for (const [i, b] of ready) if (Math.abs(i - c) > KEEP + 3 && Math.abs(i - shown) > 1) { b.close(); ready.delete(i); } };
  const goal = t => {
    let d = 0; if (touch) d = Math.sin(t / 1700) * .9;
    else if (px !== null) { const r = cv.getBoundingClientRect(), c = r.left + r.width * .46; d = px < c ? Math.max(-1, (px - c) / (c * .85)) : Math.min(1, (px - c) / ((innerWidth - c) * .8)); }
    if (!touch) d = Math.sign(d) * Math.max(0, Math.abs(d) - .14) / .86; // around the face: straight at the visitor
    const g = d < 0 ? MID * (1 + d) : MID + d * (N - 1 - MID), f = frameAt(g);
    for (const [a, b] of [[37, 50], [86, 97]]) if (f > a && f < b) return f < (a + b) / 2 ? at[a] : at[b]; // the eyes close between these: it plays in passing, never rests there
    return touch || t - moved < 160 ? g : at[Math.round(f)]; // pointer still: settle on one whole, sharp frame
  };
  const step = t => {
    const dt = Math.min(.032, last ? (t - last) / 1000 : .016), g = goal(t), k = 70; last = t; vel += (k * (g - pos) - 2 * Math.sqrt(k) * vel) * dt; pos += vel * dt; ahead(); paint();
    raf = on && (touch || Math.abs(g - pos) > .02 || Math.abs(vel) > .02 || t - moved < 200 || (files[Math.round(frameAt(pos))] && Math.abs(shown - frameAt(pos)) > .1)) ? requestAnimationFrame(step) : 0; if (!raf) { last = 0; if (Math.abs(g - pos) <= .02) { pos = g; paint(); } }
  };
  const kick = () => { if (!raf && on && !calm) raf = requestAnimationFrame(step); };
  const get = async (i, again = true) => { try { const r = await fetch(url(i)); if (!r.ok || !/^image/.test(r.headers.get('content-type'))) throw 0; files[i] = await r.blob(); kick(); } catch { if (again) { await new Promise(r => setTimeout(r, 600)); return get(i, false); } } };
  (async () => {
    if (calm || navigator.connection?.saveData) return;
    if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true })); // the page itself first
    await get(MID); await decode(MID);
    addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { px = e.clientX; moved = performance.now(); kick(); } }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { px = null; kick(); });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; kick(); }).observe(hero); window.__p = { get shown() { return shown; }, get loaded() { return files.filter(Boolean).length; } };
    const q = [], add = i => { if (i >= 0 && i < N && i !== MID && !q.includes(i)) q.push(i); };
    for (const every of small ? [8, 4, 2] : [8, 4, 2, 1]) for (let d = every; d <= MID + every; d += every) { add(MID + d); add(MID - d); }
    await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) await get(q.shift()); }));
  })();
})();
