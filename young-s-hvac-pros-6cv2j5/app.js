(function () {
  'use strict';
  // Everything here runs in the page. Nothing is sent or stored.
  var DATA = {
    dead: { svc: 'AC repair and maintenance', name: 'The AC has stopped altogether',
      mean: 'Often a tripped breaker, a dead thermostat, or a failed part in the outdoor unit.',
      safe: ['Thermostat on Cool, set below room temperature, fresh batteries.', 'Breaker: reset it once. If it trips again, leave it off.'],
      say: 'My AC has stopped altogether. I\'ve checked the thermostat and reset the breaker once. I\'m in Austin and I need a repair.' },
    warm: { svc: 'AC repair and maintenance', name: 'It runs, but the air is warm',
      mean: 'Often a clogged filter, a dirty outdoor coil, or a refrigerant problem.',
      safe: ['Look at the filter. If it\'s gray, change it.', 'See if the outdoor fan is turning. Keep your hands out of the unit.', 'Ice on the pipe? Switch cooling off and let it thaw.'],
      say: 'My AC runs but blows warm air. I\'ve checked the filter. The outdoor fan is, or isn\'t, turning. I need a repair.' },
    noheat: { svc: 'Heating repair and maintenance', name: 'The heat won\'t start',
      mean: 'Often a thermostat setting, a tripped breaker, or a part that failed while the heater sat unused.',
      safe: ['Thermostat on Heat, set above room temperature.', 'Breaker: reset it once only.', 'Leave the burner and gas line alone.'],
      say: 'My heater won\'t start. The thermostat is on Heat and I\'ve reset the breaker once. I need a heating repair.' },
    smell: { svc: 'Heating repair and maintenance', name: 'There\'s a burning smell',
      mean: 'A brief dusty smell on the first cold day is common. A sharp or lasting one can be wiring or a motor.',
      safe: ['Turn the system off at the thermostat.', 'If the smell stays, switch it off at the breaker too.', 'Don\'t open the unit.'],
      say: 'I had a burning smell when the heat came on, so I\'ve switched it off. I need someone to check it before I use it again.' },
    again: { svc: 'Labor guarantee', name: 'It quit again after we fixed it',
      mean: 'It may be the same fault or a new one. Either way, tell us: labor is guaranteed for 90 days on minor repairs and 1 year on replacements.',
      safe: ['Find the date of our last visit.', 'Note what is the same as last time, and what isn\'t.'],
      say: 'You worked on my system and it has quit again. The visit was on this date. I\'m calling about the labor guarantee.' },
    room: { svc: 'Ductless system installation', name: 'One room is never comfortable',
      mean: 'Often a closed or blocked vent, or a room the ducts serve badly or don\'t reach at all.',
      safe: ['Open the vent and move furniture off it.', 'Check whether the room has a vent.'],
      say: 'One room never gets comfortable and the rest of the house is fine. Could you look at it, and tell me if ductless would suit?' },
    dust: { svc: 'Indoor air quality', name: 'Dust comes straight back',
      mean: 'Often an overdue filter, a filter that doesn\'t fit, or air leaking in around the ducts.',
      safe: ['Change the filter and write the date on it.', 'Check that the new one fits with no gaps.'],
      say: 'The house gets dusty again right after cleaning. I\'ve changed the filter. I\'d like to talk about indoor air quality.' },
    costs: { svc: 'New HVAC system installation', name: 'The repairs keep adding up',
      mean: 'It may be cheaper to replace the system than keep mending it. That depends on its age, the fault and your budget.',
      safe: ['Find the age on the outdoor unit\'s label.', 'List the last few repairs.', 'Decide what you can spend.'],
      say: 'My system keeps needing repairs. Here is its age and my budget. I\'d like your advice on repairing or replacing it.' },
    tune: { svc: 'Planned service agreement', name: 'It works, and it\'s due a tune-up',
      mean: 'Nothing is wrong yet. Regular maintenance can catch worn parts before the weather does.',
      safe: ['Change the filter.', 'Clear leaves and weeds from around the outdoor unit.'],
      say: 'Nothing is broken. I\'d like maintenance on my heating and cooling, and to hear about your planned service agreement.' }
  };
  var $ = function (id) { return document.getElementById(id); };
  var grid = $('tiles'), panel = $('answer'), copy = $('copy');
  var tiles = [].slice.call(grid.querySelectorAll('.tile'));
  var current = tiles[0];

  // The answer opens directly under the row that was tapped, at any column count.
  function place() {
    var cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    var i = tiles.indexOf(current);
    var last = tiles[Math.min(tiles.length - 1, Math.floor(i / cols) * cols + cols - 1)];
    if (last.nextElementSibling !== panel) last.after(panel);
  }
  function mail(d) {
    $('a-mail').href = 'mailto:youngshvac@keepatxcool.com?subject=' + encodeURIComponent(d.name) + '&body=' + encodeURIComponent(d.say);
  }
  function show(tile) {
    var d = DATA[tile.dataset.k], before = tile.getBoundingClientRect().top;
    tiles.forEach(function (t) { t.setAttribute('aria-expanded', String(t === tile)); });
    current = tile;
    $('a-svc').textContent = d.svc;
    $('a-name').textContent = d.name;
    $('a-mean').textContent = d.mean;
    $('a-say').textContent = '“' + d.say + '”';
    $('a-safe').replaceChildren.apply($('a-safe'), d.safe.map(function (s) {
      var li = document.createElement('li'); li.textContent = s; return li;
    }));
    mail(d);
    copy.textContent = 'Copy the words';
    place();
    // Keep the tapped tile where the finger is when the panel moves.
    var shift = tile.getBoundingClientRect().top - before;
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' });
  }
  tiles.forEach(function (t) { t.addEventListener('click', function () { show(t); }); });
  mail(DATA.dead);
  place();
  window.addEventListener('resize', place);

  function select() {
    var r = document.createRange(); r.selectNodeContents($('a-say'));
    var s = getSelection(); s.removeAllRanges(); s.addRange(r);
    copy.textContent = 'Selected, now copy';
  }
  copy.addEventListener('click', function () {
    var text = DATA[current.dataset.k].say;
    if (!navigator.clipboard) return select();
    navigator.clipboard.writeText(text).then(function () { copy.textContent = 'Copied'; }, select);
  });

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.band h2, .q-main, .stat, .pair, .steps li, .street, .faq > div').forEach(function (el) { el.classList.add('rise'); io.observe(el); });
  }
})();
