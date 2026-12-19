// JD Cooling concept: seasonal check-up planner (local only, nothing is sent anywhere).
(function () {
  document.documentElement.classList.add('js');

  var root = document.querySelector('[data-demo-interaction]');
  if (root) {
    var form = root.querySelector('form');
    var out = root.querySelector('[data-demo-output]');
    var title = document.getElementById('out-title');
    var list = document.getElementById('out-list');
    var msg = document.getElementById('out-msg');
    var hint = document.getElementById('copy-hint');

    // Every line below repeats wording from JD Cooling's own service list.
    var SYS = {
      central:  { name: 'central air', cool: true, line: 'Central air: seasonal maintenance, with repair or replacement options if it\u2019s failing' },
      heatpump: { name: 'heat pump', cool: true, heat: true, line: 'Heat pump: covered under both air conditioning and heating repair' },
      minisplit:{ name: 'mini-split', cool: true, line: 'Mini-split: seasonal maintenance, repair or replacement' },
      furnace:  { name: 'furnace', heat: true, line: 'Furnace: pre-winter tune-up, repair, or a high-efficiency installation' },
      walkin:   { name: 'walk-in', fridge: true, line: 'Walk-in: kept cold so your business keeps running' },
      reachin:  { name: 'reach-in', fridge: true, line: 'Reach-in: repair and upkeep' },
      prep:     { name: 'prep table', fridge: true, line: 'Prep table: repair and upkeep' },
      ice:      { name: 'ice machine', fridge: true, line: 'Ice machine: repair and upkeep' }
    };
    var SEASON = { summer: 'before-summer check-up', winter: 'before-winter check-up', now: 'repair visit' };
    var SEASON_T = { summer: 'Before-summer check-up', winter: 'Before-winter check-up', now: 'Repair visit' };
    var PLACE = { home: 'home', business: 'business', industrial: 'industrial site' };

    function li(text) { var el = document.createElement('li'); el.textContent = text; return el; }

    function build() {
      var season = form.querySelector('input[name=season]:checked').value;
      var place = form.querySelector('input[name=place]:checked').value;
      var brand = form.querySelector('input[name=brand]').value.trim();
      var picked = Array.prototype.slice.call(form.querySelectorAll('input[name=sys]:checked')).map(function (i) { return i.value; });

      title.textContent = SEASON_T[season] + ' \u00b7 ' + PLACE[place];
      list.innerHTML = '';
      if (!picked.length) list.appendChild(li('Tick at least one system above'));
      picked.forEach(function (k) {
        var s = SYS[k];
        var line = s.line;
        if (season === 'summer' && s.heat && !s.cool) line += ' (ask: book it now or with the pre-winter tune-up?)';
        if (season === 'winter' && s.cool && !s.heat) line += ' (ask: book it now or before summer?)';
        list.appendChild(li(line));
      });
      if (season === 'now') list.appendChild(li('Emergency service: call (832) 723-3518 rather than email'));
      if (place === 'home' && picked.some(function (k) { return SYS[k].fridge; })) list.appendChild(li('Refrigeration ticked at a home: mention it is a commercial unit'));
      list.appendChild(li('Make and model noted' + (brand ? ' (' + brand + ')' : '') + ': repairs and new systems for every brand'));
      list.appendChild(li('Every option and its price laid out before any work starts'));

      var names = picked.map(function (k) { return SYS[k].name; });
      var where = place === 'home' ? 'my home' : 'my ' + PLACE[place];
      msg.textContent = 'Hello JD Cooling, I\u2019d like to book a ' + SEASON[season] + ' at ' + where + ' in Houston. Systems: ' +
        (names.length ? names.join(', ') : 'not sure yet') + '.' + (brand ? ' Brand: ' + brand + '.' : '') +
        ' Please lay out the options and price up front. Best time to reach me: ____';
      hint.textContent = '';
      out.classList.remove('flash'); void out.offsetWidth; out.classList.add('flash');
    }

    form.addEventListener('change', build);
    form.addEventListener('input', function (e) { if (e.target.name === 'brand') build(); });

    document.getElementById('copy-btn').addEventListener('click', function () {
      var text = title.textContent + '\n' + Array.prototype.map.call(list.children, function (l) { return '- ' + l.textContent; }).join('\n') + '\n\n' + msg.textContent;
      function done(ok) { hint.textContent = ok ? 'Copied. Paste it into an email to admin@jdcoolingac.com or read it out on the call.' : 'Select the request text above and copy it.'; }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      else {
        var r = document.createRange(); r.selectNodeContents(msg);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
        done(ok);
      }
    });
  }

  // Subtle reveals; skipped for reduced motion and forced visible after a short delay.
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('main section > .card, .mosaic > .card, .step-track > .card, .faq-list > .card, .open-facts > .card');
  if (reduce || !('IntersectionObserver' in window)) return;
  items.forEach(function (el) { el.classList.add('reveal'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
  setTimeout(function () { items.forEach(function (el) { el.classList.add('in'); }); }, 1600);
})();
