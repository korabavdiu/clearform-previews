// Local only: nothing on this page is sent anywhere.
(() => {
  const $ = (id) => document.getElementById(id);
  const signs = {
    round: ['mole', 'Probably a mole',
      'Soil pushed straight up into a round pile, with no open hole on top, points to a mole.',
      'Count the mounds and note which one looks freshest. Fresh soil is loose and darker.',
      'I have round dirt mounds in my lawn and I think it’s moles.'],
    ridge: ['mole', 'Probably a mole',
      'A raised, winding ridge is the roof of a shallow tunnel. Moles make these while hunting worms and insects.',
      'Press one short stretch flat with your foot. If it is raised again in a day or two, the tunnel is in use.',
      'I have raised tunnels running across my lawn and I think it’s moles.'],
    soft: ['mole', 'Often a mole',
      'Turf that gives way underfoot often has shallow mole tunnels just below it.',
      'Walk slowly and mark the soft spots, so nobody turns an ankle. Look for ridges nearby.',
      'My lawn is sinking underfoot and I think there are mole tunnels under it.'],
    fan: ['gopher', 'Probably a gopher',
      'A gopher pushes soil out to one side, so the mound fans out from a plugged hole at its edge.',
      'Look for the round soil plug, and see if the mounds run in a rough line.',
      'I have fan-shaped dirt mounds with a plug at one side and I think it’s gophers.'],
    plant: ['gopher', 'Could be a gopher',
      'Gophers eat roots and can pull plants down from below. Dry soil and disease also wilt plants, so look for mounds too.',
      'Lift a wilted plant gently. If it comes up with its roots chewed off, tell us.',
      'My plants are wilting with the roots gone and I think it’s gophers.'],
    hole: ['chip', 'Could be a chipmunk',
      'A neat open hole with no soil around it is typical of a chipmunk. Ground squirrels, which many people call gophers, leave similar holes.',
      'Watch from a window in daylight. Both animals are out during the day.',
      'I have small open holes with no dirt around them and I think it’s chipmunks.'],
    steps: ['chip', 'Probably a chipmunk',
      'Chipmunks like cover, so their holes often sit beside steps, patios, walls and foundations.',
      'Note how many holes there are and what they sit against. A photo from a few feet away helps.',
      'I have holes beside my steps or patio and I think it’s chipmunks.'],
    site: ['mole', 'Moles or gophers',
      'Round mounds suggest moles. Fan-shaped ones suggest gophers. A large site can have both.',
      'Walk the edges, note which lawns have fresh mounds, and take a photo of one close up.',
      'I look after a commercial site and we have mounds across the grounds.']
  };
  const lines = {
    n: ['north metro', '763-755-2569', '+17637552569'],
    s: ['south metro', '952-403-9223', '+19524039223']
  };
  const tiles = [...document.querySelectorAll('.tiles button')];
  let key = 'round', words = '';

  function draw() {
    const [animal, who, means, check, say] = signs[key];
    const [area, num, tel] = lines[document.querySelector('input[name=side]:checked').value];
    words = `I’m in the ${area}. ${say} I’d like a free estimate.`;
    $('a-use').setAttribute('href', '#' + animal);
    $('a-who').textContent = who;
    $('a-means').textContent = means;
    $('a-check').textContent = check;
    $('a-say').textContent = `“${words}”`;
    $('a-call').textContent = 'Call ' + num;
    $('a-call').href = 'tel:' + tel;
    $('a-mail').href = 'mailto:contactus@molecontrol.info?subject=' + encodeURIComponent('Free estimate request') + '&body=' + encodeURIComponent(words);
    $('a-copy').textContent = 'Copy the words';
    tiles.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.k === key)));
  }

  tiles.forEach((t) => t.addEventListener('click', () => {
    key = t.dataset.k;
    draw();
    // On a phone the answer sits below the tiles, so bring it into view.
    if (matchMedia('(max-width:1079px)').matches) $('answer').scrollIntoView({ block: 'start' });
  }));
  document.querySelectorAll('input[name=side]').forEach((r) => r.addEventListener('change', draw));

  $('a-copy').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(words); ok = true; } catch {
      const range = document.createRange();
      range.selectNodeContents($('a-say'));
      const sel = getSelection();
      sel.removeAllRanges(); sel.addRange(range);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
    }
    $('a-copy').textContent = ok ? 'Copied' : 'Selected, now copy';
  });
  draw();

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    const dock = document.querySelector('.dock');
    new IntersectionObserver(([e]) => dock.classList.toggle('wait', e.isIntersecting)).observe(document.querySelector('.lines'));
    document.querySelectorAll('.rise').forEach((el) => io.observe(el));
  }
})();
