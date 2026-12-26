(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.querySelector('[data-demo-interaction]');
  var out = root.querySelector('[data-demo-output]');
  var title = document.getElementById('zone-title');
  var look = document.getElementById('zone-look');
  var prop = document.getElementById('prop');
  var county = document.getElementById('county');
  var copyBtn = document.getElementById('copy');
  var copyState = document.getElementById('copy-state');
  var current = null;

  var ZONES = {
    wasps: { pest: 'wasps', place: 'Eaves and rooflines',
      look: 'Papery nests under eaves, soffits, porch ceilings and deck rails. The goal is the nest itself, not the wasps you can see.',
      where: 'under the eaves / roofline' },
    bedbugs: { pest: 'bed bugs', place: 'Bedroom',
      look: 'Small dark spots on mattress seams and headboards, bites in a row, live bugs in bed frames. A technician checks the beds and furniture around them.',
      where: 'in a bedroom (beds / furniture)' },
    spiders: { pest: 'spiders', place: 'Corners and garages',
      look: 'Webs that keep coming back in quiet corners, garages, basements and around outdoor lights.',
      where: 'in corners / the garage' },
    rodents: { pest: 'rodents (rat or mouse)', place: 'Crawlspace to kitchen',
      look: 'Droppings, chewed packaging, scratching at night, gaps around pipes and the foundation. The way in is usually lower than where you saw them.',
      where: 'in the kitchen / crawlspace' },
    ticks: { pest: 'ticks', place: 'Yard edge',
      look: 'Ticks picked up after time near tall grass, leaf litter or the wood line, or brought inside by pets.',
      where: 'in the yard, near grass or the wood line' }
  };

  function message() {
    var z = ZONES[current];
    return 'Hello Charlotte Exterminating,\n\n' +
      'I would like a licensed technician to look at a ' + z.pest + ' problem at ' + prop.value + ' in ' + county.value + '.\n' +
      'Where I have seen them: ' + z.where + '.\n' +
      'Please help me find where they are coming from.\n\n' +
      'Address: \nBest number and time to reach me: ';
  }

  function render() {
    if (!current) return;
    var z = ZONES[current];
    title.textContent = z.place + ': ' + z.pest.replace(/ \(.*\)/, '');
    look.textContent = z.look;
    out.textContent = message();
    copyState.textContent = '';
  }

  function pick(key) {
    current = key;
    document.querySelectorAll('.zone').forEach(function (g) { g.classList.toggle('on', g.dataset.zone === key); });
    root.querySelectorAll('.pest').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.zone === key)); });
    render();
  }

  root.querySelectorAll('.pest').forEach(function (b) {
    b.addEventListener('click', function () { pick(b.dataset.zone); });
  });
  document.querySelectorAll('.zone').forEach(function (g) {
    g.addEventListener('click', function () { pick(g.dataset.zone); });
  });
  prop.addEventListener('change', render);
  county.addEventListener('change', render);
  root.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); });

  copyBtn.addEventListener('click', function () {
    if (!current) { copyState.textContent = 'Pick a spot first'; return; }
    var text = out.textContent;
    var done = function () { copyState.textContent = 'Copied'; };
    var fail = function () {
      var r = document.createRange(); r.selectNodeContents(out);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      copyState.textContent = 'Selected, press copy';
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fail);
      else fail();
    } catch (e) { fail(); }
  });

  // reveals
  var els = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
    // never leave content hidden (print, full-page capture, slow scroll)
    setTimeout(function () { els.forEach(function (el) { el.classList.add('in'); }); }, 1200);
  }
})();
