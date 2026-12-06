/* Veil landing — interactions. No tracking, no network calls. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* nav */
  var nav = document.getElementById("nav");
  var onScroll = function () { if (nav) nav.classList.toggle("scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var toggle = document.getElementById("navToggle");
  if (toggle) toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    a.addEventListener("click", function () { nav.classList.remove("open"); if (toggle) toggle.setAttribute("aria-expanded", "false"); });
  });

  /* reveal */
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add("in"); }); }

  /* marquee: duplicate for a seamless loop */
  var track = document.getElementById("railTrack");
  if (track) { track.innerHTML += track.innerHTML; track.querySelectorAll(".chip").forEach(function (c, i, all) { if (i >= all.length / 2) c.setAttribute("aria-hidden", "true"); }); }

  /* card spotlight */
  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* copy buttons */
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var done = function () { var t = b.textContent; b.textContent = "Copied"; setTimeout(function () { b.textContent = t; }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.getAttribute("data-copy")).then(done, done); else done();
    });
  });

  /* billing toggle */
  document.querySelectorAll("[data-billing]").forEach(function (b) {
    b.addEventListener("click", function () {
      var mode = b.getAttribute("data-billing");
      document.querySelectorAll("[data-billing]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      document.querySelectorAll("[data-price-" + mode + "]").forEach(function (el) { el.textContent = el.getAttribute("data-price-" + mode); });
      document.querySelectorAll("[data-unit-" + mode + "]").forEach(function (el) { el.textContent = el.getAttribute("data-unit-" + mode); });
      document.querySelectorAll("[data-alt-" + mode + "]").forEach(function (el) { el.textContent = el.getAttribute("data-alt-" + mode); });
    });
  });

  /* hero interception loop */
  var body = document.getElementById("interceptBody");
  var status = document.getElementById("interceptStatus");
  var lat = document.getElementById("interceptLat");
  if (body && status) {
    var scenes = [
      { route: "codex → api.openai.com", parts: ["Fix the webhook for ", ["ada@northwind.io", "[EMAIL_001]"], ". Use ", ["sk_" + "live_51Hx…9Qz", "[STRIPE_KEY_001]"], " and ping ", ["10.4.18.22", "[IPV4_001]"]] },
      { route: "cursor → api.openai.com", parts: ["Why does ", ["postgres://app:Tr0ub4dor@db.internal/prod", "[DATABASE_URI_001]"], " time out for user ", ["chidi.okafor@acme.ng", "[EMAIL_001]"], "?"] },
      { route: "chatgpt.com", parts: ["Draft a reply to the customer with BVN ", ["22145678901", "[NIGERIA_BVN_001]"], " and phone ", ["+234 803 555 0142", "[PHONE_001]"], "."] }
    ];
    var head = body.parentElement.querySelector(".intercept-head b");
    var i = 0;
    var render = function (scene, safe) {
      body.innerHTML = "";
      scene.parts.forEach(function (p) {
        if (typeof p === "string") { body.appendChild(document.createTextNode(p)); return; }
        var s = document.createElement("span");
        s.className = "tok " + (safe ? "ph" : "raw");
        s.textContent = safe ? p[1] : p[0];
        body.appendChild(s);
      });
    };
    var play = function () {
      var scene = scenes[i % scenes.length]; i++;
      if (head) head.textContent = scene.route;
      render(scene, false);
      status.className = "status scan"; status.textContent = "Inspecting";
      setTimeout(function () {
        var n = scene.parts.filter(function (p) { return typeof p !== "string"; }).length;
        render(scene, true);
        status.className = "status safe"; status.textContent = n + " protected";
        if (lat) lat.textContent = (0.2 + Math.random() * 0.5).toFixed(1) + " ms";
      }, 1500);
    };
    play();
    if (!reduce) setInterval(play, 5200);
    else render(scenes[0], true);
  }

  /* in-browser demo (subset of detectors) */
  var input = document.getElementById("demoIn");
  var out = document.getElementById("demoOut");
  var count = document.getElementById("demoCount");
  if (input && out) {
    var luhn = function (num) {
      var d = num.replace(/\D/g, ""), sum = 0, alt = false;
      if (d.length < 13 || d.length > 19) return false;
      for (var k = d.length - 1; k >= 0; k--) { var n = +d[k]; if (alt) { n *= 2; if (n > 9) n -= 9; } sum += n; alt = !alt; }
      return sum % 10 === 0;
    };
    var RULES = [
      { t: "PRIVATE_KEY", block: true, re: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]+?-----END [A-Z ]*PRIVATE KEY-----/g },
      { t: "AWS_ACCESS_KEY", block: true, re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
      { t: "OPENAI_API_KEY", block: true, re: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/g },
      { t: "ANTHROPIC_API_KEY", block: true, re: /\bsk-ant-[A-Za-z0-9_-]{40,}/g },
      { t: "STRIPE_KEY", block: true, re: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{24,}\b/g },
      { t: "GITHUB_TOKEN", block: true, re: /\bgh[pousr]_[A-Za-z0-9]{36,}\b/g },
      { t: "DATABASE_URI", block: true, re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s:@]+:[^\s@]+@[^\s'"]+/g },
      { t: "CREDENTIAL", block: true, re: /\b(?:password|secret|api_key|token)\s*[:=]\s*["']([^"'\s]{8,})["']/gi, g: 1 },
      { t: "EMAIL", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
      { t: "NIGERIA_BVN", re: /\bBVN\b[^\d\n]{0,20}(\d{11})\b/gi, g: 1 },
      { t: "NIGERIA_NIN", re: /\bNIN\b[^\d\n]{0,20}(\d{11})\b/gi, g: 1 },
      { t: "CARD", re: /\b(?:\d[ -]?){13,19}\b/g, v: luhn },
      { t: "PHONE", re: /(?:\+\d{1,3}[\s-]?)?\(?\d{3,4}\)?[\s-]?\d{3}[\s-]?\d{4}\b/g },
      { t: "IPV4", re: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, v: function (ip) { return !/^(127\.|0\.|192\.0\.2\.|198\.51\.100\.|203\.0\.113\.)/.test(ip); } }
    ];
    var SAMPLES = [
      "Hi, can you help me write a refund email for our customer Ada Obi (ada.obi@northwind.io, +234 803 555 0142)?\nHer card ending 4242 was charged twice: 4242 4242 4242 4242.\nOur support server is at 10.4.18.22 if you need the logs.",
      "Why does my deploy fail? Here is my .env:\n\nDATABASE_URL=postgres://app:Tr0ub4dor@db.internal:5432/prod\nAWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\nSTRIPE_KEY=" + "sk_" + "live_" + "51Hx8KqLz2eYvA9QzT4mNb7Rw\nadmin_email=ops@acme.ng",
      "Summarise this KYC record for the compliance team:\nName: Chidi Okafor\nBVN: 22145678901\nNIN: 70123456789\nEmail: chidi.okafor@acme.ng\nPhone: 0803 555 0199"
    ];
    var esc = function (s) { return s.replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); };
    var run = function () {
      var text = input.value, spans = [];
      RULES.forEach(function (r) {
        r.re.lastIndex = 0; var m;
        while ((m = r.re.exec(text))) {
          var val = r.g ? m[r.g] : m[0];
          var start = m.index + (r.g ? m[0].indexOf(val) : 0);
          if (r.v && !r.v(val)) continue;
          spans.push({ s: start, e: start + val.length, t: r.t, block: !!r.block, val: val });
        }
      });
      spans.sort(function (a, b) { return a.s - b.s || (b.e - b.s) - (a.e - a.s); });
      var kept = [], end = -1;
      spans.forEach(function (sp) { if (sp.s >= end) { kept.push(sp); end = sp.e; } });
      var counters = {}, seen = {}, html = "", pos = 0, blocked = [];
      kept.forEach(function (sp) {
        var key = sp.t + "|" + sp.val;
        if (!seen[key]) { counters[sp.t] = (counters[sp.t] || 0) + 1; seen[key] = "[" + sp.t + "_" + String(counters[sp.t]).padStart(3, "0") + "]"; }
        html += esc(text.slice(pos, sp.s)) + "<mark>" + seen[key] + "</mark>";
        pos = sp.e;
        if (sp.block && blocked.indexOf(sp.t) === -1) blocked.push(sp.t);
      });
      html += esc(text.slice(pos));
      var banner = blocked.length ? '<span class="blocked">Blocked under the Strict and Balanced policies: contains ' + blocked.join(", ") + '. Shown here with placeholders so you can see what was found.</span>' : "";
      out.innerHTML = banner + html;
      if (count) count.textContent = kept.length + (kept.length === 1 ? " item protected" : " items protected");
    };
    document.querySelectorAll("[data-sample]").forEach(function (b) {
      b.addEventListener("click", function () {
        input.value = SAMPLES[+b.getAttribute("data-sample")];
        document.querySelectorAll("[data-sample]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        run();
      });
    });
    input.value = SAMPLES[0];
    input.addEventListener("input", run);
    run();
  }
})();

// close mobile menu with Escape
document.addEventListener("keydown", function (e) {
  if (e.key !== "Escape") return;
  var nav = document.getElementById("nav"), t = document.getElementById("navToggle");
  if (nav && nav.classList.contains("open")) { nav.classList.remove("open"); if (t) { t.setAttribute("aria-expanded", "false"); t.focus(); } }
});
