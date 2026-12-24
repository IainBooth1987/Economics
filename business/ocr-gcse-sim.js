/* Shared parts of the OCR GCSE simulations: money, game codes, sums with two tries, exam questions. */
window.OCRSIM = (function () {
  function m(x) { var p = Math.abs(x) % 1 > .001 ? 2 : 0; return (x < 0 ? '\u2212\u2060' : '') + '£' + Math.abs(x).toLocaleString('en-GB', { minimumFractionDigits: p, maximumFractionDigits: 2 }); }
  function rng(a) { a = (a * 7919) >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function read(t) { t = t.replace(/[£,%\s]/g, '').replace(/[\u2212\u2013]/g, '-'); return /^-?\d*\.?\d+$/.test(t) ? +t : NaN; }
  // f = [{l: label, v: answer, t: hint, w: working}]. done(number right first time) runs when the student moves on.
  function sums(box, f, next, done) {
    var tries = 0, first = 0;
    box.innerHTML = '<form>' + f.map(function (x, i) { return '<div class="in"><label for="s' + i + '">' + x.l + '</label><input id="s' + i + '" autocomplete="off"></div>'; }).join('') + '<div class="acts"><button class="b">Check</button></div></form><div class="fb" role="status"></div>';
    var F = box.querySelector('form'), fb = box.querySelector('.fb'), I = [].slice.call(box.querySelectorAll('input'));
    F.onsubmit = function (e) {
      e.preventDefault(); var v = I.map(function (x) { return read(x.value); });
      if (v.some(isNaN)) { fb.className = 'fb no'; fb.textContent = 'Fill in every box first.'; return; }
      var ok = f.map(function (x, i) { var r = Math.abs(v[i] - x.v) < .051 && (x.d || Math.abs(v[i] - x.v) < .006); I[i].parentNode.className = 'in ' + (r ? 'r' : 'w'); return r; }), all = ok.every(Boolean);
      if (!tries) first = ok.filter(Boolean).length; tries++;
      if (all || tries > 1) { fb.className = 'fb ' + (all ? 'ok' : 'no'); fb.innerHTML = (all ? 'All correct.' : 'Here is the working:') + '<ul class="wk">' + f.map(function (x) { return '<li>' + x.w + '</li>'; }).join('') + '</ul>'; F.querySelector('.acts').hidden = true; var a = document.createElement('div'); a.className = 'acts'; box.appendChild(a); a.innerHTML = next; done(first, a); }
      else { fb.className = 'fb no'; fb.innerHTML = 'Try the red ones again.<ul class="wk">' + f.filter(function (x, i) { return !ok[i]; }).map(function (x) { return '<li>' + x.l.replace(/ \(.*/, '') + ': ' + x.t + '</li>'; }).join('') + '</ul>'; }
    };
  }
  function exam(X) {
    return '<div class="q case" style="margin-top:1rem"><h3>Now use it in an exam answer</h3>' + X.map(function (x, i) { return (x.s ? '<p style="margin-top:1.2rem">' + x.s + '</p>' : '') + '<p class="ask">' + (i + 1) + '. ' + x.q + ' [' + x.m + ']</p><details><summary>' + (x.full ? 'Show a full-mark answer' : 'Show the mark scheme') + '</summary>' + (x.full ? x.full.map(function (y) { return '<p>' + y[0] + ' <i>(' + y[1] + ')</i></p>'; }).join('') + '<p class="note">' + x.sp + '. The other choice can also earn full marks if it is justified.</p>' : '<ul>' + x.ms.map(function (y) { return '<li>' + y + '</li>'; }).join('') + '</ul>') + '</details>'; }).join('') + '</div>';
  }
  // Small building blocks shared by the operations simulations
  function n(x) { return x.toLocaleString('en-GB').replace('-', '\u2212'); }
  function hud(a) { return '<div class="hud">' + a.map(function (x) { return '<div><span>' + x[0] + '</span><b class="' + (x[2] || '') + '">' + x[1] + '</b></div>'; }).join('') + '</div>'; }
  function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function table(H, R, me) { return '<div class="tw"><table><thead><tr>' + H.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + R.map(function (r, i) { return '<tr' + (i === me ? ' class="me"' : '') + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'; }
  // Buttons to choose from. a = [[title, small text]]. k = how many to pick. cb(array of numbers) runs when Next is pressed.
  function pick(box, a, k, next, cb) {
    var c = []; box.innerHTML = '<div class="act">' + a.map(function (x, i) { return '<button type="button" data-i="' + i + '" aria-pressed="false"><b>' + x[0] + '</b>' + (x[1] ? '<small>' + x[1] + '</small>' : '') + '</button>'; }).join('') + '</div><div class="acts"><button type="button" class="b" disabled>' + next + '</button></div>';
    var N = box.querySelector('.acts .b'), B = [].slice.call(box.querySelectorAll('.act button'));
    B.forEach(function (b, i) { b.onclick = function () { var at = c.indexOf(i); if (at >= 0) c.splice(at, 1); else { if (c.length === k) c.shift(); c.push(i); } B.forEach(function (y, j) { y.setAttribute('aria-pressed', String(c.indexOf(j) >= 0)); }); N.disabled = c.length !== k; }; });
    N.onclick = function () { cb(c.slice()); };
  }
  function start(title, html, btn, cb) {
    var a = document.getElementById('app');
    a.innerHTML = '<div class="q"><h2>' + title + '</h2>' + html + '<div class="in"><label for="code">Game code</label><input id="code" inputmode="numeric" value="' + (1 + Math.floor(Math.random() * 900)) + '"></div><p class="note">Everyone who types the same code gets the same game, so a class can compare results.</p><button class="b" id="go">' + btn + '</button></div>';
    document.getElementById('go').onclick = function () { cb(parseInt(document.getElementById('code').value, 10) || 1); };
  }
  function again(code, begin, fresh) { document.getElementById('sm').onclick = function () { begin(code); }; document.getElementById('ag').onclick = fresh; }
  /* A game made of situations. Each one has three replies: [text, rating 3 to 0, what happened, cost in pounds].
     c = {name, intro, btn, seed, S: situations, X: exam questions, rep: starting reputation, money: true to show costs, end: text} */
  function scenes(c) {
    var app = document.getElementById('app'), s, G = ['Poor choice', 'Poor choice', 'Could work', 'Most suitable'], CH = [-10, -5, 1, 6];
    function hd(d) { return hud([['Situation', Math.min(c.S.length, s.i + (d ? 0 : 1)) + ' of ' + c.S.length], ['Reputation', s.rep + '%', s.rep < 50 ? 'bad' : ''], c.money ? ['Money spent', m(s.cost)] : ['Points', s.pts + (s.i ? ' of ' + s.i * 3 : '')]]); }
    function begin(code) { var r = rng(code + c.seed); s = { code: code, i: 0, rep: c.rep, pts: 0, cost: 0, rows: [], ord: c.S.map(function () { var o = [0, 1, 2], i, j, t; for (i = 2; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = o[i]; o[i] = o[j]; o[j] = t; } return o; }) }; show(); }
    function show() {
      var q = c.S[s.i], o = s.ord[s.i];
      app.innerHTML = hd() + '<div class="q"><p class="steps">' + q.k + '</p><h2>' + q.t + '</h2>' + q.s + (q.say ? '<blockquote class="say">' + q.say + '</blockquote>' : '') + '<p class="ask">' + (q.ask || 'What will you do?') + '</p><div id="pk"></div></div>'; top();
      pick(document.getElementById('pk'), o.map(function (i) { return [q.o[i][0]]; }), 1, 'Choose', function (a) { done(q, q.o[o[a[0]]]); });
    }
    function done(q, a) {
      var b = q.o[0]; s.i++; s.pts += a[1]; s.cost += a[3] || 0; s.rep = Math.max(0, Math.min(100, s.rep + CH[a[1]])); s.rows.push([q.t, G[a[1]], a[1]]);
      app.innerHTML = hd(1) + '<div class="q"><p class="steps">' + q.k + '</p><h2>' + G[a[1]] + '</h2><p>You chose: ' + a[0] + '</p><div class="news">' + a[2] + '</div>' + (c.money && a[3] ? '<p>This cost ' + m(a[3]) + '.</p>' : '') + (a === b ? '' : '<p><b>More suitable:</b> ' + b[0] + '</p>') + '<p><b>Why it matters:</b> ' + q.why + '</p><div class="acts"><button class="b" id="nx">' + (s.i < c.S.length ? 'Next' : 'See how you did') + '</button></div></div>';
      document.getElementById('nx').onclick = function () { s.i < c.S.length ? show() : end(); }; top();
    }
    function end() {
      app.innerHTML = '<div class="q"><h2>How you did</h2>' + hud([['Points', s.pts + ' of ' + c.S.length * 3], ['Reputation', s.rep + '%', s.rep < c.rep ? 'bad' : 'good'], c.money ? ['Money spent', m(s.cost)] : ['Game code', s.code]]) + table(['Situation', 'Your choice', 'Points'], s.rows).replace('<table>', '<table class="txt">') + (c.fin ? c.fin(s) : '') + c.end + AG + '</div>' + exam(c.X); again(s.code, begin, intro); top();
    }
    function intro() { start(c.name, c.intro, c.btn, begin); top(); }
    intro();
  }
  /* A game made of business cases with figures. Each round has one or more versions (v), picked by the game code.
     v = {s: story, f: facts, tb: [headings, rows], sum: [[label, answer, hint, working, 1 for one decimal place]], o: [[title, small text, rating 3 to 1, effect on profit, what happened]], why, link} */
  function cases(c) {
    var app = document.getElementById('app'), s, G = ['', 'Poor choice', 'Could work', 'Most suitable'];
    function hd(d) { return hud([[c.unit || 'Decision', Math.min(c.R.length, s.i + (d ? 0 : 1)) + ' of ' + c.R.length], [c.money, m(s.tot), s.tot < 0 ? 'bad' : ''], ['Points', s.pts + (s.i ? ' of ' + s.i * 3 : '')]]); }
    function begin(code) { var r = rng(code + c.seed); s = { code: code, i: 0, tot: c.from || 0, pts: 0, right: 0, asked: 0, rows: [], ver: c.R.map(function (x) { return Math.floor(r() * x.v.length); }), ord: c.R.map(function () { return Math.floor(r() * 3); }) }; show(); }
    function story(R, v) { return '<h2>' + R.t + '</h2><p>' + v.s + '</p>' + (v.f ? list(v.f) : '') + (v.tb ? table(v.tb[0], v.tb[1]) : ''); }
    function show() {
      var R = c.R[s.i], v = R.v[s.ver[s.i]];
      app.innerHTML = hd() + '<div class="q"><p class="steps">' + R.k + '. Step 1 of 2: the figures</p>' + story(R, v) + '<p class="note">Use a minus sign for a loss. Round percentages to one decimal place.</p><div id="sm1"></div></div>'; top();
      sums(document.getElementById('sm1'), v.sum.map(function (x) { return { l: x[0], v: x[1], t: x[2], w: x[3], d: x[4] }; }), '<button type="button" class="b" id="ok">Make a decision</button>', function (f) { s.right += f; s.asked += v.sum.length; document.getElementById('ok').onclick = choose; });
    }
    function choose() {
      var R = c.R[s.i], v = R.v[s.ver[s.i]], o = v.o.map(function (_, i) { return v.o[(i + s.ord[s.i]) % v.o.length]; });
      app.innerHTML = hd() + '<div class="q"><p class="steps">' + R.k + '. Step 2 of 2: decide</p>' + story(R, v) + list(v.sum.map(function (x) { return x[3]; })) + '<p class="ask">' + (R.ask || 'What will you do?') + '</p><div id="pk"></div></div>'; top();
      pick(document.getElementById('pk'), o.map(function (x) { return [x[0], x[1]]; }), 1, 'Make this decision', function (a) { done(R, v, o[a[0]]); });
    }
    function done(R, v, a) {
      var b = v.o.filter(function (x) { return x[2] === 3; })[0]; s.i++; s.pts += a[2]; s.tot += a[3]; s.rows.push([R.t, a[0], b[0], a[2]]);
      app.innerHTML = hd(1) + '<div class="q"><p class="steps">What happened</p><h2>' + G[a[2]] + '</h2><p>You chose: ' + a[0] + '</p><div class="news">' + a[4] + '</div><p>' + (a[3] ? 'Profit ' + (a[3] > 0 ? 'rose' : 'fell') + ' by ' + m(Math.abs(a[3])) + '.' : 'Profit did not change.') + '</p>' + (a === b ? '' : '<p><b>More suitable:</b> ' + b[0] + '</p>') + '<p><b>Why it matters:</b> ' + v.why + '</p>' + (v.link ? '<p><b>How the functions are linked:</b> ' + v.link + '</p>' : '') + '<div class="acts"><button class="b" id="nx">' + (s.i < c.R.length ? 'Next' : 'See how you did') + '</button></div></div>'; top();
      document.getElementById('nx').onclick = function () { s.i < c.R.length ? show() : end(); };
    }
    function end() {
      app.innerHTML = '<div class="q"><h2>How you did</h2>' + hud([['Points', s.pts + ' of ' + c.R.length * 3], [c.money, m(s.tot), s.tot < (c.from || 0) ? 'bad' : 'good'], ['Sums right first time', s.right + ' of ' + s.asked]]) + '<p>Game code ' + s.code + '. Compare your result with someone who used the same code.</p>' + table(['Decision', 'You chose', 'Most suitable', 'Points'], s.rows).replace('<table>', '<table class="txt">') + c.end + AG + '</div>' + exam(c.X); again(s.code, begin, intro); top();
    }
    function intro() { start(c.name, c.intro, c.btn, begin); top(); }
    intro();
  }
  function top() { var a = document.getElementById('app'); a.scrollIntoView(); window.scrollBy(0, -80); }
  var AG = '<div class="acts"><button class="b" id="sm">Play this code again</button> <button class="b g" id="ag">New game</button></div>';
  return { n: n, hud: hud, list: list, table: table, pick: pick, start: start, scenes: scenes, cases: cases, again: again, AG: AG, m: m, rng: rng, sums: sums, exam: exam, top: top };
})();
