// Local-only: builds a checklist and a request on the page. Makes no network calls and stores nothing.
(function () {
  const form = document.getElementById('plan-form');
  const $ = (id) => document.getElementById(id);
  const ROOF = { foam: 'spray foam', coated: 'coated flat roof', tile: 'tile', shingle: 'shingle' };
  const CHECK = {
    coat: ['Worn, patchy coating', 'Fix: power wash, then a new elastomeric coat'],
    air: ['Air pockets in the foam', 'Fix: cut back so they cannot lift the new layer'],
    water: ['Low spots holding water', 'Fix: built up with new foam so rain runs to the drains'],
    tile: ['Your tile roof, in person', 'We quote the repair or roof system it actually needs'],
    shingle: ['Your shingle roof, in person', 'We quote the repair or roof system it actually needs']
  };
  const FIRST = { spring: 'coat', summer: 'water', fall: 'air', winter: 'water' };
  const COAT = {
    under: ['under 10 years ago', 'Under 10 years: not at the usual recoat mark yet. The photos will show if it is wearing early.'],
    due: ['10 to 15 years ago', '10 to 15 years: your roof is in the recoat window now. Ask about a new coat at the visit.'],
    over: ['over 15 years ago', 'Over 15 years: past the usual 10 to 15 year recoat mark. Ask us to look closely at the coating.'],
    unsure: ['not sure', 'Not sure when it was coated? Say so when you book. Foam is usually due a new coat every 10 to 15 years.']
  };
  const join = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  function item(title, detail, first) {
    const li = document.createElement('li');
    const b = document.createElement('b'); b.textContent = title; li.append(b);
    if (first) { li.className = 'first'; const em = document.createElement('em'); em.textContent = 'Look here first'; li.append(em); }
    const s = document.createElement('span'); s.textContent = detail; li.append(s);
    return li;
  }

  function update() {
    const data = new FormData(form);
    const season = data.get('season');
    const roofs = data.getAll('roof');
    const flat = roofs.includes('foam') || roofs.includes('coated');
    const coat = COAT[data.get('coat')];
    const where = (data.get('where') || '').trim();
    $('coat-set').hidden = !flat;
    $('coat-note').hidden = !flat;
    $('copy').disabled = !roofs.length;
    $('copy-state').textContent = 'Nothing leaves this page until you copy it.';

    if (!roofs.length) {
      $('sheet-title').textContent = cap(season) + ' check: pick a roof type';
      $('checks').replaceChildren();
      $('msg').textContent = 'Choose at least one roof type and your request appears here.';
      return;
    }
    let keys = [];
    if (flat) keys = roofs.includes('foam') ? ['coat', 'air', 'water'] : ['coat', 'water'];
    let first = null;
    if (flat) {
      first = keys.includes(FIRST[season]) ? FIRST[season] : 'coat';
      keys = [first, ...keys.filter((k) => k !== first)];
    }
    keys.push(...roofs.filter((r) => r === 'tile' || r === 'shingle'));

    const names = join(roofs.map((r) => ROOF[r]));
    $('sheet-title').textContent = cap(season) + ' check: ' + names;
    $('checks').replaceChildren(
      ...keys.map((k) => item(CHECK[k][0], CHECK[k][1], k === first)),
      item('Photos and a written quote', 'Fixed price, with scope, materials and warranty on paper')
    );
    $('coat-note').textContent = coat[1];
    $('msg').textContent = 'Hi Jimmy and Joe, I’d like a free roof inspection this ' + season + '. My roof: ' + names + '.' +
      (flat ? ' Last coated: ' + coat[0] + '.' : '') +
      (where ? ' Where: ' + where.replace(/\.+$/, '') + '.' : '') +
      (first ? ' Please start with ' + CHECK[first][0].toLowerCase() + ' and show me the photos before the price.' : ' Please show me the photos before the price.');
  }

  function selectMessage() {
    const r = document.createRange(); r.selectNodeContents($('msg'));
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  $('copy').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText($('msg').textContent); ok = true; }
    catch { selectMessage(); try { ok = document.execCommand('copy'); } catch { ok = false; } }
    $('copy-state').textContent = ok ? 'Copied. Paste it into an email, or read it out when you call.' : 'Your request is selected. Copy it from here.';
  });
  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  update();
})();
