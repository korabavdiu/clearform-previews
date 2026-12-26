(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // letter: [building, name, what it does, signs a customer may notice]
  var PARTS = {
    A: ['home', 'Outdoor unit', 'Releases the heat from your house into the outside air.', ['Not running', 'Loud noise', 'Ice on the pipe']],
    B: ['home', 'Air handler', 'Cools the air and pushes it into the ducts. Yours may be in a closet or garage instead.', ['Water around it', 'Weak airflow', 'Will not start']],
    C: ['home', 'Ducts', 'Carry cooled or heated air to each room.', ['One room stays hot', 'Weak airflow', 'Noisy vents']],
    D: ['home', 'Thermostat', 'Tells the system when to cool and when to heat.', ['Blank screen', 'Wrong temperature', 'Will not switch to heat']],
    E: ['school', 'Rooftop unit', 'One box on the roof that cools the air and sends it down.', ['Not cooling', 'Loud noise', 'Never shuts off']],
    F: ['school', 'Duct run', 'Shares air from the roof between the rooms below.', ['Rooms are uneven', 'Weak airflow', 'Noisy vents']],
    G: ['school', 'Thermostat', 'Sets the temperature for a room or a group of rooms.', ['Blank screen', 'Wrong temperature', 'Wrong schedule']],
    H: ['county', 'Rooftop units', 'Several units on one roof, each serving part of the building.', ['One unit is down', 'Several are down', 'Loud noise']],
    J: ['county', 'Outside air', 'Brings fresh air into a building full of people.', ['Stuffy rooms', 'Humid rooms', 'Outside smells']],
    K: ['county', 'Supply riser', 'The main duct that feeds every floor.', ['One floor is warm', 'Weak airflow', 'Loud noise']],
    L: ['county', 'Split unit', 'Cools one room on its own, such as a records or equipment room.', ['Dripping water', 'Not cooling', 'Will not start']]
  };
  var BUILDINGS = {
    home: { label: 'A single home', first: 'B', box: [50, 428, 500, 326], kinds: ['a single home'] },
    school: { label: 'A school', first: 'E', box: [544, 418, 442, 336], kinds: ['a school', 'an office', 'a retail space'] },
    county: { label: 'A county facility', first: 'H', box: [1016, 112, 404, 452], kinds: ['a county facility', 'another government building'] }
  };
  var state = { part: 'D', sign: '', job: 'Repair', kind: 'a single home' };
  var svg = $('#cutaway'), wide = window.matchMedia('(min-width:1100px)');

  function chips(host, name, type, items, checked) {
    host.textContent = '';
    items.forEach(function (t) {
      var l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
      i.type = type; i.name = name; i.value = t; i.checked = t === checked;
      s.textContent = t.charAt(0).toUpperCase() + t.slice(1);
      l.appendChild(i); l.appendChild(s); host.appendChild(l);
    });
  }

  function request() {
    var p = PARTS[state.part], name = p[1].toLowerCase();
    var open = {
      'Repair': 'I need a repair at ',
      'Maintenance': 'I would like maintenance at ',
      'Replacement': 'I am asking about a replacement at ',
      'New system': 'I would like a free estimate on a new installation at '
    }[state.job];
    var lines = ["Hello Serge's, " + open + state.kind + '.', 'Part: ' + name + ' (' + state.part + ').'];
    if (state.sign) lines.push('What I notice: ' + state.sign.toLowerCase() + '.');
    lines.push('My name, address and best number:');
    return lines;
  }
  function write() {
    var out = $('[data-demo-output]');
    out.textContent = '';
    request().forEach(function (t) { var e = document.createElement('p'); e.textContent = t; out.appendChild(e); });
    $('#status').textContent = '';
  }

  function frame() {
    var b = BUILDINGS[PARTS[state.part][0]];
    svg.classList.toggle('crop', !wide.matches);
    svg.setAttribute('viewBox', wide.matches ? '0 0 1440 770' : b.box.join(' '));
  }

  function select(letter) {
    var p = PARTS[letter], b = BUILDINGS[p[0]];
    state.part = letter; state.sign = '';
    if (b.kinds.indexOf(state.kind) < 0) state.kind = b.kinds[0];
    $('#pletter').textContent = letter;
    $('#pbuilding').textContent = b.label;
    $('#pname').textContent = p[1];
    $('#pdoes').textContent = p[2];
    all('.tabs button').forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.b === p[0])); });
    all('.bld').forEach(function (g) { g.classList.toggle('on', g.dataset.bld === p[0]); });
    all('.hot').forEach(function (h) { h.setAttribute('aria-pressed', String(h.dataset.part === letter)); });
    $('#kindset').hidden = b.kinds.length < 2;
    chips($('#kinds'), 'kind', 'radio', b.kinds, state.kind);
    chips($('#signs'), 'sign', 'checkbox', p[3], '');
    frame(); write();
  }

  all('.tabs button').forEach(function (t) {
    t.addEventListener('click', function () { select(BUILDINGS[t.dataset.b].first); });
  });
  all('.hot').forEach(function (h) {
    function go() {
      select(h.dataset.part);
      // bring the part name into view without losing the drawing
      var target = wide.matches ? $('.note') : $('.part');
      target.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    }
    h.addEventListener('click', go);
    h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  $('.ask').addEventListener('change', function (e) {
    var i = e.target;
    if (i.name === 'job') state.job = i.value;
    if (i.name === 'kind') state.kind = i.value;
    if (i.name === 'sign') {
      state.sign = all('#signs input:checked').map(function (x) { return x.value; }).join(', ');
    }
    write();
  });

  $('#copy').addEventListener('click', function () {
    var text = request().join('\n');
    function done(ok) {
      if (!ok) window.getSelection().selectAllChildren($('.note'));
$('#status').textContent = ok ? 'Copied. Paste it into an email, or read it out when you call.' : 'The text above is selected. Copy it from there.'; }
    function old() {
      var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      t.remove(); $('#copy').focus(); done(ok);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, old);
    else old();
  });

  wide.addEventListener('change', frame);
  select('D');

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    all('.span, .steps li, .pair figure, .held li').forEach(function (e) { e.classList.add('rise'); io.observe(e); });
  }
})();
