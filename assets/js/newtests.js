/* v9: اختبارات مضافة من مواصفات المستخدم: TSR (D4867)، IDT (D6931)، مكافئ الرمل (D2419)، الذوبانية (D2042)،
   الماء بالتقطير (D95)، اللزوجة الدورانية (D4402)، فرن الاشتعال (D6307). الأرقام من assets/data/newtests.js فقط. */
(function(){
const N = window.ASPH_NEW;
const g = id => document.getElementById(id);
const r = (v,d) => (v==null || !isFinite(v)) ? '-' : v.toFixed(d);
const avg = a => { const x = a.filter(v => v!=null && isFinite(v)); return x.length ? x.reduce((p,c)=>p+c,0)/x.length : null; };
const nz = v => num(v);
const roundTo = (v,step) => Math.round(v/step + 1e-9) * step;
const sig3 = v => v==null ? null : Number(v.toPrecision(3));
function fld(ns,S,k,l,t){ return `<div><label>${l}</label><input type="${t||'text'}" value="${esc(S[k])}" oninput="${ns}.set('${k}',this.value)"></div>`; }
function nfld(ns,S,k,l,src){ return `<div><label>${l}${src?` <span class="a-src">${src}</span>`:''}</label><input type="number" step="any" value="${esc(S[k])}" oninput="${ns}.set('${k}',this.value)"></div>`; }
function self(ns,S,k,l,opts,src,re){ return `<div><label>${l}${src?` <span class="a-src">${src}</span>`:''}</label><select onchange="${ns}.set('${k}',this.value${re?',true':''})">${opts.map(o=>`<option value="${o[0]}"${String(S[k])===String(o[0])?' selected':''}>${o[1]}</option>`).join('')}</select></div>`; }
function hdr4(ns,S){ return fld(ns,S,'project','المشروع')+fld(ns,S,'sample','رقم العينة')+fld(ns,S,'date','التاريخ','date')+fld(ns,S,'tester','فحص بواسطة'); }
function rptHdr(S){ return `<div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Sample: ${esc(S.sample)||'-'}</div><div>Date: ${esc(S.date)||'-'}</div><div>Tested by: ${esc(S.tester)||'-'}</div></div>`; }
const warns = c => (c.warn||[]).map(w=>`<div class="a-warn">${w}</div>`).join('');
const cardBox = (lbl,val) => `<div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">${lbl}</div><div style="font-weight:800;font-size:1.3rem">${val}</div></div>`;
function grid(ns,S,arr,cols,addLbl){
  return `<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th>${cols.map(c=>`<th>${c[1]}</th>`).join('')}<th class="no-print"></th></tr></thead><tbody>${S[arr].map((row,i)=>`<tr><td>${i+1}</td>${cols.map(c=>`<td><input ${c[2]||'type="number" step="any"'} style="min-width:${c[3]||70}px" value="${esc(row[c[0]])}" oninput="${ns}.cell('${arr}',${i},'${c[0]}',this.value)"></td>`).join('')}<td class="no-print"><button class="tb-btn warn" style="padding:0 6px" onclick="${ns}.del('${arr}',${i})">×</button></td></tr>`).join('')}</tbody></table></div><div class="no-print" style="margin:6px 0"><button class="tb-btn" onclick="${ns}.add('${arr}')">${addLbl||'+ صف'}</button></div>`;
}
function regHook(id, mod){
  window[id] = {
    set(k,v,re){ mod.S[k]=v; if(re) mod.mount(); else mod.show(); },
    cell(arr,i,k,v){ mod.S[arr][i][k]=v; mod.show(); },
    add(arr){ mod.S[arr].push(mod.rowBlank[arr]()); mod.mount(); },
    del(arr,i){ if(mod.S[arr].length>1){ mod.S[arr].splice(i,1); mod.mount(); } }
  };
  TAB_HOOKS[id] = {
    onShow(){ if(!g(mod.anchor)) mod.mount(); },
    onProfile(){ if(g(mod.anchor)) mod.show(); },
    getState(){ return JSON.parse(JSON.stringify(mod.S)); },
    setState(s){ mod.S = Object.assign(mod.blank(), s); mod.mount(); },
    reset(){ mod.S = mod.blank(); mod.mount(); },
    isDone(){ return mod.done(); },
    demo(){ mod.S = Object.assign(mod.blank(), mod.demoState()); mod.mount(); }
  };
}
const today = () => new Date().toISOString().slice(0,10);
const DEMO = 'Demo example (not an actual result)';

/* ===== TSR: D4867 ===== */
(function(){
const K = N.TSR, NS = 'TSR';
const dry = () => ({ id:'', t:'', A:'', B:'', C:'', P:'', dmg:'' });
const cond = () => ({ id:'', t:'', A:'', B:'', C:'', B1:'', C1:'', B2:'', C2:'', P:'', dmg:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', additive:'', dosage:'', compaction:'', effort:'', cycle:'std', D:'', G:'', tsrMin:'', dry:[dry(),dry(),dry()], cond:[cond(),cond(),cond()] });
const mod = { anchor:'tsr_res', blank, rowBlank:{ dry, cond } }; mod.S = blank();
function spec(x, S, isCond){
  const o = {}, A=nz(x.A), B=nz(x.B), C=nz(x.C), G=nz(S.G), D=nz(S.D), t=nz(x.t), P=nz(x.P);
  if (B!=null && C!=null) o.E = B - C;
  if (A!=null && o.E>0) o.F = A / o.E;
  if (o.F!=null && G>0) o.H = 100 * (G - o.F) / G;
  if (o.H!=null) o.I = o.H * o.E / 100;
  if (P!=null && t>0 && D>0) o.St = K.kPaFactor * P / (Math.PI * t * D);
  if (isCond && o.I>0 && A!=null) {
    const B1=nz(x.B1), C1=nz(x.C1), B2=nz(x.B2), C2=nz(x.C2);
    if (B1!=null) { o.sat1 = (B1 - A) / o.I * 100; if (C1!=null && o.E>0) o.sw1 = ((B1 - C1) - o.E) / o.E * 100; }
    if (B2!=null) { o.sat2 = (B2 - A) / o.I * 100; if (C2!=null && o.E>0) o.sw2 = ((B2 - C2) - o.E) / o.E * 100; }
  }
  return o;
}
function calc(){
  const S = mod.S, o = { warn:[] };
  o.d = S.dry.map(x => spec(x,S,false)); o.c = S.cond.map(x => spec(x,S,true));
  const nD = S.dry.filter(x=>nz(x.P)!=null).length, nC = S.cond.filter(x=>nz(x.P)!=null).length;
  if (nz(S.D)==null) o.warn.push('أدخل قطر العينة D (مم).');
  if (nz(S.G)==null) o.warn.push('أدخل Gmm (G) لحساب الفراغات الهوائية.');
  if ((nD && nD < K.minSpecimens.perSubset) || (nC && nC < K.minSpecimens.perSubset)) o.warn.push(`المواصفة: ست عينات على الأقل، ثلاث لكل مجموعة جافة ومشبعة (${K.minSpecimens.src}).`);
  o.avg = { Hd: avg(o.d.map(x=>x.H)), Hc: avg(o.c.map(x=>x.H)), Sd: avg(o.d.map(x=>x.St)), Sc: avg(o.c.map(x=>x.St)),
    sat1: avg(o.c.map(x=>x.sat1)), sat2: avg(o.c.map(x=>x.sat2)), sw1: avg(o.c.map(x=>x.sw1)), sw2: avg(o.c.map(x=>x.sw2)) };
  if (o.avg.Sd>0 && o.avg.Sc!=null) o.tsr = o.avg.Sc / o.avg.Sd * 100;
  [['جافة',o.d],['مشبعة',o.c]].forEach(([nm,arr]) => arr.forEach((x,i) => { if (x.H!=null && Math.abs(x.H - K.airVoidsTarget.value) > K.airVoidsTarget.tol + 1e-9) o.warn.push(`عينة ${nm} ${i+1}: الفراغات ${x.H.toFixed(1)}% خارج ${K.airVoidsTarget.value}±${K.airVoidsTarget.tol}% أو مستوى الحقل المتوقع (${K.airVoidsTarget.src}).`); }));
  o.c.forEach((x,i) => { if (x.sat1!=null) { if (x.sat1 < K.satRange.lo) o.warn.push(`عينة مشبعة ${i+1}: درجة التشبع ${x.sat1.toFixed(0)}% أقل من ${K.satRange.lo}%: أعد التشبع بتفريغ أعلى قليلًا (${K.satRange.src}).`); else if (x.sat1 > K.satRange.hi) o.warn.push(`عينة مشبعة ${i+1}: درجة التشبع ${x.sat1.toFixed(0)}% أكبر من ${K.satRange.hi}%: العينة تالفة وتُستبعد (${K.satRange.src}).`); } });
  if (o.avg.Hc!=null && o.avg.Hc < K.satRecommendedBelowVoids.voids && o.avg.sat1!=null && o.avg.sat1 < K.satRecommendedBelowVoids.sat) o.warn.push(`متوسط الفراغات للمجموعة المشبعة أقل من ${K.satRecommendedBelowVoids.voids}%: يوصى بتشبع لا يقل عن ${K.satRecommendedBelowVoids.sat}% (${K.satRecommendedBelowVoids.src}).`);
  [['الجافة',o.d],['المشبعة',o.c]].forEach(([nm,arr]) => { const s = arr.map(x=>x.St).filter(v=>v!=null); if (s.length===2 && Math.abs(s[0]-s[1]) > K.d2sDup.kPa) o.warn.push(`المجموعة ${nm}: فرق المقاومة بين العينتين ${Math.abs(s[0]-s[1]).toFixed(0)} kPa أكبر من ${K.d2sDup.kPa} (${K.d2sDup.src}).`); });
  const lim = nz(S.tsrMin); if (o.tsr!=null && lim!=null) o.pass = o.tsr >= lim;
  return o;
}
mod.done = () => calc().tsr != null;
const dcols = [['id','رقم العينة','type="text"',80],['t','الارتفاع t (مم)'],['A','A كتلة جافة'],['B','B كتلة SSD'],['C','C كتلة بالماء'],['P','الحمل الأقصى P (N)'],['dmg','تلف الرطوبة المرئي','type="text"',110]];
const ccols = [['id','رقم العينة','type="text"',80],['t','الارتفاع t (مم)'],['A','A كتلة جافة'],['B','B كتلة SSD'],['C','C كتلة بالماء'],['B1',"B' SSD بعد التشبع"],['C1',"C' بالماء بعد التشبع"],['B2',"B'' SSD بعد التكييف"],['C2',"C'' بالماء بعد التكييف"],['P','الحمل الأقصى P (N)'],['dmg','تلف الرطوبة المرئي','type="text"',110]];
function html(){
  const S = mod.S;
  return tabBar(NS,'نسبة المقاومة الشدّية TSR — D4867') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">تأثير الرطوبة على الخلطة — Tensile Strength Ratio</h2>
   <p class="text-gray-600">${K.edition} | St = 2000·P/(π·t·D) كيلوباسكال (${K.src})، TSR = Stm/Std × 100</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}
   ${fld(NS,S,'additive','مادة مقاومة التعرية (إن وُجدت)')}${fld(NS,S,'dosage','الجرعة')}${fld(NS,S,'compaction','طريقة الدمك')}${fld(NS,S,'effort','جهد الدمك')}
   ${self(NS,S,'cycle','نظام التكييف',[['std','قياسي: 60°م لمدة 24 ساعة (8.7)'],['ft','تجمد وانصهار (ملاحظة 6)']])}
   ${nfld(NS,S,'D','قطر العينة D (مم)','9.1')}${nfld(NS,S,'G','الوزن النوعي الأقصى G (Gmm)','8.1')}${nfld(NS,S,'tsrMin','حد TSR الأدنى (مدخل مستخدم، بدون مصدر)')}</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">المجموعة الجافة (3 عينات على الأقل)</h3>${grid(NS,S,'dry',dcols)}
   <h3 class="text-lg font-bold mb-2 mt-4">المجموعة المشبعة والمكيّفة (3 عينات على الأقل)</h3>${grid(NS,S,'cond',ccols)}</div>
  <div id="tsr_res" class="section-card p-6 mb-6"></div>
  <div class="report-sheet" id="tsr_rpt"></div>`;
}
mod.mount = () => { g('sectionTSR').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc();
  const tb = (arr,res,isC) => `<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>E=B−C</th><th>F=A/E</th><th>H %</th><th>I</th>${isC?'<th>تشبع 1 %</th><th>انتفاخ 1 %</th><th>تشبع 2 %</th><th>انتفاخ 2 %</th>':''}<th>St (kPa)</th></tr></thead><tbody>${res.map((x,i)=>`<tr><td>${i+1} ${esc(arr[i].id)}</td><td class="calc">${r(x.E,1)}</td><td class="calc">${r(x.F,3)}</td><td class="calc">${r(x.H,1)}</td><td class="calc">${r(x.I,1)}</td>${isC?`<td class="calc">${r(x.sat1,0)}</td><td class="calc">${r(x.sw1,1)}</td><td class="calc">${r(x.sat2,0)}</td><td class="calc">${r(x.sw2,1)}</td>`:''}<td class="calc">${r(x.St,0)}</td></tr>`).join('')}</tbody></table></div>`;
  g('tsr_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>${warns(c)}<div class="a-note">الجافة</div>${tb(S.dry,c.d,false)}<div class="a-note mt-2">المشبعة والمكيّفة</div>${tb(S.cond,c.c,true)}
   <div class="a-grid" style="margin-top:8px">${cardBox('متوسط St جاف Std (kPa)',r(c.avg.Sd,0))}${cardBox('متوسط St مكيّف Stm (kPa)',r(c.avg.Sc,0))}${cardBox('TSR %',r(c.tsr,1))}${nz(S.tsrMin)!=null&&c.pass!=null?cardBox('مقارنة بالحد المدخل',c.pass?'مطابق':'غير مطابق'):''}</div>
   <div class="a-note">حدود الدقة: فرق المقاومة بين عينتين من نفس المجموعة ≤ ${K.d2sDup.kPa} kPa (${K.d2sDup.src})، وفرق TSR بين معملين ≤ ${K.tsrD2s.pct}% (${K.tsrD2s.src}). لا يوجد حد قبول لـ TSR في المواصفة.</div>`;
  const rowsHtml = (arr,res) => arr.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.t)||'-'}</td><td>${esc(x.A)||'-'}</td><td>${esc(x.B)||'-'}</td><td>${esc(x.C)||'-'}</td><td>${r(res[i].E,1)}</td><td>${r(res[i].F,3)}</td><td>${r(res[i].H,1)}</td><td>${r(res[i].I,1)}</td><td>${esc(x.P)||'-'}</td><td>${r(res[i].St,0)}</td></tr>`).join('');
  const head = '<th>#</th><th>ID</th><th>t (mm)</th><th>A</th><th>B</th><th>C</th><th>E (B-C)</th><th>F (A/E)</th><th>H, % voids</th><th>I, air vol.</th><th>P (N)</th><th>St (kPa)</th>';
  g('tsr_rpt').innerHTML = `<h2>Moisture Damage (TSR) Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Effect of Moisture on Asphalt Concrete Paving Mixtures', 'D4867 6.1, 8.6-8.11, 9.1, 9.2, 10.1')}${rptHdr(S)}
   <div class="rpt-trio"><div>Additive / dosage: ${esc(S.additive)||'-'} / ${esc(S.dosage)||'-'}</div><div>Compaction: ${esc(S.compaction)||'-'} ${esc(S.effort)||''}</div><div>Conditioning: ${S.cycle==='ft'?'freeze-thaw (Note 6)':'60 C, 24 h (8.7)'}</div><div>Diameter D: ${esc(S.D)||'-'} mm | Gmm (G): ${esc(S.G)||'-'}</div></div>
   <table class="a-tbl"><thead><tr><th colspan="12">Dry subset (n = ${c.d.filter(x=>x.St!=null).length})</th></tr><tr>${head}</tr></thead><tbody>${rowsHtml(S.dry,c.d)}</tbody></table>
   <table class="a-tbl"><thead><tr><th colspan="12">Moisture-conditioned subset (n = ${c.c.filter(x=>x.St!=null).length})</th></tr><tr>${head}</tr></thead><tbody>${rowsHtml(S.cond,c.c)}</tbody></table>
   <table class="a-tbl"><thead><tr><th>#</th><th>B' (SSD)</th><th>C' (water)</th><th>Saturation %</th><th>Swell %</th><th>B'' (SSD)</th><th>C'' (water)</th><th>Saturation %</th><th>Swell %</th><th>Visual damage</th></tr></thead><tbody>${S.cond.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.B1)||'-'}</td><td>${esc(x.C1)||'-'}</td><td>${r(c.c[i].sat1,0)}</td><td>${r(c.c[i].sw1,1)}</td><td>${esc(x.B2)||'-'}</td><td>${esc(x.C2)||'-'}</td><td>${r(c.c[i].sat2,0)}</td><td>${r(c.c[i].sw2,1)}</td><td>${esc(x.dmg)||'-'}</td></tr>`).join('')}</tbody></table>
   <p><b>Avg air voids: dry ${r(c.avg.Hd,1)} %, conditioned ${r(c.avg.Hc,1)} % | Avg saturation: ${r(c.avg.sat1,0)} % / ${r(c.avg.sat2,0)} % | Avg swell: ${r(c.avg.sw1,1)} % / ${r(c.avg.sw2,1)} %</b></p>
   <p><b>Std = ${r(c.avg.Sd,0)} kPa, Stm = ${r(c.avg.Sc,0)} kPa, TSR = ${r(c.tsr,1)} %</b>${nz(S.tsrMin)!=null&&c.pass!=null?` | User limit (min): ${esc(S.tsrMin)} % - ${c.pass?'meets':'does not meet'}`:''}</p>
   ${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), D:'100', G:'2.500', cycle:'std',
  dry:[['1172','1180','676','14000'],['1170','1178','675','13800'],['1173','1181','677','14200']].map((v,i)=>({id:'D'+(i+1),t:'62.5',A:v[0],B:v[1],C:v[2],P:v[3],dmg:''})),
  cond:[['1171','1179','675','1196','690','1201','695','11000'],['1169','1177','674','1194','688','1199','693','10800'],['1172','1180','676','1198','692','1203','697','11200']].map((v,i)=>({id:'W'+(i+1),t:'62.5',A:v[0],B:v[1],C:v[2],B1:v[3],C1:v[4],B2:v[5],C2:v[6],P:v[7],dmg:''})) });
regHook(NS, mod);
})();

/* ===== IDT: D6931 ===== */
(function(){
const K = N.IDT, NS = 'IDT';
const row = () => ({ id:'', t:'', D:'', D1:'', D2:'', P:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', type:'lab', mixDesc:'', nom:'100', temp:'', rate:'', proc:'C', bathMin:'', elapsed:'', rows:[row(),row(),row()] });
const mod = { anchor:'idt_res', blank, rowBlank:{ rows:row } }; mod.S = blank();
const dOf = (S,x) => S.type==='core' ? ((nz(x.D1)!=null && nz(x.D2)!=null) ? Math.round((nz(x.D1)+nz(x.D2))/2) : null) : nz(x.D);
function calc(){
  const S = mod.S, o = { warn:[] };
  o.rs = S.rows.map(x => { const D = dOf(S,x), t = nz(x.t), P = nz(x.P); const q = { D }; if (P!=null && t>0 && D>0) q.St = 2000 * P / (Math.PI * t * D); return q; });
  const st = o.rs.map(x=>x.St).filter(v=>v!=null); o.n = st.length; o.mean = avg(st);
  if (o.n && o.n < 3) o.warn.push('التقرير يذكر ثلاث عينات متكررة (9.1.7).');
  if (S.type==='lab') S.rows.forEach((x,i) => { const t = nz(x.t); if (t!=null && K.minHeight[S.nom] && t < K.minHeight[S.nom]) o.warn.push(`عينة ${i+1}: الارتفاع ${t} مم أقل من الحد الأدنى ${K.minHeight[S.nom]} مم لقطر ${S.nom} مم (${K.srcMinH}).`); });
  const rt = nz(S.rate); if (rt!=null && Math.abs(rt - K.rate.value) > K.rate.tol) o.warn.push(`معدل التشوه ${rt} مم/د خارج الموصى به ${K.rate.value}±${K.rate.tol} (${K.rate.src}).`);
  const p = K.proc[S.proc], b = nz(S.bathMin);
  if (b!=null) { if (b < p.minMin) o.warn.push(`زمن التكييف ${b} د أقل من الحد الأدنى ${p.minMin} د للطريقة ${S.proc} (${p.src}).`); if (p.maxMin && b > p.maxMin) o.warn.push(`زمن التكييف ${b} د أكبر من الحد الأقصى ${p.maxMin} د للطريقة ${S.proc} (${p.src}).`); }
  const el = nz(S.elapsed); if (el!=null && el > K.elapsedMaxMin) o.warn.push(`الزمن من إخراج العينة من الحمام حتى قراءة الحمل ${el} د أكبر من ${K.elapsedMaxMin} د (${K.srcElapsed}).`);
  if (o.n > 1) { o.range = Math.max(...st) - Math.min(...st); }
  if (S.nom==='100' && nz(S.temp)===25 && nz(S.rate)===50) o.sdNote = `الانحراف المعياري للتكرار 80 kPa لعينات 100 مم عند 50 مم/د و25°م (${K.srcPrec}). المواصفة تنص أنها لا تُستخدم لقبول أو رفض مواد الشراء.`;
  return o;
}
mod.done = () => calc().mean != null;
function html(){
  const S = mod.S, core = S.type==='core';
  const cols = [['id','رقم العينة','type="text"',80],['t','الارتفاع t (مم)'], ...(core ? [['D1','قطر 1 (مم)'],['D2','قطر 2 (مم)']] : [['D','القطر D (مم)']]), ['P','الحمل الأقصى P (N)']];
  return tabBar(NS,'مقاومة الشد غير المباشر IDT — D6931') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">مقاومة الشد غير المباشر — Indirect Tensile (IDT) Strength</h2>
   <p class="text-gray-600">${K.edition} | St = 2000·P/(π·t·D) كيلوباسكال (8.1)، تقرب لأقرب 10 kPa (${K.srcRound})</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}
   ${self(NS,S,'type','نوع العينة',[['lab','معملية مصبوبة'],['core','كور حقلي']],'9.1.1',true)}${fld(NS,S,'mixDesc','وصف الخلطة (المقاس الاسمي، التدرج، البيتومين)')}
   ${self(NS,S,'nom','القطر الاسمي (مم)',[['100','100'],['150','150']],'5.2 و6.1',true)}
   ${nfld(NS,S,'temp','حرارة الاختبار °م (الموصى بها 25)','7.3')}${nfld(NS,S,'rate','معدل التشوه مم/د (الموصى به 50±5)','7.5')}
   ${self(NS,S,'proc','طريقة التكييف',[['A','A: حمام هواء لا يقل عن 4 ساعات'],['B','B: كيس في حمام ماء لا يقل عن ساعتين'],['C','C: حمام ماء من 30 إلى 120 دقيقة']],'7.3')}
   ${nfld(NS,S,'bathMin','زمن الحمام الفعلي (د)')}${nfld(NS,S,'elapsed','من إخراج العينة حتى قراءة الحمل (د)','7.4')}</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">العينات</h3>${grid(NS,S,'rows',cols)}</div>
  <div id="idt_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="idt_rpt"></div>`;
}
mod.mount = () => { g('sectionIDT').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc(), rd = v => v==null ? '-' : String(Math.round(v/K.round)*K.round);
  g('idt_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>${warns(c)}<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>D (مم)</th><th>St (kPa)</th><th>St لأقرب 10</th></tr></thead><tbody>${c.rs.map((x,i)=>`<tr><td>${i+1} ${esc(S.rows[i].id)}</td><td class="calc">${r(x.D,0)}</td><td class="calc">${r(x.St,1)}</td><td class="calc">${rd(x.St)}</td></tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('متوسط IDT (kPa) لأقرب 10',rd(c.mean))}${c.range!=null?cardBox('المدى بين العينات (kPa)',r(c.range,0)):''}</div>${c.sdNote?`<div class="a-note">${c.sdNote}</div>`:''}`;
  g('idt_rpt').innerHTML = `<h2>Indirect Tensile (IDT) Strength Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — IDT Strength of Asphalt Mixtures', 'D6931 7.1-7.5, 8.1, 9.1')}${rptHdr(S)}
   <div class="rpt-trio"><div>Specimens: ${S.type==='core'?'cores':'laboratory-molded'}, nominal diameter ${esc(S.nom)} mm</div><div>Mixture: ${esc(S.mixDesc)||'-'}</div><div>Test temperature: ${esc(S.temp)||'-'} C | Rate: ${esc(S.rate)||'-'} mm/min</div><div>Conditioning: procedure ${esc(S.proc)}, ${esc(S.bathMin)||'-'} min</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>ID</th><th>Height t (mm)</th><th>Diameter D (mm)</th><th>Max load P (N)</th><th>IDT strength (kPa)</th></tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.t)||'-'}</td><td>${r(c.rs[i].D,0)}</td><td>${esc(x.P)||'-'}</td><td>${rd(c.rs[i].St)}</td></tr>`).join('')}</tbody></table>
   <p><b>Average IDT strength = ${rd(c.mean)} kPa (nearest 10 kPa, 9.1.7)</b>${c.range!=null?` | Range: ${r(c.range,0)} kPa`:''}</p>${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), type:'lab', nom:'100', temp:'25', rate:'50', proc:'C', bathMin:'60', elapsed:'1.5',
  rows:[['62','100','21500'],['63','100','21900'],['62','100','21300']].map((v,i)=>({id:'S'+(i+1),t:v[0],D:v[1],D1:'',D2:'',P:v[2]})) });
regHook(NS, mod);
})();

/* ===== SE: D2419 ===== */
(function(){
const K = N.SE, NS = 'SE';
const row = () => ({ id:'', clay:'', level:'', sand:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', prep:'A', shake:'mech', shakeVal:'', unit:'in', soak:'', sed:'', dried:'yes', seMin:'', rows:[row(),row(),row()] });
const mod = { anchor:'se_res', blank, rowBlank:{ rows:row } }; mod.S = blank();
const up = v => Math.ceil(Math.round(v*10)/10 - 1e-9);
function calc(){
  const S = mod.S, o = { warn:[] }, sub = S.unit==='in' ? K.sandSub.in : K.sandSub.cm;
  o.rs = S.rows.map((x,i) => { const q = {}, clay = nz(x.clay), lv = nz(x.level);
    q.sand = lv!=null ? lv - sub : nz(x.sand);
    if (clay>0 && q.sand!=null) { q.se = q.sand / clay * 100; q.se1 = Math.round(q.se*10)/10; q.whole = up(q.se); if (q.sand > clay) o.warn.push(`عينة ${i+1}: قراءة الرمل أكبر من قراءة الطين.`); }
    return q; });
  const w = o.rs.map(x=>x.whole).filter(v=>v!=null); o.n = w.length;
  if (w.length) { o.mean = avg(w); o.final = Math.ceil(Math.round(o.mean*1e6)/1e6 - 1e-9); }
  const sed = nz(S.sed); if (sed!=null && sed > K.sedMin.maxMin) o.warn.push(`زمن الترسيب ${sed} د أكبر من ${K.sedMin.maxMin} د: أعد الاختبار بثلاث عينات منفصلة وسجل أقصر زمن ترسيب (${K.sedMin.src}).`);
  const sk = nz(S.soak); if (sk!=null && Math.abs(sk - K.soakMin.value) > K.soakMin.tol) o.warn.push(`زمن النقع ${sk} د خارج ${K.soakMin.value}±${K.soakMin.tol} د (${K.soakMin.src}).`);
  const sv = nz(S.shakeVal); if (S.shake==='mech' && sv!=null && Math.abs(sv - K.mechShakeS.value) > K.mechShakeS.tol) o.warn.push(`زمن الرج الآلي ${sv} ث خارج ${K.mechShakeS.value}±${K.mechShakeS.tol} ث (${K.mechShakeS.src}).`);
  if (S.shake==='manual' && sv!=null && sv !== K.manualStrokes) o.warn.push(`عدد الضربات ${sv} غير ${K.manualStrokes} (11.6.2.4).`);
  if (S.shake==='hand' && sv!=null && sv !== K.handCycles) o.warn.push(`عدد الدورات ${sv} غير ${K.handCycles} (11.6.3.2).`);
  if (w.length===2) { const m = (w[0]+w[1])/2, d = Math.abs(w[0]-w[1]); if (m>80) o.lim = K.d2sSingle.gt80; else if (m<80) o.lim = K.d2sSingle.lt80;
    if (o.lim!=null) { o.diff = d; if (d > o.lim) o.warn.push(`الفرق بين النتيجتين ${d} أكبر من حد المشغل الواحد ${o.lim} (${K.d2sSingle.src}).`); } }
  const lim = nz(S.seMin); if (o.final!=null && lim!=null) o.pass = o.final >= lim;
  return o;
}
mod.done = () => calc().final != null;
function html(){
  const S = mod.S, cols = [['id','رقم العينة','type="text"',80],['clay','قراءة الطين'],['level','قراءة حافة المؤشر (قبل الطرح)'],['sand','قراءة الرمل (إن لم تُدخل قراءة المؤشر)']];
  return tabBar(NS,'مكافئ الرمل — D2419') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">مكافئ الرمل — Sand Equivalent Value of Soils and Fine Aggregate</h2>
   <p class="text-gray-600">${K.edition} | SE = (قراءة الرمل ÷ قراءة الطين) × 100 لأقرب 0.1، وتُرفع لأقرب عدد صحيح أعلى (12.1 و12.2)؛ المتوسط يُرفع كذلك (12.3)</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}
   ${self(NS,S,'prep','تحضير العينة',[['A','الإجراء A (9.4.1)'],['B','الإجراء B (9.4.2)']])}${self(NS,S,'dried','العينة مجففة عند 110±5°م؟',[['yes','نعم (9.4.1.5)'],['no','لا (ملاحظة 10)']])}
   ${self(NS,S,'shake','طريقة الرج',[['mech','آلي 45±1 ث (11.6.1)'],['manual','يدوي بالجهاز 100 ضربة (11.6.2)'],['hand','يدوي 90 دورة (11.6.3)']])}${nfld(NS,S,'shakeVal','زمن الرج (ث) أو عدد الضربات/الدورات')}
   ${self(NS,S,'unit','وحدة القراءات',[['in','بوصة (طرح 10 بوصة)'],['cm','سم (طرح 25.4 سم)']],'11.11.2',true)}
   ${AGGQ.sel(NS,S)}${nfld(NS,S,'soak','زمن النقع (د)','11.4')}${nfld(NS,S,'sed','زمن الترسيب (د)','11.9')}${nfld(NS,S,'seMin','حد SE الأدنى (مدخل مستخدم، بدون مصدر)')}</div>
   <div class="a-note">قراءة الطين أو الرمل بين تدريجين: سجل التدريج الأعلى (11.12).</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">القراءات</h3>${grid(NS,S,'rows',cols)}</div>
  <div id="se_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="se_rpt"></div>`;
}
mod.mount = () => { g('sectionSE').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc();
  g('se_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>${warns(c)}<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>قراءة الرمل</th><th>SE محسوب</th><th>SE لأقرب 0.1</th><th>SE عدد صحيح (للأعلى)</th></tr></thead><tbody>${c.rs.map((x,i)=>`<tr><td>${i+1} ${esc(S.rows[i].id)}</td><td class="calc">${r(x.sand,1)}</td><td class="calc">${r(x.se,2)}</td><td class="calc">${r(x.se1,1)}</td><td class="calc">${x.whole!=null?x.whole:'-'}</td></tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('متوسط الأعداد الصحيحة',r(c.mean,2))}${cardBox('مكافئ الرمل المعتمد (12.3)',c.final!=null?c.final:'-')}${nz(S.seMin)!=null&&c.pass!=null?cardBox('مقارنة بالحد المدخل',c.pass?'مطابق':'غير مطابق'):''}${(()=>{const k=AGGQ.cmp(S,1,c.final,'min');return k?cardBox('مقارنة بجدول 7-3-1 (نوع '+k.type+')',k.lim==null||typeof k.lim!=='number'?'لا حد مطبوع لهذا النوع':((k.pass==null?'':(k.pass?'مطابق ':'غير مطابق '))+'حد أدنى '+k.lim)):''})()}</div>
   <div class="a-note">الدقة (13.1): فرق مشغل واحد بين اختبارين ≤ ${K.d2sSingle.gt80} للقيم فوق 80 و≤ ${K.d2sSingle.lt80} للقيم تحت 80؛ بين معملين ≤ ${K.d2sMulti.gt80} و${K.d2sMulti.lt80}.</div>`;
  g('se_rpt').innerHTML = `<h2>Sand Equivalent Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Sand Equivalent Value of Soils and Fine Aggregate', 'D2419 9, 11, 12.1-12.3, 13')}${rptHdr(S)}
   <div class="rpt-trio"><div>Specimen preparation: procedure ${esc(S.prep)}${S.dried==='yes'?', dried 110 C':', not dried'}</div><div>Shaking: ${S.shake==='mech'?'mechanical (s)':S.shake==='manual'?'manual shaker (strokes)':'hand (cycles)'} ${esc(S.shakeVal)||'-'}</div><div>Soak: ${esc(S.soak)||'-'} min | Sedimentation: ${esc(S.sed)||'-'} min</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>ID</th><th>Clay reading</th><th>Sand reading</th><th>SE (0.1)</th><th>SE (whole, rounded up)</th></tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.clay)||'-'}</td><td>${r(c.rs[i].sand,1)}</td><td>${r(c.rs[i].se1,1)}</td><td>${c.rs[i].whole!=null?c.rs[i].whole:'-'}</td></tr>`).join('')}</tbody></table>
   <p><b>Sand equivalent = ${c.final!=null?c.final:'-'} (average of whole numbers ${r(c.mean,2)}, raised to the next whole number, 12.3)</b>${nz(S.seMin)!=null&&c.pass!=null?` | User limit (min): ${esc(S.seMin)} - ${c.pass?'meets':'does not meet'}`:''}</p>${AGGQ.rpt(AGGQ.cmp(S,1,c.final,'min'))}${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), prep:'A', dried:'yes', shake:'mech', shakeVal:'45', unit:'in', soak:'10', sed:'20',
  rows:[['8.0','13.3'],['7.9','13.1'],['8.1','13.4']].map((v,i)=>({id:'S'+(i+1),clay:v[0],level:v[1],sand:''})) });
regHook(NS, mod);
})();

/* ===== D2042: الذوبانية ===== */
(function(){
const K = N.D2042, NS = 'D2042';
const row = () => ({ id:'', A:'', B:'', C:'', C2:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', solvent:'', soakMin:'', minSol:'', rows:[row(),row()] });
const mod = { anchor:'d2042_res', blank, rowBlank:{ rows:row } }; mod.S = blank();
const fmtI = v => v==null ? '-' : (v < 1.0 ? v.toFixed(2) : v.toFixed(1));
const fmtS = (sol,ins) => (sol==null||ins==null) ? '-' : (ins < 1.0 ? sol.toFixed(2) : sol.toFixed(1));
function calc(){
  const S = mod.S, o = { warn:[] };
  o.rs = S.rows.map((x,i) => { const A=nz(x.A), B=nz(x.B), C=nz(x.C), C2=nz(x.C2), q = {};
    if (A!=null && B>0 && C!=null) { q.net = C - A; q.ins = q.net / B * 100; q.sol = (B - q.net) / B * 100;
      if (q.ins < 0) o.warn.push(`عينة ${i+1}: الراسب سالب، راجع الكتل.`);
      if (C2!=null && Math.abs(C - C2) * 1000 > K.constMassMg + 1e-9) o.warn.push(`عينة ${i+1}: الفرق بين وزنتين متتاليتين ${(Math.abs(C-C2)*1000).toFixed(1)} مجم أكبر من ${K.constMassMg} مجم: كرر التجفيف (${K.srcConst}).`); }
    return q; });
  o.ins = avg(o.rs.map(x=>x.ins)); o.sol = avg(o.rs.map(x=>x.sol));
  if (o.sol!=null && o.sol >= K.precRange[0] && o.sol <= K.precRange[1]) o.prec = { multi: 0.01 + 0.75 * o.ins, single: 0.01 + 0.25 * o.ins };
  const lim = nz(S.minSol); if (o.sol!=null && lim!=null) o.pass = o.sol >= lim;
  const sk = nz(S.soakMin); if (sk!=null && sk < 15) o.warn.push('زمن البقاء قبل الترشيح أقل من 15 دقيقة (10.1).');
  return o;
}
mod.done = () => calc().sol != null;
function html(){
  const S = mod.S, cols = [['id','رقم','type="text"',70],['A','A: بوتقة + فلتر (جم)'],['B','B: العينة (جم)'],['C','C: بوتقة + فلتر + راسب (جم)'],['C2','وزنة تحقق ثبات الكتلة (جم، اختياري)']];
  return tabBar(NS,'ذوبانية البيتومين — D2042') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">الذوبانية في ثلاثي كلورو إيثيلين — Solubility of Asphalt Materials</h2>
   <p class="text-gray-600">${K.edition} | % الراسب = (C−A)/B × 100، % الذائب = (B−(C−A))/B × 100 (11.1)؛ الراسب أقل من 1.0 لأقرب 0.01، و1.0 فأكثر لأقرب 0.1 (11.2)</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}${fld(NS,S,'solvent','المذيب')}${nfld(NS,S,'soakMin','زمن بقاء المحلول قبل الترشيح (د، 15 على الأقل)','10.1')}${nfld(NS,S,'minSol','حد الذوبانية الأدنى % (مدخل مستخدم، بدون مصدر)')}</div>
   <div class="a-note">الكتل: A و C لأقرب 0.1 مجم، و B لأقرب 1 مجم (8.1 و10.1 و10.2). ثبات الكتلة ±0.3 مجم بعد تجفيف 110±5°م وتبريد 30±5 د (10.2).</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">القياسات</h3>${grid(NS,S,'rows',cols)}</div>
  <div id="d2042_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="d2042_rpt"></div>`;
}
mod.mount = () => { g('sectionD2042').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc();
  g('d2042_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>${warns(c)}<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>C−A (جم)</th><th>% راسب</th><th>% ذائب</th></tr></thead><tbody>${c.rs.map((x,i)=>`<tr><td>${i+1} ${esc(S.rows[i].id)}</td><td class="calc">${r(x.net,4)}</td><td class="calc">${fmtI(x.ins)}</td><td class="calc">${fmtS(x.sol,x.ins)}</td></tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('متوسط % الذائب',fmtS(c.sol,c.ins))}${cardBox('متوسط % الراسب',fmtI(c.ins))}${nz(S.minSol)!=null&&c.pass!=null?cardBox('مقارنة بالحد المدخل',c.pass?'مطابق':'غير مطابق'):''}</div>
   ${c.prec?`<div class="a-note">الدقة للعينات بين ${K.precRange[0]} و${K.precRange[1]}% ذائب (${K.srcPrec}): الانحراف المعياري بين المعامل = ${c.prec.multi.toFixed(3)}، ومشغل واحد = ${c.prec.single.toFixed(3)} (1S).</div>`:''}`;
  g('d2042_rpt').innerHTML = `<h2>Solubility of Asphalt Materials Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Solubility of Asphalt Materials in Trichloroethylene', 'D2042 10.1, 10.2, 11.1, 11.2')}${rptHdr(S)}
   <div class="rpt-trio"><div>Solvent: ${esc(S.solvent)||'-'}</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>ID</th><th>A crucible + filter (g)</th><th>B sample (g)</th><th>C crucible + filter + insoluble (g)</th><th>Insoluble %</th><th>Soluble %</th></tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.A)||'-'}</td><td>${esc(x.B)||'-'}</td><td>${esc(x.C)||'-'}</td><td>${fmtI(c.rs[i].ins)}</td><td>${fmtS(c.rs[i].sol,c.rs[i].ins)}</td></tr>`).join('')}</tbody></table>
   <p><b>Average soluble = ${fmtS(c.sol,c.ins)} % | insoluble = ${fmtI(c.ins)} %</b>${nz(S.minSol)!=null&&c.pass!=null?` | User limit (min): ${esc(S.minSol)} % - ${c.pass?'meets':'does not meet'}`:''}</p>${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), solvent:'Trichloroethylene', soakMin:'20',
  rows:[['25.1234','2.0050','25.1269'],['24.9871','2.0123','24.9901']].map((v,i)=>({id:'T'+(i+1),A:v[0],B:v[1],C:v[2],C2:''})) });
regHook(NS, mod);
})();

/* ===== D95: الماء بالتقطير ===== */
(function(){
const K = N.D95, NS = 'D95';
const row = () => ({ id:'', vol:'', samp:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', basis:'vv', trap:'10', div:'', blank:'', solvent:'', maxWater:'', rows:[row(),row()] });
const mod = { anchor:'d95_res', blank, rowBlank:{ rows:row } }; mod.S = blank();
const fmtR = x => x.rep==null ? '-' : x.rep.toFixed(x.step && x.step < 0.1 ? 2 : 1);
function calc(){
  const S = mod.S, o = { warn:[] }, bl = nz(S.blank), cap = Number(S.trap);
  if (bl==null) o.warn.push('قيمة الماء في المذيب الفارغ (blank) غير مدخلة وتحسب صفرًا: المواصفة تتطلب تحديدها (6.2).');
  o.rs = S.rows.map((x,i) => { const q = {}, v = nz(x.vol), s = nz(x.samp);
    if (v!=null && v > cap) o.warn.push(`عينة ${i+1}: حجم الماء ${v} مل أكبر من سعة المصيدة ${cap} مل (8.2).`);
    if (v!=null && s>0) { q.net = v - (bl||0); q.pct = q.net / s * 100;
      let step = K.round[S.trap]; if (S.trap==='5') { const d = nz(S.div); step = (d>0 && s===100) ? d : null; if (step==null) o.warn.push('مصيدة 5 مل: التقريب لأقرب تدريج مع عينة 100 مل أو 100 جم فقط (12.1) وأدخل قيمة التدريج.'); }
      q.rep = step ? roundTo(q.pct, step) : q.pct; q.step = step; }
    return q; });
  const vs = S.rows.map(x=>nz(x.vol)).filter(v=>v!=null);
  if (S.trap==='10' || S.trap==='25') { if (vs.length===2) { const m = (vs[0]+vs[1])/2, d = Math.abs(vs[0]-vs[1]);
      o.rep = m <= K.repeat.split ? K.repeat.low : Math.max(K.repeat.high.mL, K.repeat.high.pct/100*m);
      o.repd = d; if (d > o.rep + 1e-9) o.warn.push(`الفرق بين النتيجتين ${d.toFixed(2)} مل أكبر من حد التكرار ${o.rep.toFixed(2)} مل (${K.repeat.src}).`); } }
  else if (vs.length>1) o.precNote = 'الدقة لمصيدة 2 أو 5 مل لم تحدد في المواصفة (13.1).';
  o.repAvg = avg(o.rs.map(x=>x.rep));
  const lim = nz(S.maxWater); if (o.repAvg!=null && lim!=null) o.pass = o.repAvg <= lim;
  return o;
}
mod.done = () => calc().repAvg != null;
function html(){
  const S = mod.S, cols = [['id','رقم','type="text"',70],['vol','حجم الماء في المصيدة (مل)'],['samp', S.basis==='vv'?'حجم العينة (مل)':'كتلة العينة (جم)']];
  return tabBar(NS,'الماء في البيتومين بالتقطير — D95') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">الماء في المنتجات البترولية والمواد البيتومينية بالتقطير — Water by Distillation</h2>
   <p class="text-gray-600">${K.edition} | الماء % = (حجم الماء في المصيدة − ماء المذيب الفارغ) ÷ حجم العينة (أو كتلتها) × 100 (11.1)</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}
   ${self(NS,S,'basis','أساس الحساب',[['vv','حجمي V/V (معادلة 1)'],['vm','حجم/كتلة V/m (معادلة 2)']],'11.1',true)}
   ${self(NS,S,'trap','سعة المصيدة (مل)',[['2','2 مل'],['5','5 مل'],['10','10 مل'],['25','25 مل']],'12.1',true)}
   ${S.trap==='5'?nfld(NS,S,'div','أصغر تدريج للمصيدة (مل)','12.1'):''}
   ${nfld(NS,S,'blank','ماء المذيب الفارغ (مل)','6.2')}${fld(NS,S,'solvent','المذيب الحامل')}${nfld(NS,S,'maxWater','حد الماء الأقصى % (مدخل مستخدم، بدون مصدر)')}</div>
   <div class="a-note">قياس العينة بدقة ±1% (10.1)، والتقطير حتى ثبات حجم الماء 5 دقائق، بمعدل 2 إلى 5 قطرات في الثانية (10.6). قراءة المصيدة لأقرب تدريج (10.7).</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">القياسات</h3>${grid(NS,S,'rows',cols)}</div>
  <div id="d95_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="d95_rpt"></div>`;
}
mod.mount = () => { g('sectionD95').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc();
  g('d95_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>${warns(c)}${c.precNote?`<div class="a-note">${c.precNote}</div>`:''}<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>الماء الصافي (مل)</th><th>الماء % (محسوب)</th><th>الماء % (مقرّب حسب المصيدة)</th></tr></thead><tbody>${c.rs.map((x,i)=>`<tr><td>${i+1} ${esc(S.rows[i].id)}</td><td class="calc">${r(x.net,3)}</td><td class="calc">${r(x.pct,3)}</td><td class="calc">${fmtR(x)}</td></tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('الماء % (المتوسط)',c.repAvg!=null?c.repAvg.toFixed(2):'-')}${c.rep!=null?cardBox('الفرق / حد التكرار (مل)',c.repd.toFixed(2)+' / '+c.rep.toFixed(2)):''}${nz(S.maxWater)!=null&&c.pass!=null?cardBox('مقارنة بالحد المدخل',c.pass?'مطابق':'غير مطابق'):''}</div>`;
  g('d95_rpt').innerHTML = `<h2>Water by Distillation Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Water in Petroleum Products and Bituminous Materials by Distillation', 'D95 10, 11.1, 12.1, 13.1')}${rptHdr(S)}
   <div class="rpt-trio"><div>Basis: ${S.basis==='vv'?'% V/V (Eq. 1)':'% V/m (Eq. 2)'}</div><div>Trap: ${esc(S.trap)} mL${S.trap==='5'&&S.div?', subdivision '+esc(S.div)+' mL':''}</div><div>Solvent blank water: ${esc(S.blank)||'-'} mL</div><div>Solvent: ${esc(S.solvent)||'-'}</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>ID</th><th>Water in trap (mL)</th><th>Sample (${S.basis==='vv'?'mL':'g'})</th><th>Net water (mL)</th><th>Water %</th><th>Reported %</th></tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.vol)||'-'}</td><td>${esc(x.samp)||'-'}</td><td>${r(c.rs[i].net,3)}</td><td>${r(c.rs[i].pct,3)}</td><td>${fmtR(c.rs[i])}</td></tr>`).join('')}</tbody></table>
   <p><b>Water content = ${c.repAvg!=null?c.repAvg.toFixed(2):'-'} % ${S.basis==='vv'?'(V/V)':'(V/m)'}</b>${c.rep!=null?` | Repeatability check: difference ${c.repd.toFixed(2)} mL, limit ${c.rep.toFixed(2)} mL`:''}${nz(S.maxWater)!=null&&c.pass!=null?` | User limit (max): ${esc(S.maxWater)} % - ${c.pass?'meets':'does not meet'}`:''}</p>${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), basis:'vm', trap:'10', blank:'0', solvent:'Petroleum spirit',
  rows:[['0.8','100'],['0.9','100']].map((v,i)=>({id:'W'+(i+1),vol:v[0],samp:v[1]})) });
regHook(NS, mod);
})();

/* ===== D4402: اللزوجة الدورانية ===== */
(function(){
const K = N.D4402, NS = 'D4402';
const row = () => ({ temp:'', actual:'', geom:'', speed:'', torque:'', r1:'', r2:'', r3:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', unit:'cP', mat:'paving', cal:'', rows:[row(),row()] });
const mod = { anchor:'d4402_res', blank, rowBlank:{ rows:row } }; mod.S = blank();
const toPas = (S,v) => v * (S.unit==='Pa' ? 1 : K.cpToPas);
function calc(){
  const S = mod.S, o = { warn:[] }, cal = nz(S.cal);
  o.rs = S.rows.map((x,i) => { const q = {}, rd = [x.r1,x.r2,x.r3].map(nz).filter(v=>v!=null);
    if (rd.length) { let m = avg(rd); if (cal!=null) m *= cal; q.mean = m; q.pas = sig3(toPas(S,m)); q.cP = q.pas / K.cpToPas; q.n = rd.length;
      if (rd.length < 3) o.warn.push(`قياس ${i+1}: القراءات أقل من 3 على فترات دقيقة (10.11).`); }
    const tq = nz(x.torque); if (tq!=null && (tq < K.torque.lo || tq > K.torque.hi)) o.warn.push(`قياس ${i+1}: العزم ${tq}% خارج ${K.torque.lo}-${K.torque.hi}% من سعة الجهاز (${K.torque.src}).`);
    const st = nz(x.temp), at = nz(x.actual);
    if (st!=null && (st < K.range[0] || st > K.range[1])) o.warn.push(`قياس ${i+1}: الحرارة ${st}°م خارج مدى المواصفة ${K.range[0]}-${K.range[1]}°م (${K.srcTemp}).`);
    if (st!=null && at!=null) { const tol = st <= K.tempTol[0].upTo ? K.tempTol[0].tol : K.tempTol[1].tol; if (Math.abs(st-at) > tol + 1e-9) o.warn.push(`قياس ${i+1}: انحراف الحرارة ${Math.abs(st-at).toFixed(1)}°م أكبر من ±${tol}°م (${K.srcTemp}).`); }
    return q; });
  const groups = {}; S.rows.forEach((x,i) => { const t = nz(x.temp); if (t!=null && o.rs[i].pas!=null) (groups[t] = groups[t]||[]).push(o.rs[i].pas); });
  o.prec = []; Object.keys(groups).forEach(t => { const a = groups[t]; if (a.length===2 && (a[0]+a[1])>0) { const m=(a[0]+a[1])/2, d = Math.abs(a[0]-a[1])/m*100, lim = K.d2s[S.mat]; o.prec.push({ t, d, lim });
    if (d > lim) o.warn.push(`حرارة ${t}°م: الفرق بين النتيجتين ${d.toFixed(1)}% من المتوسط أكبر من ${lim}% (${K.srcPrec}).`); } });
  return o;
}
mod.done = () => calc().rs.some(x=>x.pas!=null);
function html(){
  const S = mod.S, cols = [['temp','حرارة الاختبار °م'],['actual','الحرارة الفعلية °م'],['geom','الشكل الهندسي / المغزل','type="text"',110],['speed','السرعة (دورة/د أو 1/ث)'],['torque','العزم % من السعة'],['r1','قراءة 1 (دقيقة 1)'],['r2','قراءة 2 (دقيقة 2)'],['r3','قراءة 3 (دقيقة 3)']];
  return tabBar(NS,'اللزوجة الدورانية — D4402') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">اللزوجة عند درجات حرارة عالية بالفسكوميتر الدوار — Rotational Viscometer</h2>
   <p class="text-gray-600">${K.edition} | النتيجة = متوسط ثلاث قراءات على فاصل دقيقة لثلاثة أرقام معنوية (11.1)؛ cP × 0.001 = Pa·s</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}
   ${self(NS,S,'unit','وحدة قراءات الجهاز',[['cP','سنتي بويز cP'],['mPa','مللي باسكال·ث'],['Pa','باسكال·ث']],'11.1',true)}
   ${self(NS,S,'mat','نوع المادة للدقة',[['paving','أسفلت رصف غير مملوء (13.3)'],['roofing','أسفلت أسقف غير مملوء (13.1)'],['filled','أسفلت أسقف مملوء (13.2)']])}
   ${nfld(NS,S,'cal','ثابت المعايرة (إن وُجد، 9.2)','9.2')}</div>
   <div class="a-note">الجهاز يُعاير سنويًا بسائل مرجعي (±2%) والحرارة كل 6 أشهر (9.2 و9.3). التوازن الحراري 10 دقائق على الأقل ثم 5 دقائق بعد بدء الدوران (10.9 و10.10). تسامح الحرارة ±1.0°م حتى 150°م و±2.0°م فوق ذلك (6.5).</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">القياسات (صف لكل حرارة / تكرار)</h3>${grid(NS,S,'rows',cols)}</div>
  <div id="d4402_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="d4402_rpt"></div>`;
}
mod.mount = () => { g('sectionD4402').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc();
  g('d4402_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>${warns(c)}<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>الحرارة °م</th><th>المتوسط (وحدة الجهاز)</th><th>اللزوجة Pa·s (3 أرقام معنوية)</th><th>اللزوجة cP</th></tr></thead><tbody>${c.rs.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(S.rows[i].temp)||'-'}</td><td class="calc">${r(x.mean,2)}</td><td class="calc">${x.pas!=null?x.pas:'-'}</td><td class="calc">${x.cP!=null?Number(x.cP.toPrecision(3)):'-'}</td></tr>`).join('')}</tbody></table></div>
   ${c.prec.map(p=>`<div class="a-note"><span>حرارة</span> ${p.t}°<span>م</span>: <span>فرق التكرار</span> ${p.d.toFixed(1)}% (<span>الحد</span> ${p.lim}%)<span>، حد بين المعامل</span> ${K.reproPct[S.mat]}% (13).</div>`).join('')}`;
  g('d4402_rpt').innerHTML = `<h2>Rotational Viscosity Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Viscosity of Asphalt at Elevated Temperatures (Rotational Viscometer)', 'D4402 10.11, 11.1, 12.1, 13')}${rptHdr(S)}
   <table class="a-tbl"><thead><tr><th>#</th><th>Test temp. (C)</th><th>Geometry / spindle</th><th>Speed</th><th>Torque (% capacity)</th><th>Readings (${S.unit==='Pa'?'Pa.s':S.unit==='mPa'?'mPa.s':'cP'})</th><th>Mean</th><th>Viscosity (Pa.s)</th><th>Viscosity (cP)</th></tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.temp)||'-'}</td><td>${esc(x.geom)||'-'}</td><td>${esc(x.speed)||'-'}</td><td>${esc(x.torque)||'-'}</td><td>${[x.r1,x.r2,x.r3].map(v=>esc(v)||'-').join(' / ')}</td><td>${r(c.rs[i].mean,2)}</td><td>${c.rs[i].pas!=null?c.rs[i].pas:'-'}</td><td>${c.rs[i].cP!=null?Number(c.rs[i].cP.toPrecision(3)):'-'}</td></tr>`).join('')}</tbody></table>
   <p class="a-note">Average of three readings taken at 1-min intervals, three significant figures (11.1).${nz(S.cal)!=null?' Calibration constant applied: '+esc(S.cal)+' (9.2).':''}</p>${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), unit:'cP', mat:'paving',
  rows:[['135','135.2','SC4-27','20','45','455','457','456'],['135','134.9','SC4-27','20','45','452','454','455'],['165','165.4','SC4-27','50','30','175','176','175']].map(v=>({temp:v[0],actual:v[1],geom:v[2],speed:v[3],torque:v[4],r1:v[5],r2:v[6],r3:v[7]})) });
regHook(NS, mod);
})();

/* ===== IGN: D6307 ===== */
(function(){
const K = N.IGN, NS = 'IGN';
const cal = () => ({ id:'', MI:'', ML:'', P:'' });
const tst = () => ({ id:'', MB:'', MA:'', MAprev:'', chg:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', method:'A', furnace:'conv', temp:'', nmas:'', mixType:'', cfManual:'', cal:[cal(),cal(),cal()], rows:[tst(),tst()] });
const mod = { anchor:'ign_res', blank, rowBlank:{ cal, rows:tst } }; mod.S = blank();
function calc(){
  const S = mod.S, o = { warn:[] };
  o.cal = S.cal.map(x => { const MI=nz(x.MI), ML=nz(x.ML), P=nz(x.P), q={}; if (MI>0 && ML!=null && P!=null) q.CF = (MI - ML) / MI * 100 - P; return q; });
  const cfs = o.cal.map(x=>x.CF).filter(v=>v!=null); o.nCal = cfs.length;
  o.CFavg = avg(cfs); if (o.nCal && o.nCal < 3) o.warn.push('المواصفة تتطلب ثلاث عينات معايرة لكل نوع خلطة (9.1 و9.14).');
  const man = nz(S.cfManual); o.CF = man!=null ? man : o.CFavg;
  const t = nz(S.temp);
  if (S.method==='A' && S.furnace==='conv' && o.CFavg!=null && o.CFavg > K.cfLimit && t!=null && Math.abs(t - K.tempC) <= K.tempTol) o.warn.push(`معامل المعايرة ${o.CFavg.toFixed(2)}% أكبر من ${K.cfLimit}%: اخفض الحرارة إلى ${K.lowerTempC}±${K.tempTol}°م وكرر المعايرة، واستخدم معامل ${K.lowerTempC}°م حتى لو تجاوز ${K.cfLimit}% (${K.srcCF}).`);
  if (S.method==='A' && S.furnace==='conv' && t!=null && Math.abs(t - K.tempC) > K.tempTol && Math.abs(t - K.lowerTempC) > K.tempTol) o.warn.push(`الحرارة ${t}°م غير ${K.tempC}±${K.tempTol} ولا ${K.lowerTempC}±${K.tempTol} (${K.srcCF}).`);
  if (S.method==='B' && t!=null && Math.abs(t - K.tempC) > K.tempTol) o.warn.push(`الحرارة ${t}°م غير ${K.tempC}±${K.tempTol}°م للطريقة B (12.5 و13.3).`);
  o.rs = S.rows.map((x,i) => { const MB=nz(x.MB), MA=nz(x.MA), q={};
    if (MB>0 && MA!=null && o.CF!=null) { q.loss = (MB - MA) / MB * 100; q.AC = q.loss - o.CF; }
    else if (MB>0 && MA!=null) o.warn.push(`اختبار ${i+1}: لا يوجد معامل معايرة CF: النتيجة غير محسوبة.`);
    const mn = K.minMassKg[S.nmas]; if (MB!=null && mn && MB/1000 < mn) o.warn.push(`اختبار ${i+1}: كتلة العينة ${(MB/1000).toFixed(2)} كجم أقل من الحد الأدنى ${mn} كجم للمقاس ${S.nmas} مم (${K.srcTable}).`);
    const ch = nz(x.chg); if (S.method==='A' && ch!=null && ch > K.constPct) o.warn.push(`اختبار ${i+1}: تغير الكتلة ${ch}% أكبر من ${K.constPct}% من كتلة العينة (${K.srcConst}).`);
    const mp = nz(x.MAprev); if (S.method==='B' && mp!=null && MA!=null && MB>0 && Math.abs(mp - MA)/MB*100 > K.constPct) o.warn.push(`اختبار ${i+1}: تغير MA بين الدورتين ${(Math.abs(mp-MA)/MB*100).toFixed(3)}% أكبر من ${K.constPct}% (13.14).`);
    return q; });
  const acs = o.rs.map(x=>x.AC).filter(v=>v!=null);
  if (acs.length===2 && S.method==='A') { o.diff = Math.abs(acs[0]-acs[1]); if (o.diff > K.d2s + 1e-9) o.warn.push(`الفرق بين نتيجتين ${o.diff.toFixed(2)}% أكبر من ${K.d2s}% (${K.srcPrec}).`); }
  o.mean = avg(acs);
  return o;
}
mod.done = () => calc().mean != null;
function html(){
  const S = mod.S;
  const ccols = [['id','رقم','type="text"',70],['MI','MI: كتلة العينة قبل الحرق (جم)'],['ML','ML: كتلة العينة بعد الحرق (جم)'],['P','P: نسبة البيتومين الفعلية %']];
  const tcols = [['id','رقم','type="text"',70],['MB','MB: كتلة الخلطة قبل الحرق (جم)'],['MA','MA: كتلة الركام بعد الحرق (جم)'], ...(S.method==='A' ? [['chg','أكبر تغير في الكتلة لثلاث دقائق متتالية (% من العينة)']] : [['MAprev','MA في الدورة السابقة (جم)']])];
  return tabBar(NS,'محتوى البيتومين بفرن الاشتعال — D6307') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">محتوى الأسفلت بطريقة الاشتعال — Asphalt Content by Ignition Method</h2>
   <p class="text-gray-600">${K.edition} | CF = ((MI−ML)/MI × 100) − P (9.13)؛ %AC = ((MB−MA)/MB × 100) − CF (9.9 و13.16)</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}
   ${self(NS,S,'method','الطريقة',[['A','A: فرن بميزان داخلي'],['B','B: فرن بدون ميزان داخلي (45 د ثم 15 د)']],'8 و11',true)}
   ${S.method==='A'?self(NS,S,'furnace','نوع الفرن',[['conv','حراري بالحمل'],['direct','إشعاع مباشر (DEFAULT)']]):''}
   ${nfld(NS,S,'temp','حرارة الفرن °م (540±5)','9.4.1 و12.5')}
   ${self(NS,S,'nmas','المقاس الاسمي الأقصى (مم)',[['','-'],['4.75','4.75'],['9.5','9.5'],['12.5','12.5'],['19','19'],['25','25'],['37.5','37.5']],'جدول 1')}
   ${fld(NS,S,'mixType','نوع الخلطة / الركام')}${nfld(NS,S,'cfManual','CF يدوي (يُستخدم بدل متوسط المعايرة إن أُدخل)')}</div>
   <div class="a-note">تجفيف العينة عند 110±5°م أو تحديد الرطوبة بالمواصفة D1461 حتى يُصحح فقد الكتلة (10.2 و13.2). الكتل لأقرب 0.1 جم.</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">المعايرة: ثلاث عينات عند محتوى التصميم (9.7)</h3>${grid(NS,S,'cal',ccols)}</div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">الاختبارات</h3>${grid(NS,S,'rows',tcols)}</div>
  <div id="ign_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="ign_rpt"></div>`;
}
mod.mount = () => { g('sectionIGN').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc();
  g('ign_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>${warns(c)}<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>معايرة #</th><th>CF %</th></tr></thead><tbody>${c.cal.map((x,i)=>`<tr><td>${i+1}</td><td class="calc">${r(x.CF,3)}</td></tr>`).join('')}</tbody></table>
   <table class="a-tbl" style="margin-top:8px"><thead><tr><th>اختبار #</th><th>فقد الكتلة %</th><th>%AC المصحح</th></tr></thead><tbody>${c.rs.map((x,i)=>`<tr><td>${i+1}</td><td class="calc">${r(x.loss,3)}</td><td class="calc">${r(x.AC,2)}</td></tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('متوسط CF %',r(c.CFavg,3))}${cardBox('CF المستخدم %',r(c.CF,3))}${cardBox('متوسط %AC (لأقرب 0.01)',r(c.mean,2))}</div>
   <div class="a-note">الدقة (الطريقة A فقط، 15): فرق نتيجتين لنفس المشغل ≤ ${K.d2s}% وبين معملين ≤ ${K.multiD2s}%.</div>`;
  g('ign_rpt').innerHTML = `<h2>Asphalt Content by Ignition Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Asphalt Content of Asphalt Mixtures by Ignition', 'D6307 9.13, 10.9, 12.21, 13.16, 14.1')}${rptHdr(S)}
   <div class="rpt-trio"><div>Method ${esc(S.method)}${S.method==='A'?(S.furnace==='conv'?' (convection furnace)':' (direct-irradiation furnace)'):''}</div><div>Furnace temperature: ${esc(S.temp)||'-'} C</div><div>Mix / aggregate: ${esc(S.mixType)||'-'}</div><div>NMAS: ${esc(S.nmas)||'-'} mm</div></div>
   <table class="a-tbl"><thead><tr><th colspan="6">Calibration (CF = ((MI - ML)/MI x 100) - P)</th></tr><tr><th>#</th><th>ID</th><th>MI (g)</th><th>ML (g)</th><th>P %</th><th>CF %</th></tr></thead><tbody>${S.cal.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.MI)||'-'}</td><td>${esc(x.ML)||'-'}</td><td>${esc(x.P)||'-'}</td><td>${r(c.cal[i].CF,3)}</td></tr>`).join('')}</tbody></table>
   <p class="a-note">Average CF = ${r(c.CFavg,3)} %${nz(S.cfManual)!=null?' | Manual CF used: '+esc(S.cfManual)+' %':''}</p>
   <table class="a-tbl"><thead><tr><th>#</th><th>ID</th><th>MB (g)</th><th>MA (g)</th><th>Mass loss %</th><th>Corrected AC %</th></tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.MB)||'-'}</td><td>${esc(x.MA)||'-'}</td><td>${r(c.rs[i].loss,3)}</td><td>${r(c.rs[i].AC,2)}</td></tr>`).join('')}</tbody></table>
   <p><b>Measured asphalt content = ${r(c.mean,2)} % (nearest 0.01 %, 14.1.6)</b></p>${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), method:'A', furnace:'conv', temp:'540', nmas:'12.5', mixType:'Example mix',
  cal:[['1500.0','1431.0','4.5'],['1502.0','1433.3','4.5'],['1498.0','1429.4','4.5']].map((v,i)=>({id:'C'+(i+1),MI:v[0],ML:v[1],P:v[2]})),
  rows:[['1800.0','1717.2','0.005'],['1802.0','1719.0','0.004']].map((v,i)=>({id:'T'+(i+1),MB:v[0],MA:v[1],MAprev:'',chg:v[2]})) });
regHook(NS, mod);
})();

/* ===== CAN: Cantabro (AASHTO TP 108-14). الثوابت من ملخص NAPA؛ معادلة الفقد (A−B)/A×100 بتأكيد المستخدم لحين وصول النص الكامل ===== */
(function(){
const K = N.CAN, NS = 'CAN';
const spc = () => ({ id:'', A:'', B:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', mixType:'', cond:'', condHours:'', temp:'', cycles:'', rpm:'', rows:[spc(),spc(),spc()] });
const mod = { anchor:'can_res', blank, rowBlank:{ rows:spc } }; mod.S = blank();
const lossOf = x => { const a = nz(x.A), b = nz(x.B); return (a > 0 && b != null) ? (a - b) / a * 100 : null; };
function calc(){
  const S = mod.S, o = { warn:[] };
  o.rs = S.rows.map(lossOf);
  const vals = o.rs.filter(v => v != null);
  o.n = vals.length; o.mean = avg(vals);
  if (o.n && o.n < K.minSpecimens) o.warn.push(`عدد العينات ${o.n} أقل من ${K.minSpecimens} (الحد الأدنى في ${K.src}).`);
  const t = nz(S.temp); if (t != null && Math.abs(t - K.tempC) > K.tempTol + 1e-9) o.warn.push(`حرارة الاختبار ${t}°م خارج ${K.tempC}±${K.tempTol}°م (${K.src}).`);
  const cy = nz(S.cycles); if (cy != null && cy !== K.cycles) o.warn.push(`عدد الدورات ${cy} غير ${K.cycles} المذكورة في ${K.src}.`);
  const rp = nz(S.rpm); if (rp != null && rp !== K.rpm) o.warn.push(`السرعة ${rp} لفة/دقيقة غير ${K.rpm} المذكورة في ${K.src}.`);
  const ch = nz(S.condHours); if (ch != null && ch < K.condHours) o.warn.push(`زمن التهيئة ${ch} ساعة أقل من ${K.condHours} ساعات (${K.src}).`);
  return o;
}
mod.done = () => calc().n > 0;
function html(){
  const S = mod.S;
  const cols = [['id','رقم العينة','type="text"',90],['A','الكتلة قبل الاختبار (جم)'],['B','الكتلة بعد الاختبار (جم)']];
  return tabBar(NS,'كانتابرو — AASHTO TP 108') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">اختبار كانتابرو — Cantabro Abrasion Loss</h2>
   <p class="text-gray-600">${K.edition}. المصدر: ${K.src}. القيم المذكورة فقط: ${K.cycles} دورة، ${K.rpm} لفة/دقيقة، ${K.tempC}±${K.tempTol}°م، ${K.minSpecimens} عينات على الأقل، تهيئة ${K.condHours} ساعات على الأقل عند ${K.condTempC}°م، جهاز لوس أنجلوس، عينات جيراتوري، زمن الاختبار ${K.testMin} دقائق. فقد الكشط % = (قبل − بعد) ÷ قبل × 100 (المعادلة بتأكيد المستخدم لحين وصول النص الكامل). حد القبول غير موجود في المصدر.</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}${fld(NS,S,'mixType','نوع الخلطة')}
   ${nfld(NS,S,'condHours','زمن التهيئة (ساعة)',`≥ ${K.condHours}`)}${nfld(NS,S,'temp','حرارة الاختبار °م',`${K.tempC}±${K.tempTol}`)}
   ${nfld(NS,S,'cycles','عدد الدورات',String(K.cycles))}${nfld(NS,S,'rpm','السرعة (لفة/دقيقة)',String(K.rpm))}</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">العينات (جيراتوري)</h3>${grid(NS,S,'rows',cols)}</div>
  <div id="can_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="can_rpt"></div>`;
}
mod.mount = () => { g('sectionCAN').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc();
  g('can_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>${warns(c)}<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>العينة</th><th>فقد الكشط % (محسوب)</th></tr></thead><tbody>${c.rs.map((v,i)=>`<tr><td>${esc(S.rows[i].id)||(i+1)}</td><td class="calc">${r(v,1)}</td></tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('عدد العينات المحسوبة',c.n||'-')}${cardBox('متوسط فقد الكشط %',r(c.mean,1))}</div>
   <div class="a-note">المعادلة (قبل − بعد) ÷ قبل × 100 بتأكيد المستخدم، لحين وصول نص TP 108 الكامل. لا يوجد حد قبول في المصدر.</div>`;
  g('can_rpt').innerHTML = `<h2>Cantabro Abrasion Loss Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' - Cantabro Test (Los Angeles abrasion machine)', 'NAPA one-page summary of AASHTO TP 108-14 (not the full method text)')}${rptHdr(S)}
   <div class="rpt-trio"><div>Mix: ${esc(S.mixType)||'-'}</div><div>Conditioning (h): ${esc(S.condHours)||'-'}</div><div>Test temperature: ${esc(S.temp)||'-'} C</div><div>Cycles: ${esc(S.cycles)||'-'}</div><div>Speed (rpm): ${esc(S.rpm)||'-'}</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>Specimen ID</th><th>Mass before (g)</th><th>Mass after (g)</th><th>Abrasion loss %</th></tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.A)||'-'}</td><td>${esc(x.B)||'-'}</td><td>${r(c.rs[i],1)}</td></tr>`).join('')}</tbody></table>
   <p><b>Average abrasion loss = ${r(c.mean,1)} % (n = ${c.n})</b></p>
   <p class="a-note">Abrasion loss % = (mass before - mass after) / mass before x 100. This equation is confirmed by the user and is not from the source summary, pending the full AASHTO TP 108 text. No acceptance limit is given in the source summary.</p>${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), mixType:'Example mix', condHours:'4', temp:'25', cycles:'300', rpm:'30',
  rows:[['S1','4800.0','4560.0'],['S2','4810.0','4552.0'],['S3','4795.0','4571.0']].map(v=>({id:v[0],A:v[1],B:v[2]})) });
regHook(NS, mod);
})();

/* ===== C127: الوزن النوعي والامتصاص للركام الخشن ===== */
(function(){
const K = N.C127, NS = 'C127';
const row = () => ({ id:'', A:'', B:'', C:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', nms:'37.5', wtemp:'', rows:[row(),row()] });
const mod = { anchor:'c127_res', blank, rowBlank:{ rows:row } }; mod.S = blank();
function spec(x){
  const o = {}, A=nz(x.A), B=nz(x.B), C=nz(x.C);
  if (B!=null && C!=null && B-C>0) { if (A!=null) o.od = A/(B-C); o.ssd = B/(B-C); }
  if (A!=null && C!=null && A-C>0) o.app = A/(A-C);
  if (A>0 && B!=null) o.absp = (B-A)/A*100;
  return o;
}
function calc(){
  const S = mod.S, o = { warn:[], info:[] };
  o.rs = S.rows.map(spec);
  const vals = k => o.rs.map(x=>x[k]).filter(v=>v!=null);
  o.a = { od:avg(vals('od')), ssd:avg(vals('ssd')), app:avg(vals('app')), absp:avg(vals('absp')) };
  const minKg = K.minMassKg[String(S.nms)];
  S.rows.forEach((x,i)=>{ const Am=nz(x.A);
    if (minKg!=null && Am!=null && Am < minKg*1000) o.warn.push(`العينة ${i+1}: الوزن الجاف ${Am} جم أقل من الحد الأدنى ${minKg} كجم للحجم الاسمي الأقصى ${S.nms} مم (${K.srcTable}).`);
  });
  const wt = nz(S.wtemp);
  if (wt!=null && (wt < K.waterC-K.waterTol || wt > K.waterC+K.waterTol)) o.warn.push(`درجة حرارة ماء الغمر ${wt}°م خارج ${K.waterC}±${K.waterTol}°م (${K.srcWater}).`);
  const d2 = (k,d2s,lbl,dig) => { const vs = vals(k);
    if (vs.length>=2) { const d = Math.max(...vs)-Math.min(...vs); if (d > d2s) o.info.push(`مدى ${lbl} بين العينات (${r(d,dig||3)}) يتجاوز حد d2s لمشغل واحد (${d2s}) (${K.srcPrec}).`); } };
  d2('od', K.d2s.od, 'الوزن النوعي (OD)'); d2('ssd', K.d2s.ssd, 'الوزن النوعي (SSD)'); d2('app', K.d2s.app, 'الوزن النوعي الظاهري');
  return o;
}
mod.done = () => calc().a.od != null;
function html(){
  const S = mod.S;
  const cols = [['id','رقم العينة','type="text"',80],['A','الوزن الجاف A (جم)'],['B','وزن SSD في الهواء B (جم)'],['C','الوزن الظاهري في الماء C (جم)']];
  return tabBar(NS,'الوزن النوعي للركام الخشن — C127') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">الوزن النوعي والامتصاص للركام الخشن — Relative Density and Absorption of Coarse Aggregate</h2>
   <p class="text-gray-600">${K.edition} | نقع ${K.soakHours}±${K.soakTol} س (${K.srcSoak})، تجفيف ${K.ovenC}±${K.ovenTol}°م، أوزان لأقرب 0.5 جم أو 0.05% أيهما أكبر (8.3). المعادلات (9.1-9.4): OD = A/(B−C)، SSD = B/(B−C)، الظاهري = A/(A−C)، الامتصاص% = (B−A)/A×100</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}
   ${self(NS,S,'nms','الحجم الاسمي الأقصى (مم)', Object.keys(K.minMassKg).map(k=>[k,k+' مم (حد أدنى '+K.minMassKg[k]+' كجم)']), K.srcTable, true)}
   ${nfld(NS,S,'wtemp','درجة حرارة ماء الغمر (°م)',K.srcWater)}</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">العينات</h3>${grid(NS,S,'rows',cols)}</div>
  <div id="c127_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="c127_rpt"></div>`;
}
mod.mount = () => { g('sectionC127').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc();
  const infos = (c.info||[]).map(w=>`<div class="a-note">${w}</div>`).join('');
  g('c127_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتائج</h3>${warns(c)}${infos}
   <div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>OD</th><th>SSD</th><th>ظاهري</th><th>امتصاص %</th></tr></thead><tbody>${c.rs.map((x,i)=>`<tr><td>${i+1} ${esc(S.rows[i].id)}</td><td class="calc">${r(x.od,2)}</td><td class="calc">${r(x.ssd,2)}</td><td class="calc">${r(x.app,2)}</td><td class="calc">${r(x.absp,1)}</td></tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('متوسط OD',r(c.a.od,2))}${cardBox('متوسط SSD',r(c.a.ssd,2))}${cardBox('متوسط الظاهري',r(c.a.app,2))}${cardBox('متوسط الامتصاص %',r(c.a.absp,1))}</div>`;
  g('c127_rpt').innerHTML = `<h2>Coarse Aggregate Relative Density and Absorption Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Relative Density (Specific Gravity) and Absorption of Coarse Aggregate', 'C127 7-10')}${rptHdr(S)}
   <div class="rpt-trio"><div>Nominal maximum size: ${esc(S.nms)||'-'} mm</div><div>Water temperature: ${esc(S.wtemp)||'-'} C</div><div>Soaked ${K.soakHours} +/- ${K.soakTol} h; oven ${K.ovenC} +/- ${K.ovenTol} C</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>ID</th><th>A oven-dry (g)</th><th>B SSD (g)</th><th>C in water (g)</th><th>RD (OD)</th><th>RD (SSD)</th><th>RD (apparent)</th><th>Absorption %</th></tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.A)||'-'}</td><td>${esc(x.B)||'-'}</td><td>${esc(x.C)||'-'}</td><td>${r(c.rs[i].od,2)}</td><td>${r(c.rs[i].ssd,2)}</td><td>${r(c.rs[i].app,2)}</td><td>${r(c.rs[i].absp,1)}</td></tr>`).join('')}</tbody></table>
   <p><b>Average: RD (OD) ${r(c.a.od,2)} | RD (SSD) ${r(c.a.ssd,2)} | RD (apparent) ${r(c.a.app,2)} | Absorption ${r(c.a.absp,1)}%</b></p>
   <p>Relative density reported to the nearest 0.01 (10.1); absorption to the nearest 0.1% (10.2).</p>${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), nms:'12.5', wtemp:'23',
  rows:[['S1','2050.0','2075.0','1290.0'],['S2','2030.0','2054.0','1278.0']].map(v=>({id:v[0],A:v[1],B:v[2],C:v[3]})) });
regHook(NS, mod);
})();

/* ===== C128: الوزن النوعي والامتصاص للركام الناعم ===== */
(function(){
const K = N.C128, NS = 'C128';
const row = () => ({ id:'', S:'', A:'', B:'', C:'', S1:'', R1:'', R2:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', method:'grav', wtemp:'', rows:[row()] });
const mod = { anchor:'c128_res', blank, rowBlank:{ rows:row } }; mod.S = blank();
function spec(x, m){
  const o = {}, S=nz(x.S), A=nz(x.A);
  if (m==='grav') {
    const B=nz(x.B), C=nz(x.C);
    if (B!=null && C!=null) { const d = B + (S||0) - C;
      if (d>0) { if (A!=null) o.od = A/d; if (S!=null) o.ssd = S/d; }
      if (A!=null && B+A-C>0) o.app = A/(B+A-C); }
  } else {
    const S1=nz(x.S1), R1=nz(x.R1), R2=nz(x.R2);
    if (S1!=null && R1!=null && R2!=null) { const d = K.water9975*(R2-R1);
      if (d>0) { o.ssd = S1/d; if (A!=null && S>0) o.od = S1*(A/S)/d;
        if (A!=null && S>0) { const d2 = d - (S1/S)*(S-A); if (d2>0) o.app = S1*(A/S)/d2; } } }
  }
  if (A>0 && S!=null) o.absp = 100*(S-A)/A;
  return o;
}
function calc(){
  const S = mod.S, o = { warn:[], info:[] };
  o.rs = S.rows.map(x=>spec(x, S.method));
  const vals = k => o.rs.map(x=>x[k]).filter(v=>v!=null);
  o.a = { od:avg(vals('od')), ssd:avg(vals('ssd')), app:avg(vals('app')), absp:avg(vals('absp')) };
  S.rows.forEach((x,i)=>{
    const Sv=nz(x.S), S1=nz(x.S1);
    if (Sv!=null && Math.abs(Sv-K.sampleG) > K.sampleTol) o.warn.push(`العينة ${i+1}: وزن SSD (${Sv} جم) خارج ${K.sampleG}±${K.sampleTol} جم (${K.srcSample}).`);
    if (S.method==='vol' && S1!=null && Math.abs(S1-K.flaskG) > K.flaskTol) o.warn.push(`العينة ${i+1}: وزن عينة القارورة (${S1} جم) خارج ${K.flaskG}±${K.flaskTol} جم (${K.srcFlask}).`);
  });
  const wt = nz(S.wtemp);
  if (wt!=null && (wt < K.waterC-K.waterTol || wt > K.waterC+K.waterTol)) o.warn.push(`درجة الحرارة ${wt}°م خارج ${K.waterC}±${K.waterTol}°م (${K.srcWater}).`);
  const d2 = (k,d2s,lbl,dig) => { const vs = vals(k);
    if (vs.length>=2) { const d = Math.max(...vs)-Math.min(...vs); if (d > d2s) o.info.push(`مدى ${lbl} بين العينات (${r(d,dig||3)}) يتجاوز حد d2s لمشغل واحد (${d2s}) (${K.srcPrec}).`); } };
  d2('od', K.d2s.od, 'الوزن النوعي (OD)'); d2('ssd', K.d2s.ssd, 'الوزن النوعي (SSD)'); d2('app', K.d2s.app, 'الوزن النوعي الظاهري'); d2('absp', K.d2s.abs, 'الامتصاص %', 2);
  return o;
}
mod.done = () => calc().a.od != null;
function html(){
  const S = mod.S;
  const colsGrav = [['id','رقم العينة','type="text"',80],['S','وزن SSD (جم)'],['A','الوزن الجاف A (جم)'],['B','القارورة+ماء B (جم)'],['C','القارورة+عينة+ماء C (جم)']];
  const colsVol = [['id','رقم العينة','type="text"',80],['S','وزن SSD (جم)'],['A','الوزن الجاف A (جم)'],['S1','وزن عينة القارورة S1 (جم)'],['R1','القراءة الأولية R1 (مل)'],['R2','القراءة النهائية R2 (مل)']];
  return tabBar(NS,'الوزن النوعي للركام الناعم — C128') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">الوزن النوعي والامتصاص للركام الناعم — Relative Density and Absorption of Fine Aggregate</h2>
   <p class="text-gray-600">${K.edition} | نقع ${K.soakHours}±${K.soakTol} س (${K.srcSoak})، تجفيف ${K.ovenC}±${K.ovenTol}°م، أوزان لأقرب 0.1 جم (7.2). حالة SSD باختبار المخروط (8.2). المعادلات (10.2): وزني OD = A/(B+S−C)، SSD = S/(B+S−C)، الظاهري = A/(B+A−C)؛ حجمي (لوشاتلييه) بمعامل ${K.water9975}. الامتصاص% = 100(S−A)/A</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}
   ${self(NS,S,'method','طريقة القياس',[['grav','وزني (قارورة تحديد الوزن النوعي 9.2)'],['vol','حجمي (قارورة لوشاتلييه 9.3)']],null,true)}
   ${nfld(NS,S,'wtemp','درجة الحرارة (°م)',K.srcWater)}</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">العينات</h3>${grid(NS,S,'rows',S.method==='grav'?colsGrav:colsVol)}</div>
  <div id="c128_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="c128_rpt"></div>`;
}
mod.mount = () => { g('sectionC128').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc();
  const infos = (c.info||[]).map(w=>`<div class="a-note">${w}</div>`).join('');
  g('c128_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتائج</h3>${warns(c)}${infos}
   <div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>OD</th><th>SSD</th><th>ظاهري</th><th>امتصاص %</th></tr></thead><tbody>${c.rs.map((x,i)=>`<tr><td>${i+1} ${esc(S.rows[i].id)}</td><td class="calc">${r(x.od,2)}</td><td class="calc">${r(x.ssd,2)}</td><td class="calc">${r(x.app,2)}</td><td class="calc">${r(x.absp,1)}</td></tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('متوسط OD',r(c.a.od,2))}${cardBox('متوسط SSD',r(c.a.ssd,2))}${cardBox('متوسط الظاهري',r(c.a.app,2))}${cardBox('متوسط الامتصاص %',r(c.a.absp,1))}</div>`;
  const mEn = S.method==='grav' ? 'Gravimetric (pycnometer), 9.2' : 'Volumetric (Le Chatelier flask), 9.3';
  g('c128_rpt').innerHTML = `<h2>Fine Aggregate Relative Density and Absorption Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Relative Density (Specific Gravity) and Absorption of Fine Aggregate', 'C128 8-12')}${rptHdr(S)}
   <div class="rpt-trio"><div>Procedure: ${mEn}</div><div>Temperature: ${esc(S.wtemp)||'-'} C</div><div>Soaked ${K.soakHours} +/- ${K.soakTol} h; oven ${K.ovenC} +/- ${K.ovenTol} C</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>ID</th>${S.method==='grav'?'<th>S SSD (g)</th><th>A oven-dry (g)</th><th>B pyc+water (g)</th><th>C pyc+spec+water (g)</th>':'<th>S SSD (g)</th><th>A oven-dry (g)</th><th>S1 flask SSD (g)</th><th>R1 (mL)</th><th>R2 (mL)</th>'}<th>RD (OD)</th><th>RD (SSD)</th><th>RD (apparent)</th><th>Absorption %</th></tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td>${S.method==='grav'?`<td>${esc(x.S)||'-'}</td><td>${esc(x.A)||'-'}</td><td>${esc(x.B)||'-'}</td><td>${esc(x.C)||'-'}</td>`:`<td>${esc(x.S)||'-'}</td><td>${esc(x.A)||'-'}</td><td>${esc(x.S1)||'-'}</td><td>${esc(x.R1)||'-'}</td><td>${esc(x.R2)||'-'}</td>`}<td>${r(c.rs[i].od,2)}</td><td>${r(c.rs[i].ssd,2)}</td><td>${r(c.rs[i].app,2)}</td><td>${r(c.rs[i].absp,1)}</td></tr>`).join('')}</tbody></table>
   <p><b>Average: RD (OD) ${r(c.a.od,2)} | RD (SSD) ${r(c.a.ssd,2)} | RD (apparent) ${r(c.a.app,2)} | Absorption ${r(c.a.absp,1)}%</b></p>
   <p>Relative density reported to the nearest 0.01 (11.1); absorption to the nearest 0.1% (11.2).</p>${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), method:'grav', wtemp:'23',
  rows:[['S1','500.0','495.0','1850.0','2160.0','','',''],['S2','500.0','494.0','1850.0','2161.0','','','']].map(v=>({id:v[0],S:v[1],A:v[2],B:v[3],C:v[4],S1:v[5],R1:v[6],R2:v[7]})) });
regHook(NS, mod);
})();

/* ===== C131: لوس أنجلوس ===== */
(function(){
const K = N.C131, NS = 'C131';
const row = () => ({ id:'', f0:'', f1:'', f2:'', f3:'', f4:'', f5:'', f6:'', Y:'', Y100:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', source:'', nmas:'', grading:'A', spheres:'', charge:'', rev:'', rpm:'', oven:'', washed:'yes', limit:'', tests:[row(),row()] });
const mod = { anchor:'c131_res', blank, rowBlank:{ tests:row } }; mod.S = blank();
const used = g => K.fractions.map((f,i) => f[1][g] ? i : -1).filter(i => i>=0);
function calc(){
  const S = mod.S, o = { warn:[], info:[] }, G = S.grading, ch = K.charge[G], ix = used(G);
  o.rs = S.tests.map((t,j) => { const q = {}; let sum = 0, n = 0;
    ix.forEach(i => { const v = nz(t['f'+i]); if (v!=null) { sum += v; n++; const sp = K.fractions[i][1][G];
      if (Math.abs(v - sp[0]) > sp[1]) o.warn.push(`اختبار ${j+1}: كتلة الجزء ${K.fractions[i][0]} (${v} جم) خارج ${sp[0]}±${sp[1]} جم (${K.srcTable}).`); } });
    if (n === ix.length) { q.C = sum; if (Math.abs(sum - K.total) > K.totalTol) o.warn.push(`اختبار ${j+1}: كتلة العينة ${sum} جم خارج ${K.total}±${K.totalTol} جم (${K.srcTable}).`); }
    const Y = nz(t.Y); if (q.C>0 && Y!=null) { q.loss = (q.C - Y)/q.C*100; q.loss0 = Math.round(q.loss + 1e-9);
      if (Y > q.C) o.warn.push(`اختبار ${j+1}: الكتلة النهائية أكبر من الأصلية.`); }
    const Y1 = nz(t.Y100); if (q.C>0 && Y1!=null && q.loss>0) { q.l100 = (q.C - Y1)/q.C*100; q.ratio = q.l100 / q.loss; }
    return q; });
  const l = o.rs.map(x=>x.loss).filter(v=>v!=null); o.n = l.length;
  if (l.length) { o.mean = avg(l); o.final = Math.round(o.mean + 1e-9); }
  const sp = nz(S.spheres); if (sp!=null && sp !== ch.n) o.warn.push(`عدد الكرات ${sp} غير ${ch.n} للتدرج ${G} (${K.charge.src}).`);
  const cm = nz(S.charge); if (cm!=null && Math.abs(cm - ch.g) > ch.tol) o.warn.push(`كتلة الشحنة ${cm} جم خارج ${ch.g}±${ch.tol} جم للتدرج ${G} (${K.charge.src}).`);
  const rv = nz(S.rev); if (rv!=null && rv !== K.rev) o.warn.push(`عدد الدورات ${rv} غير ${K.rev} (${K.srcRpm}).`);
  const rp = nz(S.rpm); if (rp!=null && (rp < K.rpm[0] || rp > K.rpm[1])) o.warn.push(`السرعة ${rp} لفة/د خارج ${K.rpm[0]} إلى ${K.rpm[1]} (${K.srcRpm}).`);
  const ov = nz(S.oven); if (ov!=null && Math.abs(ov - K.ovenC) > K.ovenTol) o.warn.push(`حرارة الفرن ${ov}°م خارج ${K.ovenC}±${K.ovenTol}°م (${K.srcOven}).`);
  o.rs.forEach((q,j) => { if (q.ratio!=null && q.ratio > K.ratio100) o.info.push(`اختبار ${j+1}: نسبة فقد 100 دورة إلى فقد 500 دورة = ${q.ratio.toFixed(2)} وتزيد على ${K.ratio100.toFixed(2)} (${K.srcRatio}: المفروض ألا تتجاوزه كثيرًا لخامة منتظمة الصلادة).`); });
  if (S.washed==='no') o.info.push('الغسيل بعد الاختبار اختياري إذا كان الركام خاليًا من الأغلفة والغبار، وإلزامي في اختبار التحكيم (9.1.1).');
  if (l.length===2) { const d = Math.abs(l[0]-l[1]), m = (l[0]+l[1])/2; o.diff = d; o.lim = K.d2sPct/100*m;
    if (d > o.lim) o.info.push(`الفرق بين النتيجتين ${d.toFixed(2)} نقطة يتجاوز ${K.d2sPct}% من متوسطهما (${o.lim.toFixed(2)}) (${K.srcPrec}).`); }
  const lim = nz(S.limit); if (o.final!=null && lim!=null) o.pass = o.final <= lim;
  return o;
}
mod.done = () => calc().final != null;
function html(){
  const S = mod.S, ix = used(S.grading), nT = S.tests.length;
  const head = `<tr><th>البند</th>${S.tests.map((t,j)=>`<th>اختبار ${j+1} <button class="tb-btn warn no-print" style="padding:0 6px" onclick="C131.del('tests',${j})">×</button></th>`).join('')}</tr>`;
  const inp = (j,k) => `<td><input type="number" step="any" style="min-width:80px" value="${esc(S.tests[j][k])}" oninput="C131.cell('tests',${j},'${k}',this.value)"></td>`;
  const body = `<tr><td>رقم العينة</td>${S.tests.map((t,j)=>`<td><input type="text" style="min-width:80px" value="${esc(t.id)}" oninput="C131.cell('tests',${j},'id',this.value)"></td>`).join('')}</tr>`
    + ix.map(i => `<tr><td>${K.fractions[i][0]} (${K.fractions[i][1][S.grading][0]}±${K.fractions[i][1][S.grading][1]} جم)</td>${S.tests.map((t,j)=>inp(j,'f'+i)).join('')}</tr>`).join('')
    + `<tr><td>الكتلة النهائية Y بعد 500 دورة (محتجزة على منخل 1.70 مم، جم)</td>${S.tests.map((t,j)=>inp(j,'Y')).join('')}</tr>`
    + `<tr><td>الكتلة بعد 100 دورة (اختياري، ملاحظة 7) (جم)</td>${S.tests.map((t,j)=>inp(j,'Y100')).join('')}</tr>`;
  return tabBar(NS,'لوس أنجلوس — C131') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">مقاومة التآكل والصدم للركام الخشن صغير الحجم — Los Angeles Abrasion (C131)</h2>
   <p class="text-gray-600">${K.edition} | فقد % = (C − Y) ÷ C × 100 يُقرّب لأقرب 1% (10.1 و11.1.3)، ${K.rev} دورة بسرعة ${K.rpm[0]} إلى ${K.rpm[1]} لفة/د، فرن ${K.ovenC}±${K.ovenTol}°م، الكتل لأقرب 1 جم</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}${fld(NS,S,'source','المصدر والنوع')}${fld(NS,S,'nmas','الحجم الاسمي الأقصى (مم)')}
   ${self(NS,S,'grading','تدرج العينة (جدول 1)',['A','B','C','D'].map(g=>[g,g+' (كرات '+K.charge[g].n+'، شحنة '+K.charge[g].g+'±'+K.charge[g].tol+' جم)']),K.srcTable,true)}
   ${nfld(NS,S,'spheres','عدد الكرات المستخدم',K.charge.src)}${nfld(NS,S,'charge','كتلة الشحنة (جم)',K.charge.src)}${nfld(NS,S,'rev','عدد الدورات',K.srcRpm)}${nfld(NS,S,'rpm','السرعة (لفة/د)',K.srcRpm)}${nfld(NS,S,'oven','حرارة الفرن (°م)',K.srcOven)}
   ${self(NS,S,'washed','غسيل بعد الاختبار',[['yes','نعم'],['no','لا (اختياري 9.1.1)']])}${nfld(NS,S,'limit','حد الفقد الأقصى % (مدخل مستخدم، بدون مصدر)')}${AGGQ.sel(NS,S)}</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">الأوزان</h3><div style="overflow-x:auto"><table class="a-tbl"><thead>${head}</thead><tbody>${body}</tbody></table></div>
   <div class="no-print" style="margin:6px 0"><button class="tb-btn" onclick="C131.add('tests')">+ اختبار</button></div></div>
  <div id="c131_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="c131_rpt"></div>`;
}
mod.mount = () => { g('sectionC131').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc(), ix = used(S.grading);
  const infos = (c.info||[]).map(w=>`<div class="a-note">${w}</div>`).join('');
  g('c131_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتائج</h3>${warns(c)}${infos}
   <div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>C (جم)</th><th>Y (جم)</th><th>الفقد %</th><th>لأقرب 1%</th><th>فقد 100 / فقد 500</th></tr></thead><tbody>${c.rs.map((x,j)=>`<tr><td>${j+1} ${esc(S.tests[j].id)}</td><td class="calc">${r(x.C,0)}</td><td>${esc(S.tests[j].Y)||'-'}</td><td class="calc">${r(x.loss,2)}</td><td class="calc">${x.loss0!=null?x.loss0:'-'}</td><td class="calc">${r(x.ratio,2)}</td></tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('متوسط الفقد %',r(c.mean,2))}${cardBox('الفقد المعتمد (لأقرب 1%)',c.final!=null?c.final+' %':'-')}${nz(S.limit)!=null&&c.pass!=null?cardBox('مقارنة بالحد المدخل',c.pass?'مطابق':'غير مطابق'):''}${(()=>{const k=AGGQ.cmp(S,0,c.final,'max');return k?cardBox('مقارنة بجدول 7-3-1 (نوع '+k.type+')',k.lim==null||typeof k.lim!=='number'?'لا حد مطبوع لهذا النوع':((k.pass==null?'':(k.pass?'مطابق ':'غير مطابق '))+'حد أقصى '+k.lim)):''})()}</div>`;
  g('c131_rpt').innerHTML = `<h2>Los Angeles Abrasion Test Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Resistance to Degradation of Small-Size Coarse Aggregate by Abrasion and Impact in the Los Angeles Machine', 'C131 6.5.1, 8.1, 9.1, 10.1, 11.1')}${rptHdr(S)}
   <div class="rpt-trio"><div>Aggregate source / type: ${esc(S.source)||'-'}</div><div>Nominal maximum size: ${esc(S.nmas)||'-'} mm</div><div>Grading (Table 1): ${esc(S.grading)}</div><div>Spheres: ${esc(S.spheres)||'-'}</div><div>Charge mass: ${esc(S.charge)||'-'} g</div><div>Revolutions: ${esc(S.rev)||'-'} at ${esc(S.rpm)||'-'} rpm</div><div>Oven: ${esc(S.oven)||'-'} C</div><div>Washed after test: ${S.washed==='yes'?'yes':'no'}</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>ID</th>${ix.map(i=>`<th>${K.fractions[i][0].replace(/ مم/,' mm')}</th>`).join('')}<th>C (g)</th><th>Y (g)</th><th>Loss (%)</th><th>Loss (nearest 1%)</th></tr></thead><tbody>${S.tests.map((t,j)=>`<tr><td>${j+1}</td><td>${esc(t.id)||'-'}</td>${ix.map(i=>`<td>${esc(t['f'+i])||'-'}</td>`).join('')}<td>${r(c.rs[j].C,0)}</td><td>${esc(t.Y)||'-'}</td><td>${r(c.rs[j].loss,2)}</td><td>${c.rs[j].loss0!=null?c.rs[j].loss0:'-'}</td></tr>`).join('')}</tbody></table>
   <p><b>Loss by abrasion and impact: ${c.final!=null?c.final+' %':'-'} (mean ${r(c.mean,2)} %, reported to the nearest 1 %, 11.1.3)</b>${nz(S.limit)!=null&&c.pass!=null?` | User limit (max): ${esc(S.limit)} % - ${c.pass?'meets':'does not meet'}`:''}</p>${AGGQ.rpt(AGGQ.cmp(S,0,c.final,'max'))}${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), grading:'B', spheres:'11', charge:'4580', rev:'500', rpm:'31', oven:'110', washed:'yes',
  tests:[['T1','2500','2500','3860'],['T2','2500','2500','3880']].map(v=>({id:v[0],f2:v[1],f3:v[2],Y:v[3]})) });
regHook(NS, mod);
})();

/* ===== D4791-99: الحبيبات المفلطحة والمستطيلة ===== */
(function(){
const K = N.D4791, NS = 'D4791';
const row = () => ({ id:'', ret:'', n:'', fl:'', el:'', fe:'', mT:'', mFl:'', mEl:'', mFe:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', source:'', nms:'19', mode:'sep', basis:'count', rFl:'', rEl:'', rFe:'', sampleKg:'', oven:'', tests:null, rows:[row(),row()] });
const mod = { anchor:'d4791_res', blank, rowBlank:{ rows:row } }; mod.S = blank();
const pct = (a,b) => (a!=null && b>0) ? a/b*100 : null;
const rnd = v => v==null ? null : Math.round(v + 1e-9);
function calc(){
  const S = mod.S, o = { warn:[], info:[] }, byMass = S.basis==='mass';
  const tot = S.rows.reduce((a,x)=>a + (nz(x.ret)||0), 0);
  o.tot = tot;
  o.rs = S.rows.map((x,i) => { const q = {}, n = nz(x.n), mT = nz(x.mT), den = byMass ? mT : n;
    const g = k => byMass ? nz(x['m'+k]) : nz(x[k.toLowerCase()]);
    const fl = g('Fl'), el = g('El'), fe = g('Fe');
    q.w = nz(x.ret); if (q.w!=null && tot>0) q.share = q.w/tot*100;
    if (S.mode==='sep') { q.fl = pct(fl,den); q.el = pct(el,den); if (fl!=null && el!=null) q.tot = pct(fl+el,den); } else q.fe = pct(fe,den);
    [fl,el,fe].forEach(v => { if (v!=null && den!=null && v > den) o.warn.push(`الصف ${i+1}: عدد/كتلة مجموعة أكبر من إجمالي المختبر.`); });
    if (S.mode==='sep' && fl!=null && el!=null && den!=null && fl+el > den) o.warn.push(`الصف ${i+1}: مجموع المفلطحة والمستطيلة أكبر من إجمالي المختبر.`);
    if (q.share!=null && q.share < K.fracMinPct && den!=null) o.info.push(`الصف ${i+1}: الجزء يمثل ${q.share.toFixed(1)}% من العينة (أقل من ${K.fracMinPct}%)، والمواصفة تطلب تقليل الأجزاء ${K.fracMinPct}% فأكثر فقط (${K.srcFrac}).`);
    return q; });
  const wavg = k => { let sw = 0, sp = 0; o.rs.forEach(q => { if (q[k]!=null && q.w>0) { sw += q.w; sp += q.w*q[k]; } }); return sw>0 ? sp/sw : null; };
  o.wa = S.mode==='sep' ? { fl:wavg('fl'), el:wavg('el'), tot:wavg('tot') } : { fe:wavg('fe') };
  const mn = K.minMassKg[String(S.nms)], sk = nz(S.sampleKg);
  if (mn!=null && sk!=null && sk < mn) o.warn.push(`كتلة العينة ${sk} كجم أقل من الحد الأدنى ${mn} كجم للحجم الاسمي الأقصى ${S.nms} مم (${K.srcTable}).`);
  const ov = nz(S.oven); if (ov!=null && Math.abs(ov-K.ovenC) > K.ovenTol) o.warn.push(`حرارة الفرن ${ov}°م خارج ${K.ovenC}±${K.ovenTol}°م (${K.srcOven}).`);
  return o;
}
mod.done = () => { const c = calc(); return c.rs.some(q => q.fl!=null || q.el!=null || q.fe!=null); };
const f0 = v => v==null ? '-' : String(rnd(v));
function html(){
  const S = mod.S, sep = S.mode==='sep', byMass = S.basis==='mass';
  const cols = [['id','الجزء (المنخل المار / المحجوز عليه)','type="text"',150],['ret','كتلة الجزء المحجوز (جم)'],['n','عدد الحبيبات المختبرة']];
  if (sep) cols.push(['fl','مفلطحة (عدد)'],['el','مستطيلة (عدد)']); else cols.push(['fe','مفلطحة ومستطيلة (عدد)']);
  if (byMass) { cols.push(['mT','كتلة المختبر (جم)']); if (sep) cols.push(['mFl','كتلة المفلطحة (جم)'],['mEl','كتلة المستطيلة (جم)']); else cols.push(['mFe','كتلة المفلطحة والمستطيلة (جم)']); }
  return tabBar(NS,'مفلطحة ومستطيلة — D4791') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">الحبيبات المفلطحة والمستطيلة في الركام الخشن — Flat, Elongated, or Flat and Elongated Particles</h2>
   <p class="text-gray-600">${K.edition} (طبعة 1999) | النسبة المئوية لأقرب ${K.roundPct}% لكل مقاس (9.1)</p>
   <div class="a-note">هذا التبويب مبني على نص D4791-99 الذي أرسله المستخدم فقط. الطبعة الحالية المنشورة (D4791-19 معاد اعتمادها 2023) مختلفة وفيها طريقتان A وB، ولم تُطبَّق هنا.</div></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}${fld(NS,S,'source','المصدر والنوع')}${AGGQ.sel(NS,S)}
   ${self(NS,S,'nms','الحجم الاسمي الأقصى (مم)',Object.keys(K.minMassKg).map(k=>[k,k+' مم (حد أدنى '+K.minMassKg[k]+' كجم)']),K.srcTable,true)}
   ${nfld(NS,S,'sampleKg','كتلة عينة الاختبار (كجم)',K.srcTable)}${nfld(NS,S,'oven','حرارة الفرن (°م) عند التحديد بالكتلة',K.srcOven)}
   ${self(NS,S,'mode','نوع الاختبار',[['sep','مفلطحة ومستطيلة منفصلتان (8.3)'],['fe','مفلطحة ومستطيلة معًا (8.4)']],null,true)}
   ${self(NS,S,'basis','أساس الحساب',[['count','بالعدد'],['mass','بالكتلة (8.1)']],null,true)}
   ${S.mode==='sep' ? fld(NS,S,'rFl','نسبة اختبار التفلطح المستخدمة (مدخل)')+fld(NS,S,'rEl','نسبة اختبار الاستطالة المستخدمة (مدخل)') : fld(NS,S,'rFe','النسبة المستخدمة (مدخل)')}</div>
   <div class="a-note">النسب المستخدمة (10.1.3.3 و10.1.4.3) تُدخل كما تطلبها المواصفة المعمول بها في المشروع: لا قيمة افتراضية.</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">الأجزاء المنخلية</h3>${grid(NS,S,'rows',cols,'+ جزء')}</div>
  <div id="d4791_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="d4791_rpt"></div>`;
}
mod.mount = () => { g('sectionD4791').innerHTML = html(); mod.show(); };
mod.show = () => {
  const S = mod.S, c = calc(), sep = S.mode==='sep', byMass = S.basis==='mass';
  const infos = (c.info||[]).map(w=>`<div class="a-note">${w}</div>`).join('');
  const th = sep ? '<th>مفلطحة %</th><th>مستطيلة %</th><th>المجموع %</th>' : '<th>مفلطحة ومستطيلة %</th>';
  const tds = q => sep ? `<td class="calc">${f0(q.fl)}</td><td class="calc">${f0(q.el)}</td><td class="calc">${f0(q.tot)}</td>` : `<td class="calc">${f0(q.fe)}</td>`;
  g('d4791_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتائج (${byMass?'بالكتلة':'بالعدد'})</h3>${warns(c)}${infos}
   <div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th><th>% من العينة</th>${th}</tr></thead><tbody>${c.rs.map((q,i)=>`<tr><td>${i+1} ${esc(S.rows[i].id)}</td><td class="calc">${r(q.share,1)}</td>${tds(q)}</tr>`).join('')}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${sep ? cardBox('المتوسط الموزون: مفلطحة %',f0(c.wa.fl))+cardBox('المتوسط الموزون: مستطيلة %',f0(c.wa.el))+cardBox('المتوسط الموزون: المجموع %',f0(c.wa.tot)) : cardBox('المتوسط الموزون: مفلطحة ومستطيلة %',f0(c.wa.fe))}${(()=>{const k=AGGQ.cmp(S,3,(sep?c.wa.tot:c.wa.fe),'max');return k?cardBox('مقارنة بجدول 7-3-1 (نوع '+k.type+')',k.lim==null||typeof k.lim!=='number'?'لا حد مطبوع لهذا النوع':((k.pass==null?'':(k.pass?'مطابق ':'غير مطابق '))+'حد أقصى '+k.lim)):''})()}</div>
   <div class="a-note">المتوسط الموزون (10.1.5) بأوزان كتل الأجزاء المحجوزة المُدخلة (التدرج الفعلي).</div>`;
  const hd = sep ? '<th>Flat (n)</th><th>Elongated (n)</th><th>Flat %</th><th>Elongated %</th><th>Total %</th>' : '<th>Flat and elongated (n)</th><th>Flat and elongated %</th>';
  const cells = (x,q) => sep ? `<td>${esc(x.fl)||'-'}</td><td>${esc(x.el)||'-'}</td><td>${f0(q.fl)}</td><td>${f0(q.el)}</td><td>${f0(q.tot)}</td>` : `<td>${esc(x.fe)||'-'}</td><td>${f0(q.fe)}</td>`;
  g('d4791_rpt').innerHTML = `<h2>Flat and Elongated Particles Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Flat Particles, Elongated Particles, or Flat and Elongated Particles in Coarse Aggregate', 'D4791-99 7.2, 8.1-8.4, 9.1, 10.1')}${rptHdr(S)}
   <div class="rpt-trio"><div>Aggregate source / type: ${esc(S.source)||'-'}</div><div>Nominal maximum size: ${esc(S.nms)||'-'} mm</div><div>Sample mass: ${esc(S.sampleKg)||'-'} kg</div><div>Test: ${sep?'flat and elongated particles separately (8.3)':'flat and elongated particles (8.4)'}</div><div>Basis: ${byMass?'by mass':'by count'}</div><div>${sep?`Ratios used: flat ${esc(S.rFl)||'-'} | elongated ${esc(S.rEl)||'-'}`:`Ratio used: ${esc(S.rFe)||'-'}`}</div></div>
   <table class="a-tbl"><thead><tr><th>#</th><th>Sieve fraction</th><th>Retained (g)</th><th>Retained %</th><th>Particles tested (n)</th>${hd}</tr></thead><tbody>${S.rows.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.id)||'-'}</td><td>${esc(x.ret)||'-'}</td><td>${r(c.rs[i].share,1)}</td><td>${esc(x.n)||'-'}</td>${cells(x,c.rs[i])}</tr>`).join('')}</tbody></table>
   <p><b>Weighted average (10.1.5, by retained mass): ${sep?`flat ${f0(c.wa.fl)} % | elongated ${f0(c.wa.el)} % | total ${f0(c.wa.tot)} %`:`flat and elongated ${f0(c.wa.fe)} %`}</b></p>
   <p>Percentages calculated by ${byMass?'mass':'count'}, to the nearest 1 % for each sieve size (9.1).</p>${AGGQ.rpt(AGGQ.cmp(S,3,(sep?c.wa.tot:c.wa.fe),'max'))}${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), nms:'19', mode:'sep', basis:'count',
  rows:[['Example fraction 1','1500','100','8','12'],['Example fraction 2','1200','100','6','9']].map(v=>({id:v[0],ret:v[1],n:v[2],fl:v[3],el:v[4]})) });
regHook(NS, mod);
})();

/* ===== C88-13: الصلابة (Soundness) بكبريتات الصوديوم أو المغنسيوم ===== */
(function(){
const K = N.C88, NS = 'C88';
const row = () => ({ g:'', w:'', r:'' });
const prow = () => ({ n:'', dis:'', spl:'', cru:'', cra:'', fla:'' });
const blank = () => ({ project:'', sample:'', date:'', tester:'', source:'', agg:'coarse', salt:'sodium', fresh:'new', aggType:'', sg:'', hours:'', immT:'', ovenT:'', washT:'', cycles:'', second:'',
  cr:K.coarse.map(row), fr:K.fine.map(row), cLowG:'', fLowG:'', fHighG:'', pt:[0,1,2,3,4].map(prow) });
const mod = { anchor:'c88_res', blank, rowBlank:{} }; mod.S = blank();
const L = v => `<bdi dir="ltr">${v}</bdi>`;
const saltName = S => S.salt==='magnesium' ? 'Magnesium sulfate' : 'Sodium sulfate';
function calc(){
  const S = mod.S, o = { warn:[], info:[] }, fine = S.agg==='fine', list = fine ? K.fine : K.coarse, arr = fine ? S.fr : S.cr;
  o.rows = list.map((f,i) => { const x = arr[i], q = { g:nz(x.g), w:nz(x.w), r:nz(x.r) };
    if (q.w!=null && q.r!=null && q.w>0) { q.loss = (q.w - q.r)/q.w*100; if (q.r > q.w) o.warn.push(`الجزء ${i+1}: المحجوز بعد الاختبار أكبر من الكتلة قبل الاختبار.`); }
    if (q.w!=null) { if (fine) { if (Math.abs(q.w - K.fineG) > K.fineTol + 1e-9) o.warn.push(`الجزء ${i+1}: كتلة العينة ${q.w} جم خارج ${K.fineG}±${K.fineTol} جم (${K.srcFine}).`); }
      else if (Math.abs(q.w - f.m) > f.tol) o.warn.push(`الجزء ${i+1}: كتلة العينة ${q.w} جم خارج ${f.m}±${f.tol} جم (${K.srcCoarse}).`); }
    return q; });
  const n = o.rows.length;
  const meas = o.rows.map(q => (q.loss!=null && (q.g==null || q.g >= K.fracMinPct)) ? q.loss : null);
  const res = meas.slice();
  o.rows.forEach((q,i) => { if (q.g!=null && q.g < K.fracMinPct) {
    let lo = null, hi = null; for (let j=i-1; j>=0; j--) if (meas[j]!=null) { lo = meas[j]; break; } for (let j=i+1; j<n; j++) if (meas[j]!=null) { hi = meas[j]; break; }
    res[i] = (lo!=null && hi!=null) ? (lo+hi)/2 : (lo!=null ? lo : hi); q.assumed = true;
    o.info.push(`الجزء ${i+1}: يمثل ${q.g}% من العينة (أقل من ${K.fracMinPct}%) فيُعطى فقدًا مساويًا لمتوسط الجزء الأصغر والأكبر التاليين أو لأحدهما إن غاب الآخر (${K.srcFrac}).`); } });
  const items = o.rows.map((q,i) => ({ q, g:q.g, loss:res[i], label:null }));
  const firstMeas = () => { for (let j=0; j<n; j++) if (meas[j]!=null) return meas[j]; return null; };
  const lastMeas = () => { for (let j=n-1; j>=0; j--) if (meas[j]!=null) return meas[j]; return null; };
  o.extra = [];
  if (fine) { o.extra.push({ k:'fLowG', lbl:'Finer than 300 µm', g:nz(S.fLowG), loss:0, rule:'0 % loss (11.1.3.1)' }); o.extra.push({ k:'fHighG', lbl:'Coarser than 9.5 mm', g:nz(S.fHighG), loss:lastMeas(), rule:'same loss as next smaller size tested (11.1.3.1)' }); }
  else o.extra.push({ k:'cLowG', lbl:'Finer than 4.75 mm', g:nz(S.cLowG), loss:firstMeas(), rule:'same loss as next larger size tested (11.1.3.2)' });
  let sg = 0, sw = 0, miss = 0, anyG = false;
  items.forEach(it => { if (it.g!=null) { anyG = true; sg += it.g; if (it.loss==null) miss++; else sw += it.g*it.loss; it.contrib = it.loss!=null ? it.g*it.loss/100 : null; } });
  o.extra.forEach(e => { if (e.g!=null) { anyG = true; sg += e.g; if (e.loss==null) miss++; else sw += e.g*e.loss; e.contrib = e.loss!=null ? e.g*e.loss/100 : null; } });
  o.items = items; o.sg = sg; o.res = res;
  o.rows.forEach((q,i) => { if (q.g==null && q.w!=null) o.info.push(`الجزء ${i+1}: لم يُدخل تدرجه في العينة الأصلية، لن يدخل في المتوسط الموزون.`); });
  if (anyG && Math.abs(sg - 100) > 0.5) o.warn.push(`مجموع التدرج المدخل ${sg.toFixed(1)}% وليس 100%.`);
  if (anyG && miss === 0 && o.rows.some(q => q.loss!=null)) { o.mean = sw/sg; o.final = Math.round(o.mean + 1e-9); }
  else if (anyG && miss>0) o.info.push('بعض الأجزاء المدخل لها تدرج بلا بيانات فقد، فلا يُحسب المتوسط الموزون بعد.');
  if (!anyG && o.rows.some(q => q.loss!=null)) o.info.push('أدخل تدرج العينة الأصلية % لكل جزء لحساب المتوسط الموزون (11.1.3).');
  const sgv = nz(S.sg), rg = K.sg[S.salt]; if (sgv!=null && (sgv < rg[0] || sgv > rg[1])) o.warn.push(`الوزن النوعي للمحلول ${sgv} خارج ${rg[0]} إلى ${rg[1]} (${K.sg.src}).`);
  const hv = nz(S.hours); if (hv!=null && (hv < K.immersionH[0] || hv > K.immersionH[1])) o.warn.push(`مدة الغمر ${hv} س خارج ${K.immersionH[0]} إلى ${K.immersionH[1]} س (${K.srcImm}).`);
  const it_ = nz(S.immT); if (it_!=null && Math.abs(it_ - K.immersionC) > K.immersionTol) o.warn.push(`حرارة المحلول ${it_}°م خارج ${K.immersionC}±${K.immersionTol}°م (${K.srcImmT}).`);
  const ov = nz(S.ovenT); if (ov!=null && Math.abs(ov - K.ovenC) > K.ovenTol) o.warn.push(`حرارة الفرن ${ov}°م خارج ${K.ovenC}±${K.ovenTol}°م (${K.srcOven}).`);
  const wt = nz(S.washT); if (wt!=null && Math.abs(wt - K.washC) > K.washTol) o.warn.push(`حرارة ماء الغسيل ${wt}°م خارج ${K.washC}±${K.washTol}°م (${K.srcWash}).`);
  if (nz(S.cycles)==null) o.info.push('عدد الدورات يحدده المطلوب في مواصفة المشروع (8.3 تقول "حتى يتم العدد المطلوب") ولا قيمة له هنا.');
  const s2 = nz(S.second); if (o.final!=null && s2!=null) { const m = (o.final + s2)/2, d = Math.abs(o.final - s2), lim = K.d2sSingle[S.salt]/100*m; o.d = d; o.dlim = lim;
    if (d > lim) o.info.push(`الفرق بين النتيجتين ${d.toFixed(1)} يتجاوز ${K.d2sSingle[S.salt]}% من متوسطهما (${lim.toFixed(1)}) (${K.srcPrec}، مشغل واحد).`);
    const rr = K.rangeCoarse[S.salt]; if (fine || m < rr[0] || m > rr[1]) o.info.push(`الدقة المنشورة (12.1) للركام الخشن عند فقد ${rr[0]} إلى ${rr[1]}% لهذا الملح، والمتوسط الحالي خارجه أو الركام ناعم.`); }
  o.pt = [2,3,4,5,6].map((ci,j) => { const x = S.pt[j], t = nz(x.n), v = ['dis','spl','cru','cra','fla'].map(k=>nz(x[k])), sum = v.reduce((a,b)=>a+(b||0),0);
    if (t!=null && sum > t) o.warn.push(`الفرز النوعي للجزء ${K.coarse[ci].n}: مجموع الحبيبات المتأثرة أكبر من العدد قبل الاختبار.`);
    return { name:K.coarse[ci].n, t, v, sum, any:v.some(a=>a!=null) }; });
  if (fine) o.pt = [];
  o.cmp = AGGQ.cmp(S, S.salt==='magnesium' ? 6 : 5, o.final, 'max');
  return o;
}
mod.done = () => calc().final != null;
const inpc = (arr,i,k,v,w) => `<td><input type="number" step="any" style="min-width:${w||80}px" value="${esc(v)}" oninput="C88.cell('${arr}',${i},'${k}',this.value)"></td>`;
function html(){
  const S = mod.S, fine = S.agg==='fine', list = fine ? K.fine : K.coarse, arr = fine ? 'fr' : 'cr';
  const body = list.map((f,i) => { const x = S[arr][i];
    return `<tr><td>${L(esc(f.n))}</td><td>${L(fine ? esc(K.fineG)+' ± '+K.fineTol : esc(f.m)+' ± '+f.tol)}${f.sub?`<div class="a-note">${L(esc(f.sub))}</div>`:''}</td>${inpc(arr,i,'g',x.g)}${inpc(arr,i,'w',x.w)}<td>${L(esc(f.sieve))}</td>${inpc(arr,i,'r',x.r)}</tr>`; }).join('');
  const extra = fine ? `<tr><td>Finer than 300 µm</td><td>-</td><td><input type="number" step="any" style="min-width:80px" value="${esc(S.fLowG)}" oninput="C88.set('fLowG',this.value)"></td><td colspan="3" class="a-note">فقد 0% (11.1.3.1)</td></tr>
     <tr><td>Coarser than 9.5 mm</td><td>-</td><td><input type="number" step="any" style="min-width:80px" value="${esc(S.fHighG)}" oninput="C88.set('fHighG',this.value)"></td><td colspan="3" class="a-note">فقد مساوٍ لأقرب جزء أصغر مختبر (11.1.3.1)</td></tr>`
    : `<tr><td>Finer than 4.75 mm</td><td>-</td><td><input type="number" step="any" style="min-width:80px" value="${esc(S.cLowG)}" oninput="C88.set('cLowG',this.value)"></td><td colspan="3" class="a-note">فقد مساوٍ لأقرب جزء أكبر مختبر (11.1.3.2)</td></tr>`;
  const qual = fine ? '' : `<div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">الفحص النوعي للحبيبات الأكبر من 19.0 مم (10.1 و11.1.5)</h3><div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>الجزء</th><th>العدد قبل الاختبار</th><th>تفتت (Disintegrating)</th><th>انشطار (Splitting)</th><th>تفتت جزئي (Crumbling)</th><th>تشقق (Cracking)</th><th>تقشر (Flaking)</th></tr></thead><tbody>${[2,3,4,5,6].map((ci,j)=>`<tr><td>${L(esc(K.coarse[ci].n))}</td>${['n','dis','spl','cru','cra','fla'].map(k=>`<td><input type="number" step="any" style="min-width:70px" value="${esc(S.pt[j][k])}" oninput="C88.cell('pt',${j},'${k}',this.value)"></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  return tabBar(NS,'الصلابة بكبريتات — C88') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">صلابة الركام باستخدام كبريتات الصوديوم أو المغنسيوم — Soundness of Aggregates (C88)</h2>
   <p class="text-gray-600">${K.edition} | الفقد % = (الكتلة قبل − المحجوزة بعد) ÷ الكتلة قبل × 100 لكل جزء، ثم متوسط موزون بتدرج العينة الأصلية، ويُقرَّب لأقرب عدد صحيح (9.1.1 و11.1.3 و11.1.4)</p>
   <div class="a-warn">هذا التبويب مبني على نص C88-13 الذي أرسله المستخدم فقط. الإصدار الحالي المنشور قد يكون أحدث (C88/C88M-24)، ولم تُراجع الفروق ولم تُطبَّق هنا. تأكد من الإصدار المعمول به في مشروعك.</div></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">${hdr4(NS,S)}${fld(NS,S,'source','المصدر والنوع')}${AGGQ.sel(NS,S)}
   ${self(NS,S,'agg','نوع الركام المختبر',[['coarse','خشن (6.3)'],['fine','ناعم (6.2)']],null,true)}
   ${self(NS,S,'salt','نوع الملح',[['sodium','كبريتات الصوديوم'],['magnesium','كبريتات المغنسيوم']],null,true)}
   ${self(NS,S,'fresh','المحلول',[['new','محضّر حديثًا'],['used','مستخدم سابقًا']],'11.1.6')}
   ${nfld(NS,S,'sg','الوزن النوعي للمحلول قبل الاستخدام ('+K.sg[S.salt][0]+' إلى '+K.sg[S.salt][1]+')',K.sg.src)}
   ${nfld(NS,S,'hours','مدة الغمر (ساعة)',K.srcImm)}${nfld(NS,S,'immT','حرارة المحلول أثناء الغمر (°م)',K.srcImmT)}${nfld(NS,S,'ovenT','حرارة الفرن (°م)',K.srcOven)}${nfld(NS,S,'washT','حرارة ماء الغسيل (°م)',K.srcWash)}
   ${nfld(NS,S,'cycles','عدد الدورات المطلوب (مدخل من مواصفة المشروع)','8.3')}${nfld(NS,S,'second','نتيجة اختبار ثانٍ (الفقد %، اختياري لفحص الدقة)',K.srcPrec)}</div>
   <div class="a-note">سجّل حرارة المحلول مرة كل ${K.tempRecMin} دقيقة على الأقل بمسجل دقته 0.5°م طوال الاختبار (${K.srcRec}). التجفيف حتى ثبات الوزن: فقد أقل من 0.1% في 4 ساعات (8.2).</div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">الأجزاء</h3><div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>الجزء</th><th>الكتلة المطلوبة (جم)</th><th>تدرج العينة الأصلية %</th><th>الكتلة قبل الاختبار (جم)</th><th>منخل التحديد بعد الاختبار</th><th>المحجوز عليه بعد الاختبار (جم)</th></tr></thead><tbody>${body}${extra}</tbody></table></div></div>${qual}
  <div id="c88_res" class="section-card p-6 mb-6"></div><div class="report-sheet" id="c88_rpt"></div>`;
}
mod.mount = () => { g('sectionC88').innerHTML = html(); mod.show(); };
const f1 = v => v==null ? '-' : v.toFixed(1);
mod.show = () => {
  const S = mod.S, c = calc(), fine = S.agg==='fine', list = fine ? K.fine : K.coarse;
  const infos = (c.info||[]).map(w=>`<div class="a-note">${w}</div>`).join('');
  const tr = c.items.map((it,i) => `<tr><td>${L(esc(list[i].n))}</td><td>${f1(it.q.g)}</td><td>${f1(it.q.loss)}</td><td>${it.q.assumed?'<span>مفترض</span> ':''}${f1(it.loss)}</td><td>${it.contrib!=null?it.contrib.toFixed(2):'-'}</td></tr>`).join('')
    + c.extra.map(e => `<tr><td>${esc(e.lbl)}</td><td>${f1(e.g)}</td><td>-</td><td>${f1(e.loss)}</td><td>${e.contrib!=null?e.contrib.toFixed(2):'-'}</td></tr>`).join('');
  const k = c.cmp;
  g('c88_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتائج</h3>${warns(c)}${infos}
   <div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>الجزء</th><th>التدرج %</th><th>الفقد المقاس %</th><th>الفقد المعتمد في الحساب %</th><th>مساهمة في المتوسط</th></tr></thead><tbody>${tr}</tbody></table></div>
   <div class="a-grid" style="margin-top:8px">${cardBox('المتوسط الموزون للفقد %',c.mean!=null?c.mean.toFixed(2):'-')}${cardBox('الفقد المعتمد (لأقرب عدد صحيح)',c.final!=null?c.final+' %':'-')}${c.d!=null?cardBox('الفرق بين النتيجتين',c.d.toFixed(1)):''}${k?cardBox('مقارنة بجدول 7-3-1 (نوع '+k.type+')',k.lim==null||typeof k.lim!=='number'?'لا حد مطبوع لهذا النوع':((k.pass==null?'':(k.pass?'مطابق ':'غير مطابق '))+'حد أقصى '+k.lim)):''}</div>`;
  const ptRows = c.pt.map(p => `<tr><td>${esc(p.name)}</td><td>${esc(p.t==null?'-':p.t)}</td>${p.v.map(a=>`<td>${a==null?'-':a}${a!=null&&p.t>0?' ('+Math.round(a/p.t*100)+'%)':''}</td>`).join('')}</tr>`).join('');
  const rr = c.items.map((it,i) => `<tr><td>${esc(list[i].n)}</td><td>${f1(it.q.g)}</td><td>${it.q.w==null?'-':it.q.w}</td><td>${esc(list[i].sieve)}</td><td>${it.q.r==null?'-':it.q.r}</td><td>${f1(it.q.loss)}</td><td>${it.q.assumed?'* ':''}${f1(it.loss)}</td><td>${it.contrib!=null?it.contrib.toFixed(2):'-'}</td></tr>`).join('')
    + c.extra.map(e => `<tr><td>${esc(e.lbl)}</td><td>${f1(e.g)}</td><td>-</td><td>-</td><td>-</td><td>-</td><td>${f1(e.loss)}</td><td>${e.contrib!=null?e.contrib.toFixed(2):'-'}</td></tr>`).join('');
  g('c88_rpt').innerHTML = `<h2>Soundness of Aggregates Test Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Soundness of Aggregates by Use of Sodium Sulfate or Magnesium Sulfate', 'C88-13 8.1-8.4, 9.1, 11.1')}${rptHdr(S)}
   <div class="rpt-trio"><div>Aggregate source / type: ${esc(S.source)||'-'}</div><div>Aggregate tested: ${fine?'fine (6.2)':'coarse (6.3)'}</div><div>Solution: ${saltName(S)}, ${S.fresh==='used'?'previously used':'freshly prepared'} (11.1.6)</div><div>Solution specific gravity: ${esc(S.sg)||'-'}</div><div>Immersion: ${esc(S.hours)||'-'} h at ${esc(S.immT)||'-'} °C</div><div>Oven: ${esc(S.ovenT)||'-'} °C | Wash water: ${esc(S.washT)||'-'} °C</div><div>Cycles: ${esc(S.cycles)||'-'}</div></div>
   <table class="a-tbl"><thead><tr><th>Fraction</th><th>Grading of original sample (%)</th><th>Mass before test (g)</th><th>Sieve used after test</th><th>Retained after test (g)</th><th>Measured loss (%)</th><th>Loss used (%)</th><th>Weighted loss</th></tr></thead><tbody>${rr}</tbody></table>
   <p>* Fraction with less than ${K.fracMinPct} % of the sample: loss taken as the average of the next smaller and next larger size (11.1.3.4).</p>
   <p><b>Weighted average loss: ${c.mean!=null?c.mean.toFixed(2)+' %':'-'} | Reported (nearest whole number, 11.1.4): ${c.final!=null?c.final+' %':'-'}</b></p>${c.d!=null?`<p>Second test: ${esc(S.second)} %, difference ${c.d.toFixed(1)} (limit ${c.dlim.toFixed(1)}, ${K.d2sSingle[S.salt]} % of average, single operator, 12.1).</p>`:''}
   ${fine?'':`<table class="a-tbl"><thead><tr><th>Sieve size (particles coarser than 19.0 mm)</th><th>Total particles before test</th><th>Disintegrating</th><th>Splitting</th><th>Crumbling</th><th>Cracking</th><th>Flaking</th></tr></thead><tbody>${ptRows}</tbody></table>`}
   ${AGGQ.rpt(c.cmp)}${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:DEMO, sample:'Example', date:today(), agg:'coarse', salt:'sodium', fresh:'new', sg:'1.160', hours:'17', immT:'21', ovenT:'110', washT:'43', cycles:'',
  cr:[['20','300','280'],['45','1000','910'],['23','1500','1380'],['12','5000','4650'],['','',''],['','',''],['','','']].map(v=>({g:v[0],w:v[1],r:v[2]})), cLowG:'',
  fr:K.fine.map(()=>({g:'',w:'',r:''})) });
regHook(NS, mod);
})();
})();
