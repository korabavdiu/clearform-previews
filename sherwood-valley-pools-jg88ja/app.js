// Job check: runs in the page only. Nothing is sent or stored.
(() => {
  const JOBS = {
    openings: {
      name: 'opening or closing', need: 'a pool opening or closing',
      signs: ['The cover is on and I want to swim', 'The season is over and the pool is still open', 'I want the opening and the closing booked'],
      other: ['It is open, it just needs regular cleaning', 'weekly', 'That sounds like weekly maintenance.', 'Open weekly maintenance'],
    },
    weekly: {
      name: 'weekly maintenance', need: 'weekly cleaning and maintenance',
      signs: ['I do not want to test and balance the water', 'It needs vacuuming and skimming', 'I want the equipment checked'],
      other: ['Something has stopped working', 'repairs', 'That sounds like a repair.', 'Open repairs'],
    },
    repairs: {
      name: 'repairs', need: 'a pool repair',
      signs: ['Something on the equipment has stopped', 'It runs, but not like it used to', 'I am not sure what is wrong'],
      other: ['The liner is torn, faded or loose', 'liners', 'That sounds like a liner job.', 'Open liner replacement'],
    },
    liners: {
      name: 'liner replacement', need: 'an inground liner replacement',
      signs: ['The liner is torn or leaking', 'It is faded or brittle', 'It is wrinkled or coming off the wall'],
      other: ['My pool is above ground', null, 'The liner service listed is for inground pools. Call 724-746-2337 and ask first.', ''],
    },
  };
  const $ = (s, r = document) => r.querySelector(s);
  const mosaic = $('.mosaic'), check = $('#check'), signs = $('#signs'), out = $('[data-demo-output]');
  const verdict = $('#verdict'), swap = $('#swap'), mail = $('#mail'), said = $('#said');
  const cards = [...document.querySelectorAll('.job')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null;

  cards.forEach(c => { c.style.viewTransitionName = c.id; });

  function write() {
    const j = JOBS[current];
    const boxes = [...signs.querySelectorAll('input')];
    const seen = boxes.filter(b => b.checked && !b.dataset.other).map(b => b.value);
    const other = boxes.some(b => b.checked && b.dataset.other);
    const town = $('input[name=town]:checked')?.value;
    verdict.textContent = other ? j.other[2]
      : seen.length ? `Yes, this is the right card for ${j.name}.`
      : 'Not sure? Leave the boxes empty and send it anyway.';
    swap.hidden = !(other && j.other[1]);
    swap.textContent = j.other[3];
    const lines = ['Hello Sherwood Valley Pools,', '', `I would like an estimate for ${j.need}.`];
    const said2 = other && !j.other[1] ? [...seen, j.other[0]] : seen;
    if (said2.length) lines.push('', 'What I can tell you:', ...said2.map(s => '• ' + s));
    lines.push('', town ? `The pool is in ${town}.` : 'The pool is in:', 'My name and number:');
    out.textContent = lines.join('\n');
    mail.href = 'mailto:pools.sherwood@gmail.com?subject=' + encodeURIComponent('Estimate for ' + j.need) + '&body=' + encodeURIComponent(out.textContent);
    said.textContent = 'Nothing is sent from this page.';
  }

  function apply(job) {
    current = job;
    mosaic.classList.toggle('on', !!job);
    let n = 0;
    cards.forEach(c => {
      const open = c.dataset.job === job, b = $('button', c);
      c.classList.remove('s1', 's2', 's3');
      if (job && !open) c.classList.add('s' + ++n);
      c.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open);
      b.textContent = open ? 'Close' : 'Is this my job?';
      if (open) c.append(check);
    });
    check.hidden = !job;
    if (!job) return;
    signs.replaceChildren(...[...JOBS[job].signs, JOBS[job].other[0]].map((s, i) => {
      const l = document.createElement('label'), box = document.createElement('input'), t = document.createElement('span');
      box.type = 'checkbox'; box.value = s; if (i === 3) box.dataset.other = '1';
      t.textContent = s; l.append(box, t); return l;
    }));
    write();
  }

  function show(job, focus) {
    const done = () => {
      const c = job && $('#card-' + job);
      if (!c) return;
      const top = c.getBoundingClientRect().top;
      if (top < 0 || top > innerHeight * .55) c.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
      if (focus) $('button', c).focus({ preventScroll: true });
    };
    if (document.startViewTransition && !calm.matches) document.startViewTransition(() => apply(job)).updateCallbackDone.then(done);
    else { apply(job); done(); }
  }

  cards.forEach(c => $('button', c).addEventListener('click', () => show(current === c.dataset.job ? null : c.dataset.job, true)));
  document.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); show(a.dataset.open, true); }));
  swap.addEventListener('click', () => show(JOBS[current].other[1], true));
  check.addEventListener('change', write);

  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(out.textContent); said.textContent = 'Copied. Paste it into an email.'; }
    catch {
      const r = document.createRange(); r.selectNodeContents(out);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      said.textContent = 'Selected. Use copy on your device.';
    }
  });

  if ('IntersectionObserver' in window && !calm.matches) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.strip, .plan, .rope, .marker, .map, .end').forEach(e => { e.classList.add('rise'); io.observe(e); });
  }
})();
