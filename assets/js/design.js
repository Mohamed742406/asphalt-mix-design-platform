/* تبويب تصميم الخلطة (JMF): اختيار نوع التدرج من البروفايل، دمج الركام، حدود JMF = قيمة التصميم ± التسامح */
(function(){
const g = id => document.getElementById(id);
const blank = () => ({ project:'', sample:'', date:'', tester:'', gradingKey:'', tolCol:'a', pb:'', stock:[], jmf:{}, manual:{}, extra:[] });
let S = blank();
const key = v => { const x = parseFloat(v); return isNaN(x) ? null : String(x); };

/* ---- مكتبة الخامات + الجداول المخصصة: حفظ محلي (asph_lib) وتزامن عبر وثيقة DesignLib في مجموعة tests ---- */
const PRESET_MATS = ['3/4','3/8','رمل تكسير','فلر']; // أسماء جاهزة فقط — لا أرقام منخليات مسبقة
let LIB = { mats: [], tables: [] }, _libSeq = 1;
function loadLib(){
  try { const s = JSON.parse(localStorage.getItem('asph_lib') || 'null');
    if (s && Array.isArray(s.mats)) { LIB = { mats: s.mats, tables: s.tables || [] }; _libSeq = s.seq || (LIB.mats.length + LIB.tables.length + 1); return; } } catch(e){}
  LIB = { mats: PRESET_MATS.map(n => ({ id:'m'+(_libSeq++), name:n, pass:{} })), tables: [] };
}
function saveLib(){ try { localStorage.setItem('asph_lib', JSON.stringify({ mats:LIB.mats, tables:LIB.tables, seq:_libSeq })); } catch(e){} }
const findMat = id => LIB.mats.find(m => m.id === id);
const findTbl = id => LIB.tables.find(t => t.id === id);
loadLib();

function gradingOptions(){
  const p = getProfile(), o = [];
  if (p.gradings) Object.entries(p.gradings.items).forEach(([k,v]) => o.push({ k:'g:'+k, label:v.nameAr+' ('+v.nmsMm+' مم)', kind:(p.jmfTolerance?'mot':'grad'), layer:k.startsWith('base')?'base':'surface' }));
  if (p.projects) Object.entries(p.projects).forEach(([k,v]) => o.push({ k:'p:'+k, label:v.nameAr, kind:'taif' }));
  LIB.tables.forEach(t => o.push({ k:'t:'+t.id, label:t.name+' (مخصص)', kind:'utable' }));
  o.push({ k:'custom', label:'حدود يدخلها المستخدم (بدون مصدر)', kind:'custom' });
  return o;
}
function current(){ const o = gradingOptions(); return o.find(x => x.k === S.gradingKey) || null; }
function specRows(){
  const p = getProfile(), c = current(); if (!c) return { rows:[], src:'' };
  if (c.kind === 'mot' || c.kind === 'grad') { const it = p.gradings.items[c.k.slice(2)]; return { rows: it.rows.map(r => ({ sieve:r.sieve, spec:r.spec })), src: it.src || p.gradings.src, asph: it.asphaltPct || null, name: it.nameAr }; }
  if (c.kind === 'taif') { const pr = p.projects[c.k.slice(2)]; return { rows: pr.gradation.map(r => ({ sieve:r.sieve, spec:r.spec, printed:r.jmfLimits, jmfSrc:r.jmf, tol:r.tol })), src: pr.src, name: pr.nameAr, note: pr.qualityNote }; }
  if (c.kind === 'utable') { const t = findTbl(c.k.slice(2)); if (!t) return { rows:[], src:'', name:'-' }; return { rows: t.rows.map(r => ({ sieve:r.sieve, spec:[num(r.lo), num(r.hi)] })), src:'جدول تدرج مخصص بإدخال المستخدم (بدون مصدر خارجي)', name:t.name }; }
  return { rows:[], src:'مدخل مستخدم بدون مصدر', name:'مخصص' };
}
function tolFor(sieve){ // تسامح JMF لكل منخل: من جدول 21 فقط عند اختيار تدرج الدليل
  const p = getProfile(), c = current(); const k = key(sieve);
  if (c && c.kind === 'mot' && p.jmfTolerance) { const t = p.jmfTolerance[c.layer].sieves[k]; return t ? t[S.tolCol] : null; }
  if (c && c.kind === 'custom') { const v = S.manual[k]; return v && v.tol !== '' && v.tol != null ? num(v.tol) : null; }
  return null;
}
function universe(){
  const p = getProfile(), c = current(), sr = specRows(); const map = new Map();
  sr.rows.forEach(r => map.set(key(r.sieve), r));
  if (c && c.kind === 'mot' && p.jmfTolerance) Object.keys(p.jmfTolerance[c.layer].sieves).forEach(k => { if (!map.has(k)) map.set(k, { sieve:k, spec:null }); });
  S.extra.forEach(e => { const k = key(e); if (k && !map.has(k)) map.set(k, { sieve:k, spec:null }); });
  S.stock.forEach(s => Object.keys(s.pass||{}).forEach(k0 => { const kn = key(k0); if (kn && !map.has(kn)) map.set(kn, { sieve:kn, spec:null }); }));
  return [...map.entries()].sort((a,b)=>parseFloat(b[0])-parseFloat(a[0])).map(([k,r]) => Object.assign({ k }, r));
}
function combined(k){
  let tot = 0, sum = 0, any = false;
  S.stock.forEach(s => { const pc = num(s.pct), ent = Object.entries(s.pass||{}).find(([ek]) => key(ek) === k), v = ent ? num(ent[1]) : null; if (pc != null && v != null) { sum += pc*v/100; any = true; } tot += pc||0; });
  return any ? sum : null;
}
function specFor(r){
  const c = current(); if (c && c.kind === 'custom') { const v = S.manual[r.k]||{}; return { lo:num(v.lo), hi:num(v.hi) }; }
  if (!r.spec) return null; return { lo:r.spec[0], hi:r.spec[1] };
}
function html(){
  return tabBar('Design','تصميم الخلطة (JMF) — حفظ / استيراد') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">تصميم الخلطة — Job Mix Formula (التدرج المجمّع وحدود JMF)</h2>
   <p class="text-gray-600">اختر نوع التدرج من البروفايل النشط. حدود JMF = قيمة التصميم ± التسامح (دليل وزارة النقل، جدول 21). ولا حدود JMF أخرى مطبوعة في الدليل.</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid" id="ds_top"></div></div>
  <div class="section-card p-6 mb-6 no-print"><h3 class="text-lg font-bold mb-2">مكتبة الخامات والجداول المخصصة</h3>
   <p class="text-gray-600 mb-2">الخامات تُحفظ بمنخلياتها محليًا وتتزامن مع حساب المعمل. اسحب خامة للخلطة فتتملى منخلياتها ويكتب المستخدم نسبة الخلط فقط. الجداول المخصصة تظهر في قائمة نوع التدرج ويقارن بها المجمع مثل جداول المواصفة.</p>
   <div id="ds_lib"></div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">الركام ونسب الخلط</h3>
   <div class="no-print flex gap-2 mb-2 flex-wrap"><button class="tb-btn" onclick="DESIGN.addStock()">+ ركام</button><button class="tb-btn" onclick="DESIGN.addSieve()">+ منخل إضافي</button></div>
   <div id="ds_msg"></div><div style="overflow-x:auto"><table class="a-tbl" id="ds_tbl"></table></div>
   <div style="height:300px;margin-top:10px"><canvas id="ds_ch"></canvas></div></div>
  <div class="report-sheet" id="ds_rpt"></div>`;
}
function top(){
  const o = gradingOptions(), c = current(), p = getProfile();
  g('ds_top').innerHTML = `
   <div><label>المشروع</label><input value="${esc(S.project)}" oninput="DESIGN.set('project',this.value)"></div>
   <div><label>رقم الخلطة</label><input value="${esc(S.sample)}" oninput="DESIGN.set('sample',this.value)"></div>
   <div><label>التاريخ</label><input type="date" value="${esc(S.date)}" oninput="DESIGN.set('date',this.value)"></div>
   <div><label>نوع التدرج (${esc(p.nameAr)})</label><select onchange="DESIGN.set('gradingKey',this.value,true)"><option value="">اختر...</option>${o.map(x=>`<option value="${x.k}"${S.gradingKey===x.k?' selected':''}>${x.label}</option>`).join('')}</select></div>
   ${c && c.kind==='mot' ? `<div><label>عمود التسامح (جدول 21)</label><select onchange="DESIGN.set('tolCol',this.value,true)"><option value="a"${S.tolCol==='a'?' selected':''}>a: نتائج JMF والقبول</option><option value="b"${S.tolCol==='b'?' selected':''}>b: كما بُني (التسليم النهائي)</option></select></div>
   <div><label>Pb المصمم % <span class="a-src">±${p.jmfTolerance[c.layer].pb[S.tolCol]} (جدول 21)</span></label><input type="number" step="any" value="${esc(S.pb)}" oninput="DESIGN.set('pb',this.value)"></div>` : ''}`;
}
function table(){
  const c = current(), rows = universe(), mot = c && c.kind==='mot', taif = c && c.kind==='taif', cust = c && c.kind==='custom';
  const head = `<thead><tr><th>المنخل (مم)</th>${S.stock.map((s,i)=>`<th><input value="${esc(s.name)}" onchange="DESIGN.stk(${i},'name',this.value)" style="min-width:90px"><br><span class="a-note">% في الخلطة</span><input type="number" step="any" value="${esc(s.pct)}" onchange="DESIGN.stk(${i},'pct',this.value)" style="min-width:60px"><button class="tb-btn warn no-print" onclick="DESIGN.delStock(${i})">×</button></th>`).join('')}
    <th>% مار مجمّع</th><th>JMF (قيمة التصميم)</th>${mot||cust?'<th>التسامح ±</th><th>حد JMF أدنى</th><th>حد JMF أقصى</th>':''}${taif?'<th>حد JMF كما هو مطبوع</th>':''}<th>أدنى المواصفة</th><th>أقصى المواصفة</th><th>المطابقة</th></tr></thead>`;
  const body = rows.map(r => { const k = r.k, sp = specFor(r);
    const comb = combined(k), jm = (S.jmf[k] != null && S.jmf[k] !== '') ? num(S.jmf[k]) : null;
    const tol = tolFor(k);
    const jl = (jm != null && tol != null) ? [jm - tol, jm + tol] : null;
    const val = jm != null ? jm : comb;
    let ok = '-'; if (val != null && sp && (sp.lo != null || sp.hi != null)) ok = ((sp.lo==null||val>=sp.lo-1e-9)&&(sp.hi==null||val<=sp.hi+1e-9)) ? 'مطابق' : 'خارج';
    return `<tr><td>${esc(r.sieve)}</td>${S.stock.map((s,i)=>`<td><input type="number" step="any" value="${esc((s.pass||{})[k])}" onchange="DESIGN.pass(${i},'${k}',this.value)"></td>`).join('')}
     <td class="calc">${comb!=null?comb.toFixed(1):'-'}</td><td><input type="number" step="any" value="${esc(S.jmf[k])}" onchange="DESIGN.jmf('${k}',this.value)" placeholder="${comb!=null?comb.toFixed(1):''}"></td>
     ${mot?`<td class="calc">${tol!=null?tol:'-'}</td><td class="calc">${jl?jl[0].toFixed(1):'-'}</td><td class="calc">${jl?Math.min(100,jl[1]).toFixed(1):'-'}</td>`:''}
     ${cust?`<td><input type="number" step="any" value="${esc((S.manual[k]||{}).tol)}" onchange="DESIGN.man('${k}','tol',this.value)"></td><td class="calc">${jl?jl[0].toFixed(1):'-'}</td><td class="calc">${jl?Math.min(100,jl[1]).toFixed(1):'-'}</td>`:''}
     ${taif?`<td class="calc">${r.printed?r.printed[0]+' - '+r.printed[1]:'-'}</td>`:''}
     ${cust?`<td><input type="number" step="any" value="${esc((S.manual[k]||{}).lo)}" onchange="DESIGN.man('${k}','lo',this.value)"></td><td><input type="number" step="any" value="${esc((S.manual[k]||{}).hi)}" onchange="DESIGN.man('${k}','hi',this.value)"></td>`
        :`<td class="calc">${sp&&sp.lo!=null?sp.lo:'-'}</td><td class="calc">${sp&&sp.hi!=null?sp.hi:'-'}</td>`}
     <td class="calc">${ok}</td></tr>`; }).join('');
  g('ds_tbl').innerHTML = head + `<tbody>${body || '<tr><td colspan="12" class="a-note">اختر نوع التدرج وأضف الركام.</td></tr>'}</tbody>`;
}
function messages(){
  const c = current(), sr = specRows(), m = [];
  const tot = S.stock.reduce((a,s)=>a+(num(s.pct)||0),0);
  if (S.stock.length && Math.abs(tot-100) > 1e-6) m.push(`<div class="a-warn">مجموع نسب الخلط ${tot.toFixed(2)}% (يجب 100%).</div>`);
  if (c) { m.push(`<div class="a-demo">المصدر: ${esc(sr.src)}</div>`);
    if (sr.asph) m.push(`<div class="a-note">نسبة الأسفلت في نفس الجدول: ${sr.asph[0]}٪ – ${sr.asph[1]}٪ (مرجعية للتصميم، لا تُقيَّم هنا).</div>`);
    if (c.kind==='taif') m.push(`<div class="a-warn">${esc(sr.note||'')}</div><div class="a-note">حدود JMF المطبوعة تُعرض كما هي ولا يحسب منها.</div>`);
    if (c.kind==='mot') m.push(`<div class="a-note">جدول 21 يذكر المنخل 2.36 مم بينما جدول 13 يذكر 2.0 مم. الصفان يظهران كما في المصدرين ولا يدمجان. التسامح يطبق على المنخل المطابق تمامًا.</div>`); }
  g('ds_msg').innerHTML = m.join('');
}
let chart;
function draw(){
  const cv = g('ds_ch'); if (!cv || typeof Chart==='undefined') return; if (chart) chart.destroy();
  const rows = universe(), pts=[], lo=[], hi=[];
  rows.forEach(r => { const x = parseFloat(r.k), cm = combined(r.k), sp = specFor(r);
    if (cm!=null) pts.push({x,y:cm}); if (sp&&sp.lo!=null) lo.push({x,y:sp.lo}); if (sp&&sp.hi!=null) hi.push({x,y:sp.hi}); });
  chart = new Chart(cv,{type:'line',data:{datasets:[{label:'% مار مجمّع',data:pts,borderColor:'#2f4b75'},{label:'أدنى المواصفة',data:lo,borderColor:'#c0392b',borderDash:[5,4]},{label:'أقصى المواصفة',data:hi,borderColor:'#c0392b',borderDash:[5,4]}]},
    options:{animation:false,maintainAspectRatio:false,parsing:false,scales:{x:{type:'logarithmic',title:{display:true,text:'فتحة المنخل (مم)'},afterBuildTicks:ax=>{ax.ticks=rows.map(r=>({value:parseFloat(r.k)}));},ticks:{autoSkip:false,font:{size:9}}},y:{min:0,max:100}}}});
}
function report(){
  const p = getProfile(), c = current(), sr = specRows(); if (!g('ds_rpt')) return;
  const mot = c && c.kind==='mot';
  const rows = universe().map(r => { const comb = combined(r.k), sp = specFor(r), jm = (S.jmf[r.k]!=null&&S.jmf[r.k]!=='')?num(S.jmf[r.k]):null, tol = tolFor(r.k);
    return `<tr><td>${esc(r.sieve)}</td><td>${comb!=null?comb.toFixed(1):'-'}</td><td>${jm!=null?jm:'-'}</td><td>${tol!=null?tol:'-'}</td><td>${jm!=null&&tol!=null?(jm-tol).toFixed(1)+' - '+Math.min(100,jm+tol).toFixed(1):'-'}</td><td>${sp&&sp.lo!=null?sp.lo:'-'}</td><td>${sp&&sp.hi!=null?sp.hi:'-'}</td></tr>`; }).join('');
  g('ds_rpt').innerHTML = `<h2>Mix Design Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio('Marshall — combined gradation and JMF limits', esc(RE.gradingSrc(c) + RE.gradingAsph(c)) + (mot?' | Table 21 PDF p. 119 (printed p. 50), column '+S.tolCol:''))}
   <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Grading type: ${esc(RE.gradingLabel(c))}</div><div>Date: ${esc(S.date)||'-'}</div>${mot&&S.pb!==''?`<div>Design Pb: ${esc(S.pb)}% (±${p.jmfTolerance[c.layer].pb[S.tolCol]})</div>`:''}</div>
   <table class="a-tbl"><thead><tr><th>Sieve (mm)</th><th>Combined % passing</th><th>JMF</th><th>±</th><th>JMF limits</th><th>Spec. min</th><th>Spec. max</th></tr></thead><tbody>${rows}</tbody></table>
   ${RE.sign('Designed by')}`;
}
function libRender(){
  const host = g('ds_lib'); if (!host) return;
  const matRows = m => Object.keys(m.pass||{}).sort((a,b)=>parseFloat(b)-parseFloat(a)).map(k =>
    `<tr><td class="calc">${esc(k)}</td><td><input type="number" step="any" value="${esc(m.pass[k])}" onchange="DESIGN.libPass('${m.id}','${k}',this.value)"></td><td><button class="tb-btn warn" onclick="DESIGN.libDelSieve('${m.id}','${k}')">×</button></td></tr>`).join('');
  host.innerHTML = `
  <div class="a-grid mb-3"><div><label>خامة محفوظة</label><select id="ds_libsel">${LIB.mats.map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></div>
   <div style="align-self:end"><button class="tb-btn" onclick="DESIGN.libUse()">إضافة للخلطة</button> <button class="tb-btn" onclick="DESIGN.libAddMat()">+ إضافة خامة</button></div></div>
  ${LIB.mats.map(m=>`<details class="mb-2"><summary><b>${esc(m.name)}</b></summary>
    <div class="a-grid mt-2"><div><label>اسم الخامة</label><input value="${esc(m.name)}" onchange="DESIGN.libName('${m.id}',this.value)"></div>
    <div><label>منخل جديد (مم)</label><input type="number" step="any" id="ns_${m.id}"></div>
    <div style="align-self:end"><button class="tb-btn" onclick="DESIGN.libAddSieve('${m.id}')">+ منخل</button> <button class="tb-btn warn" onclick="DESIGN.libDelMat('${m.id}')">حذف الخامة</button></div></div>
    <table class="a-tbl" style="max-width:460px"><thead><tr><th>المنخل (مم)</th><th>% مار</th><th></th></tr></thead><tbody>${matRows(m)||'<tr><td colspan="3" class="a-note">لا مناخل بعد — أضف منخلًا ثم اكتب نسبته.</td></tr>'}</tbody></table></details>`).join('')}
  <hr style="margin:10px 0">
  <div class="mb-2"><button class="tb-btn" onclick="DESIGN.tblAdd()">+ إضافة جدول تدرج جديد</button></div>
  ${LIB.tables.map(t=>`<details class="mb-2"><summary><b>${esc(t.name)}</b> <span class="a-note">(جدول مخصص — يظهر في قائمة نوع التدرج)</span></summary>
    <div class="a-grid mt-2"><div><label>اسم الجدول</label><input value="${esc(t.name)}" onchange="DESIGN.tblName('${t.id}',this.value)"></div>
    <div><label>منخل جديد (مم)</label><input type="number" step="any" id="nt_${t.id}"></div>
    <div style="align-self:end"><button class="tb-btn" onclick="DESIGN.tblAddSieve('${t.id}')">+ منخل</button> <button class="tb-btn warn" onclick="DESIGN.tblDel('${t.id}')">حذف الجدول</button></div></div>
    <table class="a-tbl" style="max-width:620px"><thead><tr><th>المنخل (مم)</th><th>أدنى % مار</th><th>أقصى % مار</th><th></th></tr></thead><tbody>${t.rows.map((r,i)=>`<tr><td class="calc">${esc(r.sieve)}</td><td><input type="number" step="any" value="${esc(r.lo)}" onchange="DESIGN.tblSet('${t.id}',${i},'lo',this.value)"></td><td><input type="number" step="any" value="${esc(r.hi)}" onchange="DESIGN.tblSet('${t.id}',${i},'hi',this.value)"></td><td><button class="tb-btn warn" onclick="DESIGN.tblDelSieve('${t.id}',${i})">×</button></td></tr>`).join('')||'<tr><td colspan="4" class="a-note">لا مناخل بعد — أضف منخلًا واكتب حدّيه.</td></tr>'}</tbody></table></details>`).join('')}`;
}
function all(){ libRender(); top(); table(); messages(); draw(); report(); saveTab('Design'); }
function mount(){ g('sectionDesign').innerHTML = html(); all(); }
window.DESIGN = {
  set(k,v,re){ S[k]=v; if (k==='gradingKey'){ } re ? all() : (report(), saveTab('Design')); },
  libUse(){ const sel = g('ds_libsel'), m = sel && findMat(sel.value); if (!m) return; S.stock.push({ name:m.name, pct:'', pass:Object.assign({}, m.pass) }); all(); },
  libAddMat(){ LIB.mats.push({ id:'m'+(_libSeq++), name:'خامة جديدة', pass:{} }); saveLib(); libRender(); },
  libDelMat(id){ LIB.mats = LIB.mats.filter(m => m.id !== id); saveLib(); libRender(); },
  libName(id,v){ const m = findMat(id); if (m) { m.name = v; saveLib(); libRender(); } },
  libAddSieve(id){ const m = findMat(id), el = g('ns_'+id), k = el && key(el.value); if (m && k) { m.pass[k] = ''; saveLib(); libRender(); } },
  libPass(id,k,v){ const m = findMat(id); if (m) { m.pass[key(k)||k] = v; saveLib(); } },
  libDelSieve(id,k){ const m = findMat(id); if (m) { delete m.pass[k]; saveLib(); libRender(); } },
  tblAdd(){ LIB.tables.push({ id:'t'+(_libSeq++), name:'جدول مخصص '+(LIB.tables.length+1), rows:[] }); saveLib(); libRender(); top(); },
  tblDel(id){ LIB.tables = LIB.tables.filter(t => t.id !== id); if (S.gradingKey === 't:'+id) S.gradingKey = ''; saveLib(); all(); },
  tblName(id,v){ const t = findTbl(id); if (t) { t.name = v; saveLib(); top(); libRender(); report(); } },
  tblAddSieve(id){ const t = findTbl(id), el = g('nt_'+id), k = el && key(el.value); if (t && k) { t.rows.push({ sieve:k, lo:'', hi:'' }); t.rows.sort((a,b)=>parseFloat(b.sieve)-parseFloat(a.sieve)); saveLib(); libRender(); if (S.gradingKey === 't:'+id) all(); } },
  tblSet(id,i,f,v){ const t = findTbl(id); if (t && t.rows[i]) { t.rows[i][f] = v; saveLib(); if (S.gradingKey === 't:'+id) all2(); } },
  tblDelSieve(id,i){ const t = findTbl(id); if (t) { t.rows.splice(i,1); saveLib(); if (S.gradingKey === 't:'+id) all(); else libRender(); } },
  addStock(){ S.stock.push({name:'Aggregate '+(S.stock.length+1),pct:'',pass:{}}); all(); },
  delStock(i){ S.stock.splice(i,1); all(); },
  addSieve(){ const v = prompt('فتحة المنخل بالمم'); if (v && key(v)) { S.extra.push(v); all(); } },
  stk(i,k,v){ S.stock[i][k]=v; if (k==='name') { report(); saveTab('Design'); } else all2(); },
  pass(i,k,v){ S.stock[i].pass[key(k)||k]=v; all2(); },
  jmf(k,v){ S.jmf[k]=v; all2(); },
  _lib(){ return LIB; },
  man(k,f,v){ (S.manual[k]=S.manual[k]||{})[f]=v; all2(); }
};
function all2(){ const a = document.activeElement, id = a && a.id; const pos = a && a.selectionStart; table(); messages(); draw(); report(); saveTab('Design'); }
TAB_HOOKS.Design = {
  onShow(){ if (!g('ds_tbl')) mount(); },
  onProfile(){ if (!current()) S.gradingKey = ''; if (g('ds_tbl')) all(); },
  getState(){ return JSON.parse(JSON.stringify(S)); },
  setState(s){ S = Object.assign(blank(), s); mount(); },
  reset(){ S = blank(); mount(); },
  isDone(){ return S.stock.some(s => Object.keys(s.pass||{}).length); },
  demo(){ const p = getProfile(); const o = gradingOptions()[0];
    S = Object.assign(blank(), { project:'Demo example (not an actual result)', sample:'Example', gradingKey:o.k, stock:[{name:'Aggregate 1',pct:'50',pass:{}},{name:'Aggregate 2',pct:'50',pass:{}}] });
    universe().forEach(r => { if (r.spec) { const mid = (r.spec[0] + (r.spec[1]==null?100:r.spec[1]))/2; S.stock[0].pass[r.k] = String(mid); S.stock[1].pass[r.k] = String(mid); } });
    mount(); }
};
window.DESIGN_LIB = {
  get(){ return JSON.parse(JSON.stringify({ mats:LIB.mats, tables:LIB.tables, seq:_libSeq })); },
  set(l){ if (l && Array.isArray(l.mats)) { LIB = { mats:l.mats, tables:l.tables||[] }; _libSeq = l.seq || _libSeq; saveLib(); if (g('ds_tbl')) all(); } }
};
})();
