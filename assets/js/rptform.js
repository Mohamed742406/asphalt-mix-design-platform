/* Lab test-report form (SMT-QF-7.8 layout): TEST REPORT title, document/info grid,
   remarks, three signature boxes, footer. Applied to every report-sheet at print time only.
   No document number or other identity value is invented: all header values are user inputs. */
(function(){
const LS = 'asph_rptform';
const FIELDS = [
 ['docNo','Document No.'],['issueDate','Issue Date'],['rev','Rev.'],['revDate','Rev. Date'],
 ['reportNo','Report No.'],['revNo','Rev. No.'],
 ['consultant','Consultant*'],['contractor','Contractor*'],['source','Source*'],['location','Location*'],
 ['permit','Permit No.*'],['sampMethod','Sampling Method*'],['plant','Plant/Mix*'],
 ['recDate','Sample Rec. Date'],['envT','Env. Conditions (T ºC)'],['envH','Env. Conditions (Humidity %)'],
 ['repDate','Reported Date'],['venue','Testing Venue'],
 ['tech','Reported By (name / title)'],['qual','Reviewed By (name / title)'],['dir','Approved By (name / title)']
];
const AR = { docNo:'رقم الوثيقة', issueDate:'تاريخ الإصدار', rev:'المراجعة', revDate:'تاريخ المراجعة', reportNo:'رقم التقرير', revNo:'رقم مراجعة التقرير',
 consultant:'الاستشاري', contractor:'المقاول', source:'المصدر', location:'الموقع', permit:'رقم التصريح', sampMethod:'طريقة أخذ العينة', plant:'المصنع / الخلطة',
 recDate:'تاريخ استلام العينة', envT:'حرارة المعمل °م', envH:'الرطوبة %', repDate:'تاريخ التقرير', venue:'مكان الاختبار',
 tech:'معدّ التقرير (الاسم / الوظيفة)', qual:'المراجع (الاسم / الوظيفة)', dir:'المعتمد (الاسم / الوظيفة)' };
function load(){ try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch(e){ return {}; } }
function save(o){ try { localStorage.setItem(LS, JSON.stringify(o)); } catch(e){} }

const LSP = 'asph_projects';
function loadP(){ let o; try { o = JSON.parse(localStorage.getItem(LSP)); } catch(e){} o = o && typeof o === 'object' ? o : {}; o.list = Array.isArray(o.list) ? o.list : []; o.base = o.base || {}; o.tabSel = o.tabSel || {}; return o; }
function saveP(o){ try { localStorage.setItem(LSP, JSON.stringify(o)); } catch(e){} }
function curTab(){ const s = document.querySelector('.tab-section:not(.hidden)'); return s ? s.id.replace('section','') : ''; }
function eff(tab){
  const F = load(), P = loadP(); const pr = P.list.find(p => p.id === P.tabSel[tab]);
  const cfg = pr || P.base || {};
  const vals = Object.assign({}, F); if (pr) Object.keys(pr.vals || {}).forEach(k => { if (pr.vals[k] !== '' && pr.vals[k] != null) vals[k] = pr.vals[k]; });
  return { vals, hidden: new Set(cfg.hidden || []), ren: cfg.ren || {}, custom: (cfg.custom || []).filter(c => c && (c.k || c.v)) };
}
let CUR = null;
const DERIVED = ['Project*','Sampling Date*','Testing Date','Tested By','Sample ID','Description'];
const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CONSUMED = ['Project','Sample','Date','Date sampled','Date tested','Tested by','Material','Source'];

function parseTrios(sheet){
  const map = {}, drop = []; let head = null;
  sheet.querySelectorAll('.rpt-trio').forEach(t => {
    const kids = [...t.children]; const pairs = kids.map(k => { const tx = k.textContent.trim(); const i = tx.indexOf(':'); return i > 0 ? [tx.slice(0,i).trim(), tx.slice(i+1).trim()] : [tx, '']; });
    if (pairs.length && pairs[0][0] === 'Profile') { head = { profile: pairs[0][1], method: (pairs[1]||[])[1] || '', ref: (pairs[2]||[])[1] || '' }; drop.push(t); return; }
    if (pairs.length && pairs.every(p => CONSUMED.includes(p[0]))) { pairs.forEach(p => { if (!(p[0] in map)) map[p[0]] = p[1]; }); drop.push(t); return; }
    /* صندوق مختلط: انقل الحقول الموجودة في الرأس (Project/Source/Date/Tested by...) إلى الرأس وأبقِ حقول الاختبار نفسه */
    if (pairs.some(p => CONSUMED.includes(p[0]))) { kids.forEach((k, i) => { const p = pairs[i]; if (CONSUMED.includes(p[0])) { if (!(p[0] in map)) map[p[0]] = p[1]; k.remove(); } }); if (!t.children.length) drop.push(t); }
  });
  return { map, drop, head };
}
function row(l1, v1, l2, v2){ return `<tr><td class="rf-l">${l1}</td><td class="rf-v">${v1 || ''}</td><td class="rf-l">${l2}</td><td class="rf-v">${v2 || ''}</td></tr>`; }
const dash = v => (v && v !== '-') ? E(v) : '';
function build(sheet, tab){
  CUR = eff(tab); const F = CUR.vals; const P = parseTrios(sheet); const m = P.map;
  const h2 = sheet.querySelector('h2'); const h2t = h2 ? h2.textContent.trim() : '';
  let edition = '', name = h2t;
  if (P.head && P.head.method) { const parts = P.head.method.split(' — '); edition = parts[0]; name = parts.slice(1).join(' — ') || parts[0]; if (parts.length === 1) edition = ''; }
  P.drop.forEach(n => n.remove()); if (h2) h2.remove();
  sheet.querySelectorAll('.rpt-remarks,.rpt-sig').forEach(n => n.remove());
  const body = sheet.innerHTML;
  const head = P.head;
  const f = k => E(F[k]);
  const info = `<table class="rf-info">
   <tr><td class="rf-l">Document No.</td><td class="rf-v">${f('docNo')}</td><td class="rf-l">Issue Date</td><td class="rf-v">${f('issueDate')}</td><td class="rf-l">Rev.</td><td class="rf-v">${f('rev')}</td><td class="rf-l">Rev. Date</td><td class="rf-v">${f('revDate')}</td></tr></table>
   <table class="rf-info"><tr><td class="rf-l">Report No.</td><td class="rf-v">${f('reportNo')}</td><td class="rf-l">Rev. No.</td><td class="rf-v">${f('revNo')}</td></tr></table>
   <table class="rf-info">
   ${row('Consultant*', f('consultant'), 'Plant/Mix*', f('plant'))}
   ${row('Contractor*', f('contractor'), 'Tested By', dash(m['Tested by']))}
   ${row('Sampling Method*', f('sampMethod'), 'Sample Rec. Date', f('recDate'))}
   ${row('Project*', dash(m['Project']), 'Sampling Date*', dash(m['Date sampled'] || m['Date']))}
   ${row('Source*', f('source') || dash(m['Source']), 'Testing Date', dash(m['Date tested']))}
   ${row('Location*', f('location'), 'Sample ID', dash(m['Sample']) || dash(window.SAMPID && SAMPID.get(tab)))}
   ${row('Env. Conditions (T ºC)', f('envT'), 'Env. Conditions (Humidity %)', f('envH'))}
   ${row('Permit No.*', f('permit'), 'Reported Date', f('repDate'))}
   ${row('Testing Venue', f('venue'), 'Description', dash(m['Material']))}
   </table>`;
  const lab = l => CUR.ren[l] || l;
  let info2 = info.replace(/<td class="rf-l">([^<]*)<\/td><td class="rf-v">([\s\S]*?)<\/td>/g, (m, l, v) => CUR.hidden.has(l) ? '<td class="rf-l"></td><td class="rf-v"></td>' : `<td class="rf-l">${E(lab(l))}</td><td class="rf-v">${v}</td>`);
  if (CUR.custom.length) { const cc = CUR.custom; let rows = ''; for (let i = 0; i < cc.length; i += 2) { const a = cc[i], b = cc[i+1]; rows += `<tr><td class="rf-l">${E(a.k)}</td><td class="rf-v">${E(a.v)}</td><td class="rf-l">${b ? E(b.k) : ''}</td><td class="rf-v">${b ? E(b.v) : ''}</td></tr>`; } info2 += `<table class="rf-info rf-custom">${rows}</table>`; }
  const meth = head ? `<div class="rf-method"><b>Profile:</b> ${E(head.profile)} &nbsp;|&nbsp; <b>Method:</b> ${E(head.method)} &nbsp;|&nbsp; <b>Reference:</b> ${head.ref}</div>` : '';
  const sig = (role, title, nm) => `<div><div class="rf-sg-role">${E(lab(role))}</div><div class="rf-sg-name">${CUR.hidden.has(role) ? '&nbsp;' : (E(nm) || '&nbsp;')}</div><div class="rf-sg-title">${title}</div></div>`;
  sheet.classList.add('rf-sheet'); window.__lsPre = null;
  sheet.innerHTML = `
   <div class="rf-title"><div class="rf-t1">TEST REPORT</div><div class="rf-t2">${E(name)}</div>${edition ? `<div class="rf-t3">(${E(edition)})</div>` : ''}</div>
   ${info2}${meth}
   <div class="rf-body">${body}</div>
   <div class="rf-remarks"><b>Remarks:</b><ul><li>The results in this report relate only to the tested and received samples.</li><li>This report shall not be reproduced, in whole or in part, without prior written approval from the lab.</li><li>The laboratory is responsible for all report data except information provided by the client, indicated by (*).</li></ul></div>
   <div class="rf-sig">${sig('Reported By:', '', F.tech)}${sig('Reviewed By:', '', F.qual)}${sig('Approved By:', '', F.dir)}</div>`;
  if (window.LABSET) try { LABSET.decorate(sheet); } catch(e){ console.error('labset', e); }
}
function fit(sh){
  // fill one A4 page without zoom: font offset (--rf-f) and row padding (--rf-pad) are searched against the measured height
  const H = 250 * 96 / 25.4, Hs = H - 4 * 96 / 25.4, K = window.__RFK || 1.35;
  sh.style.zoom = ''; sh.style.width = '190mm'; sh.style.maxWidth = '190mm'; sh.style.setProperty('min-height', '0', 'important');
  const probe = sh.querySelector('.ex-hc'); const h = () => probe ? (probe.getBoundingClientRect().top - sh.getBoundingClientRect().top) * K : sh.scrollHeight * K;
  const set = (f, p) => { sh.style.setProperty('--rf-f', f + 'pt'); sh.style.setProperty('--rf-pad', p + 'px'); };
  let done = false;
  for (const f of [2, 1.5, 1, 0.5, 0, -0.5, -1, -1.5]) {
    set(f, 0); if (h() > Hs) continue;
    let lo = 0, hi = 40; while (lo < hi) { const m = (lo + hi + 1) >> 1; set(f, m); if (h() <= Hs) lo = m; else hi = m - 1; }
    set(f, lo); done = true; break;
  }
  if (probe && done) { sh.style.width = ''; sh.style.maxWidth = ''; sh.style.setProperty('min-height', '0', 'important'); return; }
  if (!done && window.__RFNOZ) { set(-1.5, 0); sh.style.width = ''; sh.style.maxWidth = ''; sh.style.setProperty('min-height', '0', 'important'); return; }
  if (!done) { set(-1.5, 0); const z = Math.max(0.45, Hs / h()); sh.style.zoom = z.toFixed(3); sh.style.width = (190 / z).toFixed(1) + 'mm'; sh.style.maxWidth = 'none'; sh.style.setProperty('min-height', (250 / z).toFixed(1) + 'mm', 'important'); return; }
  sh.style.width = ''; sh.style.maxWidth = ''; sh.style.setProperty('min-height', '250mm', 'important');
}
let busy = false;
const MAXCOLS = 9;
function marPlan(){
  try { const D = MAR_DATA(); const idx = []; D.S.sets.forEach((st, i) => { const n = D.cs[i].idx.length; if (n) idx.push([i, n]); });
    if (window.__marPerPb || window.MAR_PERPB) return idx.length ? idx.map(a => [a[0]]) : [null];
    const plan = []; let cur = [], cols = 0; idx.forEach(([i, n]) => { if (cur.length && cols + n > MAXCOLS) { plan.push(cur); cur = []; cols = 0; } cur.push(i); cols += n; }); if (cur.length) plan.push(cur); return plan.length ? plan : [null]; } catch(e){ return [null]; }
}
function procSheet(sh, tab, chunk, plan){
  sh._rfOrig = sh.innerHTML; sh._rfCls = sh.className;
  try { window.__RFCHUNK = plan ? plan[chunk] : null; if (window.RPTFORM_BODY && RPTFORM_BODY[tab]) RPTFORM_BODY[tab](sh); build(sh, tab); sh.dataset.rf = '1'; fit(sh); widthGuard(sh); } catch(e){ sh.innerHTML = sh._rfOrig; sh.className = sh._rfCls; console.error('rptform', e); }
  window.__RFCHUNK = null;
}
function widthGuard(sh){
  // safety: nothing may leave the page width; shrink the whole sheet if any table is wider than the sheet
  sh.style.width = '190mm'; sh.style.maxWidth = '190mm';
  const sr = sh.getBoundingClientRect(); let maxR = sr.right, minL = sr.left;
  sh.querySelectorAll('table,div').forEach(e => { const r = e.getBoundingClientRect(); if (r.width > 0) { if (r.right > maxR) maxR = r.right; if (r.left < minL) minL = r.left; } });
  const over = Math.max(maxR - sr.right, sr.left - minL, sh.scrollWidth - sh.clientWidth);
  sh.style.width = ''; sh.style.maxWidth = '';
  if (over > 2) { const z = Math.max(0.4, sr.width / (sr.width + over)); sh.style.zoom = ((parseFloat(sh.style.zoom) || 1) * z).toFixed(3); sh.dataset.rfZ = '1'; }
}
function apply(){
  if (busy) return; busy = true;
  document.querySelectorAll('.tab-section .report-sheet').forEach(sh => {
    if (sh.dataset.rf || sh.classList.contains('rf-extra')) return;
    if (!sh.offsetParent && sh.closest('.tab-section.hidden')) return;
    const tab = (sh.closest('.tab-section') || {id:''}).id.replace('section','');
    let plan = null;
    if (tab === 'Marshall') { plan = marPlan(); if (plan.length > 1) { for (let k = plan.length - 1; k >= 1; k--) { const c = sh.cloneNode(true); c.classList.add('rf-extra'); sh.after(c); procSheet(c, tab, k, plan); } } }
    procSheet(sh, tab, 0, plan);
  });
  busy = false;
}
function restore(){
  busy = true;
  document.querySelectorAll('.report-sheet.rf-extra').forEach(n => n.remove());
  document.querySelectorAll('.report-sheet[data-rf]').forEach(sh => { sh.innerHTML = sh._rfOrig; sh.className = sh._rfCls; sh.style.zoom = ''; sh.style.minHeight = ''; sh.style.width = ''; sh.style.maxWidth = ''; delete sh.dataset.rf; delete sh.dataset.rfZ; });
  busy = false;
}
new MutationObserver(() => { document.body.classList.contains('print-report') ? apply() : restore(); }).observe(document.body, { attributes:true, attributeFilter:['class'] });
window.addEventListener('beforeprint', () => { if (document.body.classList.contains('print-report')) apply(); });

function open(tabArg){
  const tab = (typeof tabArg === 'string' && tabArg) || curTab();
  const F0 = load(); const P = loadP();
  let d = document.getElementById('rfModal'); if (d) d.remove();
  d = document.createElement('div'); d.id = 'rfModal'; d.className = 'no-print';
  d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px';
  const ROLES = { tech: 'Reported By:', qual: 'Reviewed By:', dir: 'Approved By:' };
  const keyOf = k => ROLES[k] || FIELDS.find(x => x[0] === k)[1];
  let sel = P.tabSel[tab] || '';
  const cfgOf = id => id ? P.list.find(p => p.id === id) : P.base;
  const collect = () => {
    const c = cfgOf(sel); if (!c) return;
    c.vals = c.vals || {}; c.hidden = []; c.ren = {};
    const vals = {};
    d.querySelectorAll('[data-k]').forEach(i => { const v = i.value.trim(); if (v) vals[i.dataset.k] = v; });
    d.querySelectorAll('[data-n]').forEach(i => { const v = i.value.trim(); if (v && v !== i.dataset.n) c.ren[i.dataset.n] = v; });
    d.querySelectorAll('[data-h]').forEach(i => { if (i.checked) c.hidden.push(i.dataset.h); });
    c.custom = [...d.querySelectorAll('.rf-cr')].map(r => ({ k: r.querySelector('.cn').value.trim(), v: r.querySelector('.cv').value.trim() }));
    if (sel) c.vals = vals; else F0.__vals = vals;
    const nm = d.querySelector('#rfPName'); if (sel && nm && nm.value.trim()) c.name = nm.value.trim();
  };
  const inp = 'padding:4px 6px;border-radius:6px;border:1px solid #475569;width:100%';
  const render = () => {
    const c = cfgOf(sel) || {}; const vals = sel ? (c.vals || {}) : (F0.__vals || F0);
    const hid = new Set(c.hidden || []), ren = c.ren || {}, cust = c.custom || [];
    const rowF = (key, arLabel, valKey) => `<div style="display:grid;grid-template-columns:1fr 1.2fr 1.2fr auto;gap:6px;align-items:end;margin-bottom:5px">
      <div style="font-size:.74rem">${arLabel}</div>
      ${valKey ? `<input data-k="${valKey}" value="${E(vals[valKey])}" placeholder="القيمة" style="${inp}">` : `<div style="font-size:.7rem;opacity:.7">يأتي من بيانات الاختبار</div>`}
      <input data-n="${E(key)}" data-nm="1" value="${E(ren[key] || key)}" dir="ltr" title="اسم الحقل في التقرير" style="${inp}">
      <label style="font-size:.72rem;white-space:nowrap"><input type="checkbox" data-h="${E(key)}" ${hid.has(key) ? 'checked' : ''}> إخفاء</label></div>`;
    const AR2 = { 'Project*':'المشروع','Sampling Date*':'تاريخ أخذ العينة','Testing Date':'تاريخ الاختبار','Tested By':'اختبر بواسطة','Sample ID':'رقم العينة','Description':'الوصف' };
    d.innerHTML = `<div style="background:#1e293b;color:#e5e7eb;border-radius:12px;max-width:820px;width:100%;max-height:90vh;overflow:auto;padding:16px">
     <h3 style="font-weight:800;margin-bottom:6px">بيانات رأس التقرير والمشاريع</h3>
     <p style="font-size:.78rem;opacity:.8;margin-bottom:8px">اختر المشروع لهذا الاختبار ليملأ الرأس، وعدّل أي قيمة هنا لهذا الاختبار. تقدر تغيّر اسم أي حقل (يظهر بهذا الاسم في التقرير) أو تخفيه، وتضيف حقولًا خاصة. كل شيء فاضي افتراضيًا. الحفظ محلي ويُرفع مع المزامنة.</p>
     <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:end;margin-bottom:10px">
       <label style="font-size:.78rem;flex:1;min-width:200px">المشروع المستخدم في هذا الاختبار
         <select id="rfSel" style="${inp}"><option value="">(بدون مشروع: الإعدادات العامة)</option>${P.list.map(p => `<option value="${E(p.id)}" ${p.id === sel ? 'selected' : ''}>${E(p.name || 'مشروع')}</option>`).join('')}</select></label>
       ${sel ? `<label style="font-size:.78rem;flex:1;min-width:160px">اسم المشروع<input id="rfPName" value="${E(c.name)}" style="${inp}"></label>` : ''}
       <button class="tb-btn" id="rfNew">مشروع جديد</button>
       ${sel ? '<button class="tb-btn warn" id="rfDelP">حذف المشروع</button>' : ''}
     </div>
     <div style="font-size:.7rem;opacity:.7;display:grid;grid-template-columns:1fr 1.2fr 1.2fr auto;gap:6px;margin-bottom:3px"><span>الحقل</span><span>القيمة</span><span>الاسم في التقرير</span><span></span></div>
     ${FIELDS.map(x => rowF(keyOf(x[0]), AR[x[0]], x[0])).join('')}
     ${DERIVED.map(k => rowF(k, AR2[k], '')).join('')}
     <div style="font-weight:700;margin:10px 0 4px;font-size:.85rem">حقول خاصة تظهر في الرأس</div>
     <div id="rfCust">${cust.map(cu => `<div class="rf-cr" style="display:grid;grid-template-columns:1fr 1fr auto auto auto;gap:6px;margin-bottom:5px"><input class="cn" value="${E(cu.k)}" placeholder="اسم الحقل" style="${inp}"><input class="cv" value="${E(cu.v)}" placeholder="القيمة" style="${inp}"><button class="tb-btn up" type="button">أعلى</button><button class="tb-btn dn" type="button">أسفل</button><button class="tb-btn warn rm" type="button">حذف</button></div>`).join('')}</div>
     <button class="tb-btn" id="rfAddC" type="button">إضافة حقل</button>
     <div style="display:flex;gap:8px;margin-top:12px"><button class="tb-btn" id="rfSave">حفظ</button><button class="tb-btn warn" id="rfClose">إغلاق</button></div></div>`;
    if (!document.getElementById('rfModalCss')) { const st = document.createElement('style'); st.id = 'rfModalCss'; st.textContent = '#rfModal input,#rfModal select,#rfModal textarea{background:#0f172a!important;color:#fff!important;border-color:#64748b!important}#rfModal input[type=checkbox]{width:auto!important}'; document.head.appendChild(st); }
    else document.getElementById('rfModalCss').textContent = '#rfModal input,#rfModal select,#rfModal textarea{background:#0f172a!important;color:#fff!important;border-color:#64748b!important}#rfModal input[type=checkbox]{width:auto!important}';
    d.querySelector('#rfClose').onclick = () => d.remove();
    d.querySelector('#rfSel').onchange = e => { collect(); sel = e.target.value; P.tabSel[tab] = sel; render(); };
    d.querySelector('#rfNew').onclick = () => { collect(); const id = 'p' + Date.now().toString(36); P.list.push({ id, name: 'مشروع ' + (P.list.length + 1), vals: {}, hidden: [], ren: {}, custom: [] }); sel = id; P.tabSel[tab] = id; render(); };
    const dp = d.querySelector('#rfDelP'); if (dp) dp.onclick = () => { if (!confirm('حذف هذا المشروع؟')) return; P.list = P.list.filter(p => p.id !== sel); Object.keys(P.tabSel).forEach(k => { if (P.tabSel[k] === sel) delete P.tabSel[k]; }); sel = ''; render(); };
    d.querySelector('#rfAddC').onclick = () => { collect(); const cc = cfgOf(sel); cc.custom.push({ k: '', v: '' }); render(); };
    d.querySelectorAll('.rf-cr').forEach((r, i) => {
      r.querySelector('.rm').onclick = () => { collect(); cfgOf(sel).custom.splice(i, 1); render(); };
      r.querySelector('.up').onclick = () => { collect(); const a = cfgOf(sel).custom; if (i > 0) { [a[i-1], a[i]] = [a[i], a[i-1]]; } render(); };
      r.querySelector('.dn').onclick = () => { collect(); const a = cfgOf(sel).custom; if (i < a.length - 1) { [a[i+1], a[i]] = [a[i], a[i+1]]; } render(); };
    });
    d.querySelector('#rfSave').onclick = () => {
      collect();
      if (!sel && F0.__vals) { const o = F0.__vals; save(o); }
      saveP(P); d.remove();
    };
    if (window.applyLang) try { applyLang(); } catch(e){}
  };
  render();
  document.body.appendChild(d);
}
function getLib(){ return { F: load(), P: loadP() }; }
function setLib(o){ if (o && o.F) save(o.F); if (o && o.P) saveP(o.P); }
window.RPTFORM = { open, apply, restore, load };
window.PROJ_LIB = { get: getLib, set: setLib };
})();
/* ---- Marshall + Gmb + air voids combined body (layout of the lab form, page 3) ---- */
window.RPTFORM_BODY = window.RPTFORM_BODY || {};
RPTFORM_BODY.Marshall = function(sh){
  const E2 = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); const D = MAR_DATA(); const S = D.S, K = D.K, r = D.r, num = D.num;
  const keep = [...sh.querySelectorAll('.rpt-trio')].map(t => t.outerHTML).join('');
  const sets = S.sets.map((st, i) => ({ st, i, c: D.cs[i], rs: D.cs[i].idx.map(x => ({ sp: S.specs[x.i], c: D.calcSpec(S.specs[x.i]) })) })).filter(x => x.rs.length && (!window.__RFCHUNK || window.__RFCHUNK.includes(x.i)));
  const nb = sets.reduce((a, x) => a + x.rs.length, 0) || 1;
  const grp = sets.map(x => `<th colspan="${x.rs.length}">${E2(x.st.name || 'Set ' + (x.i + 1))} (${x.st.cond === 'soak' ? 'soaked / conditioned' : 'standard bath'}${x.st.pb ? ', Pb ' + E2(x.st.pb) + ' %' : ''})</th>`).join('');
  const cells = fn => sets.map(x => x.rs.map(y => `<td>${fn(y.sp, y.c, x)}</td>`).join('')).join('');
  const span = fn => sets.map(x => `<td colspan="${x.rs.length}">${fn(x.c, x.st, x)}</td>`).join('');
  const L = (t, u, body, cs) => `<tr><td class="l" colspan="${cs || 3}">${t}</td><td>${u}</td>${body}</tr>`;
  const sec = (name, rows) => rows.map((rw, i) => i === 0 ? rw.replace('<tr>', `<tr><td class="v" rowspan="${rows.length}">${name}</td>`) : rw).join('');
  const dash = v => v == null || Number.isNaN(v) ? '' : v;
  const bath = K.bath.c;
  const hasLoad = S.loadMode === 'dial';
  const CG = '<colgroup><col style="width:4%"><col style="width:6%"><col style="width:19%"><col style="width:21%"><col style="width:5%"></colgroup>';
  const t1 = `<table class="a-tbl mf-t mf-fx">${CG}
   <tr><th colspan="5"></th>${grp}</tr>
   ${L('Specimen', 'No.', cells((sp, c, x) => E2(sp.id) || ''), 4)}
   ${sec('BULK DENSITY (Gmb)', [
     L('Wt. In Air Dry', 'gm.', cells(sp => E2(sp.A))),
     L('Wt. In Air SSD', 'gm.', cells(sp => E2(sp.B))),
     L('Wt. In Water', 'gm.', cells(sp => E2(sp.C))),
     L('Volume of Specimen', 'cm3', cells((sp, c) => dash(r(c.vol, 1)))),
     L('Sp. Grav. of Specimen', '', cells((sp, c) => dash(r(c.gmb, 3)))),
     L('Av. Sp. Grav. of Specimen', '-', span(c => dash(r(c.gmb, 3)))),
     L('Water absorbed by volume', '%', cells((sp, c) => dash(r(c.abs, 2)))),
     L('Height of Specimen', 'mm', cells(sp => E2(sp.h)))
   ].map(x => x.replace('<tr><td class="l">', '<tr><td class="l">')))}
  </table>`;
  const gb = x => num(x.st.gb), gsb = x => num(x.st.gsb), pb = x => num(x.st.pb);
  const pba = x => (x.c.gse != null && gsb(x) != null && gb(x) != null) ? 100 * ((x.c.gse - gsb(x)) / (x.c.gse * gsb(x))) * gb(x) : null;
  const vb = x => (x.c.gmb != null && pb(x) != null && gb(x)) ? x.c.gmb * pb(x) / gb(x) : null;
  const sp1 = (fn) => sets.map(x => `<td colspan="${x.rs.length}">${dash(fn(x))}</td>`).join('');
  const t2 = `<table class="a-tbl mf-t mf-fx">${CG}
   ${[
    ['Pb', 'Bitumen % by Wt. Of Mix', '', '%', x => r(pb(x), 2)],
    ['Gmm', 'Max Measured Sp. Gravity', '', '-', x => r(num(x.st.gmm), 3)],
    ['Gse', 'Eff. Aggregate Sp. Gravity', 'Gse=(100-Pb)/((100/Gmm)-(Pb/Gb))', '-', x => r(x.c.gse, 3)],
    ['Pba', 'Bitumen Loss % by Abs.', 'Pba=100*((Gse-Gsb)/(Gse*Gsb))*Gb', '%', x => r(pba(x), 2)],
    ['Pbe', 'Eff. Bitumen Content', 'Pbe=Pb-Pba(Ps/100)', '%', x => r(x.c.pbe, 2)],
    ['Vb', 'Bitumen % by Volume', 'Vb=Gmb*Pb/Gb', '%', x => r(vb(x), 2)],
    ['Va', 'Air Voids in Total Mix', 'Va=(Gmm-Gmb)/Gmm', '%', x => r(x.c.av, 2)],
    ['VMA', 'Voids in Mineral Aggregate', 'VMA=100-(Gmb*Ps/Gsb)', '%', x => r(x.c.vma, 2)],
    ['VFA', 'Voids Filled', 'VFA=100*(VMA-Va)/VMA', '%', x => r(x.c.vfa, 2)]
   ].map((a, i) => `<tr>${i === 0 ? '<td class="v" rowspan="9">AIR VOIDS</td>' : ''}<td class="l">${a[0]}</td><td class="l">${a[1]}</td><td class="f">${a[2]}</td><td>${a[3]}</td>${sp1(a[4])}</tr>`).join('')}
  </table>`;
  const cr = D.corrRows, per = 21, vrows = [];
  for (let o = 0; o < cr.length; o += per) { const ch = cr.slice(o, o + per); while (ch.length < per) ch.push(['', '', '']); vrows.push(`<tr><th>Vol.</th>${ch.map(q => `<td>${q[0] === '' ? '' : q[0] + '-' + q[1]}</td>`).join('')}</tr><tr><th>CF</th>${ch.map(q => `<td>${q[2]}</td>`).join('')}</tr>`); }
  const vcf = `<div class="vcf-h" style="margin-top:6px">Volume Correction Factor, Vol. in cm3 (${D.S.corrTable === 't14' ? 'Table 14' : 'Table 1'})</div><table class="a-tbl mf-t vcf">${vrows.join('')}</table>`;
  const t3 = `<table class="a-tbl mf-t mf-fx">${CG}
   <tr><td class="l" colspan="5">Test Temperature ºC</td><td colspan="${nb}">${bath} (Water bath temperature is ${bath} ºC ± ${K.bath.tolC} ºC)</td></tr>
   ${sec('STABILITY', [
     hasLoad ? L('Dial Reading', 'No.', cells(sp => E2(sp.dial))) : L('Load', E2(S.loadUnit), cells(sp => E2(sp.load))),
     L('Stability (Uncorrected)', 'N', cells((sp, c) => dash(r(c.stabN, 0)))),
     L('Stability (Uncorrected)', 'Kgf', cells((sp, c) => dash(r(c.stab, 0)))),
     L('Volume Correction Factor', '', cells((sp, c) => dash(r(c.cf, 2)))),
     L('Corrected Stability', 'Kgf', cells((sp, c) => dash(r(c.cstab, 0)))),
     L('Average Corrected Stab.', 'Kgf', span(c => dash(r(c.cstab, 1))))
   ])}
   ${sec('FLOW', [
     L('Flow Individual (Peak Load)', 'mm', cells((sp, c) => dash(r(c.flowMm, 2)))),
     L('Average Flow', 'mm', span(c => dash(r(c.flow, 2)))),
     L('Percentage Loss of Stability', '%', span((c) => c.loss != null ? r(c.loss, 1) : ''))
   ])}
  </table>`;
  sh.innerHTML = sh.querySelector('h2').outerHTML + keep + t1 + t2 + vcf + t3;
};
/* ---- Gmm body (layout of the lab form, page 2) ---- */
RPTFORM_BODY.Gmm = function(sh){
  const E2 = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const D = GMM_DATA(), S = D.S, K = D.K, c = D.c, num = D.num;
  const keep = [...sh.querySelectorAll('.rpt-trio')].map(t => t.outerHTML).join('');
  const f = (v, d) => v == null || Number.isNaN(v) ? '' : v.toFixed(d);
  const proc = { bowlWater: 'Bowl, weighing in water', bowlAir: 'Bowl, weighing in air', flask: 'Flask' };
  const methods = [...new Set(S.rows.map(r => proc[r.proc]))].join(' / ');
  const Gmm = c.final, Gsb = num(S.gsb), Gb = num(S.gb), Pb = num(S.pb);
  let gse = null, pba = null, pbe = null;
  if (Gmm != null && Gb != null && Pb != null) { const d = 100 / Gmm - Pb / Gb; if (d > 0) gse = (100 - Pb) / d; }
  if (gse != null && Gsb != null && Gb != null) { pba = 100 * Gb * (gse - Gsb) / (Gsb * gse); pbe = Pb - Gb * (100 - Pb) * (gse - Gsb) / (Gsb * gse); }
  const kv = (label, val) => `<tr><td class="l">${label}</td><td class="r">${val}</td></tr>`;
  const t1 = `<div class="gm-method">Test Method: ${E2(methods)}</div>
   <table class="a-tbl gm-t">${kv('BULK SPECIFIC GRAVITY (AGGREGATE), Gsb', E2(S.gsb))}${kv('SPECIFIC GRAVITY OF ASPHALT, Gb', E2(S.gb))}${kv('BITUMEN CONTENT, PERCENT BY WEIGHT OF MIX, Pb', E2(S.pb))}</table>`;
  const rowsHdr = `<tr><th>Specimen</th>${S.rows.map((r, i) => `<th>${i + 1}${r.id ? ' ' + E2(r.id) : ''}</th>`).join('')}</tr>`;
  const R = (label, fn) => `<tr><td class="l">${label}</td>${S.rows.map((r, i) => `<td>${fn(r, i)}</td>`).join('')}</tr>`;
  const w = r => r.proc === 'bowlWater';
  const t2 = `<table class="a-tbl gm-t2">${rowsHdr}
   ${R('Procedure', r => proc[r.proc])}
   ${R('NET WEIGHT OF LOOSE MIX (A)', r => E2(r.A))}
   ${S.sec11 ? R('Surface-dry final mass (A, 11.4)', r => E2(r.Asd)) : ''}
   ${R('B (bowl in water) / D (cover + container + water)', r => E2(w(r) ? r.B : r.D))}
   ${R('C (bowl + sample in water) / E (+ sample + water)', r => E2(w(r) ? r.C : r.E))}
   ${R('Water temperature (ºC)', r => E2(r.temp))}${R('Residual pressure (kPa)', r => E2(r.kpa))}${R('Vacuum time (min)', r => E2(r.vmin))}
   ${R('Gmm (each determination)', (r, i) => f(c.rs[i].gmm, K.report.dp))}
   <tr><td class="l"><b>MAXIMUM THEORETICAL SP. GR., Gmm</b></td><td colspan="${S.rows.length}"><b>${f(Gmm, K.report.dp)}</b></td></tr>
   <tr><td class="l">NUMBER OF SAMPLES</td><td colspan="${S.rows.length}">${S.rows.length}</td></tr></table>`;
  const FR = (sym, name, eq, val) => `<tr><td class="l"><b>${sym}</b></td><td>${name}</td><td class="f">${eq}</td><td>${val}</td></tr>`;
  const t3 = `<table class="a-tbl gm-t3">
   ${FR('Gmm', 'Max. Theo Specific Gravity =', S.rows.every(w) ? 'A / (A − (C − B))' : 'A / (A + D − E)', f(Gmm, 3))}
   ${FR('Gse', 'Effective Specific Gravity =', '(100 − Pb) / (100/Gmm − Pb/Gb)', f(gse, 3))}
   ${FR('Pba', '% Bitumen Absorption =', '(Gse − Gsb) / (Gse × Gsb) × Gb × 100', f(pba, 2))}
   ${FR('Pbe', '% Bitumen Effective =', 'Pb − (100 − Pb)/100 × Pba', f(pbe, 2))}</table>`;
  sh.innerHTML = sh.querySelector('h2').outerHTML + keep + t1 + t2 + t3;
};
/* ---- D2172 + D5444 body (layout of the lab form, page 1) with gradation chart ---- */
RPTFORM_BODY.D2172 = function(sh){
  const E2 = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const D = D2172_DATA(), S = D.S, c = D.c, num = D.num, dp = D.dp || 2;
  const keep = [...sh.querySelectorAll('.rpt-trio')].map(t => t.outerHTML).join('');
  const f = (v, d) => v == null || Number.isNaN(v) ? '' : v.toFixed(d);
  const net = c.net, agg = c.agg, dry = c.dryAgg;
  const IR = (lt, lab, val) => `<tr><td class="l">${lt}) ${lab}</td><td class="r">${val}</td></tr>`;
  const items = `<table class="a-tbl ex-t"><tr><td class="l" colspan="2">I. Description of Samples as Received: ${E2(S.material)}</td></tr>
   <tr><td class="l" colspan="2">II. Bituminous Content:</td></tr>
   ${IR('A', 'Weight of Sample Before Test, W1 (g)', E2(S.W1))}
   ${IR('B', 'Moisture / water mass, W2 (g)', E2(S.W2))}
   ${IR('C', 'Filter gain (g)', E2(S.filterGain))}
   ${IR('F', 'Weight of extracted aggregate after washing, W3 (g)', E2(S.W3))}
   ${IR('H', 'Mineral matter in extract, W4 (g, incl. filter gain)', f(c.W4, 3))}
   ${IR('L', 'Weight of total mineral aggregate, W3 + W4 (g)', f(dry, 1))}
   ${IR('M', 'Weight of bituminous material, W1 − W2 − (W3 + W4) (g)', f(net != null && dry != null ? net - dry : null, 1))}
   ${IR('N', 'Aggregate %, (W3 + W4) / (W1 − W2) × 100', f(net ? dry / net * 100 : null, dp))}
   ${IR('O', '<b>Bitumen Content, Pb %</b>', `<b>${f(c.pb, dp)}</b>`)}
   ${IR('P', 'Optimum Bitumen Content, OAC % (design)', S.oac === '' || S.oac == null ? '' : `${E2(S.oac)} % ${S.oacTol === '' || S.oacTol == null ? '' : '± ' + E2(S.oacTol) + ' % &nbsp; Min ' + f(c.oacLo, 2) + ' % &nbsp; Max ' + f(c.oacHi, 2) + ' %'}`)}</table>`;
  const rows = S.gradRows.map((r, i) => ({ r, x: c.rows && c.rows[i] })).filter(a => String(a.r.name).trim() !== '');
  const hasX = rows.some(a => a.x);
  const tot = rows.reduce((a, b) => a + (b.x ? b.x.ret : 0), 0);
  const sieve = rows.length && hasX ? `<div class="ex-h">Sieve Analysis</div><table class="a-tbl ex-s"><tr><th>Sieve Size</th><th>Weight Retained (g)</th><th>Cumulative Weight Retained (g)</th><th>Cumulative Weight Passing (g)</th><th>Percent Passing</th><th>JMF Low</th><th>JMF High</th><th>Specs Low</th><th>Specs High</th></tr>
   ${rows.map(a => `<tr><td><b>${E2(a.r.name)}</b></td><td>${a.x ? f(a.x.ret, 1) : ''}</td><td>${a.x ? f(a.x.cum, 1) : ''}</td><td>${a.x ? f(dry - a.x.cum, 1) : ''}</td><td>${a.x ? f(a.x.pass, 1) : ''}</td>${(() => { const j = window.DESIGN_JMF ? DESIGN_JMF(a.r.open!==''&&a.r.open!=null?a.r.open:a.r.name) : null; return `<td>${j ? f(j.lo, 1) : ''}</td><td>${j ? f(j.hi, 1) : ''}</td>`; })()}<td>${E2(a.r.lo)}</td><td>${E2(a.r.hi)}</td></tr>`).join('')}
   <tr><td>Pan</td><td>${E2(S.pan)}</td><td colspan="7"></td></tr><tr><td>TOTAL</td><td>${f(tot + (num(S.pan) || 0), 1)}</td><td colspan="7"></td></tr></table>` : '';
  // gradation chart (SVG, framed): log axis of sieve opening (mm) or FHWA 0.45 power axis (opening mm ^ 0.45, from origin); position axis when openings are unknown
  let chart = '';
  const p45 = S.axis === 'p45';
  const opensAll = rows.map(a => window.D2172_OPEN ? D2172_OPEN(a.r) : null);
  const known = rows.filter((a, i) => opensAll[i] != null);
  const useOpen = known.length >= 2;
  const rowsC = useOpen ? known : rows;
  const opens = useOpen ? rowsC.map(a => opensAll[rows.indexOf(a)]) : [];
  if (hasX && rowsC.length >= 2) {
    const LS = useOpen && !p45; // v15: log style like the reference image (large opening on the left)
    const W = 620, H = 400, L = 40, B = p45 && useOpen ? 60 : LS ? 58 : 52, T = 10, R = 12;
    const f45 = o => Math.pow(o, 0.45);
    const xs = useOpen ? opens.map(o => p45 ? f45(o) : Math.log10(o)) : rowsC.map((a, i) => i);
    const mx0 = Math.max(...xs), mn0 = p45 && useOpen ? 0 : Math.min(...xs);
    const mx = p45 && useOpen ? Math.ceil(mx0 * 2) / 2 : LS ? Math.ceil(Math.max(...xs.filter((v, i) => rowsC[i].x)) - 1e-9) : mx0, mn = LS ? Math.floor(Math.min(...xs.filter((v, i) => rowsC[i].x)) + 1e-9) : mn0;
    const X = v => L + (v - mn) / ((mx - mn) || 1) * (W - L - R); // v16: ascending (small opening on the left) like the user's second reference image
    const Y = p => T + (100 - p) / 100 * (H - T - B);
    const jm = a => window.DESIGN_JMF ? DESIGN_JMF(a.r.open!==''&&a.r.open!=null?a.r.open:a.r.name) : null;
    const pts = fn => rowsC.map((a, i) => { const v = fn(a); return v == null ? null : [X(xs[i]), Y(v)]; });
    const line = (p, col, w, dash) => { const q = p.filter(Boolean); return q.length > 1 ? `<polyline fill="none" stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} points="${q.map(z => z.map(n => n.toFixed(1)).join(',')).join(' ')}"/>` : ''; };
    let grid = '';
    for (let p = 0; p <= 100; p += 10) grid += `<line x1="${L}" x2="${W - R}" y1="${Y(p)}" y2="${Y(p)}" stroke="${p % 20 ? '#ddd' : '#999'}" stroke-width=".5"/><text x="${L - 4}" y="${Y(p) + 3}" font-size="8" text-anchor="end">${p}</text>`;
    if (p45 && useOpen) for (let v = 0; v <= mx + 1e-9; v += 0.5) grid += `<line x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - B}" stroke="#e4e4e4" stroke-width=".5"/><text x="${X(v)}" y="${H - B + 47}" font-size="6.5" text-anchor="middle" fill="#444">${v}</text>`;
    if (LS) { grid = '';
      for (let p = 0; p <= 100; p += 20) grid += `<line x1="${L}" x2="${W - R}" y1="${Y(p)}" y2="${Y(p)}" stroke="#777" stroke-width="1"/><text x="${L - 5}" y="${Y(p) + 3}" font-size="9" text-anchor="end">${p}</text>`;
      for (let d = mn; d <= mx; d++) { for (let k = 1; k <= 9; k++) { const v = d + Math.log10(k); if (v > mx + 1e-9) break; grid += `<line x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H - B}" stroke="${k === 1 ? '#555' : '#777'}" stroke-width="${k === 1 ? 1 : .6}"/>`; }
        grid += `<text x="${X(d)}" y="${H - B + 13}" font-size="9" text-anchor="middle">${+Math.pow(10, d).toPrecision(3)}</text>`; } }
    const lvs = []; { let lastX = [-99, -99]; xs.map((v, i) => [X(v), i]).sort((p, q) => p[0] - q[0]).forEach(([x, i]) => { const lv = (x - lastX[0] >= 24) ? 0 : (x - lastX[1] >= 24 ? 1 : 0); lastX[lv] = x; lvs[i] = lv; }); }
    const lbl = rowsC.map((a, i) => { const x = X(xs[i]); const dy = lvs[i] * 17;
      return `<line x1="${x}" x2="${x}" y1="${T}" y2="${H - B}" stroke="#999" stroke-width=".5"/><text x="${x}" y="${H - B + 11 + dy}" font-size="7.5" text-anchor="middle" font-weight="700">${E2(a.r.name)}</text>${useOpen ? `<text x="${x}" y="${H - B + 20 + dy}" font-size="6.5" text-anchor="middle" fill="#444">${opens[i]}</text>` : ''}`; }).join('');
    const sp = [pts(a => num(a.r.lo)), pts(a => num(a.r.hi))];
    const jj = [pts(a => { const j = jm(a); return j ? j.lo : null; }), pts(a => { const j = jm(a); return j ? j.hi : null; })];
    const hasJ = jj.some(p => p.filter(Boolean).length > 1);
    const mk = pts(a => a.x ? a.x.pass : null).filter(Boolean).map(z => `<circle cx="${z[0].toFixed(1)}" cy="${z[1].toFixed(1)}" r="2.4" fill="#fff" stroke="#c40000" stroke-width="1.2"/>`).join('');
    const mkL = pts(a => a.x ? a.x.pass : null).filter(Boolean).map(z => `<circle cx="${z[0].toFixed(1)}" cy="${z[1].toFixed(1)}" r="4.5" fill="#000"/>`).join('');
    const lg = [[LS ? '#000' : '#c40000', 2, '', '% Passing (test)'], [LS ? '#c40000' : '#000', 1.5, '7 3', 'Specs limits (low / high)']];
    if (hasJ) lg.push(['#1f4fa3', 1.2, '2 2.5', 'JMF limits (low / high)']);
    const legend = lg.map((g, i) => { const x0 = L + i * 170; return `<line x1="${x0}" x2="${x0 + 24}" y1="${H + 10}" y2="${H + 10}" stroke="${g[0]}" stroke-width="${g[1]}" ${g[2] ? `stroke-dasharray="${g[2]}"` : ''}/><text x="${x0 + 29}" y="${H + 13}" font-size="8">${g[3]}</text>`; }).join('');
    const xt = !useOpen ? 'Sieve size (equal spacing, openings not entered)' : p45 ? 'Sieve size, mm raised to the 0.45 power (FHWA 0.45 power chart)' : 'Sieve size (mm opening, log scale)';
    const lbl2 = LS ? rowsC.map((a, i) => { if (!a.x) return ''; const x = X(xs[i]), dy = lvs[i] * 10;
      return `<line x1="${x}" x2="${x}" y1="${H - B}" y2="${H - B + 4}" stroke="#000" stroke-width="1"/><text x="${x}" y="${H - B + 26 + dy}" font-size="7.5" text-anchor="middle" font-weight="700">${E2(a.r.name)}</text>`; }).join('') : lbl;
    chart = `<div class="ex-h ex-hc">Gradation Chart</div><div class="ex-chartbox"><svg class="ex-chart" viewBox="0 0 ${W} ${H + 20}" width="100%"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="#fff" stroke="#000" stroke-width="${LS ? 2.5 : 1}"/>${grid}${lbl2}
     ${sp.map(p => line(p, LS ? '#c40000' : '#000', LS ? 1.8 : 1.2, '7 3')).join('')}${jj.map(p => line(p, '#1f4fa3', LS ? 1.8 : 1.2, LS ? '2 3' : '2 2.5')).join('')}${line(pts(a => a.x ? a.x.pass : null), LS ? '#000' : '#c40000', LS ? 2.2 : 2)}${LS ? mkL : mk}
     <text x="${(W + L) / 2}" y="${H - 1}" font-size="8" text-anchor="middle">${xt}</text>
     <text transform="translate(9 ${(T + H - B) / 2}) rotate(-90)" font-size="8" text-anchor="middle">Percent Passing (%)</text>${legend}</svg>${p45 && useOpen ? '<div class="ex-src">Axis: FHWA Superpave Asphalt Mixture Design Workshop Workbook, v8.0 (Jan 2002), Step 2, p.31 and Figure p.35.</div>' : ''}</div>`;
  }
  sh.innerHTML = sh.querySelector('h2').outerHTML + keep + items + sieve + chart;
};
