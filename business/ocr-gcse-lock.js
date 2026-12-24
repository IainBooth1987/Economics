/* Password lock for the paid OCR GCSE pages.
   Each page gives its own password in data-pw. The unit passwords open every page in one unit. BIZ-OCRALL opens every OCR GCSE page. */
(function () {
  var me = document.currentScript, unit = { finance: 'BIZ-OCRG-8W3V2026', operations: 'BIZ-OCRO-2K6T2026', influences: 'BIZ-OCRI-5H8N2026', activity: 'BIZ-OCRB-7D4F2026', marketing: 'BIZ-OCRM-3H8K2026', people: 'BIZ-OCRP-4N7D2026', escape: 'BIZ-OCRE-5R9X2026', hub: 'BIZ-OCRH-6W4J2026' }, valid = [me.dataset.pw, unit[me.dataset.unit || 'finance'], 'BIZ-OCRALL-9P4M2026', 'GSALEconomics'], key = 'biz-omics-unlocked:' + location.pathname.split('/').pop().replace(/(\.html)?$/, '.html');
  try { if (localStorage.getItem(key) === '1') return; } catch (e) {}
  var root = document.documentElement, st = document.createElement('style');
  st.textContent = 'html.bz-locked,html.bz-locked body{overflow:hidden!important}html.bz-locked body>*:not(#bz-lock),html.bz-locked body>*:not(#bz-lock) *{visibility:hidden!important}#bz-lock{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:1.25rem;background:#070b16;color:#e8ecf6;font-family:Inter,system-ui,sans-serif}#bz-lock form{width:100%;max-width:420px;background:#0f1628;border:1px solid #26304a;border-radius:16px;padding:2rem 1.5rem;text-align:center}#bz-lock h2{margin:0 0 .5rem;font-size:1.4rem;color:#fff}#bz-lock p{margin:0 0 1.1rem;font-size:1rem;line-height:1.5;color:#a9b3ca}#bz-lock input{width:100%;box-sizing:border-box;padding:.8rem;border-radius:9px;border:1px solid #3a4668;background:#070b16;color:#fff;font-size:1rem;text-align:center}#bz-lock button{width:100%;margin-top:.7rem;padding:.8rem;border:0;border-radius:9px;background:#f59e0b;color:#111;font-weight:700;font-size:1rem;cursor:pointer}#bz-lock .bz-err{min-height:1.4em;margin:.7rem 0 .2rem;color:#f87171}#bz-lock a{color:#fbbf24}';
  document.head.appendChild(st); root.classList.add('bz-locked');
  document.addEventListener('DOMContentLoaded', function () {
    var d = document.createElement('div'); d.id = 'bz-lock'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Password needed');
    d.innerHTML = '<form><h2>' + document.querySelector('h1').textContent + '</h2><p>Enter the password from your purchase.</p><input type="text" autocapitalize="off" spellcheck="false" aria-label="Password" placeholder="Password" autocomplete="off"><button>Unlock</button><div class="bz-err" role="status"></div><p style="margin:0">No password yet? <a href="/business/ocr-gcse-shop.html">Visit the shop</a></p></form>';
    document.body.appendChild(d); var inp = d.querySelector('input');
    ['keydown', 'keyup', 'keypress'].forEach(function (n) { d.addEventListener(n, function (e) { e.stopPropagation(); }); });
    d.querySelector('form').onsubmit = function (e) {
      e.preventDefault(); var v = inp.value.trim().toUpperCase();
      if (valid.some(function (p) { return p.toUpperCase() === v; })) { try { localStorage.setItem(key, '1'); } catch (x) {} root.classList.remove('bz-locked'); d.remove(); }
      else { d.querySelector('.bz-err').textContent = v ? 'That password is not right. Please try again.' : 'Please enter your password.'; inp.select(); }
    };
    inp.focus();
  });
})();
