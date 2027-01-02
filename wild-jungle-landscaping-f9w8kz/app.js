// Local only: nothing here sends or stores anything.
(function () {
  var d = document, $ = function (s) { return d.querySelector(s); }, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); };
  d.documentElement.classList.add('js');
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  // name, what the business does there, matching entry from its own job list
  var parts = {
    driveway: ['Paver driveway and walkway', 'Masonry work: paver driveways and the walkways that lead off them.', 'Chandler: ‘Slate’ paver driveway and walkway'],
    irrigation: ['Irrigation and WiFi timer', 'Irrigation systems that feed the plants and garden, plus WiFi sprinkler timers.', 'Cave Creek: irrigation system'],
    gazebo: ['Gazebo and patio', 'A paver patio or a full outdoor living area, with the fence and turf around it.', 'Phoenix: gazebo, fence, turf and pavers'],
    pool: ['Pool patio', 'The patio around the pool, laid as part of our masonry work.', 'Chandler: pool patio'],
    lighting: ['Outdoor lighting', 'Lighting that starts from a clear vision for your outdoor space.', 'Cave Creek: turf, irrigation, plants, pavers and lighting'],
    turf: ['Synthetic turf', 'Synthetic grass turf, on its own or next to new pavers.', 'Phoenix: gazebo, fence, turf and pavers'],
    green: ['Putting green', 'A synthetic turf putting green in your own yard.', 'Closest listed job is in Phoenix: gazebo, fence, turf and pavers'],
    garden: ['Garden and lawn', 'Planting and lawn care, including bare spots. One-time or ongoing.', 'Cave Creek: turf, irrigation, plants, pavers and lighting'],
    wall: ['Retaining wall', 'Masonry retaining walls that hold back a raised part of the yard.', 'No single job listed yet. Ask us about walls when you call.'],
    tree: ['Tree trimming', 'Tree trimming and leaf removal, as one visit or ongoing upkeep.', 'No single job listed yet. Ask us about trees when you call.']
  };
  var order = Object.keys(parts), current = 'irrigation', added = [];
  var scroller = $('#scroller'), add = $('#add');

  function message() {
    var list = (added.length ? added : [current]).map(function (k) { return parts[k][0]; });
    var out = ["Hi, I'd like to schedule an estimate.", 'Work: ' + list.join('; '), 'City: ' + $('#city').value];
    var n = $('#nm').value.trim(), p = $('#ph').value.trim(), t = $('#nt').value.trim();
    if (t) out.push('There now: ' + t);
    if (n) out.push('Name: ' + n);
    if (p) out.push('Call me on: ' + p);
    return out.join('\n');
  }
  function paint() {
    var p = parts[current], on = added.indexOf(current) > -1;
    $('#p-name').textContent = p[0]; $('#p-does').textContent = p[1]; $('#p-job').textContent = p[2];
    $$('.flag').forEach(function (f) {
      var k = f.dataset.part;
      if (k === current) f.setAttribute('aria-current', 'true'); else f.removeAttribute('aria-current');
      f.toggleAttribute('data-added', added.indexOf(k) > -1);
      f.setAttribute('aria-label', f.textContent + (added.indexOf(k) > -1 ? ', added to request' : ''));
    });
    $$('.z').forEach(function (z) { z.classList.toggle('on', z.dataset.z === current); });
    $$('.poles path').forEach(function (z) { z.classList.toggle('on', z.dataset.p === current); });
    add.setAttribute('aria-pressed', on);
    add.textContent = on ? 'Remove from my request' : 'Add to my request';
    $('#cnt').textContent = added.length ? added.length + (added.length === 1 ? ' part' : ' parts') + ' in your request' : 'Nothing added yet';
    text();
  }
  function text() {
    var m = message();
    $$('[data-msg]').forEach(function (e) { e.textContent = m; });
    $$('[data-said]').forEach(function (e) { e.textContent = ''; });
  }
  function centre(smooth) {
    var f = $('.flag[data-part=' + current + ']');
    if (scroller.scrollWidth > scroller.clientWidth)
      scroller.scrollTo({ left: f.offsetLeft - scroller.clientWidth / 2 + 40, behavior: smooth && !still.matches ? 'smooth' : 'auto' });
  }
  function select(k, reveal) {
    current = k; paint(); centre(true);
    if (reveal) $('.part').scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });
  }

  $$('.flag').forEach(function (f) { f.addEventListener('click', function () { select(f.dataset.part, true); }); });
  $$('[data-go]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); select(a.dataset.go, false);
      $('.flag[data-part=' + a.dataset.go + ']').focus({ preventScroll: true });
      $('.tool').scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
    });
  });
  add.addEventListener('click', function () {
    var i = added.indexOf(current);
    if (i > -1) added.splice(i, 1); else added.push(current);
    paint();
  });
  $('#next').addEventListener('click', function () { select(order[(order.indexOf(current) + 1) % order.length], false); });
  $('#city').addEventListener('change', text);
  ['#nm', '#ph', '#nt'].forEach(function (s) { $(s).addEventListener('input', text); });
  $('#form').addEventListener('submit', function (e) { e.preventDefault(); });

  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var root = b.closest('.msg') || b.closest('form'), pre = root.querySelector('[data-msg]'), said = root.querySelector('[data-said]');
      var ok = function () { said.textContent = 'Copied. Paste it into an email or a text.'; };
      var pick = function () {
        var r = d.createRange(); r.selectNodeContents(pre);
        var s = getSelection(); s.removeAllRanges(); s.addRange(r);
        var done = false; try { done = d.execCommand('copy'); } catch (e) { /* selection stays for manual copy */ }
        if (done) ok(); else said.textContent = 'The text is selected. Press copy on your device.';
      };
      if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(pre.textContent).then(ok, pick); else pick();
    });
  });

  paint(); centre(false);

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rise').forEach(function (e) { io.observe(e); });
    // phone action bar: only once the opening and before the contact block
    var seen = {}, bar = $('#bar');
    var bo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.className] = e.isIntersecting; });
      bar.classList.toggle('show', !seen.opening && !seen.contact);
    });
    bo.observe($('.opening')); bo.observe($('.contact'));
  } else $$('.rise').forEach(function (e) { e.classList.add('in'); });
})();
