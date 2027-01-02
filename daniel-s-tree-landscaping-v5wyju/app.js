(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  // Each part carries only work the company lists; options are things the customer can say about it.
  const PARTS = {
    crown: ['Tree crown', 'Pruning and trimming, the work we specialize in. The dashed line is the crown before the cut.', ['Pruning', 'Trimming', 'Not sure which']],
    trunk: ['Whole tree', 'We remove trees during any season, so summer is no reason to wait.', ['Remove one tree', 'Remove several trees']],
    shrub: ['Shrubs', 'Shrubs come out during any season too, on their own or along with a tree.', ['Remove shrubs', 'Shrubs and a tree together']],
    backflow: ['Backflow assembly', 'We have backflow prevention assembly testers. This valve keeps sprinkler water out of your drinking water.', ['Test my assembly', 'Not sure I have one']],
    pipe: ['New sprinklers', 'Sprinkler system installations by Texas licensed irrigators.', ['New system', 'Replace an old system']],
    head: ['Sprinkler upkeep', 'Maintenance for the sprinkler system you already have.', ['Something is not working', 'General maintenance']],
    bed: ['Landscaping', 'Landscaping that adds curb appeal and value to your home.', ['Front yard', 'Back yard']],
    wood: ['Firewood', 'We sell firewood during the fall and winter seasons.', ['Firewood for fall', 'Firewood for winter']]
  };
  const picked = {};
  let cur = 'crown';
  const chips = $('[data-chips]');

  function request() {
    const keys = Object.keys(PARTS).filter(k => picked[k] && picked[k].size);
    const lines = (keys.length ? keys : [cur]).map(k => '- ' + PARTS[k][0] + (picked[k] && picked[k].size ? ': ' + [...picked[k]].join(', ').toLowerCase() : ''));
    const v = id => $(id).value.trim();
    let t = 'Hello, I have a home in El Paso and would like help with:\n' + lines.join('\n');
    if (v('#f-place')) t += '\nWhere: ' + v('#f-place');
    if (v('#f-note')) t += '\nNote: ' + v('#f-note');
    if (v('#f-name')) t += '\nName: ' + v('#f-name');
    return t;
  }
  function sync() {
    const t = request();
    $$('[data-req]').forEach(p => { p.textContent = t; });
    $$('.spots button').forEach(b => b.classList.toggle('has', !!(picked[b.dataset.k] && picked[b.dataset.k].size)));
  }
  function select(k) {
    cur = k;
    const [name, what, opts] = PARTS[k];
    $('[data-name]').textContent = name;
    $('[data-what]').textContent = what;
    $$('.spots button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    $$('.yard .part').forEach(g => g.classList.toggle('on', g.dataset.part === k));
    chips.replaceChildren(...opts.map(o => {
      const l = document.createElement('label'), i = document.createElement('input');
      i.type = 'checkbox';
      i.checked = !!(picked[k] && picked[k].has(o));
      i.addEventListener('change', () => {
        picked[k] = picked[k] || new Set();
        i.checked ? picked[k].add(o) : picked[k].delete(o);
        sync();
      });
      l.append(i, o);
      return l;
    }));
    sync();
  }
  $$('.spots button').forEach(b => b.addEventListener('click', () => {
    select(b.dataset.k);
    // On a phone the answer opens below the drawing: bring it up, keeping the drawing in sight.
    const panel = $('.panel');
    if (innerWidth < 1100 && panel.getBoundingClientRect().bottom > innerHeight) panel.scrollIntoView({ block: 'end' });
  }));
  $$('[data-go]').forEach(a => a.addEventListener('click', () => select(a.dataset.go)));
  $$('form input, form textarea').forEach(i => i.addEventListener('input', sync));
  $('form').addEventListener('submit', e => e.preventDefault());

  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const box = b.closest('.panel, .sum'), out = $('[data-status]', box);
    try {
      await navigator.clipboard.writeText(request());
      out.textContent = 'Copied. Paste it into an email or read it out.';
    } catch {
      getSelection().selectAllChildren($('[data-req]', box));
      out.textContent = 'Text selected. Copy it from here.';
    }
  }));
  select(cur);

  // Forty rings, 1987 at the center to 2026 under the bark. Same wobble every load.
  const NS = 'http://www.w3.org/2000/svg', g = $('#ringlines');
  const add = (tag, at, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text) e.textContent = text; g.append(e); };
  let r = 3;
  const tags = [];
  for (let y = 1987; y <= 2026; y++) {
    r += 6.05 + 2 * Math.sin(y * 2.3) + 1.2 * Math.sin(y * .9);
    let d = '';
    for (let a = 0; a < 360; a += 6) {
      const t = a * Math.PI / 180, w = r * (1 + .025 * Math.sin(3 * t + 1) + .016 * Math.sin(5 * t + y * .05));
      d += (a ? 'L' : 'M') + (280 + w * Math.cos(t)).toFixed(1) + ' ' + (280 + w * Math.sin(t)).toFixed(1);
    }
    const mark = [1987, 1997, 2007, 2017, 2026].includes(y);
    add('path', { d: d + 'Z', class: mark ? 'decade' : '' });
    if (mark) tags.push([y, r]);
  }
  tags.forEach(([y, rad]) => {
    const x = y === 1987 ? 280 : 280 + rad * .97;
    const t = document.createElementNS(NS, 'g');
    t.setAttribute('class', 'ringtag' + (y === 1997 || y === 2017 ? ' mid' : ''));
    t.setAttribute('transform', `translate(${x.toFixed(1)} 280)`);
    t.innerHTML = `<g><rect class="tag" x="-22" y="-11" width="44" height="22" rx="11"/><text x="0" y="5.5">${y}</text></g>`;
    g.append(t);
  });

  const heads = $$('main section:not(.sheet) h2');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    heads.forEach(h => { h.classList.add('rise'); io.observe(h); });
    const links = $$('.dock a');
    const nav = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }), { rootMargin: '-45% 0px -50% 0px' });
    ['yard', 'services', 'questions', 'contact'].forEach(id => nav.observe(document.getElementById(id)));
  }
})();
