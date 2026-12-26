// Repair or replace guide. Runs only in this page: nothing is stored or sent.
(() => {
  const $ = (id) => document.getElementById(id);
  const form = $('gform'), age = $('age');
  let ageSet = false;

  const WHAT = {
    lighting: { card: 'Lighting', note: 'lighting', ready: 'Have a count of the fixtures that are out.' },
    high: { card: 'High lights', note: 'high lighting that needs a bucket truck', ready: 'Have the rough height ready, and what the truck can park on.' },
    electrical: { card: 'Electrical', note: 'electrical work', ready: 'Note which rooms go out together, and which breaker trips.' },
    service: { card: 'Electrical service', note: 'the electrical service', ready: 'Have a list of the big things you run, and anything you plan to add.' },
  };
  const FAIL = {
    once: { card: 'Just this once', note: 'It has failed once.' },
    some: { card: 'Now and then', note: 'It fails now and then.' },
    often: { card: 'All the time', note: 'It keeps failing.' },
  };
  const ageText = (n) => n > 30 ? 'Over 30 years' : n < 1 ? 'Under a year' : n === 1 ? '1 year' : n + ' years';

  function verdict(what, n, fail, signs) {
    const short = signs.includes('short'), bills = signs.includes('bills');
    if (what === 'service' && short) return ['Leaning toward an upgrade', 'A repair restores what the service was built to give. It can’t add more. If the building has outgrown it, an upgrade is the thing to ask about.'];
    let score = 0; const why = [];
    if (ageSet && n > 30) { score += 2; why.push('it is older than our own 30 years in the trade'); }
    else if (ageSet && n >= 15) { score += 1; why.push('it has some years on it'); }
    if (fail === 'often') { score += 2; why.push('it keeps failing'); }
    else if (fail === 'some') { score += 1; why.push('it has failed more than once'); }
    if (short) { score += 1; why.push('it no longer does enough'); }
    if (bills) { score += 1; why.push('the bills are climbing, though something else may be behind that'); }
    const list = why.length > 1 ? why.slice(0, -1).join(', ') + ' and ' + why.at(-1) : why[0];
    if (score >= 3) return ['Leaning toward replacing', 'Because ' + list + '. Another repair may only buy time.'];
    if (score === 2) return ['It could go either way', 'Because ' + list + '. Someone needs to open it up and look before you spend on either.'];
    return ['Leaning toward a repair', list ? 'Even though ' + list + ', that alone is no reason to replace it.' : 'Nothing here says it is worn out. Fix the fault first.'];
  }

  function update(e) {
    if (e && e.target === age) ageSet = true;
    // "Otherwise it's fine" and the two complaints cancel each other out
    if (e && e.target.name === 'sign' && e.target.checked) {
      form.querySelectorAll('[name=sign]').forEach((b) => {
        if (b !== e.target && (e.target.value === 'fine' || b.value === 'fine')) b.checked = false;
      });
    }
    const d = new FormData(form), what = d.get('what'), fail = d.get('fail'), signs = d.getAll('sign'), n = Number(age.value);
    $('agebar').setAttribute('width', ageSet ? Math.min(n, 30) * 40 : 0);
    $('ageout').textContent = ageSet ? ageText(n) : 'Slide to set';
    age.setAttribute('aria-valuetext', ageSet ? ageText(n) : 'Not set');

    const also = signs.map((s) => ({ short: 'Not enough light or power', bills: 'Bills climbing', fine: 'Nothing else' }[s])).join('; ');
    $('c-what').textContent = what ? WHAT[what].card : '\u00a0';
    $('c-age').textContent = ageSet ? ageText(n) : '\u00a0';
    $('c-fail').textContent = fail ? FAIL[fail].card : '\u00a0';
    $('c-sign').textContent = also || '\u00a0';

    const left = [!what && 'what is giving trouble', !ageSet && 'how old it is', !fail && 'how often it fails', !signs.length && 'what else is true'].filter(Boolean);
    if (left.length === 4) { $('verdict').textContent = 'Your card is blank'; $('why').textContent = 'Start with what is giving you trouble.'; }
    else if (left.length) { $('verdict').textContent = (4 - left.length) + ' of 4 filled in'; $('why').textContent = 'Still to go: ' + left.join(', ') + '.'; }
    else {
      const [h, w] = verdict(what, n, fail, signs);
      $('verdict').textContent = h;
      $('why').textContent = w + ' A visit confirms it. ' + WHAT[what].ready;
    }

    const parts = ['Hello, I would like a visit to look at ' + (what ? WHAT[what].note : 'a job') + ' in a ' + d.get('type') + ' building in ' + d.get('state') + '.'];
    if (ageSet) parts.push('Age: ' + ageText(n).toLowerCase() + '.');
    if (fail) parts.push(FAIL[fail].note);
    if (signs.includes('short')) parts.push('There is not enough light or power any more.');
    if (signs.includes('bills')) parts.push('The electric bill keeps climbing.');
    if (!left.length) parts.push('Please tell me whether to repair or replace it.');
    const note = parts.join(' ');
    $('note').textContent = note;
    $('mail').href = 'mailto:hollie@deluxelightingllc.com?subject=' + encodeURIComponent('Visit request') + '&body=' + encodeURIComponent(note);
    $('status').textContent = 'Nothing is sent from this page.';
  }

  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  $('copy').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText($('note').textContent); ok = true; } catch { /* select instead */ }
    if (!ok) { const r = document.createRange(); r.selectNodeContents($('note')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    $('status').textContent = ok ? 'Copied. Paste it into an email or text.' : 'Selected. Press copy on your device.';
  });
  form.reset();
  update();

  // Opening: the 30 breakers switch on once, one per year. They are lit in the markup, so no script or
  // reduced motion simply shows the finished panel.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const wide = document.querySelector('.wide .lit'), rows = document.querySelectorAll('.small .lit');
    const light = (n) => {
      wide.setAttribute('width', n * 40);
      rows.forEach((r, i) => r.setAttribute('width', Math.max(0, Math.min(10, n - i * 10)) * 40));
    };
    let n = 0;
    light(0);
    const t = setInterval(() => { light(++n); if (n >= 30) clearInterval(t); }, 45);
  }
})();
