// Everything here runs on the page. Nothing is sent or stored.
(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const JOBS = {
    second: { title: 'Free second opinion',
      list: ['You show us the quote or diagnosis you already have.', 'We look at the system itself, whatever brand it is.', 'You hear what we think. The opinion is free.'],
      ready: 'the other quote and a photo of the label on the unit.',
      en: "I'd like a free second opinion on my heating or cooling system. I already have a quote or diagnosis to show you.",
      es: 'Quisiera una segunda opinión gratis sobre mi sistema de calefacción o aire acondicionado. Ya tengo una cotización o un diagnóstico para mostrarles.' },
    install: { title: 'Air-conditioning installation',
      list: ['We look at what you have now and the space it has to cool.', 'You can ask about financing. It is available.', 'The installation is guaranteed, like all our jobs.'],
      ready: 'a photo of the label on the old unit, and its age if you know it.',
      en: "I'd like to talk about installing air-conditioning. Please also tell me about financing.",
      es: 'Quisiera hablar sobre la instalación de aire acondicionado. También me interesa saber sobre el financiamiento.' },
    heat: { title: 'Heating repair',
      list: ['You tell us what the heater is doing, or not doing.', 'We look at it, whatever brand it is.', 'The repair is guaranteed, like all our jobs.'],
      ready: 'when it started, and a photo of the label on the heater.',
      en: 'My heating needs a repair. What it is doing: (describe it here).',
      es: 'Mi calefacción necesita una reparación. Lo que está pasando: (descríbalo aquí).' },
    maint: { title: 'Heating and cooling maintenance',
      list: ['You tell us if it is the heating, the cooling or both.', 'We look at your equipment. We service all brands.', 'The work is guaranteed, like all our jobs.'],
      ready: 'how many systems you have and when they were last looked at.',
      en: "I'd like maintenance for my heating and cooling. Last looked at: (month and year, or not sure).",
      es: 'Quisiera mantenimiento para mi calefacción y aire acondicionado. Última revisión: (mes y año, o no sé).' },
    comm: { title: 'Commercial system',
      list: ['You tell us about the building and the system that serves it.', 'One of our licensed contractors looks at the equipment.', 'The workmanship is fully guaranteed.'],
      ready: 'who can let us in, and how to get to the equipment.',
      en: 'I need help with a commercial heating or cooling system. The problem or job: (describe it here).',
      es: 'Necesito ayuda con un sistema comercial de calefacción o aire acondicionado. El problema o trabajo: (descríbalo aquí).' },
  };
  const state = { job: 'second', prop: 'home', lang: 'en' };
  const press = (attr) => $$(`button[data-${attr}]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[attr] === state[attr])));

  function write() {
    const j = JOBS[state.job], es = state.lang === 'es', biz = state.prop === 'biz';
    const zip = $('#zip').value.trim(), brand = $('#brand').value.trim();
    $('#msg').lang = state.lang;
    $('#msg').textContent = es
      ? `Hola, RLC Services. ${j.es} Es para mi ${biz ? 'negocio' : 'casa'} en Houston, código postal ${zip || '(su código postal)'}. La marca es ${brand || '(marca, o no sé)'}. Por favor, llámenme al (su número).`
      : `Hello RLC Services, ${j.en.replace(/^My /, 'my ')} It's for my ${biz ? 'business' : 'home'} in Houston, ZIP ${zip || '(your ZIP)'}. The brand is ${brand || '(brand, or not sure)'}. Please call me back at (your number).`;
  }
  function pick(job) {
    if (job !== state.job && (job === 'comm' || state.job === 'comm')) state.prop = job === 'comm' ? 'biz' : 'home';
    state.job = job;
    const j = JOBS[job];
    $('#v-title').textContent = j.title;
    $('#v-list').replaceChildren(...j.list.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    $('#v-ready').textContent = j.ready;
    $$('[data-obj]').forEach((g) => { const on = g.dataset.obj === job; g.classList.toggle('on', on); g.classList.toggle('drop', on); });
    press('job'); press('prop'); write();
  }
  $$('button[data-job]').forEach((b) => b.addEventListener('click', () => pick(b.dataset.job)));
  $$('a[data-set]').forEach((a) => a.addEventListener('click', () => pick(a.dataset.set)));
  ['prop', 'lang'].forEach((k) => $$(`button[data-${k}]`).forEach((b) => b.addEventListener('click', () => { state[k] = b.dataset[k]; press(k); write(); })));
  ['#zip', '#brand'].forEach((s) => $(s).addEventListener('input', write));

  // Links can open a service directly, for example ?service=heat&lang=es
  const q = new URLSearchParams(location.search);
  if (q.get('lang') === 'es') { state.lang = 'es'; press('lang'); }
  if (Object.hasOwn(JOBS, q.get('service') || '')) pick(q.get('service')); else write();

  $('#copy').addEventListener('click', async () => {
    const msg = $('#msg'), btn = $('#copy');
    let ok = false;
    try { await navigator.clipboard.writeText(msg.textContent); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents(msg);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
    }
    btn.textContent = ok ? 'Copied' : 'Selected, now copy it';
    setTimeout(() => { btn.textContent = 'Copy request'; }, 2500);
  });

  const menu = $('.menu'), nav = $('#nav');
  const toggle = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
  menu.addEventListener('click', () => toggle(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { toggle(false); menu.focus(); } });

  // The services strip slides with the page scroll instead of looping by itself.
  const strip = $('#strip');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const slide = () => { const r = strip.parentElement.getBoundingClientRect(); if (r.bottom > -50 && r.top < innerHeight + 50) strip.style.transform = `translateX(${-60 - (innerHeight - r.top) * 0.35}px)`; };
    addEventListener('scroll', () => requestAnimationFrame(slide), { passive: true }); slide();
  }
})();
