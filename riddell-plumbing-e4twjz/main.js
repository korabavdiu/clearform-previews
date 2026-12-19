(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  // Mobile menu
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Repair or replace guide (local only: nothing is sent anywhere)
  var form = document.getElementById("guide-form");
  var lean = document.getElementById("g-lean");
  var why = document.getElementById("g-why");
  var note = document.getElementById("g-note");
  var mail = document.getElementById("g-mail");
  var copyBtn = document.getElementById("g-copy");
  var copied = document.getElementById("g-copied");
  var EMAIL = "riddellplumbing@riddellplumbing.com";

  function picked(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? { score: Number(el.value), say: el.getAttribute("data-say") } : null;
  }

  function update(final) {
    var system = document.getElementById("g-system").value;
    var a = picked("age"), f = picked("fails"), c = picked("comfort"), b = picked("bills");
    var answers = [a, f, c, b];
    var done = answers.filter(Boolean).length;

    if (done < 4) {
      lean.textContent = final
        ? "Answer all four questions first (" + (4 - done) + " still open)."
        : (done ? done + " of 4 answered. " + (4 - done) + " to go." : "Answer the four questions to see where you stand.");
      why.textContent = done
        ? "About your " + system + " so far: " + answers.filter(Boolean).map(function (x) { return x.say; }).join("; ") + ". Nothing is sent anywhere."
        : "Nothing is sent anywhere. The guidance stays on this page.";
    } else {
      var total = a.score + f.score + c.score + b.score;
      var text;
      if (total <= 2) {
        lean.textContent = "Repair looks like the sensible place to start.";
        text = "A fairly young " + system + " with one problem and no knock-on effects usually earns a repair first. A plumber will confirm once it’s been looked at.";
      } else if (total <= 5) {
        lean.textContent = "It could go either way. Ask for both options.";
        text = "There are signs on both sides. Ask the plumber to talk you through repairing the " + system + " and replacing it, and why they’d pick one.";
      } else {
        lean.textContent = "Worth talking about replacement.";
        text = "Age, repeat trouble and daily hassle together are the usual reasons people replace rather than patch. A visit confirms whether that’s true for your " + system + ".";
      }
      if (f.score === 2 && a.score === 0) {
        text += " When something fairly new keeps failing, it’s worth finding out why before replacing anything.";
      }
      if (b.score === 2) {
        text += " A jump in the water bill you can’t explain can point to a leak you can’t see. Mention it when you call.";
      }
      text += " No prices here: those come after a plumber has seen the job.";
      why.textContent = text;
    }

    var details = answers.filter(Boolean).map(function (x) { return x.say; });
    var body = "Hello Riddell Plumbing,\n\nI’d like a visit to look at our " + system +
      " and confirm whether it should be repaired or replaced." +
      (details.length ? "\n\nWhat I can tell you: " + details.join("; ") + "." : "") +
      "\n\nPlease call me to arrange a time.\nName: ____\nPhone: ____\nAddress: ____";
    note.value = body;
    mail.setAttribute("href", "mailto:" + EMAIL + "?subject=" +
      encodeURIComponent("Visit request: repair or replace " + system) +
      "&body=" + encodeURIComponent(body));
    copied.textContent = "";
  }

  if (form) {
    form.addEventListener("change", function () { update(false); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      update(true);
      lean.focus && lean.setAttribute("tabindex", "-1");
      lean.focus();
    });
    update(false);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      function fallback() {
        note.removeAttribute("readonly");
        note.select();
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        note.setAttribute("readonly", "");
        copied.textContent = ok ? "Note copied. Paste it into an email or text." : "Select the note and copy it by hand.";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(note.value).then(function () {
          copied.textContent = "Note copied. Paste it into an email or text.";
        }, fallback);
      } else {
        fallback();
      }
    });
  }

  // Gentle reveals
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var targets = document.querySelectorAll(".valves li, .steps li, .ledger, .founder, .qa, .area-map");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    targets.forEach(function (t) { t.classList.add("reveal"); io.observe(t); });
  }
})();
