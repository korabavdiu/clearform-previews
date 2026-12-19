// Service service request: local only. Nothing is sent; the output is a request the customer copies, prints or reads out.
(function () {
  'use strict';
  var form = document.getElementById('brief-form');
  var out = document.getElementById('brief-output');
  var copyBtn = document.getElementById('copy-brief');
  var printBtn = document.getElementById('print-brief');
  var status = document.getElementById('brief-status');
  if (!form || !out) return;

  var PROBLEMS = {
    drain: { say: 'a blocked or slow drain', ready: ['Which sinks, tubs or toilets are backing up', 'Whether more than one drain is slow at the same time', 'Where your cleanout is, if you know'] },
    waterline: { say: 'a water line leak or low water pressure', ready: ['Where the main shut-off valve is', 'Where you see water or damp ground', 'Whether the whole house or one tap has low pressure'] },
    heater: { say: 'a water heater problem', ready: ['Tank or tankless', 'Brand, size and date from the label on the unit', 'Gas or electric, and where it is installed'] },
    slab: { say: 'a suspected slab leak', ready: ['Warm or damp spots on the floor', 'A recent water bill that jumped', 'Whether the water meter moves with every tap off'] },
    gas: { say: 'gas piping work', ready: ['Which appliance or line is involved', 'Whether the gas is currently shut off', 'Any notice from the gas company'] },
    fixture: { say: 'a toilet, faucet or garbage disposal', ready: ['Which fixture and which room', 'Repair or replacement, if you already know', 'Brand or model if it is visible'] }
  };
  var URGENCY = {
    now: 'It is happening right now and I need emergency service.',
    today: 'I would like someone today if possible.',
    week: 'Any time this week works.',
    plan: 'I am planning ahead and would like to talk through a replacement.'
  };

  function val(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : null; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  var current = '';

  function render() {
    var property = val('property'), problem = val('problem'), urgency = val('urgency');
    out.textContent = '';
    if (!property && !problem && !urgency) {
      out.appendChild(el('p', 'brief-empty', 'Pick a property, a problem and an urgency. Your request appears here.'));
      copyBtn.disabled = printBtn.disabled = true; current = ''; return;
    }
    var p = problem ? PROBLEMS[problem] : null;
    if (problem === 'gas' && urgency === 'now') {
      out.appendChild(el('p', 'brief-warn', 'If you smell gas, leave the building first and call your gas company or 911 from outside.'));
    } else if (urgency === 'now') {
      out.appendChild(el('p', 'brief-warn', 'If water is running, close the main shut-off valve now, then call.'));
    }
    var msg = 'Hello, I need help with ' + (p ? p.say : '[pick a problem]') + ' at ' + (property || '[pick a property]') + ' in Dallas. ' +
      (urgency ? URGENCY[urgency] : '[pick an urgency]');
    out.appendChild(el('p', null, 'Read this out on the call:'));
    out.appendChild(el('p', 'brief-msg', msg));
    if (p) {
      out.appendChild(el('p', null, 'Have ready:'));
      var ul = el('ul');
      p.ready.concat(['Your address and the best number to reach you']).forEach(function (t) { ul.appendChild(el('li', null, t)); });
      out.appendChild(ul);
    }
    var complete = property && problem && urgency;
    current = complete ? msg + (p ? '\nHave ready: ' + p.ready.join('; ') : '') : '';
    copyBtn.disabled = printBtn.disabled = !complete;
    if (!complete) out.appendChild(el('p', 'brief-empty', 'Finish the three steps to copy or print.'));
    status.textContent = '';
  }

  form.addEventListener('change', render);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  copyBtn.addEventListener('click', function () {
    if (!current) return;
    var done = function () { status.textContent = 'Copied. Paste it into your notes or read it out when you call.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(current).then(done, function () { status.textContent = 'Copy was blocked by the browser. Select the text above instead.'; });
    } else { status.textContent = 'Select the text above to copy it.'; }
  });
  printBtn.addEventListener('click', function () { if (current) window.print(); });
})();
