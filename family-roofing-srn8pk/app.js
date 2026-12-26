// Family Roofing: problem finder. Runs only in the page; nothing is sent or stored.
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const jobs = {
    repair: {
      name: 'Roofing repair', ask: 'a free quote for roofing repair',
      art: 'A red shingle roof with damaged shingles being replaced, sitting on top of the word Family',
      lead: 'We come to look at the leak, the damaged shingles or the storm damage, and you get a free quote.',
      ready: ['Where the water shows inside, if it does', 'Photos of the roof taken from the ground', 'When you first noticed it'],
      options: [['A leak', 'The problem: a leak.'], ['Damaged shingles', 'The problem: damaged shingles.'], ['Storm damage', 'The problem: storm damage.']],
      end: 'I can send photos. When could you come and look?'
    },
    gutters: {
      name: 'Gutter installation', ask: 'a free quote for gutter installation',
      art: 'The red roof with a white gutter and downspout carrying rainwater past the word Family',
      lead: 'Our gutters are custom-fit, so the visit is about your roof edge and where the water should go. You get a free quote.',
      ready: ['Which sides of the house need gutters', 'Where water collects after rain', 'Whether old gutters are still up'],
      options: [['No gutters yet', 'There are no gutters on the house yet.'], ['Replace old ones', 'The old gutters need replacing.'], ['Water by the wall', 'Water is not draining away from the wall.']],
      end: 'When could you come and measure?'
    },
    contracting: {
      name: 'General contracting', ask: 'a free quote for a home improvement project',
      art: 'The red roof opened up to its wooden frame, with a ladder leaning over the word Family',
      lead: 'We take projects of any size, from renovations to repairs. Walk us through the rooms or the outside, and you get a free quote.',
      ready: ['A short list of what should change', 'Photos or sketches, however rough', 'Anything on the roof to do at the same time'],
      options: [['A renovation', 'It is a renovation.'], ['A repair', 'It is a repair.'], ['Work plus the roof', 'It is a project that includes the roof.']],
      end: 'When could you come and walk through it with me?'
    },
    claims: {
      name: 'Insurance claims', ask: 'help with an insurance claim for my roof',
      art: 'The red roof with damage circled in chalk and a phone taking a photo of it, over the word Family',
      lead: 'We look at the damaged roof with the claim in mind. Tell us how far you have got with your insurer.',
      ready: ['The date of the storm', 'Photos from the ground and from inside', 'Your claim number, if you have one'],
      options: [['Not claimed yet', 'I have not contacted my insurer yet.'], ['Claim is open', 'I already have a claim open.'], ['Not sure I should', 'I am not sure whether to claim.']],
      end: 'I can send photos. When could you look at the damage?'
    }
  };

  const root = $('[data-demo-interaction]');
  const f = (k) => $(`[data-f="${k}"]`, root);
  const town = $('#town'), msg = $('#msg'), status = $('#status'), copy = $('#copy');
  let job = 'repair', opt = 0;

  function write() {
    const j = jobs[job];
    msg.textContent = `Hello Family Roofing,\n\nI would like ${j.ask}. ${j.options[opt][1]}\nThe house is in: ${town.value.trim() || '(add street and town)'}.\n${j.end}`;
    copy.textContent = 'Copy message';
  }

  function pick(key) {
    job = key; opt = 0;
    const j = jobs[key];
    root.dataset.service = key;
    $$('.chip', root).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.service === key)));
    $('#roof-title').textContent = j.art;
    f('name').textContent = j.name;
    f('lead').textContent = j.lead;
    f('ready').replaceChildren(...j.ready.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    f('details').replaceChildren(...j.options.map(([label], i) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', className: 'mini', textContent: label });
      b.setAttribute('aria-pressed', String(i === 0));
      return b;
    }));
    write();
    status.textContent = `${j.name} selected. Visit notes and message updated below.`;
  }

  $$('.chip', root).forEach((c) => c.addEventListener('click', () => pick(c.dataset.service)));
  $$('[data-pick]').forEach((a) => a.addEventListener('click', () => pick(a.dataset.pick)));
  f('details').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const all = $$('button', f('details'));
    opt = all.indexOf(b);
    all.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    write();
  });
  town.addEventListener('input', write);
  // a link such as index.html?job=gutters opens with that job already chosen
  const asked = new URLSearchParams(location.search).get('job');
  if (Object.hasOwn(jobs, asked || '')) pick(asked);

  copy.addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(msg.textContent); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents(msg);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch { /* text stays selected */ }
    }
    copy.textContent = ok ? 'Copied' : 'Selected, now copy it';
    status.textContent = copy.textContent;
  });

  // mobile menu
  const btn = $('.menu-btn'), nav = $('#nav');
  const menu = (open) => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.textContent = open ? 'Close' : 'Menu'; };
  btn.addEventListener('click', () => menu(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); btn.focus(); } });

  // services strip: tied to scroll position, so it stops when the reader stops
  const strip = $('#strip');
  let queued = false;
  const slide = () => { queued = false; strip.style.transform = calm.matches ? '' : `translateX(${-(scrollY * 0.35) % (strip.scrollWidth / 2)}px)`; };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(slide); } }, { passive: true });

  // small rise on entry; text is never hidden
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.jobs li, .courses li, .proof dl div, .map, .claims-b').forEach((el) => { el.classList.add('rise'); io.observe(el); });
})();
