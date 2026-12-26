(function () {
  'use strict';
  var form = document.querySelector('[data-demo-interaction="service-service request"]');
  if (!form) return;
  var msg = document.getElementById('msg');
  var ready = document.getElementById('ready');
  var route = document.getElementById('route');
  var mail = document.getElementById('mail');
  var copyBtn = document.getElementById('copy');
  var copyState = document.getElementById('copy-state');

  var problems = {
    nocool: { line: 'My AC is running but not cooling (or not turning on).', kit: ['What the thermostat is set to and what it reads', 'Whether the outdoor unit is running or silent', 'When the air filter was last changed'] },
    noheat: { line: 'My heating is not coming on or not keeping the house warm.', kit: ['What the thermostat is set to and what it reads', 'Whether you can hear the system try to start', 'If it is gas heat: any smell of gas (if so, leave and call 911 or your gas utility first)'] },
    leak: { line: 'There is water leaking from or around my indoor unit.', kit: ['Where the water is (closet, attic, ceiling stain)', 'Whether the system is still running', 'A photo of the area if you can take one safely'] },
    noise: { line: 'My system is making an unusual noise or smell.', kit: ['What it sounds or smells like, in your words', 'Whether it happens at start-up or all the time', 'Which unit it comes from: indoor or outdoor'] },
    replace: { line: 'I would like a quote for a new AC or heating system.', kit: ['Rough age of the current system, if known', 'Brand and model from the unit label, if you can see it', 'Rooms that are always too hot or too cold'] },
    tuneup: { line: 'I would like to book a maintenance check.', kit: ['When the system was last serviced, if known', 'Any small issues you have noticed', 'Days and times that suit you'] }
  };
  var urgency = {
    now: { line: 'This is urgent — I need someone as soon as possible.', route: 'Urgent: calling is fastest. Jade Air answers 24/7 at (214) 923-7904. Read the request below on the phone.' },
    days: { line: 'Within the next few days would be fine.', route: 'Copy or email the request below, or call (214) 923-7904 to set a time.' },
    plan: { line: 'No rush — I am planning ahead and flexible on timing.', route: 'Email the request below and the team can reply with a time that suits.' }
  };

  function val(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function render() {
    var p = problems[val('problem')];
    var u = urgency[val('urgency')];
    var prop = val('property');
    var text = 'Hello Jade Air,\n\n' + p.line + '\n' + 'Property: ' + prop + ' in the Dallas area.\n' + u.line + '\n\n' + 'Address: ____________\nBest number to reach me: ____________\n\nThanks.';
    msg.textContent = text;
    route.textContent = u.route;
    form.setAttribute('data-urgency', val('urgency'));
    ready.innerHTML = '';
    p.kit.concat(['Your address and a number we can call back']).forEach(function (k) {
      var li = document.createElement('li');
      li.textContent = k;
      ready.appendChild(li);
    });
    mail.href = 'mailto:gilbert@jadeair.net?subject=' + encodeURIComponent('Service request: ' + p.line.replace(/\.$/, '')) + '&body=' + encodeURIComponent(text);
    copyState.textContent = '';
  }

  form.addEventListener('change', render);
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  copyBtn.addEventListener('click', function () {
    var text = msg.textContent;
    function done(ok) {
      copyState.textContent = ok ? 'Copied. Paste it into an email or text — nothing was sent from this page.' : 'Copy not available here: select the text above and copy it manually.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else {
      var r = document.createRange();
      r.selectNodeContents(msg);
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      done(ok);
    }
  });

  render();
})();
