// Question guide. Everything stays on this page: nothing is sent or stored.
(() => {
  const root = document.getElementById('guide');
  const $ = (id) => document.getElementById(id);
  const answer = $('answer');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { place: 'home', q: 'ac', where: '' };
  const spot = () => (state.place === 'home' ? 'my home' : 'my business');
  const building = () => (state.place === 'home' ? 'house' : 'building');

  const answers = {
    ac: () => ({
      title: state.place === 'home' ? 'Residential AC services' : 'Commercial AC services',
      body: `Yes. If you are planning a brand-new AC ${state.place === 'home' ? 'at home' : 'on a commercial property'}, call for a free estimate and we install it. Parts and installation are under warranty for 90 days.`,
      ready: [`What cools the ${building()} now`, 'Which rooms stay warm', 'A phone number for the estimate'],
      cap: 'Marked in yellow: the outdoor unit and the line to it.',
      ask: `I'd like a free estimate for a brand-new AC at ${spot()}.`,
      line: 'What is there now:',
    }),
    heat: () => ({
      title: 'Heating system services: repair',
      body: `We have to see the equipment to say why. Restoring malfunctioning heating is work we do, for a ${state.place === 'home' ? 'home' : 'business'} too. If you smell gas, leave the building and call your gas company first.`,
      ready: ['What the system does when you turn it on', 'When it last heated properly', 'Any name or model on the cabinet'],
      cap: 'Marked in yellow: the burner inside the heating cabinet.',
      ask: `The heating at ${spot()} has stopped working and I'd like it restored.`,
      line: 'What it does when I turn it on:',
    }),
    newheat: () => ({
      title: 'Heating system services: installation',
      body: `Yes. We install new heating systems as well as restoring old ones. Call for a free estimate for your ${building()}.`,
      ready: [`What heats the ${building()} now`, 'What is wrong with it, if anything', 'A phone number for the estimate'],
      cap: 'Marked in yellow: the heating cabinet and its ducts.',
      ask: `I'd like a free estimate for a new heating system at ${spot()}.`,
      line: 'What is there now:',
    }),
    care: () => ({
      title: 'HVAC maintenance services',
      body: `We can. HVAC maintenance is one of our services, for ${state.place === 'home' ? 'homes' : 'businesses'} as well as ${state.place === 'home' ? 'businesses' : 'homes'}. Tell us what you have and ask what a visit includes.`,
      ready: ['How many systems you have', 'When they were last looked at', 'Anything that sounds or smells different'],
      cap: 'Marked in yellow: the air filter and the top of the outdoor unit.',
      ask: `I'd like maintenance for the cooling and heating at ${spot()}.`,
      line: 'Systems, and when they were last looked at:',
    }),
  };

  function message(a) {
    const where = state.where.trim();
    return `Hello AAC Mechanical,\n\n${a.ask}${where ? ` It is in ${where}.` : ''}\n\n${a.line}\nBest number to reach me:\n\nThank you`;
  }

  function draw() {
    const a = answers[state.q]();
    root.dataset.place = state.place;
    root.dataset.q = state.q;
    root.querySelectorAll('[data-set-place]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.setPlace === state.place));
    root.querySelectorAll('[data-ask]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ask === state.q));
    $('a-title').textContent = a.title;
    $('a-body').textContent = a.body;
    $('a-cap').textContent = a.cap;
    $('a-ready').replaceChildren(...a.ready.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    const text = message(a);
    $('msg').textContent = text;
    $('mail').href = `mailto:aacmechanical.ac@gmail.com?subject=${encodeURIComponent(a.title)}&body=${encodeURIComponent(text)}`;
    $('status').textContent = '';
  }

  function jump() {
    answer.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
    $('a-title').focus({ preventScroll: true });
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.setPlace) { state.place = b.dataset.setPlace; draw(); }
    if (b.dataset.ask) { state.q = b.dataset.ask; draw(); jump(); }
  });
  $('where').addEventListener('input', (e) => { state.where = e.target.value; draw(); });

  document.querySelectorAll('[data-pick]').forEach((l) => l.addEventListener('click', (e) => {
    e.preventDefault();
    state.q = l.dataset.pick;
    if (l.dataset.pickPlace) state.place = l.dataset.pickPlace;
    draw();
    jump();
  }));

  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('msg').textContent);
      $('status').textContent = 'Copied. Paste it into an email or a text.';
    } catch {
      const r = document.createRange();
      r.selectNodeContents($('msg'));
      getSelection().removeAllRanges();
      getSelection().addRange(r);
      $('status').textContent = 'Message selected. Use your copy command.';
    }
  });

  // Small rise on scroll; text is never hidden.
  if ('IntersectionObserver' in window && !calm.matches) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }));
    document.querySelectorAll('.louvre, .years blockquote, .cool, .warm article, .area-text, .faq-list').forEach((el) => { el.classList.add('rise'); io.observe(el); });
  }
})();
