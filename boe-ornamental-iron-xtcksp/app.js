(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var root = $('[data-demo-interaction]');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.add('js');

  var jobs = {
    fence: {
      tag: 'Wrought iron fencing', title: 'Fencing, made and put up by one shop', ask: 'wrought iron fencing', place: 'a home',
      text: 'We fabricate and install wrought iron fencing for commercial properties, and custom fencing that brings a home to life. It is hand-crafted ornamental work, designed for your job.',
      handy: ['Rough length and height', 'A photo of where it will stand', 'Any pattern you like'],
      pic: ['s-fence', 340, 'Drawing of an iron fence panel with an arched centre']
    },
    rail: {
      tag: 'Custom railings', title: 'A railing designed for your house', ask: 'custom railings', place: 'a home',
      text: 'Custom railings are part of our residential work. We design them, make them in steel or ornamental iron, and install them at your home.',
      handy: ['Where it goes, and how long the run is', 'How many steps, if there are stairs', 'A photo from the bottom looking up'],
      pic: ['s-rail', 260, 'Drawing of an iron stair railing ending in a scroll']
    },
    steel: {
      tag: 'Structural steel', title: 'Steel for the frame, fabricated and installed', ask: 'structural steel', place: 'a business',
      text: 'Structural steel is the first thing on our list of trades, with over 40 years in the business behind it. We fabricate and install it for commercial jobs.',
      handy: ['Your structural drawings', 'The site address', 'When steel is due on site'],
      pic: ['s-steel', 300, 'Drawing of a braced structural steel frame']
    },
    spec: {
      tag: 'Section 5 building components', title: 'Send us the metals section', ask: 'Section 5 building components', place: 'a business',
      text: 'We supply Section 5 building components, from structural steel and miscellaneous metals to wrought iron fencing. One shop can fabricate and install them.',
      handy: ['The Section 5 pages of the spec', 'Drawings that go with them', 'Your bid date'],
      pic: ['s-spec', 280, 'Drawing of a specification sheet showing a steel beam section']
    },
    custom: {
      tag: 'Custom and specialty items', title: 'You imagine it, we produce it', ask: null, place: 'a home',
      text: 'Our team has built anything from flower boxes to curtain rods to park signs. If yours is not on that list, describe it anyway.',
      handy: ['A sketch, however rough', 'The size of the space', 'What it has to hold or hang from'],
      pic: ['s-window', 280, 'Drawing of a window with an iron curtain rod and flower box']
    }
  };
  var now = 'fence';

  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }

  function write() {
    var item = $('#item').value;
    var thing = jobs[now].ask || (item === 'something else' ? 'a custom piece' : item);
    var have = [].map.call(root.querySelectorAll('[name=have]:checked'), function (c) { return c.value; });
    var text = 'Hello Boe Iron,\n\nI’d like a free estimate for ' + thing + ' at ' + root.querySelector('[name=place]:checked').value +
      ' in ' + $('#town').value + '.' + (have.length ? ' I can send ' + list(have) + '.' : '') +
      (now === 'custom' && item === 'something else' ? '\n\nWhat I have in mind:' : '') + '\n\nMy name and phone number:';
    $('[data-demo-output]').textContent = text;
    $('#mail').href = 'mailto:info@boeironinc.com?subject=' + encodeURIComponent('Estimate request: ' + thing) + '&body=' + encodeURIComponent(text);
    $('#status').textContent = 'Nothing is sent from this page.';
  }

  function pick(key, jump) {
    var j = jobs[now = key];
    root.querySelectorAll('[data-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.pick === key)); });
    $('#a-tag').textContent = j.tag;
    $('#a-title').textContent = j.title;
    $('#a-text').textContent = j.text;
    $('#a-handy').replaceChildren.apply($('#a-handy'), j.handy.map(function (t) { var li = document.createElement('li'); li.textContent = t; return li; }));
    var pic = $('#a-pic'), use = pic.querySelector('use');
    pic.setAttribute('viewBox', '0 0 ' + j.pic[1] + ' 320');
    pic.setAttribute('aria-label', j.pic[2]);
    use.setAttribute('href', '#' + j.pic[0]);
    use.setAttribute('width', j.pic[1]);
    $('#item-row').hidden = key !== 'custom';
    root.querySelector('[name=place][value="' + j.place + '"]').checked = true;
    write();
    if (jump) {
      $('#a-title').focus({ preventScroll: true });
      $('#answer').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pick]');
    if (b) pick(b.dataset.pick, true);
  });
  document.querySelectorAll('[data-go]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); pick(a.dataset.go, true); });
  });
  $('#brief').addEventListener('change', write);
  $('#brief').addEventListener('submit', function (e) { e.preventDefault(); });

  $('#copy').addEventListener('click', function () {
    var box = $('[data-demo-output]'), say = function (t) { $('#status').textContent = t; };
    var select = function () {
      var r = document.createRange(); r.selectNodeContents(box);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      say('Message selected. Press copy on your device.');
    };
    if (navigator.clipboard) navigator.clipboard.writeText(box.textContent).then(function () { say('Copied. Paste it into an email or text.'); }, select);
    else select();
  });

  write();

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.spread article, .chad blockquote, .how li, .board').forEach(function (el) { el.classList.add('rise'); io.observe(el); });
  }
})();
