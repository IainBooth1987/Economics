/* BIZ-OMICS lock for assessment pages.
   The papers and mark schemes on these pages are stored scrambled (.locked files).
   The right password unscrambles them on the reader's own device, so a direct link to a file is no use without it.
   This file holds no passwords. To lock a new pack, run tools/lock-assessment.py.
   The school password must never be added to an assessment. */
(function () {
  'use strict';
  var L = window.BIZ_LOCK, root = document.documentElement, box = null;
  var file = location.pathname.split('/').pop().replace(/(\.html)?$/, '.html'), K = 'biz-omics-filekey:' + file, P = 'biz-omics-pw:' + file, U = 'biz-omics-unlocked:' + file;
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var put = function (k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var un = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  var S = window.crypto && crypto.subtle, fileKey = null;

  var st = document.createElement('style');
  st.textContent = 'html.bz-locked,html.bz-locked body{overflow:hidden!important}html.bz-locked body>*:not(#bz-lock),html.bz-locked body>*:not(#bz-lock) *{visibility:hidden!important}'
    + '#bz-lock{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:1.25rem;background:#070b16;color:#e8ecf6;font-family:Inter,system-ui,sans-serif}'
    + '#bz-lock form{width:100%;max-width:420px;box-sizing:border-box;background:#0f1628;border:1px solid #26304a;border-radius:16px;padding:2rem 1.5rem;text-align:center}'
    + '#bz-lock b{display:block;color:#f59e0b;font-size:.9rem;margin-bottom:.75rem}#bz-lock h2{margin:0 0 .5rem;font-size:1.4rem;color:#fff}#bz-lock p{margin:0 0 1.1rem;font-size:1rem;line-height:1.5;color:#a9b3ca}'
    + '#bz-lock input{width:100%;box-sizing:border-box;padding:.8rem;border-radius:9px;border:1px solid #3a4668;background:#070b16;color:#fff;font-size:1rem;text-align:center}'
    + '#bz-lock button{width:100%;margin-top:.7rem;padding:.8rem;border:0;border-radius:9px;background:#f59e0b;color:#111;font-weight:700;font-size:1rem;cursor:pointer}#bz-lock button:disabled{opacity:.6}'
    + '#bz-lock .bz-err{min-height:1.4em;margin:.7rem 0 .2rem;color:#f87171;font-size:.95rem}#bz-lock a{color:#fbbf24}';
  document.head.appendChild(st);
  root.classList.add('bz-locked');

  // Turn a password into the key for the files. Gives null if the password is wrong.
  function tryPassword(v) {
    return S.importKey('raw', new TextEncoder().encode(v.trim().toUpperCase()), 'PBKDF2', false, ['deriveKey']).then(function (b) {
      return S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un(L.salt), iterations: L.rounds }, b, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    }).then(function (k) {
      return Promise.all(L.keys.map(function (w) { var d = un(w); return S.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, k, d.slice(12)).then(function (r) { return new Uint8Array(r); }, function () { return null; }); }));
    }).then(function (r) { return r.filter(Boolean)[0] || null; });
  }
  function open(raw) {
    return S.importKey('raw', raw, 'AES-GCM', false, ['decrypt']).then(function (k) {
      var t = un(L.test);
      return S.decrypt({ name: 'AES-GCM', iv: t.slice(0, 12) }, k, t.slice(12)).then(function () {
        fileKey = k; put(K, btoa(String.fromCharCode.apply(null, raw))); put(P, null); put(U, '1');
        root.classList.remove('bz-locked'); if (box) box.remove(); return true;
      });
    });
  }
  function ask() {
    if (box) return;
    put(U, null);
    box = document.createElement('div'); box.id = 'bz-lock';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Password needed');
    box.innerHTML = '<form><b>BIZ-OMICS</b><h2></h2><p>Enter the password from your purchase email.</p><input type="password" aria-label="Password" placeholder="Password" autocomplete="off"><button type="submit">Unlock</button><div class="bz-err" role="status"></div><p style="margin:0">No password yet? <a>Visit the shop</a></p></form>';
    box.querySelector('h2').textContent = L.title; box.querySelector('a').href = L.shop;
    document.body.appendChild(box);
    var inp = box.querySelector('input'), btn = box.querySelector('button'), err = box.querySelector('.bz-err');
    ['keydown', 'keyup', 'keypress'].forEach(function (n) { box.addEventListener(n, function (e) { e.stopPropagation(); }); });
    if (!S) { err.textContent = 'This browser cannot open the files. Please update it, or try Chrome, Edge or Safari.'; btn.disabled = true; return; }
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!inp.value.trim()) { err.textContent = 'Please enter a password.'; return; }
      btn.disabled = true; err.textContent = '';
      tryPassword(inp.value).then(function (r) { if (r) return open(r); err.textContent = 'Incorrect password. Please try again.'; inp.select(); })
        .catch(function () { err.textContent = 'Something went wrong. Please try again.'; }).then(function () { btn.disabled = false; });
    });
    inp.focus();
  }
  function start() {
    var k = get(K), p = get(P);
    if (!S) return ask();
    (k ? open(un(k)) : Promise.reject()).catch(function () {
      put(K, null);
      return (p ? tryPassword(p).then(function (r) { return r ? open(r) : Promise.reject(); }) : Promise.reject());
    }).catch(ask);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-locked]'); if (!a) return;
      e.preventDefault(); if (!fileKey || a.dataset.busy) return;
      a.dataset.busy = '1'; a.style.opacity = '.6';
      var note = a.parentNode.querySelector('.bz-note'); if (note) note.remove();
      fetch(a.getAttribute('href')).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) {
        b = new Uint8Array(b); return S.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, fileKey, b.slice(12));
      }).then(function (d) {
        var u = URL.createObjectURL(new Blob([d], { type: a.dataset.type })), x = document.createElement('a');
        x.href = u; x.download = a.dataset.locked; document.body.appendChild(x); x.click(); x.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      }).catch(function () {
        var n = document.createElement('p'); n.className = 'bz-note'; n.setAttribute('role', 'status'); n.textContent = 'The download did not work. Check your connection and try again.'; a.insertAdjacentElement('afterend', n);
      }).then(function () { delete a.dataset.busy; a.style.opacity = ''; });
    });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
