// First-steps checklist and menu. Runs in the page only: nothing is stored or sent.
(() => {
  // Each step: [what to do, how it reads in the message once ticked]
  const TROUBLE = {
    leak: ['Water coming in', 'Water is coming in through my roof', 'I would like it looked at.', [
      ['Keep everyone out from under a wet or bulging ceiling.', 'the room is clear'],
      ['Stay away from lights, outlets or a panel that water has reached.', 'we are keeping clear of the electrics'],
      ['Move what you safely can and put a bucket under the drip.', 'a bucket is down'],
      ['Photograph the wet spot from inside. Stay off the roof.', 'I have photos']]],
    shingles: ['Shingles gone', 'Shingles have come off my roof', 'I would like a free estimate for the repair.', [
      ['Keep people, pets and cars away from the roof edge. More may fall.', 'the area below is clear'],
      ['Look for downed power lines. If you see one, stay well back and call 911.', 'there are no lines down'],
      ['Photograph the bare patch from the ground. No ladder.', 'I have photos'],
      ['Check the ceilings under it for new stains.', 'I have checked the ceilings']]],
    snow: ['Heavy snow on top', 'There is heavy snow on my roof', 'I would like to ask about snow removal.', [
      ['Listen and look: cracking, sagging or sticking doors mean get out and call 911.', 'there is no cracking or sagging'],
      ['Keep people and cars away from the eaves. Snow and ice can slide.', 'the area below is clear'],
      ['Stay off the roof, and don’t chip at the ice.', 'nobody has been on the roof'],
      ['Photograph the snow from the ground, with a window in view for scale.', 'I have photos']]],
    business: ['Leak at my business', 'The roof is leaking at my business', 'I would like it looked at.', [
      ['Close off the wet area to staff and customers.', 'the area is closed off'],
      ['Keep everyone away from lights, outlets or panels that water has reached.', 'we are keeping clear of the electrics'],
      ['Move stock and equipment you can reach safely.', 'stock has been moved'],
      ['Photograph the leak from below. Send nobody up on the roof.', 'I have photos']]],
    knock: ['A stranger says it’s hail', 'Someone told me I have hail damage on my roof', 'I would like a free estimate and an honest answer.', [
      ['Don’t sign anything at the door.', 'I have not signed anything'],
      ['Don’t let them up on the roof, and don’t go up yourself.', 'nobody has been on the roof'],
      ['Write down who came, and the date of the storm.', 'I have the storm date'],
      ['Ask us for a free estimate before you contact your insurer.', 'I have not filed a claim']]]
  };
  const $ = (id) => document.getElementById(id);
  const list = $('r-steps'), town = $('town'), copy = $('copy');
  const radios = [...document.querySelectorAll('input[name=trouble]')];
  let now = 'leak';

  const write = () => {
    const [, opening, ask, steps] = TROUBLE[now];
    const done = [...list.querySelectorAll('input')].flatMap((b, i) => b.checked ? [steps[i][1]] : []);
    const where = town.value ? ` in ${town.value}` : '';
    const sofar = done.length ? ` So far: ${done.join(', ')}.` : '';
    const elsewhere = town.value ? '' : ' Do you cover my town?';
    $('r-note').textContent = `${opening}${where}.${sofar} ${ask}${elsewhere}`;
    copy.textContent = 'Copy message';
    return done.length;
  };
  const show = (key) => {
    now = key;
    $('r-title').textContent = TROUBLE[key][0];
    list.replaceChildren(...TROUBLE[key][3].map(([text], i) => {
      const li = document.createElement('li'), label = document.createElement('label');
      const n = Object.assign(document.createElement('i'), { textContent: i + 1, ariaHidden: 'true' });
      const t = Object.assign(document.createElement('span'), { textContent: text });
      label.append(n, t, Object.assign(document.createElement('input'), { type: 'checkbox' }));
      li.append(label);
      return li;
    }));
    write();
  };
  radios.forEach((r) => r.addEventListener('change', () => {
    show(r.value);
    $('r-status').textContent = `Four steps for: ${TROUBLE[r.value][0]}`;
  }));
  list.addEventListener('change', () => { $('r-status').textContent = `${write()} of 4 steps done`; });
  town.addEventListener('change', write);
  show((radios.find((r) => r.checked) || radios[0]).value);

  copy.addEventListener('click', async () => {
    const range = document.createRange();
    range.selectNodeContents($('r-note'));
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    let ok = false;
    try { await navigator.clipboard.writeText($('r-note').textContent); ok = true; }
    catch { ok = document.execCommand('copy'); }
    copy.textContent = ok ? 'Copied' : 'Selected, now copy';
    $('r-status').textContent = copy.textContent;
  });

  const top = document.querySelector('.top'), menu = document.querySelector('.menu');
  const toggle = (open) => { top.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', open); menu.textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => toggle(!top.classList.contains('is-open')));
  $('nav').addEventListener('click', () => toggle(false));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('is-open')) { toggle(false); menu.focus(); } });
})();
