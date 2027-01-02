(function () {
  'use strict';
  var form = document.getElementById('planner');
  var note = document.getElementById('note');
  var claimBox = document.getElementById('f-claim');
  var plansBox = document.getElementById('f-plans');
  var copied = document.getElementById('copied');

  var JOBS = {
    storm: 'storm damage to my roof', repair: 'a roof repair', reroof: 're-roofing my house', siding: 'siding',
    wrap: 'wrapping my house in stone or brick instead of siding', fireplace: 'a fireplace', chimney: 'a chimney', patio: 'a patio',
    story: 'adding a story to a single-level building', room: 'adding a room', basement: 'finishing my basement', kitchen: 'a kitchen or bathroom remodel'
  };
  var CLAIM = {
    filed: 'I have filed an insurance claim, so please plan to work with the claims adjustor.',
    notyet: 'I have not filed an insurance claim yet and would like to talk about it.',
    none: 'I am not using insurance for this job.'
  };
  var PLANS = {
    mine: 'I already have plans for you to work from.',
    yours: 'I would like you to create the design.',
    both: 'I have some plans and would like your design ideas too.'
  };

  function picked(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function isRoof(job) {
    return !job || !!form.querySelector('[data-group="roof"] input[value="' + job + '"]');
  }
  function write() {
    var job = picked('job'), slot = picked('slot'), roof = isRoof(job);
    claimBox.hidden = !roof;
    plansBox.hidden = roof;
    var extra = roof ? CLAIM[picked('claim')] : PLANS[picked('plans')];
    var ask = job ? 'I would like a free estimate for ' + JOBS[job] + '.' : 'I would like a free estimate. (Pick a job above.)';
    var when = slot ? slot + ' suits me best.' : '';
    note.textContent = 'Hello MountainTop Construction,\n\n' +
      [ask, extra, when].filter(Boolean).join(' ') +
      '\n\nPlease confirm the slot and tell me your office hours. I know the visit is not booked until your office confirms it.' +
      '\n\nName:\nPhone:\nAddress:';
    copied.textContent = '';
  }
  form.addEventListener('change', write);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  document.querySelectorAll('a[data-job]').forEach(function (a) {
    a.addEventListener('click', function () {
      form.querySelector('input[name="job"][value="' + a.dataset.job + '"]').checked = true;
      write();
    });
  });

  function selectNote() {
    var r = document.createRange();
    r.selectNodeContents(note);
    var s = window.getSelection();
    s.removeAllRanges();
    s.addRange(r);
  }
  document.getElementById('copy').addEventListener('click', function () {
    function ok() { copied.textContent = 'Copied. Paste it into your email.'; }
    function manual() {
      selectNote();
      var done = false;
      try { done = document.execCommand('copy'); } catch (e) { done = false; }
      if (done) ok(); else copied.textContent = 'The text is selected. Copy it from here.';
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(note.textContent).then(ok, manual);
    else manual();
  });
  write();

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.shape svg, .five, .area svg').forEach(function (el) {
      el.setAttribute('data-rise', '');
      io.observe(el);
    });
  }
})();
