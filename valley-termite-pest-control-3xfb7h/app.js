// Problem finder: runs entirely on this page. Nothing is stored or sent.
(() => {
  const TAIL = ' My name: ____ My phone: ____ Best time to call: ____';
  const S = {
    fumigation: {
      name: 'fumigation',
      list: ['A one-time gas treatment for bed bugs and other pests in all stages.', 'Minimal preparatory work on your side.', 'Available for homes, buildings, personal vehicles and moving trucks.'],
      ask: 'what to take out first, and how long to stay out.',
      q: 'What needs treating?', opts: ['Moving truck', 'Vehicle', 'Home', 'Building'],
      msg: o => `Hello, I would like to ask about a one-time gas fumigation for my ${o.toLowerCase()}. Please tell me what to prepare and give me a quote.`
    },
    termites: {
      name: 'termites',
      list: ['An inspection for wood-destroying insects and the damage they can do.', 'Treatment to protect the home or business.', 'Available before or even after you purchase the property.'],
      ask: 'which parts of the building you should clear for the inspection.',
      q: 'Where are you with the property?', opts: ['Buying it', 'Just bought it', 'Already own it'],
      msg: o => `Hello, I would like a termite inspection. ${{ 'Buying it': 'I have not bought the property yet and want it checked first.', 'Just bought it': 'I have just bought the property.', 'Already own it': 'I already own the property.' }[o]} Please tell me when you could inspect it. Property address: ____`
    },
    bedbugs: {
      name: 'bed bugs',
      list: ['Detection, prevention and treatment from people who specialize in bed bugs.', 'A choice: one-time gas fumigation, or weekly spray and dust treatments.', 'The gas option treats all stages with minimal preparatory work.'],
      ask: 'how many weekly visits your rooms are likely to need.',
      q: 'Which treatment are you leaning toward?', opts: ['Not sure yet', 'One-time gas', 'Weekly spray and dust'],
      msg: o => `Hello, I think I have bed bugs. ${{ 'Not sure yet': 'Please help me choose between one-time gas and weekly spray and dust.', 'One-time gas': 'I am interested in the one-time gas fumigation.', 'Weekly spray and dust': 'I am interested in the weekly spray and dust treatments.' }[o]} Rooms affected: ____`
    },
    pests: {
      name: 'pest control',
      list: ['A professional evaluation of what you have.', 'Treatment to manage it, from carpenter ants to moles.', 'If your pest is not listed, describe it. The list goes on.'],
      ask: 'whether the Winter Rodent Special or the monthly special applies.',
      q: 'What have you seen?', opts: ['Ants', 'Carpenter ants', 'Bees', 'Spiders', 'Fleas', 'Moles', 'Roaches', 'Rodents', 'Something else'],
      msg: o => `Hello, I need help with ${o === 'Something else' ? 'a pest I cannot name' : o.toLowerCase()}. Please tell me when you could evaluate it and what treatment you suggest. Where I have seen it: ____`
    },
    business: {
      name: 'commercial plans',
      list: ['A professional evaluation of your premises.', 'A pricing quote unique to your needs.', 'Treatment on a monthly, bimonthly or quarterly plan.'],
      ask: 'which plan suits your type of business, and why.',
      q: 'Which plan should we quote?', opts: ['Help me choose', 'Monthly', 'Bimonthly', 'Quarterly'],
      msg: o => `Hello, I would like a commercial pest control quote. ${o === 'Help me choose' ? 'Please help me choose between a monthly, bimonthly and quarterly plan.' : `I am interested in a ${o.toLowerCase()} plan.`} Type of business: ____ Address: ____`
    }
  };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.add('js');

  let current = 'fumigation';
  const write = o => { $('#req-msg').textContent = S[current].msg(o) + TAIL; $('#copied').textContent = ''; };

  function options() {
    const box = $('#req-opts');
    box.replaceChildren(...S[current].opts.map((o, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'opt'; b.textContent = o;
      b.setAttribute('aria-pressed', String(i === 0));
      return b;
    }));
  }
  function choose(key) {
    if (!S[key]) return;
    current = key;
    const s = S[key];
    $$('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.service === key)));
    $$('[data-art]').forEach(a => {
      const on = a.dataset.art === key;
      a.toggleAttribute('hidden', !on);
      a.classList.toggle('in', on);
    });
    $('#req-name').textContent = s.name;
    $('#req-list').replaceChildren(...s.list.map(t => Object.assign(document.createElement('li'), { textContent: t })));
    $('#req-ask').textContent = s.ask;
    $('#opt-l').textContent = s.q;
    options();
    write(s.opts[0]);
  }
  $$('.chip').forEach(c => c.addEventListener('click', () => choose(c.dataset.service)));
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => choose(a.dataset.pick)));
  $('#req-opts').addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b) return;
    $$('.opt').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    write(b.textContent);
  });

  // A link such as ?help=termites opens the page with that problem already chosen.
  const asked = new URLSearchParams(location.search).get('help');
  if (asked && Object.hasOwn(S, asked)) choose(asked);

  $('#copy').addEventListener('click', async () => {
    const el = $('#req-msg'); let ok = false;
    try { await navigator.clipboard.writeText(el.textContent); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents(el);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { ok = document.execCommand('copy'); } catch { /* text stays selected */ }
    }
    $('#copied').textContent = ok ? 'Copied. Paste it into your email.' : 'Text selected. Copy it from here.';
  });

  // The strip follows the page scroll instead of looping by itself.
  const strip = $('#strip');
  let queued = false;
  const slide = () => {
    queued = false;
    if (calm.matches) { strip.style.transform = ''; return; }
    const r = strip.parentElement.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, 1 - (r.top + r.height) / (innerHeight + r.height)));
    strip.style.transform = `translateX(${-p * Math.max(0, strip.scrollWidth - innerWidth) * .6}px)`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(slide); } }, { passive: true });
  slide();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => document.documentElement.classList.toggle('at-top', e.isIntersecting), { rootMargin: '-120px 0px 0px' }).observe($('.hero'));
  }

  if ('IntersectionObserver' in window && !calm.matches) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { threshold: .1 });
    $$('.lane svg, .since h2 b').forEach(el => { el.classList.add('rise'); io.observe(el); });
  }
})();
