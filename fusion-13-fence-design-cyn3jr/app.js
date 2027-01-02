// Local only: no network requests, no storage, nothing is sent.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  // Opening: one picket per year. A new one goes up each January.
  const years = $('years');
  const last = Math.max(2026, new Date().getFullYear());
  for (let y = 2027; y <= last; y++) years.append(Object.assign(document.createElement('li'), { textContent: y }));
  [...years.children].forEach((li, i) => {
    const s = document.createElement('span');
    s.textContent = li.textContent;
    li.replaceChildren(s);
    li.style.setProperty('--i', i);
  });

  // Plan your piece.
  const PIECES = {
    gate: ['d-gate', ['Width of the opening', 'Whether the driveway slopes', 'Where the nearest power is']],
    fence: ['d-fence', ['Rough length of the run', 'Height you have in mind', 'How many gates it needs']],
    rail: ['d-fence', ['Where it goes: stairs, porch or balcony', 'Rough length', 'What it fixes to']],
    ranch: ['d-ranch', ['Width of the entrance', 'Tallest vehicle that uses it', 'A name or symbol for the arch, if any']],
    door: ['d-door', ['Width and height of the opening', 'Which way it swings', 'How much glass you want, if any']],
    cedar: ['d-cedar', ['Rough length of the run', 'Height you have in mind', 'Whether the ground slopes']],
    stone: ['d-stone', ['Walkway, fence or divider', 'Rough length and width', 'Cedar or iron to go with it, if any']],
    hood: ['d-hood', ['Width of the range', 'Height from range to ceiling', 'Where the vent goes out']],
    sign: ['d-sign', ['The wording or design', 'Rough size', 'Where it hangs or stands']]
  };
  const label = (el) => el.options[el.selectedIndex].text;

  function update() {
    const piece = $('f-piece').value, now = $('f-now').value;
    const name = label($('f-piece'));
    const [draw, list] = PIECES[piece];
    const look = $('f-look').value;
    let title, note, ask, there;
    if (now === 'repair') {
      title = 'Ask whether this can be repaired';
      note = 'Repairs are not on our list of services. If the answer is no, the same call can get you a free quote for a new one.';
      there = 'There is an old one I hope to have repaired. Can you tell me whether you take this on?';
      ask = 'I have a question about ' + name;
    } else if (now === 'replace') {
      title = 'Ask for a free quote to replace it with ' + name;
      note = piece === 'cedar'
        ? 'Look at where the old one failed. If it rotted at the ground, say so: ours is made not to.'
        : 'Look at what failed first on the old one and tell us. The new one can be designed around it.';
      there = 'It would replace an old one.';
      ask = 'I would like a free quote for ' + name;
    } else {
      title = 'Ask for a free quote on ' + name;
      note = 'With nothing in the way, the design can start from scratch.';
      there = 'There is nothing there now.';
      ask = 'I would like a free quote for ' + name;
    }
    $('r-draw').setAttribute('href', '#' + draw);
    $('r-title').textContent = title;
    $('r-note').textContent = note;
    const items = now === 'new' ? list : [...list.slice(0, 2), 'A photo of the old one'];
    $('r-list').replaceChildren(...items.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
    $('r-msg').textContent = 'Hello Fusion 13, ' + ask + ' for ' + label($('f-for')) + ' in ' + $('f-town').value + '. ' + there + (now === 'repair' ? '' : ' I like it ' + look + '.');
    $('copied').textContent = 'Nothing is sent from this page.';
  }

  const tool = $('tool');
  tool.addEventListener('change', update);
  tool.addEventListener('submit', (e) => e.preventDefault());
  update();

  $('copy').addEventListener('click', async () => {
    const text = $('r-msg').textContent;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const r = document.createRange(); r.selectNodeContents($('r-msg'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
    }
    $('copied').textContent = ok ? 'Copied. Paste it into a text or email.' : 'The message is selected. Copy it from the menu.';
  });
})();
