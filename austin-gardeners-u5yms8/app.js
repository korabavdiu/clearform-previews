// Visit planner. Runs on the page only: nothing is stored or sent.
(function () {
  var form = document.querySelector('[data-demo-interaction]');
  var out = document.querySelector('[data-demo-output]');
  var said = document.getElementById('said');
  var words = {
    kitchen: 'an outdoor kitchen', pergola: 'a pergola or patio cover', stone: 'stone and concrete work',
    turf: 'turf installation', pool: 'pool work', planting: 'landscaping', lights: 'landscape lighting',
    water: 'an irrigation system', design: 'a 2-D design'
  };
  function list(a) {
    return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }
  function picked(name) {
    return Array.prototype.map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (i) { return i.value; });
  }
  function box(job) { return form.querySelector('input[value="' + job + '"]'); }
  function write() {
    var jobs = picked('job'), day = picked('day')[0], half = picked('half')[0];
    form.querySelectorAll('.z').forEach(function (z) { z.classList.toggle('on', jobs.indexOf(z.dataset.job) > -1); });
    var when = day ? 'a ' + day + (half ? ' ' + half : ', morning or afternoon') : (half ? 'any weekday ' + half : 'any weekday');
    out.textContent = 'To: austingardeners@gmail.com\n\nHello Austin Gardeners,\n\nI would like a free estimate for ' +
      (jobs.length ? list(jobs.map(function (j) { return words[j]; })) : 'my backyard') +
      '. The time that suits me is ' + when + '.\n\nPlease confirm the slot and tell me your office hours. I know the visit is not booked until your office confirms it.\n\nName:\nPhone:\nAddress of the yard:';
  }
  form.addEventListener('change', write);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.querySelectorAll('.z').forEach(function (z) {
    z.addEventListener('click', function () { var b = box(z.dataset.job); b.checked = !b.checked; write(); });
  });
  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { box(a.dataset.pick).checked = true; write(); });
  });
  document.getElementById('copy').addEventListener('click', function () {
    function select() {
      var r = document.createRange(); r.selectNodeContents(out);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* keep the selection */ }
      said.textContent = ok ? 'Copied. Paste it into an email to us.' : 'The request is selected. Copy it from here.';
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(out.textContent).then(function () { said.textContent = 'Copied. Paste it into an email to us.'; }, select);
    } else select();
  });
  write();

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    });
    document.querySelectorAll('.pool svg, .area svg, .huge, .steps b').forEach(function (el) { el.classList.add('rise'); io.observe(el); });
  }
})();
