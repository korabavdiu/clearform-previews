(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var PHONE = '615.800.4355';
  var EMAIL = 'info@nashvilleroofingco.com';
  var SIGNS = {
    stain: {
      title: 'Stain or drip on a ceiling', service: 'Roof repair',
      means: 'Water is getting past the roof somewhere above, often at flashing, a vent boot or a damaged shingle. The wet spot inside is not always right under the leak.',
      check: 'Put a bucket down and move anything valuable. Photograph the stain each day to see if it grows. If you can reach the attic safely, look with a torch. Stay off the roof.',
      say: 'I have a water stain on my ceiling and I would like someone to inspect the roof and tell me whether a repair will fix it.'
    },
    wind: {
      title: 'Shingles missing after wind', service: 'Storm restoration',
      means: 'Wind has broken the seal on some shingles or torn them away, which leaves the layer underneath open to the next rain.',
      check: 'From the ground, photograph the bare patches. Keep any shingle pieces you find in the yard. Write down the date of the storm.',
      say: 'We had a storm on [date] and I can see shingles missing from the ground. Can you come out, document the damage and tell me what you find?'
    },
    hail: {
      title: 'Hail dents on gutters or vents', service: 'Storm restoration',
      means: 'If soft metal took dents, the shingles may have been bruised too, even when nothing looks missing from the yard.',
      check: 'Photograph dents on gutters, downspouts, vents and any outdoor unit. Note the storm date and keep the photos together.',
      say: 'There was hail on [date] and my gutters are dented. I would like a roof inspection with documented findings I can keep.'
    },
    age: {
      title: 'Curling shingles, grit in gutters', service: 'Roof replacement or repair',
      means: 'Shingles shed their surface grit as they age. Curling and bald patches often mean a roof is near the end of its life, though not always every slope.',
      check: 'Look at what washes out of the downspouts. Find out when the roof was last replaced, if you can. Photograph the worst slope from the ground.',
      say: 'My shingles are curling and there is grit in the gutters. I would like an honest assessment of whether it needs a repair or a full replacement.'
    },
    flat: {
      title: 'Water standing on a flat roof', service: 'Commercial roofing',
      means: 'Water that sits for days after rain points to drainage trouble or low spots, and it adds weight and wear to the roof surface.',
      check: 'Only with safe, managed roof access: photograph the ponding and note how long it stays, and see whether drains are blocked by leaves. Otherwise check the ceilings below.',
      say: 'I look after a building with a low-slope roof that holds water after rain. Can you inspect it and give me a written proposal?'
    },
    siding: {
      title: 'Siding cracked, warped or soft', service: 'James Hardie siding',
      means: 'Water may be getting behind the boards. Swelling or soft spots near the ground or under an overflowing gutter are where it often shows first.',
      check: 'Press gently on the lowest boards and note any that feel soft. Photograph cracks and gaps. Check whether the gutter above overflows in rain.',
      say: 'My siding is cracking and swelling in places, and I would like to talk about James Hardie siding.'
    },
    attic: {
      title: 'Daylight or damp wood in the attic', service: 'Roof repair',
      means: 'Light through the roof boards means a gap water can use. Dark or damp wood around nails, vents or the chimney often marks a slow leak.',
      check: 'On a sunny day, switch off the attic light and look for pinholes. Photograph dark patches on the wood. Step only on the joists.',
      say: 'I can see daylight and damp wood in my attic, and I would like the roof inspected and the findings explained to me.'
    },
    check: {
      title: 'No leak yet, I just want to know', service: 'Free roofing estimate',
      means: 'Buying, selling, or it has simply been a while. An inspection gives you a record of the roof before anything goes wrong.',
      check: 'Find any paperwork from the last roof job, including warranty papers, and note the roof age if you know it.',
      say: 'I do not have a leak, but I would like an honest roof assessment and a written note of what you find.'
    }
  };

  var root = document.querySelector('[data-demo-interaction]');
  if (!root) return;
  var out = root.querySelector('[data-demo-output]');
  var copyBtn = document.getElementById('copy-line');
  var mail = document.getElementById('mail-line');
  var tiles = root.querySelectorAll('.tile');
  var current = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function show(key) {
    var s = SIGNS[key];
    if (!s) return;
    current = s;
    tiles.forEach(function (t) { t.setAttribute('aria-pressed', String(t.getAttribute('data-key') === key)); });
    out.textContent = '';
    out.appendChild(el('h3', '', s.title));
    out.appendChild(el('span', 'svc-tag', 'Fits: ' + s.service));
    var dl = el('dl');
    [['What it usually means', s.means], ['Safe to check now', s.check]].forEach(function (pair) {
      var d = el('div');
      d.appendChild(el('dt', '', pair[0]));
      d.appendChild(el('dd', '', pair[1]));
      dl.appendChild(d);
    });
    var d3 = el('div');
    d3.appendChild(el('dt', '', 'Say this when you call ' + PHONE));
    var dd = el('dd');
    dd.appendChild(el('blockquote', '', '\u201C' + s.say + '\u201D'));
    d3.appendChild(dd);
    dl.appendChild(d3);
    out.appendChild(dl);
    copyBtn.disabled = false;
    copyBtn.textContent = 'Copy the sentence';
    mail.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(s.title) + '&body=' + encodeURIComponent(s.say);
  }

  tiles.forEach(function (t) {
    t.addEventListener('click', function () { show(t.getAttribute('data-key')); });
  });

  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { show(a.getAttribute('data-pick')); });
  });

  copyBtn.addEventListener('click', function () {
    if (!current) return;
    var text = current.say;
    var done = function () { copyBtn.textContent = 'Copied. Paste it or read it out'; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { copyBtn.textContent = 'Select the sentence above to copy'; }
      document.body.removeChild(ta);
    }
  });

  // subtle heading reveal, skipped when reduced motion is requested
  if ('IntersectionObserver' in window && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    var secs = document.querySelectorAll('main section:not(.opening)');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    secs.forEach(function (s) { s.classList.add('rv'); io.observe(s); });
  }
})();
