(function () {
  "use strict";

  var state = { date: null };
  var view = "portal";
  var traveling = false;
  var opener = null;
  var sheetPart = "day";
  var wheelLock = false;

  function $(id) { return document.getElementById(id); }

  function reduceMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function setTravelLock(locked) {
    document.querySelectorAll("[data-action='launch'], [data-action='random'], [data-action='calc-go']").forEach(function (button) {
      if (button.id === "calc-go" && button.hidden) return;
      button.disabled = locked;
    });
  }

  function applyEra(date) {
    var id = TMData.eraFor(date.y);
    var era = TMData.eraMeta(id);
    var root = document.documentElement;
    root.dataset.era = id;
    root.style.setProperty("--bg", era.bg);
    root.style.setProperty("--ink", era.ink);
    root.style.setProperty("--muted", era.muted);
    root.style.setProperty("--glow", era.glow);
    root.style.setProperty("--grain", String(era.grain));
    var theme = $("theme-color");
    if (theme) theme.setAttribute("content", era.bg);
    if (window.TMAnimations) TMAnimations.refresh();
  }

  function portalLine(date) {
    var r = TMData.resolve(date);
    if (r.exact) return r.age.label + ". " + r.entry.summary;
    return r.age.label + ". En yakın durak " + TMData.yearLabel(r.contentYear) + ". " + r.entry.summary;
  }

  function flashValues() {
    ["val-day", "val-month", "val-year"].forEach(function (id) {
      var el = $(id);
      el.classList.remove("flash");
      void el.offsetWidth;
      el.classList.add("flash");
    });
  }

  function atBound(part, dir) {
    var next = TMData.shift(state.date, part, dir);
    return next.y === state.date.y && next.m === state.date.m && next.d === state.date.d;
  }

  function paintPortal(opts) {
    $("val-day").textContent = String(state.date.d);
    $("val-month").textContent = TMData.MONTHS[state.date.m - 1];
    $("val-year").textContent = TMData.yearLabel(state.date.y);
    $("ago").textContent = portalLine(state.date);
    document.querySelectorAll(".step").forEach(function (button) {
      button.disabled = atBound(button.dataset.part, Number(button.dataset.dir));
    });
    document.querySelectorAll("[data-quick]").forEach(function (button) {
      var quick = TMData.quickDate(button.dataset.quick);
      var on = quick.y === state.date.y && quick.m === state.date.m && quick.d === state.date.d;
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (opts && opts.flash) flashValues();
  }

  function syncTimeline(source) {
    var resolved = TMData.resolve(state.date);
    var tick = TMData.years.indexOf(state.date.y) !== -1 ? state.date.y : resolved.contentYear;
    TMTimeline.setActive(tick, {
      center: view === "voyage" && source !== "scroll",
      focus: source === "key"
    });
    TMTimeline.setCaption(resolved.exact ? "Duraklar" : "En yakın kayıt");
  }

  function setDate(next, opts) {
    opts = opts || {};
    state.date = TMData.clampDate(next);
    applyEra(state.date);
    paintPortal({ flash: opts.flash });
    var top = $("top-year");
    if (top) top.textContent = TMData.yearLabel(state.date.y);
    if (view === "voyage") document.title = TMData.format(state.date) + " · Zaman Makinesi";
    syncTimeline(opts.source || "set");
    var calcInput = $("calc-year");
    if (calcInput && document.activeElement !== calcInput) calcInput.placeholder = TMData.yearLabel(state.date.y);
    if (view === "voyage" && opts.render) {
      TMExplorer.render(state.date, { animate: !!opts.animate, focus: false });
    }
  }

  function showPortal() {
    view = "portal";
    $("voyage").hidden = true;
    $("portal").hidden = false;
    document.body.classList.remove("is-voyage");
    $("top-year").hidden = true;
    $("reselect").hidden = true;
    document.title = "Zaman Makinesi";
    window.scrollTo(0, 0);
    paintPortal();
    $("portal-title").focus({ preventScroll: true });
  }

  function showVoyage() {
    view = "voyage";
    $("portal").hidden = true;
    $("voyage").hidden = false;
    document.body.classList.add("is-voyage");
    $("top-year").hidden = false;
    $("top-year").textContent = TMData.yearLabel(state.date.y);
    $("reselect").hidden = false;
    document.title = TMData.format(state.date) + " · Zaman Makinesi";
    var voyage = $("voyage");
    if (!reduceMotion()) {
      voyage.classList.remove("is-arriving");
      void voyage.offsetWidth;
      voyage.classList.add("is-arriving");
    }
    window.scrollTo(0, 0);
    TMExplorer.render(state.date, { animate: false, focus: true });
    syncTimeline("arrive");
    var input = $("calc-year");
    $("calc-out").innerHTML = "";
    $("calc-go").hidden = true;
    input.value = TMData.yearLabel(state.date.y);
  }

  function travel(date, opts) {
    if (traveling) return;
    opts = opts || {};
    closeSheet();
    traveling = true;
    setTravelLock(true);
    setDate(date, { render: false, source: "travel" });
    var formatted = TMData.format(state.date);
    TMAnimations.countdown({
      kicker: opts.random ? "Bugün " + formatted + " tarihine gidiyorsun." : "Tarih seçildi.",
      dateLabel: TMData.formatUpper(state.date)
    }).then(function () {
      showVoyage();
      traveling = false;
      setTravelLock(false);
    });
  }

  function currentPart() {
    if (sheetPart === "day") return state.date.d;
    if (sheetPart === "month") return state.date.m;
    return state.date.y;
  }

  function sheetOptions() {
    var today = new Date();
    var ty = today.getFullYear();
    var tm = today.getMonth() + 1;
    var td = today.getDate();
    if (sheetPart === "month") {
      return TMData.MONTHS.map(function (name, i) {
        return { value: i + 1, label: name };
      }).filter(function (opt) {
        return state.date.y < ty || opt.value <= tm;
      });
    }
    if (sheetPart === "year") return TMData.yearChoices("", ty);
    var dim = TMData.daysInMonth(state.date.y, state.date.m);
    var max = dim;
    if (state.date.y === ty && state.date.m === tm) max = Math.min(dim, td);
    var days = [];
    for (var d = 1; d <= max; d++) days.push({ value: d, label: String(d) });
    return days;
  }

  function closeSheet() {
    var sheet = $("sheet");
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.body.classList.remove("is-locked");
    $("app").inert = false;
    if (opener && opener.focus) opener.focus({ preventScroll: true });
    opener = null;
  }

  function renderSheet() {
    var list = $("sheet-list");
    var query = $("sheet-year-query");
    var isYear = sheetPart === "year";
    $("sheet-find").hidden = !isYear;
    $("sheet-note").hidden = !isYear;
    list.innerHTML = "";
    var selected = currentPart();
    var options = isYear ? TMData.yearChoices(query.value, new Date().getFullYear()) : sheetOptions();
    options.forEach(function (opt) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "sheet-opt";
      button.textContent = opt.label;
      if (opt.value === selected) button.classList.add("is-on");
      button.addEventListener("click", function () {
        var next = { y: state.date.y, m: state.date.m, d: state.date.d };
        if (sheetPart === "day") next.d = opt.value;
        if (sheetPart === "month") next.m = opt.value;
        if (sheetPart === "year") next.y = opt.value;
        closeSheet();
        setDate(next, { render: view === "voyage", animate: view === "voyage", source: "sheet", flash: true });
      });
      list.appendChild(button);
    });
    var on = list.querySelector(".is-on");
    if (isYear && query.value.trim()) list.scrollTop = 0;
    else if (on) list.scrollTop = Math.max(0, on.offsetTop - list.clientHeight / 2);
  }

  function openSheet(part, fromEl) {
    if (traveling) return;
    sheetPart = part;
    opener = fromEl;
    var titles = { day: "Gün", month: "Ay", year: "Yıl" };
    $("sheet-title").textContent = titles[part];
    var query = $("sheet-year-query");
    query.value = "";
    renderSheet();
    $("sheet").hidden = false;
    document.body.classList.add("is-locked");
    $("app").inert = true;
    if (part === "year") query.focus({ preventScroll: true });
    else {
      var on = $("sheet-list").querySelector(".is-on");
      if (on) on.focus({ preventScroll: true });
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function runCalc() {
    var raw = $("calc-year").value.trim();
    var lines = TMData.narrate(raw);
    $("calc-out").innerHTML = lines.map(function (line) { return "<p>" + escapeHtml(line) + "</p>"; }).join("");
    var year = TMData.parseYear(raw);
    var nowY = new Date().getFullYear();
    $("calc-go").hidden = !(Number.isFinite(year) && year >= TMData.MIN_Y && year <= nowY && year !== 0);
  }

  function onAction(action, el) {
    if (action === "launch") travel(state.date, {});
    else if (action === "random") travel(TMData.randomDate(), { random: true });
    else if (action === "reselect") showPortal();
    else if (action === "home") {
      if (view === "voyage") showPortal();
      else window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
    } else if (action === "top") window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
    else if (action === "quick") setDate(TMData.quickDate(el.dataset.quick), { render: false, flash: true, source: "quick" });
    else if (action === "step") setDate(TMData.shift(state.date, el.dataset.part, Number(el.dataset.dir)), { render: false, source: "step" });
    else if (action === "open-part") openSheet(el.dataset.part, el);
    else if (action === "sheet-close") closeSheet();
    else if (action === "skip") TMAnimations.skip();
    else if (action === "dock") {
      var active = document.querySelector(".tl-item.is-active");
      if (active) active.focus({ preventScroll: true });
    } else if (action === "goto") {
      var target = document.getElementById(el.dataset.target);
      if (target) target.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
    } else if (action === "hscroll") {
      var box = el.closest(".hscroll");
      var track = box && box.querySelector(".hscroll-track");
      if (!track) return;
      var dir = el.dataset.dir === "next" ? 1 : -1;
      track.scrollBy({ left: dir * Math.round(track.clientWidth * 0.8), behavior: reduceMotion() ? "auto" : "smooth" });
    } else if (action === "calc-go") {
      var year = TMData.parseYear($("calc-year").value);
      if (Number.isFinite(year) && year >= TMData.MIN_Y && year !== 0) travel({ y: year, m: state.date.m, d: state.date.d }, {});
    }
  }

  function bind() {
    document.addEventListener("click", function (e) {
      if (e.target.id === "sheet") {
        closeSheet();
        return;
      }
      var el = e.target.closest("[data-action]");
      if (!el || el.disabled) return;
      onAction(el.dataset.action, el);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (!$("sheet").hidden) closeSheet();
        else TMAnimations.skip();
        return;
      }
      if (e.key === "Enter" && view === "portal" && $("sheet").hidden && !traveling && e.target === document.body) {
        travel(state.date, {});
      }
      var value = e.target.closest && e.target.closest(".pvalue");
      if (value && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        setDate(TMData.shift(state.date, value.dataset.part, e.key === "ArrowUp" ? 1 : -1), { render: false, source: "key" });
      }
    });
    document.querySelectorAll(".pcol").forEach(function (col) {
      col.addEventListener("wheel", function (e) {
        e.preventDefault();
        if (wheelLock) return;
        wheelLock = true;
        var dir = e.deltaY > 0 ? 1 : -1;
        setDate(TMData.shift(state.date, col.dataset.part, dir), { render: false, source: "wheel" });
        setTimeout(function () { wheelLock = false; }, 45);
      }, { passive: false });
    });
    $("calc-form").addEventListener("submit", function (e) {
      e.preventDefault();
      runCalc();
    });
    $("sheet-year-query").addEventListener("input", function () {
      if (sheetPart === "year" && !$("sheet").hidden) renderSheet();
    });
    $("sheet-year-query").addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || !$("sheet-year-query").value.trim()) return;
      e.preventDefault();
      var first = $("sheet-list").querySelector(".sheet-opt");
      if (first) first.click();
    });
    var bar = $("progress-bar");
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var node = document.documentElement;
        var max = node.scrollHeight - node.clientHeight;
        var progress = max > 0 ? node.scrollTop / max : 0;
        bar.style.transform = "scaleX(" + progress + ")";
        ticking = false;
      });
    }, { passive: true });
  }

  function init() {
    state.date = TMData.clampDate(TMData.SAMPLE);
    TMAnimations.init();
    TMExplorer.init();
    TMTimeline.mount($("timeline"), {
      years: TMData.years.filter(function (year) { return year <= new Date().getFullYear(); }),
      active: state.date.y,
      onChange: function (year, source) {
        setDate({ y: year, m: state.date.m, d: state.date.d }, {
          render: view === "voyage",
          animate: true,
          source: source
        });
      }
    });
    bind();
    applyEra(state.date);
    paintPortal();
    syncTimeline("init");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
