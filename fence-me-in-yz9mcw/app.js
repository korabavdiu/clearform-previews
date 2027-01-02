(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  document.documentElement.classList.add('js');

  // Each sign: what the visitor ticks, and how it reads in the request. "to" points at a better match.
  var shared = [
    ['I need a gate in it', 'I need a gate in it'],
    ['An old fence is standing there now', 'There is an old fence there now']
  ];
  var fences = {
    'wood': [['I want something custom', 'I want a custom design'], ['I’d like it stained', 'I would like it stained']].concat(shared, [['I never want to stain a fence', '', 'vinyl', 'Vinyl may suit you better.']]),
    'vinyl': [['I want it good looking and easy', 'I want it good looking and easy']].concat(shared, [['I want real wood boards', '', 'wood', 'Then you want wood.']]),
    'chain link': [['I want something dependable', 'I want something dependable']].concat(shared, [['I want to block the view', '', 'wood', 'Look at wood instead. You can see through chain link.']]),
    'wrought iron': [['I want it strong and sturdy', 'I want it strong and sturdy'], ['I like a classic look', 'I want a classic look']].concat(shared, [['I’d rather keep it plain', '', 'chain link', 'Chain link is the plainer choice.']])
  };

  var run = $('#fences'), check = $('#check'), signs = $('#signs'), out = $('[data-demo-output]');
  var verdict = $('#verdict'), swap = $('#swap'), mail = $('#mail'), said = $('#said');
  var bays = all('.bay', run), current = null, target = null;

  function write() {
    if (!current) return;
    var picked = all('input:checked', signs).map(function (i) { return fences[current][+i.value]; });
    var other = picked.filter(function (p) { return p[2]; })[0];
    var fits = picked.filter(function (p) { return !p[2]; });
    var place = $('input[name=place]:checked', check).value;
    var townEl = $('input[name=town]:checked', check);

    target = other ? other[2] : null;
    verdict.textContent = other ? other[3] : fits.length ? 'Sounds like a ' + current + ' fence.' : 'Not sure? Leave it blank. You choose for good after the quote.';
    swap.hidden = !other;
    if (other) swap.textContent = 'Check ' + target;

    out.textContent = 'Hello Fence Me In,\n\nI’d like a free quote for a ' + current + ' fence at my ' + place +
      (townEl ? ' in ' + townEl.value : '') + '.\n' +
      fits.map(function (p) { return '• ' + p[1] + '\n'; }).join('') +
      '\nWhen could your estimator come and measure?\n\nMy name, phone and address:';
    mail.href = 'mailto:fencemeinmn@gmail.com?subject=' + encodeURIComponent('Free quote: ' + current + ' fence' + (townEl ? ', ' + townEl.value : '')) +
      '&body=' + encodeURIComponent(out.textContent);
    said.textContent = 'Nothing is sent from this page.';
  }

  function open(name) {
    current = name;
    run.classList.toggle('picked', !!name);
    bays.forEach(function (b) {
      var on = b.dataset.fence === name, btn = $('.pick', b);
      b.classList.toggle('open', on);
      btn.setAttribute('aria-expanded', String(on));
      btn.firstElementChild.textContent = on ? 'Close' : 'Is this my fence?';
      if (on) b.appendChild(check);
    });
    check.hidden = !name;
    if (!name) return;
    signs.textContent = '';
    fences[name].forEach(function (s, i) {
      var l = document.createElement('label'), c = document.createElement('input'), t = document.createElement('span');
      c.type = 'checkbox'; c.value = i; t.textContent = s[0];
      l.append(c, t); signs.append(l);
    });
    write();
  }

  bays.forEach(function (b) {
    var btn = $('.pick', b);
    btn.setAttribute('aria-describedby', b.id + '-name');
    $('h2', b).id = b.id + '-name';
    btn.addEventListener('click', function () {
      var n = b.dataset.fence;
      open(current === n ? null : n);
      if (current && window.innerWidth < 1100) b.scrollIntoView({ block: 'start' });
    });
  });
  check.addEventListener('change', write);
  swap.addEventListener('click', function () {
    if (!target) return;
    open(target);
    var b = $('.bay.open', run);
    $('.pick', b).focus({ preventScroll: true });
    if (window.innerWidth < 1100) b.scrollIntoView({ block: 'start' });
  });
  $('#copy').addEventListener('click', function () {
    function select() {
      var r = document.createRange(); r.selectNodeContents(out);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      said.textContent = 'Request selected. Copy it from here.';
    }
    if (!navigator.clipboard) return select();
    navigator.clipboard.writeText(out.textContent).then(function () { said.textContent = 'Copied. Paste it into an email or text.'; }, select);
  });

  // A link such as #vinyl opens that fence directly.
  function fromHash() {
    var b = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (b && b.classList.contains('bay')) open(b.dataset.fence);
  }
  addEventListener('hashchange', fromHash);
  fromHash();

  var menu = $('.menu'), nav = $('#nav');
  function toggle(on) { nav.classList.toggle('show', on); menu.setAttribute('aria-expanded', String(on)); }
  menu.addEventListener('click', function () { toggle(!nav.classList.contains('show')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('show')) { toggle(false); menu.focus(); } });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    all('.scene,.gtext,.steps li,.proof,.map').forEach(function (el) { el.classList.add('rise'); io.observe(el); });
  }
})();
