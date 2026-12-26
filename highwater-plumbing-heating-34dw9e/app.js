// Local only: nothing here makes a network request.
(() => {
  const EMAIL = 'Highwaterplumbingandheating@gmail.com';
  // ticks: [what the visitor sees, how it reads in the request]. other: the look-alike service to try instead.
  const S = {
    boilers: { name: 'Boilers', ticks: ['Radiators or baseboards stay cold', 'The boiler shuts off or won’t start', 'There is water around the boiler'],
      yes: 'Sounds like a boiler visit.', other: ['heating', 'Vents, not radiators? Open Heating'], add: 'Boiler make and age, if I can read the label:' },
    coolers: { name: 'Evaporative coolers', ticks: ['The fan runs but the air isn’t cool', 'Water drips from the cooler or the ceiling below it', 'It needs opening for summer or closing for winter'],
      yes: 'Sounds like an evaporative cooler visit.', other: ['maintenance', 'Works fine, just due a look? Open Maintenance'], add: 'Where the cooler sits (roof, window, side wall):' },
    green: { name: 'Green plumbing', ticks: ['My water heater is old and I want one that uses less energy', 'I want to lower what heating costs me', 'I’m remodeling and want efficient equipment'],
      yes: 'One for Michael, our certified Green Plumber.', other: ['heating', 'Heat is out right now? Open Heating'], add: 'What I have now, and its age:' },
    heating: { name: 'Heating', ticks: ['The vents blow cold air', 'The furnace won’t start or keeps stopping', 'I want an old furnace replaced'],
      yes: 'Sounds like a heating visit.', other: ['boilers', 'Radiators, not vents? Open Boilers'], add: 'Furnace make and age, if I can read the label:' },
    maintenance: { name: 'Maintenance', ticks: ['It works, but nobody has looked at it in a long time', 'I just bought the house', 'I look after a rental property'],
      yes: 'Good timing. A check is easier while it still runs.', other: ['plumbing', 'Already leaking? Open Plumbing'], add: 'What I would like looked over:' },
    plumbing: { name: 'Plumbing', ticks: ['There is a leak and I can’t find where it starts', 'Drains are slow and there are trees near the line', 'I’m remodeling a bathroom'],
      yes: 'Yes. We have done this work for Arvada neighbors.', other: ['boilers', 'Water by the boiler? Open Boilers'], add: 'Where in the house, and since when:' },
    gas: { name: 'Gas', ticks: ['I’m adding or moving a gas appliance', 'I want an existing gas line checked', 'My gas was shut off and needs a repair'],
      yes: 'Sounds like a gas visit. If you smell gas now, leave and call 911 from outside.', other: ['heating', 'Is it the furnace itself? Open Heating'], add: 'Which appliance, and which room:' }
  };
  const $ = (s) => document.querySelector(s);
  const panel = $('#panel'), ticks = $('#ticks'), out = $('#out'), verdict = $('#verdict'), swap = $('#swap'), where = $('#where'), status = $('#status');
  const REST = status.textContent;
  let key = 'boilers';

  function write() {
    const s = S[key], on = [...ticks.querySelectorAll('input:checked')].map((i) => '• ' + i.value);
    verdict.textContent = on.length ? s.yes + ' Your request is ready.' : 'Tick at least one. None fit? Try the link below.';
    out.textContent = `Hello Samantha and Michael,\n\nI’d like a visit about: ${s.name}.\nHome: ${where.value}.\n` +
      (on.length ? `\nWhat I see:\n${on.join('\n')}\n` : '\nWhat I see: (tick the boxes above)\n') +
      `\n${s.add}\nMy name, phone and address:`;
    $('#mail').href = `mailto:${EMAIL}?subject=${encodeURIComponent('Visit request: ' + s.name)}&body=${encodeURIComponent(out.textContent)}`;
    status.textContent = REST;
  }

  function fill() {
    ticks.replaceChildren(...S[key].ticks.map((t) => {
      const l = document.createElement('label'), i = document.createElement('input'), sp = document.createElement('span');
      i.type = 'checkbox'; i.value = t; sp.textContent = t; l.append(i, sp); return l;
    }));
    swap.textContent = S[key].other[1];
    write();
  }

  function open(k, move) {
    key = k;
    document.querySelectorAll('.tile').forEach((t) => t.classList.toggle('open', t.dataset.key === k));
    const tile = $(`.tile[data-key="${k}"]`);
    tile.append(panel);
    fill();
    if (move) {
      tile.querySelector('h3').focus({ preventScroll: true });
      const r = tile.getBoundingClientRect();
      if (r.top < 0 || r.top > innerHeight * 0.4) tile.scrollIntoView({ block: 'start' });
    }
  }

  document.querySelectorAll('.tile').forEach((t) => {
    const b = t.querySelector('.ask');
    b.setAttribute('aria-label', `Is this my problem? ${S[t.dataset.key].name}`);
    b.addEventListener('click', () => open(t.dataset.key, true));
  });
  document.querySelectorAll('[data-open]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); open(a.dataset.open, true); }));
  swap.addEventListener('click', () => open(S[key].other[0], true));
  ticks.addEventListener('change', write);
  where.addEventListener('change', write);
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(out.textContent); status.textContent = 'Copied. Paste it into an email or a text.'; }
    catch {
      const r = document.createRange(); r.selectNodeContents(out);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      status.textContent = 'The request is selected. Copy it with your keyboard or a long press.';
    }
  });
  // A service can be linked directly, for example index.html#gas
  const linked = location.hash.slice(1);
  open(S[linked] ? linked : 'boilers', !!S[linked]);

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.job, .steps li, .green > svg, .area > svg').forEach((el) => { el.classList.add('rise'); io.observe(el); });
  }
})();
