/* تبويب الوزن النوعي الأقصى Gmm — ASTM D2041/D2041M-19 */
(function(){
const K = window.ASPH_D2041, g = id => document.getElementById(id);
const row = () => ({ id:'', proc:'bowlWater', A:'', Asd:'', B:'', C:'', D:'', E:'', temp:'', kpa:'', vmin:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', nmas:'', gsb:'', gb:'', pb:'', mode:'portions', sec11:false, rows:[row()] });
let S = blank();

function calcRow(r){
  const o = { warn:[] }, A = num(r.A); if (A == null) return o;
  const dA = (S.sec11 && num(r.Asd) != null) ? num(r.Asd) : A; // 11.4: كتلة السطح الجاف في المقام
  if (S.sec11 && num(r.Asd) == null) o.warn.push('أدخل كتلة السطح الجاف النهائية (11.4).');
  let den = null;
  if (r.proc === 'bowlWater') { const B = num(r.B), C = num(r.C); if (B != null && C != null) den = dA - (C - B); }
  else { const D = num(r.D), E = num(r.E); if (D != null && E != null) den = dA + D - E; }
  if (den != null) { if (den <= 0) o.warn.push('المقام غير موجب: راجع الكتل.'); else o.gmm = A / den; }
  const t = num(r.temp); if (t != null && Math.abs(t - K.waterTempC.value) > K.waterTempC.tol) o.warn.push(`حرارة الماء خارج ${K.waterTempC.value}±${K.waterTempC.tol}°م (${K.waterTempC.src}).`);
  const p = num(r.kpa); if (p != null && Math.abs(p - K.vacuum.kPa) > K.vacuum.tolKPa + 1e-9) o.warn.push(`الضغط المتبقي خارج ${K.vacuum.kPa}±${K.vacuum.tolKPa} kPa (${K.vacuum.src}).`);
  const v = num(r.vmin); if (v != null && Math.abs(v - K.vacuum.minutes) > K.vacuum.tolMinutes) o.warn.push(`مدة التفريغ خارج ${K.vacuum.minutes}±${K.vacuum.tolMinutes} دقيقة (${K.vacuum.src}).`);
  if (S.rows.length > 1 && A < K.minPortionG.value) o.warn.push(`جزء أقل من ${K.minPortionG.value} جم (${K.minPortionG.src}).`);
  return o;
}
function calcAll(){
  const rs = S.rows.map(calcRow), out = { rs, warn:[] };
  const valid = rs.map((x,i)=>({x,i})).filter(a => a.x.gmm != null);
  const totalA = S.rows.reduce((a,r)=>a+(num(r.A)||0),0);
  if (S.nmas !== '') { const m = K.minSampleG.rows.find(x => String(x.nmas) === S.nmas); const need = m ? m.g : null;
    if (need && S.mode === 'portions' && totalA && totalA < need) out.warn.push(`كتلة العينة الكلية ${totalA} جم أقل من الحد الأدنى ${need} جم (${K.minSampleG.src}).`);
    if (need && S.mode === 'replicates') S.rows.forEach((r,i) => { const a = num(r.A); if (a != null && a < need) out.warn.push(`الاختبار ${i+1}: ${a} جم أقل من ${need} جم (${K.minSampleG.src}).`); }); }
  if (valid.length) {
    if (S.mode === 'portions') { const w = valid.reduce((a,v)=>a+num(S.rows[v.i].A),0); out.final = valid.reduce((a,v)=>a+v.x.gmm*num(S.rows[v.i].A),0)/w; out.finalLabel = valid.length>1 ? 'المتوسط الموزون بكتلة A ('+K.portions.src+')' : 'Gmm'; }
    else { out.final = valid.reduce((a,v)=>a+v.x.gmm,0)/valid.length; out.finalLabel = 'متوسط الاختبارات (للمعلومة)';
      if (valid.length === 2) { const d = Math.abs(valid[0].x.gmm - valid[1].x.gmm), P = (S.sec11 && S.rows.every(r=>r.proc==='bowlWater') ? K.precision.sec11Bowl : K.precision.noSec11);
        out.diff = d; out.d2sSingle = P.singleD2s; out.d2sMulti = P.multiD2s;
        if (d > P.singleD2s) out.warn.push(`الفرق بين النتيجتين ${d.toFixed(4)} أكبر من حد المشغل الواحد d2s = ${P.singleD2s} (${K.precision.src}).`); else out.ok = `الفرق ${d.toFixed(4)} ضمن d2s للمشغل الواحد (${P.singleD2s}) (${K.precision.src}).`; } }
  }
  return out;
}
function html(){
  return tabBar('Gmm','الوزن النوعي الأقصى D2041 — حفظ / استيراد') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">الوزن النوعي الأقصى للخلطة — Theoretical Maximum Specific Gravity (Gmm)</h2>
   <p class="text-gray-600">${K.edition} | النتيجة نسبة كتل بدون عامل ماء. تُعرض Gmm لثلاث منازل عشرية (${K.report.src}).</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid" id="gm_top"></div></div>
  <div class="section-card p-6 mb-6"><div class="no-print flex gap-2 mb-2 flex-wrap"><button class="tb-btn" onclick="GMM.add()">+ تحديد</button></div>
   <div style="overflow-x:auto"><table class="a-tbl" id="gm_tbl"></table></div><div id="gm_msg"></div><div id="gm_res" class="a-grid" style="margin-top:8px"></div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">بيانات الإدخال والحسابات باستخدام متوسط Gmm</h3>
   <div class="a-grid"><div><label>Gsb (الوزن النوعي الكلي للركام)</label><input type="number" step="any" value="${esc(S.gsb)}" oninput="GMM.set('gsb',this.value,true)"></div>
    <div><label>Gb (الوزن النوعي للأسفلت)</label><input type="number" step="any" value="${esc(S.gb)}" oninput="GMM.set('gb',this.value,true)"></div>
    <div><label>Pb (% أسفلت بوزن الخلطة)</label><input type="number" step="any" value="${esc(S.pb)}" oninput="GMM.set('pb',this.value,true)"></div></div>
   <div id="gm_calc" class="a-grid" style="margin-top:8px"></div>
   <div class="a-note">Gse = (100 − Pb) / (100/Gmm − Pb/Gb)، Pbe = Pb − Gb(100−Pb)(Gse−Gsb)/(Gsb·Gse): المصدر دليل MOT ملحق (أ) (نفس معادلات تبويب مارشال). Pba مشتقة منهما: Pba = 100·Gb·(Gse−Gsb)/(Gsb·Gse).</div></div>
  <div class="report-sheet" id="gm_rpt"></div>`;
}
function top(){
  g('gm_top').innerHTML = `
   <div><label>المشروع</label><input value="${esc(S.project)}" oninput="GMM.set('project',this.value)"></div>
   <div><label>رقم العينة</label><input value="${esc(S.sample)}" oninput="GMM.set('sample',this.value)"></div>
   <div><label>التاريخ</label><input type="date" value="${esc(S.date)}" oninput="GMM.set('date',this.value)"></div>
   <div><label>فحص بواسطة</label><input value="${esc(S.tester)}" oninput="GMM.set('tester',this.value)"></div>
   <div><label>الحجم الاسمي الأقصى <span class="a-src">${K.minSampleG.src}</span></label><select onchange="GMM.set('nmas',this.value,true)"><option value="">-</option>${K.minSampleG.rows.map(x=>`<option value="${x.nmas}"${S.nmas===String(x.nmas)?' selected':''}>${x.label} (≥ ${x.g} جم)</option>`).join('')}</select></div>
   <div><label>الصفوف تمثل</label><select onchange="GMM.set('mode',this.value,true)"><option value="portions"${S.mode==='portions'?' selected':''}>أجزاء من عينة واحدة (${K.portions.src})</option><option value="replicates"${S.mode==='replicates'?' selected':''}>اختبارات مكررة (دقة ${K.precision.src})</option></select></div>
   <div><label>ركام ماص للماء: إجراء القسم 11 <span class="a-src">11.4</span></label><select onchange="GMM.set('sec11',this.value==='1',true)"><option value="0">لا</option><option value="1"${S.sec11?' selected':''}>نعم (كتلة السطح الجاف في المقام)</option></select></div>`;
}
function table(){
  const c = calcAll();
  const th = `<thead><tr><th>#</th><th>الإجراء</th><th>A: كتلة العينة (جم)</th>${S.sec11?'<th>A السطح الجاف (جم)</th>':''}<th>B وعاء تحت الماء</th><th>C وعاء+عينة تحت الماء</th><th>D وعاء/دورق+ماء</th><th>E +عينة+ماء</th><th>حرارة الماء °م</th><th>الضغط kPa</th><th>مدة التفريغ د</th><th>Gmm</th><th class="no-print"></th></tr></thead>`;
  const inp = (i,k,dis) => `<td><input type="number" step="any" value="${esc(S.rows[i][k])}" ${dis?'disabled style="background:#e5e7eb"':''} onchange="GMM.row(${i},'${k}',this.value)"></td>`;
  g('gm_tbl').innerHTML = th + '<tbody>' + S.rows.map((r,i) => { const w = r.proc === 'bowlWater';
    return `<tr><td>${i+1}</td><td><select onchange="GMM.row(${i},'proc',this.value,true)"><option value="bowlWater"${w?' selected':''}>وعاء تحت الماء</option><option value="bowlAir"${r.proc==='bowlAir'?' selected':''}>وعاء في الهواء</option><option value="flask"${r.proc==='flask'?' selected':''}>دورق</option></select></td>
     ${inp(i,'A')}${S.sec11?inp(i,'Asd'):''}${inp(i,'B',!w)}${inp(i,'C',!w)}${inp(i,'D',w)}${inp(i,'E',w)}${inp(i,'temp')}${inp(i,'kpa')}${inp(i,'vmin')}
     <td class="calc">${c.rs[i].gmm!=null?c.rs[i].gmm.toFixed(K.report.dp):'-'}</td><td class="no-print"><button class="tb-btn warn" onclick="GMM.del(${i})">×</button></td></tr>`; }).join('') + '</tbody>';
  const w = [...c.warn, ...c.rs.flatMap((x,i)=>x.warn.map(t=>`تحديد ${i+1}: ${t}`))];
  g('gm_msg').innerHTML = w.map(t=>`<div class="a-warn">${t}</div>`).join('') + (c.ok?`<div class="a-ok">${c.ok}</div>`:'') + `<div class="a-note">المعادلات: ${K.eq.bowlWater.text} (${K.eq.bowlWater.src}) | ${K.eq.bowlAir.text} (${K.eq.bowlAir.src}، ${K.eq.flask.src}). الغطاء/الدورق: ${K.eq.flask.sym}</div>`;
  g('gm_res').innerHTML = c.final!=null ? `<div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">${c.finalLabel}</div><div style="font-weight:800;font-size:1.4rem">${c.final.toFixed(K.report.dp)}</div></div>` : '';
  return c;
}
function report(c){
  const p = getProfile(), proc = { bowlWater:'Bowl, weighing in water', bowlAir:'Bowl, weighing in air', flask:'Flask' };
  g('gm_rpt').innerHTML = `<h2>Theoretical Maximum Specific Gravity Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Theoretical Maximum Specific Gravity', [...new Set(S.rows.map(r=>({bowlWater:'10.1.1 Eq. 1',bowlAir:'10.1.2 Eq. 2',flask:'10.1.3 Eq. 3'}[r.proc])))].join(', ') + ', ' + K.report.src + (S.sec11?', '+K.surfaceDry.src:''))}
   <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Date: ${esc(S.date)||'-'}</div><div>Tested by: ${esc(S.tester)||'-'}</div><div>Number of determinations: ${S.rows.length}</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>Procedure</th><th>A (g)</th><th>Gmm</th></tr></thead><tbody>${S.rows.map((r,i)=>`<tr><td>${i+1}</td><td>${proc[r.proc]}</td><td>${esc(r.A)||'-'}</td><td>${c.rs[i].gmm!=null?c.rs[i].gmm.toFixed(K.report.dp):'-'}</td></tr>`).join('')}</tbody></table>
   ${window.MR&&MR.summary?MR.summary('Gmm'):''}<p><b>${c.finalLabel==='Gmm'||!c.finalLabel?'Gmm':(S.mode==='portions'?'Mass-weighted mean by A ('+K.portions.src+')':'Mean of tests (for information)')}: ${c.final!=null?c.final.toFixed(K.report.dp):'-'}</b></p>${RE.sign('Tested by')}`;
}
function gcalc(c){ const el = g('gm_calc'); if (!el) return; const Gmm=c.final, Gsb=num(S.gsb), Gb=num(S.gb), Pb=num(S.pb); let gse=null,pba=null,pbe=null;
  if (Gmm!=null&&Gb!=null&&Pb!=null){ const d=100/Gmm-Pb/Gb; if (d>0) gse=(100-Pb)/d; }
  if (gse!=null&&Gsb!=null&&Gb!=null){ pba=100*Gb*(gse-Gsb)/(Gsb*gse); pbe=Pb-Gb*(100-Pb)*(gse-Gsb)/(Gsb*gse); }
  const f=(v,d)=>v==null?'-':v.toFixed(d); el.innerHTML=[['Gmm (المتوسط)',f(Gmm,3)],['Gse',f(gse,3)],['Pba %',f(pba,2)],['Pbe %',f(pbe,2)]].map(([a,b])=>`<div style="background:#16233b;border-radius:8px;padding:8px"><div class="a-note">${a}</div><div style="font-weight:800;font-size:1.2rem">${b}</div></div>`).join(''); }
function all(){ top(); const c = table(); gcalc(c); report(c); saveTab('Gmm'); }
function mount(){ g('sectionGmm').innerHTML = html(); all(); }
window.GMM_DATA = () => ({ S, K, c: calcAll(), num });
window.GMM_FINAL = () => calcAll().final;
window.GMM_CALC = st => { const keep = S; S = Object.assign(blank(), st); try { const c = calcAll(); return { S, c }; } finally { S = keep; } };
window.GMM = {
  set(k,v,re){ S[k]=v; if (re) all(); else { report(calcAll()); saveTab('Gmm'); } },
  add(){ S.rows.push(row()); all(); }, del(i){ if (S.rows.length>1) S.rows.splice(i,1); all(); },
  row(i,k,v,re){ S.rows[i][k]=v; all(); }
};
/* سحب قراءات قياس Gmm الخام (طريقة الإناء في الماء) لتبويب التصميم */
window.GMM_PULL = () => S.rows.filter(r=>r.proc==='bowlWater'&&(r.A||r.B||r.C)).map(r=>({a:r.A,b:r.B,c:r.C}));
window.GMM_PB = () => num(S.pb);
TAB_HOOKS.Gmm = {
  onShow(){ if (!g('gm_tbl')) mount(); }, getState(){ return JSON.parse(JSON.stringify(S)); },
  setState(s){ S = Object.assign(blank(), s); mount(); }, reset(){ S = blank(); mount(); },
  isDone(){ return calcAll().final != null; },
  demo(){ S = Object.assign(blank(), { project:'Demo example (not an actual result)', sample:'Example', nmas:'19', mode:'portions', rows:[ Object.assign(row(), { proc:'bowlWater', A:'2500', B:'2000', C:'3500', temp:'25', kpa:'3.7', vmin:'15' }) ] }); mount(); }
};
})();
