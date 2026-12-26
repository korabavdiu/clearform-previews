(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // Menu
  var btn = document.querySelector('.menu'), nav = document.getElementById('nav');
  function menu(open) { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); }
  btn.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); btn.focus(); }
  });

  // Section rules draw in as you reach them. Content itself is never hidden.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.sec').forEach(function (s) { s.classList.add('wait'); io.observe(s); });
  }

  // Right-now checklist. Safety steps only, nothing that opens equipment. Nothing leaves the page.
  var DATA = {
    breaker: { t: 'A breaker keeps tripping', s: 'Residential', steps: [
      'Look before you touch. If the panel is hot, wet, buzzing or smells burnt, stay away from it, get everyone out and call 911.',
      'Switch off and unplug everything on that circuit.',
      'If the panel is dry and cool, reset the breaker once: fully off, then on.',
      'If it trips again, leave it off. Do not hold it on or keep resetting it.'],
      say: 'A breaker keeps tripping. It feeds: ____. It started: ____. It is switched off now: yes / no.' },
    smell: { t: 'Burning smell or a hot outlet', s: 'Safety & Code Compliance', steps: [
      'If you see smoke, flames or scorching, or a wall feels hot, get everyone out and call 911 from outside.',
      'Do not touch or unplug anything at an outlet that is hot, buzzing or sparking.',
      'If the panel is dry, cool and safe to reach, turn off the breaker for that room, or the main breaker.',
      'Leave the power off until an electrician has checked it.'],
      say: 'There is a burning smell or a hot outlet in: ____. I first noticed it: ____. The power there is: on / off.' },
    water: { t: 'Water near outlets or the panel', s: 'Safety & Code Compliance', steps: [
      'Stay out of standing water, and keep children and pets out too.',
      'Do not touch the panel, a switch or a plug if it is wet or you are standing in water.',
      'Call your electric utility and ask them to cut the power to the building.',
      'Leave anything that got wet switched off until it has been checked.'],
      say: 'Water has reached the outlets or panel in: ____. It came from: ____. The utility has cut the power: yes / no.' },
    lights: { t: 'Lights flicker, dim or surge', s: 'Lighting', steps: [
      'If there is a burning smell, smoke or sparks, get everyone out and call 911.',
      'If it is one light, switch it off and leave it off.',
      'If some lights go bright while others dim, turn off the main breaker if it is safe to reach, then call your utility.',
      'If neighbors have the same problem, report it to your electric utility.'],
      say: 'Lights are flickering, dimming or surging in: ____. It is: one light / several rooms. It happens when: ____.' },
    business: { t: 'Part of my business lost power', s: 'Commercial', steps: [
      'If there is smoke or a burning smell, clear the building and call 911.',
      'Check whether the neighbors are out too. If they are, report it to your electric utility.',
      'Switch off machines and computers so they do not all restart at once.',
      'Leave tripped breakers off, and write down which areas and equipment are out.'],
      say: 'Part of our business has no power. Areas out: ____. Equipment out: ____. It stopped at: ____.' },
    fan: { t: 'Ceiling fan sparks, hums or shakes', s: 'Fan Services', steps: [
      'If you see smoke or flames, get everyone out and call 911.',
      'Turn the fan off at the wall switch, not with the pull chain.',
      'Keep people out from under it.',
      'If it still hums or sparks and the panel is dry and cool, turn off that breaker. Leave it off.'],
      say: 'A ceiling fan sparks / hums / shakes in: ____. It is switched off now: yes / no. The ceiling height is about: ____.' }
  };
  var out = document.querySelector('[data-demo-output]');

  // Published hours: Monday to Friday, 8:00 am to 4:00 pm, Central time.
  function openNow() {
    try {
      var p = {};
      new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
        .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
      return !/Sat|Sun/.test(p.weekday) && +p.hour >= 8 && +p.hour < 16;
    } catch (e) { return null; }
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  function show(key) {
    var d = DATA[key]; if (!d) return;
    var ol = el('ol', 'steps');
    d.steps.forEach(function (s, i) {
      var li = el('li'), b = el('b', '', String(i + 1));
      b.setAttribute('aria-hidden', 'true');
      li.append(b, el('p', '', s)); ol.append(li);
    });
    var o = openNow(), row = el('div', 'row'), call = el('a', 'btn tel', 'Call (816) 266-6370');
    call.href = 'tel:+18162666370';
    row.append(call);
    if (o !== null) row.append(el('span', '', o ? 'Within our weekday office hours now.' : 'Outside our weekday office hours now.'));
    var say = el('div', 'say'), words = el('p', '', d.say);
    say.append(el('strong', '', 'What to tell us when you call'), words);
    var tools = el('div', 'row'), copy = el('button', 'plain', 'Copy this note'), print = el('button', 'plain', 'Print the steps');
    copy.type = print.type = 'button';
    print.addEventListener('click', function () { window.print(); });
    copy.addEventListener('click', function () {
      function pick() {
        var r = document.createRange(), s = getSelection();
        r.selectNodeContents(words); s.removeAllRanges(); s.addRange(r);
        copy.textContent = 'Selected, now copy';
      }
      if (navigator.clipboard) navigator.clipboard.writeText(d.say).then(function () { copy.textContent = 'Copied'; }, pick);
      else pick();
    });
    tools.append(copy, print);
    out.textContent = '';
    out.append(el('h3', '', d.t), el('p', 'svc', 'We handle this under ' + d.s + '.'), ol, row, say, tools);
  }
  document.querySelector('.picks').addEventListener('change', function (e) {
    show(e.target.value);
    if (matchMedia('(max-width: 1019px)').matches && out.getBoundingClientRect().top > innerHeight * 0.6) out.scrollIntoView({ block: 'start' });
  });
  var pre = document.querySelector('.picks input:checked');
  if (pre) show(pre.value);
})();
