(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  document.documentElement.classList.add('js');

  var ZONES = {
    build: { name: 'Shotcrete shell', ask: 'a new shotcrete pool',
      text: 'A new concrete pool, sprayed in place over steel. This is our signature work, for homes and for commercial sites.',
      ticks: ['The design is ready', 'We need design as well', 'The pool will be indoors'] },
    design: { name: 'Design', ask: 'the design of a new concrete pool',
      text: 'The shape, the depth and who will swim in it, worked out before anything is dug. Bring your architect if you have one.',
      ticks: ['We have site drawings', 'An architect is involved', 'It is only an idea so far'] },
    update: { name: 'Update an old pool', ask: 'updating an existing pool',
      text: 'You already have a pool and want it changed or brought up to date. Tell us what you would keep and what has to go.',
      ticks: ['The pool is concrete', 'We want to change the shape', 'It is in use right now'] },
    inspect: { name: 'Inspection', ask: 'a pool inspection',
      text: 'We inspect commercial and residential pools. Tell us what you have noticed and why you want it looked at now.',
      ticks: ['The pool is concrete', 'The pool is closed right now', 'We are planning an update'] },
    maintain: { name: 'Maintenance program', ask: 'a customized maintenance program',
      text: 'A program customized to your pool. Who swims in it and when it is open are the first things we need to know.',
      ticks: ['It is open all year', 'It is open in summer only', 'The public swims in it'] }
  };

  var scene = $('.scene'), owner = $('#owner'), out = $('#msg'), ticks = all('.tick'), status = $('#copied');
  var zone = 'build', still = matchMedia('(prefers-reduced-motion: reduce)');

  function write() {
    var on = ticks.filter(function (t) { return t.checked; }).map(function (t) { return '– ' + t.parentNode.querySelector('span').textContent; });
    var msg = 'Hello Aqua Pool,\n\nI would like to talk about ' + ZONES[zone].ask + '.\nIt is for ' + owner.value + '.\n' +
      (on.length ? '\nGood to know:\n' + on.join('\n') + '\n' : '') + '\nPool address:\nBest number to reach me:';
    out.textContent = msg;
    $('#mail').href = 'mailto:info@AquaPoolinc.com?subject=' + encodeURIComponent('Pool request: ' + ZONES[zone].name) + '&body=' + encodeURIComponent(msg);
    status.textContent = 'Nothing is sent from this page.';
    all('[data-owner]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.owner === owner.value)); });
  }
  function show(el, block) { el.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: block }); }
  function pick(z) {
    zone = z; scene.dataset.zone = z;
    all('.pill').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.zone === z)); });
    $('#z-name').textContent = ZONES[z].name;
    $('#z-text').textContent = ZONES[z].text;
    ticks.forEach(function (t, i) { t.checked = false; t.parentNode.querySelector('span').textContent = ZONES[z].ticks[i]; });
    write();
    show(innerWidth < 1040 ? $('.req-about') : $('#request'), 'nearest');
  }
  all('.pill').forEach(function (b) { b.addEventListener('click', function () { pick(b.dataset.zone); }); });
  all('.sec-wide .part').forEach(function (g) { g.addEventListener('click', function () { pick(g.dataset.part); }); });
  owner.addEventListener('change', write);
  ticks.forEach(function (t) { t.addEventListener('change', write); });
  all('[data-owner]').forEach(function (b) {
    b.addEventListener('click', function () { owner.value = b.dataset.owner; write(); show($('#request'), 'start'); owner.focus({ preventScroll: true }); });
  });

  $('#copy').addEventListener('click', function () {
    function ok() { status.textContent = 'Copied. Paste it into an email or a text.'; }
    function byHand() {
      var r = document.createRange(); r.selectNodeContents(out);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      var done = false; try { done = document.execCommand('copy'); } catch (e) { /* selection stays */ }
      if (done) ok(); else status.textContent = 'The text is selected. Copy it from here.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(out.textContent).then(ok, byHand); else byHand();
  });

  // the narrow drawing wraps the copy, whatever its height
  function fit() { scene.style.setProperty('--basin', $('.copy').offsetHeight + 'px'); }
  fit(); addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    all('.rise').forEach(function (s) { io.observe(s); });
  } else all('.rise').forEach(function (s) { s.classList.add('in'); });
  write();
})();
