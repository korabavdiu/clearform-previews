// Local only: builds a note the customer can copy. Nothing is sent or stored.
(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const yard = 'Part of a full yard treatment, which is highly effective for fleas, ticks and fire ants.';
  const parts = {
    rodents: { home: 'Rodents in the attic', workplace: 'Rodents above the ceiling', what: 'We keep homes and workplaces free of rodents.', tell: 'What you hear or find, which room it is above, and since when.' },
    roaches: { home: 'Cockroaches in the kitchen', workplace: 'Cockroaches in the building', what: 'We keep homes and workplaces free of cockroaches.', tell: 'Which rooms you see them in, and whether food is prepared there.' },
    termites: { home: 'Termites at the foundation', what: 'Termite treatment customized to the property, for homes and workplaces.', tell: 'Mud lines on the foundation, wings on a sill, or wood that sounds hollow.' },
    fleas: { home: 'Fleas and ticks in the yard', what: yard, tell: 'Which part of the yard, and whether pets use it.' },
    antsyard: { home: 'Fire ants in the yard', what: yard, tell: 'Roughly how many mounds, and how close to the house.' },
    antsfield: { home: 'Fire ants in the field', what: 'Our fire ant program is designed for fields as well as yards.', tell: 'The rough size of the field and what grows there.' },
    antspasture: { home: 'Fire ants in the pasture', what: 'Our fire ant program is designed for pastures as well as yards.', tell: 'The rough size of the pasture and which animals graze it.' }
  };
  const picked = new Set(['termites']);
  let current = 'termites';
  const out = $('[data-demo-output]'), town = $('#town'), status = $('#status');
  const idle = status.textContent;
  const building = () => $('input[name=b]:checked').value;
  const label = (k) => parts[k][building()] || parts[k].home;

  function draw() {
    const who = $$('input[name=who]:checked').map((i) => i.value);
    const place = town.value.trim();
    const lines = [`Hello, I'd like a free, no obligation quote for my ${building()}${place ? ' in ' + place : ''}.`];
    Object.keys(parts).filter((k) => picked.has(k)).forEach((k) => lines.push('– ' + label(k)));
    if (who.length) lines.push('On the property: ' + who.join(', ') + '.');
    lines.push('What should I send you next?');
    out.textContent = lines.join('\n');
    $('[data-count]').textContent = picked.size;
    $$('.pin').forEach((p) => p.setAttribute('aria-pressed', picked.has(p.dataset.k)));
    $('.tool').classList.toggle('is-work', building() === 'workplace');
    $('#p-name').textContent = current ? label(current) : 'Nothing marked yet';
    $('#p-what').textContent = current ? parts[current].what : 'Tap a pest on the drawing to add it to your notes.';
    $('.tell').hidden = !current;
    if (current) $('#p-tell').textContent = parts[current].tell;
    status.textContent = idle;
  }
  $$('.pin').forEach((p) => p.addEventListener('click', () => {
    const k = p.dataset.k;
    if (picked.delete(k)) current = [...picked].pop() || null;
    else { picked.add(k); current = k; }
    draw();
  }));
  $$('[data-add]').forEach((b) => b.addEventListener('click', () => {
    current = b.dataset.add; picked.add(current); draw();
    $('#notes').scrollIntoView();
  }));
  $('.notes').addEventListener('change', draw);
  town.addEventListener('input', draw);
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(out.textContent); status.textContent = 'Copied. Paste it into an email or a text.'; }
    catch {
      const r = document.createRange(); r.selectNodeContents(out);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      status.textContent = 'Your notes are selected. Copy them from here.';
    }
  });
  // keep the browser's restored field values and the note in step
  draw();

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.ants svg, .area svg, .loop').forEach((el) => { el.classList.add('rise'); io.observe(el); });
  }
})();
