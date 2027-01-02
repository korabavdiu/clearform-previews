// Everything here runs on the page. Nothing is sent anywhere.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var PX_PER_MILE = 5.48, CX = 900, CY = 350;
  var map = $('map'), miles = $('miles'), job = $('job'), place = $('place');
  var trees = [];

  // Scatter canopies over land, skipping water (fixed seed, so the map never changes).
  (function plant() {
    var seed = 2013;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var waters = ['gulf', 'lake', 'maurepas'].map($), river = $('river'), g = $('trees');
    var frag = document.createDocumentFragment();
    river.style.strokeWidth = '40px';
    var spots = [];
    for (var i = 0; i < 2600 && spots.length < 520; i++) {
      var x = 420 + rnd() * 1330, y = -110 + rnd() * 960, r = 5 + rnd() * 8;
      if (Math.hypot(x - CX, y - CY) < 34 || (x > 895 && x < 1075 && y > 285 && y < 335)) continue;
      if (x > 1000 && x < 1150 && y > 536 && y < 568) continue;
      var pts = [[0, 0], [16, 0], [-16, 0], [0, 16], [0, -16]].map(function (d) { var p = map.createSVGPoint(); p.x = x + d[0]; p.y = y + d[1]; return p; });
      if (waters.some(function (w) { return pts.some(function (p) { return w.isPointInFill(p); }); })) continue;
      if (river.isPointInStroke(pts[0])) continue;
      if (spots.some(function (s) { return Math.hypot(s.x - x, s.y - y) < s.r + r + 5; })) continue;
      spots.push({ x: x, y: y, r: r });
    }
    river.style.strokeWidth = '';
    spots.forEach(function (s) {
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', s.x.toFixed(1)); c.setAttribute('cy', s.y.toFixed(1)); c.setAttribute('r', s.r.toFixed(1));
      c.setAttribute('class', 'tr' + (s.y < 70 ? ' north' : '') + (s.x < 720 ? ' west' : ''));
      frag.appendChild(c);
      trees.push({ el: c, d: Math.hypot(s.x - CX, s.y - CY) / PX_PER_MILE });
    });
    g.appendChild(frag);
  })();

  function update() {
    var m = Number(miles.value), town = place.value.trim();
    var j = job.value, jl = j.charAt(0).toLowerCase() + j.slice(1);
    var dist = m === 0 ? 'in Baton Rouge' : m >= 80 ? '80 miles or more out' : 'about ' + m + ' miles out';
    var head = (town ? town + ', ' + dist : dist.charAt(0).toUpperCase() + dist.slice(1)) + ', ' + jl;
    $('a-head').textContent = head.replace(/\.$/, '') + '.';
    $('a-next').textContent = m >= 80
      ? 'That is a long way from our pin. Call and ask before you rule us out.'
      : 'We serve southeast Louisiana. Call to confirm we can reach you.';
    miles.setAttribute('aria-valuetext', dist);
    $('reach').setAttribute('r', Math.max(m * PX_PER_MILE, 14));
    $('reach').style.r = Math.max(m * PX_PER_MILE, 14) + 'px';
    trees.forEach(function (t) { t.el.classList.toggle('in', t.d <= m); });
    var where = m === 0 ? 'in or right by Baton Rouge' : (m >= 80 ? '80 miles or more' : 'about ' + m + ' miles') + ' from Baton Rouge';
    var msg = 'Hello Neil,\n\nI would like an assessment for: ' + jl + '\nThe tree is ' + (town ? 'in ' + town + ', ' : '') + where + '.\n\nCan you get to me? My phone number is: ';
    $('msg').textContent = msg;
    $('mail').href = 'mailto:neilgibbs@diversifiedtreeco.com?subject=' + encodeURIComponent('Tree assessment: ' + jl) + '&body=' + encodeURIComponent(msg);
    $('copied').textContent = '';
  }
  [miles, job, place].forEach(function (el) { el.addEventListener('input', update); el.addEventListener('change', update); });
  $('check').addEventListener('submit', function (e) { e.preventDefault(); update(); });

  // Pointing at the map sets the same distance.
  map.parentNode.addEventListener('click', function (e) {
    var p = map.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    p = p.matrixTransform(map.getScreenCTM().inverse());
    miles.value = Math.min(80, Math.round(Math.hypot(p.x - CX, p.y - CY) / PX_PER_MILE / 5) * 5);
    update();
  });

  $('copy').addEventListener('click', function () {
    var done = function () { $('copied').textContent = 'Copied'; };
    var select = function () {
      var r = document.createRange(); r.selectNodeContents($('msg'));
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      if (document.execCommand('copy')) done(); else $('copied').textContent = 'Text selected, copy it from here';
    };
    if (navigator.clipboard) navigator.clipboard.writeText($('msg').textContent).then(done, select); else select();
  });

  // Mark the current hour, Baton Rouge time.
  function clock() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'long', hour: 'numeric', minute: '2-digit', hour12: false, hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var h = Number(parts.hour) % 24, days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    var bar = $('week').children[days.indexOf(parts.weekday)].querySelector('i');
    document.querySelectorAll('#week b').forEach(function (b) { b.remove(); });
    var b = document.createElement('b'); b.style.left = (h / 24 * 100) + '%'; bar.appendChild(b);
    $('now').textContent = 'It is ' + (h % 12 || 12) + ':' + parts.minute + (h < 12 ? ' am' : ' pm') + ' on ' + parts.weekday + ' in Baton Rouge. We are open.';
  }
  clock(); setInterval(clock, 30000);
  update();
})();
