// Season planner. Runs only in this page: no storage, no requests.
(() => {
  const SEASON = {
    spring: { name: 'Spring', line: 'The date the work has to be finished before warm weather' },
    summer: { name: 'Summer', line: 'Hours when rooms or roof can be reached in the heat' },
    fall: { name: 'Fall', line: 'The date the heat has to be running' },
    winter: { name: 'Winter', line: 'Whether the heat can go off during work, and for how long' }
  };
  // new = what to have ready for new metal; check = what to look at on existing metal; then one line per season
  const SERVICE = {
    duct: { name: 'ductwork', new: 'Route, rough length and ceiling height of the duct run', check: 'Joints or hangers on the duct that look loose or dented',
      spring: 'Rooms that ran warm last summer', summer: 'Rooms that are warm right now, and the time of day', fall: 'Rooms that ran cold last winter', winter: 'Rooms that are cold right now, and any sweating duct' },
    ind: { name: 'industrial', new: 'The machine or process, and what the metal carries', check: 'Seams or fittings on the industrial metal that show wear',
      spring: 'Any shutdown planned before summer', summer: 'Any summer shutdown dates', fall: 'Any shutdown planned before year end', winter: 'Any holiday shutdown dates' },
    sys: { name: 'complete systems', new: 'Building plan, floor area and what each room is used for', check: 'Age, make and nameplate photos of the equipment',
      spring: 'What went wrong with cooling last year', summer: 'How the system copes on the hottest afternoons', fall: 'What went wrong with heating last year', winter: 'How the system copes on the coldest mornings' },
    cus: { name: 'custom fabrication', new: 'Sketch with sizes, quantity and the metal you want', check: 'The old part, or a photo of it beside a tape measure',
      spring: 'Whether the part will sit out in spring rain', summer: 'Whether the part will sit in full sun', fall: 'Whether the part must be fitted before the first freeze', winter: 'Whether the part will meet snow or road salt' },
    dwg: { name: '3D DWGs and system design', new: 'DWG files or paper plans you already hold', check: 'Changes made on site since the last drawing',
      spring: 'Drawing date needed for summer work', summer: 'Drawing date needed for fall work', fall: 'Drawing date needed for winter work', winter: 'Drawing date needed for spring work' },
    arc: { name: 'architectural', new: 'Finish, color and who approves the sample', check: 'Stains, gaps or lifted edges on the outside metal',
      spring: 'Photos of anything winter moved or bent', summer: 'Ladder or lift access around the building', fall: 'Edges to close up before snow', winter: 'Where ice hangs or meltwater runs' }
  };
  const WHO = {
    dan: { first: 'Dan', email: 'djensen@stadiumsheetmetal.com' },
    mike: { first: 'Mike', email: 'mjensen@stadiumsheetmetal.com' },
    little: { first: 'Little Mike', email: 'mroemig@stadiumsheetmetal.com' }
  };
  const $ = id => document.getElementById(id);
  const form = $('planform'), list = $('list'), msg = $('msg'), status = $('status');
  const ready = new Set();
  let items = [], state;

  const join = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];

  function message() {
    const { season, kind, svcs, who } = state;
    const what = svcs.length ? join(svcs.map(s => SERVICE[s].name)) : 'a job I need to describe';
    const have = items.filter(i => ready.has(i)), open = items.filter(i => !ready.has(i));
    let t = `Hello ${WHO[who].first},\n\n`;
    t += kind === 'check'
      ? `Could someone look over metal we already have up? Season: ${season}. It concerns: ${what}.\n`
      : `Could you look at a new job for us? Season: ${season}. We need: ${what}.\n`;
    if (have.length) t += `\nI have ready:\n${have.map(i => '- ' + i).join('\n')}\n`;
    if (open.length) t += `\nStill to go over with you:\n${open.map(i => '- ' + i).join('\n')}\n`;
    msg.textContent = t + '\nAddress of the job:\nMy name and number:';
  }

  function build() {
    const f = new FormData(form);
    state = { season: f.get('season'), kind: f.get('kind'), svcs: f.getAll('svc'), who: f.get('who') };
    const { season, kind, svcs, who } = state;
    items = svcs.flatMap(s => [SERVICE[s][kind], SERVICE[s][season]]).concat(SEASON[season].line);
    $('sheet-title').textContent = `${SEASON[season].name} checklist: ${svcs.length ? join(svcs.map(s => SERVICE[s].name)) : 'pick a service'}`;
    list.replaceChildren(...items.map(i => {
      const li = document.createElement('li'), l = document.createElement('label'), c = document.createElement('input'), s = document.createElement('span');
      c.type = 'checkbox'; c.checked = ready.has(i); s.textContent = i;
      c.addEventListener('change', () => { c.checked ? ready.add(i) : ready.delete(i); status.textContent = ''; message(); });
      l.append(c, s); li.append(l); return li;
    }));
    $('to').textContent = WHO[who].email;
    $('to').href = 'mailto:' + WHO[who].email;
    message();
  }

  form.addEventListener('change', () => { build(); status.textContent = `Checklist updated: ${items.length} things to go over.`; });
  form.addEventListener('submit', e => e.preventDefault());
  $('print').addEventListener('click', () => window.print());
  $('copy').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(msg.textContent); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents(msg);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      try { ok = document.execCommand('copy'); } catch { /* text stays selected */ }
    }
    status.textContent = ok ? 'Copied. Paste it into your email.' : 'The text is selected. Copy it from here.';
  });
  build();

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.rows svg, .steps li svg').forEach(c => { c.classList.add('rise'); io.observe(c); });
  }
})();
