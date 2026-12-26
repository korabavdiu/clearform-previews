(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // Service labels mirror the three options on Coldair's own request form.
  var SERVICES = {
    ac: {
      name: 'Air conditioning',
      form: 'Cooling Installation/Repair',
      lede: 'Coldair installs, repairs and maintains air conditioning. Before the visit, it helps to note:',
      ready: ['When it stopped cooling, or what changed', 'Whether the outdoor unit runs at all', 'The make and age of the unit, if you know them', 'A clear path to the indoor and outdoor units']
    },
    heat: {
      name: 'Heating',
      form: 'Heating Installation/Repair',
      lede: 'Coldair installs, repairs and maintains heating. Before the visit, it helps to note:',
      ready: ['Whether the heating comes on at all', 'Gas or electric, if you know', 'The make and age of the system, if you know them', 'A clear path to the indoor unit and thermostat']
    },
    com: {
      name: 'Commercial HVAC',
      form: 'Commercial HVAC',
      lede: 'Commercial HVAC is a separate service at Coldair. Before the visit, it helps to note:',
      ready: ['The building type and which areas are affected', 'Where the equipment sits, for example on the roof', 'Who on site can give access', 'When the problem started']
    }
  };

  var state = { service: null, job: '', building: '', detail: '', name: '', phone: '' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var unit = $('.unit__svg');
  var unitTitle = $('#unit-title');
  var msg = $('#msg');
  var mail = $('#mail');
  var status = $('#copy-status');
  var stepJob = $('#step-job');
  var stepBuilding = $('#step-building');
  var unitTitles = { ac: 'Drawing of an outdoor air conditioning unit', heat: 'Drawing of an indoor furnace', com: 'Drawing of a rooftop commercial unit' };

  function message() {
    var s = SERVICES[state.service];
    if (!s) return 'Pick a service above and your message appears here.';
    var lines = ['Hello Coldair,', '', 'Service needed: ' + s.form];
    if (state.service === 'com') lines.push('Building type: ' + (state.building || '(office, shop or other workplace)'));
    else lines.push('I need: ' + (state.job || '(repair, installation or maintenance)'));
    lines.push('What is happening: ' + (state.detail.trim() || '(a sentence or two in your words)'));
    lines.push('', 'Name: ' + (state.name.trim() || '(your name)'));
    lines.push('Phone: ' + (state.phone.trim() || '(your phone)'));
    return lines.join('\n');
  }

  function render() {
    var s = SERVICES[state.service];
    $$('[data-service]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-service') === state.service)); });
    if (s) {
      unit.setAttribute('data-show', state.service);
      unitTitle.textContent = unitTitles[state.service];
      stepJob.hidden = state.service === 'com';
      stepBuilding.hidden = state.service !== 'com';
      $('#ready-title').textContent = 'Before the visit: ' + s.name.toLowerCase();
      $('#ready-lede').textContent = s.lede;
      var ul = $('#ready-list');
      ul.textContent = '';
      s.ready.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    }
    var text = message();
    msg.textContent = text;
    var subj = s ? 'Request: ' + s.form + (state.service === 'com' && state.building ? ' (' + state.building + ')' : (state.job ? ' (' + state.job + ')' : '')) : 'Request';
    mail.href = 'mailto:info@coldairac.com?subject=' + encodeURIComponent(subj) + (s ? '&body=' + encodeURIComponent(text) : '');
  }

  function choose(key) { if (SERVICES[key]) { state.service = key; render(); } }

  $$('[data-service]').forEach(function (b) {
    b.addEventListener('click', function () { choose(b.getAttribute('data-service')); });
  });

  // Service cards preselect their service and take the customer to the request.
  $$('[data-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      choose(b.getAttribute('data-pick'));
      var target = $('#request');
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      var first = $('#finder [data-service][aria-pressed="true"]');
      if (first) first.focus({ preventScroll: true });
    });
  });

  var form = $('#finder');
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'job') state.job = t.value;
    if (t.name === 'building') state.building = t.value;
    render();
  });
  form.addEventListener('input', function (e) {
    var t = e.target;
    if (t.name === 'detail' || t.name === 'name' || t.name === 'phone') { state[t.name] = t.value; render(); }
  });

  $('#copy').addEventListener('click', function () {
    var text = msg.textContent;
    function done(ok) {
      status.textContent = ok ? 'Copied. Paste it into an email or a text, or read it out when you call.' : 'Select the message above and copy it by hand.';
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else {
      var r = document.createRange(); r.selectNodeContents(msg);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      var ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      done(ok);
    }
  });

  // Gentle reveals: transform only, content is never hidden.
  var rv = $$('main > section:not(.opening) > :not(.proof__year)');
  rv.forEach(function (el) { el.classList.add('rv'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  render();
})();
