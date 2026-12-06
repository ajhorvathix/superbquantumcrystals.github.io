/*
 * Quantum Crystals LLC: Projects side panel and slide viewer.
 *
 * Include on every page right after <aside class="panel" id="site-panel">,
 * after js/projects.js (the list of projects). The panel is built before the
 * rest of the page is parsed, so it appears without a flash or layout shift.
 */
(function () {
  "use strict";

  var docEl = document.documentElement;
  var panel = document.getElementById("site-panel");
  var script = document.currentScript;
  if (!panel || !script) return;

  var ROOT = new URL("../", script.src); // this file lives in /js/
  var ON_DISK = ROOT.protocol === "file:"; // opened straight from the folder
  var MOBILE = window.matchMedia("(max-width: 719px)");
  var STORAGE_KEY = "qc-panel";
  var projects = window.QC_PROJECTS || [];

  var ICON = {
    mark:
      '<svg class="panel__mark" viewBox="0 0 26 26" aria-hidden="true"><defs>' +
      '<linearGradient id="qc-mark" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#3a86c8"/><stop offset="1" stop-color="#7fd3e6"/>' +
      "</linearGradient></defs>" +
      '<path d="M13 2.2 22.4 7.6v10.8L13 23.8 3.6 18.4V7.6z" fill="none" stroke="url(#qc-mark)" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M13 2.2v21.6M3.6 7.6l18.8 10.8M22.4 7.6 3.6 18.4" fill="none" stroke="url(#qc-mark)" stroke-width="1" opacity=".55"/>' +
      '<circle cx="13" cy="13" r="2.1" fill="#7fd3e6"/></svg>',
    chevron:
      '<svg class="icon-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close:
      '<svg class="icon-close" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11m0-11-11 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    home:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.4 12 4l8 6.4V19a1 1 0 0 1-1 1h-4.6v-5.6H9.6V20H5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    menu:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  // A link to a folder. Opened from disk, folders need an explicit index.html.
  function link(path) {
    var url = new URL(path, ROOT);
    if (ON_DISK && /\/$/.test(url.pathname)) url.pathname += "index.html";
    return url;
  }
  function samePage(url) {
    var strip = function (p) { return decodeURIComponent(p).replace(/index\.html$/, ""); };
    return strip(url.pathname) === strip(location.pathname);
  }

  // ---- Build the panel ------------------------------------------------------
  var home = link("./");
  var items = projects.map(function (p, i) {
    var url = link(p.path);
    var current = samePage(url);
    var num = (i < 9 ? "0" : "") + (i + 1);
    var sections = "";
    if (current && p.sections && p.sections.length) {
      sections =
        '<ul class="project-sections">' +
        p.sections.map(function (s) {
          return '<li><a href="#' + esc(s[1]) + '" data-section="' + esc(s[1]) + '">' + esc(s[0]) + "</a></li>";
        }).join("") +
        "</ul>";
    }
    return (
      "<li>" +
      '<a class="project-link" href="' + esc(url.href) + '" title="' + esc(p.title) + '"' +
      (current ? ' aria-current="page"' : "") + ">" +
      '<span class="project-link__num" aria-hidden="true">' + num + "</span>" +
      '<span class="project-link__text vh-when-collapsed">' +
      '<span class="project-link__title">' + esc(p.title) + "</span>" +
      (p.summary ? '<span class="project-link__summary">' + esc(p.summary) + "</span>" : "") +
      "</span></a>" +
      sections +
      "</li>"
    );
  });

  panel.innerHTML =
    '<div class="panel__top">' +
    '<a class="panel__brand" href="' + esc(home.href) + '" title="Quantum Crystals LLC: home">' + ICON.mark +
    '<span class="panel__brand-text vh-when-collapsed">Quantum Crystals LLC</span></a>' +
    '<button class="panel__btn" type="button" aria-controls="site-panel">' + ICON.chevron + ICON.close + "</button>" +
    "</div>" +
    '<div class="panel__rule" aria-hidden="true"></div>' +
    '<div class="panel__scroll">' +
    '<a class="panel__home" href="' + esc(home.href) + '" title="Home"' + (samePage(home) ? ' aria-current="page"' : "") + ">" +
    ICON.home + '<span class="vh-when-collapsed">Home</span></a>' +
    '<h2 class="panel__heading" id="panel-heading"><span>Projects</span>' +
    '<span class="panel__count" aria-label="' + projects.length + ' projects">' + projects.length + "</span></h2>" +
    '<ul class="panel__list" aria-labelledby="panel-heading">' + items.join("") + "</ul>" +
    "</div>" +
    '<div class="panel__foot"><span>Contact</span><a href="mailto:sales@qcnh.net">sales@qcnh.net</a></div>';

  var toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "panel-toggle";
  toggle.setAttribute("aria-controls", "site-panel");
  toggle.setAttribute("aria-expanded", "false");
  toggle.innerHTML = ICON.menu + "<span>Projects</span>";
  var backdrop = document.createElement("div");
  backdrop.className = "panel-backdrop";
  panel.parentNode.insertBefore(toggle, panel);
  panel.parentNode.insertBefore(backdrop, panel.nextSibling);

  // Applied now, before the page content below is parsed: no flash of the
  // wrong layout when the saved state is "collapsed".
  var saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* storage blocked */ }
  docEl.classList.add("js", "has-panel");
  if (saved === "collapsed") docEl.classList.add("panel-collapsed");

  // ---- Collapse (wide screens) and drawer (phones) ---------------------------
  var button = panel.querySelector(".panel__btn");

  function syncButton() {
    if (MOBILE.matches) {
      button.setAttribute("aria-label", "Close projects panel");
      button.title = "Close";
      button.setAttribute("aria-expanded", String(docEl.classList.contains("panel-open")));
    } else {
      var collapsed = docEl.classList.contains("panel-collapsed");
      button.setAttribute("aria-label", collapsed ? "Expand projects panel" : "Collapse projects panel");
      button.title = collapsed ? "Expand panel" : "Collapse panel";
      button.setAttribute("aria-expanded", String(!collapsed));
    }
  }
  function setCollapsed(on) {
    docEl.classList.toggle("panel-collapsed", on);
    try { localStorage.setItem(STORAGE_KEY, on ? "collapsed" : "expanded"); } catch (e) { /* ignore */ }
    syncButton();
  }
  function openDrawer() {
    docEl.classList.add("panel-open");
    toggle.setAttribute("aria-expanded", "true");
    syncButton();
    var first = panel.querySelector("a, button");
    if (first) first.focus();
  }
  function closeDrawer(returnFocus) {
    if (!docEl.classList.contains("panel-open")) return;
    docEl.classList.remove("panel-open");
    toggle.setAttribute("aria-expanded", "false");
    syncButton();
    if (returnFocus) toggle.focus();
  }

  button.addEventListener("click", function () {
    if (MOBILE.matches) closeDrawer(true);
    else setCollapsed(!docEl.classList.contains("panel-collapsed"));
  });
  toggle.addEventListener("click", openDrawer);
  backdrop.addEventListener("click", function () { closeDrawer(true); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDrawer(true);
  });
  panel.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a") : null;
    if (a && MOBILE.matches) closeDrawer(false);
  });
  var onMedia = function () { closeDrawer(false); syncButton(); };
  if (MOBILE.addEventListener) MOBILE.addEventListener("change", onMedia);
  else if (MOBILE.addListener) MOBILE.addListener(onMedia);
  syncButton();

  // ---- Once the page is parsed: section highlighting and slide viewers -------
  document.addEventListener("DOMContentLoaded", function () {
    highlightSections();
    Array.prototype.forEach.call(document.querySelectorAll("[data-slider]"), initSlider);
  });

  // Highlights the panel link of the section currently on screen.
  function highlightSections() {
    var links = panel.querySelectorAll("[data-section]");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var ids = [];
    var visible = {};
    Array.prototype.forEach.call(links, function (a) {
      var id = a.getAttribute("data-section");
      if (document.getElementById(id)) ids.push(id);
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible[entry.target.id] = entry.isIntersecting; });
      var current = null;
      for (var i = 0; i < ids.length; i++) if (visible[ids[i]]) { current = ids[i]; break; }
      Array.prototype.forEach.call(links, function (a) {
        a.classList.toggle("is-current", a.getAttribute("data-section") === current);
      });
    }, { rootMargin: "-15% 0px -55% 0px" });
    ids.forEach(function (id) { observer.observe(document.getElementById(id)); });
  }

  // Slide viewer: swipe or scroll, arrow buttons, arrow keys, thumbnails,
  // and full screen where the browser supports it.
  function initSlider(root) {
    var track = root.querySelector(".slider__track");
    var slides = Array.prototype.slice.call(track.children);
    var prev = root.querySelector(".slider__nav--prev");
    var next = root.querySelector(".slider__nav--next");
    var count = root.querySelector(".slider__count");
    var thumbs = Array.prototype.slice.call(root.querySelectorAll(".slider__thumb"));
    var fs = root.querySelector(".slider__fs");
    var index = -1;

    function go(i, instant) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: slides[i].offsetLeft, behavior: instant ? "auto" : "smooth" });
    }
    function show(i) {
      if (i === index) return;
      index = i;
      if (count) count.textContent = i + 1 + " / " + slides.length;
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
      slides.forEach(function (s, j) { s.setAttribute("aria-hidden", String(j !== i)); });
      thumbs.forEach(function (t, j) {
        if (j === i) t.setAttribute("aria-current", "true");
        else t.removeAttribute("aria-current");
      });
      var t = thumbs[i];
      if (t) {
        var strip = t.parentNode;
        strip.scrollTo({ left: t.offsetLeft - strip.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
      }
    }

    var frame = 0;
    track.addEventListener("scroll", function () {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        show(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
      });
    }, { passive: true });
    if (prev) prev.addEventListener("click", function () { go(index - 1); });
    if (next) next.addEventListener("click", function () { go(index + 1); });
    thumbs.forEach(function (t, j) { t.addEventListener("click", function () { go(j); }); });
    root.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest("summary, input, textarea")) return;
      if (e.key === "ArrowLeft") { go(index - 1); e.preventDefault(); }
      else if (e.key === "ArrowRight") { go(index + 1); e.preventDefault(); }
      else if (e.key === "Home") { go(0); e.preventDefault(); }
      else if (e.key === "End") { go(slides.length - 1); e.preventDefault(); }
    });

    // Keep the current slide aligned when the viewer changes size
    // (window resize, panel collapse, full screen).
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () { go(index, true); }).observe(track);
    } else {
      window.addEventListener("resize", function () { go(index, true); });
    }

    if (fs) {
      if (document.fullscreenEnabled && root.requestFullscreen) {
        fs.addEventListener("click", function () {
          if (document.fullscreenElement) document.exitFullscreen();
          else root.requestFullscreen();
        });
        document.addEventListener("fullscreenchange", function () {
          var on = document.fullscreenElement === root;
          fs.setAttribute("aria-pressed", String(on));
          fs.setAttribute("aria-label", on ? "Exit full screen" : "View full screen");
          fs.title = on ? "Exit full screen" : "Full screen";
          if (on) track.focus();
        });
      } else {
        fs.hidden = true;
      }
    }
    show(0);
  }
})();
