/* تبويب تصميم الخلطة (JMF): اختيار نوع التدرج من البروفايل، دمج الركام، حدود JMF = قيمة التصميم ± التسامح */
(function(){
const g = id => document.getElementById(id);
const blank = () => ({ project:'', sample:'', date:'', tester:'', gradingKey:'', tolCol:'a', pb:'', stock:[], jmf:{}, manual:{}, extra:[], gsb:'', gb:'', tvaPct:'', obc:'', pbTol:'', trials:[], try:[], tryOpen:false, tryGrade:'' });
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
  if (p.gradings) Object.entries(p.gradings.items).forEach(([k,v]) => o.push({ k:'g:'+k, label:v.nameAr+(v.nmsMm?' ('+v.nmsMm+' مم)':''), kind:(p.jmfTolerance?'mot':'grad'), layer:k.startsWith('base')?'base':'surface' }));
  if (p.projects) Object.entries(p.projects).forEach(([k,v]) => o.push({ k:'p:'+k, label:v.nameAr, kind:'taif' }));
  if (p.projects && window.ASPH_PROFILES && ASPH_PROFILES.mot && ASPH_PROFILES.mot.gradings) Object.entries(ASPH_PROFILES.mot.gradings.items).forEach(([k,v]) => o.push({ k:'x:'+k, label:v.nameAr+' ('+v.nmsMm+' مم) — جدول 13 دليل وزارة النقل', kind:'xmot', layer:k.startsWith('base')?'base':'surface' }));
  LIB.tables.forEach(t => o.push({ k:'t:'+t.id, label:t.name+' (مخصص)', kind:'utable' }));
  Object.entries(PROJ_GRADES).forEach(([k,v]) => o.push({ k:'pg:'+k, label:v.name+' — جدول صورة المشروع', kind:'proj' }));
  o.push({ k:'custom', label:'حدود يدخلها المستخدم (بدون مصدر)', kind:'custom' });
  return o;
}
function current(){ const o = gradingOptions(); return o.find(x => x.k === S.gradingKey) || null; }
function specRows(){
  const p = getProfile(), c = current(); if (!c) return { rows:[], src:'' };
  if (c.kind === 'mot' || c.kind === 'grad') { const it = p.gradings.items[c.k.slice(2)]; return { rows: it.rows.map(r => ({ sieve:r.sieve, spec:r.spec })), src: it.src || p.gradings.src, asph: it.asphaltPct || null, name: it.nameAr }; }
  if (c.kind === 'xmot') { const mg = ASPH_PROFILES.mot.gradings, it = mg.items[c.k.slice(2)]; return { rows: it.rows.map(r => ({ sieve:r.sieve, spec:r.spec })), src: 'دليل وزارة النقل السعودية 2020: ' + (it.src || mg.src), asph: it.asphaltPct || null, name: it.nameAr }; }
  if (c.kind === 'taif') { const pr = p.projects[c.k.slice(2)]; return { rows: pr.gradation.map(r => ({ sieve:r.sieve, spec:r.spec, printed:r.jmfLimits, jmfSrc:r.jmf, tol:r.tol })), src: pr.src, name: pr.nameAr, note: pr.qualityNote }; }
  if (c.kind === 'utable') { const t = findTbl(c.k.slice(2)); if (!t) return { rows:[], src:'', name:'-' }; return { rows: t.rows.map(r => ({ sieve:r.sieve, spec:[num(r.lo), num(r.hi)] })), src:'جدول تدرج مخصص بإدخال المستخدم (بدون مصدر خارجي)', name:t.name }; }
  if (c.kind === 'proj') { const pg = PROJ_GRADES[c.k.slice(3)]; if (!pg) return { rows:[], src:'', name:'-' }; return { rows: Object.keys(pg.rows).map(sv => ({ sieve:sv, spec:pg.rows[sv] })), src:'جدول التدرج من صورة المشروع — '+pg.name, name:pg.name, note:PROJ_GRADES_NOTE }; }
  return { rows:[], src:'مدخل مستخدم بدون مصدر', name:'مخصص' };
}
function tolFor(sieve){ // تسامح JMF لكل منخل: من جدول 21 فقط عند اختيار تدرج الدليل
  const p = getProfile(), c = current(); const k = key(sieve);
  if (c && c.kind === 'mot' && p.jmfTolerance) { const t = p.jmfTolerance[c.layer].sieves[k]; return t ? t[S.tolCol] : null; }
  if (c && c.kind !== 'mot') { const v = S.manual[k]; return v && v.tol !== '' && v.tol != null ? num(v.tol) : null; }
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
function htmlComb(){
  return tabBar('Comb','التدرج المجمع — حفظ / استيراد') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">التدرج المجمّع وحدود JMF — Combined Gradation</h2>
   <p class="text-gray-600">اختر حدود التدرج من البروفايل النشط. حدود JMF = قيمة التصميم ± التسامح (دليل وزارة النقل، جدول 21). ولا حدود JMF أخرى مطبوعة في الدليل.</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid" id="ds_top"></div></div>
  <div class="section-card p-6 mb-6 no-print"><h3 class="text-lg font-bold mb-2">مكتبة الخامات والجداول المخصصة</h3>
   <p class="text-gray-600 mb-2">الخامات تُحفظ بمنخلياتها محليًا وتتزامن مع حساب المعمل. اسحب خامة للخلطة فتتملى منخلياتها ويكتب المستخدم نسبة الخلط فقط. الجداول المخصصة تظهر في قائمة نوع التدرج ويقارن بها المجمع مثل جداول المواصفة.</p>
   <div id="ds_lib"></div></div>
  <div class="section-card p-6 mb-6" id="ds_stockcard"><h3 class="text-lg font-bold mb-2">الركام ونسب الخلط</h3>
   <div class="no-print flex gap-2 mb-2 flex-wrap"><button class="tb-btn" onclick="DESIGN.addStock()">+ ركام</button><button class="tb-btn" onclick="DESIGN.addSieve()">+ منخل إضافي</button><button class="tb-btn" onclick="DESIGN.pullC136()">سحب من تبويب التحليل المنخلي (C136)</button></div>
   <div id="ds_msg"></div><div style="overflow-x:auto"><table class="a-tbl" id="ds_tbl"></table></div>
   <div style="height:300px;margin-top:10px"><canvas id="ds_ch"></canvas></div></div>
  <div class="section-card p-6 mb-6 no-print" id="ds_trycard"><h3 class="text-lg font-bold mb-2">جرّب خلطة — تجربة سريعة قبل التثبيت</h3>
   <p class="text-gray-600 mb-2">أدخل نسبة كل مادة من موادك، فيُحسب التدرج المجمع مقابل حدود التدرج، ويظهر لكل منخل هل هو داخل الحد أم خارجه. هذه التجربة لا تغيّر جدول الركام ونسب الخلطة أعلاه؛ وإذا كانت النتيجة مناسبة اضغط «تثبيت في الخلطة». إزالة علامة الصح عن أي مادة تستبعدها من الحساب، وتبقى المادة محفوظة في المنصة.</p>
   <div class="flex gap-2 mb-2 flex-wrap"><button class="tb-btn" onclick="DESIGN.tryToggle()" id="ds_trybtn">${S.tryOpen?'إخفاء التجربة':'جرّب'}</button>
    <button class="tb-btn" onclick="DESIGN.trySync()">تحديث قائمة المواد</button>
    <button class="tb-btn" onclick="DESIGN.tryAdd()">+ مادة</button>
    <button class="tb-btn" onclick="DESIGN.tryClear()">تفريغ النسب</button>
    <button class="tb-btn" onclick="DESIGN.tryExcel()">تصدير إكسل بالنتايج</button>
    <button class="tb-btn" onclick="DESIGN.tryApply()">تثبيت في الخلطة</button></div>
   <div id="ds_try"></div></div>
  <div class="report-sheet" id="ds_rpt"></div>`;
}
function htmlDes(){
  return tabBar('Design','تصميم الخلطة (JMF) — حفظ / استيراد') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">تصميم الخلطة (JMF) — نتائج مسحوبة من الاختبارات</h2><p class="text-gray-600">هذا التبويب بيسحب نتائجه من تبويبات الاستخلاص وGmm ومارشال والتدرج المجمع. المعمل يدخل هنا فقط الوزن النوعي للركام والبيتومين وVa المستهدف والـOBC المختار.</p></div>
  <div class="section-card p-6 mb-6" id="ds_sum"></div>
  <div class="section-card p-6 mb-6 no-print"><h3 class="text-lg font-bold mb-2">التصميمات المحفوظة</h3>
   <p class="text-gray-600 mb-2">احفظ التصميم الحالي باسم (التدرج والخلطات وOBC معًا) واسترجعه أو احذفه لاحقًا. يُحفظ محليًا على هذا الجهاز ويُرفع مع المزامنة ضمن حالة التبويب.</p>
   <div id="ds_saved"></div></div>
  <div class="section-card p-6 mb-6" id="ds_trials_box"></div>
  <div class="report-sheet" id="ds_rpt2" style="break-before:page"></div>
  <div class="report-sheet" id="ds_rpt3" style="break-before:page"></div>`;
}
function top(){
  const o = gradingOptions(), c = current(), p = getProfile();
  g('ds_top').innerHTML = `
   <div><label>المشروع</label><input value="${esc(S.project)}" oninput="DESIGN.set('project',this.value)"></div>
   <div><label>رقم الخلطة</label><input value="${esc(S.sample)}" oninput="DESIGN.set('sample',this.value)"></div>
   <div><label>التاريخ</label><input type="date" value="${esc(S.date)}" oninput="DESIGN.set('date',this.value)"></div>
   <div><label>حدود التدرج (${esc(p.nameAr)})</label><select onchange="DESIGN.set('gradingKey',this.value,true)"><option value="">اختر...</option>${o.map(x=>`<option value="${x.k}"${S.gradingKey===x.k?' selected':''}>${x.label}</option>`).join('')}</select></div>
   ${c && c.kind==='mot' ? `<div><label>عمود التسامح (${p.jmfTolerance.colLabels?'جدول 8-5-1':'جدول 21'})</label><select onchange="DESIGN.set('tolCol',this.value,true)"><option value="a"${S.tolCol==='a'?' selected':''}>${p.jmfTolerance.colLabels?p.jmfTolerance.colLabels.a:'a: نتائج JMF والقبول'}</option><option value="b"${S.tolCol==='b'?' selected':''}>${p.jmfTolerance.colLabels?p.jmfTolerance.colLabels.b:'b: كما بُني (التسليم النهائي)'}</option></select></div>
   <div><label>Pb المصمم % <span class="a-src">±${p.jmfTolerance[c.layer].pb[S.tolCol]} (${p.jmfTolerance.colLabels?'جدول 8-5-1':'جدول 21'})</span></label><input type="number" step="any" value="${esc(S.pb)}" oninput="DESIGN.set('pb',this.value)"></div>` : ''}
   ${c && c.kind!=='mot' ? `<div><label>Pb المصمم % (JMF)</label><input type="number" step="any" value="${esc(S.pb)}" onchange="DESIGN.set('pb',this.value,true)"></div><div><label>تسامح Pb ± (يدخله المستخدم)</label><input type="number" step="any" value="${esc(S.pbTol)}" onchange="DESIGN.set('pbTol',this.value,true)"></div>${num(S.pb)!=null&&num(S.pbTol)!=null?`<div class="calc" style="padding:6px;border-radius:8px"><div class="a-note">حدود Pb للـ JMF</div><b>${(num(S.pb)-num(S.pbTol)).toFixed(2)} - ${(num(S.pb)+num(S.pbTol)).toFixed(2)}</b></div>`:''}` : ''}`;
}
function table(){
  const c = current(), rows = universe(), mot = c && c.kind==='mot', taif = c && c.kind==='taif', cust = c && c.kind==='custom', usr = c && c.kind!=='mot';
  const head = `<thead><tr><th>المنخل (مم)</th>${S.stock.map((s,i)=>`<th><input value="${esc(s.name)}" onchange="DESIGN.stk(${i},'name',this.value)" style="min-width:90px"><br><span class="a-note">% في الخلطة</span><input type="number" step="any" value="${esc(s.pct)}" onchange="DESIGN.stk(${i},'pct',this.value)" style="min-width:60px"><button class="tb-btn warn no-print" onclick="DESIGN.delStock(${i})">×</button></th>`).join('')}
    <th>% مار مجمّع</th><th>صيغة الخلطة JMF (قيمة التصميم)</th>${mot||usr?'<th>التسامح ±</th><th>حد JMF أدنى</th><th>حد JMF أقصى</th>':''}${taif?'<th>حد JMF كما هو مطبوع</th>':''}<th>أدنى المواصفة</th><th>أقصى المواصفة</th><th>المطابقة</th></tr></thead>`;
  const body = rows.map(r => { const k = r.k, sp = specFor(r);
    const comb = combined(k), jm = (S.jmf[k] != null && S.jmf[k] !== '') ? num(S.jmf[k]) : null;
    const tol = tolFor(k);
    const jl = (jm != null && tol != null) ? [jm - tol, jm + tol] : null;
    const val = jm != null ? jm : comb;
    let ok = '-'; if (val != null && sp && (sp.lo != null || sp.hi != null)) ok = ((sp.lo==null||val>=sp.lo-1e-9)&&(sp.hi==null||val<=sp.hi+1e-9)) ? 'مطابق' : 'خارج';
    return `<tr><td>${esc(r.sieve)}</td>${S.stock.map((s,i)=>`<td><input type="number" step="any" value="${esc((s.pass||{})[k])}" onchange="DESIGN.pass(${i},'${k}',this.value)"></td>`).join('')}
     <td class="calc">${comb!=null?comb.toFixed(1):'-'}</td><td><input type="number" step="any" value="${esc(S.jmf[k])}" onchange="DESIGN.jmf('${k}',this.value)" placeholder="${comb!=null?comb.toFixed(1):''}"></td>
     ${mot?`<td class="calc">${tol!=null?tol:'-'}</td><td class="calc">${jl?jl[0].toFixed(1):'-'}</td><td class="calc">${jl?Math.min(100,jl[1]).toFixed(1):'-'}</td>`:''}
     ${usr?`<td><input type="number" step="any" value="${esc((S.manual[k]||{}).tol)}" onchange="DESIGN.man('${k}','tol',this.value)"></td><td class="calc">${jl?jl[0].toFixed(1):'-'}</td><td class="calc">${jl?Math.min(100,jl[1]).toFixed(1):'-'}</td>`:''}
     ${taif?`<td class="calc">${r.printed?r.printed[0]+' - '+r.printed[1]:'-'}</td>`:''}
     ${cust?`<td><input type="number" step="any" value="${esc((S.manual[k]||{}).lo)}" onchange="DESIGN.man('${k}','lo',this.value)"></td><td><input type="number" step="any" value="${esc((S.manual[k]||{}).hi)}" onchange="DESIGN.man('${k}','hi',this.value)"></td>`
        :`<td class="calc">${sp&&sp.lo!=null?sp.lo:'-'}</td><td class="calc">${sp&&sp.hi!=null?sp.hi:'-'}</td>`}
     <td class="calc">${ok}</td></tr>`; }).join('');
  g('ds_tbl').innerHTML = head + `<tbody>${body || '<tr><td colspan="12" class="a-note">اختر حدود التدرج وأضف الركام.</td></tr>'}</tbody>`;
}
function messages(){
  const c = current(), sr = specRows(), m = [];
  if (S.pullNote) m.push(`<div class="a-ok">${esc(S.pullNote)}</div>`);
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
  chart = new Chart(cv,{type:'line',data:{datasets:[{label:T('% مار مجمّع'),data:pts,borderColor:'#2f4b75'},{label:T('أدنى المواصفة'),data:lo,borderColor:'#c0392b',borderDash:[5,4]},{label:T('أقصى المواصفة'),data:hi,borderColor:'#c0392b',borderDash:[5,4]}]},
    options:{animation:false,maintainAspectRatio:false,parsing:false,scales:{x:{type:'logarithmic',title:{display:true,text:T('فتحة المنخل (مم)')},afterBuildTicks:ax=>{ax.ticks=rows.map(r=>({value:parseFloat(r.k)}));},ticks:{autoSkip:false,font:{size:9}}},y:{min:0,max:100}}}});
}
function report(){
  const p = getProfile(), c = current(), sr = specRows(); if (!g('ds_rpt')) return;
  const mot = c && c.kind==='mot';
  const hasJ = universe().some(r => S.jmf[r.k]!=null && S.jmf[r.k]!=='');
  const rows = universe().map(r => { const comb = combined(r.k), sp = specFor(r), jm = (S.jmf[r.k]!=null&&S.jmf[r.k]!=='')?num(S.jmf[r.k]):null, tol = tolFor(r.k);
    return `<tr><td>${esc(r.sieve)}</td><td>${comb!=null?comb.toFixed(1):'-'}</td>${hasJ?`<td>${jm!=null?jm:'-'}</td><td>${tol!=null?tol:'-'}</td><td>${jm!=null&&tol!=null?(jm-tol).toFixed(1)+' - '+Math.min(100,jm+tol).toFixed(1):'-'}</td>`:''}<td>${sp&&sp.lo!=null?sp.lo:'-'}</td><td>${sp&&sp.hi!=null?sp.hi:'-'}</td></tr>`; }).join('');
  g('ds_rpt').innerHTML = `<h2>Mix Design Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio('Marshall — combined gradation and JMF limits', esc(RE.gradingSrc(c) + RE.gradingAsph(c)) + (mot?(p.jmfTolerance.srcLabel?' | '+p.jmfTolerance.srcLabel+', column '+(S.tolCol==='b'?'II':'I'):' | Table 21 PDF p. 119 (printed p. 50), column '+S.tolCol):''))}
   <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Grading type: ${esc(RE.gradingLabel(c))}</div><div>Date: ${esc(S.date)||'-'}</div>${mot&&S.pb!==''?`<div>Design Pb: ${esc(S.pb)}% (±${p.jmfTolerance[c.layer].pb[S.tolCol]})</div>`:(c&&!mot&&S.pb!==''?`<div>Design Pb: ${esc(S.pb)}%${S.pbTol!==''?' (±'+esc(S.pbTol)+', user input)':''}</div>`:'')}</div>
   <table class="a-tbl"><thead><tr><th>Sieve (mm)</th><th>Combined % passing</th>${hasJ?'<th>JMF</th><th>±</th><th>JMF limits</th>':''}<th>Spec. min</th><th>Spec. max</th></tr></thead><tbody>${rows}</tbody></table>
   ${RE.sign('Designed by')}`;
}
/* ================= زر «جرّب»: تجربة نسب خلطة على المواد المحفوظة قصاد حدود التدرج ================= */
/* جدول التدرج من صورة المشروع اللي بعتها محمد (Grading I / II / III) — القيم كما هي في الصورة.
   الشرطة = المنخل مش داخل في حدود الدرجة. خلية برقم واحد = حد أدنى بلا حد أقصى. */
const PROJ_GRADES = {
  I:   { name:'Grading I',   rows:{ '50':[100,null], '25':[55,85], '19':[50,80], '4.75':[30,60], '0.425':[10,25], '0.075':[3,10] } },
  II:  { name:'Grading II',  rows:{ '37.5':[100,null], '25':[70,95], '19':[55,85], '4.75':[30,60], '0.425':[10,25], '0.075':[3,10] } },
  III: { name:'Grading III', rows:{ '25':[100,null], '19':[70,100], '4.75':[35,65], '0.425':[15,25], '0.075':[3,10] } }
};
const PROJ_GRADES_NOTE = 'ملاحظة على الجدول: المار في منخل 0.075 لا يزيد عن المار في منخل 0.425.';

/* المواد المتاحة للتجربة: مكتبة الخامات المحفوظة + خامات الخلطة + خامات تبويب التحليل المنخلي (بأرقام فقط) */
/* اسم المادة المعروض: الاسم اللي محمد كتبه في المنصة زي ما هو، ولو فاضي أو اسم افتراضي (خامة ١ / Aggregate ١)
   يُستعمل اسم مقاس الخامة: الحجم الاسمي الأقصى إن وجد، وإلا أكبر منخل في تحليلها. */
function tryLabel(name, pass, meta){
  const n = String(name == null ? '' : name).trim(), mm = meta || {};
  const generic = !n || /^خامة\s*\d+$/.test(n) || /^خامة جديدة$/.test(n) || /^aggregate\s*\d+$/i.test(n);
  if (!generic) return n;
  if (mm.nmas) return 'مقاس ' + mm.nmas + ' مم';
  const t = { fine:'ركام ناعم', coarse:'ركام خشن', combined:'تدرج مخلوط' }[mm.type];
  const ks = Object.keys(pass || {}).map(k => parseFloat(k)).filter(v => v > 0).sort((a, b) => b - a);
  if (ks.length) return 'مقاس ' + (+ks[0].toPrecision(6)) + ' مم';
  return t || n || 'مادة';
}
function tryCands(){
  const out = [], seen = {};
  const add = (name, pass, src, meta) => {
    const nm = String(name == null ? '' : name).trim();
    if (!nm || seen[nm] || !pass) return;
    if (!Object.keys(pass).some(k => num(pass[k]) != null)) return;
    seen[nm] = 1; out.push({ name:nm, label:tryLabel(nm, pass, meta), pass, src });
  };
  LIB.mats.forEach(m => add(m.name, m.pass, 'مكتبة'));
  S.stock.forEach(s => add(s.name, s.pass, 'خلطة'));
  try { (window.C136_PASSING ? window.C136_PASSING() : []).forEach(m => add(m.name, m.pass, 'C136', { nmas:m.nmas, type:m.type })); } catch (e) {}
  const used = {};
  out.forEach(c => { if (used[c.label]) { used[c.label]++; c.label = c.label + ' (' + used[c.label] + ')'; } else used[c.label] = 1; });
  return out;
}
function tryMat(name){ const n = String(name == null ? '' : name).trim(); return tryCands().find(c => c.name === n) || null; }
function tryActive(){
  return (S.try || []).map((it, i) => ({ it, i, m:tryMat(it.name), pct:num(it.pct) }))
    .filter(x => x.it.on && x.m && x.pct != null && x.pct > 0);
}
function tryInit(){
  if (!Array.isArray(S.try)) S.try = [];
  if (S.try.length) return;
  S.try = tryCands().map(c => ({ name:c.name, pct:'', on:true }));
}
function tryCalc(){
  const act = tryActive(), total = act.reduce((a, x) => a + x.pct, 0);
  const pj = (S.tryGrade && PROJ_GRADES[S.tryGrade]) ? PROJ_GRADES[S.tryGrade] : null;
  const map = new Map();
  const push = (k, sieve, spec) => { if (k && !map.has(k)) map.set(k, { k, sieve, spec:spec || null }); };
  if (pj) Object.keys(pj.rows).forEach(k => push(key(k), k, pj.rows[k]));
  else specRows().rows.forEach(r => push(key(r.sieve), r.sieve, r.spec));
  act.forEach(x => Object.keys(x.m.pass || {}).forEach(k0 => push(key(k0), k0)));
  const rows = [...map.values()].sort((a, b) => parseFloat(b.k) - parseFloat(a.k)).map(r => {
    const cells = act.map(x => { const e = Object.entries(x.m.pass || {}).find(([ek]) => key(ek) === r.k); return e ? num(e[1]) : null; });
    const miss = act.filter((x, i) => cells[i] == null).map(x => (x.m && x.m.label) || x.it.name);
    const comb = (total > 0 && !miss.length) ? cells.reduce((a, v, i) => a + v * act[i].pct / total, 0) : null;
    const lim = r.spec ? { lo:r.spec[0], hi:r.spec[1] } : (pj ? null : specFor({ k:r.k, sieve:r.sieve }));
    let st = '-';
    if (comb != null && lim && (lim.lo != null || lim.hi != null))
      st = ((lim.lo == null || comb >= lim.lo - 1e-9) && (lim.hi == null || comb <= lim.hi + 1e-9)) ? 'in' : 'out';
    return { r, cells, miss, comb, lim, st };
  });
  return { act, total, rows, pj };
}
let tryChart = null;
function tryResults(){
  const host = g('ds_tryres'); if (!host) return;
  const { act, total, rows, pj } = tryCalc();
  if (!act.length) { host.innerHTML = '<div class="a-note">أدخل نسبة لكل مادة مشمولة في التجربة.</div>'; if (tryChart) { tryChart.destroy(); tryChart = null; } return; }
  const off = Math.abs(total - 100) > 1e-6;
  const inN = rows.filter(r => r.st === 'in').length, outN = rows.filter(r => r.st === 'out').length;
  const head = `<tr><th>المنخل (مم)</th>${act.map(x => `<th class="try-matcol">${esc((x.m && x.m.label) || x.it.name)}<br><span class="a-note">${esc(x.it.pct)}%</span></th>`).join('')}<th>% مار مجمّع</th><th>أدنى</th><th>أقصى</th><th>الحالة</th></tr>`;
  const body = rows.map(r => {
    const cls = r.st === 'in' ? 'try-in' : (r.st === 'out' ? 'try-out' : (r.miss.length ? 'try-gap' : ''));
    const stTxt = r.st === 'in' ? 'داخل الحد' : (r.st === 'out' ? 'خارج الحد'
      : (r.miss.length ? `ناقص: ${esc(r.miss.join('، '))}` : '—'));
    return `<tr><td>${esc(r.r.sieve)}</td>${r.cells.map(v => `<td class="try-matcol">${v == null ? '-' : v.toFixed(1)}</td>`).join('')}
      <td class="${cls}">${r.comb != null ? r.comb.toFixed(1) : '-'}</td><td>${r.lim && r.lim.lo != null ? r.lim.lo : '-'}</td><td>${r.lim && r.lim.hi != null ? r.lim.hi : '-'}</td><td class="${cls}">${stTxt}</td></tr>`;
  }).join('');
  const p425 = rows.find(r => Math.abs(parseFloat(r.r.k) - 0.425) < 1e-9), p075 = rows.find(r => Math.abs(parseFloat(r.r.k) - 0.075) < 1e-9);
  const note075 = (p425 && p075 && p425.comb != null && p075.comb != null && p075.comb > p425.comb + 1e-9)
    ? `<div class="a-warn">المار في 0.075 مم (${p075.comb.toFixed(1)}%) أكبر من المار في 0.425 مم (${p425.comb.toFixed(1)}%) — مخالف لملاحظة الجدول.</div>` : '';
  host.innerHTML = `<div class="a-grid mb-2"><div class="calc" style="padding:6px;border-radius:8px"><div class="a-note">مجموع النسب</div><b>${total.toFixed(2)}%</b></div>
    <div class="calc" style="padding:6px;border-radius:8px"><div class="a-note">مناخل داخل الحد</div><b>${inN}</b></div>
    <div class="calc" style="padding:6px;border-radius:8px"><div class="a-note">مناخل خارج الحد</div><b>${outN}</b></div></div>
   ${off ? `<div class="a-warn">مجموع النسب ${total.toFixed(2)}% لا يساوي 100% — حُسب الناتج بالتناسب على إجمالي ${total.toFixed(2)}%.</div>` : ''}
   ${note075}
   <div class="table-wrap" style="overflow-x:auto"><table class="a-tbl elk-wide"><thead>${head}</thead><tbody>${body}</tbody></table></div>
   <div class="a-note">الحدود: ${pj ? esc(pj.name) + ' — جدول صورة المشروع' : (S.gradingKey ? 'التدرج المختار في التبويب' : 'لا حدود مختارة')}. ${pj ? PROJ_GRADES_NOTE : ''}</div>
   <div class="a-note">الرسم: منحنى لكل مادة بلونها، والمنحنى المجمّع خط تخين، وخطي الحدود متقطّعين. اضغط على أي اسم في مفتاح الرسم لإخفاء منحناه أو إرجاعه.</div>`;
  const cv = g('ds_trych');
  if (cv && typeof Chart !== 'undefined') {
    if (tryChart) tryChart.destroy();
    /* منحنى لكل مادة على حدة + المنحنى المجمّع (خط تخين) + خطي الحدود. المفتاح فوق الرسم يخفي أي منحنى ويرجّعه،
       والمادة اللي تتشال علامة صحها بتخرج من act فتختفي من الرسم والجدول معًا. */
    const MCOL = ['#1f77b4', '#2ca02c', '#ff7f0e', '#9467bd', '#8c564b', '#17becf', '#bcbd22', '#e377c2', '#7f7f7f', '#a55194', '#1b9e77', '#d95f02', '#7570b3', '#e7298a', '#66a61e'];
    const passOf = (m, k) => { const e = Object.entries(m.pass || {}).find(([ek]) => key(ek) === k); return e ? num(e[1]) : null; };
    /* كل مادة مشمولة تترسم حتى لو نسبة الخلط لسه فاضية: المنحنى بتاع تدرجها مش محتاج النسبة.
       النسبة تظهر في اسم المنحنى لو موجودة، والمنحنى المجمّع وحده هو اللي بيتحسب من النسب. */
    const PSHAPE = ['circle', 'triangle', 'rect', 'rectRot', 'star', 'crossRot', 'dash', 'line'];
    const shown = (S.try || []).map((it, i) => ({ it, i, m:tryMat(it.name) })).filter(x => x.it.on && x.m && Object.keys(x.m.pass || {}).length);
    const matSets = shown.map((x, i) => ({
      label: ((x.m && x.m.label) || x.it.name) + (num(x.it.pct) != null && num(x.it.pct) > 0 ? ' ' + x.it.pct + '%' : ''),
      data: rows.map(r => { const v = passOf(x.m, r.r.k); return v == null ? null : { x:parseFloat(r.r.k), y:v }; }).filter(Boolean),
      borderColor: MCOL[i % MCOL.length], backgroundColor: MCOL[i % MCOL.length], pointStyle: PSHAPE[i % PSHAPE.length],
      borderWidth: 1.5, pointRadius: 3, pointHoverRadius: 5, tension: 0, spanGaps: true }));
    const pts = rows.filter(r => r.comb != null).map(r => ({ x:parseFloat(r.r.k), y:r.comb }));
    const lo = rows.filter(r => r.lim && r.lim.lo != null).map(r => ({ x:parseFloat(r.r.k), y:r.lim.lo }));
    const hi = rows.filter(r => r.lim && r.lim.hi != null).map(r => ({ x:parseFloat(r.r.k), y:r.lim.hi }));
    const narrow = (cv.clientWidth || cv.parentElement && cv.parentElement.clientWidth || 0) < 560;
    tryChart = new Chart(cv, { type:'line', data:{ datasets: matSets.concat([
      { label:T('% مار مجمّع'), data:pts, borderColor:'#2f4b75', backgroundColor:'#2f4b75', borderWidth:4, pointRadius:3, tension:0 },
      { label:T('أدنى'), data:lo, borderColor:'#c0392b', borderDash:[5,4], borderWidth:1.5, pointRadius:0 },
      { label:T('أقصى'), data:hi, borderColor:'#c0392b', borderDash:[5,4], borderWidth:1.5, pointRadius:0 } ]) },
      options:{ animation:false, maintainAspectRatio:false, parsing:false,
        plugins:{ legend:{ display:true, position: shown.length > 6 ? 'bottom' : 'top', labels:{ boxWidth:14, boxHeight:3, font:{ size: shown.length > 7 ? 9 : 10 }, usePointStyle:true, pointStyle:'line', padding: shown.length > 7 ? 6 : 8 } },
          tooltip:{ callbacks:{ label:c2 => c2.dataset.label + ': ' + (c2.parsed.y == null ? '-' : (+c2.parsed.y).toFixed(1)) + '%' } } },
        scales:{ x:{ type:'logarithmic', title:{ display:true, text:T('فتحة المنخل (مم) — مقياس لوغاريتمي') }, afterBuildTicks:ax => { ax.ticks = rows.map(r => ({ value:parseFloat(r.r.k) })); },
            ticks:{ autoSkip:true, maxRotation:narrow ? 60 : 0, minRotation:narrow ? 60 : 0, font:{ size:narrow ? 8 : 9 }, callback:v => String(v) } },
          y:{ min:0, max:100, title:{ display:true, text:T('% مار') } } } } });
  }
}
/* مواد في تبويب «التدرج لكل خامة» (C136) لسه مش داخلة التجربة — تقول للمستخدم السبب بدل ما القايمة تطلع فاضية */
function tryPendingNote(){
  let info = [];
  try { info = window.C136_INFO ? window.C136_INFO() : []; } catch (e) { info = []; }
  const pend = info.filter(x => !x.ready && x.hasData);
  const ready = info.filter(x => x.ready).length;
  if (!info.length) return '<div class="a-warn">مفيش مواد في تبويب «التدرج لكل خامة» (C136). أدخل تدرج كل خامة هناك، وبعدها اضغط «تحديث قائمة المواد».</div>';
  if (!pend.length) return '';
  return '<div class="a-warn">مواد في تبويب «التدرج لكل خامة» (C136) لسه مش داخلة التجربة: ' +
    pend.map(x => esc(x.name || 'بدون اسم') + ' (' + esc(x.why) + ')').join('، ') +
    '. كمّلها في تبويب C136 ثم اضغط «تحديث قائمة المواد».</div>';
}
function tryRender(){
  const host = g('ds_try'); if (!host) return;
  tryInit();
  const btn = g('ds_trybtn'); if (btn) btn.textContent = S.tryOpen ? 'إخفاء التجربة' : 'جرّب';
  if (!S.tryOpen) { host.innerHTML = ''; if (tryChart) { tryChart.destroy(); tryChart = null; } return; }
  const cs = tryCands();
  const rowsH = (S.try || []).map((it, i) => {
    const ok = !!tryMat(it.name);
    const opts = cs.map(c => `<option value="${esc(c.name)}"${c.name === it.name ? ' selected' : ''}>${esc(c.label)} — ${esc(c.src)}</option>`).join('');
    return `<tr style="${it.on ? '' : 'opacity:.45'}">
      <td><input type="checkbox" ${it.on ? 'checked' : ''} onchange="DESIGN.tryOn(${i},this.checked)" title="مشمولة في الحساب"></td>
      <td><select class="try-sel" onchange="DESIGN.tryName(${i},this.value)">${ok ? '' : `<option value="${esc(it.name)}" selected>${esc(it.name)} (غير موجودة)</option>`}${opts}</select></td>
      <td><input type="number" step="any" min="0" style="width:80px" value="${esc(it.pct)}" oninput="DESIGN.tryPct(${i},this.value)" placeholder="%"></td>
      <td><button class="tb-btn warn" onclick="DESIGN.tryDel(${i})" title="استبعاد من التجربة فقط">×</button></td></tr>`;
  }).join('');
  const gradeOpts = `<option value=""${!S.tryGrade ? ' selected' : ''}>حدود التدرج المختار فوق${S.gradingKey ? ' (' + esc(RE.gradingLabel(current())) + ')' : ''}</option>`
    + Object.entries(PROJ_GRADES).map(([k, v]) => `<option value="${k}"${S.tryGrade === k ? ' selected' : ''}>${v.name} — جدول صورة المشروع</option>`).join('');
  host.innerHTML = `<div class="a-grid mb-2"><div><label>حدود التدرج للمقارنة</label><select onchange="DESIGN.tryGrade(this.value)">${gradeOpts}</select>
     <div class="a-note">${S.tryGrade ? PROJ_GRADES_NOTE : (S.gradingKey ? 'الحدود من التدرج المختار في التبويب.' : 'اختر حدود التدرج فوق، أو اختر درجة من جدول المشروع.')}</div></div></div>
   <div class="table-wrap" style="overflow-x:auto"><table class="a-tbl elk-wide"><thead><tr><th>مشمولة</th><th>المادة</th><th>النسبة %</th><th></th></tr></thead><tbody>${rowsH || '<tr><td colspan="4" class="a-note">لا توجد مواد بأرقام. أدخل الخامات في «التدرج لكل خامة» أعلاه أو في مكتبة الخامات.</td></tr>'}</tbody></table></div>
   ${tryPendingNote()}
   <div id="ds_tryres" style="margin-top:10px"></div>
   <div style="height:340px;margin-top:10px"><canvas id="ds_trych"></canvas></div>`;
  tryResults();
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

/* ---- العينات التجريبية بنسب AC% متعددة + منحنيات مارشال + OBC (من القديم؛ المعادلات بمصادرها، بدون حدود قبول بلا مصدر) ---- */
const EQ = window.ASPH_MARSHALL && window.ASPH_MARSHALL.eq, D41 = window.ASPH_D2041;
const newTrial = () => ({ pb:'', stab:'', flow:'', gmm:[{a:'',b:'',c:''},{a:'',b:'',c:''}], gmb:[{a:'',b:'',c:''},{a:'',b:'',c:''},{a:'',b:'',c:''}] });
const avgOf = a => { const v = a.filter(x=>x!=null&&isFinite(x)); return v.length ? v.reduce((p,q)=>p+q,0)/v.length : null; };

function niceStep(r){ const e=Math.pow(10,Math.floor(Math.log10(r))), m=r/e; return (m<=1.5?1:m<=3?2:m<=7?5:10)*e; }
function gSvg(pts,key,col,dec,guide,ylab){
  const W=320,H=215,L=50,R=14,T0=12,B=36, d=pts.filter(q=>q[key]!=null&&isFinite(q[key]));
  let h=`<svg viewBox="0 0 ${W} ${H}" width="100%" xmlns="http://www.w3.org/2000/svg" style="display:block;max-width:100%"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
  if (!d.length) return h+`<rect x="${L}" y="${T0}" width="${W-L-R}" height="${H-T0-B}" fill="#fff" stroke="#000" stroke-width="1.2"/></svg>`;
  const xs=d.map(q=>q.pb), ys=d.map(q=>q[key]);
  let x0=Math.floor(Math.min(...xs)*2)/2, x1=Math.ceil(Math.max(...xs)*2)/2; if (x1<=x0) x1=x0+0.5;
  let y0=Math.min(...ys), y1=Math.max(...ys); if (y1-y0<1e-9){ y0-=0.5; y1+=0.5; }
  const st=niceStep((y1-y0)*1.2/5); y0=Math.floor((y0-(y1-y0)*0.08)/st)*st; y1=Math.ceil((y1+(y1-y0)*0.08)/st)*st;
  const X=v=>L+(v-x0)/(x1-x0)*(W-L-R), Y=v=>T0+(1-(v-y0)/(y1-y0))*(H-T0-B), yd=st<1?(st<0.1?3:2):0;
  for (let v=x0; v<=x1+1e-9; v+=0.1){ const maj=Math.abs(v*2-Math.round(v*2))<1e-6; h+=`<line x1="${X(v).toFixed(1)}" y1="${T0}" x2="${X(v).toFixed(1)}" y2="${H-B}" stroke="${maj?'#8a8a8a':'#d6d6d6'}" stroke-width="${maj?.7:.4}"/>`; if (maj) h+=`<text x="${X(v).toFixed(1)}" y="${H-B+13}" font-size="10" fill="#000" text-anchor="middle">${v.toFixed(1)}</text>`; }
  for (let v=y0; v<=y1+st*1e-6; v+=st/2){ const maj=Math.abs(v/st-Math.round(v/st))<1e-6; h+=`<line x1="${L}" y1="${Y(v).toFixed(1)}" x2="${W-R}" y2="${Y(v).toFixed(1)}" stroke="${maj?'#8a8a8a':'#d6d6d6'}" stroke-width="${maj?.7:.4}"/>`; if (maj) h+=`<text x="${L-4}" y="${(Y(v)+3.5).toFixed(1)}" font-size="10" fill="#000" text-anchor="end">${v.toFixed(Math.max(yd,dec>yd&&st<1?dec:yd))}</text>`; }
  h+=`<rect x="${L}" y="${T0}" width="${W-L-R}" height="${H-T0-B}" fill="none" stroke="#000" stroke-width="1.3"/>`;
  if (guide && guide.x!=null && guide.x>=x0 && guide.x<=x1) { h+=`<line x1="${X(guide.x).toFixed(1)}" y1="${T0}" x2="${X(guide.x).toFixed(1)}" y2="${H-B}" stroke="#c40000" stroke-width="1.2" stroke-dasharray="5 3"/>`;
    if (guide.y!=null && guide.y>=y0 && guide.y<=y1) h+=`<line x1="${L}" y1="${Y(guide.y).toFixed(1)}" x2="${X(guide.x).toFixed(1)}" y2="${Y(guide.y).toFixed(1)}" stroke="#c40000" stroke-width="1.2" stroke-dasharray="5 3"/>`;
    h+=`<text x="${(X(guide.x)+3).toFixed(1)}" y="${T0+10}" font-size="9" font-weight="700" fill="#c40000">${guide.lab||'OAC'} ${guide.x.toFixed(2)}</text>`; }
  h+=`<polyline fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" points="${d.map(q=>X(q.pb).toFixed(1)+','+Y(q[key]).toFixed(1)).join(' ')}"/>`+d.map(q=>`<circle cx="${X(q.pb).toFixed(1)}" cy="${Y(q[key]).toFixed(1)}" r="3.6" fill="#000"/>`).join('');
  h+=`<text x="${((L+W-R)/2)}" y="${H-5}" font-size="10.5" font-weight="700" fill="#000" text-anchor="middle">Asphalt Content, %</text>`;
  if (ylab) h+=`<text transform="translate(11 ${(T0+H-B)/2}) rotate(-90)" font-size="10" font-weight="700" fill="#000" text-anchor="middle">${ylab}</text>`;
  return h+`</svg>`;
}
function graphReport(){
  const el=g('ds_rpt2'); if (!el) return; const pts=trialPoints();
  const defs=[['Bulk Specific Gravity, Gmb','gmb','#000',3,'Gmb'],['Voids in Mineral Aggregate, VMA %','vma','#000',2,'VMA, %'],['Air Voids, Va %','va','#000',2,'Va, %'],['Voids Filled with Asphalt, VFA %','vfa','#000',1,'VFA, %'],['Marshall Stability (kg)','stab','#000',0,'Stability, kg'],['Flow (mm)','flow','#000',2,'Flow, mm']];
  const oc=oacCalc(pts); const cell=([t,k,c,dec,yl])=>{ const d=pts.filter(q=>q[k]!=null&&isFinite(q[k]));
    return `<div class="gr-cell"><div class="gr-t">${t}</div><table class="a-tbl gr-tb"><tbody><tr><th>AC %</th>${d.map(q=>`<td>${f2(q.pb,2)}</td>`).join('')}</tr><tr><th>Value</th>${d.map(q=>`<td>${f2(q[k],dec)}</td>`).join('')}</tr></tbody></table>${gSvg(pts,k,c,dec,oc.oac!=null?{x:oc.oac,y:interp(pts,k,oc.oac),lab:'OAC'}:null,yl)}</div>`; };
  const tv=num(S.tvaPct), pbD=peakPb(pts,'gmb'), pbS=peakPb(pts,'stab'), pbV=tv!=null?targetPb(pts,'va',tv):null;
  const av=[pbD,pbS,pbV].filter(v=>v!=null); const avg=av.length===3?av.reduce((a,b)=>a+b,0)/3:null;
  el.innerHTML=`<h2>Marshall Mix Design Graphs</h2>
   <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Sample: ${esc(S.sample)||'-'}</div><div>Date: ${esc(S.date)||'-'}</div></div>
   <div class="gr-grid">${defs.map(cell).join('')}</div>
   <div class="gr-rec"><b>Recommended Asphalt % of Mix from Inspection of Curves</b>
    <table class="a-tbl"><tbody><tr><td>Maximum density (Gmb peak)</td><td>${f2(pbD)}</td></tr><tr><td>Maximum stability</td><td>${f2(pbS)}</td></tr><tr><td>Va at target ${tv!=null?esc(S.tvaPct)+'%':'(not entered)'}</td><td>${f2(pbV)}</td></tr><tr><td><b>Average of the three</b></td><td><b>${f2(avg)}</b></td></tr></tbody></table></div>
   ${RE.sign('Designed by')}`;
}

function oacCalc(pts){ const tv=num(S.tvaPct), pbD=peakPb(pts,'gmb'), pbS=peakPb(pts,'stab'), pbV=tv!=null?targetPb(pts,'va',tv):null;
  const av=[pbD,pbS,pbV].filter(v=>v!=null), avg=av.length===3?av.reduce((a,b)=>a+b,0)/3:null, man=num(S.obc);
  const oac = man!=null ? man : avg; return { oac, src: man!=null ? 'selected by the user' : (avg!=null ? 'average of max density, max stability and target Va' : ''), pbD, pbS, pbV, avg }; }
function oacReport(){
  const el=g('ds_rpt3'); if (!el) return; const pts=trialPoints(), o=oacCalc(pts), gm=o.oac!=null?interp(pts,'gmm',o.oac):null;
  const d=pts.filter(q=>q.gmm!=null&&isFinite(q.gmm));
  el.innerHTML=`<h2>Calibration Chart: Maximum Specific Gravity (Gmm) vs Asphalt Content</h2>
   <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Sample: ${esc(S.sample)||'-'}</div><div>Date: ${esc(S.date)||'-'}</div></div>
   <div class="gr-oac"><table class="a-tbl gr-oact"><thead><tr><th>AC %</th><th>Gmm</th></tr></thead><tbody>${d.map(q=>`<tr><td>${f2(q.pb,2)}</td><td>${f2(q.gmm,3)}</td></tr>`).join('')||'<tr><td>-</td><td>-</td></tr>'}</tbody></table>
   <table class="a-tbl gr-oact"><tbody><tr><th>OAC %</th><td><b>${f2(o.oac)}</b></td></tr><tr><th>Gmm at OAC</th><td><b>${f2(gm,3)}</b></td></tr></tbody></table>
   <div class="a-src">${o.src?'OAC: '+o.src+'.':'OAC: not available (enter data or select a value).'}</div></div>
   <div style="max-width:560px;margin:10px auto">${gSvg(pts,'gmm','#000',3,{x:o.oac,y:gm,lab:'OAC'},'Gmm')}</div>
   ${RE.sign('Designed by')}`;
}
function trialCalc(t){
  const gmmI = t.gmm.map(r => { const A=num(r.a),B=num(r.b),C=num(r.c); if (A==null||B==null||C==null) return null; const d = A-(C-B); return d>0 ? A/d : null; });
  const gmbI = t.gmb.map(r => { const A=num(r.a),B=num(r.b),C=num(r.c); if (A==null||B==null||C==null) return null; return B-C>0 ? A/(B-C) : null; });
  const gmm = avgOf(gmmI), gmb = avgOf(gmbI), pb = num(t.pb), Gsb = num(S.gsb), Gb = num(S.gb), o = { gmmI, gmbI, gmm, gmb, pb };
  if (gmm!=null) o.gmm = gmm;
  if (gmm!=null && gmb!=null) o.va = 100 * (gmm - gmb) / gmm;
  if (gmb!=null) o.uw = gmb * 1000;
  if (gmb!=null && pb!=null && Gsb!=null) { o.vma = 100 - gmb*(100-pb)/Gsb; if (o.va!=null && o.vma) o.vfa = 100*(o.vma-o.va)/o.vma; }
  if (pb!=null && gmm!=null && Gb!=null) { const den = 100/gmm - pb/Gb; if (den>0) o.gse = (100-pb)/den; }
  if (o.gse!=null && Gsb!=null) o.pbe = pb - (Gb*(100-pb))*(o.gse-Gsb)/(Gsb*o.gse);
  o.stab = num(t.stab); o.flow = num(t.flow); return o;
}
function trialPoints(){ return S.trials.map(trialCalc).filter(o=>o.pb!=null).sort((a,b)=>a.pb-b.pb); }
function interp(pts, key, x){ const p = pts.filter(q=>q[key]!=null&&isFinite(q[key]));
  for (let i=0;i<p.length-1;i++){ const a=p[i], b=p[i+1]; if (a.pb!==b.pb && x>=Math.min(a.pb,b.pb) && x<=Math.max(a.pb,b.pb)) return a[key] + (x-a.pb)/(b.pb-a.pb)*(b[key]-a[key]); } return null; }
function peakPb(pts, key){ const p = pts.filter(q=>q[key]!=null&&isFinite(q[key])); if (!p.length) return null; let m=0; p.forEach((q,i)=>{ if (q[key]>p[m][key]) m=i; });
  if (m===0||m===p.length-1) return p[m].pb; const a=p[m-1], b=p[m], c=p[m+1];
  const den=(b.pb-a.pb)*(b[key]-c[key])-(b.pb-c.pb)*(b[key]-a[key]); if (!den) return b.pb;
  const v = b.pb - 0.5*(Math.pow(b.pb-a.pb,2)*(b[key]-c[key]) - Math.pow(b.pb-c.pb,2)*(b[key]-a[key]))/den; return (isNaN(v)||v<a.pb||v>c.pb) ? b.pb : v; }
function targetPb(pts, key, tv){ for (let i=0;i<pts.length-1;i++){ const a=pts[i], b=pts[i+1]; if (a[key]==null||b[key]==null) continue;
  if ((a[key]-tv)*(b[key]-tv)<=0 && a[key]!==b[key]) return a.pb + (tv-a[key])/(b[key]-a[key])*(b.pb-a.pb); } return null; }
const f2 = (v,d) => v==null||!isFinite(v) ? '-' : v.toFixed(d==null?2:d);
function sub(ti, kind, rows, heads, eqTxt, nm){
  return `<div class="trial-sub"><h4>${nm}</h4><div class="a-src"><bdi dir="ltr">${eqTxt}</bdi></div><table class="a-tbl"><thead><tr><th>م</th>${heads.map(h=>`<th>${h}</th>`).join('')}<th>${kind==='gmm'?'Gmm':'Gmb'}</th><th></th></tr></thead><tbody>
  ${rows.map((r,ri)=>`<tr><td>${ri+1}</td>${['a','b','c'].map(k=>`<td><input type="number" step="any" value="${esc(r[k])}" oninput="DESIGN.tr(${ti},'${kind}',${ri},'${k}',this.value)"></td>`).join('')}<td class="calc" id="trc_${kind}_${ti}_${ri}">-</td><td><button class="tb-btn warn" onclick="DESIGN.trDelS(${ti},'${kind}',${ri})">×</button></td></tr>`).join('')}
  </tbody></table><button class="tb-btn" onclick="DESIGN.trAddS(${ti},'${kind}')">+ ${kind==='gmm'?'إضافة عينة Gmm':'إضافة قالب'}</button></div>`;
}
function sum(){
  const el = g('ds_sum'); if (!el) return;
  const en = window.I18N && I18N.lang==='en';
  let d2 = null, gm = null, gpb = null, ms = [];
  try { d2 = window.D2172_DATA ? D2172_DATA() : null; } catch(e){}
  try { gm = window.GMM_FINAL ? GMM_FINAL() : null; gpb = window.GMM_PB ? GMM_PB() : null; } catch(e){}
  try { ms = (window.MARSHALL_PULL ? MARSHALL_PULL() : []).filter(x=>x.cond!=='soak'); } catch(e){}
  const v = (x,n) => (x==null || !isFinite(x)) ? '-' : (+x).toFixed(n);
  const oac = d2 ? num(d2.S.oac) : null, tol = d2 ? num(d2.S.oacTol) : null, pbm = d2 && d2.c ? d2.c.pb : null;
  const tot = S.stock.reduce((a,t)=>a+(num(t.pct)||0),0);
  const pts = trialPoints(), oc = oacCalc(pts);
  const go = (t,l) => `<button class="tb-btn no-print" onclick="switchTab('${t}')">${l}</button>`;
  const row = (src,lab,val,tab) => `<tr><td>${src}</td><td>${lab}</td><td class="calc" dir="ltr">${val}</td><td class="no-print">${go(tab,'فتح التبويب')}</td></tr>`;
  el.innerHTML = `<h3 class="text-lg font-bold mb-2">الملخص المسحوب من التبويبات الأخرى</h3>
   <div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>المصدر</th><th>القيمة</th><th>النتيجة</th><th class="no-print"></th></tr></thead><tbody>
   ${row('الاستخلاص (D2172)','OAC التصميمي % (± التسامح)', oac!=null ? v(oac,2)+(tol!=null?' ± '+v(tol,2):'') : '-','D2172')}
   ${row('الاستخلاص (D2172)','Pb المستخلص % (المحسوب)', v(pbm,2),'D2172')}
   ${(window.MR&&MR.all&&MR.all('Gmm').length>1) ? MR.all('Gmm').map(q=>row('Gmm (D2041)',(en?'Gmm at Pb = ':'Gmm عند Pb = ')+(q.pb!=null?q.pb:'-')+'%', v(q.val,3),'Gmm')).join('') : row('Gmm (D2041)','Gmm المحسوب'+(gpb!=null?' (عند Pb = '+gpb+'%)':''), v(gm,3),'Gmm')}
   ${(window.MR&&MR.all&&MR.all('D2172').length>1) ? MR.all('D2172').map(q=>row('الاستخلاص (D2172)',(en?'Extracted Pb % (record '+(q.i+1)+')':'Pb المستخلص % (سجل '+(q.i+1)+')'), v(q.val,2),'D2172')).join('') : ''}
   ${row('مارشال','عدد مجموعات Pb المسحوبة', ms.length ? ms.length+' ('+ms.map(x=>x.pb).join(' / ')+' %)' : '-','Marshall')}
   ${row('التدرج المجمع','عدد الركام / مجموع نسب الخلط', S.stock.length ? S.stock.length+' / '+tot.toFixed(1)+' %' : '-','Comb')}
   <tr><td>هذا التبويب</td><td>OBC / OAC المحسوب من منحنيات مارشال</td><td class="calc" dir="ltr">${v(oc.oac,2)}</td><td class="no-print"></td></tr>
   </tbody></table></div>
   <div class="a-note mt-2">القيم أعلاه تُقرأ من التبويبات مباشرة ولا تُدخل هنا. القيمة الناقصة تظهر بشرطة حتى تُدخل في تبويبها. عينات Marshall تُسحب تلقائيًا عند فتح التبويب لو كان فاضي، وزر السحب في الأسفل يحدّثها.</div>`;
}
function trialsRender(){
  const host = g('ds_trials_box'); if (!host) return;
  const D = (D41&&D41.eq&&D41.eq.bowlWater) || {src:'',text:''};
  host.innerHTML = `<h3 class="text-lg font-bold mb-2">2. العينات التجريبية بنسب أسفلت مختلفة (AC%)</h3>
  <p class="a-note">المعادلات من دليل MOT ملحق أ وD2041 وD2726 كما في تبويب مارشال. لا حدود قبول هنا بدون مصدر: قارن النتائج بحدود تبويب مارشال.</p>
  <div class="a-grid mb-3"><div><label>Gsb (الوزن النوعي الكلي للركام)</label><input type="number" step="any" value="${esc(S.gsb)}" oninput="DESIGN.tset('gsb',this.value)"></div>
   <div><label>Gb (الوزن النوعي للبيتومين)</label><input type="number" step="any" value="${esc(S.gb)}" oninput="DESIGN.tset('gb',this.value)"></div>
   <div><label>Va المستهدف % (إدخال المستخدم)</label><input type="number" step="any" value="${esc(S.tvaPct)}" oninput="DESIGN.tset('tvaPct',this.value)"></div></div>
  <div class="no-print mb-2"><button class="tb-btn" onclick="DESIGN.trAdd()">+ عينة AC% جديدة</button> <button class="tb-btn" onclick="DESIGN.pullMarshall()">سحب من تبويب مارشال (Pb والثبات والانسياب وقوالب Gmb)</button></div>
  ${S.trials.map((t,ti)=>`<div class="trial-card"><div class="a-grid mb-2"><div><label>عينة نسبة بيتومين #${ti+1}: AC% (Pb)</label><input type="number" step="any" value="${esc(t.pb)}" oninput="DESIGN.tr(${ti},'pb',0,'',this.value)"></div>
    <div><label>الثبات (كجم)</label><input type="number" step="any" value="${esc(t.stab)}" oninput="DESIGN.tr(${ti},'stab',0,'',this.value)"></div>
    <div><label>الانسياب (مم)</label><input type="number" step="any" value="${esc(t.flow)}" oninput="DESIGN.tr(${ti},'flow',0,'',this.value)"></div>
    <div style="align-self:end"><button class="tb-btn warn" onclick="DESIGN.trDel(${ti})">حذف العينة</button></div></div>
   <div class="a-grid" style="grid-template-columns:1fr 1fr">${sub(ti,'gmm',t.gmm,['A (جم)','B (جم)','C (جم)'],'Gmm = A / (A − (C − B)) — '+D.src,'بيانات Gmm الخام (ASTM D2041)')}
   ${sub(ti,'gmb',t.gmb,['جاف A (جم)','SSD B (جم)','في الماء C (جم)'],'Gmb = A / (B − C) — D2726 معادلة 1','بيانات Gmb الخام (D6926 / D6927)')}</div>
   <div class="a-grid mt-2" id="trres_${ti}"></div></div>`).join('')}
  <h3 class="text-lg font-bold mt-4 mb-2">منحنيات تصميم مارشال (مقابل AC%)</h3>
  <div class="a-grid" style="grid-template-columns:repeat(2,1fr)">${['UW','Stab','Flow','Va','Vma','Vfa'].map(k=>`<div style="height:260px"><canvas id="chart${k}"></canvas></div>`).join('')}</div>
  <h3 class="text-lg font-bold mt-4 mb-2">3. تحديد نسبة البيتومين المثلى (OBC)</h3><div id="ds_obc"></div>`;
  trialsCalc();
}
let curveCharts = {};
function trialsCalc(){
  const pts = trialPoints(); try{ graphReport(); oacReport(); }catch(e){}
  S.trials.forEach((t,ti)=>{ const o = trialCalc(t);
    o.gmmI.forEach((v,ri)=>{ const e=g(`trc_gmm_${ti}_${ri}`); if(e) e.textContent=f2(v,3); }); o.gmbI.forEach((v,ri)=>{ const e=g(`trc_gmb_${ti}_${ri}`); if(e) e.textContent=f2(v,3); });
    const r = g('trres_'+ti); if (r) r.innerHTML = (o.gmm==null ? `<div class="a-warn" style="grid-column:1/-1">بدون قياس Gmm لهذه النسبة: Va وVFA وPbe غير محسوبة ولا تدخل في المنحنيات أو OBC (VMA يُحسب طبيعي لأنه لا يحتاج Gmm). أدخل قراءات Gmm المقيسة لهذه النسبة تحديدًا (D2041).</div>` : '') + [['Gmm',f2(o.gmm,3)],['Gmb',f2(o.gmb,3)],['Va %',f2(o.va)],['VMA %',f2(o.vma)],['VFA %',f2(o.vfa)],['الوزن الحجمي كجم/م³',f2(o.uw,1)]].map(([a,b])=>`<div class="calc" style="padding:6px;border-radius:8px"><div class="a-note">${a}</div><b>${b}</b></div>`).join(''); });
  const pbStab = peakPb(pts,'stab'), pbUw = peakPb(pts,'uw'), tv = num(S.tvaPct), pbVa = tv!=null ? targetPb(pts,'va',tv) : null;
  const obc = num(S.obc);
  const defs = [['chartUW',T('الوزن الحجمي (Gmb×1000)'),'uw',T('كجم/م³'),'#4caf50'],['chartStab',T('الثبات'),'stab',T('كجم'),'#ef5350'],['chartFlow',T('الانسياب'),'flow',T('مم'),'#ffca28'],['chartVa',T('الفراغات الهوائية Va'),'va','%','#64b5f6'],['chartVma','VMA','vma','%','#ba68c8'],['chartVfa','VFA','vfa','%','#4dd0e1']];
  if (typeof Chart!=='undefined') defs.forEach(([id,lb,k,un,col])=>{ const cv=g(id); if(!cv) return; if (curveCharts[id]) curveCharts[id].destroy();
    const d = pts.filter(p=>p[k]!=null&&isFinite(p[k])).map(p=>({x:p.pb,y:p[k]})), ys = d.map(q=>q.y), lo = ys.length?Math.min(...ys):0, hi = ys.length?Math.max(...ys):1, pad=(hi-lo)*0.15||1;
    const ds=[{label:lb,data:d,borderColor:col,backgroundColor:col,tension:0.3,pointRadius:4}]; if (obc!=null) ds.push({label:'OBC',data:[{x:obc,y:lo-pad},{x:obc,y:hi+pad}],borderColor:'#ff5252',borderDash:[6,4],pointRadius:0});
    curveCharts[id] = new Chart(cv,{type:'line',data:{datasets:ds},options:{animation:false,maintainAspectRatio:false,scales:{x:{type:'linear',title:{display:true,text:'AC % (Pb)'}},y:{min:lo-pad,max:hi+pad,title:{display:true,text:un}}},plugins:{legend:{display:false},title:{display:true,text:lb}}}}); });
  const at = k => obc!=null ? interp(pts,k,obc) : null;
  const ob = g('ds_obc'); if (ob) ob.innerHTML = `<p class="a-note">قراءات من المنحنيات (قيم محسوبة من مدخلاتك وليست حدود مواصفة): Pb عند ذروة الثبات، Pb عند ذروة الوزن الحجمي، Pb عند Va المستهدف. طريقة المتوسط بينهم من المنصة القديمة ولم تُرفق لها مصدر في الدليل، لذلك OBC النهائي مدخل من المستخدم.</p>
   <div class="a-grid"><div class="calc" style="padding:6px;border-radius:8px"><div class="a-note">Pb عند ذروة الثبات</div><b>${f2(pbStab)}</b></div><div class="calc" style="padding:6px;border-radius:8px"><div class="a-note">Pb عند ذروة الوزن الحجمي</div><b>${f2(pbUw)}</b></div><div class="calc" style="padding:6px;border-radius:8px"><div class="a-note">Pb عند Va المستهدف</div><b>${pbVa==null?'-':f2(pbVa)}</b></div>
   <div><label>OBC المختار % (إدخال المستخدم)</label><input type="number" step="any" value="${esc(S.obc)}" onchange="DESIGN.tset('obc',this.value,1)"></div></div>
   <h4 class="mt-3 mb-1">ملخص التصميم عند OBC (استيفاء خطي بين العينات؛ بدون حكم مطابقة بلا مصدر)</h4>
   ${specBox(at)}`;
}

/* ---- جدول المطابقة عند OBC + قوالب حدود المواصفة: كل الحدود خانات فاضية يدخلها المستخدم (بدون أي رقم افتراضي) ---- */
const LIMROWS = [['الثبات (كجم)','stab',1,'minStab',null],['الانسياب (مم)','flow',2,'minFlow','maxFlow'],['VMA %','vma',2,'minVMA',null],['VFA %','vfa',2,'minVFA','maxVFA'],['فراغات الهواء Va %','va',2,'minVa','maxVa'],['نسبة الغبار للبيتومين الفعال','db',2,'minDB','maxDB'],['فقدان الثبات المحتجز %','loss',1,null,'maxLoss'],['الوزن الحجمي (كجم/م³)','uw',1,null,null],['Pbe %','pbe',2,null,null]];
function presets(){ try { return JSON.parse(localStorage.getItem('asph_specpresets')||'{}'); } catch(e){ return {}; } }
function limIn(k){ const L=S.lim||{}; return `<input type="number" step="any" style="width:70px" value="${esc(L[k]||'')}" onchange="DESIGN.lset('${k}',this.value)">`; }
function specBox(at){
  const L = S.lim||{}, names = Object.keys(presets());
  const rows = LIMROWS.map(([n,k,d,mn,mx])=>{
    const manual = (k==='db'||k==='loss'), v = manual ? num((S.man||{})[k]) : at(k);
    const lo = mn?num(L[mn]):null, hi = mx?num(L[mx]):null;
    let st = '-'; if (!mn && !mx) st='—'; else if (lo==null && hi==null) st='أدخل الحد'; else if (v==null) st='-'; else st = ((lo==null||v>=lo)&&(hi==null||v<=hi)) ? '<b style="color:#2e7d32">مطابق</b>' : '<b style="color:#c62828">غير مطابق</b>';
    const val = manual ? `<input type="number" step="any" style="width:80px" value="${esc((S.man||{})[k]||'')}" onchange="DESIGN.mset('${k}',this.value)">` : f2(v,d);
    const req = (!mn&&!mx) ? '—' : (mn&&mx ? limIn(mn)+' – '+limIn(mx) : mn ? '≥ '+limIn(mn) : '≤ '+limIn(mx));
    return `<tr><td>${n}</td><td class="calc">${val}</td><td>${req}</td><td>${st}</td></tr>`; }).join('');
  return `<h4 class="mt-3 mb-1">5. ملخص التصميم النهائي عند OBC: جدول المطابقة</h4>
   <div class="a-grid mb-2"><div><label>قالب حدود المواصفة</label><select id="ds_presetsel">${names.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')||'<option value="">لا قوالب محفوظة بعد</option>'}</select></div>
   <div style="display:flex;gap:6px;align-items:end;flex-wrap:wrap"><button class="tb-btn" onclick="DESIGN.presetLoad()">تحميل</button><button class="tb-btn" onclick="DESIGN.presetSave()">حفظ الحالي</button><button class="tb-btn warn" onclick="DESIGN.presetDel()">حذف</button></div></div>
   <p class="a-note">القالب يحفظ كل الحدود المدخلة أدناه. الحدود خانات فاضية: اكتب حدود مواصفة مشروعك من مرجعك المعتمد، والحالة تتحدث فورًا. الغبار/البيتومين وفقدان الثبات المحتجز تُدخل قيمتها يدويًا.</p>
   <table class="a-tbl"><thead><tr><th>الخاصية</th><th>القيمة عند OBC</th><th>المتطلب (قابل للتعديل)</th><th>الحالة</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function all(){ sum(); trialsRender(); graphReport(); oacReport(); libRender(); savedRender(); top(); table(); messages(); draw(); report(); tryRender(); saveTab('Design'); }
function mount(){ g('sectionComb').innerHTML = htmlComb(); g('sectionDesign').innerHTML = htmlDes(); all(); }
/* ---- تصميمات محفوظة بالاسم (حفظ/تحميل/حذف) محليًا ---- */
const SAVED_KEY = 'asph_designs';
function savedAll(){ try { return JSON.parse(localStorage.getItem(SAVED_KEY) || '{}') || {}; } catch(e){ return {}; } }
function savedRender(){
  const host = g('ds_saved'); if (!host) return;
  const names = Object.keys(savedAll());
  host.innerHTML = `<div class="a-grid"><div><label>تصميم محفوظ</label><select id="ds_savedsel">${names.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('') || '<option value="">لا تصميمات محفوظة بعد</option>'}</select></div>
   <div style="align-self:end"><button class="tb-btn" onclick="DESIGN.saveCurrent()">حفظ التصميم الحالي</button> <button class="tb-btn" onclick="DESIGN.loadSaved()">تحميل</button> <button class="tb-btn warn" onclick="DESIGN.delSaved()">حذف</button></div></div>`;
}
window.DESIGN_JMF = name => { try { const k = key(name); const r = universe().find(x => key(x.sieve) === k); if (!r) return null; const jm = (S.jmf[r.k] != null && S.jmf[r.k] !== '') ? num(S.jmf[r.k]) : null, tol = tolFor(r.k); if (jm == null || tol == null) return null; return { lo: jm - tol, hi: Math.min(100, jm + tol) }; } catch(e) { return null; } };
window.DESIGN_LIMITS = () => { try { const c = current(); if (!c || !S.gradingKey) return null; const sr = specRows(); const rows = {}; universe().forEach(r => { const sp = specFor(r); if (sp && (sp.lo != null || sp.hi != null)) rows[r.k] = { lo: sp.lo, hi: sp.hi }; }); if (!Object.keys(rows).length) return null; return { key: S.gradingKey, name: c.label, src: sr.src || '', rows }; } catch (e) { return null; } };
window.DESIGN_OBC = () => { const pts = trialPoints(), obc = num(S.obc); return { obc, uw: obc!=null ? interp(pts,'uw',obc) : null }; };
window.DESIGN = {
  lset(k,v){ (S.lim=S.lim||{})[k]=v; trialsCalc(); saveTab('Design'); },
  mset(k,v){ (S.man=S.man||{})[k]=v; trialsCalc(); saveTab('Design'); },
  presetSave(){ const n=(prompt('اسم القالب:')||'').trim(); if(!n) return; const P=presets(); P[n]=JSON.parse(JSON.stringify(S.lim||{})); localStorage.setItem('asph_specpresets',JSON.stringify(P)); trialsCalc(); },
  presetLoad(){ const n=g('ds_presetsel').value, P=presets(); if(!P[n]) return; S.lim=JSON.parse(JSON.stringify(P[n])); trialsCalc(); saveTab('Design'); },
  presetDel(){ const n=g('ds_presetsel').value, P=presets(); if(!P[n]||!confirm('حذف القالب؟')) return; delete P[n]; localStorage.setItem('asph_specpresets',JSON.stringify(P)); trialsCalc(); },
  tset(k,v,re){ S[k]=v; if (re) trialsCalc(); else trialsCalc(); saveTab('Design'); },
  trAdd(){ S.trials.push(newTrial()); trialsRender(); saveTab('Design'); },
  pullMarshall(auto){
    const M = window.MARSHALL_PULL ? window.MARSHALL_PULL() : [];
    const std = M.filter(x=>x.cond!=='soak');
    const en = window.I18N && I18N.lang==='en';
    if (!std.length) return auto ? 0 : alert(en?'No Marshall sets with a binder content (Pb) in the Marshall tab yet.':'لا توجد مجموعات بنسبة بيتومين مدخلة في تبويب مارشال بعد.');
    if (S.trials.length && !auto && !confirm(en?('Add '+std.length+' specimen(s) pulled from the Marshall tab (Pb, corrected stability, flow, raw Gmb molds). Gmm raw readings are pulled only for the specimen matching the Pb recorded in the Gmm tab; other specimens stay empty and flagged for their own Gmm measurement). Keep current specimens?'):('إضافة '+std.length+' عينة مسحوبة من تبويب مارشال (Pb والثبات المصحح والانسياب وقوالب Gmb الخام). قراءات Gmm الخام تُسحب فقط للعينة المطابقة لنسبة Pb المسجلة في تبويب Gmm؛ باقي العينات تُترك Gmm فارغة ومعلَّمة لإدخال قياسها الخاص) إلى العينات الحالية؟'))) return;
    const gmmRows = window.GMM_PULL ? window.GMM_PULL() : [];
    const gmmPb = window.GMM_PB ? window.GMM_PB() : null;
    std.forEach(x=>{
      const t = newTrial();
      t.pb = String(x.pb);
      if (x.stab!=null) t.stab = x.stab.toFixed(1);
      if (x.flow!=null) t.flow = x.flow.toFixed(2);
      const gs = x.specs.filter(r=>r.a||r.b||r.c);
      if (gs.length) t.gmb = gs.map(r=>({a:r.a,b:r.b,c:r.c}));
      // Gmm يختلف باختلاف نسبة البيتومين: تُسحب قراءات Gmm فقط للعينة المطابقة لنسبة Pb المسجلة في تبويب Gmm، وغيرها يُترك فارغًا ومعلَّمًا حتى يدخله المستخدم
      let gr = (gmmPb!=null && x.pb===gmmPb) ? gmmRows : [];
      if (window.MR && MR.all) { const hit = MR.all('Gmm').find(q=>q.pb!=null && Math.abs(q.pb - x.pb) < 1e-9); if (hit) gr = hit.state.rows.filter(r=>r.proc==='bowlWater'&&(r.A||r.B||r.C)).map(r=>({a:r.A,b:r.B,c:r.C})); }
      if (gr.length) t.gmm = gr.map(r=>({a:r.a,b:r.b,c:r.c}));
      S.trials.push(t);
    });
    trialsRender(); saveTab('Design');
  },
  trDel(i){ if (!confirm('حذف العينة؟')) return; S.trials.splice(i,1); trialsRender(); saveTab('Design'); },
  tr(i,a,ri,k,v){ const t=S.trials[i]; if (a==='gmm'||a==='gmb') t[a][ri][k]=v; else t[a]=v; trialsCalc(); saveTab('Design'); },
  trAddS(i,kind){ S.trials[i][kind].push({a:'',b:'',c:''}); trialsRender(); },
  trDelS(i,kind,ri){ S.trials[i][kind].splice(ri,1); trialsRender(); },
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
  /* ---- زر «جرّب» ---- */
  tryToggle(){ S.tryOpen = !S.tryOpen; tryRender(); saveTab('Design'); },
  trySync(){ tryInit(); const have = {}; (S.try || []).forEach(it => have[it.name] = 1);
    tryCands().forEach(c => { if (!have[c.name]) S.try.push({ name:c.name, pct:'', on:true }); }); tryRender(); saveTab('Design'); },
  tryAdd(){ const cs = tryCands(), used = {}; (S.try || []).forEach(it => used[it.name] = 1);
    const free = cs.find(c => !used[c.name]); S.try.push({ name:free ? free.name : (cs[0] ? cs[0].name : ''), pct:'', on:true }); tryRender(); saveTab('Design'); },
  tryClear(){ (S.try || []).forEach(it => it.pct = ''); tryRender(); saveTab('Design'); },
  tryOn(i,v){ S.try[i].on = v; tryRender(); saveTab('Design'); },
  tryName(i,v){ S.try[i].name = v; tryRender(); saveTab('Design'); },
  tryPct(i,v){ S.try[i].pct = v; tryResults(); saveTab('Design'); },
  tryDel(i){ S.try.splice(i,1); tryRender(); saveTab('Design'); },
  tryGrade(v){ S.tryGrade = v; tryRender(); saveTab('Design'); },
  /* تصدير نتايج التجربة لملف إكسل بمعادلات: تغيير نسبة أي خامة يحدّث المجمّع والحالة لوحده */
  async tryExcel(){
    if (!(await window.ensureExcelJS())) { alert('مكتبة الإكسيل غير محمّلة.'); return; }
    const passOf = (m, k) => { const e = Object.entries(m.pass || {}).find(([ek]) => key(ek) === k); return e ? num(e[1]) : null; };
    const shown = (S.try || []).map(it => ({ it, m:tryMat(it.name) })).filter(x => x.it.on && x.m && Object.keys(x.m.pass || {}).length);
    if (!shown.length) { alert('مفيش مواد مشمولة في التجربة — اختر المواد أولًا.'); return; }
    const { pj } = tryCalc();
    const map = new Map();
    const push = (k, sieve, spec) => { if (k && !map.has(k)) map.set(k, { k, sieve, spec:spec || null }); };
    if (pj) Object.keys(pj.rows).forEach(k => push(key(k), k, pj.rows[k]));
    else specRows().rows.forEach(r => push(key(r.sieve), r.sieve, r.spec));
    shown.forEach(x => Object.keys(x.m.pass || {}).forEach(k0 => push(key(k0), k0)));
    const rowList = [...map.values()].sort((a, b) => parseFloat(b.k) - parseFloat(a.k));

    const HDR = 'FF3A5A8C', CALC = 'FFFFF6CC', CALCF = 'FF7A5C00', IN = 'FFE8F5E9', OUT = 'FFFDE7E7';
    const wb = new ExcelJS.Workbook();
    const sh = wb.addWorksheet('Combined Gradation', { views:[{ rightToLeft:true }] });
    const bord = { top:{style:'thin',color:{argb:'FFCCCCCC'}}, left:{style:'thin',color:{argb:'FFCCCCCC'}}, bottom:{style:'thin',color:{argb:'FFCCCCCC'}}, right:{style:'thin',color:{argb:'FFCCCCCC'}} };
    const sty = (c, o) => { c.font = { bold:!!o.bold, color:{ argb:o.font || 'FF1A1A1A' }, name:'Segoe UI', size:o.size || 11 };
      c.alignment = { vertical:'middle', horizontal:o.align || 'right', wrapText:true }; c.border = bord;
      if (o.fill) c.fill = { type:'pattern', pattern:'solid', fgColor:{ argb:o.fill } }; };
    const L = i => { let x = i + 1, t = ''; while (x > 0) { const m = (x - 1) % 26; t = String.fromCharCode(65 + m) + t; x = Math.floor((x - 1) / 26); } return t; }; // A..Z, AA..
    const n = shown.length;
    let r = 1;
    sh.mergeCells(r, 1, r, 3 + n); let c1 = sh.getCell(r, 1);
    c1.value = 'التدرج المجمع — نتايج التجربة / Combined Gradation — trial results';
    sty(c1, { bold:true, font:'FFFFFFFF', fill:HDR, align:'center', size:13 }); r++;
    const total0 = shown.reduce((a, x) => a + (num(x.it.pct) || 0), 0);
    const info = [['المشروع / Project', S.project || '-'], ['رقم الخلطة / Mix No.', S.sample || '-'], ['التاريخ / Date', S.date || '-'],
      ['حدود التدرج / Grading limits', pj ? pj.name + ' — جدول صورة المشروع' : (S.gradingKey ? RE.gradingLabel(current()) : 'لا حدود مختارة')],
      ['ملاحظة / Note', 'الشيت بمعادلات: غيّر نسبة أي خامة في جدول النسب فتتحدّث نسب المار المجمّعة والحالة تلقائيًا.']];
    info.forEach(([k, v]) => { sh.mergeCells(r, 1, r, 2); sh.getCell(r, 1).value = k; sty(sh.getCell(r, 1), { bold:true });
      sh.mergeCells(r, 3, r, 3 + n); sh.getCell(r, 3).value = v; sty(sh.getCell(r, 3), {}); r++; });
    r++;
    /* جدول النسب: كل مادة مشمولة، ونسبتها تبقى فاضية لو المستخدم ماكتبهاش */
    const hMat = r; sh.mergeCells(r, 1, r, 3 + n); const hm = sh.getCell(r, 1); hm.value = 'نسب الخامات / Material ratios';
    sty(hm, { bold:true, font:'FFFFFFFF', fill:HDR, align:'center' }); r++;
    const rHead = r;
    sh.getCell(r, 1).value = 'المادة / Material'; sty(sh.getCell(r, 1), { bold:true, fill:CALC, font:CALCF, align:'center' });
    sh.getCell(r, 2).value = 'النسبة % / Ratio'; sty(sh.getCell(r, 2), { bold:true, fill:CALC, font:CALCF, align:'center' }); r++;
    const rFirst = r;
    shown.forEach(x => { sh.getCell(r, 1).value = (x.m && x.m.label) || x.it.name; sty(sh.getCell(r, 1), {});
      const pv = num(x.it.pct); if (pv != null) { sh.getCell(r, 2).value = pv; sh.getCell(r, 2).numFmt = '0.##'; } sty(sh.getCell(r, 2), { align:'center' }); r++; });
    const rLast = r - 1;
    sh.getCell(r, 1).value = 'المجموع / Total'; sty(sh.getCell(r, 1), { bold:true, fill:CALC, font:CALCF });
    const totCell = sh.getCell(r, 2); totCell.value = { formula: 'SUM(B' + rFirst + ':B' + rLast + ')' }; sty(totCell, { bold:true, align:'center', fill:CALC, font:CALCF });
    r += 2;
    /* جدول النتايج */
    sh.mergeCells(r, 1, r, 5 + n); const ht = sh.getCell(r, 1); ht.value = 'نتايج التدرج / Gradation results';
    sty(ht, { bold:true, font:'FFFFFFFF', fill:HDR, align:'center' }); r++;
    const head = ['المنخل (مم) / Sieve'].concat(shown.map(x => ((x.m && x.m.label) || x.it.name)))
      .concat(['% مار مجمّع / Combined % passing', 'أدنى / Min', 'أقصى / Max', 'الحالة / Status']);
    const rHeadRes = r;
    head.forEach((t, i) => { const c = sh.getCell(r, i + 1); c.value = t; sty(c, { bold:true, font:'FFFFFFFF', fill:HDR, align:'center' }); });
    /* عنوان عمود كل مادة معادلة: اسم المادة + نسبتها الحالية، فيتحدّث لو غيّر النسبة */
    shown.forEach((x, i) => {
      const nm = String(((x.m && x.m.label) || x.it.name)).replace(/"/g, '""');
      const rc = '$B$' + (rFirst + i);
      const c = sh.getCell(r, 2 + i);
      c.value = { formula: 'IF(' + rc + '="","' + nm + '","' + nm + ' "&TEXT(' + rc + ',"0.##")&"%")' };
      sty(c, { bold:true, font:'FFFFFFFF', fill:HDR, align:'center' });
    });
    const colMatFirst = 1, colMatLast = n;                 // B .. (n+1) صفرية الفهرسة
    const colComb = n + 1, colMin = n + 2, colMax = n + 3, colSt = n + 4; // صفرية الفهرسة
    r++;
    const rFirstRes = r;
    rowList.forEach(rw => {
      sh.getCell(r, 1).value = Number(rw.sieve) || rw.sieve; sty(sh.getCell(r, 1), { align:'center' });
      shown.forEach((x, i) => { const v = passOf(x.m, rw.k);
        if (v != null) { const c = sh.getCell(r, 2 + i); c.value = Number(v.toFixed(1)); c.numFmt = '0.0'; }
        sty(sh.getCell(r, 2 + i), { align:'center' }); });
      const ratioRng = '$B$' + rFirst + ':$B$' + rLast;                          // عمود النسب
      const passCells = shown.map((x, i) => L(1 + i) + r);                       // خلايا المار في هذا السطر (العمود B هو أول مادة)
      const prod = shown.map((x, i) => '($B$' + (rFirst + i) + '*' + passCells[i] + ')').join('+');
      const missing = shown.map((x, i) => 'AND($B$' + (rFirst + i) + '>0,' + passCells[i] + '="")').join(',');
      const comb = sh.getCell(r, 2 + n);
      comb.value = { formula: 'IF(OR(' + missing + '),"ناقص",IFERROR((' + prod + ')/SUM(' + ratioRng + '),""))' };
      comb.numFmt = '0.0'; sty(comb, { bold:true, fill:CALC, font:CALCF, align:'center' });
      const cmin = sh.getCell(r, 3 + n); if (rw.spec && rw.spec[0] != null) { cmin.value = rw.spec[0]; cmin.numFmt = '0.#'; } sty(cmin, { align:'center' });
      const cmax = sh.getCell(r, 4 + n); if (rw.spec && rw.spec[1] != null) { cmax.value = rw.spec[1]; cmax.numFmt = '0.#'; } sty(cmax, { align:'center' });
      const st = sh.getCell(r, 5 + n);
      const CB = L(colComb) + r, MN = L(colMin) + r, MX = L(colMax) + r;
      st.value = { formula: 'IF(' + CB + '="","—",IF(' + CB + '="ناقص","ناقص",IF(AND(OR(' + MN + '="",' + CB + '>=' + MN + '),OR(' + MX + '="",' + CB + '<=' + MX + ')),"داخل الحد","خارج الحد")))' };
      sty(st, { align:'center', bold:true });
      r++;
    });
    /* عرض الأعمدة وارتفاع صفوف العناوين: يمنع تراكب النصوص في Excel وLibreOffice */
    sh.getColumn(1).width = 22;
    for (let i = 2; i <= 1 + n; i++) sh.getColumn(i).width = 14;
    sh.getColumn(2 + n).width = 17;
    sh.getColumn(3 + n).width = 9;
    sh.getColumn(4 + n).width = 9;
    sh.getColumn(5 + n).width = 12;
    sh.getRow(hMat).height = 22;
    sh.getRow(rHead).height = 30;
    sh.getRow(rHeadRes).height = 46;
    sh.pageSetup = { orientation:'landscape', fitToPage:true, fitToWidth:1, fitToHeight:0, margins:{ left:0.3, right:0.3, top:0.4, bottom:0.4, header:0.2, footer:0.2 } };
    const buf = await wb.xlsx.writeBuffer();
    const nm = 'Combined-Gradation' + (S.sample ? '-' + String(S.sample).replace(/[\\/:*?"<>|]/g, '-') : '') + (S.date ? '-' + S.date : '');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([buf], { type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    a.download = nm + '.xlsx'; a.click();
  },
  tryApply(){
    const act = tryActive(); if (!act.length) { alert('لا توجد مواد بنسب في التجربة.'); return; }
    const total = act.reduce((a,x) => a + x.pct, 0);
    const scaled = Math.abs(total - 100) > 1e-6;
    const pcts = act.map(x => x.pct * 100 / total);
    const one = pcts.map(v => Math.round(v * 10) / 10);
    const diff = Math.round((100 - one.reduce((a,b) => a + b, 0)) * 10) / 10;
    if (one.length) one[0] = Math.round((one[0] + diff) * 10) / 10;
    const txt = act.map((x,i) => x.it.name + ' ' + one[i] + '%').join('، ');
    if (!confirm('سيُستبدل ركام الخلطة ونسبه بنسب التجربة: ' + txt + (scaled ? ' (المجموع كان ' + total.toFixed(2) + '% فحُوّل إلى 100% بالتناسب)' : '') + '. متابعة؟')) return;
    S.stock = act.map((x,i) => ({ name:x.it.name, pct:String(one[i]), pass:Object.assign({}, x.m.pass) }));
    all();
  },
  _lib(){ return LIB; },
  man(k,f,v){ (S.manual[k]=S.manual[k]||{})[f]=v; all2(); },
  pullC136(auto){
    const mats = window.C136_PASSING ? window.C136_PASSING() : [];
    if (!mats.length) { if (!auto) alert('لا توجد خامات بنسب مار محسوبة في تبويب التحليل المنخلي. أدخل كتل المحجوز هناك أولًا.'); return; }
    if (S.stock.length && !auto && !confirm('سيُستبدل ركام الخلطة الحالي بخامات تبويب التحليل المنخلي (تُسحب نسب المار المحسوبة فقط، وتُترك نسب الخلط فارغة لإدخالها). متابعة؟')) return;
    S.stock = mats.map(m => ({ name: m.name, pct: '', pass: Object.assign({}, m.pass) }));
    S.pullNote = (auto ? 'اتسحبت ' : 'تم سحب ') + S.stock.length + ' مادة من تبويب «التدرج لكل خامة» (C136) بنسب المار المحسوبة — اكتب نسبة كل مادة في الخلطة.';
    all();
  },
  saveCurrent(){
    const name = prompt('اسم التصميم:', S.sample || 'تصميم'); if (!name) return;
    const all0 = savedAll(); all0[name] = { savedAt: new Date().toISOString(), state: JSON.parse(JSON.stringify(S)) };
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(all0)); } catch(e){}
    savedRender();
  },
  loadSaved(){
    const sel = g('ds_savedsel'), name = sel && sel.value, rec = name && savedAll()[name];
    if (!rec) { alert('اختر تصميمًا محفوظًا أولًا.'); return; }
    if (!confirm('سيُستبدل ما في التبويب بالتصميم المحفوظ «' + name + '». متابعة؟')) return;
    S = Object.assign(blank(), rec.state); mount();
  },
  delSaved(){
    const sel = g('ds_savedsel'), name = sel && sel.value;
    if (!name || !savedAll()[name]) { alert('اختر تصميمًا محفوظًا أولًا.'); return; }
    if (!confirm('حذف التصميم المحفوظ «' + name + '»؟')) return;
    const all0 = savedAll(); delete all0[name];
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(all0)); } catch(e){}
    savedRender();
  }
};
function all2(){ const a = document.activeElement, id = a && a.id; const pos = a && a.selectionStart; table(); messages(); draw(); report(); saveTab('Design'); }
TAB_HOOKS.Design = {
  onShow(){ if (!g('ds_tbl')) mount(); if (!S.trials.length) window.DESIGN.pullMarshall(true); sum(); },
  onProfile(){ if (!current()) S.gradingKey = ''; if (g('ds_tbl')) all(); },
  getState(){ return JSON.parse(JSON.stringify(S)); },
  setState(s){ S = Object.assign(blank(), s); mount(); },
  reset(){ S = blank(); mount(); },
  isDone(){ return S.stock.some(s => Object.keys(s.pass||{}).length); },
  demo(){ const p = getProfile(); const o = gradingOptions()[0];
    S = Object.assign(blank(), { project:'Demo example (not an actual result)', sample:'Example', gradingKey:o.k, stock:[{name:'Aggregate 1',pct:'50',pass:{}},{name:'Aggregate 2',pct:'50',pass:{}}] });
    universe().forEach(r => { if (r.spec) { const mid = (r.spec[0] + (r.spec[1]==null?100:r.spec[1]))/2; S.stock[0].pass[r.k] = String(mid); S.stock[1].pass[r.k] = String(mid); } });
    S.gsb='2.650'; S.gb='1.030'; S.tvaPct='4'; S.trials = [[4.5,2200,3.0,2.50,2.38],[5.0,2400,3.2,2.48,2.40],[5.5,2500,3.5,2.46,2.41],[6.0,2350,3.9,2.44,2.42]].map(f=>({ pb:String(f[0]), stab:String(f[1]), flow:String(f[2]),
      gmm:[0,1].map(()=>({a:'1500',b:'2000',c:String(Math.round((3500-1500/f[3])*10)/10)})), gmb:[0,1,2].map(()=>({a:'1200',b:String(Math.round((700+1200/f[4])*10)/10),c:'700'})) }));
    S.obc='5.2';
    mount(); }
};
const COMB_KEYS = ['project','sample','date','tester','gradingKey','tolCol','pb','stock','jmf','manual','extra','pbTol'];
TAB_HOOKS.Comb = {
  onShow(){ if (!g('ds_tbl')) mount(); if (!S.stock.length) window.DESIGN.pullC136(true); },
  onProfile(){ },
  getState(){ const o = {}; COMB_KEYS.forEach(k => o[k] = JSON.parse(JSON.stringify(S[k]))); return o; },
  setState(x){ COMB_KEYS.forEach(k => { if (x && x[k] !== undefined) S[k] = x[k]; }); mount(); },
  reset(){ const b = blank(); COMB_KEYS.forEach(k => S[k] = b[k]); mount(); },
  isDone(){ return S.stock.some(s => Object.keys(s.pass||{}).length); },
  demo(){ TAB_HOOKS.Design.demo(); }
};
window.DESIGN_LIB = {
  get(){ return JSON.parse(JSON.stringify({ mats:LIB.mats, tables:LIB.tables, seq:_libSeq })); },
  set(l){ if (l && Array.isArray(l.mats)) { LIB = { mats:l.mats, tables:l.tables||[] }; _libSeq = l.seq || _libSeq; saveLib(); if (g('ds_tbl')) all(); } }
};
})();
