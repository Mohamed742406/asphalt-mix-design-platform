/* الهيكل المشترك: التبديل بين التبويبات، البروفايلات، الحفظ المحلي، تصدير/استيراد/إعادة تعيين/مثال، الطباعة */
const ASPH_TABS = ['Home','C136','C127','C128','C131','D4791','C88','SE','Comb','D2172','Gmm','Marshall','Design','TSR','IDT','IGN','CAN','D5','D36','D113','D92','D70','D2170','D2042','D95','D4402','RTFOT','Core','Qty','Spray'];
let currentTab = 'Home';
let currentProfileId = 'taif';
const TAB_HOOKS = {}; // tab -> {onShow, getState, setState, reset, demo, name}

function toggleSidebar(){
  const sb = document.getElementById('sidebarNav');
  sb.classList.toggle('collapsed');
  document.getElementById('collapseIcon').textContent = sb.classList.contains('collapsed') ? '▶' : '◀';
}
function switchTab(tab){
  currentTab = tab;
  ASPH_TABS.forEach(t => {
    const b = document.getElementById('tab' + t); if (b) b.classList.toggle('sb-active', t === tab);
    const s = document.getElementById('section' + t); if (s) s.classList.toggle('hidden', t !== tab);
    if (s && t !== 'Home' && t !== 'D2172') s.classList.add('lg', 'no-palette');
  });
  const h = TAB_HOOKS[tab]; if (h && h.onShow) h.onShow();
  applyRptStyle(tab);
  applyTabLock(tab);
  window.scrollTo({ top: 0 });
}
function getProfile(){ return window.ASPH_PROFILES[currentProfileId]; }
function setProfile(id){
  if (!window.ASPH_PROFILES[id]) return;
  currentProfileId = id;
  try { localStorage.setItem('asph_profile', id); } catch(e){}
  const p = getProfile();
  document.getElementById('profileStatus').textContent = p.status || '';
  document.getElementById('profileSelect').value = id;
  document.querySelectorAll('#profileCards .pcard').forEach(c => c.classList.toggle('pcard-on', c.dataset.id === id));
  Object.values(TAB_HOOKS).forEach(h => h.onProfile && h.onProfile());
}
function renderHome(){
  const sel = document.getElementById('profileSelect');
  sel.innerHTML = Object.values(ASPH_PROFILES).map(p => `<option value="${p.id}">${p.nameAr} — ${p.nameEn}</option>`).join('');
  document.getElementById('profileCards').innerHTML = Object.values(ASPH_PROFILES).map(p =>
    `<div class="pcard section-card p-4" data-id="${p.id}" style="cursor:pointer;border:2px solid #cbd5e1" onclick="setProfile('${p.id}')">
      <div class="font-bold text-gray-800">${p.nameAr}</div><div class="text-xs text-gray-500" dir="ltr">${p.nameEn}</div>
      <div class="text-sm text-gray-700 mt-2">${p.refAr}</div><div class="a-note mt-2">${p.status || ''}</div></div>`).join('');
}
/* أنماط التقرير الأربعة (كلاسيكي افتراضي + 3) — تُحفظ لكل تبويب */
const RPT_STYLES = [['classic', 'كلاسيكي'], ['formal', 'رسمي'], ['compact', 'مختصر'], ['frame', 'مؤطر']];
function rptStyleId(tab){ try { const s = localStorage.getItem('asph_rptstyle_' + tab); if (RPT_STYLES.some(x => x[0] === s)) return s; } catch(e){} return 'classic'; }
function rptStyleName(tab){ const id = rptStyleId(tab); return (RPT_STYLES.find(x => x[0] === id) || RPT_STYLES[0])[1]; }
function applyRptStyle(tab){
  const sec = document.getElementById('section' + tab); if (!sec) return;
  sec.classList.remove('rpt-classic', 'rpt-formal', 'rpt-compact', 'rpt-frame');
  sec.classList.add('rpt-' + rptStyleId(tab));
  const sp = document.getElementById('rptstyle_' + tab); if (sp) sp.textContent = rptStyleName(tab);
}
function cycleRptStyle(tab){
  const ids = RPT_STYLES.map(x => x[0]), cur = rptStyleId(tab);
  const next = ids[(ids.indexOf(cur) + 1) % ids.length];
  try { localStorage.setItem('asph_rptstyle_' + tab, next); } catch(e){}
  applyRptStyle(tab);
}
/* شريط التبويب: مثال + تصدير/استيراد + إكسيل + نمط التقرير + طباعة + قفل + تعيين */
function tabBar(tab, title){
  return `<div class="tab-bar no-print"><span class="tb-title">${title}</span><div style="display:flex;gap:8px;flex-wrap:wrap">
   <button class="tb-btn" onclick="tabDemo('${tab}')">تحميل مثال تجريبي</button>${window.HARA && HARA.has(tab) ? `<button class="tb-btn" onclick="HARA.load('${tab}')">ديمو الحرمين</button>` : ''}
   <button class="tb-btn" onclick="tabExport('${tab}')">تصدير</button>
   <button class="tb-btn" onclick="tabImport('${tab}')">استيراد</button>
   <button class="tb-btn tb-nolock" onclick="tabExcel('${tab}')">تصدير إكسيل</button>
   <button class="tb-btn" onclick="cycleRptStyle('${tab}')">نمط التقرير: <span id="rptstyle_${tab}">${rptStyleName(tab)}</span></button>
   <button class="tb-btn" onclick="openSpecGuide('${tab}')">مرجع المواصفة</button>
   <button class="tb-btn tb-nolock" onclick="RPTFORM.open('${tab}')">بيانات رأس التقرير</button>
   <button class="tb-btn tb-nolock" onclick="printReport('${tab}')">التقرير النهائي (طباعة)</button>
   <button class="tb-btn warn" onclick="tabReset('${tab}')">إعادة تعيين</button>
   <button class="tb-btn tb-nolock" id="lockBtn_${tab}" onclick="toggleTabLock('${tab}')"><span class="lk-tx">قفل النتائج</span></button></div></div>
   <div class="lock-banner no-print" id="lockBanner_${tab}">هذا القسم مقفل. اضغط «إلغاء قفل النتائج» للتعديل أو إعادة التعيين.</div>`;
}
/* قفل النتائج لكل تبويب: يعطل كل المدخلات والأزرار ما عدا أزرار tb-nolock (القفل والطباعة والإكسيل) */
function isTabLocked(tab){ try { return localStorage.getItem('asph_lock_' + tab) === '1'; } catch(e){ return false; } }
function applyTabLock(tab){
  const sec = document.getElementById('section' + tab); if (!sec) return;
  const locked = isTabLocked(tab);
  sec.classList.toggle('section-locked', locked);
  sec.querySelectorAll('input, textarea, select').forEach(el => { if (el.type === 'file') return; el.disabled = locked; });
  sec.querySelectorAll('button').forEach(el => { if (!el.classList.contains('tb-nolock')) el.disabled = locked; });
  const banner = document.getElementById('lockBanner_' + tab); if (banner) banner.classList.toggle('show', locked);
  const btn = document.getElementById('lockBtn_' + tab);
  if (btn) { btn.classList.toggle('is-locked', locked);
    const tx = btn.querySelector('.lk-tx'); if (tx) tx.textContent = locked ? 'إلغاء قفل النتائج' : 'قفل النتائج'; }
}
function toggleTabLock(tab){
  try { localStorage.setItem('asph_lock_' + tab, isTabLocked(tab) ? '0' : '1'); } catch(e){}
  applyTabLock(tab);
}
function tabReset(tab){ if (!confirm('مسح بيانات هذا التبويب؟')) return; const h = TAB_HOOKS[tab]; h.reset(); saveTab(tab); }
function tabDemo(tab){
  const h = TAB_HOOKS[tab];
  if (!confirm('سيُستبدل ما في هذا التبويب بمثال تجريبي (أرقام توضيحية وليست نتيجة فعلية). متابعة؟')) return;
  h.demo(); saveTab(tab);
}
function tabExport(tab){
  const h = TAB_HOOKS[tab];
  const blob = new Blob([JSON.stringify({ app: 'asphalt-lab-platform', tab, profile: currentProfileId, savedAt: new Date().toISOString(), data: h.getState() }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `asphalt-${tab}.json`; a.click();
}
function tabImport(tab){
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json';
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; const r = new FileReader();
    r.onload = () => { try {
        const j = JSON.parse(r.result);
        if (j.app !== 'asphalt-lab-platform' || j.tab !== tab) { alert('الملف ليس لهذا التبويب.'); return; }
        if (!confirm('سيُستبدل ما في هذا التبويب بالبيانات المستوردة. متابعة؟')) return;
        TAB_HOOKS[tab].setState(j.data); saveTab(tab);
      } catch(e){ alert('تعذر قراءة الملف.'); } };
    r.readAsText(f); };
  inp.click();
}
function printReport(tab){
  document.body.classList.add('print-report');
  const done = () => { document.body.classList.remove('print-report'); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done); window.print();
}
function printUnified(list){
  /* list: اختبارات العميل النشط (أو قائمة مُمرَّرة). بدونها يطبع كل المكتمل */
  if (!Array.isArray(list)) { const ac = window.CLIENTS && CLIENTS.active && CLIENTS.active(); list = ac && ac.tests && ac.tests.length ? ac.tests : null; }
  const isOk = t => TAB_HOOKS[t] && TAB_HOOKS[t].isDone && TAB_HOOKS[t].isDone() && document.querySelector('#section' + t + ' .report-sheet');
  const on = ASPH_TABS.filter(t => t !== 'Home' && isOk(t) && (!list || list.includes(t)));
  if (list) { const miss = list.filter(t => !on.includes(t)); if (miss.length && on.length) { const nm = t => { const e = document.querySelector('#tab' + t + ' .sb-label'); return e ? e.textContent.trim() : t; }; if (!confirm((window.I18N && I18N.lang === 'en' ? 'These required tests are not complete and will not be printed: ' : 'اختبارات مطلوبة غير مكتملة ولن تُطبع: ') + miss.map(nm).join('، ') + (window.I18N && I18N.lang === 'en' ? '. Continue?' : '. متابعة؟'))) return; } }
  if (!on.length) { alert('لا توجد نتائج مكتملة في أي تبويب بعد.'); return; }
  window.__unifiedClient = list ? (window.CLIENTS && CLIENTS.active() && CLIENTS.active().name || '') : '';
  ASPH_TABS.forEach(t => { const s = document.getElementById('section' + t); if (!s) return; const show = on.includes(t); s.classList.toggle('hidden', !show); s.classList.toggle('pa-on', show); if (show) { const h = TAB_HOOKS[t]; if (h && h.onShow) h.onShow(); applyRptStyle(t); } });
  window.__marPerPb = !!list; ['Gmm','D2172'].forEach(t => { if (on.includes(t) && window.MR && MR.prep) { try { MR.prep(t); } catch(e){ console.error(e); } } });
  document.body.classList.add('print-report', 'print-all');
  const done = () => { window.__unifiedClient = ''; window.__marPerPb = false; if (window.MR) MR.clear(); document.body.classList.remove('print-report', 'print-all'); ASPH_TABS.forEach(t => { const s = document.getElementById('section' + t); if (s) s.classList.remove('pa-on'); }); switchTab(currentTab); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done); setTimeout(() => window.print(), 300);
}
function saveTab(tab){
  const h = TAB_HOOKS[tab]; if (!h) return;
  try { localStorage.setItem('asph_tab_' + tab, JSON.stringify(h.getState())); } catch(e){}
  const b = document.getElementById('badge_' + tab); if (b && h.isDone) b.className = 'sb-badge' + (h.isDone() ? ' done' : '');
  applyTabLock(tab);
}
function loadTab(tab){
  const h = TAB_HOOKS[tab]; if (!h || tab === 'Comb') return; /* Comb shares the Design state */
  try { const s = localStorage.getItem('asph_tab_' + tab); if (s) h.setState(JSON.parse(s)); else h.reset(); } catch(e){ h.reset(); }
}
function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function num(v){ const x = parseFloat(v); return isNaN(x) ? null : x; }
