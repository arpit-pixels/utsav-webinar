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

  const mag = $('.magnet'); // the system scene lives in blocks.js

  // ---- Messages: the columns slide against each other, the number changes ----
  const res = $('.results'), cols = $$('.wall__col'), wins = $$('.wins li'), ready = $('.ready'), swipes = matchMedia('(max-width: 900px), (max-height: 500px)');
  const prog = e => { const r = e.getBoundingClientRect(); return [clamp(-r.top / Math.max(1, r.height - innerHeight)), r]; };
  const shot = $('.ready__photo'); let zoomed = null, heights = []; const measure = () => { blocks.measure(); heights = cols.map(c => c.offsetHeight); move(); };
  const move = () => {
    const [mp, r] = prog(mag), [q, b] = prog(res), y = ready.getBoundingClientRect(); stuck(); /* all reading before any writing: one layout, not three */ if (r.top < innerHeight && r.bottom > 0) blocks.move(mp);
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
