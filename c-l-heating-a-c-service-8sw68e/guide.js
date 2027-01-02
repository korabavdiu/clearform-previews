(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('sentence');
  var guideIds = ['year', 'fail', 'rooms', 'bills'];
  var ids = guideIds.concat(['help', 'place']);
  var AGE = { '80s': 3, '1995': 3, '2005': 3, '2015': 1, '2020': 0 };
  // Newer systems are never pushed to replacement by symptoms alone.
  var CAP = { '2015': 5, '2020': 3 };
  var ROOMS = { ok: 0, some: 0, all: 2 };
  var ROOM_NOTE = {
    ok: 'Every room gets comfortable.',
    some: 'One or two rooms never get comfortable. Please check the ducts.',
    all: 'The whole house struggles.'
  };
  var METRO = { n: '816-358-1440', t: 'This is our Kansas City metro line.' };
  var SOUTH = { n: '816-331-5837', t: 'This is our Grandview and Belton line.' };
  var LINES = { Grandview: SOUTH, Belton: SOUTH, Harrisonville: { n: '816-380-6657', t: 'This is our Harrisonville line.' } };

  function val(id) { return $(id).value; }
  function words(id) { return $(id).options[$(id).selectedIndex].text; }

  // 0 = repair end, 10 = replace end
  function score() {
    var s = (AGE[val('year')] || 0) + Number(val('fail') || 0) + (ROOMS[val('rooms')] || 0) + Number(val('bills') || 0);
    var cap = CAP[val('year')];
    return cap === undefined ? s : Math.min(s, cap);
  }

  function result() {
    var gaps = guideIds.filter(function (id) { return !val(id); }).length;
    if (val('year') === 'unsure') {
      return { pos: 5, head: 'Not sure', text: 'Age matters most, so start there. The label on the unit often shows a date or a serial number. Read it to us on the phone and we can take it from there.' };
    }
    if (gaps) {
      return { pos: 5, head: gaps + (gaps === 1 ? ' gap left' : ' gaps left'), text: 'Fill in the age, the failures, the rooms and the bills. The dial moves when all four are in.' };
    }
    var s = score();
    if (s >= 6) return { pos: s, head: 'Leaning replace', known: true, text: 'An older system with this much going on can mean one repair after another. Ask for an estimate to replace it, and ask what a repair would buy you.' };
    if (s >= 4) return { pos: s, head: 'Could go either way', known: true, text: 'There are signs on both sides. Have it looked at, and ask for the repair and the replacement side by side.' };
    if (val('year') === '2020') return { pos: s, head: 'Leaning repair', known: true, text: 'A system this new is usually worth fixing. Look for the warranty papers before you call.' };
    return { pos: s, head: 'Leaning repair', known: true, text: 'Nothing here says you need a new system. Fix what is wrong, and ask about maintenance to keep it running.' };
  }

  function note(r) {
    var out = ['Hello, I would like a visit and an estimate.'];
    if (val('help')) out.push('We ' + words('help') + '.');
    if (val('year') === 'unsure') out.push('We are not sure when the system went in.');
    else if (val('year')) out.push('The system went in ' + words('year') + '.');
    if (val('fail')) out.push('This past year it ' + words('fail') + '.');
    if (val('rooms')) out.push(ROOM_NOTE[val('rooms')]);
    if (val('bills')) out.push('Our bills ' + words('bills') + '.');
    if (val('place')) out.push('We are near ' + val('place') + '.');
    if (r.known) out.push('Your guide said: ' + r.head.toLowerCase() + '. Do you agree?');
    return out.join('\n');
  }

  function set(id, text) { if ($(id).textContent !== text) $(id).textContent = text; }

  function update() {
    var r = result();
    set('verdict', r.head);
    set('advice', r.text);
    var duct = val('rooms') === 'some';
    $('extra').hidden = !duct;
    set('extra', duct ? 'Have the ducts checked first. When only one or two rooms miss out, the duct to them may be the cause.' : '');
    $('needle').style.transform = 'rotate(' + ((r.pos - 5) * 17) + 'deg)';
    var line = LINES[val('place')] || METRO;
    $('gcall').href = 'tel:+1' + line.n.replace(/-/g, '');
    set('gcall', 'Call ' + line.n);
    set('line', line.t + ' Nothing you pick here is sent anywhere.');
    set('note', note(r));
    set('copy', 'Copy the note');
    ids.forEach(function (id) { $(id).classList.toggle('done', !!val(id)); });
    document.querySelectorAll('[data-year]').forEach(function (a) { a.classList.toggle('on', a.dataset.year === val('year')); });
  }

  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('reset', function () { setTimeout(update, 0); });
  document.querySelectorAll('[data-year]').forEach(function (a) {
    a.addEventListener('click', function () {
      $('year').value = a.dataset.year;
      update();
    });
  });

  $('copy').addEventListener('click', function () {
    function fallback() {
      var range = document.createRange(), sel = window.getSelection(), ok = false;
      range.selectNodeContents($('note'));
      sel.removeAllRanges();
      sel.addRange(range);
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      $('copy').textContent = ok ? 'Copied' : 'Selected, now copy';
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText($('note').textContent).then(function () { $('copy').textContent = 'Copied'; }, fallback);
    } else fallback();
  });
  update();
})();
