(() => {
  const $ = (s) => document.querySelector(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'solutionspluspest@gmail.com';

  /* Guide. In a letter paragraph, [a|b|c] becomes a choice inside the sentence. */
  const guide = {
    identify: {
      service: 'Identify your pest', title: 'Then we start with its name',
      text: 'You don’t need to know what it is. We identify the issue first, because the treatment plan depends on it.',
      list: ['Where you saw it, and at what time of day', 'Anything it left behind', 'A photo, if you can take one safely'],
      letter: ['Hello, I’d like a pest identified.', 'I noticed [an insect|an animal|droppings|damage|a nest|a noise in the wall] in the [kitchen|basement|attic|bathroom|yard|stockroom] of my [home|business].', 'Can you tell me what it is and what plan you’d suggest?']
    },
    home: {
      service: 'Residential pest management', title: 'We make a plan for your home',
      text: 'We identify the issue in your house, then create a preventative treatment plan for it.',
      list: ['Which rooms, and how long it has been going on', 'Children or pets in the house', 'Anything you have already tried'],
      letter: ['Hello, I have a pest problem at home.', 'It is mostly in the [kitchen|basement|attic|bedrooms|bathroom|yard] and it started [this week|this month|a while ago]. We have [no pets|a dog|a cat|other pets] in the house.', 'I’d like it identified, and a quote for a treatment plan.']
    },
    business: {
      service: 'Commercial pest management', title: 'We make a plan for your business',
      text: 'The same order of work as in a home: identify, then prevent. We stay professional and discreet around your staff and customers.',
      list: ['What kind of premises it is', 'Where staff have seen signs of it', 'Hours when a visit would be least noticed'],
      letter: ['Hello, I have a pest problem at my business.', 'It is [a shop|an office|a restaurant|a warehouse|a rental property] and the signs are in the [storage area|kitchen|front of house|offices|outside area]. A visit is easiest [before we open|during the day|after we close].', 'I’d like it identified, and a quote for a treatment plan.']
    },
    prevent: {
      service: 'Preventative treatment plan', title: 'Then the plan matters most',
      text: 'Our treatment plans are preventative. Tell us the history, so we can identify the issue behind the repeat visits.',
      list: ['When it came back, and how many times', 'Whether it is always the same spot', 'What was done about it before'],
      letter: ['Hello, I have a pest that keeps coming back.', 'It is at my [home|business] and it returns [every few weeks|every season|every year]. It [has been treated before|has never been treated].', 'I’d like to talk about a preventative treatment plan.']
    },
    quiet: {
      service: 'Discreet, at home or at work', title: 'Tell us who shouldn’t worry',
      text: 'We are always professional and discreet. Put your wishes in the first message, so we know them before we reply.',
      list: ['How we should contact you', 'Who you would rather not alarm', 'Times that suit you for a visit'],
      letter: ['Hello, I need help with a pest and I’d like it kept quiet.', 'It is at my [home|business]. I’d rather not alarm the [neighbors|customers|staff|guests|tenants]. Please contact me by [email only|phone only|text message only].', 'What would you need from me to arrange a visit?']
    }
  };
  const closing = 'My name and town: ';
  const names = ['Detail', 'Second detail', 'Third detail'];
  const letter = $('#letter'), status = $('#status'), mail = $('#mail');
  const buttons = [...document.querySelectorAll('.qs button')];
  const quietStatus = 'Nothing is sent from this page.';

  const plain = () => [...letter.children].map((p) => [...p.childNodes].map((n) => n.nodeName === 'SELECT' ? n.value : n.textContent).join('')).join('\n\n');
  const sync = () => {
    status.textContent = quietStatus;
    mail.href = `mailto:${EMAIL}?subject=${encodeURIComponent('A question about a pest')}&body=${encodeURIComponent(plain())}`;
  };

  function show(key, jump) {
    const g = guide[key];
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.q === key)));
    $('#a-svc').textContent = g.service;
    $('#a-title').textContent = g.title;
    $('#a-text').textContent = g.text;
    $('#a-list').replaceChildren(...g.list.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    let n = 0;
    letter.replaceChildren(...[...g.letter, closing].map((line) => {
      const p = document.createElement('p');
      line.split(/(\[[^\]]+\])/).forEach((part) => {
        if (part[0] !== '[') { p.append(part); return; }
        const s = document.createElement('select');
        s.setAttribute('aria-label', names[n++]);
        part.slice(1, -1).split('|').forEach((o) => s.add(new Option(o, o)));
        p.append(s);
      });
      return p;
    }));
    sync();
    if (jump) {
      $('#a-title').focus({ preventScroll: true });
      $('#answer').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    }
  }
  buttons.forEach((b) => b.addEventListener('click', () => show(b.dataset.q, true)));
  document.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show(a.dataset.go, true); }));
  letter.addEventListener('change', sync);
  $('#copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(plain()); status.textContent = `Copied. Paste it into an email to ${EMAIL}.`; }
    catch {
      const r = document.createRange(); r.selectNodeContents(letter);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      status.textContent = 'Your browser blocked copying. The message is selected, or use “Open in your email”.';
    }
  });
  show('identify', false);

  /* Lens over the street: eases to the pointer, rests on the kitchen. */
  const svg = $('#scene svg'), lc = $('#lc'), ring = $('#ring');
  const rest = { x: 590, y: 385 };
  let at = still ? { ...rest } : { x: 1130, y: 350 }, to = { ...rest }, raf = 0;
  const draw = () => { lc.setAttribute('cx', at.x); lc.setAttribute('cy', at.y); ring.setAttribute('transform', `translate(${at.x} ${at.y})`); };
  const step = () => {
    const k = still ? 1 : 0.09;
    at.x += (to.x - at.x) * k; at.y += (to.y - at.y) * k; draw();
    raf = Math.hypot(to.x - at.x, to.y - at.y) > 0.4 ? requestAnimationFrame(step) : 0;
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(step); };
  const aim = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    to = { x: Math.min(1330, Math.max(480, p.x)), y: Math.min(400, Math.max(120, p.y)) }; go();
  };
  $('#scene').addEventListener('pointermove', aim);
  $('#scene').addEventListener('pointerdown', aim);
  draw(); go();

  /* Small rise on scroll; content is never hidden. */
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.how li, .cols article, .faq dl div, .family blockquote').forEach((el) => { el.classList.add('rise'); io.observe(el); });
  }
})();
