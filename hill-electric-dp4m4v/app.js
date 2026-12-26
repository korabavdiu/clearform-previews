// Problem finder. Everything stays in the page: nothing is sent or stored.
(() => {
  const biz = { place: 'our building', here: 'We', us: 'our' };
  const home = { place: 'my house', here: 'I', us: 'my' };
  const A = {
    dark: {
      t: 'Part of it is dark',
      m: 'One circuit or one leg of the supply has dropped out. The rest of the building stays on because it is fed separately.',
      c: 'See whether the neighbors are dark too. If they are, it is likely the power company. If not, look for one breaker sitting between on and off. Reset it once only.',
      s: p => `Part of ${p.place} has no power and the neighbors are fine. I reset the breaker once and it did not hold. Can you send a van?`
    },
    trip: {
      t: 'A breaker keeps tripping',
      m: 'Too much is running on that circuit, or something on it has a fault. The breaker is doing its job by shutting off.',
      c: 'Unplug what you can on that circuit and reset once. If it trips again with everything unplugged, leave it off.',
      s: p => `A breaker in ${p.place} trips again even with everything unplugged. I have left it off. It feeds the ___ area.`
    },
    ac: {
      t: 'The AC won’t start',
      m: 'It could be the unit itself, or the wiring, breaker or disconnect that feeds it. The wiring side is work we do.',
      c: 'Make sure the thermostat is calling for cooling. Look for a tripped breaker and reset it once. Don’t open the box beside the unit.',
      s: p => `The air conditioner at ${p.place} won’t start and the thermostat is on. I need someone to check the wiring that feeds it.`
    },
    hot: {
      t: 'Hot smell or buzzing',
      m: 'Often a loose or overloaded connection getting hot. Treat this one as urgent, even if everything still works.',
      c: 'Don’t touch a hot outlet or panel. If you can reach the breaker safely, switch that circuit off. If you see smoke, get out and call 911.',
      s: p => `This is an emergency call. There is a hot smell or buzzing at an outlet or panel in ${p.place}. Nobody is touching it.`
    },
    jack: {
      t: 'Network jacks are dead',
      m: 'A cable may be damaged, badly ended or simply not connected at the far end. We install computer wiring and cabling.',
      c: 'Try the same computer in a jack that works. Then check that the network switch has power. Write down which jacks fail.',
      s: p => `Some network jacks in ${p.place} are dead. The same computer works in other jacks. I have a list of the bad ones.`
    },
    blink: {
      t: 'Computers drop when power blinks',
      m: 'The computers have no battery behind them, or the battery is worn out. Even a blink is long enough to shut them down.',
      c: 'Look for a battery unit between the wall and the computer, and any warning light on it. Count the machines that must stay on.',
      s: p => `The computers at ${p.place} go down whenever the power blinks. I’d like to talk about backup batteries, and maybe a generator, for ___ machines.`
    },
    gen: {
      t: 'Backup power didn’t start',
      m: 'Often a flat starting battery, no fuel, a control left out of automatic, or a fault at the transfer switch.',
      c: 'From outside the unit, read the fuel gauge and the control display. Never run a portable generator indoors or plug one into a wall outlet.',
      s: p => `The power went out and the backup generator at ${p.place} did not start. The display reads ___. Can someone look at it?`
    },
    aisle: {
      t: 'Aisle or stair lights are out',
      m: 'If one is out, it may be the lamp. If a whole run is out, look to the circuit, control or conduit run that feeds it.',
      c: 'Note whether it is one light or a full row. Check for a timer or switch that was changed. Keep people off dark steps until it is fixed.',
      s: p => `A run of step lights in ${p.place} is out, not just one lamp. People use those steps, so I’d like it looked at soon.`
    },
    add: {
      t: p => p === home ? 'I’m adding equipment' : 'We’re adding equipment',
      m: 'New machines, an addition or more desks may need more circuits than you have now. It is easier to plan before the equipment arrives.',
      c: 'Take a photo of the closed panel and of the rating plate on the new equipment. Note where it will sit and the date it arrives.',
      s: p => `${p.here === 'I' ? 'I am' : 'We are'} adding equipment at ${p.place} and want to know if the wiring can take it. I have the rating plate and a delivery date.`
    }
  };
  const $ = s => document.querySelector(s);
  const tiles = [...document.querySelectorAll('.tile')], who = [...document.querySelectorAll('.who button')];
  let key = 'dark', p = biz;
  const press = (set, on) => set.forEach(b => b.setAttribute('aria-pressed', String(b === on)));
  function draw() {
    const a = A[key], say = a.s(p);
    $('#a-title').textContent = typeof a.t === 'function' ? a.t(p) : a.t;
    $('#a-means').textContent = a.m;
    $('#a-check').textContent = a.c;
    $('#a-say').textContent = say;
    $('#mail').href = 'mailto:info@hillelectric50.com?subject=' + encodeURIComponent('Electrical problem') + '&body=' + encodeURIComponent(say + '\n\nAddress: \nBest number to reach me: ');
    $('#copy').textContent = 'Copy the words';
  }
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  tiles.forEach(b => b.addEventListener('click', () => {
    key = b.dataset.k; press(tiles, b); draw();
    // On narrow screens the answer sits under the grid, so bring it into view.
    if ($('#answer').getBoundingClientRect().top > innerHeight * 0.6) $('#answer').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }));
  who.forEach(b => b.addEventListener('click', () => { p = b.dataset.p === 'home' ? home : biz; press(who, b); draw(); }));
  $('#copy').addEventListener('click', async () => {
    const el = $('#a-say');
    try { await navigator.clipboard.writeText(el.textContent); $('#copy').textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(el); $('#copy').textContent = 'Selected, now copy'; }
  });
  draw();

  if (!calm && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.runs>div,.jobs figure,.road,.stair li,.area svg').forEach(e => { e.classList.add('rise'); io.observe(e); });
  }
})();
