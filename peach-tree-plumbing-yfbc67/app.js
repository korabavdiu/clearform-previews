// Local only: nothing on this page makes a network request.
(() => {
  const S = {
    toilet: { ask: 'a toilet or fixture', checks: ['It keeps running', 'It rocks, or leaks at the base', 'I want a new one fitted'], yes: 'That is a toilet job.' },
    emergency: { ask: 'a plumbing emergency', checks: ['Water is coming in now', 'I can’t shut the water off', 'A pipe has burst'], yes: 'Don’t text this one. Call now.', call: 1 },
    leak: { ask: 'finding a leak', checks: ['A stain or damp patch', 'I hear water with taps off', 'The water bill jumped'], yes: 'That sounds like a hidden leak.' },
    pipe: { ask: 'pipe repair', checks: ['I can see the pipe dripping', 'The pipe is corroded', 'A line needs to be moved'], yes: 'That is a pipe job.' },
    heater: { ask: 'a water heater', checks: ['No hot water', 'Water around the tank', 'I want a new one installed'], yes: 'That is a water heater job.' },
    sump: { ask: 'a sump pump', checks: ['Water in the basement', 'The pump doesn’t start', 'The pump never stops'], yes: 'That is a sump pump job.' },
    bidet: { ask: 'a bidet installation', checks: ['I already have the bidet', 'It attaches to my toilet', 'It is a separate fixture'], yes: 'We can fit it. Add the model name.' },
    gas: { ask: 'a natural gas line', checks: ['I need a new gas line', 'A line needs repair', 'I’m adding a gas appliance'], yes: 'That is a gas job. Smell gas? Leave, then call 911.' },
    care: { ask: 'a maintenance plan', checks: ['Nothing is broken yet', 'The plumbing is old', 'I look after a rental or business'], yes: 'A preventive plan fits.' }
  };
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const out = $('[data-demo-output]'), sms = $('#sms'), hint = $('#hint'), phone = $('.phone'), slot = $('.phone-slot');
  const narrow = matchMedia('(max-width: 1099px)');
  let open = null;

  $$('.card').forEach(card => {
    const id = card.dataset.s, s = S[id], btn = $('.front button', card), name = $('h3', card).textContent;
    const back = document.createElement('div');
    back.className = 'back'; back.id = 'b-' + id; back.hidden = true;
    back.innerHTML = `<h3>${name}</h3>`
      + s.checks.map(c => `<label><input type="checkbox" value="${c}"><span>${c}</span></label>`).join('')
      + `<div class="back-f"><p class="verdict"></p><button type="button" class="x" aria-label="Turn ${name} back over"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button></div>`;
    card.append(back);
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', back.id);
    btn.setAttribute('aria-label', 'Is this mine? ' + name);
    btn.addEventListener('click', () => { show(id); $('input', back).focus({ preventScroll: true }); });
    $('.x', back).addEventListener('click', () => { show(null); btn.focus({ preventScroll: true }); });
    back.addEventListener('change', write);
  });

  function place() {
    if (narrow.matches && open) $('#s-' + open).after(phone); else slot.append(phone);
  }
  function show(id, still) {
    if (open && open !== id) {
      const c = $('#s-' + open); c.classList.remove('on', 'flip');
      $('.front', c).hidden = false; $('.back', c).hidden = true; $('.front button', c).setAttribute('aria-expanded', 'false');
    }
    open = id;
    if (id) {
      const c = $('#s-' + id); c.classList.add('on'); if (!still) c.classList.add('flip');
      $('.front', c).hidden = true; $('.back', c).hidden = false; $('.front button', c).setAttribute('aria-expanded', 'true');
    }
    place(); write();
  }
  function write() {
    const where = $('input[name=place]:checked').value, s = open && S[open];
    let ticks = [];
    if (s) {
      const c = $('#s-' + open);
      ticks = $$('input:checked', c).map(i => i.value);
      const v = $('.verdict', c);
      v.classList.toggle('yes', !!ticks.length);
      v.textContent = ticks.length ? s.yes + (s.call ? ' ' : '') : 'Tick what fits. Not sure? Leave it blank.';
      if (ticks.length && s.call) { const a = document.createElement('a'); a.href = 'tel:+17202981900'; a.textContent = '(720) 298-1900'; v.append(a); }
    }
    out.textContent = `Hi Jonathan, I need help with ${s ? s.ask : 'some plumbing'} at my ${where}.\n\n`
      + (ticks.length ? 'What I see:\n' + ticks.map(t => '• ' + t).join('\n') + '\n\n' : '')
      + 'Could I get a free estimate?\n\nMy name and address:';
    hint.textContent = 'Nothing goes out until you press send in your own app.';
  }
  $$('input[name=place]').forEach(i => i.addEventListener('change', write));
  // Opens the visitor's own messages app with the text filled in; they still have to press send.
  sms.addEventListener('click', () => { location.href = 'sms:+17202981900?&body=' + encodeURIComponent(out.textContent); });
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(out.textContent); hint.textContent = 'Copied. Paste it into a text to (720) 298-1900.'; }
    catch {
      const r = document.createRange(); r.selectNodeContents(out); const g = getSelection(); g.removeAllRanges(); g.addRange(r);
      hint.textContent = 'The text is selected. Copy it from here.';
    }
  });
  $$('[data-open]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const id = a.dataset.open; show(id);
    const c = $('#s-' + id); c.scrollIntoView({ block: 'center' }); $('input', c).focus({ preventScroll: true });
  }));
  narrow.addEventListener('change', place);
  show('toilet', true);

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.told figure, .owner li, .steps li, .frozen, .area svg').forEach(el => { el.classList.add('rise'); io.observe(el); });
  }
})();
