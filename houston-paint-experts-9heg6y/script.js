(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  var PRICE = 'The estimate is upfront, with no hidden fees and no obligation.';
  var COLOR = 'Color consultation is free, so undecided is fine.';
  var JOBS = {
    interior: { name: 'Interior painting', art: 'a mid-century front door standing open on a half-painted room',
      expect: ['We look at the walls and trim in each room you want done.', COLOR, PRICE],
      ready: 'which rooms, and whether you want them done together or room by room.',
      ask: 'interior painting', paint: true },
    exterior: { name: 'Exterior painting', art: 'a mid-century front door halfway through a new red coat',
      expect: ['We look at the outside walls and trim.', COLOR, PRICE],
      ready: 'which sides of the house, and whether you want power washing too.',
      ask: 'exterior painting', paint: true },
    full: { name: 'Full repaint', art: 'a mid-century front door, freshly painted, with a paint can on the step',
      expect: ['We look at the rooms and the outside walls in one go.', COLOR, PRICE],
      ready: 'a list of rooms and outside walls, and anything to leave alone.',
      ask: 'a full property repaint, inside and out', paint: true },
    commercial: { name: 'Commercial painting', art: 'a glass shop door with an open sign',
      expect: ['We look at the parts of the building you want painted.', COLOR, PRICE],
      ready: 'who can let us in, and when your business is open.',
      ask: 'painting at my business', paint: true },
    redo: { name: 'Failed paint job', art: 'a mid-century front door with badly peeling paint',
      expect: ['We look at what the last painter left behind.', 'Then you hear what it takes to put it right.', PRICE],
      ready: 'photos of the bad patches, and the paint used if you know it.',
      ask: 'fixing a paint job another company got wrong', paint: true },
    wash: { name: 'Power washing', art: 'a grimy front door being washed clean',
      expect: ['We look at what needs washing.', 'If you want it painted afterward, we can price both.', PRICE],
      ready: 'photos of the dirty areas, and whether painting comes next.',
      ask: 'power washing', paint: false },
    build: { name: 'General contracting', art: 'a door opening framed in new timber',
      expect: ['We look at the work you have in mind, beyond the paint.', 'Painting can go in the same estimate.', PRICE],
      ready: 'a short list of what needs doing, and photos if you have them.',
      ask: 'general contracting work', paint: false }
  };
  var job = 'full';
  var chips = [].slice.call(document.querySelectorAll('.chips button'));
  var door = $('door');

  function write() {
    var j = JOBS[job], where = $('where').value.trim() || '(your neighborhood)', b = $('brand').value;
    var paint = !j.paint ? '' : b === 'help' ? ' Please help me choose the paint and color.'
      : " I'd like " + (b === 'sw' ? 'Sherwin-Williams' : 'Benjamin Moore') + ' paint.';
    $('msg').textContent = "Hello, I'd like a free, no-obligation estimate for " + j.ask + '. The property is in ' + where + '.' + paint + ' When could you come and look?';
  }
  function pick(key) {
    var j = JOBS[key];
    job = key;
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.job === key)); });
    door.querySelectorAll('[data-for]').forEach(function (g) { g.toggleAttribute('hidden', g.getAttribute('data-for') !== key); });
    door.setAttribute('aria-label', 'Drawing of ' + j.art);
    if (!calm) { door.classList.remove('swap'); void door.getBoundingClientRect(); door.classList.add('swap'); }
    $('h-req').textContent = j.name + ': what to expect on the visit';
    $('expect').replaceChildren.apply($('expect'), j.expect.map(function (t) { var li = document.createElement('li'); li.textContent = t; return li; }));
    $('ready').textContent = j.ready;
    $('paint-pick').hidden = !j.paint;
    $('say').textContent = j.name + ' chosen. Your request is ready below.';
    write();
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { pick(c.dataset.job); }); });
  document.querySelectorAll('[data-jump]').forEach(function (a) { a.addEventListener('click', function () { pick(a.dataset.jump); }); });
  // A link such as index.html?job=wash opens with that job chosen.
  var asked = new URLSearchParams(location.search).get('job');
  if (asked && Object.prototype.hasOwnProperty.call(JOBS, asked)) pick(asked);
  $('where').addEventListener('input', write);
  $('brand').addEventListener('change', write);

  $('copy').addEventListener('click', function () {
    var btn = this;
    function selectText() {
      var r = document.createRange(); r.selectNodeContents($('msg'));
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      btn.textContent = 'Text selected, now copy it';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText($('msg').textContent).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy request'; }, 2500);
      }, selectText);
    } else selectText();
  });

  var menu = document.querySelector('.menu'), nav = $('nav');
  function setMenu(open) { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.textContent = open ? 'Close' : 'Menu'; }
  menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // The services strip moves only while the visitor scrolls.
  var run = $('run'), strip = run.parentElement;
  function slide() {
    var r = strip.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, 1 - r.top / innerHeight));
    run.style.transform = 'translateX(' + (-40 - p * 420) + 'px)';
  }
  if (!calm) { addEventListener('scroll', slide, { passive: true }); slide(); }

  var rv = document.querySelectorAll('.rv');
  if (calm || !('IntersectionObserver' in window)) rv.forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    rv.forEach(function (e) { io.observe(e); });
  }
})();
