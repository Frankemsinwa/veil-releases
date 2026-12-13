/* Veil hero: a product window that shows one real request being protected.
   Types the prompt, lists what Veil found, shows what the provider receives,
   then streams the reply and puts the real values back. */
(function () {
  var root = document.getElementById("product");
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var el = { prompt: $("pwPrompt"), reply: $("pwReply"), finds: $("pwFinds"), wire: $("pwWire"), route: $("pwRoute"), project: $("pwProject"), model: $("pwModel"), agent: $("pwAgent"), lat: $("pwLat"), rcpt: $("pwRcpt") };
  var tabs = root.querySelectorAll("[data-scene]");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var S = function (type, real, tok, mask) { return { type: type, real: real, tok: tok, mask: mask || real }; };
  var scenes = [
    {
      project: "northwind-api", ctx: "src/webhooks.ts", agent: "Codex", route: "api.openai.com", lat: "0.3 ms", rcpt: "#a91f",
      v: [S("Email", "ada@northwind.io", "[EMAIL_001]"), S("Stripe key", "sk_" + "live_51Hx…9Qz", "[STRIPE_KEY_001]", "sk_live_51H…"), S("IP address", "10.4.18.22", "[IPV4_001]")],
      prompt: ["Fix the webhook for ", 0, ". Use ", 1, " and ping ", 2, " when it fails."],
      reply: ["Done. Failed events now email ", 0, ", the key ", 1, " moved to STRIPE_SECRET, and there is a health check for ", 2, "."]
    },
    {
      project: "acme-ledger", ctx: "db/pool.ts", agent: "Cursor", route: "api.openai.com", lat: "0.2 ms", rcpt: "#3c07",
      v: [S("Database URL", "postgres://app:Tr0ub4dor@db.internal/prod", "[DATABASE_URI_001]", "postgres://app:Tr0…"), S("Email", "chidi.okafor@acme.ng", "[EMAIL_001]")],
      prompt: ["Why does ", 0, " time out for user ", 1, "?"],
      reply: ["The pool on ", 0, " allows 5 connections. Raise it to 20, then run the report for ", 1, " again."]
    },
    {
      project: "Support inbox", ctx: "chatgpt.com", agent: "ChatGPT", route: "chatgpt.com", lat: "0.4 ms", rcpt: "#e2b8",
      v: [S("Nigerian BVN", "22145678901", "[NIGERIA_BVN_001]"), S("Phone", "+234 803 555 0142", "[PHONE_001]")],
      prompt: ["Draft a reply to the customer with BVN ", 0, " and phone ", 1, "."],
      reply: ["Hello, thank you for confirming BVN ", 0, ". We will call you on ", 1, " within one business day."]
    }
  ];

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var run = 0, current = 0, visible = true, timer = null;
  var wait = function (ms, id) { return new Promise(function (res, rej) { timer = setTimeout(function () { id === run ? res() : rej("x"); }, ms); }); };
  var until = function (id) { return new Promise(function (res, rej) { (function check() { if (id !== run) return rej("x"); if (visible && !document.hidden) return res(); timer = setTimeout(check, 400); })(); }); };

  var wireHTML = function (sc) {
    var body = sc.prompt.map(function (p) { return typeof p === "number" ? '<span class="tok">' + sc.v[p].tok + "</span>" : esc(p); }).join("");
    return '<span class="k">POST</span> /v1/responses\n<span class="m">{ "input": "</span>' + body + '<span class="m">" }</span>';
  };
  var findsHTML = function (sc) {
    return sc.v.map(function (v) {
      return '<li><span class="ft">' + v.type + '</span><span class="fo">' + esc(v.mask) + '</span><span class="fa" aria-hidden="true">→</span><span class="tok">' + v.tok + "</span></li>";
    }).join("");
  };
  var promptHTML = function (sc, n) {
    // n = number of characters to show (Infinity for all)
    var out = "", left = n;
    for (var i = 0; i < sc.prompt.length && left > 0; i++) {
      var p = sc.prompt[i], txt = typeof p === "number" ? sc.v[p].real : p;
      var part = txt.slice(0, left); left -= part.length;
      out += typeof p === "number" ? '<span class="raw">' + esc(part) + "</span>" : esc(part);
    }
    return out;
  };
  var promptLen = function (sc) { return sc.prompt.reduce(function (a, p) { return a + (typeof p === "number" ? sc.v[p].real : p).length; }, 0); };
  var replyHTML = function (sc, words, restored) {
    // stream by segments; tokens appear whole
    var segs = [];
    sc.reply.forEach(function (p) {
      if (typeof p === "number") segs.push({ v: p });
      else p.split(/(\s+)/).forEach(function (w) { if (w) segs.push({ t: w }); });
    });
    var shown = segs.slice(0, words);
    return {
      total: segs.length,
      html: shown.map(function (s) {
        if (s.t !== undefined) return esc(s.t);
        var v = sc.v[s.v];
        return restored ? '<span class="back">' + esc(v.real) + "</span>" : '<span class="tok">' + v.tok + "</span>";
      }).join("")
    };
  };

  var setMeta = function (sc, i) {
    el.project.textContent = sc.project; el.model.textContent = sc.ctx; el.agent.textContent = sc.agent;
    el.route.textContent = sc.route; el.lat.textContent = sc.lat; el.rcpt.textContent = sc.rcpt;
    tabs.forEach(function (t, k) { t.classList.toggle("on", k === i); t.setAttribute("aria-selected", k === i ? "true" : "false"); });
  };
  var finalState = function (i) {
    var sc = scenes[i]; setMeta(sc, i);
    el.prompt.innerHTML = promptHTML(sc, Infinity);
    el.finds.innerHTML = findsHTML(sc); el.finds.querySelectorAll("li").forEach(function (li) { li.classList.add("in"); });
    el.wire.innerHTML = wireHTML(sc); el.wire.classList.add("in");
    el.reply.innerHTML = replyHTML(sc, 1e9, true).html; root.classList.add("replied");
  };

  var play = function (i) {
    var id = ++run; clearTimeout(timer); current = i;
    var sc = scenes[i]; setMeta(sc, i);
    if (reduce) { finalState(i); return; }
    el.prompt.innerHTML = ""; el.reply.innerHTML = ""; el.finds.innerHTML = ""; el.wire.innerHTML = ""; el.wire.classList.remove("in");
    root.classList.remove("replied", "sent");
    var n = 0, L = promptLen(sc);
    until(id)
      .then(function step() { if (n >= L) return; n = Math.min(L, n + 2); el.prompt.innerHTML = promptHTML(sc, n) + '<span class="cursor"></span>'; return wait(24, id).then(step); })
      .then(function () { el.prompt.innerHTML = promptHTML(sc, Infinity); root.classList.add("sent"); el.finds.innerHTML = findsHTML(sc); return wait(260, id); })
      .then(function () {
        var lis = el.finds.querySelectorAll("li"), k = 0;
        return (function next() { if (k >= lis.length) return; lis[k++].classList.add("in"); return wait(240, id).then(next); })();
      })
      .then(function () { el.wire.innerHTML = wireHTML(sc); el.wire.classList.add("in"); return wait(900, id); })
      .then(function () {
        root.classList.add("replied"); var w = 0, total = replyHTML(sc, 0).total;
        return (function next() { if (w > total) return; el.reply.innerHTML = replyHTML(sc, w++, false).html; return wait(55, id).then(next); })();
      })
      .then(function () { return wait(700, id); })
      .then(function () { el.reply.innerHTML = replyHTML(sc, 1e9, true).html; return wait(3600, id); })
      .then(function () { return until(id); })
      .then(function () { play((i + 1) % scenes.length); })
      .catch(function () {});
  };

  tabs.forEach(function (t) { t.addEventListener("click", function () { play(+t.getAttribute("data-scene")); }); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.15 }).observe(root);
  }
  play(0);

  /* 3D mouse-reactive parallax for the hero stage */
  var hero = document.querySelector(".hero");
  var hoverOk = window.matchMedia && window.matchMedia("(hover: hover)").matches;
  if (hero && !reduce && hoverOk) {
    var tx = 0, ty = 0, cx = 0, cy = 0, mx = 50, my = 38, tmx = 50, tmy = 38, raf = 0;
    var tick = function () {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      mx += (tmx - mx) * 0.12;
      my += (tmy - my) * 0.12;
      hero.style.setProperty("--px", cx.toFixed(4));
      hero.style.setProperty("--py", cy.toFixed(4));
      hero.style.setProperty("--mx", mx.toFixed(2) + "%");
      hero.style.setProperty("--my", my.toFixed(2) + "%");
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 || Math.abs(tmx - mx) > 0.05 || Math.abs(tmy - my) > 0.05) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var rx = (e.clientX - r.left) / r.width;
      var ry = (e.clientY - r.top) / r.height;
      tx = Math.max(-1, Math.min(1, (rx - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, (ry - 0.5) * 2));
      tmx = rx * 100;
      tmy = ry * 100;
      kick();
    }, { passive: true });
    hero.addEventListener("pointerleave", function () {
      tx = 0; ty = 0; tmx = 50; tmy = 38;
      kick();
    }, { passive: true });
  }
})();
