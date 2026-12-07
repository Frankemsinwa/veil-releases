/* Veil site graphics: dot-matrix background, hero crystal, pixel mark.
   Plain canvas, no libraries. Everything is decorative (aria-hidden) and
   respects prefers-reduced-motion. */
(function () {
  "use strict";
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  var ACC = "35,199,132";
  var DPR = Math.min(window.devicePixelRatio || 1, 2);

  function fit(canvas) {
    var r = canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(w * DPR); canvas.height = Math.round(h * DPR);
    var ctx = canvas.getContext("2d"); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { w: w, h: h, ctx: ctx };
  }
  function visibleLoop(el, draw) {
    var on = true, raf = 0;
    function tick(t) { raf = 0; if (!on || document.hidden) return; draw(t); raf = requestAnimationFrame(tick); }
    function start() { if (!raf && on && !document.hidden) raf = requestAnimationFrame(tick); }
    if ("IntersectionObserver" in window && el) {
      new IntersectionObserver(function (es) { on = es[0].isIntersecting; start(); }, { rootMargin: "100px" }).observe(el);
    }
    document.addEventListener("visibilitychange", start);
    start();
    return start;
  }

  /* ------------------------------------------------------------------
     1. Background: a dot matrix. Dots brighten around the cursor; a slow
        scan line passes down the screen and briefly "veils" a few dots
        into green blocks, the way Veil swaps values for placeholders.
     ------------------------------------------------------------------ */
  function background() {
    var c = document.createElement("canvas");
    c.className = "bgfx"; c.setAttribute("aria-hidden", "true");
    document.body.insertBefore(c, document.body.firstChild);
    var G = 28, S, mx = -9999, my = -9999, scan = -100, blocks = [];
    function size() { S = fit(c); }
    size(); window.addEventListener("resize", size);
    window.addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener("pointerleave", function () { mx = my = -9999; });

    function draw() {
      var ctx = S.ctx, w = S.w, h = S.h;
      ctx.clearRect(0, 0, w, h);
      var off = (window.scrollY * 0.25) % G;
      for (var y = G / 2 - off; y < h + G; y += G) {
        for (var x = G / 2; x < w; x += G) {
          var dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy, a = 0.09, s = 1.4;
          if (d2 < 32400) { var k = 1 - Math.sqrt(d2) / 180; a += k * 0.55; s += k * 2.2; }
          var ds = Math.abs(y - scan);
          if (ds < 18) { a += (1 - ds / 18) * 0.22; }
          ctx.fillStyle = "rgba(240,240,240," + a.toFixed(3) + ")";
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
          if (!RM && ds < 1.2 && Math.random() < 0.012) blocks.push({ x: x, y: y + off, life: 1 });
        }
      }
      for (var i = blocks.length - 1; i >= 0; i--) {
        var b = blocks[i]; b.life -= 0.006;
        if (b.life <= 0) { blocks.splice(i, 1); continue; }
        ctx.fillStyle = "rgba(" + ACC + "," + (b.life * 0.55).toFixed(3) + ")";
        ctx.fillRect(b.x - 5, b.y - off - 5, 10, 10);
      }
      if (!RM) { scan += 0.9; if (scan > h + 100) scan = -100; }
    }
    if (RM) { draw(); window.addEventListener("resize", draw); window.addEventListener("scroll", draw, { passive: true }); return; }
    visibleLoop(null, draw);
  }

  /* ------------------------------------------------------------------
     2. Hero: a faceted crystal (the protected core) with wireframe data
        cubes around it. Pointer tilts the scene; cubes near the pointer
        get veiled (turn green). Tap or click to veil all of them.
     ------------------------------------------------------------------ */
  function hero() {
    var wrap = document.getElementById("heroArt"); if (!wrap) return;
    var c = wrap.querySelector("canvas"), S = fit(c);
    window.addEventListener("resize", function () { S = fit(c); });
    var p = (1 + Math.sqrt(5)) / 2;
    var V = [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]];
    var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    var CE = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    var CV = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
    // cube cluster, roughly like a staircase of data blocks around the core
    var cubes = [
      [-2.9, -1.6, 0.4, 0.55], [-2.2, -0.4, -1.4, 0.45], [-3.3, 0.6, 0.9, 0.6], [-1.9, 1.7, 0.2, 0.5],
      [2.6, 1.6, 0.8, 0.5], [3.1, 0.2, -0.6, 0.42], [2.3, -1.9, 0.6, 0.38], [-0.4, 2.7, -1.1, 0.4],
      [0.6, -2.8, 1.2, 0.44], [-3.6, -0.6, -0.9, 0.34], [3.5, -1.0, 1.3, 0.3], [1.4, 2.9, 1.0, 0.34]
    ].map(function (q) { return { x: q[0], y: q[1], z: q[2], s: q[3], v: 0, t: 0, spin: Math.random() * 6 }; });
    var dots = []; for (var i = 0; i < 26; i++) dots.push({ x: (Math.random() - 0.5) * 9, y: (Math.random() - 0.5) * 7, z: (Math.random() - 0.5) * 5, r: 0.04 + Math.random() * 0.07 });
    var tx = 0, ty = 0, rx = 0, ry = 0, px = -1, py = -1, burst = 0;

    wrap.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      tx = (px / r.width - 0.5) * 1.1; ty = (py / r.height - 0.5) * 0.8;
    });
    wrap.addEventListener("pointerleave", function () { px = py = -1; tx = ty = 0; });
    wrap.addEventListener("click", function () { burst = 1; });

    function rot(v, ax, ay) {
      var x = v[0], y = v[1], z = v[2];
      var cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
      var x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      var y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      return [x1, y1, z2];
    }
    function proj(v, w, h, k) { var d = 9 / (9 + v[2]); return [w / 2 + v[0] * k * d, h / 2 + v[1] * k * d, d]; }

    function draw(t) {
      var ctx = S.ctx, w = S.w, h = S.h, k = Math.min(w, h) / 9.4;
      var time = (t || 0) / 1000;
      rx += ((RM ? 0 : ty) - rx) * 0.06; ry += ((RM ? 0 : tx) - ry) * 0.06;
      var ay = ry + (RM ? 0.5 : time * 0.22), ax = rx - 0.25;
      ctx.clearRect(0, 0, w, h);

      // floating dots
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i], q = rot([d.x, d.y + Math.sin(time + i) * 0.15, d.z], ax * 0.6, ay * 0.4), pp = proj(q, w, h, k);
        ctx.beginPath(); ctx.arc(pp[0], pp[1], Math.max(1, d.r * k * pp[2]), 0, 6.283);
        ctx.strokeStyle = "rgba(240,240,240," + (0.18 + 0.25 * (pp[2] - 0.6)).toFixed(2) + ")"; ctx.lineWidth = 1; ctx.stroke();
      }

      // cubes behind the core first, then the core, then cubes in front
      var cs = cubes.map(function (cb) {
        var cc = rot([cb.x, cb.y + (RM ? 0 : Math.sin(time * 0.8 + cb.spin) * 0.12), cb.z], ax, ay * 0.5);
        return { cb: cb, c: cc };
      }).sort(function (a, b) { return b.c[2] - a.c[2]; });

      function drawCube(o) {
        var cb = o.cb, ca = cb.spin + (RM ? 0 : time * 0.4), pts = [];
        for (var j = 0; j < 8; j++) {
          var lv = rot([CV[j][0] * cb.s, CV[j][1] * cb.s, CV[j][2] * cb.s], 0.5, ca);
          pts.push(proj([o.c[0] + lv[0], o.c[1] + lv[1], o.c[2] + lv[2]], w, h, k));
        }
        var cp = proj(o.c, w, h, k);
        if (px >= 0) { var dx = cp[0] - px, dy = cp[1] - py; if (dx * dx + dy * dy < 4200) cb.t = 1; }
        if (burst > 0.98) cb.t = 1;
        cb.v += (cb.t - cb.v) * 0.12; cb.t = Math.max(0, cb.t - 0.004);
        var alpha = 0.35 + 0.4 * (cp[2] - 0.6);
        if (cb.v > 0.02) {
          ctx.fillStyle = "rgba(" + ACC + "," + (cb.v * 0.85).toFixed(3) + ")";
          // fill the silhouette using the front face approximation (hull of points)
          var hull = convex(pts.map(function (p2) { return [p2[0], p2[1]]; }));
          ctx.beginPath(); ctx.moveTo(hull[0][0], hull[0][1]); for (var m = 1; m < hull.length; m++) ctx.lineTo(hull[m][0], hull[m][1]); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = cb.v > 0.5 ? "rgba(" + ACC + ",1)" : "rgba(240,240,240," + alpha.toFixed(2) + ")";
        ctx.lineWidth = 1.2; ctx.beginPath();
        for (var e = 0; e < CE.length; e++) { var a = pts[CE[e][0]], b = pts[CE[e][1]]; ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }
        ctx.stroke();
      }
      var back = cs.filter(function (o) { return o.c[2] > 0; }), front = cs.filter(function (o) { return o.c[2] <= 0; });
      back.forEach(drawCube);

      // the crystal
      var R = 2.05 + (RM ? 0 : Math.sin(time * 1.3) * 0.03);
      var P = V.map(function (v) { var r = rot([v[0] * R / 1.9, v[1] * R / 1.9, v[2] * R / 1.9], ax + time * 0.15, ay * 1.6); return r; });
      var faces = F.map(function (f) {
        var a = P[f[0]], b = P[f[1]], cc = P[f[2]];
        var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = cc[0] - a[0], vy = cc[1] - a[1], vz = cc[2] - a[2];
        var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        return { f: f, z: (a[2] + b[2] + cc[2]) / 3, n: [nx / nl, ny / nl, nz / nl] };
      }).sort(function (a, b) { return b.z - a.z; });
      var L = [-0.45, -0.6, -0.66];
      faces.forEach(function (fc) {
        if (fc.n[2] > 0.05) return; // back face
        var lum = Math.max(0, -(fc.n[0] * L[0] + fc.n[1] * L[1] + fc.n[2] * L[2]));
        var g = Math.round(28 + lum * 200);
        var q = fc.f.map(function (ix) { return proj(P[ix], w, h, k); });
        ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.closePath();
        ctx.fillStyle = burst > 0.05 ? "rgb(" + Math.round(g * (1 - burst * 0.6)) + "," + Math.round(g * (1 - burst * 0.6) + burst * 120) + "," + Math.round(g * (1 - burst * 0.6) + burst * 70) + ")" : "rgb(" + g + "," + g + "," + g + ")";
        ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 0.8; ctx.stroke();
      });
      front.forEach(drawCube);
      if (burst > 0) burst = Math.max(0, burst - 0.012);
    }
    if (RM) { draw(0); window.addEventListener("resize", function () { draw(0); }); wrap.addEventListener("click", function () { draw(0); }); return; }
    visibleLoop(wrap, draw);
  }

  function convex(pts) {
    pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i;
    for (i = 0; i < pts.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0) lo.pop(); lo.push(pts[i]); }
    for (i = pts.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], pts[i]) <= 0) up.pop(); up.push(pts[i]); }
    up.pop(); lo.pop(); return lo.concat(up);
  }

  /* ------------------------------------------------------------------
     3. Pixel mark: the Veil hawk rebuilt from square pixels. The pixels
        fly in when the section appears and scatter away from the pointer.
     ------------------------------------------------------------------ */
  function pixelMark() {
    var wrap = document.getElementById("pixelMark"); if (!wrap) return;
    var c = wrap.querySelector("canvas"), S = fit(c);
    var N = FINE ? 72 : 56, parts = [], ready = false, entered = RM, mx = -9999, my = -9999;
    var img = new Image();
    img.onload = function () {
      var o = document.createElement("canvas"); o.width = o.height = N;
      var ox = o.getContext("2d"); ox.drawImage(img, 0, 0, N, N);
      var d = ox.getImageData(0, 0, N, N).data;
      for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
        var i = (y * N + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
        var lum = 0.3 * r + 0.59 * g + 0.11 * b;
        if (lum < 34) continue;
        var green = g > r + 40 && g > b + 15;
        var tone = lum > 165 ? 236 : lum > 105 ? 170 : lum > 60 ? 108 : 62;
        parts.push({ hx: x, hy: y, x: Math.random() * N, y: N + Math.random() * N * 0.6, vx: 0, vy: 0, col: green ? "rgb(" + ACC + ")" : "rgb(" + tone + "," + tone + "," + tone + ")" });
      }
      ready = true; if (RM) { parts.forEach(function (p) { p.x = p.hx; p.y = p.hy; }); draw(); }
    };
    img.src = wrap.getAttribute("data-src") || "assets/veil-mark.png";
    window.addEventListener("resize", function () { S = fit(c); if (RM) draw(); });
    wrap.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * N; my = (e.clientY - r.top) / r.height * N; });
    wrap.addEventListener("pointerleave", function () { mx = my = -9999; });
    wrap.addEventListener("click", function () { parts.forEach(function (p) { p.vx += (Math.random() - 0.5) * 6; p.vy += (Math.random() - 0.5) * 6; }); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) entered = true; }, { threshold: 0.25 }).observe(wrap);
    else entered = true;

    function draw() {
      if (!ready) return;
      var ctx = S.ctx, cell = S.w / N;
      ctx.clearRect(0, 0, S.w, S.h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!RM) {
          if (entered) { p.vx += (p.hx - p.x) * 0.045; p.vy += (p.hy - p.y) * 0.045; }
          var dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 64) { var f = (64 - d2) / 64 * 0.9, dd = Math.sqrt(d2) || 1; p.vx += dx / dd * f; p.vy += dy / dd * f; }
          p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy;
        }
        ctx.fillStyle = p.col;
        ctx.fillRect(p.x * cell, p.y * cell, cell * 0.84, cell * 0.84);
      }
    }
    if (!RM) visibleLoop(wrap, draw);
  }

  function boot() { background(); hero(); pixelMark(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
