/* NLP @ SBU — small, dependency-free site scripts */
(function () {
  "use strict";

  var root = document.documentElement;

  function faNumber(value) {
    return String(value).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(Number(d)); });
  }

  /* ---------- theme ---------- */
  function currentTheme() {
    var explicit = root.getAttribute("data-theme");
    if (explicit === "light" || explicit === "dark") return explicit;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function syncThemeButtons() {
    var theme = currentTheme();
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      var label = theme === "dark" ? "فعال کردن حالت روشن" : "فعال کردن حالت تیره";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("data-tooltip", label);
      btn.removeAttribute("title");
      btn.setAttribute("aria-pressed", String(theme === "dark"));
      var sun = btn.querySelector("[data-icon-sun]");
      var moon = btn.querySelector("[data-icon-moon]");
      if (sun) sun.style.display = theme === "dark" ? "block" : "none";
      if (moon) moon.style.display = theme === "dark" ? "none" : "block";
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#060e1c" : "#1d4ed8");
  }
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("nlp-theme", theme); } catch (e) {}
    syncThemeButtons();
  }
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  });
  try {
    var requestedTheme = new URLSearchParams(window.location.search).get("theme");
    if (requestedTheme === "dark" || requestedTheme === "light") setTheme(requestedTheme);
    else syncThemeButtons();
  } catch (e) {
    syncThemeButtons();
  }
  if (window.matchMedia) {
    var scheme = window.matchMedia("(prefers-color-scheme: dark)");
    var onSchemeChange = function () {
      if (!root.getAttribute("data-theme")) syncThemeButtons();
    };
    if (scheme.addEventListener) scheme.addEventListener("change", onSchemeChange);
    else if (scheme.addListener) scheme.addListener(onSchemeChange);
  }

  /* ---------- mobile nav ---------- */
  var menuBtn = document.querySelector("[data-menu-toggle]");
  var nav = document.querySelector("[data-nav]");
  if (menuBtn && nav) {
    var setMenu = function (open) {
      nav.setAttribute("data-open", String(open));
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "بستن منو" : "باز کردن منو");
      menuBtn.setAttribute("data-tooltip", open ? "بستن منو" : "باز کردن منو");
    };
    menuBtn.addEventListener("click", function () {
      setMenu(nav.getAttribute("data-open") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("click", function (event) {
      if (!nav.contains(event.target) && !menuBtn.contains(event.target)) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.getAttribute("data-open") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* ---------- reading progress ---------- */
  var progress = document.querySelector("[data-read-progress] span");
  if (progress) {
    var ticking = false;
    var updateProgress = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var value = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      progress.style.transform = "scaleX(" + (value / 100) + ")";
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateProgress); }
    }, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  /* ---------- TOC active section ---------- */
  var toc = document.querySelector("[data-toc]");
  if (toc && "IntersectionObserver" in window) {
    var links = Array.prototype.slice.call(toc.querySelectorAll("a[href^='#']"));
    var map = {};
    links.forEach(function (link) {
      var id = decodeURIComponent(link.getAttribute("href").slice(1));
      if (id) map[id] = link;
    });
    var targets = Object.keys(map).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (targets.length) {
      var visible = new Set();
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        });
        var activeId = null;
        for (var i = 0; i < targets.length; i++) {
          if (visible.has(targets[i].id)) { activeId = targets[i].id; break; }
        }
        links.forEach(function (link) { link.classList.remove("active"); link.removeAttribute("aria-current"); });
        if (activeId && map[activeId]) {
          map[activeId].classList.add("active");
          map[activeId].setAttribute("aria-current", "location");
        }
      }, { rootMargin: "-15% 0px -70% 0px", threshold: 0 });
      targets.forEach(function (target) { observer.observe(target); });
    }
  }

  /* ---------- notes search + filters ---------- */
  var search = document.querySelector("[data-notes-search]");
  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-note-card]"));
  var count = document.querySelector("[data-search-count]");
  var empty = document.querySelector("[data-note-empty]");
  var clearBtn = document.querySelector("[data-clear-filters]");
  var chips = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var activeFilter = "all";

  function normalize(value) {
    return (value || "")
      .toLowerCase()
      .replace(/[يى]/g, "ی")
      .replace(/ك/g, "ک")
      .replace(/[‌‍]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }
  function setActiveFilter(value) {
    activeFilter = value || "all";
    chips.forEach(function (c) {
      c.setAttribute("aria-pressed", String((c.getAttribute("data-filter") || "all") === activeFilter));
    });
  }
  function applyNotesFilter() {
    if (!cards.length) return;
    var q = normalize(search ? search.value : "");
    var filterNorm = normalize(activeFilter);
    var shown = 0;
    cards.forEach(function (card) {
      var hay = normalize(card.getAttribute("data-search") || card.textContent);
      var matchText = !q || hay.indexOf(q) !== -1;
      var matchTag = activeFilter === "all" || (card.getAttribute("data-tags") || "").split(",").some(function (tag) {
        return normalize(tag) === filterNorm;
      });
      var show = matchText && matchTag;
      card.hidden = !show;
      if (show) shown++;
    });
    if (count) count.textContent = faNumber(shown) + " جلسه";
    if (empty) empty.hidden = shown > 0;
  }
  if (search) {
    var timer = null;
    search.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(applyNotesFilter, 90);
    });
    search.addEventListener("search", applyNotesFilter);
  }
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      setActiveFilter(chip.getAttribute("data-filter") || "all");
      applyNotesFilter();
    });
  });
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (search) search.value = "";
      setActiveFilter("all");
      applyNotesFilter();
      if (search) search.focus();
    });
  }
  applyNotesFilter();

  /* ---------- copy code ---------- */
  function copyText(text, done, fail) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done, fail); });
    } else {
      fallbackCopy(text, done, fail);
    }
  }
  function fallbackCopy(text, done, fail) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(area);
    if (ok) done(); else if (fail) fail();
  }
  document.querySelectorAll(".prose pre").forEach(function (pre) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "کپی کردن";
    btn.setAttribute("aria-label", "کپی کردن کد");
    var resetTimer = null;
    btn.addEventListener("click", function () {
      var code = pre.querySelector("code");
      var text = code ? code.innerText : pre.innerText;
      var state = function (label) {
        btn.textContent = label;
        clearTimeout(resetTimer);
        if (label !== "کپی کردن") resetTimer = setTimeout(function () { btn.textContent = "کپی کردن"; btn.setAttribute("aria-label", "کپی کردن کد"); }, 1600);
      };
      copyText(text, function () { btn.setAttribute("aria-label", "کپی کردن کد"); state("کپی شد"); }, function () { btn.setAttribute("aria-label", "کپی انجام نشد؛ دوباره تلاش کنید"); state("کپی نشد"); });
    });
    pre.appendChild(btn);
  });

  /* ---------- print button ---------- */
  document.querySelectorAll("[data-print]").forEach(function (btn) {
    btn.addEventListener("click", function () { window.print(); });
  });

  /* ---------- reveal on scroll (subtle) ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (reveals.length && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    reveals.forEach(function (el) {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "opacity 200ms ease-out, transform 200ms ease-out";
    });
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "none";
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- current year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- hero slideshow ---------- */
  var wrap = document.querySelector("[data-slides]");
  if (!wrap) return;
  var slides = Array.prototype.slice.call(wrap.querySelectorAll(".slide"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".sdot"));
  var count = document.querySelector("[data-slide-count]");
  var toggle = document.querySelector("[data-slide-toggle]");
  var idx = 0;
  var timer = null;
  var delay = 4000;
  var userPaused = false;
  var hovered = false;
  var focusWithin = false;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fa(value) {
    return String(value).replace(/\d/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".charAt(Number(d)); });
  }
  function show(i) {
    if (!slides.length) return;
    idx = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) {
      var on = k === idx;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-hidden", String(!on));
    });
    dots.forEach(function (d, k) {
      var on = k === idx;
      d.classList.toggle("is-active", on);
      if (on) d.setAttribute("aria-current", "true");
      else d.removeAttribute("aria-current");
    });
    if (count) count.textContent = fa(idx + 1) + " / " + fa(slides.length);
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function play() {
    stop();
    if (!reduced && !userPaused && !hovered && !focusWithin) {
      timer = setInterval(function () { show(idx + 1); }, delay);
    }
  }
  function syncToggle() {
    if (!toggle) return;
    var label = userPaused ? "شروع پخش خودکار" : "متوقف کردن پخش خودکار";
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("data-tooltip", label);
    toggle.setAttribute("aria-pressed", String(userPaused));
    var pauseIcon = toggle.querySelector("[data-icon-pause]");
    var playIcon = toggle.querySelector("[data-icon-play]");
    if (pauseIcon) pauseIcon.style.display = userPaused ? "none" : "block";
    if (playIcon) playIcon.style.display = userPaused ? "block" : "none";
  }
  if (toggle) {
    if (reduced) {
      toggle.hidden = true;
    } else {
      toggle.addEventListener("click", function () {
        userPaused = !userPaused;
        syncToggle();
        if (userPaused) stop(); else play();
      });
      syncToggle();
    }
  }
  dots.forEach(function (d) {
    d.addEventListener("click", function () {
      show(Number(d.getAttribute("data-goto")));
      play();
    });
  });
  wrap.addEventListener("mouseenter", function () { hovered = true; stop(); });
  wrap.addEventListener("mouseleave", function () { hovered = false; play(); });
  wrap.addEventListener("focusin", function () { focusWithin = true; stop(); });
  wrap.addEventListener("focusout", function (event) {
    if (wrap.contains(event.relatedTarget)) return;
    focusWithin = false;
    play();
  });
  show(0);
  play();
})();
