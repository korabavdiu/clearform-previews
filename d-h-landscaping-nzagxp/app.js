(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const EMAIL = 'info@dhlandscapingnc.com';
  const form = $('#plan-form');
  const boxes = $$('[name=job]');
  document.documentElement.classList.add('js');

  // Starting ticks per season are only a suggestion; they stop once the visitor picks a job.
  const start = { spring: ['mulch', 'clean'], summer: ['mow', 'mulch'], fall: ['clean', 'seed'], winter: ['clean', 'mulch'] };
  const jobs = {
    sod: { name: 'sod installation', check: () => 'The soil: what needs preparing before new sod goes down' },
    mow: { name: 'lawn care', check: s => `The lawn: what to mow, edge and trim, ${s.freq}` },
    mulch: { name: 'mulch installation', check: () => 'The beds: where mulch should hold moisture and stop weeds' },
    clean: { name: 'yard clean-up', check: s => `The clean-up: what has to go this ${s.season}` },
    seed: { name: 'seeding and planting', check: () => 'The gaps: where to seed or plant' },
    fert: { name: 'fertilization', check: () => 'The grass: which areas you want fertilized' }
  };
  let touched = false;

  function render() {
    const s = { season: form.season.value, freq: form.freq.value, town: form.town.value };
    const list = boxes.filter(b => b.checked).map(b => b.value);
    $('#freq').hidden = !list.includes('mow');
    $('.jobs .hint').hidden = touched;
    $('#hanger').className = `hanger ${s.season}`;
    $('#out-title').textContent = `${s.season[0].toUpperCase() + s.season.slice(1)} visit, ${s.town}`;
    const lines = list.length ? list.map(j => jobs[j].check(s)) : ['Tick a job to start your checklist'];
    $('#out-list').replaceChildren(...lines.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    const names = list.map(j => jobs[j].name + (j === 'mow' ? ` (${s.freq})` : ''));
    const msg = `Hello D&H, I'd like a free estimate for my yard in ${s.town} this ${s.season}. Jobs: ${names.join(', ') || 'not sure yet'}. My address and the best days to visit:`;
    $('#out-msg').textContent = msg;
    $('#mail-btn').href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Free estimate: ${$('#out-title').textContent}`)}&body=${encodeURIComponent(msg)}`;
    $('#copy-hint').textContent = 'Nothing is sent until you send it yourself.';
    // Service cards show "Added" only for jobs the visitor chose, never for the suggested start.
    $$('[data-add]').forEach(b => {
      const on = touched && list.includes(b.dataset.add);
      b.setAttribute('aria-pressed', String(on));
      b.firstChild.nodeValue = on ? 'Added' : 'Add';
    });
    const dock = $('#dock-main');
    dock.textContent = touched && list.length ? `My request (${list.length})` : 'Plan a visit';
    dock.setAttribute('href', touched && list.length ? '#hanger' : '#planner');
  }

  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('change', e => {
    if (e.target.name === 'job') touched = true;
    if (e.target.name === 'season' && !touched) boxes.forEach(b => { b.checked = start[form.season.value].includes(b.value); });
    render();
  });
  $$('[data-add]').forEach(btn => btn.addEventListener('click', () => {
    if (!touched) { boxes.forEach(b => { b.checked = false; }); touched = true; }
    const box = boxes.find(b => b.value === btn.dataset.add);
    box.checked = !box.checked;
    render();
  }));

  $('#copy-btn').addEventListener('click', async () => {
    const el = $('#out-msg');
    let ok = false;
    try { await navigator.clipboard.writeText(el.textContent); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents(el);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
    }
    $('#copy-hint').textContent = ok ? `Copied. Paste it into an email to ${EMAIL}.` : 'The text is selected. Copy it from here.';
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    $$('.mosaic .card, .towns svg, .proof .card, .faq dl div').forEach(el => { el.classList.add('rise'); io.observe(el); });
  }
  render();})();
