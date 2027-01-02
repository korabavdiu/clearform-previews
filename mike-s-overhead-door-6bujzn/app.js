// Local only: nothing here sends or stores anything.
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  document.documentElement.classList.add('js');

  var menu = $('.menu'), nav = $('#nav');
  menu.hidden = false;
  function setMenu(on) { nav.classList.toggle('on', on); menu.setAttribute('aria-expanded', String(on)); }
  menu.addEventListener('click', function () { setMenu(!nav.classList.contains('on')); });
  nav.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('on')) { setMenu(false); menu.focus(); }
  });

  var faults = {
    spring: { title: "Loud bang, now it won't lift", cap: 'In red: the springs above the door.',
      steps: ["Stop. Don't lift the door or press the opener again.", 'Keep children, pets and cars away from it.', "If it's stuck open, stay out from under it. Don't pull the release cord.", 'Leave the springs and cables alone. They are under heavy tension.'],
      say: "I heard a loud bang and my garage door won't lift. I think it's a spring." },
    cable: { title: 'A cable is loose or hanging', cap: 'In red: the lift cables, one on each side.',
      steps: ["Stop using the door, even if it still moves.", "Don't touch the cable or the bracket at the bottom of the door.", "If the door is open, keep everyone out from under it.", 'Take a photo from a few steps back.'],
      say: 'A cable on my garage door has come loose. I have stopped using the door.' },
    track: { title: "It's crooked or off its track", cap: 'In red: the tracks and the rollers that run in them.',
      steps: ["Stop the door where it is. Don't run the opener.", "Don't push it back or pull on the track.", 'Move people and pets well clear. Leave a car where it is if it sits under the door.', 'Take a photo of the crooked side from a safe distance.'],
      say: 'My garage door is crooked and looks like it has come off its track.' },
    opener: { title: "The opener won't move it", cap: 'In red: the opener and its rail.',
      steps: ['Heard a bang, or see a loose cable? Stop here and call.', 'Check that the opener is plugged in and its breaker is on. Reset a tripped breaker once only.', 'Look for anything blocking the two small sensors near the floor.', "Try the wall button once. If it still won't go, leave it."],
      say: "My garage door opener won't move the door. I have checked the power and the floor sensors." },
    shop: { title: 'A door at my business is stuck', cap: 'In red: the door. Yours may be taller or built differently.',
      steps: ['Stop using the controls and tell everyone on shift.', 'Block off the bay on both sides, forklifts included.', 'Send deliveries and staff through another door.', "Note which door it is and what it's holding up."],
      say: 'A commercial overhead door at my business is stuck. The bay is blocked off.' },
    'new': { title: 'Getting ready for a new door', cap: 'In red: the part you would be replacing.',
      steps: ['Take one photo from the driveway and one from inside.', 'Count the openings: one-car, two-car or both.', "Measure each opening's width and height from the floor, if it's easy to reach.", 'Decide whether you want a new opener too.'],
      say: "I'd like a quote for a new garage door at my home. I have photos and the opening size." }
  };
  var town = $('#town');

  function current() { return document.querySelector('input[name=fault]:checked').value; }
  function message() { return faults[current()].say + ' The door is in ' + (town.value || '[your town]') + '.'; }
  function paintMessage() {
    $('#msg').textContent = message();
    $('#mail').href = 'mailto:mikesoverhead@gmail.com?subject=' + encodeURIComponent('Garage door: ' + faults[current()].title) + '&body=' + encodeURIComponent(message());
    $('#copied').textContent = '';
    document.querySelectorAll('.door a').forEach(function (a) {
      if (a.dataset.town === town.value) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function paint() {
    var f = faults[current()];
    $('#s-h').textContent = f.title;
    $('#s-l').replaceChildren.apply($('#s-l'), f.steps.map(function (t) { var li = document.createElement('li'); li.textContent = t; return li; }));
    $('#cap').textContent = f.cap;
    $('.inside').dataset.part = current();
    paintMessage();
  }
  document.querySelectorAll('input[name=fault]').forEach(function (r) { r.addEventListener('change', paint); });
  town.addEventListener('change', paintMessage);
  document.querySelectorAll('.door a').forEach(function (a) {
    a.addEventListener('click', function () { town.value = a.dataset.town; paintMessage(); });
  });
  $('#copy').addEventListener('click', function () {
    var done = function () { $('#copied').textContent = 'Copied. Paste it into a text or email.'; };
    var pick = function () {
      var r = document.createRange(); r.selectNodeContents($('#msg'));
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      $('#copied').textContent = 'The words are selected. Copy them from your keyboard or menu.';
    };
    if (navigator.clipboard) navigator.clipboard.writeText(message()).then(done, pick); else pick();
  });
  paint();

  // The four doors rise once when they come into view. Their resting state is always visible.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        e.target.animate([{ transform: 'translateY(60px)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
      });
    }, { threshold: 0.2 });
    document.querySelectorAll('.lift .leaf').forEach(function (l) { io.observe(l); });
  }
})();
