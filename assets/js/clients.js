/* سجل العملاء: بيانات كل عميل/مشروع + اختيار الاختبارات المطلوبة. التقرير الموحد يطبع المختار فقط.
   لا توجد قيم مخترعة: كل الحقول من إدخال المستخدم. */
(function(){
const LS = 'asph_clients';
const FIELDS = [['name','اسم العميل'],['project','اسم المشروع'],['consultant','الاستشاري'],['contractor','المقاول'],['location','الموقع'],['permit','رقم التصريح'],['source','المصدر'],['plant','المصنع / الخلطة'],['notes','ملاحظات']];
const HDR = ['consultant','contractor','location','permit','source','plant']; /* تذهب لرأس التقرير */
const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const en = () => window.I18N && I18N.lang === 'en';
const T = (a, e) => en() ? e : a;
function norm(o){ o = o && typeof o === 'object' ? o : {}; o.list = Array.isArray(o.list) ? o.list : []; o.active = o.active || ''; o.at = o.at || ''; o.activeAt = o.activeAt || o.at || ''; o.gone = (o.gone && typeof o.gone === 'object') ? o.gone : {}; o.list.forEach(c => { c.at = c.at || o.at || ''; }); return o; }
function load(){ let o; try { o = JSON.parse(localStorage.getItem(LS)); } catch(e){} return norm(o); }
let DB = load(), sel = '';
const SY = () => (typeof ELKSYNC !== 'undefined' ? ELKSYNC : null);
let _pt = null;
function sMsg(t){ const m = document.getElementById('clSync'); if (m) m.textContent = t; }
const nowIso = () => new Date().toISOString();
const keyOf = c => JSON.stringify(Object.assign({}, c, { at: 0 }));
/* ما يُرفع: العملاء المسمّون أو اللي لهم اختبارات فقط (لا نرفع عميلًا فاضيًا) */
function payload(){ return { list: DB.list.filter(c => c.name || (c.tests || []).length), active: DB.list.some(c => c.id === DB.active && (c.name || (c.tests||[]).length)) ? DB.active : '', activeAt: DB.activeAt || '', gone: DB.gone, at: DB.at || '' }; }
const pkey = p => JSON.stringify({ l: p.list.map(c => [c.id, c.at, keyOf(c)]).sort(), a: p.active, aa: p.activeAt, g: p.gone });
/* دمج بالعميل: الأحدث لكل عميل يكسب، وما يضيع عميل من جهاز لما يرفع جهاز آخر، والحذف بعلامة */
function merge(remote){
  const r = norm(JSON.parse(JSON.stringify(remote || {}))); let changed = false;
  Object.keys(r.gone).forEach(id => { if ((r.gone[id] || '') > (DB.gone[id] || '')) { DB.gone[id] = r.gone[id]; changed = true; } });
  r.list.forEach(rc => { const lc = DB.list.find(x => x.id === rc.id), g = DB.gone[rc.id];
    if (g && g >= (rc.at || '')) return;
    if (!lc) { DB.list.push(rc); changed = true; }
    else if ((rc.at || '') > (lc.at || '')) { DB.list[DB.list.indexOf(lc)] = rc; changed = true; } });
  DB.list = DB.list.filter(c => { const g = DB.gone[c.id]; if (g && g >= (c.at || '')) { changed = true; return false; } return true; });
  if ((r.activeAt || '') > (DB.activeAt || '')) { if (r.active === '' || DB.list.some(c => c.id === r.active)) { if (DB.active !== r.active) changed = true; DB.active = r.active; } DB.activeAt = r.activeAt; }
  if (changed) { const ac = active(); if (ac) try { applyClient(ac); } catch(e){} }
  return changed;
}
function persist(){ try { localStorage.setItem(LS, JSON.stringify(DB)); } catch(e){} }
let _busy = false;
function syncNow(manual){
  const y = SY(); if (!y || !y.loggedIn()) { if (manual) sMsg(T('غير مسجّل الدخول: السجل على هذا الجهاز.','Not signed in: the registry is on this device only.')); return Promise.resolve(); }
  if (_busy) return Promise.resolve(); _busy = true;
  return y.pullClients().then(remote => {
    const rp = remote ? payload.call(null) && (function(){ const r = norm(JSON.parse(JSON.stringify(remote))); return { list: r.list.filter(c => c.name || (c.tests||[]).length), active: r.active, activeAt: r.activeAt, gone: r.gone }; })() : null;
    const ch = remote ? merge(remote) : false; persist(); if (ch) { panel(); sMsg(T('تم تحميل سجل العملاء من حساب Google.','Client registry loaded from your Google account.')); }
    const mine = payload();
    if (!rp || pkey(mine) !== pkey(rp)) return y.pushClients(mine).then(ok => { if (ok && (!ch || manual)) sMsg(T('تم الحفظ ورفعه لحساب Google.','Saved and uploaded to your Google account.')); });
    else if (manual && !ch) sMsg(T('السجل محدّث ومتطابق مع حساب Google.','The registry is up to date with your Google account.'));
  }).catch(() => sMsg(T('تعذرت المزامنة: سيُعاد المحاولة عند الحفظ التالي أو "مزامنة الآن".','Sync failed: it will retry on the next save or "Sync now".'))).then(() => { _busy = false; });
}
function save(){ DB.at = nowIso(); persist(); clearTimeout(_pt); _pt = setTimeout(() => { const y = SY(); if (y && y.loggedIn()) syncNow(false); else sMsg(T('تم الحفظ على هذا الجهاز (سجّل الدخول ليتزامن).','Saved on this device (sign in to sync).')); }, 800); }
function pullRemote(){ return syncNow(false); }
const tabs = () => ASPH_TABS.filter(t => t !== 'Home');
const tabName = t => { const e = document.querySelector('#tab' + t + ' .sb-label'); return e ? e.textContent.trim() : t; };
const isDone = t => { try { const h = TAB_HOOKS[t]; return !!(h && h.isDone && h.isDone()); } catch(e){ return false; } };
const eff = (c, k) => ((k === 'contractor' && c.contractorSame) || (k === 'consultant' && c.consultantSame)) ? (c.name || '') : (c[k] || '');
const active = () => DB.list.find(c => c.id === DB.active) || null;
const cur = () => DB.list.find(c => c.id === sel) || null;

/* تطبيق بيانات العميل: رأس التقرير (كمشروع) + اسم المشروع في الاختبارات المختارة */
function applyClient(c){
  if (!c) return;
  try {
    const lib = PROJ_LIB.get(), P = lib.P, pid = 'cl_' + c.id;
    let pr = P.list.find(p => p.id === pid);
    if (!pr) { pr = { id: pid, name: c.name || 'Client', vals: {}, hidden: [], ren: {}, custom: [] }; P.list.push(pr); }
    pr.name = c.name || pr.name; pr.vals = {};
    HDR.forEach(k => { const v = eff(c, k); if (v) pr.vals[k] = v; });
    tabs().forEach(t => { if ((c.tests || []).includes(t)) P.tabSel[t] = pid; else if (P.tabSel[t] === pid) delete P.tabSel[t]; });
    PROJ_LIB.set({ P });
  } catch(e){ console.error(e); }
  (c.tests || []).forEach(t => { try { const h = TAB_HOOKS[t]; if (!h || !c.project) return; const st = h.getState(); if (st && 'project' in st && st.project !== c.project) { st.project = c.project; if (Array.isArray(st._recs)) st._recs.forEach(r => { r.project = c.project; }); h.setState(st); saveTab(t); } } catch(e){} });
}
function dim(){
  const a = active();
  tabs().forEach(t => { const b = document.getElementById('tab' + t); if (b) { b.style.opacity = (a && a.tests && a.tests.length && !a.tests.includes(t)) ? '.45' : ''; b.title = b.title || ''; } });
  const box = document.getElementById('clActive');
  if (box) box.innerHTML = a ? `<b>${E(a.name || '-')}</b> · ${E(a.project || '-')} · ${(a.tests||[]).length} ${T('اختبار مطلوب','tests required')}` : T('لا يوجد عميل نشط: التقرير الموحد يطبع كل الاختبارات المكتملة.','No active client: the unified report prints every completed test.');
}
function panel(){
  const home = document.getElementById('sectionHome'); if (!home) return;
  let box = document.getElementById('clPanel');
  if (!box) { box = document.createElement('div'); box.id = 'clPanel'; box.className = 'section-card p-6 mb-6 no-print'; const ref = document.getElementById('labPanel'); home.insertBefore(box, ref || null); }
  box.innerHTML = `<h3 class="text-lg font-bold text-gray-800 mb-2">${T('سجل العملاء والاختبارات المطلوبة','Client registry and required tests')}</h3>
   <p class="a-note mb-2">${T('سجّل كل عميل مرة واحدة ببيانات مشروعه، واختر الاختبارات التي يريدها. عند تفعيل العميل، تدخل بياناته في رأس التقارير ويطبع التقرير الموحد الاختبارات المختارة فقط.','Register each client once with the project data and pick the tests the client needs. When a client is active, its data fills the report header and the unified report prints the selected tests only.')}</p>
   <div class="a-note mb-2">${T('العميل النشط: ','Active client: ')}<span id="clActive"></span></div><button class="tb-btn mb-2" id="clSyncBtn">${T("مزامنة الآن","Sync now")}</button><div class="a-note mb-2" id="clSync">${SY() && SY().loggedIn() ? T('مسجّل الدخول: السجل يتزامن مع حساب Google على أي جهاز.','Signed in: the registry syncs with your Google account on any device.') : T('غير مسجّل الدخول: السجل على هذا الجهاز حتى تسجّل الدخول.','Not signed in: the registry stays on this device until you sign in.')}</div>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="tb-btn" onclick="CLIENTS.open()">${T('فتح سجل العملاء','Open client registry')}</button>${active() ? `<button class="tb-btn" onclick="CLIENTS.printActive()">${T('طباعة تقرير العميل النشط','Print active client report')}</button><button class="tb-btn warn" onclick="CLIENTS.deactivate()">${T('إلغاء تفعيل العميل','Deactivate client')}</button>` : ''}</div>`;
  const sb = box.querySelector('#clSyncBtn'); if (sb) sb.onclick = () => { sMsg(T('جارٍ المزامنة...','Syncing...')); syncNow(true); };
  dim();
}
function modal(){
  let d = document.getElementById('clModal'); if (!d) { d = document.createElement('div'); d.id = 'clModal'; d.className = 'no-print'; d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px'; document.body.appendChild(d); }
  const c = cur(), inp = 'padding:4px 6px;border-radius:6px;border:1px solid #64748b;width:100%;background:#0f172a;color:#fff';
  const listHtml = DB.list.map(x => `<button class="tb-btn${x.id === sel ? ' mr-on' : ''}" style="display:block;width:100%;text-align:start;margin-bottom:4px" data-sel="${E(x.id)}">${E(x.name || T('عميل بدون اسم','Unnamed client'))}${x.id === DB.active ? ' ●' : ''}</button>`).join('') || `<div class="a-note">${T('لا يوجد عملاء بعد.','No clients yet.')}</div>`;
  let form = `<div class="a-note">${T('اختر عميلًا أو أضف عميلًا جديدًا.','Pick a client or add a new one.')}</div>`;
  if (c) {
    const tl = tabs().map(t => `<label style="display:flex;gap:6px;align-items:center;font-size:.78rem;padding:2px 0"><input type="checkbox" data-t="${t}" style="width:auto" ${(c.tests||[]).includes(t) ? 'checked' : ''}> <span>${E(tabName(t))}</span>${isDone(t) ? '<span style="color:#22c55e;font-size:.7rem">✓</span>' : ''}</label>`).join('');
    form = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${FIELDS.map(([k, l]) => { const lab = T(l, {name:'Client name',project:'Project name',consultant:'Consultant',contractor:'Contractor',location:'Location',permit:'Permit No.',source:'Source',plant:'Plant / Mix',notes:'Notes'}[k]);
       const sm = (k === 'contractor' || k === 'consultant') ? k + 'Same' : '';
       const dis = sm && c[sm];
       return `<label style="font-size:.76rem;${k==='notes'?'grid-column:1/3':''}">${lab}${sm ? `<span style="font-weight:400;margin-inline-start:8px"><input type="checkbox" data-s="${sm}" style="width:auto" ${c[sm] ? 'checked' : ''}> ${T('نفس اسم العميل','Same as client')}</span>` : ''}<input data-f="${k}" value="${E(dis ? c.name : c[k])}" ${dis ? 'disabled' : ''} style="${inp}${dis ? ';opacity:.6' : ''}"></label>`; }).join('')}</div>
     <div style="font-weight:700;margin:12px 0 4px;font-size:.85rem">${T('الاختبارات المطلوبة لهذا العميل (تظهر في التقرير)','Tests required for this client (shown in the report)')}</div>
     <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px"><button class="tb-btn" data-all="1">${T('تحديد الكل','Select all')}</button><button class="tb-btn" data-all="done">${T('تحديد المكتمل فقط','Select completed only')}</button><button class="tb-btn" data-all="0">${T('إلغاء الكل','Clear all')}</button></div>
     <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:0 12px;max-height:34vh;overflow:auto;border:1px solid #334155;border-radius:8px;padding:6px">${tl}</div>
     <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="tb-btn" data-act="activate">${T('حفظ وتفعيل العميل','Save and activate client')}</button><button class="tb-btn" data-act="save">${T('حفظ','Save')}</button><button class="tb-btn" data-act="print">${T('حفظ وطباعة تقرير العميل','Save and print client report')}</button><button class="tb-btn warn" data-act="del">${T('حذف العميل','Delete client')}</button></div>`;
  }
  d.innerHTML = `<div style="background:#1e293b;color:#e5e7eb;border-radius:12px;max-width:900px;width:100%;max-height:92vh;overflow:auto;padding:16px">
    <h3 style="font-weight:800;margin-bottom:8px">${T('سجل العملاء','Client registry')}</h3>
    <div style="display:grid;grid-template-columns:220px 1fr;gap:14px"><div><button class="tb-btn" id="clNew" style="width:100%;margin-bottom:8px">${T('+ عميل جديد','+ New client')}</button>${listHtml}</div><div>${form}</div></div>
    <div style="margin-top:12px"><button class="tb-btn warn" id="clClose">${T('إغلاق','Close')}</button></div></div>`;
  const collect = () => { const k = cur(); if (!k) return; const before = keyOf(k); d.querySelectorAll('[data-f]').forEach(i => { if (!i.disabled) k[i.dataset.f] = i.value.trim(); }); d.querySelectorAll('[data-s]').forEach(i => { k[i.dataset.s] = i.checked; }); k.tests = [...d.querySelectorAll('[data-t]')].filter(i => i.checked).map(i => i.dataset.t); if (keyOf(k) !== before) k.at = nowIso(); };
  d.querySelector('#clClose').onclick = () => { collect(); save(); d.remove(); panel(); };
  d.querySelector('#clNew').onclick = () => { collect(); const id = 'c' + Date.now().toString(36); DB.list.push({ id, name: '', project: '', tests: [], at: nowIso() }); sel = id; persist(); modal(); };
  d.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { collect(); save(); sel = b.dataset.sel; modal(); });
  d.querySelectorAll('[data-s]').forEach(i => i.onchange = () => { collect(); save(); modal(); });
  d.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { d.querySelectorAll('[data-t]').forEach(i => { i.checked = b.dataset.all === '1' || (b.dataset.all === 'done' && isDone(i.dataset.t)); }); });
  d.querySelectorAll('[data-act]').forEach(b => b.onclick = () => { collect(); const k = cur(); if (!k) return; const a = b.dataset.act;
    if (a === 'del') { if (!confirm(T('حذف هذا العميل؟ لا يتأثر أي اختبار.','Delete this client? No test data is affected.'))) return; DB.gone[k.id] = nowIso(); DB.list = DB.list.filter(x => x.id !== k.id); if (DB.active === k.id) { DB.active = ''; DB.activeAt = nowIso(); } sel = ''; save(); modal(); panel(); return; }
    if (!k.name) { alert(T('اكتب اسم العميل أولًا.','Enter the client name first.')); return; }
    if (a === 'activate' || a === 'print') { if (DB.active !== k.id) { DB.active = k.id; DB.activeAt = nowIso(); } applyClient(k); }
    save(); if (a === 'print') { d.remove(); panel(); CLIENTS.printActive(); return; } modal(); panel(); });
  if (window.applyLang && en()) try { applyLang(); } catch(e){}
}
window.CLIENTS = {
  open(){ syncNow(false); if (!sel || !cur()) sel = DB.active || (DB.list[0] && DB.list[0].id) || ''; modal(); },
  deactivate(){ const a = active(); if (a) { try { const lib = PROJ_LIB.get(), P = lib.P; Object.keys(P.tabSel).forEach(t => { if (P.tabSel[t] === 'cl_' + a.id) delete P.tabSel[t]; }); PROJ_LIB.set({ P }); } catch(e){} } DB.active = ''; DB.activeAt = nowIso(); save(); panel(); },
  printActive(){ const a = active(); if (!a) return; if (!(a.tests || []).length) { alert(T('لم تُحدَّد اختبارات لهذا العميل.','No tests are selected for this client.')); return; } printUnified(a.tests); },
  active, get: () => DB, pull: pullRemote, set: o => { if (o && Array.isArray(o.list)) { merge(o); persist(); panel(); } }, sync: () => syncNow(true),
  missing(list){ return (list || []).filter(t => !isDone(t)); },
  refresh: panel
};
window.CLIENT_REG = { get: () => payload(), set: o => window.CLIENTS.set(o) };
document.addEventListener('DOMContentLoaded', panel);
if (document.readyState !== 'loading') setTimeout(panel, 0);
/* قائمة الجانب تتغير عند تغيير اللغة/البروفايل: نعيد التعتيم */
window.addEventListener('load', () => setTimeout(panel, 500));
})();
(function(){ const wr = () => { if (!window.I18N || I18N.__cl) return; I18N.__cl = 1; const t = I18N.toggle; if (typeof t === 'function') I18N.toggle = function(){ const r = t.apply(this, arguments); setTimeout(() => { try { CLIENTS.refresh(); } catch(e){} }, 50); return r; }; };
  wr(); window.addEventListener('load', wr); })();

(function(){ let was = null; const chk = () => { const y = (typeof ELKSYNC !== 'undefined' ? ELKSYNC : null); if (!y) return; const now = !!y.loggedIn(); if (now !== was) { was = now; if (now) CLIENTS.pull(); CLIENTS.refresh(); } };
  window.addEventListener('load', () => { setTimeout(chk, 700); setInterval(chk, 3000); });
  const again = () => { const y = (typeof ELKSYNC !== 'undefined' ? ELKSYNC : null); if (y && y.loggedIn() && !document.hidden) CLIENTS.pull(); };
  document.addEventListener('visibilitychange', again); window.addEventListener('focus', again); setInterval(again, 60000); })();
new MutationObserver(() => setTimeout(() => { try { CLIENTS.refresh(); } catch(e){} }, 120)).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
