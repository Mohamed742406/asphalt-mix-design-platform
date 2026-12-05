/* حقل كود العينة (Sample ID) للتبويبات التي ليس فيها حقل عينة: يُحفظ مع حالة التبويب (تصدير/استيراد/مزامنة/مسح) ويظهر في التقرير واسم ملف PDF */
(function () {
  const LACK = ['C136', 'Qty', 'Spray'];
  const ids = {}, hooked = {};
  const L = 'كود العينة (يظهر في التقرير واسم ملف PDF)', PH = 'مثال: ST-A-26-300';
  function get(tab) {
    if (LACK.indexOf(tab) >= 0) return String(ids[tab] || '').trim();
    const src = tab === 'Comb' ? 'Design' : tab;
    try { const st = TAB_HOOKS[src].getState(); return String((st && st.sample) || '').trim(); } catch (e) { return ''; }
  }
  function setInput(t) { const i = document.getElementById('sampId_' + t); if (i && i.value !== (ids[t] || '')) i.value = ids[t] || ''; }
  LACK.forEach(t => {
    const h = (typeof TAB_HOOKS !== 'undefined') && TAB_HOOKS[t]; if (!h) return;
    const g = h.getState, s = h.setState, r = h.reset;
    h.getState = function () { const o = g.apply(this, arguments); if (o && typeof o === 'object' && ids[t]) o.sampleId = ids[t]; return o; };
    h.setState = function (st) { ids[t] = (st && st.sampleId) ? String(st.sampleId) : ''; const out = s.apply(this, arguments); inject(t); setInput(t); return out; };
    h.reset = function () { ids[t] = ''; const out = r.apply(this, arguments); inject(t); setInput(t); return out; };
    ['demo', 'onShow'].forEach(k => { const f = h[k]; if (typeof f === 'function') h[k] = function () { const out = f.apply(this, arguments); inject(t); return out; }; });
    hooked[t] = 1; inject(t);
  });
  function inject(t) {
    const sec = document.getElementById('section' + t); if (!sec || document.getElementById('sampId_' + t)) return;
    const d = document.createElement('div'); d.className = 'section-card p-3 mb-3 no-print';
    d.innerHTML = '<label class="text-sm font-bold" for="sampId_' + t + '">' + L + '</label><input type="text" id="sampId_' + t + '" dir="ltr" placeholder="' + PH + '" style="width:100%;margin-top:4px">';
    sec.insertBefore(d, sec.firstChild);
    const inp = d.querySelector('input');
    inp.addEventListener('input', () => { ids[t] = inp.value; try { saveTab(t); } catch (e) {} });
    inp.value = ids[t] || '';
  }
  if (typeof window.switchTab === 'function') { const sw = window.switchTab; window.switchTab = function (t) { if (hooked[t]) inject(t); const o = sw.apply(this, arguments); if (hooked[t]) inject(t); return o; }; }
  document.addEventListener('DOMContentLoaded', () => LACK.forEach(t => { if (hooked[t]) inject(t); }));
  window.SAMPID = { get, has: t => LACK.indexOf(t) >= 0 };
})();
