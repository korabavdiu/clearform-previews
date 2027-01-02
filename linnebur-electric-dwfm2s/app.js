(function () {
  'use strict';
  var d = document, $ = function (i) { return d.getElementById(i); };
  d.documentElement.classList.add('js');

  var menu = d.querySelector('.menu'), nav = $('nav');
  function setNav(open) { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); }
  menu.addEventListener('click', function () { setNav(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); menu.focus(); }
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    });
    d.querySelectorAll('.step>svg,.step>div,.creed p,.steps li,.area>svg').forEach(function (e) { e.classList.add('rise'); io.observe(e); });
  }

  // Repair or replace guide. Runs entirely in the page: nothing is stored or sent.
  var form = $('gform'), place = $('place');
  var article = { 'Office building': 'an office building' };
  var notes = {
    Homes: 'For a home: note which rooms are affected before the visit.',
    Adding: 'For an addition: ask whether the existing system can carry the new rooms.',
    Business: 'For a business, church or clinic: tell us which hours the power can be off.',
    Industry: 'For an industrial site: list the motors and equipment on the affected line.'
  };
  function picked(name) { return form.querySelector('input[name=' + name + ']:checked'); }
  function text(el) { return el.parentNode.textContent.trim(); }

  function update() {
    var age = picked('age'), fail = picked('fail'), hot = $('hot').checked;
    var seen = Array.prototype.map.call(form.querySelectorAll('input[name=n]:checked'), function (i) { return i.value; });
    var score = (age ? +age.value : 0) + (fail ? +fail.value : 0) + seen.length;
    var ready = age && fail, title, why, lean = '', angle = 0;

    if (hot) {
      title = 'Stop using it and call';
      why = 'Heat, buzzing or a burnt smell comes before any repair or replace question. Switch that circuit off if you can do so safely. If you see smoke or flames, get out and call 911.';
      lean = 'have it looked at first, before repair or replace';
    } else if (!ready) {
      title = age || fail ? 'One more answer to go' : place.value ? 'Now the age and the trouble' : 'The needle moves as you answer';
      why = !age ? 'Tell us roughly how old the system is. “Not sure” is a fine answer.' : 'Tell us how often it lets you down.';
    } else if (score <= 1) {
      title = 'Lean toward repair'; lean = 'lean toward repair'; angle = -58;
      why = 'One fault, or a system with little against it, does not usually call for starting over. Ask what caused it, so the fix lasts.';
    } else if (score <= 3) {
      title = 'It could go either way'; lean = 'could go either way'; angle = score === 2 ? -14 : 16;
      why = 'There is more than one sign here, but not enough to call it from a web page. Ask for both options side by side.';
    } else {
      title = 'Lean toward replacing'; lean = 'lean toward replacing'; angle = 58;
      why = 'Several signs point the same way. Another patch may only buy time, so ask what replacing the worst part first would involve.';
    }
    if (ready && !hot && age.hasAttribute('data-unk')) why += ' You were not sure of the age, so we counted it as 10 to 30 years.';

    $('verdict').textContent = title;
    $('why').textContent = why;
    $('needle').style.transform = 'rotate(' + angle + 'deg)';

    var group = place.value ? place.options[place.selectedIndex].parentNode.label : '';
    if (place.value === 'Home we are adding on to') group = 'Adding';
    $('extra').hidden = !group;
    $('extra').textContent = notes[group] || '';

    $('request').hidden = !(ready || hot);
    var where = place.value ? (article[place.value] || 'a ' + place.value.toLowerCase()) : 'my building';
    var lines = ['Hello Linnebur Electric,', '', 'Please arrange a visit to look at the wiring in ' + where + ' in the Wichita area.', ''];
    if (age) lines.push('Age of the system: ' + text(age).toLowerCase());
    if (fail) lines.push('Trouble: ' + text(fail).toLowerCase());
    if (seen.length) lines.push('Also: ' + seen.join('; ').toLowerCase());
    lines.push('Your guide said: ' + lean, '', 'Which day would suit you?');
    if ($('nm').value.trim()) lines.push('', $('nm').value.trim());
    if ($('ct').value.trim()) lines.push('Reach me at: ' + $('ct').value.trim());
    $('msg').textContent = lines.join('\n');
    $('copied').textContent = '';
  }
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('nm').addEventListener('input', update);
  $('ct').addEventListener('input', update);

  $('copy').addEventListener('click', function () {
    function fallback() {
      var r = d.createRange(), s = getSelection(), ok = false;
      r.selectNodeContents($('msg')); s.removeAllRanges(); s.addRange(r);
      try { ok = d.execCommand('copy'); } catch (e) { ok = false; }
      $('copied').textContent = ok ? 'Copied' : 'Selected. Now press copy.';
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText($('msg').textContent).then(function () { $('copied').textContent = 'Copied'; }, fallback);
    } else fallback();
  });
  update();
})();
