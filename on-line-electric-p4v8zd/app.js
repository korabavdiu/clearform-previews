// Fix-or-replace guide. Everything runs on this page; nothing is stored or sent.
(() => {
  const $ = (id) => document.getElementById(id);
  const panel = $('panel');
  const EMAIL = 'onlineelectricmgmt@gmail.com';

  const what = {
    pump: { name: 'pool pump electric', it: 'the pool pump' },
    spa: { name: 'spa hook up', it: 'the spa wiring' },
    home: { name: 'residential wiring', it: 'the wiring' },
    shop: { name: 'commercial wiring', it: 'the wiring' },
  };
  const age = {
    new: { score: 0, note: 'It is under 10 years old.', why: 'It is still young.' },
    mid: { score: 1, note: 'It is 10 to 25 years old.', why: 'It has some years on it.' },
    old: { score: 2, note: 'It is more than 25 years old.', why: 'It is past 25 years.' },
    unknown: { score: 0, note: 'I don’t know how old it is.', why: 'We can’t judge the age from here.' },
  };
  const often = {
    once: { score: 0, note: 'It has failed once.', why: 'One failure is not a pattern.' },
    some: { score: 1, note: 'It fails now and then.', why: 'It comes and goes, so the cause has to be found first.' },
    lots: { score: 2, note: 'It keeps failing.', why: 'Repeat failures mean the last fix did not reach the cause.' },
    dead: { score: 1, note: 'It won’t run at all.', why: 'Fully dead can be as simple as the supply, so test before you buy.' },
  };
  const extra = {
    none: { score: 0, note: '', why: '' },
    dim: { score: 1, note: 'The lights dim when it starts.', why: 'Dimming lights point at the panel or the circuit. Ask us to check both.' },
    bills: { score: 1, note: 'Our bills have crept up.', why: 'Higher bills have many causes, so treat that as a clue, not proof.' },
    reno: { score: 1, note: 'We are renovating anyway.', why: 'With walls open for a renovation, new wiring is easier to run.' },
  };

  function update() {
    const f = new FormData(panel);
    const w = what[f.get('what')], a = age[f.get('age')], o = often[f.get('often')], e = extra[f.get('else')];
    let lamp = '', title, why;

    if (w && a && o) {
      // A renovation is a reason to renew wiring, not to renew a pump or a spa circuit that works.
      const renoOnly = f.get('else') === 'reno' && (f.get('what') === 'pump' || f.get('what') === 'spa');
      const score = a.score + o.score + (e && !renoOnly ? e.score : 0);
      const unsure = f.get('age') === 'unknown' || f.get('often') === 'dead';
      const young = f.get('age') === 'new'; // never tell someone to replace a young unit unseen
      if (!young && (score >= 4 || (score === 3 && !unsure))) { lamp = 'replace'; title = `Plan to replace ${w.it}`; }
      else if (score <= 1 && !unsure) { lamp = 'fix'; title = `Fix ${w.it}, don’t replace it`; }
      else { lamp = 'look'; title = `Have ${w.it} looked at first`; }
      why = [a.why, o.why, e && e.why].filter(Boolean).join(' ');
      if (!e) why += ' One more switch to go.';
    } else if (w || a || o || e) {
      const left = [w, a, o, e].filter((x) => !x).length;
      title = w ? `So far: ${w.name}` : 'What is it, though?';
      why = `${left} ${left === 1 ? 'group' : 'groups'} left to flip.`;
    } else {
      return;
    }

    $('verdict').textContent = title;
    $('why').textContent = why;
    document.querySelectorAll('[data-lamp]').forEach((l) => l.classList.toggle('on', l.dataset.lamp === lamp));

    const lines = ['Hello, I would like a no charge estimate' + (w ? ` for ${w.name}.` : '.')];
    [a, o, e].forEach((x) => x && x.note && lines.push(x.note));
    if (lamp) lines.push('Your guide said: ' + { fix: 'fix it', look: 'look first', replace: 'plan to replace' }[lamp] + '. Can you visit to confirm?');
    const text = lines.join('\n');
    $('note').textContent = text;
    $('mail').href = `mailto:${EMAIL}?subject=${encodeURIComponent('Estimate' + (w ? ': ' + w.name : ''))}&body=${encodeURIComponent(text)}`;
    $('copied').textContent = 'Nothing is sent from this page.';
  }
  panel.addEventListener('change', update);
  panel.addEventListener('submit', (ev) => ev.preventDefault());
  update(); // restores answers the browser kept after a reload

  $('copy').addEventListener('click', async () => {
    const node = $('note');
    let ok = false;
    try { await navigator.clipboard.writeText(node.textContent); ok = true; } catch { /* fall through to selection */ }
    if (!ok) {
      const r = document.createRange(); r.selectNodeContents(node);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
    }
    $('copied').textContent = ok ? 'Copied. Paste it into a text or an email.' : 'The note is selected. Copy it from here.';
  });

  // The 40-year line draws once on arrival, then the class goes and the stroke is plain and solid.
  const hero = document.querySelector('.hero');
  if (hero && scrollY < 80) {
    hero.classList.add('drawing');
    setTimeout(() => hero.classList.remove('drawing'), 2600);
  }

  // The yard wiring draws itself once, when it comes into view.
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((x) => {
      if (!x.isIntersecting) return;
      x.target.querySelectorAll('.run').forEach((r) => r.classList.add('go'));
      io.disconnect();
    }), { threshold: 0.4 });
    io.observe(document.querySelector('.lot'));
  }
})();
