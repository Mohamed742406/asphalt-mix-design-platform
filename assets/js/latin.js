/* أرقام إنجليزية فقط في كل المنصة، حتى مع واجهة عربية ومتصفح عربي:
   1) Intl وtoLocale*: أي لغة غير محددة أو عربية تتحول إلى en-US (يشمل محاور Chart.js).
   2) حقول number/date/time: يعرض المتصفح أرقامها حسب lang العنصر، فنضع lang="en" على كل حقل (ويشمل الحقول المضافة لاحقا). */
(function () {
  const fix = l => (l === undefined || l === null || (typeof l === 'string' && /^ar/i.test(l)) || (Array.isArray(l) && (!l.length || /^ar/i.test(l[0])))) ? 'en-US' : l;
  ['NumberFormat', 'DateTimeFormat'].forEach(n => {
    const O = Intl[n]; if (!O) return;
    const W = function (l, o) { return new O(fix(l), o); }; W.prototype = O.prototype; W.supportedLocalesOf = O.supportedLocalesOf.bind(O);
    Intl[n] = W;
  });
  [[Number.prototype, ['toLocaleString']], [Date.prototype, ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']], [Array.prototype, ['toLocaleString']]].forEach(([p, ms]) => ms.forEach(m => {
    const o = p[m]; p[m] = function (l, opt) { return o.call(this, fix(l), opt); };
  }));
  /* حقول الأرقام والتواريخ: المتصفح العربي يعرض type=number/date بأرقام هندية حسب لغة واجهته مهما كان lang العنصر.
     الحل من الجذر: تتحول لحقول نصية (inputmode عشري) فتُعرض القيمة كما هي بأرقام إنجليزية، مع تنظيف أي رقم عربي يُكتب. */
  const SEL = 'input[type=number],input[type=date],input[type=time],input[type=datetime-local],input[type=month],input[type=week]';
  const AR = /[\u0660-\u0669\u06F0-\u06F9]/g, toEn = c => String.fromCharCode(c.charCodeAt(0) - (c.charCodeAt(0) >= 0x6F0 ? 0x6F0 : 0x660) + 48);
  const conv = e => {
    const ty = e.type, v = e.value; if (e.dataset.latin) return;
    e.dataset.latin = ty === 'number' ? 'n' : 'd'; e.dataset.latinOrig = ty;
    e.setAttribute('lang', 'en'); e.setAttribute('translate', 'no');
    e.type = 'text'; e.setAttribute('inputmode', ty === 'number' ? 'decimal' : 'numeric'); e.setAttribute('autocomplete', 'off');
    if (ty === 'date' && !e.placeholder) e.placeholder = 'YYYY-MM-DD';
    e.value = v;
  };
  const apply = r => { if (!r || !r.querySelectorAll) return; if (r.matches && r.matches(SEL)) conv(r); r.querySelectorAll(SEL).forEach(conv); };
  document.addEventListener('input', ev => {
    const e = ev.target; if (!e || !e.dataset || !e.dataset.latin) return;
    let v = e.value.replace(AR, toEn).replace(/[\u066B\u066C\u060C]/g, m => m === '\u066B' ? '.' : '');
    if (e.dataset.latin === 'n') { v = v.replace(/,/g, '.').replace(/[^0-9.+\-eE]/g, ''); } else { v = v.replace(/[^0-9\-\/:T ]/g, ''); }
    if (v !== e.value) { const p = e.selectionStart; e.value = v; try { e.setSelectionRange(p, p); } catch (x) {} }
  }, true);
  const start = () => { apply(document); new MutationObserver(ms => ms.forEach(m => { m.addedNodes.forEach(n => { if (n.nodeType === 1) apply(n); }); })).observe(document.documentElement, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  /* شبكة أمان: أي رقم عربي/فارسي يظهر كنص في الصفحة يتحول لإنجليزي (النصوص فقط، ولا يمس الحقول ولا السكربت) */
  (function () {
    const RX = /[\u0660-\u0669\u06F0-\u06F9]/, MAP = c => String.fromCharCode(c.charCodeAt(0) - (c.charCodeAt(0) >= 0x6F0 ? 0x6F0 : 0x660) + 48);
    const conv = root => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null); let n; while ((n = w.nextNode())) { const p = n.parentNode && n.parentNode.nodeName; if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') continue; if (RX.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, MAP); } };
    let q = false; const run = () => { q = false; if (document.body) conv(document.body); };
    const start = () => { run(); new MutationObserver(() => { if (!q) { q = true; setTimeout(run, 60); } }).observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();
})();
