// Visit planner: local only. Builds a visit request the customer can copy or email; nothing is sent.
(function () {
  document.documentElement.classList.add('js');

  var root = document.querySelector('[data-demo-interaction]');
  var out = document.querySelector('[data-demo-output]');
  if (root && out) {
    var form = root.querySelector('form');
    var mail = document.getElementById('mail');
    var copyBtn = document.getElementById('copy');
    var note = document.getElementById('copy-note');
    var jobs = {
      inspect: 'Free roof inspection',
      hail: 'Hail or storm damage: inspect and document the roof',
      leak: 'Roof leak: find and repair',
      claim: 'Insurance claim: document damage and meet my adjuster on-site',
      install: 'New roof with GAF or Owens Corning materials',
      commercial: 'Commercial roof damage'
    };
    function val(name) {
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : '';
    }
    function build() {
      var job = jobs[form.job.value] || jobs.inspect;
      var day = val('day');
      var part = val('part');
      var where = form.where.value.trim();
      var when = day === 'any day' ? 'Any weekday, ' + part : day + ', ' + part;
      var text =
        'Visit request for ARCM Roofing\n' +
        'Job: ' + job + '\n' +
        'Preferred: ' + when + '\n' +
        'Location: ' + (where || 'to add when the office calls') + '\n\n' +
        'Office hours: to be supplied by ARCM.\n' +
        'This is a preferred time only. The ARCM office confirms the actual visit time with you.\n' +
        'Send to contact@arcminc.com or call (303) 306-8334.';
      out.textContent = text;
      if (mail) {
        mail.href = 'mailto:contact@arcminc.com?subject=' + encodeURIComponent('Visit request: ' + job) +
          '&body=' + encodeURIComponent(text);
      }
      if (note) note.textContent = '';
    }
    form.addEventListener('change', build);
    form.addEventListener('input', build);
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var t = out.textContent;
        var done = function () { note.textContent = 'Copied. Nothing has been sent yet.'; };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(t).then(done, function () { note.textContent = 'Select the text above to copy it.'; });
        } else {
          note.textContent = 'Select the text above to copy it.';
        }
      });
    }
    build();
  }

  // Gentle reveals; skipped entirely when the visitor prefers reduced motion.
  var items = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();
