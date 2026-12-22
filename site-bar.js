/* ============================================================
   BIZ-OMICS top bar and footer. One file for every page.

   Put this straight after <body>:            <script src="/site-bar.js"></script>
   Put this where the footer should go:       <script src="/site-bar.js" data-part="footer"></script>

   To change a link anywhere on the site, change it once below.
   It also looks after light and dark mode. The slide-out menu is separate: /nav.js
   ============================================================ */
(function () {
  var here = document.currentScript, root = document.documentElement;
  var path = location.pathname, bus = /^\/business\//.test(path);
  var isShop = /\/(shop|exam-boards|aqa-new-spec|aqa-current-spec|edexcel)\.html$/.test(path);
  var LINKS = [
    ['Economics', '/economics/index.html', /^\/economics\//.test(path) && !isShop],
    ['Business', '/business/index.html', bus && !isShop],
    ['Foundations', '/foundations/index.html', /^\/foundations\//.test(path)],
    ['Shop', bus ? '/business/exam-boards.html' : '/economics/shop.html', isShop],
    ['Tutoring', '/tutoring.html', path === '/tutoring.html']
  ];
  function link(l) { return '<a href="' + l[1] + '"' + (l[2] ? ' aria-current="page"' : '') + '>' + l[0] + '</a>'; }

  if (here.getAttribute('data-part') === 'footer') {
    here.insertAdjacentHTML('beforebegin', '<footer class="sb-foot"><strong>BIZ-<span>OMICS</span></strong><nav aria-label="Footer">' +
      LINKS.map(link).join('') + '<a href="/search.html">Search</a><a href="/index.html#about">About</a><a href="/index.html#contact" id="sb-contact">Contact</a></nav></footer>');
    document.getElementById('sb-contact').addEventListener('click', function (e) {
      if (typeof window.openContact === 'function') { e.preventDefault(); window.openContact(); }
    });
    return;
  }

  // ---- Light and dark: the saved choice, or the device's own setting ----
  var KEY = 'biz-omics-theme', saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved !== 'light' && saved !== 'dark') saved = window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  root.setAttribute('data-theme', saved);

  document.head.insertAdjacentHTML('beforeend', '<style id="sb-css">' +
    'body header.sb{--sb-bg:rgba(7,11,22,.86);--sb-bd:rgba(255,255,255,.09);--sb-tx:#f1f5f9;--sb-mu:#a3b0c4;position:sticky;top:0;z-index:200;width:auto;max-width:none;margin:0;justify-content:flex-start;box-sizing:border-box;height:66px;display:flex;align-items:center;gap:1rem;padding:0 1.6rem 0 4.6rem;' +
      'background:var(--sb-bg);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border-bottom:1px solid var(--sb-bd);font-family:Inter,system-ui,sans-serif;}' +
    '[data-theme=light] body header.sb,[data-theme=light] body footer.sb-foot{--sb-bg:rgba(255,255,255,.9);--sb-bd:rgba(15,23,42,.1);--sb-tx:#0f172a;--sb-mu:#4b5568;}' +
    '.sb a{text-decoration:none;}.sb-logo{display:flex;align-items:center;gap:.65rem;margin-right:auto;color:var(--sb-tx);font:700 1.25rem "Space Grotesk",system-ui,sans-serif;letter-spacing:-.02em;}' +
    '.sb-logo img{width:38px;height:38px;display:block;}.sb-logo span span{color:#f59e0b;}' +
    '.sb-links{display:flex;gap:.15rem;}.sb-links a{padding:.55rem .8rem;border-radius:8px;font-size:.92rem;font-weight:500;color:var(--sb-mu);}' +
    '.sb-links a:hover{color:var(--sb-tx);}.sb-links a[aria-current]{color:var(--sb-tx);font-weight:600;box-shadow:inset 0 -2px 0 #f59e0b;border-radius:0;}' +
    '.sb-ic{box-sizing:border-box;width:42px;height:42px;flex:none;display:grid;place-items:center;padding:0;margin:0;border:1px solid var(--sb-bd);border-radius:12px;background:none;color:var(--sb-tx);cursor:pointer;}' +
    '.sb-ic:hover{border-color:#f59e0b;}.sb-ic svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}' +
    '.sb-ic+.sb-ic{margin-left:-.5rem;}.sb :focus-visible,.sb-foot :focus-visible{outline:3px solid #f59e0b;outline-offset:2px;}' +
    '.sb .sun{display:none;}[data-theme=dark] .sb .sun{display:block;}[data-theme=dark] .sb .moon{display:none;}' +
    'body footer.sb-foot{--sb-bd:rgba(255,255,255,.09);--sb-tx:#f1f5f9;--sb-mu:#a3b0c4;position:relative;z-index:1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.8rem 2rem;max-width:none;margin:3.5rem 0 0;padding:1.6rem 1.6rem 5rem;' +
      'border-top:1px solid var(--sb-bd);background:none;font-family:Inter,system-ui,sans-serif;text-align:left;}' +
    '.sb-foot strong{font:700 1.1rem "Space Grotesk",system-ui,sans-serif;color:var(--sb-tx);}.sb-foot strong span{color:#f59e0b;}' +
    '.sb-foot nav{display:flex;flex-wrap:wrap;gap:.2rem 1.3rem;}.sb-foot a{padding:.45rem 0;font-size:.92rem;color:var(--sb-mu);text-decoration:none;}.sb-foot a:hover{color:var(--sb-tx);text-decoration:underline;}' +
    '@media(max-width:880px){.sb-links{display:none;}body header.sb{padding-right:.8rem;}}' +
    '@media print{.sb,.sb-foot{display:none!important;}}</style>');

  here.insertAdjacentHTML('afterend', '<header class="sb"><a class="sb-logo" href="/index.html" aria-label="BIZ-OMICS home"><img src="/icons/logo-mark.png" alt="" width="38" height="38"><span>BIZ-<span>OMICS</span></span></a>' +
    '<nav class="sb-links" aria-label="Main">' + LINKS.map(link).join('') + '</nav>' +
    '<a class="sb-ic" href="/search.html" aria-label="Search every resource"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/></svg></a>' +
    '<button type="button" class="sb-ic" id="theme-btn"><svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button></header>');
  var btn = document.getElementById('theme-btn');
  function name() { btn.setAttribute('aria-label', root.getAttribute('data-theme') === 'light' ? 'Switch to dark mode' : 'Switch to light mode'); }
  name();
  btn.addEventListener('click', function () {
    var t = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', t); name();
    try { localStorage.setItem(KEY, t); } catch (e) {}
  });
})();
