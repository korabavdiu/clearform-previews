// House markup: choose a part, tick what you see, copy the request. Runs only in this page; nothing is sent or stored.
(() => {
  const PARTS = {
    a: ['Roof repair', 'We repair roofs as well as install them. A roof inspection is free, so you can have it looked at before you decide.',
      ['Shingles are missing or lifted', 'There is a stain on a ceiling', 'It was damaged in a storm']],
    b: ['Roof installation', 'A new roof for your home, backed by 40+ years of expertise. The estimate is free.',
      ['The roof is old', 'Repairs keep coming back', 'I want a price for a new roof']],
    c: ['Gutters', 'Gutters are on our list alongside the roof they hang from, so ask about both together.',
      ['Water spills over the edge', 'A section is loose or sagging', 'There are no gutters yet']],
    d: ['Siding', 'We do siding too, so the walls and the roof can be one conversation.',
      ['Boards are cracked or loose', 'There are gaps in the siding', 'I want new siding']],
    e: ['Painting', 'Painting is part of what we do for homes across the OKC Metro.',
      ['Paint is peeling', 'Bare wood is showing', 'I want a new color']],
    f: ['Garage doors', 'Yes, a roofing company that does garage doors. Tell us how yours is behaving.',
      ['The door sticks or will not close', 'A panel is dented', 'I want a new door']],
    g: ['Fencing', 'The far end of the drawing, and still our job.',
      ['Panels are leaning or down', 'Posts are loose', 'I want a new fence']],
    h: ['Jellyfish Lighting', 'Lights fixed along the roofline of your home. Tell us which edges you want lit.',
      ['I want lights along the eave', 'I want lights on the gable', 'I want to see how it works']],
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $('[data-demo-interaction]');
  const out = $('[data-demo-output]');
  const status = $('[data-status]');
  const idle = status.textContent;
  const faults = $('[data-faults]');
  const ticks = Object.fromEntries(Object.keys(PARTS).map(k => [k, new Set()]));
  let current = 'a';

  const lower = s => s.startsWith('I ') ? s : s[0].toLowerCase() + s.slice(1);

  function write() {
    const wanted = Object.keys(PARTS).filter(k => k === current || ticks[k].size);
    const lines = wanted.map(k => {
      const seen = [...ticks[k]].sort().map(i => lower(PARTS[k][2][i]));
      return `${k.toUpperCase()}. ${PARTS[k][0]}${seen.length ? ': ' + seen.join('; ') : ''}`;
    });
    const roof = wanted.includes('a') || wanted.includes('b');
    const name = $('[data-who=name]').value.trim();
    const address = $('[data-who=address]').value.trim();
    out.textContent = ['Hello Top Side Roofing,', 'I would like help with:', ...lines,
      address && `The house is at ${address}.`,
      roof ? 'Can I book the free roof inspection?' : 'What do you need from me to give a price?',
      name && `Thank you, ${name}`].filter(Boolean).join('\n');
    status.textContent = idle;
    $$('.mark').forEach(m => m.classList.toggle('ticked', ticks[m.dataset.mark].size > 0));
  }

  function select(k) {
    current = k;
    const [name, scope, seen] = PARTS[k];
    $('[data-letter]').textContent = k.toUpperCase();
    $('[data-name]').textContent = name;
    $('[data-scope]').textContent = scope;
    $$('.mark').forEach(m => m.setAttribute('aria-pressed', String(m.dataset.mark === k)));
    $$('[data-part]').forEach(g => g.classList.toggle('on', g.dataset.part === k));
    faults.replaceChildren(...seen.map((text, i) => {
      const label = document.createElement('label');
      const box = document.createElement('input');
      const span = document.createElement('span');
      box.type = 'checkbox'; box.value = i; box.checked = ticks[k].has(i);
      span.textContent = text;
      label.append(box, span);
      return label;
    }));
    write();
  }

  root.addEventListener('click', e => {
    const m = e.target.closest('[data-mark]');
    if (m) select(m.dataset.mark);
  });
  faults.addEventListener('change', e => {
    ticks[current][e.target.checked ? 'add' : 'delete'](Number(e.target.value));
    write();
  });
  $$('[data-who]').forEach(i => i.addEventListener('input', write));
  $('#request').addEventListener('submit', e => e.preventDefault());

  $('[data-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(out.textContent);
      status.textContent = 'Copied. Paste it into an email to Tristan@roofertotrust.com.';
    } catch {
      getSelection().selectAllChildren(out);
      status.textContent = 'The request is selected. Use your copy command, then paste it into an email.';
    }
  });

  $$('[data-goto]').forEach(b => b.addEventListener('click', () => {
    select(b.dataset.goto);
    const mark = $(`[data-mark=${b.dataset.goto}]`);
    mark.focus({ preventScroll: true });
    $('.frame').scrollIntoView({ block: 'start' });
  }));

  select('a');

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.level, .layers figure, .ways, .steps li, .forty, .tbs, .area svg, .qs').forEach(el => { el.classList.add('rise'); io.observe(el); });
  }
})();
