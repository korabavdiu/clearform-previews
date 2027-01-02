// Visit planner: everything stays on the page, nothing is sent.
(function () {
  var scene = document.querySelector('.opening');
  var form = document.getElementById('plan');
  var msg = document.getElementById('msg');
  var tag = document.getElementById('tag');
  var day = document.getElementById('day');
  var part = document.getElementById('part');
  var ADDRESS = '3544 AL Hwy 157';
  var JOBS = {
    liner: { tag: 'Liner', ask: 'I would like a visit at my pool about a liner change, with a free estimate.' },
    remodel: { tag: 'New shape', ask: 'I would like a visit at my pool about remodeling, with a free estimate.' },
    clean: { tag: 'Cleanup', ask: 'I would like a visit at my pool for a cleanup.' },
    maintain: { tag: 'Upkeep', ask: 'I would like a visit at my pool about regular maintenance.' },
    parts: { tag: 'Pump and filter', store: true, ask: 'I plan to come to the store at ' + ADDRESS + ' for pool parts.' },
    chemicals: { tag: 'Chemicals', store: true, ask: 'I plan to come to the store at ' + ADDRESS + ' for pool chemicals.' }
  };

  function when() {
    var d = day.value, p = part.value;
    if (!d && !p) return 'Any day suits me.';
    if (!d) return 'Any ' + p + ' suits me.';
    return d + (p ? ' ' + p : '') + ' suits me best.';
  }
  function update() {
    var key = form.elements.job.value, job = JOBS[key];
    scene.dataset.job = key;
    tag.textContent = job.tag;
    msg.textContent = 'Hello, ' + job.ask + ' ' + when() + ' ' +
      (job.store ? 'Please confirm you are open then.' : 'Please confirm the day and time.');
  }
  form.addEventListener('change', update);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () {
      var input = form.querySelector('input[value="' + a.dataset.pick + '"]');
      input.checked = true;
      update();
      input.focus({ preventScroll: true });
    });
  });

  function copier(id, source) {
    var b = document.getElementById(id), label = b.textContent, t;
    b.addEventListener('click', function () {
      var el = document.getElementById(source);
      function say(s) { b.textContent = s; clearTimeout(t); t = setTimeout(function () { b.textContent = label; }, 2500); }
      function select() {
        var r = document.createRange(), s = getSelection();
        r.selectNodeContents(el); s.removeAllRanges(); s.addRange(r);
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { /* text stays selected */ }
        say(ok ? 'Copied' : 'Selected, now copy it');
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(el.innerText).then(function () { say('Copied'); }, select);
      else select();
    });
  }
  copier('copy', 'msg');
  copier('copyaddr', 'addr');
  // A link such as index.html?job=parts opens with that job already chosen.
  var asked = new URLSearchParams(location.search).get('job');
  if (asked && Object.prototype.hasOwnProperty.call(JOBS, asked)) form.elements.job.value = asked;
  update();

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.ends > div, .liners > svg, .steps ol, .proof > svg, .find > svg').forEach(function (el) { el.classList.add('rise'); io.observe(el); });
  }
})();
