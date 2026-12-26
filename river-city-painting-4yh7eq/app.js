// Visit planner. Runs only in this page: nothing is stored or sent.
(function () {
  var form = document.getElementById('planner');
  var street = document.getElementById('street');
  var msg = document.getElementById('msg');
  var cap = document.getElementById('cap');
  var note = document.getElementById('note');
  var noteText = note.textContent;
  var jobs = {
    interior: ['interior painting', 'interior walls and ceilings'],
    exterior: ['exterior painting', 'siding and trim'],
    cabinets: ['cabinet painting', 'kitchen cabinets'],
    drywall: ['drywall repair', 'the damaged patch of drywall'],
    doors: ['door painting', 'the house door and the shop door'],
    fence: ['fence painting', 'the fence'],
    deck: ['deck painting', 'the deck and its railing'],
    commercial: ['commercial painting', 'the stucco shop']
  };

  function value(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function write() {
    var job = value('job'), day = value('day'), half = value('half');
    var zip = form.zip.value.replace(/\D/g, '');
    if (form.zip.value !== zip) form.zip.value = zip;
    var when;
    if (day && half) when = day + ' ' + half + ' suits me best.';
    else if (day) when = day + ' suits me best, morning or afternoon.';
    else if (half) when = 'Any weekday ' + half + ' works.';
    else when = 'Any weekday works, morning or afternoon.';
    msg.textContent = 'Hello River City Painting, I would like a quote visit for ' + jobs[job][0] + '. ' + when +
      (zip.length === 5 ? ' The property is in ZIP code ' + zip + '.' : '') +
      ' Please confirm a slot that fits your office hours.';
    cap.textContent = 'In pink: ' + jobs[job][1];
    street.setAttribute('data-on', job);
    note.textContent = noteText;
  }

  form.addEventListener('input', write);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  // The drawing is a shortcut for pointer users; the radio buttons do the same job for everyone.
  street.addEventListener('click', function (e) {
    var g = e.target.closest('[data-s]');
    if (!g) return;
    form.querySelector('input[name="job"][value="' + g.getAttribute('data-s') + '"]').checked = true;
    write();
  });

  function selectText() {
    var r = document.createRange();
    r.selectNodeContents(msg);
    var s = window.getSelection();
    s.removeAllRanges();
    s.addRange(r);
  }
  document.getElementById('copy').addEventListener('click', function () {
    var manual = function () { selectText(); note.textContent = 'Your request is selected. Copy it from here.'; };
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(msg.textContent).then(function () {
      note.textContent = 'Copied. Paste it into an email or text, or read it out when you call 210-800-4324.';
    }, manual);
  });
  write();

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.remove('wait'); io.unobserve(x.target); } });
    });
    document.querySelectorAll('.coats li').forEach(function (li) { li.classList.add('wait'); io.observe(li); });
  }
})();
