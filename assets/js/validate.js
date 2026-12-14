/* التحقق من المدخلات: التواريخ وسدابات المناخل.
   الهدف: أي قيمة غير صحيحة تترفض برسالة عربية واضحة، والقيمة القديمة ترجع مكانها،
   والحسابات والمعادلات ما تتغيرش (الرفض قبل ما القيمة توصل لحالة التبويب). */
(function () {
  var BASE = [75, 63, 50, 37.5, 31.5, 26.5, 25, 22.4, 19, 16, 13.2, 12.5, 9.5, 6.3, 4.75, 4, 2.36, 2, 1.18, 0.6, 0.425, 0.3, 0.18, 0.15, 0.075];
  function sieveList() {
    var s = new Set(BASE);
    try { (window.SIEVESETS ? SIEVESETS.list() : []).forEach(function (x) { (x.opens || []).forEach(function (o) { var n = parseFloat(o); if (n > 0) s.add(+n.toPrecision(6)); }); }); } catch (e) {}
    try { var fm = ((window.ASPH_C136 || {}).fmSieves || {}).mm || []; fm.forEach(function (o) { var n = parseFloat(o); if (n > 0) s.add(+n.toPrecision(6)); }); } catch (e) {}
    return Array.from(s).sort(function (a, b) { return b - a; });
  }
  function fmtSieve(n) { return (n < 1 ? (+(n * 1000).toPrecision(6)) + ' µm' : (+n.toPrecision(6)) + ' مم'); }
  function toNum(v) { return parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/[^\d.\-]/g, '')); }
  function isStdSieve(v) { var n = toNum(v); if (!(n > 0)) return false; return sieveList().some(function (s) { return Math.abs(s - n) < 1e-6; }); }
  function nearestSieves(v, k) {
    var n = toNum(v), L = sieveList();
    if (!(n > 0)) return L.slice(0, k).map(fmtSieve);
    return L.slice().sort(function (a, b) { return Math.abs(a - n) - Math.abs(b - n); }).slice(0, k).map(fmtSieve);
  }
  function dateOk(v, kind) {
    var s = String(v == null ? '' : v).trim();
    if (!s) return true;
    if (kind === 'month') return /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
    if (kind === 'time') { var t = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/); return !!t && +t[1] <= 23 && +t[2] <= 59; }
    if (kind === 'week') return /^\d{4}-W\d{2}$/.test(s);
    var m = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::\d{2})?)?$/);
    if (!m) return false;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return false;
    if (m[4] != null) { if (+m[4] > 23 || +m[5] > 59) return false; }
    return true;
  }
  function hostOf(el) { return el.closest('td,th,label') || el.parentNode; }
  function showNote(el, msg) {
    var host = hostOf(el); if (!host) return;
    var n = host.querySelector('.asph-invalid');
    if (!n) { n = document.createElement('div'); n.className = 'asph-invalid'; n.style.cssText = 'color:#b91c1c;font-size:12px;font-weight:800;margin-top:4px;line-height:1.4'; host.appendChild(n); }
    n.textContent = msg;
    el.style.borderColor = '#b91c1c'; el.style.borderWidth = '2px';
    clearTimeout(el._asphT);
    el._asphT = setTimeout(function () { try { n.remove(); el.style.borderColor = ''; el.style.borderWidth = ''; } catch (e) {} }, 8000);
  }
  function clearNote(el) {
    var host = hostOf(el); if (host) { var n = host.querySelector('.asph-invalid'); if (n) n.remove(); }
    el.style.borderColor = ''; el.style.borderWidth = '';
  }
  function revert(el, prev) { el.value = (prev == null ? '' : prev); el.dispatchEvent(new Event('input', { bubbles: true })); }

  document.addEventListener('focusin', function (e) {
    var el = e.target; if (!el || !el.dataset) return;
    if (el.dataset.latin === 'd') el.dataset.asphOkDate = el.value;
    if (el.dataset.sieve === '1') el.dataset.asphOkSieve = el.value;
  }, true);

  document.addEventListener('change', function (e) {
    var el = e.target; if (!el || !el.dataset) return;

    if (el.dataset.latin === 'd') {
      var kind = el.dataset.latinOrig || 'date';
      if (!dateOk(el.value, kind)) {
        e.stopPropagation(); e.preventDefault();
        var bad = el.value;
        revert(el, el.dataset.asphOkDate || '');
        var hint = kind === 'time' ? 'ساعة:دقيقة مثل 08:30'
          : kind === 'month' ? 'سنة-شهر مثل 2026-12'
          : /datetime/.test(kind) ? 'سنة-شهر-يوم وساعة مثل 2026-12-14 08:30'
          : 'سنة-شهر-يوم مثل 2026-12-14';
        showNote(el, 'تاريخ غير صحيح: «' + bad + '» — اكتبه ' + hint);
        return;
      }
      el.dataset.asphOkDate = el.value; clearNote(el);
    }

    if (el.dataset.sieve === '1') {
      if (el.value !== '' && !isStdSieve(el.value)) {
        e.stopPropagation(); e.preventDefault();
        var badv = el.value;
        revert(el, el.dataset.asphOkSieve || '');
        showNote(el, 'المنخل «' + badv + ' مم» مش من المناخل القياسية — الأقرب: ' + nearestSieves(badv, 3).join('، '));
        return;
      }
      el.dataset.asphOkSieve = el.value; clearNote(el);
    }
  }, true);
})();
