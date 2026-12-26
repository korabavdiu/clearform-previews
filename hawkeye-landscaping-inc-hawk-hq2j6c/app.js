(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
  });

  // yard section request (local only, nothing is sent)
  var ZONES = {
    front: { title: 'A · Front yard', ask: 'the front yard',
      what: 'The team designs and builds the front yard you have always wanted, with planting picked for the local climate.',
      bring: ['A few photos of the front yard today', 'What should stay and what should go', 'How you want it to look from the street'] },
    hard: { title: 'B · Paths and hard surfaces', ask: 'hard landscaping (paths and built surfaces)',
      what: 'Hard landscaping is half of what the company offers homeowners: the built surfaces and structures of the yard.',
      bring: ['Where people walk today, and where they should', 'Rough measurements, if you have them', 'Surfaces you want replaced'] },
    living: { title: 'C · Outdoor living space', ask: 'an outdoor living space in the back yard',
      what: 'An outdoor living space that works with your lifestyle, designed and built by the same organisation.',
      bring: ['How many people you usually host', 'When you use the yard: mornings, evenings, weekends', 'Where you want shade'] },
    beds: { title: 'D · Beds and trees', ask: 'soft landscaping (beds, plants and trees)',
      what: 'Soft landscaping: plants, beds and trees, chosen with the team\u2019s knowledge of local plant materials.',
      bring: ['Plants you love, and ones you want gone', 'Pets or children using the yard', 'How much upkeep you want'] },
    soil: { title: 'E · Soil', ask: 'a look at the soil before planting',
      what: 'The team takes pride in knowing local soils. Soil decides what will grow and what can be built on it.',
      bring: ['Spots where plants keep struggling', 'Areas that stay bare'] },
    sun: { title: 'F · Sun and heat', ask: 'planting and shade that suit the Phoenix sun',
      what: 'Designs are made with the local climate in mind, which in Phoenix means sun and heat.',
      bring: ['Which way the yard faces', 'Spots that get full afternoon sun', 'Where you would want shade'] }
  };
  var ORDER = ['front', 'hard', 'living', 'beds', 'soil', 'sun'];
  var EMAIL = 'office@hawkeyecustomlandscaping.com';
  var chosen = [];

  var title = document.getElementById('part-title');
  var what = document.getElementById('part-what');
  var bring = document.getElementById('part-bring');
  var out = document.getElementById('req-text');
  var mail = document.getElementById('mail-req');
  var state = document.getElementById('copy-state');

  function message() {
    if (!chosen.length) return 'Nothing marked yet. Tap a letter on the drawing or a part above.';
    var list = ORDER.filter(function (k) { return chosen.indexOf(k) > -1; });
    var lines = ['Hello Hawkeye Landscaping,', '',
      'I am a homeowner in Phoenix and would like a free quote for:'];
    list.forEach(function (k) { lines.push('- ' + ZONES[k].ask); });
    lines.push('', 'I can have ready:');
    list.forEach(function (k) { lines.push('- ' + ZONES[k].bring[0].toLowerCase()); });
    lines.push('', 'Name:', 'Best phone number:', 'Address of the property:');
    return lines.join('\n');
  }

  function show(key) {
    var z = ZONES[key];
    title.textContent = z.title;
    what.textContent = z.what;
    bring.innerHTML = '';
    z.bring.forEach(function (b) { var li = document.createElement('li'); li.textContent = b; bring.appendChild(li); });
  }

  function render() {
    var text = message();
    out.textContent = text;
    mail.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Free quote request') +
      (chosen.length ? '&body=' + encodeURIComponent(text) : '');
    ORDER.forEach(function (k) {
      var on = chosen.indexOf(k) > -1;
      document.querySelectorAll('[data-zone="' + k + '"]').forEach(function (el) {
        if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', String(on));
        else el.classList.toggle('on', on);
      });
      var mark = document.querySelector('[data-mark="' + k + '"]');
      if (mark) mark.classList.toggle('on', on);
    });
    state.textContent = '';
  }

  function pick(key) {
    var i = chosen.indexOf(key);
    if (i > -1) chosen.splice(i, 1); else chosen.push(key);
    show(key);
    render();
  }

  document.querySelectorAll('[data-zone]').forEach(function (el) {
    el.addEventListener('click', function () { pick(el.getAttribute('data-zone')); });
  });

  document.getElementById('copy-req').addEventListener('click', function () {
    var text = out.textContent;
    function done(ok) { state.textContent = ok ? 'Copied. Paste it into an email or text.' : 'Select the text above to copy it.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else { done(false); }
  });

  // reveals
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach(function (el) { io.observe(el); });
    // never leave content hidden (full-page captures, find-in-page, printing)
    setTimeout(function () { items.forEach(function (el) { el.classList.add('in'); }); }, 1500);
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();
