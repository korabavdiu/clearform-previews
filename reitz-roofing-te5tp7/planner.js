// Visit planner: runs entirely in the page. Nothing is stored or sent.
(() => {
  const $ = (id) => document.getElementById(id);
  const scene = document.querySelector('.opening');
  const fields = ['who', 'job', 'day', 'part', 'addr'].map($);
  const [who, job, day, part, addr] = fields;
  const status = $('copied');
  const standing = status.textContent;

  const people = { homeowner: 'a homeowner', realtor: 'a realtor', insurer: 'calling for an insurance company' };
  const notes = {
    inspection: 'On the roof above: old shingles chalked for a look.',
    hail: 'On the roof above: hail hits circled in chalk.',
    claim: 'On the roof above: storm damage marked for the claim.',
    replace: 'On the roof above: new shingles, all the way across.',
    repair: 'On the roof above: two patches, the rest left alone.'
  };

  const write = () => {
    const need = job.options[job.selectedIndex].text;
    const when = day.value === 'any day' ? 'Any day' : day.value;
    const where = addr.value.trim() ? ` The roof is at ${addr.value.trim()}.` : '';
    const text = `Hello Reitz Roofing, I’m ${people[who.value]} and I’d like ${need}.${where} ${when} in the ${part.value} suits me best. Please confirm the day and time.`;
    $('out').textContent = text;
    $('scene-note').textContent = notes[job.value];
    scene.dataset.job = job.value;
    $('mail').href = 'mailto:info@reitzroofing.com?subject=' + encodeURIComponent('Roof visit request') + '&body=' + encodeURIComponent(text);
    status.textContent = standing;
  };

  fields.forEach((f) => f.addEventListener('input', write));
  $('plan').addEventListener('submit', (e) => e.preventDefault());

  $('copy').addEventListener('click', async () => {
    const text = $('out').textContent;
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const range = document.createRange();
      range.selectNodeContents($('out'));
      const sel = getSelection();
      sel.removeAllRanges(); sel.addRange(range);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
    }
    status.textContent = ok
      ? 'Copied. Paste it into an email or text. The office confirms the time.'
      : 'The request is selected. Copy it from here.';
  });

  document.querySelectorAll('[data-set-job]').forEach((b) => b.addEventListener('click', () => {
    job.value = b.dataset.setJob;
    write();
    $('plan').scrollIntoView();
    job.focus({ preventScroll: true });
  }));

  // Call and plan bar, only once the opening has scrolled away.
  const bar = $('bar');
  new IntersectionObserver(([e]) => { bar.hidden = e.isIntersecting || e.boundingClientRect.top > 0; }).observe(scene);

  // Movement only: content is never hidden while it waits.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.jobs li, .how li, .who dl > div').forEach((el) => { el.classList.add('wait'); io.observe(el); });
  }

  // A link such as index.html?job=replace opens with that job chosen.
  const asked = new URLSearchParams(location.search).get('job');
  if (Object.hasOwn(notes, asked)) job.value = asked;
  write();
})();
