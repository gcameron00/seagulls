/* =========================================================
   main.js — shared chrome for every page.
   Injects the site header + footer so markup stays DRY,
   highlights the active nav link, and wires the mobile menu.
   No framework, no build step.
   ========================================================= */

(function () {
  "use strict";

  var GULL_SVG =
    '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
    '<path d="M3 14 C8 8, 13 12, 16 15 C19 12, 24 8, 29 14" fill="none" ' +
    'stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  var NAV = [
    { href: "/", label: "Home" },
    { href: "/adaptations/", label: "Adaptations" },
    { href: "/lifestyle/", label: "Lifestyle" },
    { href: "/game/", label: "Play the Game" },
    { href: "/about/", label: "About" }
  ];

  // Normalise a path so "/game" and "/game/index.html" both match "/game/".
  function normalize(path) {
    path = path.replace(/index\.html$/, "");
    if (path.length > 1 && path.charAt(path.length - 1) !== "/") path += "/";
    return path;
  }

  function buildHeader() {
    var here = normalize(window.location.pathname);
    var links = NAV.map(function (item) {
      var active = normalize(item.href) === here ? ' class="active" aria-current="page"' : "";
      return '<li><a href="' + item.href + '"' + active + ">" + item.label + "</a></li>";
    }).join("");

    return (
      '<a class="skip-link" href="#main">Skip to content</a>' +
      '<header class="site-header"><div class="wrap nav">' +
        '<a class="brand" href="/">' + GULL_SVG + "<span>Seagulls</span></a>" +
        '<button class="nav-toggle" aria-label="Toggle menu" aria-expanded="false">☰</button>' +
        '<nav aria-label="Primary"><ul class="nav-links" id="nav-links">' + links + "</ul></nav>" +
      "</div></header>"
    );
  }

  function buildFooter() {
    var year = document.currentScript && document.currentScript.dataset.year;
    var links = NAV.map(function (item) {
      return '<li><a href="' + item.href + '">' + item.label + "</a></li>";
    }).join("");

    return (
      '<footer class="site-footer"><div class="wrap footer-grid">' +
        "<div>" +
          '<a class="brand" href="/">' + GULL_SVG + "<span>Seagulls</span></a>" +
          '<p class="footer-note">Masters of land, sea &amp; air. A small static site about a widely ' +
          "underestimated bird.</p>" +
        "</div>" +
        '<nav aria-label="Footer"><ul class="footer-links">' + links + "</ul></nav>" +
      "</div>" +
      '<div class="wrap"><p class="footer-note">Built as a static site for Cloudflare Pages · ' +
      "No frameworks were harmed in the making of this website." + (year ? " · " + year : "") +
      "</p></div></footer>"
    );
  }

  function mountChrome() {
    var headerMount = document.getElementById("site-header");
    var footerMount = document.getElementById("site-footer");
    if (headerMount) headerMount.outerHTML = buildHeader();
    if (footerMount) footerMount.outerHTML = buildFooter();

    var toggle = document.querySelector(".nav-toggle");
    var list = document.getElementById("nav-links");
    if (toggle && list) {
      toggle.addEventListener("click", function () {
        var open = list.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      list.addEventListener("click", function (e) {
        if (e.target.tagName === "A") {
          list.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountChrome);
  } else {
    mountChrome();
  }
})();
