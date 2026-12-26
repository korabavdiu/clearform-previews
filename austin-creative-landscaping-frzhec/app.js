// Everything here runs on the page. Nothing is sent or stored.
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- the map: contour lines traced from a height field ---------- */
  var W = 1440, H = 760;
  function riverY(x) { return 130 + 0.105 * x + 46 * (1 - x / 1700) * Math.sin(x / 92) + 12 * Math.sin(x / 39); }
  var hills = [[90, 40, 95, 1], [250, 330, 120, 1.1], [330, 60, 90, .8], [470, 400, 110, .9], [560, 70, 100, 1], [690, 340, 100, .85], [60, 420, 110, .9], [760, 80, 80, .5], [180, 560, 130, .8], [400, 620, 130, .7]];
  function height(x, y) {
    var h = .25 + .12 * Math.sin(x / 57 + y / 83) + .1 * Math.sin(y / 41 - x / 97);
    hills.forEach(function (p) { var dx = x - p[0], dy = y - p[1]; h += p[3] * Math.exp(-(dx * dx + dy * dy) / (2 * p[2] * p[2])); });
    var d = y - riverY(x);
    h *= 1 - .92 * Math.exp(-d * d / 3200);                       // the river cuts a valley
    return h / (1 + Math.exp((x - 860 - 40 * Math.sin(y / 70)) / 48)); // hills stop where the city starts
  }
  function trace(levels, step) {
    var cols = Math.ceil(900 / step) + 6, rows = Math.ceil(H / step) + 1, g = [], d = '', i, j;
    for (j = 0; j <= rows; j++) { g[j] = []; for (i = 0; i <= cols; i++) g[j][i] = height(i * step, j * step); }
    levels.forEach(function (L) {
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
        var c = [g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]], x = i * step, y = j * step, pts = [];
        var corner = [[x, y], [x + step, y], [x + step, y + step], [x, y + step]];
        for (var k = 0; k < 4; k++) {
          var a = c[k], b = c[(k + 1) % 4];
          if ((a > L) !== (b > L)) { var t = (L - a) / (b - a), p = corner[k], q = corner[(k + 1) % 4]; pts.push((p[0] + (q[0] - p[0]) * t).toFixed(1) + ' ' + (p[1] + (q[1] - p[1]) * t).toFixed(1)); }
        }
        for (k = 0; k + 1 < pts.length; k += 2) d += 'M' + pts[k] + 'L' + pts[k + 1];
      }
    });
    return d;
  }
  var minor = [], major = [];
  for (var n = 1; n < 20; n++) (n % 4 === 0 ? major : minor).push(n * .085);
  $('#contours').setAttribute('d', trace(minor, 8));
  $('#contours-major').setAttribute('d', trace(major, 8));
  var river = '', bank = '';
  for (var x = -20; x <= W + 20; x += 10) { river += (river ? 'L' : 'M') + x + ' ' + riverY(x).toFixed(1); if (x >= 840) bank += 'L' + x + ' ' + riverY(x).toFixed(1); }
  $('#river').setAttribute('d', river);
  $('#cp-south').setAttribute('d', 'M840 760' + bank + 'L1460 760Z');
  $('#cp-north').setAttribute('d', 'M840 -20' + bank + 'L1460 -20Z');
  // city blocks, tilted the way Austin's streets are
  var streets = '', ang = 18 * Math.PI / 180, cx = 1150, cy = 280;
  function pt(u, v) { return (cx + u * Math.cos(ang) - v * Math.sin(ang)).toFixed(1) + ' ' + (cy + u * Math.sin(ang) + v * Math.cos(ang)).toFixed(1); }
  for (var u = -420; u <= 420; u += 30) streets += 'M' + pt(u, -420) + 'L' + pt(u, 420);
  for (var v = -420; v <= 420; v += 46) streets += 'M' + pt(-420, v) + 'L' + pt(420, v);
  $('#grid-south').setAttribute('d', streets);
  $('#grid-north').setAttribute('d', streets);

  /* ---------- coverage check ---------- */
  var hero = $('.hero'), out = $('[data-demo-output]'), zones = [].slice.call(document.querySelectorAll('.zone')), place = '';
  function answer(title, text, href, link) {
    out.textContent = '';
    var s = document.createElement('strong'), t = document.createElement('span'), a = document.createElement('a');
    s.textContent = title; t.textContent = text + ' '; a.href = href; a.textContent = link;
    out.append(s, t, a);
  }
  function setPlace(area, typed) {
    zones.forEach(function (z) { z.setAttribute('aria-pressed', String(z.dataset.area === area)); });
    hero.dataset.zone = area === 'South Austin' ? 'south' : area ? 'hill' : '';
    place = area || typed;
    if (area) answer(area.charAt(0).toUpperCase() + area.slice(1) + ' is covered.','Next, mark what you want and we’ll walk it with you.', '#plan', 'Start the plan');
    else answer('Ask us about ' + typed + '.', 'We work across South Austin and the Hill Country. Email the address to confirm.', 'mailto:aclscaping@gmail.com', 'aclscaping@gmail.com');
    write();
  }
  zones.forEach(function (z) { z.addEventListener('click', function () { $('#place').value = z.textContent; setPlace(z.dataset.area); }); });
  $('#area-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#place').value.trim().replace(/\s+/g, ' ');
    if (!v) { out.textContent = ''; var s = document.createElement('strong'); s.textContent = 'Type a town or ZIP first.'; out.append(s); $('#place').focus(); return; }
    // Only the two places the business names count as covered. No guessed town or ZIP list.
    if (/\bsouth austin\b/i.test(v)) setPlace('South Austin');
    else if (/\bhill country\b/i.test(v)) setPlace('the Hill Country');
    else setPlace('', v);
  });

  /* ---------- plan sketch and message ---------- */
  var FEATURES = ['Native plants', 'Hill Country stone', 'Custom gabion', 'Cor-Ten steel', 'Pergolas', 'Outdoor kitchens', 'Irrigation', 'Landscape lighting', 'Pool-scaping', 'Artificial turf', 'Custom planters', 'Patios & decks'];
  var on = { 'Native plants': 1, 'Hill Country stone': 1, 'Custom gabion': 1 }, chips = $('#chips');
  function draw() { document.querySelectorAll('#yard [data-f]').forEach(function (g) { g.classList.toggle('on', !!on[g.dataset.f]); }); }
  function inText(f) { return /^(Hill|Cor-Ten)/.test(f) ? f : f.charAt(0).toLowerCase() + f.slice(1).replace('&', 'and'); }
  function write() {
    var l = FEATURES.filter(function (f) { return on[f]; }).map(inText);
    var list = l.length > 1 ? l.slice(0, -1).join(', ') + (l.length > 2 ? ', and ' : ' and ') + l[l.length - 1] : l[0];
    $('#message').textContent = 'Hi Abe, I’d like to book a free consultation.\n' +
      (place ? 'The property is in ' + place + '.\n' : '') +
      (list ? 'I’m thinking about ' + list + '.\n' : 'I’m not sure what I want yet.\n') + 'Address:\nGood days for a walk:';
    $('#copied').textContent = '';
  }
  FEATURES.forEach(function (f) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = f; b.setAttribute('aria-pressed', String(!!on[f]));
    b.addEventListener('click', function () { if (on[f]) delete on[f]; else on[f] = 1; b.setAttribute('aria-pressed', String(!!on[f])); draw(); write(); });
    chips.append(b);
  });
  $('#copy').addEventListener('click', function () {
    var m = $('#message'), done = function () { $('#copied').textContent = 'Copied'; };
    var pick = function () { var r = document.createRange(); r.selectNodeContents(m); var s = getSelection(); s.removeAllRanges(); s.addRange(r); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* selection stays for a manual copy */ } $('#copied').textContent = ok ? 'Copied' : 'Selected, now copy it'; };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(m.textContent).then(done, pick); else pick();
  });
  draw(); write();})();
