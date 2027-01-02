// Roof check: runs in the page only. No network, no storage.
(() => {
  // `go` marks a sign that usually belongs to a different service card.
  const S = {
    leak: { n: 'Leaks and roof repair', signs: [['A stain on a ceiling or wall'], ['Shingles missing or on the ground'], ['The damp patch is near the chimney', 'cap'], ['The drip is around a skylight', 'skylight']] },
    replace: { n: 'Roof replacement', signs: [['The roof is worn all over, not in one spot'], ['It has been repaired again and again'], ['Only one area looks damaged', 'leak'], ['A storm did it and I may claim', 'claim']] },
    inspect: { n: 'Inspection and maintenance', signs: [['I am getting ready to sell'], ['I am a developer and need a report on a roof'], ['Nobody has looked at the roof for years'], ['There is already a stain indoors', 'leak']] },
    claim: { n: 'Insurance claim help', signs: [['A storm or hail damaged the roof'], ['I have already spoken to my insurer'], ['I need the roof looked at before I claim'], ['Water is getting in as well', 'leak']] },
    gutter: { n: 'Custom made gutters', signs: [['Water spills over the front of the gutter'], ['The gutter sags or has come loose'], ['There are no gutters on part of the building'], ['The board behind the gutter is soft', 'trim']] },
    cap: { n: 'Chimney caps', signs: [['There is no cap on the chimney'], ['The cap is rusted, bent or loose'], ['A standard cap does not fit'], ['There is a stain on the ceiling nearby', 'leak']] },
    skylight: { n: 'Skylights', signs: [['Water shows around the frame'], ['I want the skylight taken out'], ['I want a new skylight put in'], ['The whole roof is worn too', 'replace']] },
    trim: { n: 'Trim, soffit and fascia', signs: [['Paint is peeling or the board is soft'], ['A piece has come off or hangs down'], ['Birds or animals get in under the eave'], ['The gutter is pulling away too', 'gutter']] }
  };
  const $ = (s) => document.querySelector(s);
  const grid = $('#cards'), panel = $('#panel'), signs = $('#signs'), verdict = $('#verdict'), out = $('#request'), town = $('#town'), mail = $('#mail'), copied = $('#copied');
  const cards = [...grid.querySelectorAll('.card')];
  let cur = 'leak';
  document.documentElement.classList.add('js');

  // The panel sits directly under the row that holds the open card.
  function place() {
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const i = cards.findIndex((c) => c.dataset.id === cur);
    const last = cards[Math.min(Math.ceil((i + 1) / cols) * cols, cards.length) - 1];
    if (last.nextElementSibling !== panel) last.after(panel);
  }

  function open(id, focus) {
    cur = id;
    cards.forEach((c) => {
      const on = c.dataset.id === id;
      c.classList.toggle('on', on);
      c.querySelector('button').setAttribute('aria-expanded', on);
    });
    $('#panel-h').textContent = S[id].n;
    signs.replaceChildren(...S[id].signs.map(([text]) => {
      const l = document.createElement('label'), b = document.createElement('input');
      l.className = 'sign'; b.type = 'checkbox'; b.value = text;
      l.append(b, text);
      return l;
    }));
    place();
    write();
    if (focus) {
      $('#panel-h').focus({ preventScroll: true });
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const r = panel.getBoundingClientRect();
      if (r.top < 0 || r.top > innerHeight * 0.45) scrollTo({ top: scrollY + r.top - 90, behavior: calm ? 'auto' : 'smooth' });
    }
  }

  function write() {
    const s = S[cur], ticked = [...signs.querySelectorAll(':checked')].map((b) => b.value);
    const hit = s.signs.find(([t, go]) => go && ticked.includes(t));
    verdict.replaceChildren();
    if (!ticked.length) verdict.textContent = 'Tick anything that fits. Not sure? Leave it blank and we will look.';
    else if (hit && ticked.length === 1) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = 'Open ' + S[hit[1]].n; b.onclick = () => open(hit[1], true);
      verdict.append('That may belong to another card. ', b);
    } else verdict.textContent = 'Yes, this is the right card. Your request is ready.';
    const prop = $('input[name=prop]:checked').value.toLowerCase();
    const text = ['Hello Five Sons Roofing,', '', 'I would like a visit about: ' + s.n + '.', 'Property: ' + prop + (town.value ? ' in ' + town.value : '') + '.', '',
      ...(ticked.length ? ['What I see:', ...ticked.map((t) => '• ' + t)] : ['I am not sure what is wrong. Please take a look.']), '', 'Name:', 'Phone:', 'Address:'].join('\n');
    out.textContent = text;
    copied.textContent = 'Nothing is sent from this page.';
    mail.href = 'mailto:chris@fivesonsroofing.net?subject=' + encodeURIComponent('Roof visit: ' + s.n) + '&body=' + encodeURIComponent(text);
  }

  cards.forEach((c) => c.querySelector('button').addEventListener('click', () => {
    // Tapping the open card again keeps the ticks and moves to the check.
    if (c.dataset.id === cur) $('#panel-h').focus(); else open(c.dataset.id, true);
  }));
  panel.addEventListener('change', write);
  document.querySelectorAll('[data-open]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); open(a.dataset.open, true); }));
  $('#copy').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(out.textContent); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents(out);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { ok = document.execCommand('copy'); } catch { /* text stays selected */ }
    }
    copied.textContent = ok ? 'Copied. Paste it into a text or email.' : 'The text is selected. Copy it from the menu.';
  });
  addEventListener('resize', place);
  open('leak');

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('figure,.edge,.years-art,.steps li,.area svg').forEach((el) => { el.classList.add('rise'); io.observe(el); });
  }
})();
