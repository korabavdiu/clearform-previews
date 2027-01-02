// Visit planner. Runs in the page only: nothing is sent or stored.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const form = $('#plan'), out = $('#out'), mail = $('#mail'), status = $('#status'), scene = $('.opening');
  const base = status.textContent;
  const saw = { something: 'a pest I would like to describe' };
  const often = { single: 'a single visit', quarterly: 'quarterly visits', monthly: 'monthly visits' };

  function write() {
    const pest = form.elements.pest.value, day = $('#day').value;
    const when = day === 'Any day' ? 'Any day' : 'A ' + day;
    const text = `Hello Grey Wolf, I have ${saw[pest] || pest} at home and would like ${often[form.elements.plan.value]}. ` +
      `${when}, in the ${$('#part').value}, suits me best.` +
      ($('#organic').checked ? ' I would like organic products if they suit the job.' : '') + ' Please confirm the time.';
    out.textContent = text;
    scene.dataset.pest = pest;
    status.textContent = base;
    mail.href = 'mailto:caleb@greywolfpestcontrol.com?subject=' + encodeURIComponent('Pest control visit request') +
      '&body=' + encodeURIComponent(text + (pest === 'something' ? '\n\nWhat I have seen:' : '') + '\n\nMy address:\nMy phone number:\n');
  }
  form.addEventListener('change', write);
  form.addEventListener('submit', e => e.preventDefault());

  $('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(out.textContent);
      status.textContent = 'Copied. Add your address and phone number, then send it to us.';
    } catch {
      const r = document.createRange(); r.selectNodeContents(out);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r);
      status.textContent = 'Your request is selected. Copy it from here.';
    }
  });

  // Buttons further down the page fill in the planner and bring the visitor back to it.
  document.querySelectorAll('[data-set]').forEach(b => b.addEventListener('click', () => {
    const [name, value] = b.dataset.set.split(':');
    let field;
    if (name === 'organic') { field = $('#organic'); field.checked = true; }
    else { field = $(`input[name=${name}][value=${value}]`, form); field.checked = true; }
    write();
    form.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    field.focus({ preventScroll: true });
  }));

  // Year dials: twelve months, visits filled in.
  document.querySelectorAll('[data-dial]').forEach(svg => {
    const n = +svg.dataset.dial;
    for (let m = 0; m < 12; m++) {
      const a = (m / 12) * Math.PI * 2 - Math.PI / 2, on = m % (12 / n) === 0;
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', 100 + Math.cos(a) * 78); c.setAttribute('cy', 100 + Math.sin(a) * 78);
      c.setAttribute('r', on ? 14 : 5); c.setAttribute('class', on ? 'on' : 'off');
      svg.append(c);
    }
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', 100); t.setAttribute('y', 121); t.setAttribute('text-anchor', 'middle'); t.textContent = n;
    svg.append(t);
  });

  // Quiet reveal: drawings settle into place. Nothing is ever hidden.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('low'); io.unobserve(e.target); } }), { threshold: .15 });
    document.querySelectorAll('.dials svg, .comb, .how__plan svg, .area svg').forEach(el => { el.classList.add('low'); io.observe(el); });
  }
  write();
})();
