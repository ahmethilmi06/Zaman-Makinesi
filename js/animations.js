(function (root) {
  "use strict";

  var glow = "142,182,255";
  var resolveTrip = null;
  var timers = [];

  function syncGlow() {
    var raw = getComputedStyle(document.documentElement).getPropertyValue("--glow").trim();
    var hex = raw.replace("#", "");
    if (hex.length === 3) {
      glow = hex.split("").map(function (c) { return parseInt(c + c, 16); }).join(",");
    } else if (hex.length === 6) {
      glow = [0, 2, 4].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }).join(",");
    }
  }

  function initStars() {
    var canvas = document.getElementById("stars");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var mobile = window.matchMedia("(max-width: 720px)").matches;
    var count = mobile ? 32 : 78;
    var w = 0;
    var h = 0;
    var raf = 0;
    var running = true;
    var dots = [];
    var resizeTimer = 0;

    function seed() {
      dots = [];
      for (var i = 0; i < count; i++) {
        dots.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * (mobile ? 1.1 : 1.5) + 0.3,
          a: Math.random() * 0.4 + 0.12,
          s: Math.random() * 0.07 + 0.015,
          p: Math.random() * Math.PI * 2
        });
      }
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var p = dots[i];
        p.y -= p.s;
        p.p += 0.008;
        if (p.y < -4) p.y = h + 4;
        var alpha = p.a * (0.65 + Math.sin(p.p) * 0.35);
        ctx.fillStyle = "rgba(" + glow + "," + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    });
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) raf = requestAnimationFrame(frame);
      else cancelAnimationFrame(raf);
    });
  }

  function initParallax() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    var px = 0;
    var py = 0;
    var frame = 0;
    window.addEventListener("pointermove", function (e) {
      px = (e.clientX / window.innerWidth - 0.5) * 14;
      py = (e.clientY / window.innerHeight - 0.5) * 8;
      if (frame) return;
      frame = requestAnimationFrame(function () {
        document.documentElement.style.setProperty("--px", px.toFixed(1) + "px");
        document.documentElement.style.setProperty("--py", py.toFixed(1) + "px");
        frame = 0;
      });
    }, { passive: true });
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function closeOverlay() {
    var overlay = document.getElementById("overlay");
    if (!overlay) return;
    overlay.hidden = true;
    overlay.classList.remove("is-running");
    document.body.classList.remove("is-locked");
    var app = document.getElementById("app");
    if (app) app.inert = false;
  }

  function skip() {
    if (!resolveTrip) return;
    clearTimers();
    closeOverlay();
    var done = resolveTrip;
    resolveTrip = null;
    done();
  }

  function pop(el) {
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }

  function countdown(opts) {
    return new Promise(function (resolve) {
      resolveTrip = resolve;
      var overlay = document.getElementById("overlay");
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("overlay-kicker").textContent = opts.kicker;
      document.getElementById("overlay-date").textContent = opts.dateLabel;
      var count = document.getElementById("overlay-count");
      var go = document.getElementById("overlay-go");
      count.hidden = false;
      go.hidden = true;
      count.textContent = "";
      overlay.hidden = false;
      document.body.classList.add("is-locked");
      document.getElementById("app").inert = true;
      overlay.focus();
      if (reduce) {
        count.hidden = true;
        go.hidden = false;
        timers.push(setTimeout(skip, 700));
        return;
      }
      overlay.classList.add("is-running");
      [3, 2, 1].forEach(function (n, i) {
        timers.push(setTimeout(function () {
          count.hidden = false;
          go.hidden = true;
          count.textContent = String(n);
          pop(count);
        }, 420 + i * 780));
      });
      timers.push(setTimeout(function () {
        count.hidden = true;
        go.hidden = false;
      }, 420 + 3 * 780));
      timers.push(setTimeout(skip, 420 + 3 * 780 + 1200));
    });
  }

  function init() {
    syncGlow();
    initParallax();
    requestAnimationFrame(initStars);
  }

  root.TMAnimations = {
    init: init,
    refresh: syncGlow,
    countdown: countdown,
    skip: skip
  };
})(typeof window !== "undefined" ? window : globalThis);
