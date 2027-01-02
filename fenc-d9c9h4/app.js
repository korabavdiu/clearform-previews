(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  document.documentElement.classList.add('js');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var HOME = ['a reason I will explain', 'keeping my pet in the yard', 'keeping my kids in the yard', 'keeping other pets or kids out', 'privacy for backyard barbeques', 'a swimming pool or hot tub', 'keeping critters out of the garden', 'defining my property', 'screening', 'a sport or tennis court'];
  var WORK = ['a job I will explain', 'an athletic facility', 'an industrial site', 'a construction site', 'agricultural land', 'a highway', 'a trail', 'the top of a retaining wall', 'a development', 'a dumpster enclosure'];
  var STYLES = ['style not decided', 'privacy style', 'picket style', 'spindle style'];

  var T = {
    wood: { name: 'Wood fence', what: 'a wood fence', cap: 'Drawn: Western Red Cedar, privacy style. Nobody reads the letters behind it.', styles: STYLES, uses: HOME,
      list: ['The style: privacy, picket or spindle.', 'The material: quality Western Red Cedar.', 'Whether you want fence staining as well.'],
      ready: 'roughly where the line runs, and which side needs the privacy.' },
    ornamental: { name: 'Ornamental fence', what: 'an ornamental fence', cap: 'Drawn: ornamental fence. It marks the line and keeps the view.', styles: ['by Ameristar', 'by Ameristar, with a gate if possible'], uses: HOME,
      list: ['The Ameristar fence that suits your property.', 'Where the line runs and where you walk through it.', 'What your city code says, if it goes around a pool.'],
      ready: 'a photo of the front of the property, if you have one.' },
    vinyl: { name: 'Vinyl fence', what: 'a vinyl (PVC) fence', cap: 'Drawn: vinyl, privacy style. The letters stay behind it.', styles: STYLES, uses: HOME,
      list: ['The style: privacy, picket or spindle.', 'The material: vinyl (PVC) by Catalyst.', 'What you want screened, and from which side.'],
      ready: 'roughly where the line runs, and what you want out of sight.' },
    chain: { name: 'Chain link fence', what: 'a chain link fence', cap: 'Drawn: galvanized chain link. You can read straight through it.', styles: ['finish not decided', 'galvanized', 'color vinyl coated'], uses: HOME,
      list: ['The finish: galvanized or color vinyl coated fabric.', 'The powder coated framework that goes with color.', 'What it has to hold: a pet, kids, a sport court.'],
      ready: 'who or what the fence has to keep in.' },
    stain: { name: 'Fence staining', what: 'fence staining', cap: 'Drawn: cedar, half stained.', styles: ['on a fence I already have', 'on a new cedar fence'], uses: ['a home', 'a business', 'a development'],
      list: ['Which fence, and which sides of it.', 'The color you have in mind.', 'New Western Red Cedar, or a fence that is already up.'],
      ready: 'a photo of the fence in daylight.' },
    commercial: { name: 'Commercial fence', what: 'a commercial fence', cap: 'Drawn: temporary construction fence. It stands until the building does.', styles: ['permanent', 'temporary', 'with a security gate'], uses: WORK,
      list: ['The job: security, privacy, athletic or temporary.', 'Gates, and what has to pass through them.', 'What the fence stands on: soil, a trail edge, a retaining wall.'],
      ready: 'the site address and a plan, if you have one.' }
  };
  var OFFICE = { n: '763-582-0447', s: '952-469-3580' };

  // name, x, y, label side, office
  var CITIES = [['Apple Valley', 434, 639, 'l'], ['Bloomington', 336, 456, 'l'], ['Burnsville', 362, 580, 'l'], ['Crystal', 268, 124, 'r'], ['Eagan', 496, 517, 'r'], ['Eden Prairie', 132, 408, 'r'], ['Edina', 276, 372, 'r'], ['Farmington', 523, 790, 'r'], ['Golden Valley', 268, 172, 'l', 1], ['Lakeville', 404, 762, 'l', 1], ['Maple Grove', 144, 68, 'r'], ['Minneapolis', 372, 228, 'l'], ['Minnetonka', 132, 321, 'r'], ['New Hope', 228, 120, 'l'], ['Prior Lake', 188, 671, 'l'], ['Rosemount', 545, 627, 'r'], ['Wayzata', 88, 262, 'r']];

  function fill(sel, items, keep) {
    var old = sel.value; sel.textContent = '';
    items.forEach(function (t) { var o = document.createElement('option'); o.textContent = t; sel.appendChild(o); });
    if (keep && items.indexOf(old) > -1) sel.value = old;
  }

  var current = 'wood';
  function choose(k) {
    var t = T[k]; current = k;
    all('.chips button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === k)); });
    all('.fence').forEach(function (f) { f.classList.toggle('on', f.dataset.f === k); });
    $('cap').textContent = t.cap; $('v-name').textContent = t.name; $('v-ready').textContent = t.ready; $('n-what').textContent = t.what;
    $('v-list').textContent = '';
    t.list.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; $('v-list').appendChild(li); });
    fill($('s-style'), t.styles, true); fill($('s-for'), t.uses, true); hint();
  }
  function office() { return document.querySelector('input[name=office]:checked').value; }
  function hint(lead) {
    $('lead').textContent = lead || ''; $('ph').textContent = OFFICE[office()];
  }
  function text() {
    return "Hello, I'd like a quote for " + T[current].what + ', ' + $('s-style').value + '. It is for ' + $('s-for').value + '. The property is in ' + $('s-city').value + '.\nMy name: \nMy phone: ';
  }

  // cities: buttons, map and select stay in step
  fill($('s-city'), ['a city I will name'].concat(CITIES.map(function (c) { return c[0]; }), ['another Twin Cities town']));
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  CITIES.forEach(function (c) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.dataset.city = c[0]; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { setCity(c[0]); }); $('cities').appendChild(b);
    var g = el('g', { 'data-city': c[0], 'class': c[4] ? 'off' : '' }, $('dots')), x = c[1], y = c[2];
    el('circle', { cx: x, cy: y, r: 19, 'class': 'ring' }, g);
    if (c[4]) el('path', { d: 'M' + (x - 11) + ' ' + (y + 13) + 'V' + (y - 5) + 'L' + x + ' ' + (y - 18) + 'L' + (x + 11) + ' ' + (y - 5) + 'V' + (y + 13) + 'Z', 'class': 'h' }, g);
    else el('circle', { cx: x, cy: y, r: 7, 'class': 'd' }, g);
    var off = c[4] ? 20 : 15;
    el('text', { x: c[3] === 'r' ? x + off : x - off, y: y + 9, 'text-anchor': c[3] === 'r' ? 'start' : 'end' }, g).textContent = c[0];
  });
  function setCity(n) {
    $('s-city').value = n; var known = false;
    all('[data-city]').forEach(function (e) { var on = e.dataset.city === n; known = known || on; if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', String(on)); else e.classList.toggle('sel', on); });
    $('picked').textContent = known ? n + ' is in your request.' : 'No city from the list chosen.';
  }

  all('.chips button').forEach(function (b) { b.addEventListener('click', function () { choose(b.dataset.k); }); });
  all('[data-pick]').forEach(function (b) { b.addEventListener('click', function () {
    choose(b.dataset.pick);
    document.querySelector('.request').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    $('s-style').focus({ preventScroll: true });
  }); });
  $('s-city').addEventListener('change', function () { setCity(this.value); });
  all('input[name=office]').forEach(function (r) { r.addEventListener('change', function () { hint(); }); });

  $('copy').addEventListener('click', function () {
    var ok = function () { hint('Copied. '); };
    var old = function () {
      var a = document.createElement('textarea'); a.value = text(); a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(a); a.select();
      var done = false; try { done = document.execCommand('copy'); } catch (e) { /* handled below */ }
      a.remove(); $('copy').focus({ preventScroll: true });
      if (done) ok(); else hint('Your browser blocked copying, so select the text above. ');
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text()).then(ok, old); else old();
  });

  choose('wood');

  if (!still) {
    // the services strip moves with the page, never on its own
    var s = $('strip'), wait = false;
    var move = function () { wait = false; var r = s.parentNode.getBoundingClientRect(); s.style.transform = 'translateX(' + Math.min(0, (r.top - innerHeight) * 0.6).toFixed(1) + 'px)'; };
    addEventListener('scroll', function () { if (!wait) { wait = true; requestAnimationFrame(move); } }, { passive: true }); move();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } }); });
      all('.pk, .steps li, .codes .map').forEach(function (e) { e.classList.add('rise'); io.observe(e); });
    }
  }
})();
