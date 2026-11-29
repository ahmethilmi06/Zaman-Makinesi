(function (root) {
  "use strict";

  var ARTIFACTS = [
    ["phone", "Telefon"],
    ["game", "Oyun"],
    ["net", "İnternet"],
    ["console", "Konsol"],
    ["film", "Film"],
    ["sport", "Spor"]
  ];

  var COMPARE = [
    ["phone", "Telefon"],
    ["internet", "İnternet"],
    ["games", "Oyun"],
    ["cinema", "Sinema"],
    ["music", "Müzik"],
    ["transport", "Ulaşım"],
    ["social", "Sosyal medya"],
    ["technology", "Teknoloji"]
  ];

  var SECTIONS = [
    { id: "world", title: "Dünya", emoji: "🌍", layout: "editorial" },
    { id: "turkey", title: "Türkiye", emoji: "🇹🇷", layout: "moments" },
    { id: "technology", title: "Teknoloji", emoji: "💻", layout: "grid" },
    { id: "games", title: "Oyunlar", emoji: "🎮", layout: "carousel" },
    { id: "movies", title: "Filmler", emoji: "🎬", layout: "posters" },
    { id: "music", title: "Müzik", emoji: "🎵", layout: "tracks" },
    { id: "sports", title: "Spor", emoji: "⚽", layout: "scores" },
    { id: "television", title: "Televizyon", emoji: "📺", layout: "screens" },
    { id: "internet", title: "İnternet", emoji: "🌐", layout: "browser" },
    { id: "thatDay", title: "O Gün", emoji: "📰", layout: "dispatch" }
  ];

  var stage = null;
  var swap = null;
  var token = 0;
  var spy = null;
  var revealObs = null;

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function reduceMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function list(entry, key) {
    return entry && Array.isArray(entry[key]) ? entry[key] : [];
  }

  function card(item, className) {
    return '<article class="' + (className || "card") + '">' +
      (item.tag ? '<span class="tag">' + esc(item.tag) + "</span>" : "") +
      "<h3>" + esc(item.title) + "</h3><p>" + esc(item.text) + "</p></article>";
  }

  function empty() {
    return '<p class="empty">Bu oda için kayıt henüz girilmedi.</p>';
  }

  function editorial(items, year) {
    if (!items.length) return empty();
    var first = items[0];
    var rest = items.slice(1).map(function (item) { return card(item); }).join("");
    var ancient = year < 0 ? " is-ancient" : "";
    return '<div class="editorial"><article class="feature' + ancient + '" data-year="' + esc(root.TMData.yearLabel(year)) + '">' +
      '<span class="tag">' + esc(first.tag || "") + "</span><h3>" + esc(first.title) + "</h3><p>" + esc(first.text) + "</p></article>" +
      '<div class="side">' + rest + "</div></div>";
  }

  function moments(items) {
    if (!items.length) return empty();
    return '<ol class="moments">' + items.map(function (item) {
      return "<li><span class=\"tag\">" + esc(item.tag || "") + "</span><h3>" + esc(item.title) + "</h3><p>" + esc(item.text) + "</p></li>";
    }).join("") + "</ol>";
  }

  function grid(items) {
    if (!items.length) return empty();
    return '<div class="cards">' + items.map(function (item) { return card(item); }).join("") + "</div>";
  }

  function scores(items) {
    if (!items.length) return empty();
    return '<div class="scores">' + items.map(function (item) { return card(item); }).join("") + "</div>";
  }

  function screens(items) {
    if (!items.length) return empty();
    return '<div class="screens">' + items.map(function (item) {
      return '<article class="screen"><div class="screen-top"><i></i><i></i><i></i><span>' + esc(item.tag || "Ekran") + "</span></div><h3>" + esc(item.title) + "</h3><p>" + esc(item.text) + "</p></article>";
    }).join("") + "</div>";
  }

  function tracks(items) {
    if (!items.length) return empty();
    return '<ol class="tracks">' + items.map(function (item, i) {
      return '<li><span class="idx">' + pad2(i + 1) + '</span><div><h3>' + esc(item.title) + "</h3><p>" + esc(item.text) + '</p></div><em class="tag">' + esc(item.tag || "") + "</em></li>";
    }).join("") + "</ol>";
  }

  function carousel(items, kind) {
    if (!items.length) return empty();
    var cards = items.map(function (item, i) {
      if (kind === "gcard") {
        return '<article class="gcard"><span class="gnum">' + pad2(i + 1) + "</span>" +
          (item.tag ? '<span class="tag">' + esc(item.tag) + "</span>" : "") +
          "<h3>" + esc(item.title) + "</h3><p>" + esc(item.text) + "</p></article>";
      }
      return '<article class="poster"><span class="tag">' + esc(item.tag || "") + "</span><h3>" + esc(item.title) + "</h3><p>" + esc(item.text) + "</p></article>";
    }).join("");
    return '<div class="hscroll">' +
      '<button type="button" class="hscroll-nav prev" data-action="hscroll" data-dir="prev" aria-label="Geri" disabled><span class="chev left"></span></button>' +
      '<div class="hscroll-track">' + cards + "</div>" +
      '<button type="button" class="hscroll-nav next" data-action="hscroll" data-dir="next" aria-label="İleri" disabled><span class="chev right"></span></button>' +
      "</div>";
  }

  function browser(items, year) {
    if (!items.length) return empty();
    return '<div class="window"><div class="window-bar"><i></i><i></i><i></i><span>dönem://' + esc(root.TMData.yearLabel(year)) + '</span></div><div class="window-body">' +
      items.map(function (item) {
        return '<article class="win-row"><span class="tag">' + esc(item.tag || "") + "</span><h3>" + esc(item.title) + "</h3><p>" + esc(item.text) + "</p></article>";
      }).join("") + "</div></div>";
  }

  function markList(title, marks, future) {
    if (!marks.length) return "";
    return '<div class="mark-block' + (future ? " future" : "") + '"><h3>' + esc(title) + '</h3><ul class="dispatch-list">' +
      marks.slice(0, 6).map(function (mark) {
        return "<li><strong>" + esc(root.TMData.formatMark(mark)) + '</strong><span class="mark-title">' + esc(mark.title) + "</span><p>" + esc(mark.text) + "</p></li>";
      }).join("") + "</ul></div>";
  }

  function dispatch(r) {
    var entry = r.entry;
    var date = r.date;
    var week = root.TMData.weekday(date).toLocaleUpperCase("tr-TR");
    var exact = r.marks.exact[0];
    var lead = exact ? exact.text : entry.dayTexture;
    var note = "";
    if (!r.exact) {
      note = '<p class="dispatch-note">' + esc(r.gap) + "</p>";
      lead = entry.dayTexture;
    } else if (!exact) {
      note = '<p class="dispatch-note">Bu takvim gününe kilitli tek bir manşet yok. Aşağıda, seçtiğin tarihe kadar yaşananlar ve yılın devamı var.</p>';
    }
    var exactHtml = "";
    if (r.exact && exact) {
      exactHtml = '<div class="exact-mark"><span class="tag">Tam bu gün</span><h3>' + esc(exact.title) + "</h3><p>" + esc(exact.text) + "</p></div>";
      lead = entry.dayTexture;
    }
    var lists = "";
    if (r.exact) {
      lists = markList("Bu tarihe kadar", r.marks.past, false) + markList("Yılın henüz gelmemiş günleri", r.marks.future, true);
    }
    return '<article class="dispatch"><p class="dispatch-kicker">Günün odası</p><p class="dispatch-date">' +
      esc(root.TMData.formatUpper(date)) + '</p><p class="weekday">' + esc(week) + " · " + esc(root.TMData.yearLabel(r.contentYear)) + ' durağı</p>' +
      note + exactHtml + '<p class="dispatch-lead">' + esc(lead) + "</p>" + lists + "</article>";
  }

  function artifacts(entry) {
    return ARTIFACTS.map(function (pair) {
      var item = (entry.artifacts && entry.artifacts[pair[0]]) || { title: "Kayıt yok", text: "Bu obje sonraki durağa eklenecek." };
      return '<article class="artifact" tabindex="0"><span class="artifact-k">' + pair[1] + "</span><strong>" + esc(item.title) + '</strong><p class="more">' + esc(item.text) + "</p></article>";
    }).join("");
  }

  function navButtons() {
    var html = SECTIONS.map(function (section, index) {
      return '<button type="button" class="chapter' + (index === 0 ? " is-on" : "") + '" data-action="goto" data-target="sec-' + section.id + '">' + section.title + "</button>";
    }).join("");
    html += '<button type="button" class="chapter" data-action="goto" data-target="sec-compare">Şimdi</button>';
    html += '<button type="button" class="chapter" data-action="goto" data-target="sec-calc">Uzaklık</button>';
    return html;
  }

  function sectionBody(section, r) {
    var items = list(r.entry, section.id);
    if (section.layout === "dispatch") return dispatch(r);
    if (section.layout === "editorial") return editorial(items, r.contentYear);
    if (section.layout === "moments") return moments(items);
    if (section.layout === "grid") return grid(items);
    if (section.layout === "carousel") return carousel(items, "gcard");
    if (section.layout === "posters") return carousel(items, "poster");
    if (section.layout === "tracks") return tracks(items);
    if (section.layout === "scores") return scores(items);
    if (section.layout === "screens") return screens(items);
    if (section.layout === "browser") return browser(items, r.contentYear);
    return empty();
  }

  function renderSection(section, r, index) {
    var intro = (r.entry.intros && r.entry.intros[section.id]) || r.entry.summary;
    return '<section class="block wrap reveal" id="sec-' + section.id + '" aria-labelledby="h-' + section.id + '">' +
      '<header class="block-head"><p class="sec-index"><span aria-hidden="true">' + section.emoji + "</span> " + pad2(index + 1) + "</p>" +
      '<h2 id="h-' + section.id + '">' + section.title + '</h2><p class="sec-intro">' + esc(intro) + "</p></header>" +
      sectionBody(section, r) + "</section>";
  }

  function hero(r) {
    var era = root.TMData.eraMeta(r.era);
    var kicker = (r.age.label + " · " + era.name).toLocaleUpperCase("tr-TR");
    var month = root.TMData.MONTHS[r.date.m - 1].toLocaleUpperCase("tr-TR");
    var week = root.TMData.weekday(r.date).toLocaleUpperCase("tr-TR");
    return '<header class="voyage-hero wrap"><p class="eyebrow">' + esc(kicker) + '</p>' +
      '<h1 class="mega-date" id="v-date" tabindex="-1"><span class="d">' + r.date.d + '</span><span class="m">' + esc(month) + '</span><span class="y">' + (r.date.y < 0 ? '<span class="era-mark">MÖ</span>' + (-r.date.y) : r.date.y) + "</span></h1>" +
      '<p class="weekday">' + esc(week) + "</p>" +
      '<p class="lede">' + esc(r.entry.lede) + "</p>" +
      (r.gap ? '<p class="shift">' + esc(r.gap) + "</p>" : "") +
      '<button type="button" class="text-btn dock-link" data-action="dock">Duraklardan başka bir yıla geç</button></header>' +
      '<div class="wrap"><p class="artifacts-label">YILIN OBJELERİ</p><div class="artifacts">' + artifacts(r.entry) + "</div></div>" +
      '<div class="chapters-bar"><nav class="chapters wrap" aria-label="Bölümler">' + navButtons() + "</nav></div>" +
      SECTIONS.map(function (section, index) { return renderSection(section, r, index); }).join("");
  }

  function paintCompare(r) {
    var el = document.getElementById("sec-compare");
    if (!el) return;
    var nowY = new Date().getFullYear();
    var sub = r.exact ? r.age.label : "Karşılaştırma " + root.TMData.yearLabel(r.contentYear) + " kaydıyla kuruldu. " + r.age.label;
    var rows = COMPARE.map(function (pair) {
      var then = (r.entry.comparison && r.entry.comparison[pair[0]]) || { h: "Kayıt yok", t: "Bu satır sonraki sürümde dolacak." };
      var now = root.TMData.present[pair[0]];
      return '<article class="cmp"><h3>' + pair[1] + '</h3><div class="cmp-col then"><span>' + esc(root.TMData.yearLabel(r.contentYear)) + "</span><strong>" + esc(then.h) + "</strong><p>" + esc(then.t) + '</p></div><div class="cmp-col now"><span>' + nowY + "</span><strong>" + esc(now.h) + "</strong><p>" + esc(now.t) + "</p></div></article>";
    }).join("");
    el.innerHTML = '<header class="block-head"><p class="sec-index">Şimdi</p><h2 id="compare-title">' + esc(root.TMData.yearLabel(r.contentYear)) + " → " + nowY + '</h2><p class="sec-intro">' + esc(sub) + ". Aynı başlıklar, iki zaman.</p></header><div class=\"cmp-list\">" + rows + "</div>";
  }

  function bindScrollers() {
    swap.querySelectorAll(".hscroll-track").forEach(function (track) {
      var box = track.parentElement;
      var prev = box.querySelector("[data-dir='prev']");
      var next = box.querySelector("[data-dir='next']");
      var update = function () {
        if (track.clientWidth < 8) return;
        var max = track.scrollWidth - track.clientWidth;
        if (prev) prev.disabled = track.scrollLeft <= 16;
        if (next) next.disabled = max <= 16 || track.scrollLeft >= max - 16;
      };
      update();
      track.addEventListener("scroll", update, { passive: true });
      if ("IntersectionObserver" in window) {
        var watch = new IntersectionObserver(function (entries) {
          if (entries.some(function (entry) { return entry.isIntersecting; })) update();
        });
        watch.observe(track);
      }
    });
  }

  function bindReveals(animate) {
    if (revealObs) revealObs.disconnect();
    var nodes = swap.querySelectorAll(".reveal");
    if (animate || reduceMotion()) {
      nodes.forEach(function (node) { node.classList.add("in"); });
      return;
    }
    revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        revealObs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    nodes.forEach(function (node) {
      var rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) node.classList.add("in");
      else revealObs.observe(node);
    });
  }

  function activateChapter(id) {
    var bar = document.querySelector(".chapters");
    if (!bar) return;
    bar.querySelectorAll(".chapter").forEach(function (button) {
      var on = button.dataset.target === id;
      button.classList.toggle("is-on", on);
      if (on) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    var chip = bar.querySelector('[data-target="' + id + '"]');
    if (!chip) return;
    var br = bar.getBoundingClientRect();
    var cr = chip.getBoundingClientRect();
    if (cr.left < br.left || cr.right > br.right) {
      bar.scrollTo({ left: chip.offsetLeft - 16, behavior: reduceMotion() ? "auto" : "smooth" });
    }
  }

  function bindSpy() {
    if (spy) spy.disconnect();
    var sections = document.querySelectorAll(".block[id]");
    spy = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (entry) { return entry.isIntersecting; });
      if (!visible.length) return;
      visible.sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      activateChapter(visible[0].target.id);
    }, { rootMargin: "-30% 0px -50% 0px", threshold: [0.1, 0.25, 0.5] });
    sections.forEach(function (section) { spy.observe(section); });
  }

  function offerRemote(r, myToken) {
    if (!root.TMData.api.endpoint) return;
    root.TMData.api.fetchYear(r.contentYear).then(function (remote) {
      if (!remote || myToken !== token) return;
      r.entry = remote;
      swap.innerHTML = hero(r);
      paintCompare(r);
      bindScrollers();
      bindReveals(true);
      bindSpy();
    }).catch(function () {});
  }

  function render(date, opts) {
    opts = opts || {};
    var my = ++token;
    var r = root.TMData.resolve(date);
    var run = function () {
      if (my !== token) return;
      swap.innerHTML = hero(r);
      paintCompare(r);
      bindScrollers();
      bindReveals(!!opts.animate);
      bindSpy();
      stage.classList.remove("is-out");
      var live = document.getElementById("live");
      if (live) live.textContent = root.TMData.format(r.date) + " açıldı.";
      if (opts.focus) {
        var title = document.getElementById("v-date");
        if (title) title.focus({ preventScroll: true });
      }
      offerRemote(r, my);
    };
    if (opts.animate && !reduceMotion()) {
      stage.classList.add("is-out");
      window.setTimeout(run, 280);
    } else run();
  }

  function init() {
    stage = document.getElementById("stage");
    swap = document.getElementById("swap");
  }

  root.TMExplorer = { init: init, render: render };
})(typeof window !== "undefined" ? window : globalThis);
