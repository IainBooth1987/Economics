/* BIZ-OMICS shop. One layout for every shop page.
   The products are listed in each page, inside <script id="shop-data">. */
(function () {
  var D = JSON.parse(document.getElementById('shop-data').textContent);
  var PICS = window.SHOP_PICS || '/shop-pics/';
  var GUM = 'https://boothian.gumroad.com/l/';
  var SOON = '<span class="s-soon">Coming soon</span>'; // shown until a product has its Gumroad code
  var root = document.getElementById('shop');
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var plural = function (n) { return n + (n === 1 ? ' resource' : ' resources'); };
  var COURSES = [
    ['eco', 'Economics', '/economics/shop.html'],
    ['new', 'Business: AQA new spec', '/business/aqa-new-spec.html'],
    ['cur', 'Business: AQA current spec', '/business/aqa-current-spec.html'],
    ['edx', 'Business: Edexcel', '/business/edexcel.html'],
    ['ocr', 'Business: OCR GCSE', '/business/ocr-gcse-shop.html'],
    ['gcse', 'Business: other GCSE', '/business/exam-boards.html#gcse']
  ];

  // Number every resource so each one can be found again
  var ALL = [];
  D.groups.forEach(function (g) {
    g.secs.forEach(function (s) { s.items.forEach(function (it) { it.n = ALL.length; it.g = g.id; it.h = s.h; ALL.push(it); }); });
  });
  var best = D.bundles[0];

  var bun = function (it) { return D.bundles.filter(function (b) { return b.g === it.g; })[0] || best; };

  // ---- Bought resources are remembered on this device ----
  var key = function (it) { return 'biz-omics-unlocked:' + it.u.split('/').pop(); };
  function owned(it) { try { return !!it.pw && localStorage.getItem(key(it)) === '1'; } catch (e) { return false; } }
  // v: 1 marks an assessment. Its page needs the password itself to unscramble the files, then deletes it.
  function remember(it, val) { try { localStorage.setItem(key(it), '1'); if (it.v) localStorage.setItem('biz-omics-pw:' + it.u.split('/').pop(), val); } catch (e) {} }
  function opens(it, val) { return !!it.pw && it.pw.some(function (p) { return p.toUpperCase() === val.toUpperCase(); }); }

  // ---- Pieces of the page ----
  function bundle(b) {
    var list = ALL.filter(function (i) { return i.p && !i.soon && (!b.g || i.g === b.g); });
    var sum = list.reduce(function (t, i) { return t + parseFloat(i.p.slice(1)); }, 0);
    return '<div class="s-bun' + (b.best ? ' best' : '') + '">' + (b.best ? '<span class="s-tag">Best value</span>' : '') +
      '<h2>' + esc(b.t) + '</h2><p>' + esc(b.d) + '</p><div class="s-pay"><div class="s-price">' + esc(b.p) +
      '<small>' + (b.note ? esc(b.note) : (D.subject === 'eco' ? plural(list.length) + ', ' : b.g ? '' : 'This page alone: ') + '£' + sum + ' bought separately') + '</small></div>' +
      (b.buy ? '<a class="s-buy" href="' + GUM + b.buy + '" target="_blank" rel="noopener" aria-label="Buy ' + esc(b.t) + '">Buy bundle</a>' : SOON) + '</div></div>';
  }
  function mainButton(it) {
    if (it.only) return bun(it).buy ? '<a class="s-buy ghost" href="' + GUM + bun(it).buy + '" target="_blank" rel="noopener">In the bundle</a>' : SOON; // only sold in its bundle
    if (it.soon) return (it.p ? '<span class="it-p">' + esc(it.p) + '</span>' : '') + SOON; // not on sale yet
    if (!it.p) {
      var l = it.l[0];
      return '<span class="it-p free">Free</span><a class="s-buy ghost" href="' + esc(l[1]) + '">Open</a>';
    }
    if (owned(it)) return '<a class="s-buy ghost" href="' + esc(it.u) + '">Open</a>';
    if (it.buy) return '<span class="it-p">' + esc(it.p) + '</span><a class="s-buy" href="' + GUM + it.buy + '" target="_blank" rel="noopener" aria-label="Buy ' + esc(it.t) + '">Buy</a>';
    if (!bun(it).buy) return '<span class="it-p">' + esc(it.p) + '</span>' + SOON;
    return '<a class="s-buy ghost" href="' + GUM + bun(it).buy + '" target="_blank" rel="noopener">In the bundle</a>';
  }
  function item(it) {
    return '<article class="it" data-n="' + it.n + '"' + (it.id ? ' id="' + esc(it.id) + '"' : '') + '><div class="it-row">' +
      (it.i ? '<img class="it-pic" src="' + PICS + it.i + '-s.webp" alt="" loading="lazy" width="96" height="72">' : '<span class="it-pic"></span>') +
      '<div><h4><button type="button" aria-expanded="false">' + esc(it.t) + '</button></h4><p class="it-s">' + esc(it.d) + '</p></div>' +
      '<div class="it-act">' + mainButton(it) + '</div></div><div class="it-more' + (it.i ? '' : ' nopic') + '"></div></article>';
  }
  function more(it) {
    var h = '';
    if (it.l && it.l.length > 1) h += '<div class="it-links">' + it.l.map(function (l) { return '<a class="s-buy ghost" href="' + esc(l[1]) + '"' + (/^http/.test(l[1]) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(l[0]) + '</a>'; }).join('') + '</div>';
    if (it.pw && !owned(it)) h += '<form class="it-pw"><p class="lbl">Already bought this? Enter your password.</p><div class="s-pw"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Password for ' + esc(it.t) + '" placeholder="Password"><button class="s-buy ghost">Open</button></div><p class="s-msg" role="status"></p></form>';
    return (it.i ? '<img src="' + PICS + it.i + '.webp" alt="' + esc(it.t) + '">' : '') + '<div>' + (it.e ? '<p class="lbl">' + esc(it.e) + '</p>' : '') + '<p>' + esc(it.d) + '</p>' + h + '</div>';
  }

  // ---- Whole page ----
  root.innerHTML =
    '<main class="page shop ' + D.subject + '"><nav class="s-course" aria-label="Choose a shop">' + COURSES.map(function (c) { return '<a href="' + c[2] + '"' + (c[0] === D.course ? ' aria-current="page"' : '') + '>' + c[1] + '</a>'; }).join('') + '</nav>' +
    '<h1>' + esc(D.title) + '</h1><p class="s-intro">' + esc(D.intro) + '</p>' +
    '<section class="s-bundles' + (D.bundles.length === 1 ? ' one' : '') + '" aria-label="Bundles">' + D.bundles.map(bundle).join('') + '</section>' +
    '<form class="s-own" id="own"><div><b>Already bought something?</b><span>Enter your password to open it.</span></div><div class="s-pw"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your password" placeholder="Password"><button class="s-buy ghost">Open</button></div><p class="s-msg" role="status"></p></form>' +
    '<div class="s-find"><input type="search" id="shop-q" autocomplete="off" aria-label="Search this shop" placeholder="Search this shop, e.g. ' + (D.subject === 'eco' ? 'exchange rates' : D.course === 'ocr' ? 'cash flow' : 'motivation') + '"></div><div class="chips" role="group" aria-label="Show">' +
      [['', 'Everything']].concat(D.subject === 'eco' ? [['macro', 'Macro'], ['micro', 'Micro']] : [['paid', 'Paid']]).concat([['free', 'Free']]).map(function (c, i) { return '<button type="button" class="chip" data-f="' + c[0] + '" aria-pressed="' + !i + '">' + c[1] + '</button>'; }).join('') + '</div>' +
    '<div class="s-results" id="results" hidden></div><div id="topics"></div>' +
    (D.video ? '<section class="s-video"><video controls preload="none" playsinline poster="' + PICS + 'promo-poster.webp"><source src="/economics/bizomics-shop-promo.mp4" type="video/mp4"></video><div><h2>See them being used</h2><p>A two-minute look at real simulations and games, from fishing a stock to collapse to running the Phillips Machine through a financial crisis.</p></div></section>' : '') +
    '<section class="s-how"><h2>How buying works</h2><ol><li>Press Buy and pay securely on Gumroad. It opens in a new tab.</li><li>Come back here and enter the password from your purchase.</li><li>Your resources stay open on that device. Share the password with your department.</li></ol>' + (D.files ? '<p>' + esc(D.files) + '</p>' : '') + '</section>' +
    '</main>';

  // ---- Topics that fold away ----
  var filter = '', q = $('#shop-q');
  function allowed(it) { return !filter || (filter === 'free' ? !it.p && !it.soon : filter === 'paid' ? !!it.p || !!it.soon : it.g === filter); }
  function drawTopics() {
    var h = '';
    D.groups.forEach(function (g) {
      var secs = g.secs.map(function (s) { return { h: s.h, items: s.items.filter(allowed) }; }).filter(function (s) { return s.items.length; });
      if (!secs.length) return;
      h += '<section class="s-group" id="' + esc(g.id) + '"><h2>' + esc(g.g) + '</h2>' + (g.sub ? '<p>' + esc(g.sub) + '</p>' : '') + secs.map(function (s) {
        return '<div class="s-topic"><h3><button type="button" aria-expanded="false">' + esc(s.h) + '<span>' + s.items.length + '</span></button></h3><div class="s-list">' + s.items.map(item).join('') + '</div></div>';
      }).join('') + '</section>';
    });
    $('#topics').innerHTML = h;
  }

  // ---- Search ----
  var norm = function (s) { return ' ' + s.toLowerCase().replace(/break[\s-]?even/g, 'breakeven').replace(/cash[\s-]flow/g, 'cashflow').replace(/['\u2019]/g, '').replace(/[^a-z0-9.\u00a3]+/g, ' ') + ' '; };
  var stem = function (w) { return w.length > 4 ? w.replace(/(ies|ing|es|s)$/, '') : w; };
  ALL.forEach(function (it) { it.T = norm(it.t); it.S = it.T + norm(it.d + ' ' + (it.k || '') + ' ' + (it.e || '') + ' ' + it.h); });
  function results(list, text) {
    var box = $('#results');
    box.hidden = false; $('#topics').hidden = true;
    box.innerHTML = '<p class="s-count" role="status">' + text + '</p><div class="s-list">' + list.map(item).join('') + '</div>';
  }
  function search() {
    var words = norm(q.value).trim().split(' ').filter(Boolean).map(stem);
    if (!words.length) { $('#results').hidden = true; $('#topics').hidden = false; $('#results').innerHTML = ''; return; }
    var hits = ALL.filter(function (it) { return allowed(it) && words.every(function (w) { return it.S.indexOf(' ' + w) > -1; }); });
    hits.sort(function (a, b) { var f = function (i) { return words.every(function (w) { return i.T.indexOf(' ' + w) > -1; }) ? 0 : 1; }; return f(a) - f(b); });
    results(hits, hits.length ? plural(hits.length) + ' found' : 'Nothing here matches \u201c' + esc(q.value.trim()) + '\u201d. <a href="/search.html?q=' + encodeURIComponent(q.value.trim()) + '">Search the whole site</a>');
  }
  q.addEventListener('input', search);

  function setFilter(f) {
    filter = f;
    root.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.f === f)); });
    drawTopics(); search();
  }

  // ---- Opening things ----
  function openTopic(t, on) { t.classList.toggle('open', on); $('h3 button', t).setAttribute('aria-expanded', String(on)); }
  function openItem(el, on) {
    var m = $('.it-more', el);
    if (on && !m.innerHTML) m.innerHTML = more(ALL[+el.dataset.n]);
    el.classList.toggle('open', on); $('h4 button', el).setAttribute('aria-expanded', String(on));
  }
  root.addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (c) { setFilter(c.dataset.f); return; }
    var b = e.target.closest('.s-topic>h3 button'); if (b) { var t = b.closest('.s-topic'); openTopic(t, !t.classList.contains('open')); return; }
    var it = e.target.closest('.it');
    if (it && !e.target.closest('a,.it-more')) openItem(it, !it.classList.contains('open'));
  });
  function show(it) { // jump straight to one resource
    var el = root.querySelector('#topics .it[data-n="' + it.n + '"]'); if (!el) return;
    openTopic(el.closest('.s-topic'), true); openItem(el, true); el.classList.add('found');
    var go = function () { window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - 155), behavior: 'instant' }); };
    go(); setTimeout(go, 400);
  }

  // ---- Passwords ----
  root.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, val = $('input', f).value.trim(), msg = $('.s-msg', f), one = f.classList.contains('it-pw') ? ALL[+f.closest('.it').dataset.n] : null;
    var hits = val ? (one ? [one] : ALL).filter(function (i) { return opens(i, val); }) : [];
    if (!hits.length) { msg.className = 's-msg no'; msg.textContent = val ? 'That password doesn\u2019t match. Check for missing letters, or the right shop at the top of this page.' : 'Type your password first.'; return; }
    hits.forEach(function (i) { remember(i, val); });
    msg.className = 's-msg ok';
    if (hits.length === 1) { msg.textContent = 'Opening ' + hits[0].t + '\u2026'; (window.SHOP_GO || function (u) { setTimeout(function () { location.href = u; }, 400); })(hits[0].u); return; }
    msg.textContent = 'Done. ' + plural(hits.length) + ' unlocked on this device.';
    filter = ''; q.value = ''; setFilter('');
    results(hits, 'Your ' + plural(hits.length));
  });

  // ---- Start. Links can point at a filter (?tab=free), a resource (?find=Name) or a place (#u-31) ----
  drawTopics();
  var P = new URLSearchParams(location.search), tab = P.get('tab'), find = P.get('item') || P.get('find'), hash = location.hash.slice(1);
  if (tab === 'visual') { var v = document.getElementById('visual'); if (v) { v.querySelectorAll('.s-topic').forEach(function (t) { openTopic(t, true); }); v.scrollIntoView(); } }
  else if (tab && root.querySelector('.chip[data-f="' + CSS.escape(tab) + '"]')) { setFilter(tab); root.querySelectorAll('.s-topic').forEach(function (t, i) { if (i < 2) openTopic(t, true); }); $('.s-find').scrollIntoView(); }
  if (find) {
    var plain = function (s) { return norm(s).replace(/\./g, ' ').trim().split(/ +/); };
    var want = plain(find), top = null, score = 0;
    ALL.forEach(function (it) {
      var have = plain(it.t), hit = want.filter(function (w) { return have.indexOf(w) > -1; }).length, s = hit / want.length - (have.length - hit) * 0.02;
      if (s > score) { score = s; top = it; }
    });
    if (top && score > 0.4) show(top); else { q.value = find; search(); }
  } else if (hash) {
    var m = ALL.filter(function (i) { return i.id === hash; })[0], g = document.getElementById(hash);
    if (m) show(m); else if (g) g.scrollIntoView();
  }
})();
