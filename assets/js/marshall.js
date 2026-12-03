/* تبويب مارشال: D6927-22 (ثبات وانسياب) + D2726 (Gmb) + معادلات الحجوم من ملحق (أ) دليل MOT */
(function(){
const K = window.ASPH_MARSHALL, g = id => document.getElementById(id);
const newSet = n => ({ name:'Set '+n, pb:'', cond:'std', gmm:'', gsb:'', gb:'', p075:'' });
const newSpec = si => ({ set:si, id:'', A:'', B:'', C:'', h:'', dial:'', load:'', flow:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', corrTable:'t1', loadMode:'dial', ring:'', ringUnit:'kg', loadUnit:'kg', flowUnit:'in001', flowConv:'d6927',
  limSrc:'', cls:'A', layer:'surface', nms:'', modified:false, man:{ stab:'', flowMin:'', flowMax:'', vaMin:'', vaMax:'', vmaMin:'', vfaMin:'', vfaMax:'', lossMax:'', retMin:'', dpMin:'', dpMax:'' },
  sets:[newSet(1)], specs:[newSpec(0),newSpec(0),newSpec(0)] });
let S = blank();
const r = (v,d) => v == null || !isFinite(v) ? '-' : v.toFixed(d);
const avg = a => { a = a.filter(x => x != null); return a.length ? a.reduce((x,y)=>x+y,0)/a.length : null; };

/* ---------- الحدود حسب البروفايل ---------- */
function limitOptions(){
  const p = getProfile(), o = [];
  if (p.projects) Object.entries(p.projects).forEach(([k,v]) => o.push({ k:'p:'+k, label:v.nameAr }));
  if (p.marshallCriteria) o.push({ k:'mot', label:'جدول 12 من دليل MOT (فئة + طبقة + NMS)' });
  if (p.marshallClasses) o.push({ k:'saudi', label:'الجدول 8-5-2 من المواصفات السعودية' });
  if (p.marshallClassesEgypt) o.push({ k:'egypt', label:'جدول (٣-٣-١) من الكود المصري' });
  o.push({ k:'manual', label:'حدود يدخلها المستخدم (بدون مصدر)' });
  return o;
}
function limits(){
  const p = getProfile(), L = { src:'', note:[] }, k = S.limSrc;
  const m = S.man, n = v => num(v);
  if (k && k.startsWith('p:') && p.projects && p.projects[k.slice(2)]) {
    const pr = p.projects[k.slice(2)], x = pr.mixLimits;
    L.src = pr.nameAr + ' — ' + x.src; L.stabMin = x.stabilityKgMin; L.flow = x.flowMm; L.va = x.vaPct; L.vfa = x.vfaPct; L.lossMax = x.stabilityLossPctMax;
    if (x.vmaPctMin != null) L.vmaMin = x.vmaPctMin; if (x.vmaPctAsPrinted) L.note.push('VMA مطبوع في المصدر: "'+x.vmaPctAsPrinted+'" (لا يُفحص تلقائيًا، يحتاج تأكيد المستخدم)');
    if (pr.designResults) L.blows = pr.designResults.blowsEachFace;
  } else if (k === 'mot' && p.marshallCriteria) {
    const c = p.marshallCriteria, mult = S.modified;
    L.src = c.src; const bl = (S.layer === 'base' ? c.blowsBase : c.blowsSurface)[S.cls]; L.blows = bl;
    L.stabMin = c.stabilityKg[S.cls] * (mult ? 2.25 : 1); L.flow = [c.flowMm[0] * (mult ? 1.5 : 1), c.flowMm[1]]; L.va = [c.vaPct, c.vaPct]; L.dp = c.dustProportion;
    if (S.nms && c.minVmaPctByNmsMm[S.nms] != null) L.vmaMin = c.minVmaPctByNmsMm[S.nms];
    L.note.push(c.vaNote ? 'Va في الجدول 12: '+c.vaPct+'% بلا مدى. تُعرض قيمة واحدة ويُقارن بها كما هي' : '');
    if (mult) L.note.push('مارشال معدل: الحد الأدنى للثبات ×2.25 والأدنى للانسياب ×1.5 (ملاحظتا الجدول 12). الحد الأقصى للانسياب كما هو.');
    L.note.push(c.noLimitFor);
  } else if (k === 'saudi' && p.marshallClasses) {
    const c = p.marshallClasses.rows.find(x => x.cls === S.cls) || p.marshallClasses.rows[0];
    L.src = p.marshallClasses.src; L.stabMin = c.stabilityKg; L.blows = c.blows; L.flow = p.marshallClasses.flowMm; L.va = p.marshallClasses.vaPct;
    L.retMin = S.layer === 'base' ? p.stabilityRetentionPct.base : p.stabilityRetentionPct.surface; L.note.push('احتفاظ الثبات: '+p.stabilityRetentionPct.src);
    if (p.minVmaPct && p.minVmaPct.value == null) L.note.push('حد VMA الأدنى: مدخل مستخدم.');
  } else if (k === 'egypt' && p.marshallClassesEgypt) {
    const e = p.marshallClassesEgypt, c = e.classes.find(x => x.cls === S.cls) || e.classes[0];
    const lay = S.layer === 'base' ? 'base' : 'surface';
    L.src = e.src; L.stabMin = c.stabLb[lay] * K.units.kgPerLbf; L.blows = c.blows;
    L.flow = [e.flow001in[0] * 0.254, e.flow001in[1] * 0.254]; L.va = c.vaPct[lay]; L.vmaMin = c.vmaMin;
    L.note.push(e.unitNote);
    if (lay === 'base' && c.vaBasePrinted) L.note.push('فراغات الهواء لرابطة/ثقيل مطبوعة «' + c.vaBasePrinted + '» في جدول (٣-٣-١) بلا مدى: تُعرض كما طُبعت ولا تُقيَّم تلقائيًا — حد القبول مدخل مشروع (أدخله من «حدود يدخلها المستخدم» عند اعتماده).');
    L.note.push('سماح نسبة الأسفلت: ±'+e.bitumenTolPct+'٪ — '+e.bitumenTolSrc);
  } else if (k === 'manual') {
    L.src = 'مدخل مستخدم بدون مصدر';
    if (n(m.stab)!=null) L.stabMin = n(m.stab); if (n(m.flowMin)!=null || n(m.flowMax)!=null) L.flow = [n(m.flowMin), n(m.flowMax)];
    if (n(m.vaMin)!=null || n(m.vaMax)!=null) L.va = [n(m.vaMin), n(m.vaMax)]; if (n(m.vmaMin)!=null) L.vmaMin = n(m.vmaMin);
    if (n(m.vfaMin)!=null || n(m.vfaMax)!=null) L.vfa = [n(m.vfaMin), n(m.vfaMax)]; if (n(m.lossMax)!=null) L.lossMax = n(m.lossMax);
    if (n(m.retMin)!=null) L.retMin = n(m.retMin); if (n(m.dpMin)!=null || n(m.dpMax)!=null) L.dp = [n(m.dpMin), n(m.dpMax)];
  } else L.src = 'لم تُختر حدود: تُعرض النتائج بلا مقارنة';
  L.note = L.note.filter(Boolean);
  return L;
}
/* ---------- الحساب ---------- */
function corrFactor(vol){
  const t = (S.corrTable === 't14') ? K.table14 : K.table1;
  for (const [lo,hi,f] of t.rows) if (vol >= lo && vol <= hi) return f;
  return null;
}
function toKg(v){ const u = S.loadMode === 'dial' ? S.ringUnit : S.loadUnit; return v * (u==='kg'?1 : u==='lb'?K.units.kgPerLbf : K.units.kgPerN); }
function calcSpec(sp){
  const o = { warn:[] }, A = num(sp.A), B = num(sp.B), C = num(sp.C);
  if (A!=null && B!=null && C!=null) {
    o.vol = B - C;
    if (o.vol <= 0) o.warn.push('B−C غير موجب'); else {
      o.gmb = A / o.vol; o.abs = (B - A) / o.vol * 100;
      if (o.abs > K.absorptionMax.pct) o.warn.push(`امتصاص ${o.abs.toFixed(1)}% أكبر من ${K.absorptionMax.pct}%: ${K.absorptionMax.src}`);
    }
  }
  const h = num(sp.h); if (h != null && Math.abs(h - K.thickness.mm) > K.thickness.tolMm + 1e-9) o.warn.push(`السمك ${h} خارج ${K.thickness.mm}±${K.thickness.tolMm} مم (${K.thickness.src})`);
  let raw = null;
  if (S.loadMode === 'dial') { const d = num(sp.dial), rf = num(S.ring); if (d != null && rf != null) raw = d * rf; } else raw = num(sp.load);
  if (raw != null) { o.stab = toKg(raw); o.stabN = o.stab * 9.80665; }
  if (o.vol != null && o.vol > 0 && o.stab != null) { o.cf = corrFactor(o.vol); if (o.cf == null) o.warn.push('الحجم '+o.vol.toFixed(1)+' خارج جدول معامل الارتباط المختار: لا تصحيح'); else o.cstab = o.stab * o.cf; }
  const f = num(sp.flow); if (f != null) o.flowMm = S.flowUnit === 'mm' ? f : f * K.conv[S.flowConv].mmPer001in;
  return o;
}
function calcSet(si){
  const st = S.sets[si], idx = S.specs.map((s,i)=>({s,i})).filter(x => x.s.set === si), rs = idx.map(x => calcSpec(x.s));
  const o = { rs, idx, warn:[], n: idx.length };
  o.gmb = avg(rs.map(x=>x.gmb)); o.cstab = avg(rs.map(x=>x.cstab)); o.flow = avg(rs.map(x=>x.flowMm));
  if (o.n && o.n < K.minSpecimens.n) o.warn.push(`أقل من ${K.minSpecimens.n} عينات (${K.minSpecimens.src})`);
  if (o.gmb != null) rs.forEach((x,i) => { if (x.gmb != null && Math.abs(x.gmb - o.gmb) > K.gmbAgree.value + 1e-9) o.warn.push(`عينة ${i+1}: Gmb يبعد عن المتوسط أكثر من ${K.gmbAgree.value} (${K.gmbAgree.src})`); });
  const Pb = num(st.pb), Gmm = num(st.gmm), Gsb = num(st.gsb), Gb = num(st.gb);
  if (o.gmb != null && Gmm != null) { o.pGmm = o.gmb / Gmm * 100; o.av = 100 - o.pGmm; }
  if (o.gmb != null && Pb != null && Gsb != null) { o.Ps = 100 - Pb; o.vma = 100 - o.gmb * o.Ps / Gsb; if (o.av != null && o.vma) o.vfa = 100 * (o.vma - o.av) / o.vma; }
  if (Pb != null && Gmm != null && Gb != null) { const Ps = 100 - Pb, den = 100/Gmm - Pb/Gb; if (den > 0) o.gse = Ps / den; }
  if (o.gse != null && Gsb != null) { o.pbe = Pb - (Gb * (100 - Pb)) * (o.gse - Gsb) / (Gsb * o.gse); const p = num(st.p075); if (p != null && o.pbe > 0) o.dp = p / o.pbe; }
  return o;
}
function judge(v, lim, kind){ // kind: min | max | range ; يعيد null عند غياب البيانات
  if (v == null) return null;
  if (kind === 'min') return lim == null ? null : v >= lim;
  if (kind === 'max') return lim == null ? null : v <= lim;
  if (!lim || (lim[0] == null && lim[1] == null)) return null;
  return (lim[0] == null || v >= lim[0]) && (lim[1] == null || v <= lim[1]);
}
const tag = ok => ok == null ? '' : ok ? '<span class="a-ok" style="padding:0 6px">✓</span>' : '<span class="a-warn" style="padding:0 6px">✗</span>';
const limTxt = (a,u) => a == null ? 'غير محدد' : Array.isArray(a) ? (a[0]===a[1] ? a[0] : `${a[0]==null?'':a[0]} – ${a[1]==null?'':a[1]}`) + (u||'') : a + (u||'');
function compute(){
  const L = limits(), cs = S.sets.map((_,i)=>calcSet(i));
  // فقد الثبات: مجموعة منقوعة مقابل قياسية بنفس Pb
  cs.forEach((c,i) => { const st = S.sets[i]; if (st.cond !== 'soak' || num(st.pb) == null) return; const j = S.sets.findIndex((x,k)=>k!==i && x.cond==='std' && num(x.pb) === num(st.pb));
    if (j >= 0 && cs[j].cstab && c.cstab != null) { c.loss = 100 * (1 - c.cstab / cs[j].cstab); c.ret = 100 - c.loss; c.lossRef = j; } });
  return { L, cs };
}
/* ---------- العرض ---------- */
function html(){
  return tabBar('Marshall','مارشال D6927 — ثبات وانسياب وحجوم الخلطة') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">اختبار مارشال — Marshall Stability, Flow & Volumetrics</h2>
   <p class="text-gray-600">${K.d6927.edition} (الثبات والانسياب) + ASTM D2726 (Gmb) + معادلات الحجوم من الملحق (أ) في دليل MOT. القيم المقيسة مدخلات؛ لا قيم افتراضية خاصة بالمعمل.</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid" id="ma_top"></div></div>
  <div class="section-card p-6 mb-6"><h3 class="font-bold mb-2">حدود المواصفة</h3><div class="a-grid" id="ma_lim"></div><div id="ma_limtxt"></div></div>
  <div class="section-card p-6 mb-6"><h3 class="font-bold mb-2">المجموعات (محتوى البيتومين)</h3><div class="no-print mb-2"><button class="tb-btn" onclick="MAR.addSet()">+ مجموعة</button></div><div style="overflow-x:auto"><table class="a-tbl" id="ma_sets"></table></div></div>
  <div class="section-card p-6 mb-6"><h3 class="font-bold mb-2">العينات</h3><div class="no-print mb-2"><button class="tb-btn" onclick="MAR.addSpec()">+ عينة</button></div><div style="overflow-x:auto"><table class="a-tbl" id="ma_specs"></table></div><div id="ma_msg"></div></div>
  <div class="section-card p-6 mb-6"><h3 class="font-bold mb-2">نتائج المجموعات</h3><div style="overflow-x:auto"><table class="a-tbl" id="ma_res"></table></div><div id="ma_eq" class="a-note"></div></div>
  <div class="report-sheet" id="ma_rpt"></div>`;
}
const opt = (v,cur,t) => `<option value="${v}"${v===cur?' selected':''}>${t}</option>`;
function top(){
  const lo = limitOptions(); if (!lo.find(x=>x.k===S.limSrc)) S.limSrc = '';
  g('ma_top').innerHTML = `
  <div><label>المشروع</label><input value="${esc(S.project)}" oninput="MAR.set('project',this.value)"></div>
  <div><label>رقم العينة / الخلطة</label><input value="${esc(S.sample)}" oninput="MAR.set('sample',this.value)"></div>
  <div><label>التاريخ</label><input type="date" value="${esc(S.date)}" oninput="MAR.set('date',this.value)"></div>
  <div><label>فحص بواسطة</label><input value="${esc(S.tester)}" oninput="MAR.set('tester',this.value)"></div>
  <div><label>جدول معامل الارتباط</label><select onchange="MAR.set('corrTable',this.value,1)">${opt('t1',S.corrTable,'D6927 جدول 1 (قطر 4 in.)')}${opt('t14',S.corrTable,'MOT جدول 14 (مارشال معدل D5581)')}</select></div>
  <div><label>إدخال الحمل</label><select onchange="MAR.set('loadMode',this.value,1)">${opt('dial',S.loadMode,'قراءة الحلقة × معامل الحلقة')}${opt('direct',S.loadMode,'حمل مباشر (جهاز رقمي)')}</select></div>
  ${S.loadMode==='dial' ? `<div><label>معامل الحلقة (حمل لكل قسم)</label><input type="number" step="any" value="${esc(S.ring)}" onchange="MAR.set('ring',this.value,1)"></div>
   <div><label>وحدة معامل الحلقة</label><select onchange="MAR.set('ringUnit',this.value,1)">${opt('kg',S.ringUnit,'كجم')}${opt('lb',S.ringUnit,'رطل-قوة')}${opt('n',S.ringUnit,'نيوتن')}</select></div>`
   : `<div><label>وحدة الحمل المدخل</label><select onchange="MAR.set('loadUnit',this.value,1)">${opt('kg',S.loadUnit,'كجم')}${opt('lb',S.loadUnit,'رطل-قوة')}${opt('n',S.loadUnit,'نيوتن')}</select></div>`}
  <div><label>وحدة قراءة الانسياب</label><select onchange="MAR.set('flowUnit',this.value,1)">${opt('in001',S.flowUnit,'0.01 in')}${opt('mm',S.flowUnit,'مم')}</select></div>
  ${S.flowUnit==='in001' ? `<div><label>تحويل 0.01 in إلى مم</label><select onchange="MAR.set('flowConv',this.value,1)">${opt('d6927',S.flowConv,'0.25 (D6927 8.1.6)')}${opt('exact',S.flowConv,'0.254 (تعريف البوصة)')}</select></div>`:''}`;
  const f = (k,l) => `<div><label>${l}</label><input type="number" step="any" value="${esc(S.man[k])}" onchange="MAR.man('${k}',this.value)"></div>`;
  g('ma_lim').innerHTML = `<div><label>مصدر الحدود</label><select onchange="MAR.set('limSrc',this.value,1)"><option value="">اختر</option>${lo.map(x=>opt(x.k,S.limSrc,x.label)).join('')}</select></div>` +
   ((S.limSrc==='mot'||S.limSrc==='saudi'||S.limSrc==='egypt') ? `<div><label>الفئة</label><select onchange="MAR.set('cls',this.value,1)">${(S.limSrc==='egypt'?[['light','خفيف المرور'],['medium','متوسط المرور'],['heavy','ثقيل المرور']].map(c=>opt(c[0],S.cls,c[1])):['A','B','C'].map(c=>opt(c,S.cls,'Class '+c))).join('')}</select></div><div><label>الطبقة</label><select onchange="MAR.set('layer',this.value,1)">${opt('surface',S.layer,'سطحية')}${opt('base',S.layer,'أساس')}</select></div>` : '') +
   (S.limSrc==='mot' ? `<div><label>NMS (مم) لحد VMA</label><select onchange="MAR.set('nms',this.value,1)"><option value="">-</option>${Object.keys(getProfile().marshallCriteria.minVmaPctByNmsMm).map(k=>opt(k,S.nms,k)).join('')}</select></div><div><label>مارشال معدل (D5581)</label><select onchange="MAR.set('modified',this.value==='1',1)">${opt('0',S.modified?'1':'0','لا')}${opt('1',S.modified?'1':'0','نعم')}</select></div>` : '') +
   (S.limSrc==='manual' ? f('stab','ثبات أدنى (كجم)')+f('flowMin','انسياب أدنى (مم)')+f('flowMax','انسياب أقصى (مم)')+f('vaMin','Va أدنى %')+f('vaMax','Va أقصى %')+f('vmaMin','VMA أدنى %')+f('vfaMin','VFA أدنى %')+f('vfaMax','VFA أقصى %')+f('lossMax','فقد ثبات أقصى %')+f('retMin','احتفاظ أدنى %')+f('dpMin','DP أدنى')+f('dpMax','DP أقصى') : '');
}
function tables(){
  const { L, cs } = compute();
  g('ma_limtxt').innerHTML = `<div class="a-note">المصدر: ${esc(L.src)}${L.blows!=null?' | عدد الضربات لكل وجه: '+L.blows:''}</div>` + L.note.map(t=>`<div class="a-note">${esc(t)}</div>`).join('');
  const si = (i,k,t,ph) => `<td><input ${t||'type="number" step="any"'} value="${esc(S.sets[i][k])}" onchange="MAR.setf(${i},'${k}',this.value)"></td>`;
  g('ma_sets').innerHTML = `<thead><tr><th>#</th><th>الاسم</th><th>Pb % من الخلطة</th><th>الحالة</th><th>Gmm</th><th>Gsb</th><th>Gb (رابط عند 25°م)</th><th>% المار 0.075 (للـDP)</th><th class="no-print"></th></tr></thead><tbody>` +
   S.sets.map((s,i)=>`<tr><td>${i+1}</td>${si(i,'name','type="text"')}${si(i,'pb')}<td><select onchange="MAR.setf(${i},'cond',this.value,1)">${opt('std',s.cond,`قياسي (حمام ${K.bath.c}°م)`)}${opt('soak',s.cond,'منقوع/مكيّف')}</select></td>${si(i,'gmm')}${si(i,'gsb')}${si(i,'gb')}${si(i,'p075')}<td class="no-print"><button class="tb-btn warn" onclick="MAR.delSet(${i})">×</button></td></tr>`).join('') + '</tbody>';
  const lunit = S.loadMode==='dial' ? 'قراءة الحلقة' : 'حمل ('+S.loadUnit+')';
  g('ma_specs').innerHTML = `<thead><tr><th>#</th><th>المجموعة</th><th>رقم العينة</th><th>A جاف (جم)</th><th>B SSD (جم)</th><th>C تحت الماء (جم)</th><th>الحجم B−C</th><th>Gmb</th><th>امتصاص %</th><th>السمك (مم)</th><th>${lunit}</th><th>الثبات المقاس (كجم)</th><th>معامل الارتباط</th><th>الثبات المصحح (كجم)</th><th>انسياب (${S.flowUnit==='mm'?'مم':'0.01 in'})</th><th>انسياب (مم)</th><th class="no-print"></th></tr></thead><tbody>` +
   S.specs.map((sp,i)=>{ const c = calcSet(sp.set).rs[calcSet(sp.set).idx.findIndex(x=>x.i===i)];
     const inp = (k,t) => `<td><input ${t||'type="number" step="any"'} value="${esc(sp[k])}" onchange="MAR.spec(${i},'${k}',this.value)"></td>`;
     return `<tr><td>${i+1}</td><td><select onchange="MAR.spec(${i},'set',this.value)">${S.sets.map((s,k)=>opt(String(k),String(sp.set),(k+1)+' '+esc(s.name))).join('')}</select></td>${inp('id','type="text"')}${inp('A')}${inp('B')}${inp('C')}<td class="calc">${r(c.vol,1)}</td><td class="calc">${r(c.gmb,3)}</td><td class="calc">${r(c.abs,1)}</td>${inp('h')}${S.loadMode==='dial'?inp('dial'):inp('load')}<td class="calc">${r(c.stab,1)}</td><td class="calc">${r(c.cf,2)}</td><td class="calc">${r(c.cstab,1)}</td>${inp('flow')}<td class="calc">${r(c.flowMm,2)}</td><td class="no-print"><button class="tb-btn warn" onclick="MAR.delSpec(${i})">×</button></td></tr>`; }).join('') + '</tbody>';
  const w = []; cs.forEach((c,i)=>{ c.warn.forEach(t=>w.push(`مجموعة ${i+1}: ${t}`)); c.rs.forEach((x,k)=>x.warn.forEach(t=>w.push(`مجموعة ${i+1} عينة ${k+1}: ${t}`))); });
  g('ma_msg').innerHTML = w.map(t=>`<div class="a-warn">${esc(t)}</div>`).join('') + `<div class="a-note">${K.bath.src}: حمام ${K.bath.c}±${K.bath.tolC}°م لمدة ${K.bath.minutes[0]}–${K.bath.minutes[1]} دقيقة (أو فرن ${K.bath.ovenMinutes[0]}–${K.bath.ovenMinutes[1]} دقيقة)، نقل ≤ ${K.bath.maxTransferSec} ث، سرعة تحميل ${K.bath.loadMmPerMin}±${K.bath.loadTol} مم/د، الاختبار خلال 24 ساعة من الدك.</div>`;
  const rows = [
   ['Gmb (3 منازل)', c=>r(c.gmb,3), null],
   ['الثبات المصحح (كجم)', c=>r(c.cstab,0), c=>judge(c.cstab,L.stabMin,'min'), ()=>'≥ '+limTxt(L.stabMin)],
   ['الانسياب (مم)', c=>r(c.flow,1), c=>judge(c.flow,L.flow,'range'), ()=>limTxt(L.flow)],
   ['%Gmm', c=>r(c.pGmm,2), null],
   ['Va % (AV)', c=>r(c.av,1), c=>judge(c.av,L.va,'range'), ()=>limTxt(L.va)],
   ['VMA %', c=>r(c.vma,1), c=>judge(c.vma,L.vmaMin,'min'), ()=>'≥ '+limTxt(L.vmaMin)],
   ['VFA %', c=>r(c.vfa,1), c=>judge(c.vfa,L.vfa,'range'), ()=>limTxt(L.vfa)],
   ['Gse', c=>r(c.gse,3), null], ['Pbe %', c=>r(c.pbe,1), null],
   ['DP', c=>r(c.dp,2), c=>judge(c.dp,L.dp,'range'), ()=>limTxt(L.dp)],
   ['فقد الثبات %', c=>c.loss!=null?r(c.loss,1)+' (مقابل مجموعة '+(c.lossRef+1)+')':'-', c=>judge(c.loss,L.lossMax,'max'), ()=>'≤ '+limTxt(L.lossMax)],
   ['احتفاظ الثبات %', c=>r(c.ret,1), c=>judge(c.ret,L.retMin,'min'), ()=>'≥ '+limTxt(L.retMin)]
  ];
  g('ma_res').innerHTML = `<thead><tr><th>البند</th>${S.sets.map((s,i)=>`<th>${i+1} ${esc(s.name)} (Pb ${esc(s.pb)||'-'})</th>`).join('')}<th>الحد</th></tr></thead><tbody>` +
   rows.map(x=>`<tr><td>${x[0]}</td>${cs.map(c=>`<td class="calc">${x[1](c)} ${x[2]?tag(x[2](c)):''}</td>`).join('')}<td>${x[3]?x[3]().replace(/^[≥≤] (?=غير محدد)/,''):''}</td></tr>`).join('') + '</tbody>';
  const E = K.eq; g('ma_eq').innerHTML = ['corr','gmb','pGmm','av','vma','vfa','gse','pbe','dp','loss'].map(k=>`${E[k].t} <span class="a-src">${E[k].s}</span>`).join('<br>');
  return { L, cs };
}
function report({L,cs}){
  const p = getProfile();
  g('ma_rpt').innerHTML = `<h2>Marshall Test Report — ${esc(S.sample)||'-'}</h2>
  ${RE.trio(K.d6927.edition + ' Marshall Stability and Flow + D2726 Gmb', 'D6927 6.1–6.4, 7.1, 8.1, Table 1' + (S.corrTable==='t14'?' / MOT Table 14':'') + '; D2726 11.1; MOT Appendix A')}
  <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Date: ${esc(S.date)||'-'}</div><div>Tested by: ${esc(S.tester)||'-'}</div><div>Limits source: ${esc(RE.marshallLimSrc(S.limSrc, p))}</div></div>
  <table class="a-tbl"><thead><tr><th>#</th><th>Set</th><th>Gmb</th><th>Corrected stability (kg / N)</th><th>Flow (mm)</th></tr></thead><tbody>` +
  S.specs.map((sp,i)=>{ const c = calcSet(sp.set).rs[calcSet(sp.set).idx.findIndex(x=>x.i===i)]; return `<tr><td>${i+1} ${esc(sp.id)}</td><td>${sp.set+1}</td><td>${r(c.gmb,3)}</td><td>${r(c.cstab,0)} / ${c.cstab!=null?Math.round(c.cstab*9.80665/50)*50:'-'}</td><td>${r(c.flowMm,2)}</td></tr>`; }).join('') + `</tbody></table>
  <table class="a-tbl" style="margin-top:8px"><thead><tr><th>Item</th>${S.sets.map((s,i)=>`<th>${esc(s.name)} (Pb ${esc(s.pb)||'-'})</th>`).join('')}</tr></thead><tbody>` +
  [['Gmb',c=>r(c.gmb,3)],['Corrected stability (kg)',c=>r(c.cstab,0)],['Flow (mm)',c=>r(c.flow,1)],['Va %',c=>r(c.av,1)],['VMA %',c=>r(c.vma,1)],['VFA %',c=>r(c.vfa,1)],['Pbe %',c=>r(c.pbe,1)],['DP',c=>r(c.dp,2)],['Stability loss %',c=>r(c.loss,1)]].map(x=>`<tr><td>${x[0]}</td>${cs.map(c=>`<td>${x[1](c)}</td>`).join('')}</tr>`).join('') + `</tbody></table>
  <div class="a-note">${RE.marshallNotes(S.limSrc, p, S).map(esc).join(' | ')}</div>${RE.sign('Tested by')}`;
}
function all(){ top(); const c = tables(); report(c); saveTab('Marshall'); }
function mount(){ g('sectionMarshall').innerHTML = html(); all(); }
window.MAR = {
  set(k,v,re){ S[k]=v; if (re) all(); else { report(compute()); saveTab('Marshall'); } },
  man(k,v){ S.man[k]=v; all(); }, setf(i,k,v,re){ S.sets[i][k]=v; all(); },
  spec(i,k,v){ S.specs[i][k] = k==='set' ? parseInt(v,10) : v; all(); },
  addSet(){ S.sets.push(newSet(S.sets.length+1)); all(); },
  delSet(i){ if (S.sets.length<2) return; S.sets.splice(i,1); S.specs = S.specs.filter(s=>s.set!==i).map(s=>Object.assign(s,{ set: s.set>i? s.set-1 : s.set })); all(); },
  addSpec(){ S.specs.push(newSpec(S.sets.length-1)); all(); }, delSpec(i){ S.specs.splice(i,1); all(); }
};
TAB_HOOKS.Marshall = {
  onShow(){ if (!g('ma_specs')) mount(); }, onProfile(){ if (g('ma_specs')) { S.limSrc=''; mount(); } },
  getState(){ return JSON.parse(JSON.stringify(S)); }, setState(s){ S = Object.assign(blank(), s); mount(); }, reset(){ S = blank(); mount(); },
  isDone(){ const { cs } = compute(); return cs.some(c => c.cstab != null && c.flow != null); },
  demo(){ // مثال تجريبي لتجربة الحسابات فقط، وليس نتيجة فعلية
    S = blank(); S.project = 'Demo example (not an actual result)'; S.sample = 'Example'; S.ring = '10'; S.ringUnit = 'kg'; S.flowUnit = 'mm';
    S.sets = [Object.assign(newSet(1), { pb:'5.0', gmm:'2.500', gsb:'2.650', gb:'1.030', p075:'5.0' })];
    S.specs = [['1200','1250','700','63.5','150','3.0'],['1202','1252','701','63.5','152','3.2'],['1198','1249','699','63.5','148','2.8']].map(a=>Object.assign(newSpec(0),{ A:a[0],B:a[1],C:a[2],h:a[3],dial:a[4],flow:a[5] }));
    mount(); }
};
})();
