// Local only: nothing on this page is stored or sent.
(() => {
  const signs = {
    leak: { title: 'Water is coming in', job: 'roof repair', steps: [
      'Move people, pets and furniture out from under the wet patch.',
      'Put a bucket or bin under the drip.',
      'Keep away from wet lights and outlets. Switch off that room’s breaker only if the panel is dry and easy to reach.',
      'If the ceiling sags, leave the room and shut the door.',
      'Take a photo of the wet patch from a dry spot.' ] },
    shingles: { title: 'Shingles are on the ground', job: 'a roof inspection', steps: [
      'Keep people and cars away from the edge they fell from.',
      'Stay off ladders. Photograph each side of the roof from the ground.',
      'Look at the top-floor ceilings for new damp marks.',
      'Keep one fallen shingle. It shows us the material.' ] },
    open: { title: 'Part of the roof is gone', job: 'a roof installation quote', steps: [
      'Get everyone out of the rooms below and shut the doors.',
      'If walls or ceilings crack, sag or creak, leave the building and call 911.',
      'If a tree or power line is down, stay well away from it and from anything it touches.',
      'When you are safe, take one photo from a distance.' ] },
    shop: { title: 'My business has a leak', job: 'a commercial project', steps: [
      'Close off the wet floor to staff and customers.',
      'Move stock and equipment only if you can do it without crossing water near power.',
      'Tell whoever manages the building.',
      'Write down which room it is and the nearest outside wall.',
      'Do not send staff onto the roof.' ] },
    hang: { title: 'A gutter is hanging loose', job: 'gutter installation', steps: [
      'Keep everyone out from under it. Use another door if you need to.',
      'If it touches a wire, stay well back and call your power company.',
      'Do not pull it down or climb up to it.',
      'Photograph it from the ground, with both ends in view.' ] },
    over: { title: 'Rain pours over the gutter', job: 'gutter guards', steps: [
      'Leave the ladder alone while it is wet.',
      'From indoors, see which side of the house it falls on.',
      'Check the basement or crawl space from its doorway. Do not step into water.',
      'When it stops, move anything the water was hitting away from the wall.' ] }
  };
  const root = document.querySelector('[data-demo-interaction]');
  const out = root.querySelector('[data-demo-output]');
  const act = document.getElementById('act');
  const status = document.getElementById('status');
  let current = null;
  const make = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };

  function show(key) {
    current = signs[key];
    const list = make('div', '', 'steps');
    current.steps.forEach(s => {
      const label = make('label');
      const box = make('input');
      box.type = 'checkbox';
      label.append(box, make('span', s));
      list.append(label);
    });
    out.replaceChildren(make('h3', current.title), list, make('p', `When you call, ask for ${current.job}.`, 'askfor'));
    root.querySelectorAll('.part').forEach(p => p.classList.toggle('on', p.dataset.part === key));
    act.hidden = false;
    status.textContent = `${current.steps.length} first steps shown.`;
  }

  root.addEventListener('change', e => {
    if (e.target.name === 'sign') return show(e.target.value);
    const boxes = [...out.querySelectorAll('input')];
    const done = boxes.filter(b => b.checked).length;
    status.textContent = done === boxes.length ? 'All steps done. Now call us.' : `${done} of ${boxes.length} steps done.`;
  });

  // On a phone the list sits below the choices, so bring it into view after a tap (not on arrow keys).
  root.querySelector('.signs').addEventListener('click', e => {
    if (e.target.name !== 'sign' || !e.detail || !matchMedia('(max-width:999px)').matches) return;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    document.getElementById('sheet').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  });

  document.getElementById('copy').addEventListener('click', async () => {
    const lines = [...out.querySelectorAll('label')].map(l => `[${l.querySelector('input').checked ? 'x' : ' '}] ${l.textContent}`);
    const text = [current.title, ...lines, `Ask for: ${current.job}`, 'Wilson and Sons Roofing, (919) 787-3253'].join('\n');
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch {
      const t = make('textarea'); t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0';
      document.body.append(t); t.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      t.remove(); document.getElementById('copy').focus();
    }
    status.textContent = ok ? 'Copied. Paste it into a message or your notes.' : 'Copying is blocked here. Print the list instead.';
  });
  document.getElementById('print').addEventListener('click', () => window.print());

  // Small upward settle on scroll. Content is always visible; only its position moves.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }));
    document.querySelectorAll('.index li, .shapes li, .pitch li').forEach(el => { el.classList.add('rise'); io.observe(el); });
  }
})();
