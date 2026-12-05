/* سجلات متعددة لكل نسبة بيتومين (Gmm و D2172): كل سجل = حالة كاملة للتبويب كما هي، بدون تغيير الحسابات */
(function(){
const CFG = {
  Gmm:  { sec:'sectionGmm',  calc:'GMM_CALC',   pb:(r)=>{ const x=parseFloat(r.S.pb); return isFinite(x)?x:null; }, val:(r)=>r.c.final, vd:3, vlab:'Gmm' },
  D2172:{ sec:'sectionD2172',calc:'D2172_CALC', pb:(r)=>r.c.pb!=null?r.c.pb:null, val:(r)=>r.c.pb, vd:2, vlab:'Pb %' }
};
const MR = window.MR = { recs:{}, act:{} };
const J = o => JSON.parse(JSON.stringify(o));
const en = () => window.I18N && I18N.lang==='en';
const T = (a,e) => en()?e:a;
function evalRec(tab, st){ try { return window[CFG[tab].calc](st); } catch(e){ return null; } }
function label(tab, i){ const r = evalRec(tab, MR.recs[tab][i]); const p = r && CFG[tab].pb(r); return p!=null ? 'Pb ' + (+p).toFixed(2) + '%' : '#' + (i+1); }
MR.all = tab => { MR.sync(tab); return MR.recs[tab].map((st,i)=>{ const r = evalRec(tab, st); return { i, state:st, pb: r?CFG[tab].pb(r):null, val: r?CFG[tab].val(r):null, r }; }); };
MR.sync = tab => { const h = TAB_HOOKS[tab]; MR.recs[tab][MR.act[tab]] = h._base.get(); };
MR.summary = tab => {
  const a = MR.all(tab); if (a.length < 2) return '';
  const c = CFG[tab];
  return `<table class="a-tbl mr-sum"><thead><tr><th>#</th><th>Pb (%)</th><th>${c.vlab}</th></tr></thead><tbody>${a.map((x,k)=>`<tr><td>${k+1}</td><td>${x.pb!=null?(+x.pb).toFixed(2):'-'}</td><td>${x.val!=null?(+x.val).toFixed(c.vd):'-'}</td></tr>`).join('')}</tbody></table>`;
};
function bar(tab){
  const n = MR.recs[tab].length, c = CFG[tab];
  return `<div class="mr-bar no-print section-card p-4 mb-4"><div class="a-note mb-2">${T('سجلات نسب البيتومين: لكل نسبة سجل مستقل بكل قراءاته. إضافة نسبة جديدة لا تمسح السابقة.','Binder content records: each Pb has its own record with all its readings. Adding a new Pb keeps the earlier ones.')}</div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${MR.recs[tab].map((_,i)=>`<button class="tb-btn${i===MR.act[tab]?' mr-on':''}" onclick="MR.go('${tab}',${i})">${label(tab,i)}</button>`).join('')}
   <button class="tb-btn" onclick="MR.add('${tab}')">${T('+ نسبة بيتومين جديدة','+ New Pb record')}</button>
   ${n>1?`<button class="tb-btn" onclick="MR.printAll('${tab}')">${T('طباعة تقرير كل النسب','Print report for every Pb')}</button><button class="tb-btn warn" onclick="MR.del('${tab}')">${T('حذف السجل الحالي','Delete current record')}</button>`:''}</div>
   ${n>1?`<div class="mt-2" style="overflow-x:auto">${MR.summary(tab)}</div>`:''}</div>`;
}
function paint(tab){
  const sec = document.getElementById(CFG[tab].sec); if (!sec) return;
  sec.querySelectorAll(':scope > .mr-bar').forEach(x=>x.remove());
  const d = document.createElement('div'); d.innerHTML = bar(tab);
  const first = sec.children[0]; sec.insertBefore(d.firstChild, first && first.nextSibling);
  if (window.I18N && I18N.lang==='en' && I18N.apply) try { I18N.apply(sec); } catch(e){}
}
MR.paint = paint;
MR.go = (tab,i) => { MR.sync(tab); MR.act[tab] = i; TAB_HOOKS[tab]._base.set(J(MR.recs[tab][i])); saveTab(tab); };
MR.add = tab => { MR.sync(tab); const h = TAB_HOOKS[tab]; let cur = MR.recs[tab][MR.act[tab]];
  cur = J(cur); MR.recs[tab].push({}); MR.act[tab] = MR.recs[tab].length-1; /* الفهرس الجديد أولا حتى لا يُكتب فوق السجل السابق */
  h._base.reset(); const nb = h._base.get();
  /* ننقل بيانات التعريف فقط، ولا ننقل قراءات النسبة السابقة */
  ['project','sample','date','tester','nmas','gsb','gb','client','dateTested','solvent','lx'].forEach(k=>{ if (cur[k]!==undefined) nb[k] = J(cur[k]); });
  MR.recs[tab][MR.act[tab]] = nb; h._base.set(J(nb)); saveTab(tab); };
MR.del = tab => { if (MR.recs[tab].length<2) return; if (!confirm(T('حذف السجل الحالي؟ باقي السجلات لا تتأثر.','Delete the current record? The other records are not affected.'))) return;
  MR.recs[tab].splice(MR.act[tab],1); MR.act[tab] = Math.max(0, MR.act[tab]-1); TAB_HOOKS[tab]._base.set(J(MR.recs[tab][MR.act[tab]])); saveTab(tab); };
function wrap(tab){
  const h = TAB_HOOKS[tab]; if (!h || h._base) return;
  const gs = h.getState.bind(h), ss = h.setState.bind(h), rs = h.reset.bind(h), dm = h.demo && h.demo.bind(h);
  h._base = { get: gs, set: ss, reset: rs };
  MR.recs[tab] = [gs()]; MR.act[tab] = 0;
  h.getState = () => { MR.recs[tab][MR.act[tab]] = gs(); const s = J(MR.recs[tab][MR.act[tab]]); s._recs = J(MR.recs[tab]); s._act = MR.act[tab]; return s; };
  h.setState = s => { if (s && Array.isArray(s._recs) && s._recs.length) { MR.recs[tab] = J(s._recs); MR.act[tab] = Math.min(s._act||0, s._recs.length-1); const top = J(s); delete top._recs; delete top._act; MR.recs[tab][MR.act[tab]] = Object.assign({}, MR.recs[tab][MR.act[tab]], top); ss(J(MR.recs[tab][MR.act[tab]])); }
    else { MR.recs[tab] = [J(s||{})]; MR.act[tab] = 0; ss(s); } paint(tab); };
  h.reset = () => { rs(); MR.recs[tab] = [gs()]; MR.act[tab] = 0; paint(tab); };
  if (dm) h.demo = () => { dm(); MR.recs[tab] = [gs()]; MR.act[tab] = 0; paint(tab); };
  const oc = h.onShow; h.onShow = () => { if (oc) oc.call(h); paint(tab); };
  const sec = document.getElementById(CFG[tab].sec);
  if (sec) { let t; const refresh = () => { clearTimeout(t); t = setTimeout(()=>{ MR.sync(tab); if (!sec.querySelector(':scope > .mr-bar')) paint(tab); else { const b = sec.querySelector(':scope > .mr-bar'); const d = document.createElement('div'); d.innerHTML = bar(tab); if (b.innerHTML !== d.firstChild.innerHTML) { const f = document.activeElement; b.replaceWith(d.firstChild); } } }, 400); };
    sec.addEventListener('input', refresh); sec.addEventListener('change', refresh);
    new MutationObserver(()=>{ if (!sec.querySelector(':scope > .mr-bar') && sec.children.length>1) paint(tab); }).observe(sec, { childList:true }); }
}

/* ---- تقرير كامل لكل نسبة بيتومين: نسخ من تقرير كل سجل تُدرج بجانب الأصلي وتُطبع معه ---- */
MR.clones = [];
MR.prep = tab => {
  document.querySelectorAll('#'+CFG[tab].sec+' .report-sheet.mr-clone').forEach(n=>n.remove()); const n = MR.recs[tab].length; if (n < 2) return 0;
  const sec = document.getElementById(CFG[tab].sec), sh0 = sec && sec.querySelector('.report-sheet'); if (!sh0) return 0;
  MR.sync(tab); const keep = MR.act[tab]; let made = 0;
  const prevAfter = sh0.nextSibling;
  const before = [], after = [];
  for (let i = 0; i < n; i++) { if (i === keep) continue;
    MR.act[tab] = i; TAB_HOOKS[tab]._base.set(J(MR.recs[tab][i]));
    const sh = sec.querySelector('.report-sheet'); const c = document.createElement('div'); c.innerHTML = sh.outerHTML; const cl = c.firstChild;
    cl.classList.add('mr-clone'); cl.dataset.mr = String(i); (i < keep ? before : after).push(cl); }
  MR.act[tab] = keep; TAB_HOOKS[tab]._base.set(J(MR.recs[tab][keep]));
  const sh = sec.querySelector('.report-sheet');
  before.forEach(c => sh.before(c)); let ref = sh; after.forEach(c => { ref.after(c); ref = c; });
  MR.clones = MR.clones.concat(before, after); return before.length + after.length;
};
MR.clear = () => { document.querySelectorAll('.report-sheet.mr-clone').forEach(n => n.remove()); MR.clones = []; };
MR.printAll = tab => { const n = MR.prep(tab);
  document.body.classList.add('print-report');
  const done = () => { document.body.classList.remove('print-report'); MR.clear(); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done); window.print(); };
/* جسم تقرير كل نسخة يُبنى من حالة سجلها وليس من السجل النشط */
function wrapBody(tab, fnName){
  const B = window.RPTFORM_BODY; if (!B || !B[tab] || B[tab]._mr) return;
  const orig = B[tab];
  B[tab] = function(sh){
    if (sh && sh.dataset && sh.dataset.mr != null) {
      const st = MR.recs[tab][+sh.dataset.mr], keep = window[fnName], base = keep();
      window[fnName] = () => { const o = window[CFG[tab].calc](st); return Object.assign({}, base, { S:o.S, c:o.c, dp: parseInt(o.S.dp,10) || base.dp }); };
      try { orig.call(this, sh); } finally { window[fnName] = keep; }
    } else orig.call(this, sh);
    const r = undefined;
    try { if (MR.recs[tab].length > 1 && sh && sh.querySelector) { const i = sh.dataset.mr != null ? +sh.dataset.mr : MR.act[tab]; const pb = CFG[tab].pb(evalRec(tab, i === MR.act[tab] ? (MR.sync(tab), MR.recs[tab][i]) : MR.recs[tab][i]));
      const tag = document.createElement('div'); tag.className = 'mr-pbtag'; tag.style.cssText = 'text-align:center;font-weight:800;font-size:1.05em;margin:4px 0 6px;border:1.5px solid #111;padding:3px'; tag.textContent = 'Binder content (Pb): ' + (pb != null ? (+pb).toFixed(2) + ' %' : '-') + '  |  Record ' + (i + 1) + ' of ' + MR.recs[tab].length; sh.insertBefore(tag, sh.firstChild); } } catch (e) {}
    return r;
  };
  B[tab]._mr = 1;
}
window.addEventListener('load', () => { wrapBody('Gmm','GMM_DATA'); wrapBody('D2172','D2172_DATA'); });
if (document.readyState === 'complete') { wrapBody('Gmm','GMM_DATA'); wrapBody('D2172','D2172_DATA'); }

window.MR_INIT = () => Object.keys(CFG).forEach(wrap);
window.MR_INIT();
})();
/* مارشال: زر لطباعة تقرير منفصل لكل نسبة بيتومين (مجموعة) */
(function(){
  MR.printMarshallPerPb = () => { window.MAR_PERPB = true; document.body.classList.add('print-report');
    const done = () => { window.MAR_PERPB = false; document.body.classList.remove('print-report'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); window.print(); };
  const sec = () => document.getElementById('sectionMarshall');
  function paintM(){ const s = sec(); if (!s || s.querySelector(':scope > .mr-mbar') || s.children.length < 2) return;
    const d = document.createElement('div'); d.className = 'mr-mbar no-print section-card p-4 mb-4';
    d.innerHTML = `<div class="a-note mb-2">${T('كل مجموعة (نسبة بيتومين) لها بياناتها وتبقى محفوظة. الزر يطبع تقريرًا كاملًا منفصلًا لكل نسبة.','Each set (binder content) keeps its own data. The button prints a separate full report for each Pb.')}</div><button class="tb-btn" onclick="MR.printMarshallPerPb()">${T('طباعة تقرير منفصل لكل نسبة','Print a separate report for each Pb')}</button>`;
    s.insertBefore(d, s.children[1]); if (window.I18N && I18N.lang === 'en' && I18N.apply) try { I18N.apply(d); } catch(e){} }
  const init = () => { const s = sec(); if (!s) return; new MutationObserver(paintM).observe(s, { childList: true }); s.addEventListener('mr-repaint', paintM); paintM(); };
  window.addEventListener('load', init); if (document.readyState === 'complete') init();
})();
(function(){ const wr = () => { if (!window.I18N || I18N.__mr) return; I18N.__mr = 1; const t = I18N.toggle; if (typeof t === 'function') I18N.toggle = function(){ const r = t.apply(this, arguments); setTimeout(() => { try { ['Gmm','D2172'].forEach(x => { const s = document.getElementById(CFG[x].sec); if (s) s.querySelectorAll(':scope > .mr-bar').forEach(b => b.remove()); paint(x); }); const m = document.querySelector('#sectionMarshall > .mr-mbar'); if (m) { m.remove(); } } catch(e){} }, 80); return r; }; };
  wr(); window.addEventListener('load', wr); })();
new MutationObserver(() => setTimeout(() => { try { ['Gmm','D2172'].forEach(x => { const s = document.getElementById(CFG[x].sec); if (s) s.querySelectorAll(':scope > .mr-bar').forEach(b => b.remove()); paint(x); }); document.querySelectorAll('#sectionMarshall > .mr-mbar').forEach(m => m.remove()); const ms = document.getElementById('sectionMarshall'); if (ms) ms.dispatchEvent(new Event('mr-repaint')); } catch(e){} }, 120)).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
