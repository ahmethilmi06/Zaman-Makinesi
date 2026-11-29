(function (root) {
  "use strict";

  var dock = null;
  var scroller = null;
  var onChange = null;
  var years = [];
  var active = null;
  var muteUntil = 0;
  var scrollTimer = 0;

  function reduceMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function vertical() {
    return window.matchMedia("(min-width: 1100px)").matches;
  }

  function items() {
    return scroller ? scroller.querySelectorAll(".tl-item") : [];
  }

  function paint() {
    items().forEach(function (el) {
      var on = Number(el.dataset.year) === active;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-selected", on ? "true" : "false");
      el.tabIndex = on ? 0 : -1;
    });
    var prev = dock.querySelector("[data-tl='prev']");
    var next = dock.querySelector("[data-tl='next']");
    var index = years.indexOf(active);
    if (prev) prev.disabled = index <= 0;
    if (next) next.disabled = index < 0 || index >= years.length - 1;
  }

  function center(el) {
    if (!el || !scroller) return;
    muteUntil = performance.now() + 700;
    var behavior = reduceMotion() ? "auto" : "smooth";
    if (vertical()) {
      var top = el.offsetTop - scroller.clientHeight / 2 + el.clientHeight / 2;
      scroller.scrollTo({ top: top, behavior: behavior });
    } else {
      var left = el.offsetLeft - scroller.clientWidth / 2 + el.clientWidth / 2;
      scroller.scrollTo({ left: left, behavior: behavior });
    }
  }

  function setActive(year, opts) {
    opts = opts || {};
    active = year;
    paint();
    var el = scroller.querySelector('[data-year="' + year + '"]');
    if (opts.center && el) center(el);
    if (opts.focus && el) el.focus({ preventScroll: true });
  }

  function setCaption(text) {
    var cap = document.getElementById("tl-caption");
    if (cap) cap.textContent = text;
  }

  function emit(year, source) {
    if (typeof year !== "number" || Number.isNaN(year) || year === active) return;
    if (onChange) onChange(year, source);
  }

  function pickCentered() {
    if (vertical()) return;
    if (performance.now() < muteUntil) return;
    var box = scroller.getBoundingClientRect();
    var mid = box.left + box.width / 2;
    var best = null;
    var bestDist = Infinity;
    items().forEach(function (el) {
      var r = el.getBoundingClientRect();
      var dist = Math.abs(r.left + r.width / 2 - mid);
      if (dist < bestDist) {
        best = el;
        bestDist = dist;
      }
    });
    if (!best) return;
    emit(Number(best.dataset.year), "scroll");
  }

  function move(dir, source) {
    var index = years.indexOf(active);
    var next = years[index + dir];
    if (next) emit(next, source || "click");
  }

  function mount(el, opts) {
    dock = el;
    onChange = opts.onChange;
    years = opts.years.slice();
    active = opts.active;
    scroller = el.querySelector(".tl-scroll");
    scroller.innerHTML = "";
    years.forEach(function (year) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "tl-item";
      button.setAttribute("role", "option");
      button.dataset.year = String(year);
      button.textContent = root.TMData.yearLabel(year);
      var entry = root.TMData.getYear(year);
      if (entry) button.title = entry.summary;
      button.setAttribute("aria-label", root.TMData.yearLabel(year) + " durağı");
      scroller.appendChild(button);
    });
    paint();
    dock.addEventListener("click", function (e) {
      var yearBtn = e.target.closest(".tl-item");
      if (yearBtn) {
        emit(Number(yearBtn.dataset.year), "click");
        return;
      }
      var arrow = e.target.closest("[data-tl]");
      if (!arrow || arrow.disabled) return;
      move(arrow.dataset.tl === "next" ? 1 : -1, "click");
    });
    scroller.addEventListener("scroll", function () {
      if (vertical()) return;
      if (performance.now() < muteUntil) return;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(pickCentered, 140);
    }, { passive: true });
    scroller.addEventListener("keydown", function (e) {
      var dir = 0;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") dir = 1;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") dir = -1;
      if (e.key === "Home") {
        e.preventDefault();
        emit(years[0], "key");
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        emit(years[years.length - 1], "key");
        return;
      }
      if (!dir) return;
      e.preventDefault();
      move(dir, "key");
    });
  }

  root.TMTimeline = {
    mount: mount,
    setActive: setActive,
    setCaption: setCaption
  };
})(typeof window !== "undefined" ? window : globalThis);
