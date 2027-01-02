(function () {
  'use strict';
  var EMAIL = 'dann8334@gmail.com';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('planner'), sum = $('sum'), msg = $('msg'), copy = $('copy'), mail = $('mail'), said = $('said');

  function picked(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }
  function jobInSentence(job) {
    if (job === 'Something else') return 'a job that is not on your list';
    return job.indexOf('TV') === 0 ? job : job.toLowerCase();
  }

  function write() {
    var job = picked('job'), slot = picked('slot');
    var what = $('f-what').value.trim(), where = $('f-where').value.trim(), name = $('f-name').value.trim();
    said.textContent = '';
    document.querySelectorAll('.wall a').forEach(function (a) { a.classList.toggle('on', a.dataset.job === job); });
    if (!job && !slot) return;

    var heading = job && slot ? job + ', ' + slot : job ? job + '. Now pick a time' : slot + '. Now pick a job';
    if (sum.textContent !== heading) sum.textContent = heading;

    var lines = ['Hello,', 'I would like a visit and a free estimate' + (job ? ' for ' + jobInSentence(job) : '') + ' in Phoenix' + (where ? ', near ' + where : '') + '.'];
    if (what) lines.push('About the job: ' + what);
    if (slot) lines.push('The time that suits me best is ' + slot + '.');
    lines.push('I know this slot is not booked until you confirm it. Please reply with a time that works and your working hours.');
    lines.push('Thank you' + (name ? ',\n' + name : '.'));
    msg.textContent = lines.join('\n\n');

    copy.disabled = !(job && slot);
    mail.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Visit request' + (job ? ': ' + job : '')) + '&body=' + encodeURIComponent(msg.textContent);
  }

  form.addEventListener('change', write);
  form.addEventListener('input', write);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  // Any job on the wall or in the list preselects that job in the planner.
  document.querySelectorAll('a[data-job]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = form.querySelector('input[name="job"][value="' + a.dataset.job + '"]');
      if (r) { r.checked = true; write(); }
    });
  });

  function selectMessage() {
    var range = document.createRange();
    range.selectNodeContents(msg);
    var s = getSelection();
    s.removeAllRanges();
    s.addRange(range);
    said.textContent = 'The text is selected. Copy it, then paste it into an email to ' + EMAIL + '.';
  }
  copy.addEventListener('click', function () {
    if (!navigator.clipboard) return selectMessage();
    navigator.clipboard.writeText(msg.textContent).then(function () {
      said.textContent = 'Copied. Paste it into an email to ' + EMAIL + '.';
    }, selectMessage);
  });

  // Reveal moves position only, so nothing is ever hidden if it does not run.
  if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    });
    document.querySelectorAll('.layer, .proof dl div, .area svg').forEach(function (el) { el.classList.add('rise'); io.observe(el); });
  }
})();
