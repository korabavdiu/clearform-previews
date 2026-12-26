// Local only: no network requests, no storage. Everything typed stays on this page.
(function () {
  var ZONES = {
    slate: { title: 'Slate and tile', about: 'The covering itself. Restoring historic slate and tile roofs is what we specialize in.',
      faults: ['Missing or broken tile or slate', 'Mismatched tile or slate from earlier “quick fixes”'],
      ask: 'check my slate or tile for missing, broken or mismatched pieces.' },
    valley: { title: 'Valleys', about: 'The channel where two slopes meet and their water runs together.',
      faults: ['Leaks in valleys', 'Too many leaves and branches caught in valleys'],
      ask: 'check my roof valleys for leaks, and for leaves and branches caught in them.' },
    chimney: { title: 'Chimneys and caps', about: 'The joint where the stack comes through the roof, and the cap on top of it. Chimney caps are part of our metal work.',
      faults: ['Leaks around chimneys', 'Chimney caps'],
      ask: 'check for leaks around my chimney, and look at the chimney cap.' },
    skylight: { title: 'Skylights', about: 'A window cut into the slope, with a joint to keep dry on all four sides.',
      faults: ['Leaks around skylights'],
      ask: 'check for leaks around my skylight.' },
    gutter: { title: 'Gutters and downspouts', about: 'The free written report can cover custom gutters on their own, or together with the roof.',
      faults: ['Leaking gutters and downspouts, copper or galvanized', 'Too many leaves and branches in gutters'],
      ask: 'check my gutters and downspouts for leaks. They are copper / galvanized (delete one).' },
    eaves: { title: 'Eaves', about: 'The wood under the roof edge. We do carpentry, paint and plaster as well as the roof above.',
      faults: ['Rotten wood soffits', 'Rotten rafter tails'],
      ask: 'check my soffits and rafter tails for rotten wood.' },
    attic: { title: 'Attic', about: 'What you notice from the inside. Tell us where the damp shows and we can look at the roof above it.',
      faults: ['Moisture in your attic'],
      ask: 'look into the moisture I have noticed in my attic.' },
    addition: { title: 'Additions', about: 'New roof next to old. The drawing shows a standing seam roof on the addition.',
      faults: ['Planning an addition to your home', 'New construction', 'Standing seam and custom sheet metal'],
      ask: 'talk to me about the roof for an addition I am planning.' }
  };
  var $ = function (id) { return document.getElementById(id); };
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var current = 'slate', added = [];

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function request(z) { return 'I would like the free written report. Please ' + ZONES[z].ask; }

  function show(z) {
    current = z;
    var d = ZONES[z];
    $('z-title').textContent = d.title;
    $('z-about').textContent = d.about;
    $('z-faults').textContent = '';
    d.faults.forEach(function (f) { var li = document.createElement('li'); li.textContent = f; $('z-faults').appendChild(li); });
    $('z-ask').textContent = request(z);
    all('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.pick === z)); });
    all('[data-zone],[data-lead]').forEach(function (g) { g.classList.toggle('on', (g.dataset.zone || g.dataset.lead) === z); });
    syncAdd();
  }

  function syncAdd() {
    var has = added.indexOf(current) > -1;
    $('z-add').textContent = has ? 'Remove from my request' : 'Add to my request';
    $('z-add').setAttribute('aria-pressed', String(has));
    all('[data-pick]').forEach(function (b) { b.classList.toggle('added', added.indexOf(b.dataset.pick) > -1); });
    var t = $('z-tally');
    t.textContent = '';
    if (added.length) {
      t.appendChild(document.createTextNode('In your request: ' + added.map(function (z) { return ZONES[z].title.toLowerCase(); }).join(', ') + '. '));
      var a = document.createElement('a'); a.href = '#contact'; a.textContent = 'See the letter'; t.appendChild(a);
    }
    letter();
  }

  function letter() {
    var f = $('letter-form').elements;
    var v = function (n) { return f[n].value.trim() || '________'; };
    var text = 'Hello,\n\nI would like the free written report on the condition of my roof and gutters.';
    if (added.length) text += '\n\nPlease:\n' + added.map(function (z) { return '– ' + cap(ZONES[z].ask); }).join('\n');
    text += '\n\nAddress of the roof: ' + v('address') + '\nPhone: ' + v('phone') + '\n\nThank you,\n' + v('name');
    $('letter').textContent = text;
  }

  function copy(text, node, status) {
    var done = function () { status.textContent = 'Copied. Paste it into an email to raleighroofing@yahoo.com.'; };
    var select = function () {
      var r = document.createRange(); r.selectNodeContents(node);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* falls through to manual copy */ }
      if (ok) done(); else status.textContent = 'The text is selected. Press copy on your device.';
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, select); else select();
  }

  all('[data-pick]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.pick); }); });
  all('[data-zone]').forEach(function (g) { g.addEventListener('click', function () { show(g.dataset.zone); }); });
  $('z-add').addEventListener('click', function () {
    var i = added.indexOf(current);
    if (i > -1) added.splice(i, 1); else added.push(current);
    syncAdd();
  });
  $('z-copy').addEventListener('click', function () { copy($('z-ask').textContent, $('z-ask'), $('z-tally')); });
  $('l-copy').addEventListener('click', function () { copy($('letter').textContent, $('letter'), $('l-status')); });
  $('l-print').addEventListener('click', function () { window.print(); });
  $('letter-form').addEventListener('input', letter);
  $('letter-form').addEventListener('submit', function (e) { e.preventDefault(); });
  show('slate');

  // Small rise on scroll. Content is always visible; only its position settles.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('low'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    all('.courses li, .report-art, .report-copy li, .patch-copy').forEach(function (el) { el.classList.add('rise', 'low'); io.observe(el); });
  }
})();
