(() => {
  const $ = (s) => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.add('js');

  // Menu (small screens)
  const menu = $('.menu'), nav = $('#nav');
  const setMenu = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // Guide. "x" is the left edge of the part of the opening drawing shown with each answer.
  const answers = {
    maintenance: { x: 0, title: 'Landscape maintenance',
      lead: 'This is upkeep of the grounds at your HOA, multi-unit building or commercial property. Start with how many acres or shared areas you have and what is slipping today.',
      list: ['A site map or the property address', 'The areas you want covered', 'When your current arrangement ends'],
      ask: 'We need landscape maintenance for our grounds. The areas to cover are:' },
    trees: { x: 206, title: 'Tree services',
      lead: 'Tree trimming for HOAs and commercial properties is part of what we do across the Valley. A rough count and a few phone photos are a good start.',
      list: ['How many trees, roughly', 'Where they stand: street, parking, roofline', 'Photos of the worst ones'],
      ask: 'We need tree trimming. The number of trees and where they stand:' },
    water: { x: 640, title: 'Water management',
      lead: 'This service covers the water your landscape uses. Tell us what you have noticed, even if you do not know the cause yet.',
      list: ['Recent water bills for the property', 'Wet, dry or dying spots', 'Where the irrigation controls are, if you know'],
      ask: 'We need help with water management. What we have noticed so far:' },
    enhance: { x: 960, title: 'Landscape enhancements',
      lead: 'This is landscape and hardscape design for an area that needs to change. Say what the space should do that it does not do now.',
      list: ['Photos of the area as it is', 'Who uses it and for what', 'Any date or budget your board has set'],
      ask: 'We want to redesign a shared area with new landscape or hardscape. The area is:' },
    emergency: { x: 206, night: true, title: '24-hour emergency service',
      lead: 'Do not write, call. We offer 24-hour emergency service on 602-849-3879. Use the message below as notes for the call, or to follow up.',
      list: ['The property address and gate access', 'What happened and whether anyone is at risk', 'A phone number that will be answered tonight'],
      ask: 'We have a landscape emergency. What happened and where:' }
  };
  const root = $('#guide'), buttons = [...root.querySelectorAll('[data-q]')];
  const vig = $('#vignette'), copy = $('#copy'), prop = $('#s-prop'), area = $('#s-area');
  let current = 'maintenance', camera = 0, frame = 0;

  const pan = (to) => {
    cancelAnimationFrame(frame);
    const set = (x) => { camera = x; vig.setAttribute('viewBox', `${x.toFixed(1)} 180 640 270`); };
    if (still.matches) return set(to);
    const from = camera, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 700)), e = 1 - Math.pow(1 - k, 3);
      set(from + (to - from) * e);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  const write = () => {
    const a = answers[current];
    const text = `Hello LandCom,\n\nI look after ${prop.value} in ${area.value}. ${a.ask}\n\nPlease send us a free quote. You can reach me at:`;
    const body = current === 'emergency' ? text.replace('Please send us a free quote. ', '') : text;
    $('#message').textContent = body;
    $('#mail').href = `mailto:landcom.us@gmail.com?subject=${encodeURIComponent(a.title + ', ' + area.value.replace('the ', ''))}&body=${encodeURIComponent(body)}`;
    copy.textContent = 'Copy message';
  };

  const pick = (key, jump) => {
    const a = answers[key];
    if (!a) return;
    current = key;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.q === key)));
    $('#a-title').textContent = a.title;
    $('#a-lead').textContent = a.lead;
    $('#a-list').replaceChildren(...a.list.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    vig.classList.toggle('night', !!a.night);
    pan(a.x);
    write();
    if (jump) {
      $('#a-title').focus({ preventScroll: true });
      $('#answer').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
    } else $('#status').textContent = `Answer shown: ${a.title}`;
  };

  // Stacked layout: jump to the answer. Side by side: it is already in view.
  buttons.forEach((b) => b.addEventListener('click', () => pick(b.dataset.q, matchMedia('(max-width: 1080px)').matches)));
  document.querySelectorAll('[data-pick]').forEach((l) => l.addEventListener('click', (e) => { e.preventDefault(); pick(l.dataset.pick, true); }));
  prop.addEventListener('change', write);
  area.addEventListener('change', write);

  copy.addEventListener('click', async () => {
    const msg = $('#message');
    let ok = false;
    try { await navigator.clipboard.writeText(msg.textContent); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents(msg);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch { /* text stays selected */ }
    }
    copy.textContent = ok ? 'Copied' : 'Selected, now copy';
    $('#status').textContent = ok ? 'Message copied' : 'Message selected. Use your copy command.';
  });
  write();

  // Gentle rise on scroll, position only
  if (!still.matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.entry, blockquote, .roc, .steps li, .map').forEach((el) => { el.classList.add('rise'); io.observe(el); });
  }
})();
