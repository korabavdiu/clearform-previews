// Coverage check. Runs entirely in the page: no network, no storage.
(() => {
  const $ = (s) => document.querySelector(s);
  const TOWNS = ['Apollo Beach', 'Brandon', 'Palmetto', 'Ruskin', 'Sun City', 'Tampa'];
  const COUNTIES = ['Hillsborough', 'Polk', 'Pinellas', 'Manatee'];
  // Postal ZIPs for the named towns. Anything not listed goes to "call to ask", never to a guess.
  const ZIPS = { 33572: 'Apollo Beach', 33510: 'Brandon', 33511: 'Brandon', 34221: 'Palmetto', 33570: 'Ruskin', 33573: 'Sun City', 33586: 'Sun City' };
  [33602, 33603, 33604, 33605, 33606, 33607, 33609, 33610, 33611, 33612, 33613, 33614, 33615, 33616, 33618, 33619, 33624, 33625, 33626, 33629, 33634, 33635, 33647]
    .forEach((z) => { ZIPS[z] = 'Tampa'; });

  const status = $('#status'), msg = $('#msg'), heading = $('#note-h'), input = $('#town'), copied = $('#copied');
  const pins = [...document.querySelectorAll('.pin')], runs = [...document.querySelectorAll('[data-run]')];
  let place = '', covered = false;

  const key = (s) => s.toLowerCase().replace(/[.,]/g, ' ').replace(/\b(fl|florida|county)\b/g, ' ').replace(/\s+/g, ' ').trim();

  function show(state, title, text, link) {
    status.dataset.state = state;
    const b = document.createElement('strong'); b.textContent = title;
    const s = document.createElement('span'); s.textContent = text + ' ';
    const a = document.createElement('a');
    a.href = link ? '#note' : 'tel:+18133883163';
    a.textContent = link || 'Call (813) 388-3163';
    s.append(a);
    status.replaceChildren(b, s);
  }

  function write() {
    const job = document.querySelector('input[name=job]:checked');
    const where = place || '(your town)';
    msg.textContent = `Hello, I’m in ${where} and I’d like to request a service call` + (job ? ` for ${job.value}.` : '.') +
      (place && !covered ? '\nDo you come out to my address?' : '') +
      '\nPlease call me to set an appointment.\nMy number is:';
    heading.textContent = place && covered ? `What needs wiring in ${place}?` : 'What needs wiring?';
  }

  function mark(town) {
    pins.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.town === town)));
    runs.forEach((r) => r.classList.toggle('on', r.dataset.run === town));
  }

  function choose(town) {
    place = town; covered = true; mark(town);
    show('yes', `${town} is covered.`, 'Next, say what needs wiring and we’ll write your message.', 'Pick the job');
    write();
  }

  function check(raw) {
    const text = raw.trim().slice(0, 40), k = key(text);
    if (!k) { place = ''; covered = false; mark(''); show('idle', 'Type a town or ZIP first.', 'Or tap your town on the map. Rather talk?'); write(); return; }
    const zip = k.match(/^(\d{5})(-\d{4})?$/);
    const town = zip ? ZIPS[zip[1]] : (k === 'sun city center' ? 'Sun City' : TOWNS.find((t) => key(t) === k));
    if (town) return choose(town);
    covered = false; mark('');
    const county = COUNTIES.find((c) => key(c) === k);
    place = county ? `${county} County` : text;
    if (county) show('ask', `We serve ${county} County.`, 'Give us your address and we’ll confirm the visit.');
    else show('ask', `Call to ask about ${text}.`, 'It isn’t one of our six named towns, but we serve Hillsborough, Polk, Pinellas and Manatee counties.');
    write();
  }

  pins.forEach((p) => p.addEventListener('click', () => { input.value = p.dataset.town; choose(p.dataset.town); }));
  $('#town-form').addEventListener('submit', (e) => { e.preventDefault(); check(input.value); });
  document.querySelectorAll('input[name=job]').forEach((r) => r.addEventListener('change', write));

  $('#copy').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(msg.textContent); ok = true; } catch { /* fall through to selection */ }
    if (!ok) {
      const range = document.createRange(); range.selectNodeContents(msg);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
    }
    copied.textContent = ok ? 'Copied. Paste it into an email to southshoreelectrical@gmail.com. Nothing is sent from this page.'
      : 'The message is selected. Copy it, then paste it into an email to southshoreelectrical@gmail.com.';
  });

  // Small upward settle as headings arrive. Text is never hidden, so nothing depends on this running.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.sv-head h2, .proof-copy, .steps li, .area li').forEach((el) => { el.classList.add('rise'); io.observe(el); });
  }
})();
