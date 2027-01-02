// Local only: nothing here sends, stores or tracks anything.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var steps = $('steps'), say = $('say'), fault = $('fault'), system = $('system'), town = $('town');
  var emergency = $('emergency'), copy = $('copy'), status = $('status');

  // Each list takes the control the customer actually has: a thermostat, or the Mitsubishi Electric remote / phone app.
  var advice = {
    heat: { fault: 'has no heat.', steps: function (m) { return [
      m ? 'On the remote or your phone, choose Heat, a few degrees above the room.' : 'Set the thermostat to Heat, a few degrees above the room.',
      m ? 'Remote blank? Change its batteries.' : 'Screen blank? Change its batteries, if it has them.',
      'Look for a tripped breaker. Reset it once only.',
      m ? 'Check that nothing blocks the air at the indoor unit.' : 'Check that the air filter is not clogged and nothing blocks the vents.',
      'Never heat the house with an oven or a grill.']; } },
    cool: { fault: 'has no cooling.', steps: function (m) { return [
      m ? 'On the remote or your phone, choose Cool, a few degrees below the room.' : 'Set the thermostat to Cool, a few degrees below the room.',
      'Look for a tripped breaker. Reset it once only.',
      'Move leaves and boxes away from the outdoor unit. Do not open it.',
      'See ice? Switch cooling off and let it thaw.',
      'Move anyone who feels the heat to a cooler place. Faint or confused: call 911.']; } },
    leak: { fault: 'is leaking water.', steps: function (m) { return [
      'Keep away from water near outlets, cords or the breaker panel.',
      'Switch the system off ' + (m ? 'with the remote or your phone.' : 'at the thermostat.'),
      'Put down a bucket and towels.',
      'Is it a water pipe, not the system? Close the main shut-off valve.',
      'Take a photo of where the water starts.']; } },
    burn: { fault: 'smells of burning.', steps: function (m) { return [
      'Smoke or flames? Everyone out, then call 911.',
      'No smoke: switch the system off ' + (m ? 'with the remote or your phone.' : 'at the thermostat.'),
      'Turn off its breaker, if the panel is safe to reach.',
      'Leave it off. Do not restart it to test.']; } },
    trip: { fault: 'keeps tripping the breaker.', steps: function (m) { return [
      'Panel hot, buzzing or smelling? Do not touch it. Get out and call 911.',
      'Switch the system off ' + (m ? 'with the remote or your phone.' : 'at the thermostat.'),
      'Reset the breaker once: fully off, then on.',
      'If it trips again, leave it off.',
      'Note what was running when it tripped.']; } },
    gas: { steps: function () { return [
      'Get everyone out now. Leave the door open behind you.',
      'Do not touch light switches or flames, or use a phone indoors.',
      'From outside, call 911 or your gas company.',
      'Stay out until they say it is safe. Then call us.']; } }
  };

  function current() { return document.querySelector('input[name=sign]:checked').value; }
  function list() { return advice[current()].steps(system.value === 'mitsubishi'); }
  function message() {
    return 'My ' + system.options[system.selectedIndex].text + ' ' + advice[current()].fault + ' I am in ' + town.value + '.';
  }
  function draw() {
    var gas = current() === 'gas';
    steps.replaceChildren.apply(steps, list().map(function (t) {
      var li = document.createElement('li'); li.textContent = t; return li;
    }));
    say.hidden = gas;
    emergency.hidden = !gas;
    $('callus').hidden = gas;
    if (!gas) fault.textContent = advice[current()].fault;
    copy.textContent = gas ? 'Copy steps' : 'Copy steps and message';
    status.textContent = '';
  }

  document.querySelectorAll('input[name=sign]').forEach(function (r) { r.addEventListener('change', draw); });
  system.addEventListener('change', draw);
  town.addEventListener('change', function () { status.textContent = ''; });

  copy.addEventListener('click', function () {
    var text = list().map(function (t, i) { return (i + 1) + '. ' + t; }).join('\n');
    if (current() !== 'gas') text += '\n\n' + message() + '\n(913) 722-6216';
    var ok = function () { status.textContent = 'Copied'; };
    var fallback = function () {
      var a = document.createElement('textarea');
      a.value = text; a.style.position = 'fixed'; a.style.opacity = '0';
      document.body.appendChild(a); a.select();
      var done = document.execCommand('copy');
      a.remove(); copy.focus();
      status.textContent = done ? 'Copied' : 'Copying is blocked here. Select the text instead.';
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fallback);
    else fallback();
  });

  // The browser may restore an earlier choice after a reload.
  if (current() !== 'heat' || system.value !== 'lennox') draw();
}());
