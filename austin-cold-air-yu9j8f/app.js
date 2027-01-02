// Local only: no network requests, no storage, nothing is sent.
(() => {
  const DEAL = ' Does the 10% summer deal on cooling apply?';
  const BOOK = ' I’d like to book the $99 service call.';
  const AIR = ' I’d like to book the $99 service call and ask which of your indoor air quality products would suit.';
  const C = 'Cooling unit', H = 'Heating unit', A = 'Indoor air';
  const DATA = {
    warm: [C, 'Air is not getting through a clogged filter, the outdoor unit has stopped, or the refrigerant is low.',
      ['Thermostat is on Cool and set below the room temperature.', 'The filter is not grey and packed.', 'The outdoor fan is turning. Look, don’t open the unit.'],
      'My cooling is running but the vents are blowing warm air.' + BOOK + DEAL],
    ice: [C, 'Too little warm air is passing over the coil, often from a blocked filter, or the refrigerant is low.',
      ['Switch cooling off and set the fan to On so the ice can melt.', 'Look at the filter and open any closed vents.', 'Don’t chip the ice. The pipe is easy to damage.'],
      'There is ice on the pipe at my cooling unit. I have switched cooling off to let it melt.' + BOOK + DEAL],
    water: [C, 'The drain that carries water away from the coil is probably blocked and has overflowed.',
      ['Switch cooling off so it stops making water.', 'Mop up what you can reach safely.', 'Keep away if water is near wiring or outlets.'],
      'There is water by my indoor unit when the cooling runs. I have switched it off.' + BOOK + DEAL],
    noheat: [H, 'The thermostat is not calling for heat, a breaker has tripped, or the unit is failing to light or start.',
      ['Thermostat is on Heat and has fresh batteries.', 'Reset a tripped breaker once only.', 'If you smell gas, leave and call 911 from outside.'],
      'My heating won’t start. The thermostat is on Heat and I have checked the breaker.' + BOOK],
    burning: [H, 'On the first run of the season it is often dust burning off. If it lasts, or smells like plastic, a part may be overheating.',
      ['If the smell lasts or is sharp, switch the heating off.', 'Leave it off until someone has looked.', 'If you see smoke, get out and call 911.'],
      'I get a burning smell when the heating runs, so I have switched it off.' + BOOK],
    bursts: [H, 'The unit is getting too hot and shutting itself down, often from poor airflow, or the thermostat is misreading the room.',
      ['The filter is clean.', 'Vents are open and not behind furniture.', 'If a carbon monoxide alarm sounds, leave and call 911.'],
      'My heating starts, runs for a short burst and stops again.' + BOOK],
    dust: [A, 'The filter is full, loose or the wrong size, or the ducts are pulling in dusty air through a gap.',
      ['The filter fits its slot with no gap round the edge.', 'The arrow on the filter points the way the air flows.', 'Note which rooms are worst.'],
      'Dust comes back within days, even after I change the filter.' + AIR],
    musty: [A, 'Damp has settled on the coil, in the drain or in a duct, and the fan is spreading the smell.',
      ['The filter is dry and not stained.', 'No standing water by the indoor unit.', 'Note if the smell starts when the fan does.'],
      'There is a musty smell from the vents when the fan starts.' + AIR],
    sticky: [A, 'The unit is cooling the air without running long enough to dry it, or the fan is blowing moisture back in.',
      ['Set the fan to Auto, not On.', 'Keep windows shut while cooling runs.', 'Note the rooms and the time of day.'],
      'The house reaches temperature but the rooms still feel sticky.' + AIR],
  };

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const answer = document.getElementById('answer');
  const f = (n) => answer.querySelector(`[data-f="${n}"]`);
  const tiles = [...document.querySelectorAll('.tile')];

  tiles.forEach((tile) => tile.addEventListener('click', () => {
    const [line, means, checks, say] = DATA[tile.dataset.k];
    tiles.forEach((t) => t.setAttribute('aria-pressed', String(t === tile)));
    f('line').textContent = line;
    f('title').textContent = tile.querySelector('span').textContent;
    f('means').textContent = means;
    f('checks').replaceChildren(...checks.map((c) => Object.assign(document.createElement('li'), { textContent: c })));
    f('say').textContent = `“${say}”`;
    answer.querySelector('.copied').textContent = '';
    // On a phone the answer sits below the tiles: bring it up if it is out of view.
    if (answer.getBoundingClientRect().top > innerHeight * 0.6) {
      answer.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'start' });
    }
  }));

  document.querySelectorAll('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const src = btn.dataset.copy === 'say' ? f('say') : document.querySelector('.huge');
    const status = btn.parentElement.querySelector('.copied');
    try {
      await navigator.clipboard.writeText(src.textContent.replace(/[“”]/g, ''));
      status.textContent = 'Copied';
    } catch {
      const r = document.createRange(); r.selectNodeContents(src);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      status.textContent = 'Selected. Press copy on your device.';
    }
  }));

  if (calm.matches || !('IntersectionObserver' in window)) return;

  // The fan moon turns only while the page is being scrolled.
  const fan = document.getElementById('fan');
  let queued = false;
  addEventListener('scroll', () => {
    if (queued || scrollY > innerHeight * 1.2) return;
    queued = true;
    requestAnimationFrame(() => { fan.setAttribute('transform', `rotate(${scrollY * 0.18})`); queued = false; });
  }, { passive: true });

  document.documentElement.classList.add('js');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.scope>div,.fig,.steps li,.map').forEach((el) => { el.classList.add('rv'); io.observe(el); });
})();
