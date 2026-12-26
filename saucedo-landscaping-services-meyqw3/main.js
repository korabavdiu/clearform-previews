(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // seeded random, so the drawing is identical on every visit
  const rng = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const n = (v) => v.toFixed(1);

  // rough-cut stone blocks laid in courses: data-wall="x,y,width,courses,courseHeight,seed"
  for (const p of $$('[data-wall]')) {
    const [x0, y0, w, rows, h, seed] = p.dataset.wall.split(',').map(Number);
    const r = rng(seed); let d = '';
    for (let i = 0; i < rows; i++) {
      let x = x0; const y = y0 + i * h, end = x0 + w;
      while (x < end - 1) {
        let bw = h * (1.1 + r() * 1.9);
        if (end - x - bw < h * 0.8) bw = end - x;
        const j = () => (r() - 0.5) * 3, g = 2;
        const L = x + g, R = x + bw - g, T = y + g, B = y + h - g;
        d += `M${n(L + 3)} ${n(T + j())}L${n((L + R) / 2)} ${n(T + j())}L${n(R - 2)} ${n(T + j())}L${n(R + j() / 2)} ${n(T + 4)}L${n(R + j() / 2)} ${n(B - 3)}L${n(R - 4)} ${n(B + j() / 2)}L${n(L + 3)} ${n(B + j() / 2)}L${n(L + j() / 2)} ${n(B - 4)}L${n(L + j() / 2)} ${n(T + 4)}Z`;
        if (bw > h * 1.7) { const cx = L + (R - L) * (0.2 + r() * 0.5), cy = T + (B - T) * (0.3 + r() * 0.4); d += `M${n(cx)} ${n(cy)}l${n(6 + r() * 9)} ${n(j())}`; }
        x += bw;
      }
    }
    p.setAttribute('d', d);
  }

  // oak crown: twigs fork outward from the drawn limbs, leaves gather at the tips
  (() => {
    const r = rng(27); let tw = '', lv = '';
    const inside = (x, y) => ((x - 1200) / 232) ** 2 + ((y - 205) / (y < 205 ? 128 : 92)) ** 2 < 1;
    const leaf = (x, y) => {
      const a = r() * 6.283, l = 5 + r() * 5, c = Math.cos(a) * l, s = Math.sin(a) * l, k = 0.42;
      lv += `M${n(x)} ${n(y)}q${n(c / 2 - s * k)} ${n(s / 2 + c * k)} ${n(c)} ${n(s)}q${n(-c / 2 + s * k)} ${n(-s / 2 - c * k)} ${n(-c)} ${n(-s)}`;
    };
    const grow = (x, y, a, l, deep) => {
      const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l;
      if (!inside(nx, ny)) { for (let i = 0; i < 2; i++) leaf(x + (r() - .5) * 12, y + (r() - .5) * 12); return; }
      tw += `M${n(x)} ${n(y)}Q${n((x + nx) / 2 + (r() - .5) * l * .4)} ${n((y + ny) / 2 + (r() - .5) * l * .4)} ${n(nx)} ${n(ny)}`;
      if (deep === 0) { for (let i = 0; i < 4; i++) leaf(nx + (r() - .5) * 18, ny + (r() - .5) * 18); return; }
      const k = r() < .35 ? 3 : 2;
      for (let i = 0; i < k; i++) grow(nx, ny, a + (i - (k - 1) / 2) * (.75 + r() * .5) + (r() - .5) * .3, l * (.72 + r() * .2), deep - 1);
    };
    [[1012, 268, -2.7], [1044, 258, -2.2], [1099, 242, -2.4], [1108, 204, -2.1], [1148, 242, -1.9], [1188, 186, -1.6], [1188, 230, -1.2], [1228, 242, -1.0],
     [1266, 198, -1.0], [1298, 222, -.7], [1358, 262, -.7], [1382, 278, -.4], [1096, 288, -2.9], [1296, 304, -.3], [1070, 275, -1.8], [1325, 280, -1.3]]
      .forEach(([x, y, a]) => grow(x, y, a, 34 + r() * 10, 4));
    $('#twigs').setAttribute('d', tw); $('#leaves').setAttribute('d', lv);
  })();

  const Z = {
    trim: { name: 'Tree trimming', x: 1200, text: 'Limbs cut back on a tree you want to keep.', list: ['Limbs over a roof, driveway or power line', 'How many trees, and roughly how tall', 'Whether we can get to them from the street'] },
    remove: { name: 'Tree removal', x: 960, text: 'A tree that has to come out, taken out responsibly.', list: ['Dead, leaning or in the way of something', 'Rough height, and what stands close to it', 'What you want done about the stump'] },
    care: { name: 'Tree maintenance', x: 1200, text: 'Care for trees that are already established.', list: ['What has changed: leaves, bark or shape', 'What kind of tree it is, if you know', 'Whether it stands close to a wall'] },
    plant: { name: 'Tree planting', x: 560, text: 'A new tree put in the ground.', list: ['The spot, and how much sun it gets', 'Whether you already have the tree', 'Any pipes or walls you know of nearby'] },
    retain: { name: 'Retaining wall', x: 1075, text: 'Stone that holds the soil back where your yard changes level.', list: ['Leaning, bulging or missing stones', 'Rough length and height', 'Any tree growing close behind it'] },
    side: { name: 'Side walls', x: 700, text: 'Stone walls along the side of the house or yard.', list: ['Which side, and how long it runs', 'New wall, or one that is already there', 'Whether the ground slopes'] },
    fence: { name: 'Stone fence', x: 250, text: 'A stone boundary for the yard, laid block on block.', list: ['New fence, or loose and fallen stones', 'Rough length and height', 'Any gate or opening you need'] },
  };
  const DEFAULT_STATUS = $('#status').textContent;
  let lit = ['retain'], shown = 'retain', example = true;

  const camera = () => {
    const box = $('#scene').clientWidth, w = $('#yard-svg').clientWidth;
    const x = shown ? Z[shown].x : 1075;
    const zoom = box < 700 && x < 800 ? 1.6 : 1; // the low side of the yard is small, so move in on it
    $('#yard-svg').style.setProperty('--cam', Math.round(Math.min(0, Math.max(box - w * zoom, box / 2 - x / 1440 * w * zoom))) + 'px');
    $('#yard-svg').style.setProperty('--zoom', zoom);
  };
  const draw = () => {
    $$('.zone').forEach((g) => g.classList.toggle('on', lit.includes(g.dataset.z)));
    $$('.pins button').forEach((b) => b.setAttribute('aria-pressed', String(lit.includes(b.dataset.z))));
    const z = Z[shown];
    $('#z-name').textContent = z ? z.name : 'Nothing lit yet';
    $('#z-text').textContent = z ? z.text : 'Tap a tree or a wall in the drawing to start your request.';
    $('.now .mini').hidden = !z;
    $('#z-list').replaceChildren(...(z ? z.list : []).map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    const jobs = lit.map((k) => Z[k].name.toLowerCase());
    const what = !jobs.length ? 'Job:' : jobs.length === 1 ? `Job: ${jobs[0]}` : 'Jobs:\n' + jobs.map((j) => `– ${j}`).join('\n');
    const msg = `Hello,\n\nI would like a free estimate for my yard in Austin.\n\n${what}\n\nProperty address:\nBest number to reach me:`;
    $('#msg').textContent = msg;
    $('#mail').href = 'mailto:saucedostonejobs512@gmail.com?subject=' + encodeURIComponent('Free estimate: ' + (jobs.join(', ') || 'my yard')) + '&body=' + encodeURIComponent(msg);
    $('#status').textContent = DEFAULT_STATUS;
    camera();
  };
  const tap = (k) => {
    if (example) { lit = []; example = false; } // the first tap replaces the example
    if (lit.includes(k)) { lit = lit.filter((j) => j !== k); shown = lit[lit.length - 1] || null; }
    else { lit.push(k); shown = k; }
    draw();
  };
  $$('.pins button').forEach((b) => b.addEventListener('click', () => tap(b.dataset.z)));
  $$('.zone').forEach((g) => g.addEventListener('click', () => tap(g.dataset.z)));
  addEventListener('resize', camera);
  draw();

  $('#copy').addEventListener('click', async () => {
    const text = $('#msg').textContent; let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const s = getSelection(), r = document.createRange(); r.selectNodeContents($('#msg')); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch { /* text stays selected */ }
    }
    $('#status').textContent = ok ? 'Copied. Paste it into an email or text, or read it out when you call.' : 'The request is selected. Press and hold, or press Ctrl+C, to copy it.';
  });

  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08 });
    $$('.side li, .steps li, .rings').forEach((el) => { el.classList.add('lift'); io.observe(el); });
  }
})();
