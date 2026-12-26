// Right-now checklist: local only, no network requests, nothing is sent anywhere.
(function () {
  'use strict';
  var STEPS = {
    cool: {
      title: 'No cooling',
      warn: '',
      steps: [
        'Set the thermostat to Cool, a few degrees below room temperature. Check the display is on; if it is blank, change its batteries.',
        'Look at the AC breaker in your electrical panel. If it has tripped, reset it once only. If it trips again, leave it off.',
        'If you see ice on the indoor unit or the copper lines, switch the system Off and the fan to On so the ice can melt.',
        'Check the air filter. If it is clogged, swap in a clean one.',
        'Call us and say what you checked.'
      ]
    },
    heat: {
      title: 'No heat',
      warn: '',
      steps: [
        'Set the thermostat to Heat, a few degrees above room temperature. Change its batteries if the display is blank.',
        'Check the heating breaker in your panel and the on/off switch near the furnace. Both should be on. Reset a tripped breaker once only.',
        'Check the air filter. If it is clogged, swap in a clean one.',
        'Do not take panels off or try to relight anything yourself.',
        'Call us and say what you checked.'
      ]
    },
    leak: {
      title: 'Water leaking',
      warn: 'If water is near an outlet, a cord or the panel, do not touch it.',
      steps: [
        'Switch the system Off at the thermostat.',
        'If water is near electrical parts and you can reach the panel safely, switch off the breaker for the unit.',
        'If water is coming from a supply pipe, close the shut-off valve on that line.',
        'Move belongings away and put down towels or a bucket.',
        'Call us and tell us where the water is coming from.'
      ]
    },
    smell: {
      title: 'Gas or burning smell',
      warn: 'Rotten-egg smell: leave the building now. Do not use light switches, phones or flames inside. Call 911 or your gas company from outside.',
      steps: [
        'Gas smell: get everyone out first. Leave doors open on the way out.',
        'Burning or electrical smell: switch the system Off at the thermostat, then turn off its breaker if you can reach the panel safely.',
        'If you see smoke or flames, leave and call 911.',
        'Do not switch the system back on to test it.',
        'Once everyone is safe, call us.'
      ]
    },
    breaker: {
      title: 'Breaker keeps tripping',
      warn: '',
      steps: [
        'Do not reset the breaker again. Leave it off.',
        'Switch the system Off at the thermostat.',
        'Note which breaker it is and what was running when it tripped.',
        'Call us with those notes.'
      ]
    }
  };

  var root = document.querySelector('[data-demo-interaction="right-now-checklist"]');
  if (!root) return;
  var out = root.querySelector('[data-demo-output]');
  var notes = root.querySelector('.notes');
  var area = root.querySelector('#notes-text');
  var copyBtn = root.querySelector('#copy-notes');
  var status = root.querySelector('.notes__status');
  var current = null;

  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  function render(key) {
    current = STEPS[key];
    var html = '<h3>' + esc(current.title) + ': do this now</h3>';
    if (current.warn) html += '<p class="warn">' + esc(current.warn) + '</p>';
    html += '<ol>';
    current.steps.forEach(function (s, i) {
      html += '<li><label><input type="checkbox" data-step="' + i + '"><span>' + esc(s) + '</span></label></li>';
    });
    html += '</ol><p class="small">Tick the steps you have done. They go into your call notes below.</p>';
    out.innerHTML = html;
    notes.hidden = false;
    status.textContent = '';
    updateNotes();
  }

  function updateNotes() {
    if (!current) return;
    var done = [].slice.call(out.querySelectorAll('input[type=checkbox]:checked')).map(function (c) {
      return '- ' + current.steps[+c.getAttribute('data-step')];
    });
    area.value = 'Problem: ' + current.title + '\n' +
      'Steps already done:\n' + (done.length ? done.join('\n') : '- none yet') + '\n' +
      'Address and best callback number: ';
  }

  root.addEventListener('change', function (e) {
    if (e.target.name === 'problem') render(e.target.value);
    else if (e.target.hasAttribute('data-step')) updateNotes();
  });

  copyBtn.addEventListener('click', function () {
    var done = function () { status.textContent = 'Copied. Paste it into a text or keep it open for the call.'; };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(area.value).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      area.removeAttribute('readonly'); area.select();
      try { document.execCommand('copy'); done(); } catch (err) { status.textContent = 'Select the notes and copy them.'; }
      area.setAttribute('readonly', '');
    }
  });

  // Subtle scroll reveals, skipped when reduced motion is requested.
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var els = document.querySelectorAll('.srv, .how__steps li, .qa details, .creds div');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    els.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }
})();
