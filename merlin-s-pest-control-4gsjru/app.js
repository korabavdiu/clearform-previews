// Seasonal check-up planner. Runs only in the browser: nothing is stored or sent.
(function () {
  'use strict';
  var PARTS = {
    frame: ['Framing and sill', ['termites', 'wood destroying insects']],
    kitchen: ['Kitchen and bath', ['cockroaches', 'ants']],
    bedroom: ['Bedrooms and carpet', ['bedbugs', 'fleas']],
    attic: ['Attic and walls', ['mice']],
    basement: ['Basement', ['spiders', 'crickets']],
    eaves: ['Porch and eaves', ['stinging insects']]
  };
  var SEASONS = {
    spring: [['frame'], 'Termites often swarm in spring, so the framing goes first.'],
    summer: [['eaves'], 'Stinging insects are busiest in the warm months, so the porch and eaves go first.'],
    fall: [['attic'], 'Mice look for a way indoors as nights cool, so the attic and walls go first.'],
    winter: [['attic', 'kitchen'], 'Mice and cockroaches stay where it is warm, so the attic, walls and kitchen go first.']
  };
  var $ = function (id) { return document.getElementById(id); };
  var form = $('planner');

  function join(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function add(parent, tag, text) { var e = document.createElement(tag); e.textContent = text; parent.appendChild(e); return e; }

  function update() {
    var season = form.querySelector('[name=season]:checked').value;
    var first = SEASONS[season][0];
    var picked = [].map.call(form.querySelectorAll('[name=part]:checked'), function (i) { return i.value; });
    picked.sort(function (a, b) { return (first.indexOf(b) > -1) - (first.indexOf(a) > -1); });
    var size = Number($('size').value).toLocaleString('en-US') + ' sq ft';
    $('size-out').textContent = size;
    $('size').setAttribute('aria-valuetext', size);

    [].forEach.call(document.querySelectorAll('#house .part'), function (g) {
      var k = g.getAttribute('data-part');
      g.classList.toggle('on', picked.indexOf(k) > -1);
      g.classList.toggle('first', first.indexOf(k) > -1);
    });

    $('out-title').textContent = 'Your ' + season + ' checklist';
    $('out-note').textContent = SEASONS[season][1];
    var list = $('out-list'); list.textContent = '';
    var pests = [];
    picked.forEach(function (k) {
      var li = add(list, 'li', '');
      add(li, 'b', PARTS[k][0]);
      li.appendChild(document.createTextNode(' ' + cap(PARTS[k][1].join(', ')) + ' '));
      if (first.indexOf(k) > -1) add(li, 'em', 'Look first');
      pests = pests.concat(PARTS[k][1]);
    });
    var missing = first.filter(function (k) { return picked.indexOf(k) < 0; });
    if (missing.length) add(list, 'li', 'Worth adding in ' + season + ': ' + join(missing.map(function (k) { return PARTS[k][0].toLowerCase(); })) + '.');

    $('out-msg').textContent = 'Hello, I would like to book a ' + season + ' check-up for a ' + $('kind').value + ' of about ' + size + ' in ' + $('county').value + ' County. ' +
      (pests.length ? 'Please inspect for ' + join(pests) + '. ' : 'Please tell me what you would inspect. ') +
      'What is your listed price for that size, and which day could you come?';
    $('copy').textContent = 'Copy request';
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  $('copy').addEventListener('click', function () {
    var text = $('out-msg').textContent;
    function done() { $('copy').textContent = 'Copied'; $('copy-status').textContent = 'Copied. Paste it into a text to 513-432-8622. Nothing has been sent from this page.'; }
    function byHand() {
      var r = document.createRange(); r.selectNodeContents($('out-msg'));
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* selection stays for a manual copy */ }
      if (ok) done(); else $('copy-status').textContent = 'The request is selected. Use your device’s copy command.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, byHand); else byHand();
  });
  update();

  // Small upward settle as cards arrive. Content is never hidden.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('rise'); e.target.classList.remove('will-rise'); io.unobserve(e.target); } });
    });
    [].forEach.call(document.querySelectorAll('.card:not(.planner)'), function (c) { c.classList.add('will-rise'); io.observe(c); });
  }
})();
