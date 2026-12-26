// Coverage check. Runs in the page only: nothing is stored or sent.
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  document.documentElement.classList.add('js');

  const PHONE = '(813) 205-7789';
  // The three cities come from the company's own site. ZIPs only map to a city by postal name;
  // shared or beach-town ZIPs are left out so they end in "call to ask".
  const ZIPS = {
    'Tampa': '33602 33603 33604 33605 33606 33607 33609 33610 33611 33612 33613 33614 33615 33616 33617 33618 33619 33624 33625 33626 33629 33634 33635 33637 33647',
    'St. Pete': '33701 33702 33703 33704 33705 33710 33711 33712 33713 33714 33716',
    'Clearwater': '33755 33756 33759 33760 33761 33762 33763 33764 33765',
  };
  const NAMES = {
    'tampa': 'Tampa', 'south tampa': 'Tampa', 'new tampa': 'Tampa', 'downtown tampa': 'Tampa',
    'clearwater': 'Clearwater',
    'st pete': 'St. Pete', 'saint pete': 'St. Pete', 'st petersburg': 'St. Pete', 'saint petersburg': 'St. Pete',
  };
  let place = null; // { label, city|null }

  // ---- thermometer drawn between the pins, in real pixels so the bends stay round
  const stage = $('#stage'), svg = $('#pipes');
  const centre = (sel) => { const p = $(sel); return [p.offsetLeft + 26, p.offsetTop + 26]; };
  const NS = 'http://www.w3.org/2000/svg';
  const mercury = {};
  function draw() {
    svg.setAttribute('viewBox', `0 0 ${stage.clientWidth} ${stage.clientHeight}`);
    svg.textContent = '';
    const [tx, ty] = centre('.p-tpa');
    const route = ([x, y]) => {
      const up = y < ty ? -1 : 1, r = Math.min(56, Math.abs(y - ty) - 4);
      return `M${tx} ${ty}V${y - up * r}Q${tx} ${y} ${tx - r} ${y}H${x}`;
    };
    const paths = { 'Clearwater': route(centre('.p-clw')), 'St. Pete': route(centre('.p-stp')) };
    for (const cls of ['t-out', 't-in', 't-tick', 't-hg']) {
      for (const [city, d] of Object.entries(paths)) {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d); p.setAttribute('class', cls);
        svg.append(p);
        if (cls === 't-hg') {
          const len = p.getTotalLength();
          p.style.strokeDasharray = `${len} ${len}`;
          mercury[city] = { p, len };
        }
      }
    }
    fill();
  }
  function fill() {
    for (const [city, { p, len }] of Object.entries(mercury)) {
      const full = place && place.city === city;
      p.style.strokeDashoffset = full ? 0 : len * 0.72;
    }
  }

  // ---- answer
  function resolve(raw) {
    const text = raw.trim().replace(/\s+/g, ' ');
    if (!text) return { error: 'Type a town or a five-digit ZIP first.' };
    const zip = text.match(/^(\d+)(-\d{4})?$/);
    if (zip) {
      if (zip[1].length !== 5) return { error: 'A ZIP has five digits. Check it and try again.' };
      const city = Object.keys(ZIPS).find((c) => ZIPS[c].split(' ').includes(zip[1])) || null;
      return { label: city ? `${city} (${zip[1]})` : zip[1], city, zip: true };
    }
    const key = text.toLowerCase().replace(/\./g, ' ').replace(/,?\s*(fl|florida)$/, '').replace(/[,\s]+/g, ' ').trim();
    const city = NAMES[key] || null;
    return { label: city || text, city };
  }
  function show(r) {
    const box = $('#answer');
    box.classList.toggle('on', !r.error);
    $('#town').setAttribute('aria-invalid', r.error ? 'true' : 'false');
    if (r.error) {
      place = null; $('#verdict').textContent = r.error; $('#next').textContent = '';
    } else {
      place = r;
      $('#verdict').textContent = r.city ? `Covered. We come to ${r.label}.` : `${r.label}: call to ask.`;
      $('#next').textContent = r.city
        ? `Next step: pick what you need, then call ${PHONE}. AC emergencies are 24/7.`
        : `It isn’t one of the three cities we list. We work around Tampa Bay, so call ${PHONE} and we’ll tell you.`;
    }
    $('#more').hidden = !place;
    $$('.pin').forEach((b) => b.setAttribute('aria-pressed', String(!!place && b.dataset.town === place.city)));
    fill(); write();
  }
  function write() {
    if (!place) return;
    const need = $('[name=need]:checked'), bill = 'bill' in need.dataset, power = $('[name=power]:checked');
    $('#util').hidden = !bill;
    const where = $('[name=place]:checked').value;
    $('#msg').value = [
      `Hi, I have a ${where} in ${place.zip && !place.city ? 'ZIP ' : ''}${place.label}.`,
      need.value,
      bill && power ? `My power company is ${power.value}.` : '',
      place.city ? 'When could someone come out?' : 'Do you come out this far?',
    ].filter(Boolean).join('\n');
    $('#copy').textContent = 'Copy message';
  }

  $$('.pin').forEach((b) => b.addEventListener('click', () => { $('#town').value = b.dataset.town; show(resolve(b.dataset.town)); }));
  $$('[data-go]').forEach((a) => a.addEventListener('click', () => { $('#town').value = a.dataset.go; show(resolve(a.dataset.go)); }));
  $('#find').addEventListener('submit', (e) => { e.preventDefault(); show(resolve($('#town').value)); });
  $('#more').addEventListener('change', write);
  $('#copy').addEventListener('click', async () => {
    const t = $('#msg');
    try { await navigator.clipboard.writeText(t.value); $('#copy').textContent = 'Copied'; }
    catch { t.focus(); t.select(); $('#copy').textContent = 'Selected, now copy it'; }
  });

  new ResizeObserver(draw).observe(stage);
  draw();
  document.fonts?.ready.then(draw);

  // ---- quick bar once the map is out of view; mercury rises in the steps
  const bar = $('#bar');
  bar.classList.add('off');
  new IntersectionObserver(([e]) => bar.classList.toggle('off', e.isIntersecting)).observe($('.hero'));
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.35 });
  io.observe($('.gauge'));
})();
