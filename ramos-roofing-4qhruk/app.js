// Seasonal check-up planner. Runs in the browser only: no storage, no network.
(function () {
  'use strict';
  var CHECKS = {
    spring: {
      roof: ['Roof: shingles and ridge', 'Bruised, cracked or missing shingles after baseball-sized hail.'],
      siding: ['Siding: storm-facing walls', 'Cracks, dents and panels the wind has loosened.'],
      gutters: ['Gutters: runs and downspouts', 'Dents, sagging lengths and joints that drip in heavy rain.'],
      renovation: ['Renovation: rooms storm water reached', 'Stained ceilings or walls to put right once the outside is sound.']
    },
    summer: {
      roof: ['Roof: shingles in full sun', 'Curled, brittle or worn shingles after scorching heat.'],
      siding: ['Siding: sunny walls', 'Warped or faded panels and gaps at the joints.'],
      gutters: ['Gutters: fixings and slope', 'Loose brackets and lengths that hold standing water.'],
      renovation: ['Renovation: projects on your list', 'The changes you want, looked at alongside the roof and walls.']
    },
    fall: {
      roof: ['Roof: edges and valleys', 'Leaves and debris that hold water against the shingles.'],
      siding: ['Siding: the wall below the gutters', 'Streaks or soft spots where a gutter has run over.'],
      gutters: ['Gutters: clogs', 'Leaves in the runs and blocked downspouts before the first freeze.'],
      renovation: ['Renovation: work to close up before winter', 'Unfinished edges or openings that would let the cold in.']
    },
    winter: {
      roof: ['Roof: lifted shingles', 'Tabs and flashing pulled up by blizzard-force wind.'],
      siding: ['Siding: windward walls', 'Panels that rattle, have shifted or have come loose.'],
      gutters: ['Gutters: ice and weight', 'Runs pulled away from the house by ice and snow.'],
      renovation: ['Renovation: plans for the new year', 'The rooms or outside work you want to talk through.']
    }
  };
  var NAMES = { roof: 'roof', siding: 'siding', gutters: 'gutters', renovation: 'renovation plans' };
  var $ = function (id) { return document.getElementById(id); };
  var root = $('planner'), form = $('plan-form'), list = $('out-list'), msg = $('out-msg');
  var status = $('copy-status'), copy = $('copy'), hint = status.textContent;

  function join(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  function update() {
    var season = form.elements.season.value;
    var parts = Array.prototype.filter.call(form.elements.part, function (i) { return i.checked; }).map(function (i) { return i.value; });
    root.dataset.season = season;
    root.querySelectorAll('.p').forEach(function (g) { g.classList.toggle('on', parts.indexOf(g.dataset.part) > -1); });
    var claim = form.elements.claim.checked, finance = form.elements.finance.checked;
    var title = season.charAt(0).toUpperCase() + season.slice(1) + ' check-up';
    var ready = parts.length > 0;
    list.textContent = '';
    copy.disabled = !ready; $('print').disabled = !ready;
    status.textContent = hint;
    if (!ready) {
      $('out-title').textContent = title + ': pick a part of the house';
      msg.textContent = 'Choose roof, siding, gutters or renovation and your request will appear here.';
      return;
    }
    $('out-title').textContent = title + ': ' + parts.length + (parts.length === 1 ? ' part' : ' parts');
    parts.forEach(function (p) {
      var li = document.createElement('li'), b = document.createElement('b');
      b.textContent = CHECKS[season][p][0];
      li.append(b, ' ' + CHECKS[season][p][1]);
      list.append(li);
    });
    var out = ['Hello Ramos Roofing, I would like to book a ' + season + ' check-up for my ' + join(parts.map(function (p) { return NAMES[p]; })) + '.'];
    if (claim) out.push('We have had storm damage and would like support with the insurance claim.');
    if (finance) out.push('Please send me your financing terms.');
    var who = form.elements.who.value.trim(), home = form.elements.home.value.trim();
    if (home) out.push('The home is at ' + home + '.');
    out.push('Which days could you come?');
    if (who) out.push('Thank you, ' + who);
    msg.textContent = out.join('\n');
  }

  function requestText() {
    var items = Array.prototype.map.call(list.children, function (li) { return '- ' + li.textContent; });
    return msg.textContent + '\n\nMy check-up list:\n' + items.join('\n');
  }

  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { form.elements.season.value = a.dataset.pick; update(); });
  });
  document.querySelector('[data-claim]').addEventListener('click', function () { form.elements.claim.checked = true; update(); });

  function fallbackCopy(text) {
    var t = document.createElement('textarea');
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.append(t); t.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* reported below */ }
    t.remove(); copy.focus(); return ok;
  }
  function report(ok) {
    status.textContent = ok ? 'Copied with your list. Paste it into an email to ramos@ramosroofingne.com.' : 'Copying is blocked in this browser. Select the request text above instead.';
  }
  copy.addEventListener('click', function () {
    var text = requestText();
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { report(true); }, function () { report(fallbackCopy(text)); });
    else report(fallbackCopy(text));
  });
  $('print').addEventListener('click', function () { window.print(); });
  update();

  // Cards settle by a few pixels as they arrive. Content is never hidden.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); e.target.classList.remove('wait'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.mosaic .card, .claims .card, .steps li, .proof-grid .card').forEach(function (c) { c.classList.add('wait'); io.observe(c); });
  }
})();
