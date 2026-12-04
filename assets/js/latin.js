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
  const SEL = 'input[type=number],input[type=date],input[type=time],input[type=datetime-local],input[type=month],input[type=week]';
  const apply = r => { if (!r || !r.querySelectorAll) return; if (r.matches && r.matches(SEL) && r.lang !== 'en') r.lang = 'en'; r.querySelectorAll(SEL).forEach(e => { if (e.lang !== 'en') e.lang = 'en'; }); };
  const start = () => { apply(document); new MutationObserver(ms => ms.forEach(m => { m.addedNodes.forEach(n => { if (n.nodeType === 1) apply(n); }); if (m.type === 'attributes') apply(m.target); })).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['type'] }); };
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
