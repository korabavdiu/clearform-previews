// Problem finder. Everything stays in the page: no requests, no storage.
(() => {
  const $ = (s) => document.querySelector(s);
  // {p} = home/business, {w} = where
  const DATA = {
    storm: ['Storm damage to the roof',
      'Wind breaks the seal under a shingle, folds it back or takes it off. What’s underneath can keep rain out for a while, but it isn’t made to be the roof.',
      'Stay on the ground. Look for dark patches, bent edges and pieces in the yard, and take photos. Don’t climb up.',
      'A storm took shingles off the roof of my {p} {w}. Can you come and look at it?'],
    over: ['A gutter that can’t drain',
      'Leaves and shingle grit usually block the gutter or the downspout. Water then goes over the front and lands against the wall.',
      'From the ground, see if water comes out of the bottom of the downspout in the rain. Leave the ladder alone while it’s wet.',
      'The gutters on my {p} {w} spill over when it rains. I’d like the free gutter estimate.'],
    sag: ['Fasteners or the board behind',
      'A full gutter is heavy. The fasteners work loose, or the board they’re fixed to has gone soft from damp.',
      'Look for a low spot and for gaps behind the gutter. Keep people and cars out from under it, and don’t push it back.',
      'A gutter is pulling away from my {p} {w}. I’d like the free gutter estimate, and please check the board behind it.'],
    brick: ['Mortar that has worn out',
      'Mortar wears faster than brick. Once the joints crumble, rain gets in and the bricks start to move.',
      'Look at the joints in daylight and photograph the gaps. If the wall bulges or leans, stay well back and say so first.',
      'The mortar is crumbling on my {p} {w} and some brick is loose. Can you look at a brick and mortar repair?'],
    stucco: ['A way in for water',
      'Thin cracks can come from normal movement. Wide ones, or stucco that sounds hollow, often mean it has come away from the wall.',
      'Tap it gently with a knuckle and listen for a hollow sound. Mark the end of the crack in pencil to see if it grows.',
      'There’s a crack in the stucco on my {p} {w}. Can you look at it for a stucco repair?'],
    siding: ['Siding the wind got behind',
      'A panel has come off its fixings. The wall behind isn’t finished to take weather, and the next wind has an edge to pull on.',
      'See which side of the building it’s on and how many panels are loose. Pick up fallen pieces if they’re away from power lines.',
      'Some siding has come loose on my {p} {w}. Can you come and see what it needs?'],
    paint: ['Damp under the paint',
      'Paint lifts when the wood below gets wet. At the top of a wall, check whether the gutter above is the cause before repainting.',
      'See if the peeling sits under a gutter or a roof edge. Don’t sand or scrape paint on an older building: it may contain lead.',
      'Paint is peeling off the trim on my {p} {w}. I’d like it painted, and the cause of the damp checked.'],
    stain: ['Water coming from above',
      'Often a roof leak that has run along a rafter and dripped here. The gap may be several feet from the stain. Plumbing can do it too.',
      'Note whether the stain grows after rain. Put a bucket under a drip and move what’s below. If the ceiling sags, keep out of the room.',
      'There’s a brown stain on the ceiling of my {p} {w}. Can you check the roof, then repair the sheetrock?'],
  };
  const tiles = [...document.querySelectorAll('.tile')], grid = $('#tiles'), panel = $('#answer');
  const state = { k: 'storm', p: 'home', w: 'in the Jackson area' };
  const sentence = () => DATA[state.k][3].replace('{p}', state.p).replace('{w}', state.w);

  function place() {
    // The answer opens directly under the row that holds the chosen picture.
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const i = tiles.findIndex((t) => t.dataset.k === state.k);
    const last = tiles[Math.min(tiles.length - 1, Math.floor(i / cols) * cols + cols - 1)];
    if (last.nextElementSibling !== panel) last.after(panel);
    panel.style.setProperty('--x', ((i % cols) + 0.5) / cols * 100 + '%');
  }
  function draw() {
    const d = DATA[state.k];
    $('#a-title').textContent = d[0];
    $('#a-mean').textContent = d[1];
    $('#a-safe').textContent = d[2];
    $('#a-say').textContent = '“' + sentence() + '”';
    $('#mail').href = 'mailto:roofsplusms@gmail.com?subject=' + encodeURIComponent(d[0]) + '&body=' + encodeURIComponent(sentence());
    $('#copy').textContent = 'Copy the words';
    tiles.forEach((t) => t.setAttribute('aria-expanded', t.dataset.k === state.k));
    panel.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === state.p));
    panel.querySelectorAll('[data-w]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.w === state.w));
  }
  tiles.forEach((t) => t.addEventListener('click', () => {
    const before = t.getBoundingClientRect().top;
    state.k = t.dataset.k;
    draw(); place();
    // Keep the tapped picture where the thumb left it when the answer changes rows.
    window.scrollBy({ top: t.getBoundingClientRect().top - before, behavior: 'instant' });
  }));
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-p],[data-w]');
    if (!b) return;
    if (b.dataset.p) state.p = b.dataset.p; else state.w = b.dataset.w;
    draw();
  });
  $('#copy').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(sentence()); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents($('#a-say'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch { /* words stay selected */ }
    }
    $('#copy').textContent = ok ? 'Copied' : 'Words selected';
  });
  draw(); place();
  addEventListener('resize', place);

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.sum article, .layers, .spout li, .supply, .qa > div').forEach((el) => { el.classList.add('rise'); io.observe(el); });
  }
})();
