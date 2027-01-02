// Everything here runs on the page. Nothing is sent or stored.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const county = { Pickerington: 'Fairfield County', Lancaster: 'Fairfield County', Columbus: 'Franklin County', Pataskala: 'Licking County', Newark: 'Licking County' };
  const counties = ['Fairfield', 'Franklin', 'Licking'];
  const out = $('[data-demo-output]'), input = $('#place'), roller = $('#roller'), pool = $('.pool');
  const PHONE = '<a class="tlink num" href="tel:+16148099730">Call (614) 809-9730</a>';
  let frame = 0;

  // Roll a stripe of paint from Pickerington to the chosen town.
  function paint(town) {
    cancelAnimationFrame(frame);
    $$('.paint path').forEach(p => { p.style.visibility = 'hidden'; });
    roller.style.visibility = 'hidden';
    pool.classList.toggle('on', town === 'Pickerington');
    $$('.pin').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.town === town)));
    const path = $(`[data-route="${town}"]`);
    if (!path) return;
    const len = path.getTotalLength(), stop = len - 34, t0 = performance.now(), ms = calm.matches ? 0 : 900;
    path.style.visibility = roller.style.visibility = 'visible';
    const step = now => {
      const t = ms ? Math.min(1, Math.max(0, now - t0) / ms) : 1, d = Math.max(1, (1 - Math.pow(1 - t, 3)) * stop);
      const a = path.getPointAtLength(Math.max(0, d - 4)), b = path.getPointAtLength(d);
      path.style.strokeDasharray = `${d} ${len + 99}`;
      path.style.strokeLinecap = 'butt';
      roller.setAttribute('transform', `translate(${b.x} ${b.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`);
      if (t < 1) frame = requestAnimationFrame(step); else { roller.style.visibility = 'hidden'; path.style.strokeDasharray = 'none'; path.style.strokeLinecap = 'round'; }
    };
    step(t0);
  }

  function answer(title, text, covered) {
    out.innerHTML = '<strong></strong><p></p>' + (covered ? '<a class="tlink" href="#note">Write my note to Scott</a>' : '') + PHONE;
    $('strong', out).textContent = title;
    $('p', out).textContent = text;
  }

  function check(raw) {
    const q = raw.trim().replace(/\s+/g, ' '), low = q.toLowerCase().replace(/,?\s*(oh|ohio)\.?$/, '');
    if (!q) { paint(''); answer('Which town?', 'Type a town or ZIP, or tap one on the map.', false); input.focus(); return; }
    const town = low === '43147' ? 'Pickerington' : Object.keys(county).find(t => t.toLowerCase() === low);
    const co = counties.find(c => low === c.toLowerCase() || low === c.toLowerCase() + ' county');
    if (town) {
      paint(town);
      answer(`${town}: covered`, town === 'Pickerington' ? 'That is home. We are on Hill Rd S. Next: a written quote.' : `We paint and power wash in ${town}, ${county[town]}. Next: a written quote.`, true);
      $('#n-town').value = town; note();
    } else if (co) {
      paint('');
      answer(`${co} County: covered`, 'We work in homes and businesses across the county. Next: a written quote.', true);
      $('#n-town').value = 'other'; note();
    } else {
      paint('');
      answer('Call to ask', /^\d{5}$/.test(low) ? `We can't place ${low} from the ZIP alone. Tap your town on the map, or ask us.` : `“${q.slice(0, 40)}” is not one of our five named towns. We also work in communities around them, so ask.`, false);
      $('#n-town').value = 'other'; note();
    }
  }
  $$('.pin').forEach(b => b.addEventListener('click', () => { input.value = b.dataset.town; check(b.dataset.town); }));
  $('#check').addEventListener('submit', e => { e.preventDefault(); check(input.value); });

  // The note
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  function note() {
    const town = $('#n-town').value, jobs = $$('.jobs input:checked').map(i => i.value);
    const typed = input.value.trim().slice(0, 40);
    const where = town !== 'other' ? town : (typed && !county[typed] ? typed : '(your town)');
    const text = `Hi Scott. I'm in ${where} and I'd like a written quote for ${list(jobs) || '(pick a job above)'} at my ${$('#n-place').value}. Please call me ${$('#n-when').value}.\n\nName:\nPhone:\nAddress:`;
    $('#preview').textContent = text;
    $('#mail').href = 'mailto:scotthysell7@gmail.com?subject=' + encodeURIComponent('Quote request, ' + where) + '&body=' + encodeURIComponent(text);
    $('#copied').textContent = 'Nothing is sent from this page.';
  }
  $$('.note select, .note input').forEach(e => e.addEventListener('change', note));
  $('#copy').addEventListener('click', async () => {
    const pre = $('#preview');
    try { await navigator.clipboard.writeText(pre.textContent); $('#copied').textContent = 'Copied. Add your name, phone and address.'; }
    catch { getSelection().selectAllChildren(pre); $('#copied').textContent = 'The note is selected. Copy it from here.'; }
  });
  note();

  // Small rise on scroll; text is never hidden.
  if (!calm.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }));
    $$('.shead, .steps li div, .proof dl, .areatext, .qs').forEach(e => { e.classList.add('rise'); io.observe(e); });
  }
})();
