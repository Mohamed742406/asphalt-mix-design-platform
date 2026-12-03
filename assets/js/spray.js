/* تبويب الرش: معدل الرش بلوح (D2995-14) + مقارنة بحدود الكود السعودي 8-3 / 8-4 */
(function(){
const K = window.ASPH_D2995, g = id => document.getElementById(id);
const padRow = () => ({ pos:'', tare:'', gross:'' });
const run = n => ({ name:'Test '+n, kind:'prime', grade:'', temp:'', G:'', option:'A', solids:'', padArea:'', padUnit:'ft2', pads:[padRow(),padRow(),padRow()] });
const blank = () => ({ project:'', date:'', tester:'', limMode:'profile', man:{ rMin:'', rMax:'', tMin:'', tMax:'' }, runs:[run(1)] });
let S = blank();
const r = (v,d) => v == null || !isFinite(v) ? '-' : v.toFixed(d);
const avg = a => { a = a.filter(x=>x!=null); return a.length ? a.reduce((x,y)=>x+y,0)/a.length : null; };
function profSpray(){ const p = getProfile(); return p.spray || null; }
function limFor(R){
  if (S.limMode === 'manual') { const m = S.man; return { src:'مدخل مستخدم بدون مصدر', rate:[num(m.rMin),num(m.rMax)], temp:[num(m.tMin),num(m.tMax)] }; }
  const sp = profSpray();
  if (sp && sp.mode === 'kgm2') { const G = num(R.G), kg = sp.binderKgPerM2;
    return { src: sp.src, srcEn: sp.srcEn, temp: null, kg, aggKg: sp.aggregateKgPerM2,
      rate: G ? [kg[0]/G, kg[1]/G] : null,
      conv: G ? `لتر/م² = كجم/م² ÷ G (${G})` : 'أدخل الوزن النوعي G لتحويل الحدود من كجم/م² إلى لتر/م²' }; }
  if (!sp || !R.grade) return { src: sp ? 'اختر الدرجة' : 'لا حدود في هذا البروفايل (استعمل الإدخال اليدوي)', rate:null, temp:null };
  const rt = R.kind === 'prime' ? sp.primeRateLPerM2 : sp.tackRateLPerM2, tp = R.kind === 'prime' ? sp.primeTempC : sp.tackTempC;
  const a = rt.rows.find(x=>x.grade===R.grade), b = tp.rows.find(x=>x.grade===R.grade);
  return { src: `${rt.src} | ${tp.src}`, rate: a ? a.range : null, temp: b ? b.range : null, noteRate: rt.src };
}
function calc(R){
  const o = { warn:[], pads:[] }, G = num(R.G);
  const u = K.areaUnits.factors[R.padUnit] ? R.padUnit : 'ft2', aIn = num(R.padArea);
  const area = aIn == null ? K.pad.ft2 : aIn * K.areaUnits.factors[u];
  if (aIn != null && Math.abs(area - K.pad.ft2) > 1e-9) o.warn.push('مساحة بلتة غير قياسية: المعادلتان مكتوبتان لبلتة 1 ft2 وتُقسمان هنا على مساحة البلتة (امتداد من المنصة، ليس نص D2995)');
  R.pads.forEach(p => { const t = num(p.tare), gr = num(p.gross), c = {};
    if (t != null && gr != null) { c.A = gr - t; if (c.A <= 0) { o.warn.push('كتلة المادة غير موجبة: بلتة غير مغطاة أو خطأ إدخال (8.1: أهمل غير المغطى)'); c.A = null; }
      else if (G) { c.ml = c.A / G; c.lm2 = c.ml * K.factors.lPerMl * K.factors.ft2PerM2 / area; c.gal = c.ml * K.factors.galPerMl * K.factors.ft2PerYd2 / area; } }
    o.pads.push(c); });
  o.lm2 = avg(o.pads.map(c=>c.lm2)); o.gal = avg(o.pads.map(c=>c.gal));
  const s = num(R.solids); if (R.option === 'B') { if (s != null) { o.rlm2 = o.lm2 != null ? o.lm2 * s / 100 : null; o.rgal = o.gal != null ? o.gal * s / 100 : null; } }
  return o;
}
const tag = ok => ok == null ? '' : ok ? '<span class="a-ok" style="padding:0 6px">✓</span>' : '<span class="a-warn" style="padding:0 6px">✗</span>';
const inR = (v,rg) => (v == null || !rg || (rg[0]==null && rg[1]==null)) ? null : (rg[0]==null||v>=rg[0]) && (rg[1]==null||v<=rg[1]);
function html(){
  return tabBar('Spray','معدل الرش D2995 — MC / RC / مستحلب') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">معدل رش الرابط (طبقة أولية / لاصقة) بالبلتات</h2>
   <p class="text-gray-600">${K.edition}: بلتات جيوتكستايل 12×12 بوصة تُوزن قبل وبعد الرش. المعدل حجمي (لتر/م2) عند حرارة الرش. لا تحويل من كتلة إلى حجم بدون وزن نوعي يدخله المستخدم.</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid" id="s_top"></div></div><div id="s_runs"></div>
  <div class="section-card p-6 mb-6 no-print"><button class="tb-btn" onclick="SPR.addRun()">+ اختبار رش</button></div>
  <div class="report-sheet" id="s_rpt"></div>`;
}
function top(){
  const sp = profSpray();
  g('s_top').innerHTML = `<div><label>المشروع</label><input type="text" value="${esc(S.project)}" onchange="SPR.set('project',this.value)"></div><div><label>التاريخ</label><input type="date" value="${esc(S.date)}" onchange="SPR.set('date',this.value)"></div><div><label>فحص بواسطة</label><input type="text" value="${esc(S.tester)}" onchange="SPR.set('tester',this.value)"></div>
   <div><label>مصدر الحدود</label><select onchange="SPR.set('limMode',this.value,1)"><option value="profile"${S.limMode==='profile'?' selected':''}>البروفايل الحالي${sp?'':' (لا حدود)'}</option><option value="manual"${S.limMode==='manual'?' selected':''}>يدوي</option></select></div>` +
   (S.limMode==='manual' ? [['rMin','معدل أدنى لتر/م2'],['rMax','معدل أقصى لتر/م2'],['tMin','حرارة أدنى °م'],['tMax','حرارة أقصى °م']].map(([k,l])=>`<div><label>${l}</label><input type="number" step="any" value="${esc(S.man[k])}" onchange="SPR.man('${k}',this.value)"></div>`).join('') : '');
}
function runs(){
  const sp = profSpray(), outs = [];
  g('s_runs').innerHTML = S.runs.map((R,i)=>{ const c = calc(R), L = limFor(R); outs.push({c,L});
    const rt0 = sp ? (R.kind==='prime' ? sp.primeRateLPerM2 : sp.tackRateLPerM2) : null;
    const grades = rt0 ? rt0.rows.map(x=>x.grade) : [];
    const f = (k,l,t) => `<div><label>${l}</label><input ${t||'type="number" step="any"'} value="${esc(R[k])}" onchange="SPR.run(${i},'${k}',this.value)"></div>`;
    const t = num(R.temp);
    const rateTxt = L.rate ? (L.kg ? L.rate[0].toFixed(3)+' – '+L.rate[1].toFixed(3) : (L.rate[0]??'')+' – '+(L.rate[1]??'')) + ' لتر/م2' : 'غير محدد';
    return `<div class="section-card p-6 mb-6"><div class="flex justify-between"><input type="text" value="${esc(R.name)}" style="max-width:240px" onchange="SPR.run(${i},'name',this.value)"><button class="tb-btn warn no-print" onclick="SPR.delRun(${i})">حذف</button></div>
    <div class="a-grid"><div><label>النوع</label><select onchange="SPR.run(${i},'kind',this.value,1)"><option value="prime"${R.kind==='prime'?' selected':''}>طبقة أولية (Prime، MC/مستحلب)</option><option value="tack"${R.kind==='tack'?' selected':''}>طبقة لاصقة (Tack، RC/مستحلب)</option></select></div>
     <div><label>الدرجة (لحدود البروفايل)</label><select onchange="SPR.run(${i},'grade',this.value,1)"><option value="">-</option>${grades.map(x=>`<option${x===R.grade?' selected':''}>${esc(x)}</option>`).join('')}</select></div>
     ${f('temp','حرارة الرش °م')}${f('G','الوزن النوعي عند حرارة الرش (G)')}
     <div><label>الخيار</label><select onchange="SPR.run(${i},'option',this.value,1)"><option value="A"${R.option==='A'?' selected':''}>A: وزن فوري (معدل الرش)</option><option value="B"${R.option==='B'?' selected':''}>B: مستحلب + معدل متبقي</option></select></div>
     ${R.option==='B'?f('solids','نسبة المواد الصلبة % (من شهادة المستحلب)'):''}${f('padArea','مساحة البلتة (فارغ = القياسي 12×12 بوصة = 1 قدم²، D2995 5.1)')}
     <div><label>وحدة مساحة البلتة</label><select onchange="SPR.run(${i},'padUnit',this.value,1)">${['ft2','in2','cm2'].map(u2=>`<option value="${u2}"${(R.padUnit||'ft2')===u2?' selected':''}>${K.areaUnits.ar[u2]}</option>`).join('')}</select></div></div>
    <div style="overflow-x:auto"><table class="a-tbl" style="margin-top:8px"><thead><tr><th>#</th><th>موضع البلتة</th><th>كتلة البلتة والشريط قبل (جم)</th><th>الكتلة بعد الرش${R.option==='B'?' والتجفيف':''} (جم)</th><th>A (جم)</th><th>A/G (مل)</th><th>لتر/م2</th><th>gal/yd2</th><th class="no-print"></th></tr></thead><tbody>` +
    R.pads.map((p,k)=>`<tr><td>${k+1}</td><td><input type="text" value="${esc(p.pos)}" onchange="SPR.pad(${i},${k},'pos',this.value)"></td><td><input type="number" step="any" value="${esc(p.tare)}" onchange="SPR.pad(${i},${k},'tare',this.value)"></td><td><input type="number" step="any" value="${esc(p.gross)}" onchange="SPR.pad(${i},${k},'gross',this.value)"></td><td class="calc">${r(c.pads[k].A,1)}</td><td class="calc">${r(c.pads[k].ml,1)}</td><td class="calc">${r(c.pads[k].lm2,3)}</td><td class="calc">${r(c.pads[k].gal,3)}</td><td class="no-print"><button class="tb-btn warn" onclick="SPR.delPad(${i},${k})">×</button></td></tr>`).join('') +
    `<tr><td colspan="6"><b>المتوسط</b></td><td class="calc">${r(c.lm2,3)} ${tag(inR(c.lm2,L.rate))}</td><td class="calc">${r(c.gal,3)}</td><td class="no-print"></td></tr>${R.option==='B'?`<tr><td colspan="6">المعدل المتبقي (10.1)</td><td class="calc">${r(c.rlm2,3)}</td><td class="calc">${r(c.rgal,3)}</td><td class="no-print"></td></tr>`:''}</tbody></table></div>
    <div class="no-print mt-2"><button class="tb-btn" onclick="SPR.addPad(${i})">+ بلتة</button></div>
    <div class="a-note">حد المعدل: ${rateTxt} | حد الحرارة: ${L.temp?`${L.temp[0]??''} – ${L.temp[1]??''} °م`:'غير محدد'} ${t!=null?tag(inR(t,L.temp)):''}<br>المصدر: ${esc(L.src)}${L.kg?`<br>الحد كما طُبع: ${L.kg[0]} – ${L.kg[1]} كجم/م² أسفلت، وركام الطبقة الختامية ${L.aggKg[0]} – ${L.aggKg[1]} كجم/م² (نفس الجدول). ${esc(L.conv)}`:''}</div>` +
    c.warn.map(x=>`<div class="a-warn">${esc(x)}</div>`).join('') + '</div>'; }).join('');
  return outs;
}
function kgNote(outs){
  const L = (outs||[]).map(o=>o.L).find(x=>x && x.kg); if (!L) return '';
  return `<div class="a-note">Profile limit (${esc(L.srcEn||'Table 1-5-15')}): binder ${L.kg[0]}-${L.kg[1]} kg/m2; final-layer aggregate ${L.aggKg[0]}-${L.aggKg[1]} kg/m2 (same table). Converted L/m2 = kg/m2 / G with the user-entered G of each test.</div>`;
}
function report(outs){
  const p = getProfile(), E = K.eq;
  g('s_rpt').innerHTML = `<h2>Spray Application Rate Report — ${esc(S.project)||'-'}</h2>
  ${RE.trio(K.edition + ' Estimating Application Rate', '8.1–8.2 (Eq. 1 and 2), 10.1 / Table 1, 5.1')}
  <div class="rpt-trio"><div>Date: ${esc(S.date)||'-'}</div><div>Tested by: ${esc(S.tester)||'-'}</div></div>
  <table class="a-tbl"><thead><tr><th>Test</th><th>Type / grade</th><th>Spray temp. °C</th><th>G</th><th>Plate area</th><th>Plates</th><th>Rate L/m2</th><th>gal/yd2</th><th>Residual L/m2</th><th>Limit L/m2</th></tr></thead><tbody>` +
  S.runs.map((R,i)=>{ const {c,L} = outs[i]; return `<tr><td>${esc(R.name)}</td><td>${R.kind==='prime'?'Prime':'Tack'} ${esc(R.grade)}</td><td>${esc(R.temp)||'-'}</td><td>${esc(R.G)||'-'}</td><td>${R.padArea===''||R.padArea==null?'12x12 in (1 ft2)':esc(R.padArea)+' '+({ft2:'ft2',in2:'in2',cm2:'cm2'}[R.padUnit]||'ft2')}</td><td>${c.pads.filter(x=>x.lm2!=null).length}</td><td>${r(c.lm2,3)}</td><td>${r(c.gal,3)}</td><td>${r(c.rlm2,3)}</td><td>${L.rate?(L.kg?L.rate[0].toFixed(3)+' – '+L.rate[1].toFixed(3):(L.rate[0]??'')+' – '+(L.rate[1]??'')):'-'}</td></tr>`; }).join('') +
  `</tbody></table><div class="a-note">Rate L/m2 = (A/G) x 0.001 L/mL x 10.764 ft2/m2 (8.2 Eq. 2, for a 1 ft2 plate) | Residual rate = spray rate x solids % / 100 (10.1 and Table 1)</div>${kgNote(outs)}${RE.sign('Tested by')}`;
}
function all(){ top(); const o = runs(); report(o); saveTab('Spray'); }
function mount(){ g('sectionSpray').innerHTML = html(); all(); }
window.SPR = { set(k,v,re){ S[k]=v; all(); }, man(k,v){ S.man[k]=v; all(); }, run(i,k,v){ S.runs[i][k]=v; if (k==='kind') S.runs[i].grade=''; all(); }, pad(i,k,f,v){ S.runs[i].pads[k][f]=v; all(); },
  addRun(){ S.runs.push(run(S.runs.length+1)); all(); }, delRun(i){ if (S.runs.length>1) S.runs.splice(i,1); all(); }, addPad(i){ S.runs[i].pads.push(padRow()); all(); }, delPad(i,k){ if (S.runs[i].pads.length>1) S.runs[i].pads.splice(k,1); all(); } };
TAB_HOOKS.Spray = { onShow(){ if (!g('s_runs')) mount(); }, onProfile(){ if (g('s_runs')) mount(); }, getState(){ return JSON.parse(JSON.stringify(S)); }, setState(s){ S = Object.assign(blank(), s); (S.runs||[]).forEach(R=>{ if (R.padArea === undefined) R.padArea = R.padFt2 !== undefined ? R.padFt2 : ''; R.padUnit = R.padUnit || 'ft2'; delete R.padFt2; }); mount(); }, reset(){ S = blank(); mount(); },
  isDone(){ return S.runs.some(R=>calc(R).lm2 != null); },
  demo(){ S = blank(); S.project = 'Demo example (not an actual result)'; S.runs[0].temp = '60'; S.runs[0].G = '1.000'; S.runs[0].pads = [['A','100.0','130.0'],['B','100.0','129.0'],['C','100.0','131.0']].map(a=>({pos:a[0],tare:a[1],gross:a[2]})); mount(); } };
})();
