/* ============================================================
   BIZ-OMICS · SITE NAVIGATION
   ------------------------------------------------------------
   Adds a slide-out menu to any page that includes this script.
   Works from any folder depth because links start with "/".

   HOW TO EDIT THE MENU
   ------------------------------------------------------------
   Everything you see and can change lives in BIZOMICS_NAV below.
   The menu is split into sections. Each line inside "links" is one row:

     { label: "Key terms", eco: "/economics/page.html", bus: "/business/page.html" }
         a row with an Economics button and a Business button
     { label: "Find a tutor", url: "/tutoring.html" }
         a row that goes to one page

   - Leave out eco or bus if there is only one.
   - Addresses always start with "/" (site root).
   - The search box at the top of the menu searches every resource,
     using /search-index.js.

   HOW TO ADD THIS TO A PAGE
   ------------------------------------------------------------
   Paste this one line just before </body>:

     <script src="/nav.js" defer></script>

   If the page's header has no room for the button in the top-left
   corner, put the button bottom-left instead:

     <script src="/nav.js" data-position="bottom-left" defer></script>

   On theory/notes pages, add data-print="on" to get a Print button:

     <script src="/nav.js" data-position="bottom-left" data-print="on" defer></script>

   THEMING
   ------------------------------------------------------------
   Matches the 2026 BIZ-OMICS look (navy, Space Grotesk / Inter).
   Carries its own dark palette, and switches to its light palette
   whenever <html> or <body> has data-theme="light".
   ============================================================ */

const BIZOMICS_NAV = [
  { section: "Choose your course", links: [
    { label: "Economics A-Level", url: "/economics/index.html" },
    { label: "Business A-Level: AQA", url: "/business/aqa.html" },
    { label: "Business A-Level: Edexcel", url: "/business/edexcel.html" },
    { label: "Business GCSE: AQA", url: "/business/aqa-gcse.html" },
    { label: "Business GCSE: Edexcel", url: "/business/edexcel-gcse.html" },
    { label: "Business GCSE: OCR", url: "/business/ocr-gcse.html" },
    { label: "Years 7 to 9 (KS3)", url: "/foundations/index.html" }
  ]},
  { section: "Learn", links: [
    { label: "Textbooks", eco: "/economics/digital-textbook.html", bus: "/business/aqa-new-spec-textbook.html" },
    { label: "Key terms", eco: "/economics/Economics_Glossary.html", bus: "/business/Business_Key_Terms_Glossary_Bank.html" },
    { label: "Diagrams and models", eco: "/economics/diagrams.html", bus: "/business/Business_Diagrams_Bank.html" },
    { label: "Videos", eco: "/economics/two-minute-economics.html", bus: "/business/business-bites.html" },
    { label: "Real-world examples", eco: "/economics/Economics_Context.html", bus: "/business/Business_Context.html" },
    { label: "Monthly news", eco: "/economics/Economics_News.html", bus: "/business/business-news.html" },
    { label: "Magazine", eco: "/economics/magazine.html", bus: "/business/biz_magazine.html" },
    { label: "Schools of thought", eco: "/economics/schools_of_thought.html" }
  ]},
  { section: "Practise", links: [
    { label: "Multiple choice", eco: "/economics/adaptive-mcq/index.html", bus: "/business/business-y12-mcq.html" },
    { label: "Multiple choice, Year 13", bus: "/business/business-y13-mcq.html" },
    { label: "Exam technique", bus: "/business/AQA_A-Level_Business_Exam_Technique.html" },
    { label: "Topic checklist", eco: "/economics/Economics_Checklist.html", bus: "/business/AQA_Business_Checklist_New.html" },
    { label: "Revision planner", eco: "/economics/Revision_Planner_BizOmics__1_.html", bus: "/business/Revision_Planner_Business.html" }
  ]},
  { section: "Play", links: [
    { label: "Quick games", eco: "/economics/Economics_Games.html", bus: "/business/arcade.html" },
    { label: "3D learning", eco: "/economics/3d-learning.html", bus: "/business/3d-learning.html" },
    { label: "Escape rooms", eco: "/economics/midnight-express-escape-room.html", bus: "/business/escape-rooms.html" }
  ]},
  { section: "For teachers", links: [
    { label: "Visual resources", eco: "/economics/visual-resources.html" },
    { label: "Pit Stop Starters", eco: "/economics/pit-stop-starters.html", bus: "/business/aqa-new-spec.html?find=Pit+Stop+Starters" },
    { label: "Starter Bank", eco: "/economics/starter-bank-economics.html", bus: "/business/aqa-new-spec.html?find=Starter+Bank" }
  ]},
  { section: "University", links: [
    { label: "University support", eco: "/economics/oxbridge_hub.html", bus: "/business/business_futures.html" },
    { label: "Competitions", eco: "/economics/competitions_calendar.html" },
    { label: "Reading list", eco: "/economics/reading_listening.html" },
    { label: "University rankings", eco: "/economics/university_rankings.html" }
  ]},
  { section: "Shop and tutoring", links: [
    { label: "Shop", eco: "/economics/shop.html", bus: "/business/exam-boards.html" },
    { label: "Find a tutor", url: "/tutoring.html" }
  ]}
];

(function () {
  // Pages can ask for the floating menu button bottom-left with
  //   <script src="/nav.js" data-position="bottom-left" defer></script>
  var SCRIPT = document.currentScript;
  var BOTTOM = !!(SCRIPT && SCRIPT.getAttribute("data-position") === "bottom-left");
  "use strict";

  var LOGO = "data:image/png;base64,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";

  var currentPath = window.location.pathname.replace(/\/index\.html$/, "/");
  function isCurrent(url) { return url.replace(/\/index\.html$/, "/") === currentPath; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }

  // ---- Fonts (only if the page hasn't loaded them already) ----
  if (!document.querySelector('link[href*="/fonts/fonts.css"]')) {
    var f = document.createElement("link");
    f.rel = "stylesheet";
    f.href = "/fonts/fonts.css";
    document.head.appendChild(f);
  }

  // ---- Styles ----
  var css = [
    "#biz-nav-toggle{--bn-bg:#0e1424;--bn-bd:rgba(255,255,255,0.12);--bn-tx:#f1f5f9;",
      "position:fixed;top:14px;left:16px;z-index:2147483000;width:42px;height:42px;border-radius:12px;",
      "border:1px solid var(--bn-bd);background:var(--bn-bg);color:var(--bn-tx);cursor:pointer;",
      "display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,0.3);",
      "transition:border-color .2s,transform .2s,opacity .2s;}",
    "#biz-nav-toggle:hover{border-color:#f59e0b;transform:translateY(-1px);}",
    "#biz-nav-toggle:focus-visible{outline:2px solid #f59e0b;outline-offset:2px;}",
    "#biz-nav-toggle svg{width:20px;height:20px;}",
    "body.biz-nav-open #biz-nav-toggle{opacity:0;pointer-events:none;}",

    "#biz-nav-overlay{position:fixed;inset:0;background:rgba(3,6,14,0.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);",
      "z-index:2147483001;opacity:0;pointer-events:none;transition:opacity .25s;}",
    "#biz-nav-overlay.open{opacity:1;pointer-events:auto;}",

    "#biz-nav-panel{--p-bg:#0b1120;--p-bg2:#111a2e;--p-bd:rgba(255,255,255,0.08);--p-tx:#f1f5f9;--p-mu:#94a3b8;--p-hover:rgba(255,255,255,0.05);",
      "position:fixed;top:0;left:0;bottom:0;width:380px;max-width:92vw;z-index:2147483002;",
      "background:radial-gradient(ellipse 120% 40% at 0% 0%,rgba(245,158,11,0.08),transparent 60%),var(--p-bg);",
      "border-right:1px solid var(--p-bd);box-shadow:20px 0 60px rgba(0,0,0,0.35);",
      "transform:translateX(-102%);transition:transform .32s cubic-bezier(.2,.8,.2,1);",
      "display:flex;flex-direction:column;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;color:var(--p-tx);-webkit-font-smoothing:antialiased;}",
    "#biz-nav-panel.open{transform:translateX(0);}",

    "#biz-nav-header{padding:18px 18px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;}",
    "#biz-nav-header a{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--p-tx);}",
    "#biz-nav-header img{width:36px;height:36px;display:block;filter:drop-shadow(0 4px 10px rgba(59,130,246,0.25));}",
    "#biz-nav-header .brand{font-family:'Space Grotesk',system-ui,sans-serif;font-weight:700;font-size:18px;letter-spacing:-0.02em;}",
    "#biz-nav-header .brand span{color:#f59e0b;}",
    "#biz-nav-close{width:34px;height:34px;border-radius:50%;border:1px solid var(--p-bd);background:transparent;",
      "color:var(--p-mu);cursor:pointer;font-size:13px;display:grid;place-items:center;transition:all .15s;flex-shrink:0;}",
    "#biz-nav-close:hover{border-color:#f59e0b;color:#f59e0b;}",

    "#biz-nav-search{position:relative;margin:4px 18px 10px;}",
    "#biz-nav-search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;stroke:var(--p-mu);fill:none;stroke-width:2;stroke-linecap:round;pointer-events:none;}",
    "#biz-nav-search input{width:100%;box-sizing:border-box;padding:10px 12px 10px 34px;border-radius:11px;",
      "border:1px solid var(--p-bd);background:var(--p-bg2);color:var(--p-tx);font:inherit;font-size:16px;outline:none;",
      "transition:border-color .15s,box-shadow .15s;}",
    "#biz-nav-search input::placeholder{color:var(--p-mu);}",
    "#biz-nav-search input:focus{border-color:#f59e0b;box-shadow:0 0 0 3px rgba(245,158,11,0.14);}",
    "#biz-nav-search input::-webkit-search-cancel-button{display:none;}",

    "#biz-nav-body{flex:1;overflow-y:auto;padding:0 12px calc(28px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--p-bd);}",
    ".bn-sec{border-bottom:1px solid var(--p-bd);}",
    ".bn-sec>button{width:100%;display:flex;align-items:center;justify-content:space-between;padding:15px 10px;background:none;border:0;cursor:pointer;",
      "font-family:'Space Grotesk',system-ui,sans-serif;font-size:16.5px;font-weight:700;letter-spacing:-0.01em;color:var(--p-tx);text-align:left;}",
    ".bn-sec>button::after{content:'';width:8px;height:8px;border-right:2px solid var(--p-mu);border-bottom:2px solid var(--p-mu);transform:rotate(45deg);margin-right:4px;transition:transform .2s;}",
    ".bn-sec.open>button::after{transform:rotate(-135deg);}",
    ".bn-sec>button:focus-visible,#biz-nav-panel a:focus-visible{outline:2px solid #f59e0b;outline-offset:-2px;border-radius:9px;}",
    ".bn-rows{display:none;padding:0 0 12px;}.bn-sec.open .bn-rows{display:block;}",
    ".bn-row{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:0 4px 0 10px;font-size:14.5px;line-height:1.3;color:var(--p-tx);text-decoration:none;border-radius:9px;}",
    "a.bn-row:hover{background:var(--p-hover);}",
    ".bn-two{display:flex;gap:6px;flex-shrink:0;}",
    ".bn-two a{font-size:12.5px;font-weight:600;text-decoration:none;padding:8px 9px;border-radius:8px;color:var(--c);background:color-mix(in srgb,var(--c) 13%,transparent);}",
    ".bn-two a:hover{background:color-mix(in srgb,var(--c) 24%,transparent);}",
    ".bn-eco{--c:#fbbf24;}.bn-bus{--c:#7db4ff;}",
    "[data-theme=\"light\"] #biz-nav-panel .bn-eco,.bn-light#biz-nav-panel .bn-eco{--c:#92400e;}[data-theme=\"light\"] #biz-nav-panel .bn-bus,.bn-light#biz-nav-panel .bn-bus{--c:#1d4ed8;}",
    "a.bn-row.current{font-weight:700;background:var(--p-hover);}.bn-two a.current{background:var(--c);color:var(--p-bg);}",
    "#biz-nav-results{display:none;padding-top:8px;}#biz-nav-panel.searching #biz-nav-results{display:block;}#biz-nav-panel.searching #biz-nav-menu{display:none;}",
    ".bn-hit{display:block;padding:10px;border-radius:10px;text-decoration:none;color:var(--p-tx);}.bn-hit:hover{background:var(--p-hover);}",
    ".bn-hit b{display:block;font-size:14.5px;font-weight:600;line-height:1.35;}.bn-hit span{font-size:12.5px;color:var(--p-mu);}",
    ".bn-all{display:block;margin:8px 0 0;padding:12px 10px;border-radius:10px;font-size:14px;font-weight:600;text-align:center;text-decoration:none;background:#f59e0b;color:#111;}",
    ".bn-none{padding:16px 10px;font-size:14px;line-height:1.5;color:var(--p-mu);}",

    /* ---- Light mode ---- */
    "[data-theme=\"light\"] #biz-nav-toggle{--bn-bg:#ffffff;--bn-bd:rgba(15,23,42,0.12);--bn-tx:#0f172a;box-shadow:0 6px 20px rgba(15,23,42,0.1);}",
    "[data-theme=\"light\"] #biz-nav-panel{--p-bg:#ffffff;--p-bg2:#f6f7fb;--p-bd:rgba(15,23,42,0.1);--p-tx:#0f172a;--p-mu:#5b6478;--p-hover:rgba(15,23,42,0.04);",
      "box-shadow:20px 0 60px rgba(15,23,42,0.12);}",
    "[data-theme=\"light\"] #biz-nav-overlay{background:rgba(15,23,42,0.3);}",

    ".bn-light#biz-nav-toggle{--bn-bg:#ffffff;--bn-bd:rgba(15,23,42,0.12);--bn-tx:#0f172a;box-shadow:0 6px 20px rgba(15,23,42,0.1);}",
    ".bn-light#biz-nav-panel{--p-bg:#ffffff;--p-bg2:#f6f7fb;--p-bd:rgba(15,23,42,0.1);--p-tx:#0f172a;--p-mu:#5b6478;--p-hover:rgba(15,23,42,0.04);",
      "box-shadow:20px 0 60px rgba(15,23,42,0.12);}",
    ".bn-light#biz-nav-overlay{background:rgba(15,23,42,0.3);}",

    "@media (max-width:600px){#biz-nav-toggle{top:12px;left:12px;}}",
    "#biz-nav-toggle.bn-bottom{top:auto;bottom:calc(16px + env(safe-area-inset-bottom,0px));left:16px;}",
    "@media print{#biz-nav-toggle,#biz-nav-panel,#biz-nav-overlay,#biz-theme-toggle{display:none!important;}}",

    /* ---- Light/dark switch for pages that don't have their own ---- */
    "#biz-theme-toggle{--bn-bg:#0e1424;--bn-bd:rgba(255,255,255,0.12);--bn-tx:#f1f5f9;",
      "position:fixed;left:16px;bottom:calc(68px + env(safe-area-inset-bottom,0px));z-index:2147483000;width:42px;height:42px;border-radius:12px;",
      "display:grid;place-items:center;cursor:pointer;background:var(--bn-bg);color:var(--bn-tx);border:1px solid var(--bn-bd);",
      "box-shadow:0 6px 20px rgba(0,0,0,0.25);font-size:17px;line-height:1;padding:0;transition:border-color .15s,transform .15s;}",
    "#biz-theme-toggle:hover{border-color:#f59e0b;transform:translateY(-1px);}",
    "#biz-theme-toggle:focus-visible{outline:2px solid #f59e0b;outline-offset:2px;}",
    ".bn-light#biz-theme-toggle{--bn-bg:#ffffff;--bn-bd:rgba(15,23,42,0.12);--bn-tx:#0f172a;box-shadow:0 6px 20px rgba(15,23,42,0.1);}",
    "body.biz-nav-open #biz-theme-toggle{opacity:0;pointer-events:none;}",

    /* ---- Print button for pages that don't have their own ---- */
    "#biz-print-btn{--bn-bg:#0e1424;--bn-bd:rgba(255,255,255,0.12);--bn-tx:#f1f5f9;",
      "position:fixed;left:16px;z-index:2147483000;width:42px;height:42px;border-radius:12px;padding:0;",
      "display:grid;place-items:center;cursor:pointer;background:var(--bn-bg);color:var(--bn-tx);border:1px solid var(--bn-bd);",
      "box-shadow:0 6px 20px rgba(0,0,0,0.25);transition:border-color .15s,transform .15s;}",
    "#biz-print-btn:hover{border-color:#f59e0b;transform:translateY(-1px);}",
    "#biz-print-btn:focus-visible{outline:2px solid #f59e0b;outline-offset:2px;}",
    ".bn-light#biz-print-btn{--bn-bg:#ffffff;--bn-bd:rgba(15,23,42,0.12);--bn-tx:#0f172a;box-shadow:0 6px 20px rgba(15,23,42,0.1);}",
    "body.biz-nav-open #biz-print-btn{opacity:0;pointer-events:none;}",
    ".bz-print-header{display:none;}",
    "@media print{#biz-print-btn{display:none!important;}}",
    "html.bz-invert{filter:invert(1) hue-rotate(180deg);}",
    "html.bz-invert img,html.bz-invert video,html.bz-invert canvas,html.bz-invert iframe,html.bz-invert picture,",
      "html.bz-invert embed,html.bz-invert object,html.bz-invert [data-no-invert]{filter:invert(1) hue-rotate(180deg);}",
    "html.bz-invert picture img{filter:none;}",
    "@media print{html.bz-invert,html.bz-invert *{filter:none!important;}}",
    "@media (prefers-reduced-motion:reduce){#biz-nav-panel,#biz-nav-overlay,#biz-nav-toggle{transition:none;}}"
  ].join("");
  var style = document.createElement("style");
  style.id = "biz-nav-styles";
  style.textContent = css;
  document.head.appendChild(style);

  // ---- Toggle button ----
  var toggle = document.getElementById("biz-nav-trigger") || document.createElement("button");
  if (!toggle.id) {
    toggle.id = "biz-nav-toggle";
    toggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="14" y2="17"/></svg>';
    document.body.appendChild(toggle);
  }
  toggle.setAttribute("aria-label", "Open site menu");
  toggle.setAttribute("aria-controls", "biz-nav-panel");
  toggle.setAttribute("aria-expanded", "false");

  // ---- Overlay + panel ----
  var overlay = document.createElement("div");
  overlay.id = "biz-nav-overlay";
  document.body.appendChild(overlay);

  var panel = document.createElement("nav");
  panel.id = "biz-nav-panel";
  panel.setAttribute("aria-label", "Site menu");

  var html =
    '<div id="biz-nav-header"><a href="/index.html"><img src="' + LOGO + '" alt=""><span class="brand">BIZ-<span>OMICS</span></span></a>' +
    '<button id="biz-nav-close" aria-label="Close menu">\u2715</button></div>' +
    '<div id="biz-nav-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg>' +
    '<input type="search" id="biz-nav-filter" placeholder="Search every resource\u2026" autocomplete="off" aria-label="Search every resource"></div>' +
    '<div id="biz-nav-body"><div id="biz-nav-results" role="status"></div><div id="biz-nav-menu">';
  var openIdx = -1;
  BIZOMICS_NAV.forEach(function (sec, i) {
    sec.links.forEach(function (l) { if (openIdx < 0 && [l.url, l.eco, l.bus].some(function (u) { return u && isCurrent(u); })) openIdx = i; });
  });
  if (openIdx < 0) openIdx = 0;
  function link(u, cls, txt, label) {
    var cur = isCurrent(u);
    return '<a class="' + cls + (cur ? ' current' : '') + '"' + (cur ? ' aria-current="page"' : '') + (label ? ' aria-label="' + esc(label) + '"' : '') + ' href="' + esc(u) + '">' + esc(txt) + '</a>';
  }
  BIZOMICS_NAV.forEach(function (sec, i) {
    html += '<div class="bn-sec' + (i === openIdx ? ' open' : '') + '"><button type="button" aria-expanded="' + (i === openIdx) + '">' + esc(sec.section) + '</button><div class="bn-rows">';
    sec.links.forEach(function (l) {
      if (l.url) { html += link(l.url, 'bn-row', l.label); return; }
      html += '<div class="bn-row"><span>' + esc(l.label) + '</span><span class="bn-two">' +
        (l.eco ? link(l.eco, 'bn-eco', 'Economics', l.label + ': Economics') : '') +
        (l.bus ? link(l.bus, 'bn-bus', 'Business', l.label + ': Business') : '') + '</span></div>';
    });
    html += '</div></div>';
  });
  html += '</div></div>';
  panel.innerHTML = html;
  document.body.appendChild(panel);

  panel.querySelectorAll('.bn-sec>button').forEach(function (b) {
    b.addEventListener('click', function () {
      var was = b.parentNode.classList.contains('open');
      panel.querySelectorAll('.bn-sec').forEach(function (s) { s.classList.remove('open'); s.firstChild.setAttribute('aria-expanded', 'false'); });
      if (!was) { b.parentNode.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  var filter = document.getElementById("biz-nav-filter");
  var results = document.getElementById("biz-nav-results");

  // ---- Search every resource (the list loads the first time it's used) ----
  function withSearch(cb) {
    if (window.bizSearchReady) { window.bizSearchReady(cb); return; }
    if (withSearch.q) { withSearch.q.push(cb); return; }
    withSearch.q = [cb];
    var s = document.createElement("script"); s.src = "/search-core.js";
    s.onload = function () { var q = withSearch.q; withSearch.q = null; q.forEach(function (f) { window.bizSearchReady(f); }); };
    s.onerror = function () { withSearch.q = null; results.innerHTML = '<div class="bn-none">Search needs an internet connection.</div>'; };
    document.head.appendChild(s);
  }
  function showResults() {
    var text = filter.value.trim();
    panel.classList.toggle("searching", !!text);
    if (!text) return;
    withSearch(function () {
      if (filter.value.trim() !== text) return;
      var r = window.bizSearch(text);
      results.innerHTML = r.items.length
        ? r.items.slice(0, 8).map(function (e) {
            return '<a class="bn-hit" href="' + esc(e.u) + '"><b>' + esc(e.t) + '</b><span>' + esc(window.bizMeta(e)) + (e.p ? ' \u00b7 Paid' : ' \u00b7 Free') + '</span></a>';
          }).join('') + (r.items.length > 8 ? '<a class="bn-all" href="/search.html?q=' + encodeURIComponent(text) + '">See all ' + r.items.length + ' results</a>' : '')
        : '<div class="bn-none">We couldn\u2019t find \u201c' + esc(text) + '\u201d. Try a shorter or simpler word.</div>';
    });
  }
  filter.addEventListener("input", showResults);
  filter.addEventListener("focus", function () { withSearch(function () {}); });
  filter.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && filter.value.trim()) { e.preventDefault(); window.location.href = "/search.html?q=" + encodeURIComponent(filter.value.trim()); }
  });

  // ---- Links from search into a shop page: ?find=Name fills in that page's own search ----
  (function () {
    var m = /[?&]find=([^&#]+)/.exec(window.location.search);
    var box = m && (document.getElementById("shop-search") || document.getElementById("resource-search"));
    if (!box) return;
    window.addEventListener("load", function () {
      try { box.value = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { return; }
      box.dispatchEvent(new Event("input", { bubbles: true }));
      // Then point to the closest matching item, in case the page's own search shows several
      setTimeout(function () {
        var words = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().split(" "); };
        var im = /[?&]item=([^&#]+)/.exec(window.location.search);
        var want = words(im ? decodeURIComponent(im[1].replace(/\+/g, " ")) : box.value), best = null, top = -1;
        document.querySelectorAll(".shop-card,.resource-card").forEach(function (c) {
          var t = c.querySelector(".shop-card-title,.resource-title");
          if (!t || c.offsetParent === null) return;
          var have = words(t.textContent);
          var hit = want.filter(function (w) { return have.indexOf(w) > -1; }).length;
          var s = hit / want.length - Math.max(0, have.length - hit) * 0.02;
          if (s > top) { top = s; best = c; }
        });
        var el = best && top > 0.4 ? best : box;
        if (el === best) { best.style.outline = "3px solid #f59e0b"; best.style.outlineOffset = "4px"; best.setAttribute("data-found", ""); }
        var jump = function () { window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - 110), behavior: "instant" }); };
        jump(); setTimeout(jump, 400);
      }, 250);
    });
  })();

  // ---- Open / close ----
  function openNav() {
    panel.classList.add("open");
    overlay.classList.add("open");
    document.body.classList.add("biz-nav-open");
    document.body.style.overflow = "hidden";
    toggle.setAttribute("aria-expanded", "true");
    if (window.matchMedia("(hover: hover)").matches) setTimeout(function () { filter.focus(); }, 150);
  }
  function closeNav() {
    panel.classList.remove("open");
    overlay.classList.remove("open");
    document.body.classList.remove("biz-nav-open");
    document.body.style.overflow = "";
    toggle.setAttribute("aria-expanded", "false");
  }

  // Bottom-left placement for pages whose header has no space for the button
  if (BOTTOM && toggle.id === "biz-nav-toggle") toggle.classList.add("bn-bottom");

  // Pages without a data-theme switch: match the button and panel to a light page background
  // Judge light/dark by what is actually on screen: sample points across the
  // viewport and find the first solid background behind each one.
  function lum(c) { var m = (c || "").match(/[\d.]+/g); return m && m.length >= 3 ? (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) : null; }
  function bgAt(x, y) {
    var stack = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    for (var i = 0; i < stack.length; i++) {
      var el = stack[i];
      if (/^biz-(nav-toggle|theme-toggle|nav-panel|nav-overlay)$/.test(el.id) || (el.closest && el.closest("#biz-nav-panel"))) continue;
      var cs = getComputedStyle(el);
      var m = cs.backgroundColor.match(/[\d.]+/g);
      if (m && (m.length < 4 || parseFloat(m[3]) > 0.5)) return lum(cs.backgroundColor);
      var cols = (cs.backgroundImage || "").match(/rgba?\([^)]*\)|#[0-9a-f]{6}\b/gi) || [];
      for (var j = 0; j < cols.length; j++) {
        var c = cols[j];
        if (c.charAt(0) === "#") return lum("rgb(" + parseInt(c.substr(1, 2), 16) + "," + parseInt(c.substr(3, 2), 16) + "," + parseInt(c.substr(5, 2), 16) + ")");
        var v = c.match(/[\d.]+/g);
        if (v.length < 4 || parseFloat(v[3]) > 0.5) return lum(c);
      }
    }
    return 255; // nothing painted: the browser's white canvas
  }
  function isLightPage() {
    var w = window.innerWidth, h = window.innerHeight, light = 0, dark = 0;
    [0.1, 0.3, 0.5, 0.7, 0.9].forEach(function (fx) {
      [0.1, 0.3, 0.5, 0.7, 0.9].forEach(function (fy) {
        var l = bgAt(w * fx, h * fy);
        if (l > 140) light++; else dark++;
      });
    });
    return light >= dark;
  }
  function syncLight() {
    var light = isLightPage();
    [toggle, panel, overlay].forEach(function (el) { el.classList.toggle("bn-light", light); });
  }
  syncLight();

  toggle.addEventListener("click", function () { syncLight(); openNav(); });

  // ---- Light/dark switch ----
  // Pages with their own theme button keep it. Every other page gets a
  // sun/moon button above the menu button. Switching to the page's
  // opposite look flips its colours (photos, videos and 3D scenes are
  // kept as they are). The choice is remembered across the whole site
  // in the same "biz-omics-theme" setting the hub pages use.
  var THEME_KEY = "biz-omics-theme";
  var hasOwnSwitch = !!document.querySelector(
    "button[id*='theme' i],button[class*='theme' i],a[id*='theme' i],[role='button'][id*='theme' i]," +
    "[onclick*='Theme'],[onclick*='theme'],input[id*='theme' i]");
  if (!hasOwnSwitch) {
    var nativeLight = isLightPage();
    var nativeBg = getComputedStyle(document.body).backgroundColor;
    var themeBtn = document.createElement("button");
    themeBtn.id = "biz-theme-toggle";
    themeBtn.type = "button";
    // Where the menu button sits top-left in the header, keep the header
    // clear and start the stack in the bottom-left corner instead.
    if (!BOTTOM) themeBtn.style.bottom = "calc(16px + env(safe-area-inset-bottom,0px))";
    if (nativeLight) themeBtn.classList.add("bn-light");
    document.body.appendChild(themeBtn);

    var stored = null;
    try { stored = localStorage.getItem(THEME_KEY); } catch (e) {}
    function applyTheme(mode) {
      var flip = (mode === "light") !== nativeLight;
      var root = document.documentElement;
      root.classList.toggle("bz-invert", flip);
      themeBtn.classList.toggle("bn-light", nativeLight);
      if (flip && nativeBg && !/rgba?\(0, 0, 0, 0\)|transparent/.test(nativeBg)) root.style.backgroundColor = nativeBg;
      else if (!flip) root.style.backgroundColor = "";
      themeBtn.innerHTML = mode === "light"
        ? '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
        : '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
      themeBtn.setAttribute("aria-label", mode === "light" ? "Switch to dark mode" : "Switch to light mode");
      themeBtn.title = themeBtn.getAttribute("aria-label");
      current = mode;
    }
    var current = nativeLight ? "light" : "dark";
    var wanted = (stored === "light" || stored === "dark") ? stored : null;
    applyTheme(wanted || current);
    // Pages often finish drawing after this script runs (password screens,
    // loaders, intro screens), so look again once everything has loaded.
    function recheck() {
      var flipped = document.documentElement.classList.contains("bz-invert");
      nativeLight = isLightPage();
      if (wanted) applyTheme(wanted);
      else applyTheme((nativeLight !== flipped) ? "light" : "dark");
      syncLight();
    }
    window.addEventListener("load", function () { setTimeout(recheck, 50); setTimeout(recheck, 1500); });
    themeBtn.addEventListener("click", function () {
      // Re-check what's on screen (e.g. a password screen has since closed)
      var flipped = document.documentElement.classList.contains("bz-invert");
      nativeLight = isLightPage();
      current = (nativeLight !== flipped) ? "light" : "dark";
      var next = current === "light" ? "dark" : "light";
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      wanted = next;
      applyTheme(next);
    });
  }
  overlay.addEventListener("click", closeNav);
  // ---- Print button ----
  // Pages without their own Print button get one in the bottom-left stack.
  // Pages without their own print layout also get the BIZ-OMICS print
  // layout: black serif text on white, a BIZ-OMICS header, and no menus,
  // buttons, tabs, inputs or diagrams.
  (function () {
    var hasPrintBtn = !!document.querySelector("[onclick*='print(']") ||
      Array.prototype.some.call(document.querySelectorAll("button,a,[role='button']"), function (el) {
        return el.id !== "biz-print-btn" && /^\W*print\b/i.test((el.textContent || "").trim());
      });
    var hasPrintCss = false;
    try {
      Array.prototype.forEach.call(document.styleSheets, function (sh) {
        if (sh.ownerNode && sh.ownerNode.id === "biz-nav-styles") return;
        var rules; try { rules = sh.cssRules; } catch (e) { return; }
        if (sh.media && /print/.test(sh.media.mediaText)) hasPrintCss = true;
        Array.prototype.forEach.call(rules || [], function (r) {
          if (r.media && /print/.test(r.media.mediaText)) hasPrintCss = true;
        });
      });
    } catch (e) {}

    if (!hasPrintCss) {
      var title = (document.title || "").replace(/\s*[|\u2014\u2013\u00b7-]\s*BIZ-OMICS.*$/i, "").trim();
      var hdr = document.createElement("div");
      hdr.className = "bz-print-header";
      hdr.innerHTML = "<strong>BIZ-OMICS</strong><span></span>";
      hdr.lastChild.textContent = title;
      document.body.insertBefore(hdr, document.body.firstChild);
      var ps = document.createElement("style");
      ps.id = "biz-print-styles";
      ps.media = "print";
      ps.textContent = [
        "@page{margin:15mm;}",
        "html,body{background:#fff!important;height:auto!important;overflow:visible!important;}",
        "body{font-family:Georgia,'Times New Roman',serif!important;font-size:11.5pt!important;line-height:1.5!important;}",
        "*,*::before,*::after{color:#000!important;background:transparent!important;box-shadow:none!important;text-shadow:none!important;filter:none!important;}",
        "*{position:static!important;min-height:0!important;max-height:none!important;overflow:visible!important;transform:none!important;animation:none!important;}",
        "section,main,article,header,footer,.hero,.section{height:auto!important;}",
        "h1,h2,h3,h4,h5,h6,p,li,td,th,dd,dt,blockquote,span,div,strong,em,label{font-family:Georgia,'Times New Roman',serif!important;}",
        "h2{page-break-before:auto;break-after:avoid;}h1,h2,h3,h4{break-after:avoid;}",
        "nav,header nav,button,input,select,textarea,svg,canvas,video,iframe,[role='tablist'],[role='tab'],.tabs,.tab-bar,.filter-bar,.filters,.controls,.toolbar,",
        "#biz-nav-toggle,#biz-theme-toggle,#biz-print-btn,#biz-nav-panel,#biz-nav-overlay{display:none!important;}",
        "table{border-collapse:collapse!important;}td,th{border:1px solid #999!important;padding:4pt!important;}",
        "a{text-decoration:none!important;}",
        "img{max-width:100%!important;break-inside:avoid;}",
        ".bz-print-header{display:flex!important;justify-content:space-between;align-items:baseline;border-bottom:2px solid #000!important;",
          "padding-bottom:6pt;margin-bottom:14pt;font-size:10pt;}",
        ".bz-print-header strong{font-size:13pt;letter-spacing:.02em;}"
      ].join("");
      document.head.appendChild(ps);
    }

    // The button only appears on theory/notes pages, which opt in with
    //   <script src="/nav.js" data-print="on" defer></script>
    // (Every page still prints neatly with Ctrl+P / Share > Print.)
    var wantsBtn = !!(SCRIPT && SCRIPT.getAttribute("data-print") === "on");
    if (hasPrintBtn || !wantsBtn) return;
    var pb = document.createElement("button");
    pb.id = "biz-print-btn";
    pb.type = "button";
    pb.setAttribute("aria-label", "Print this page");
    pb.title = "Print this page";
    pb.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>';
    document.body.appendChild(pb);
    function place() {
      var themeBtn = document.getElementById("biz-theme-toggle");
      // Bottom-left stack: menu (when it lives at the bottom), then the
      // light/dark switch, then Print on top.
      var gap = (BOTTOM ? 68 : 16) + (themeBtn ? 52 : 0);
      pb.style.bottom = "calc(" + gap + "px + env(safe-area-inset-bottom,0px))";
      pb.style.top = "auto";
      pb.classList.toggle("bn-light", toggle.classList.contains("bn-light"));
    }
    place();
    window.addEventListener("load", function () { setTimeout(place, 1600); });
    pb.addEventListener("click", function () { window.print(); });
  })();

  document.getElementById("biz-nav-close").addEventListener("click", closeNav);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("open")) closeNav();
  });
})();
