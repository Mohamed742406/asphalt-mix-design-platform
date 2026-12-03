/* تبويبات اختبارات البيتومين (المرحلة 2): D5 اختراق، D36 نقطة لين، D113 استطالة، D92 وميض، D70 وزن نوعي، D2170 لزوجة.
   كل رقم وحد من نص PDF الأصلي (رقم البند في assets/data/bitumen.js). لا حدود قبول: تبقى مدخلات مستخدم لحين وصول مواصفة المنتج. */
(function(){
const B = window.ASPH_BITUMEN;
const g = id => document.getElementById(id);
function fld(ns,S,k,l,t){ return `<div><label>${l}</label><input type="${t||'text'}" value="${esc(S[k])}" oninput="${ns}.set('${k}',this.value)"></div>`; }
function nfld(ns,S,k,l,src){ return `<div><label>${l}${src?` <span class="a-src">${src}</span>`:''}</label><input type="number" step="any" value="${esc(S[k])}" oninput="${ns}.set('${k}',this.value)"></div>`; }
function self(ns,S,k,l,opts,src,re){ return `<div><label>${l}${src?` <span class="a-src">${src}</span>`:''}</label><select onchange="${ns}.set('${k}',this.value${re?',true':''})">${opts.map(o=>`<option value="${o[0]}"${String(S[k])===String(o[0])?' selected':''}>${o[1]}</option>`).join('')}</select></div>`; }
function hdr4(ns,S){ return fld(ns,S,'project','المشروع')+fld(ns,S,'sample','رقم العينة')+fld(ns,S,'date','التاريخ','date')+fld(ns,S,'tester','فحص بواسطة'); }
function rptHdr(S){ return `<div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Sample: ${esc(S.sample)||'-'}</div><div>Date: ${esc(S.date)||'-'}</div><div>Tested by: ${esc(S.tester)||'-'}</div></div>`; }
function regHook(id, mod){
  window[id] = { set(k,v,re){ mod.S[k]=v; if(re) mod.mount(); else mod.show(); } };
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

/* ===== D5 الاختراق ===== */
(function(){
const K = B.D5, NS = 'D5';
const PRESETS = [['std','قياسي: 25°م / 100 جم / 5 ث'],['c0','0°م / 200 جم / 60 ث'],['c4','4°م / 200 جم / 60 ث'],['c45','45°م / 50 جم / 5 ث'],['c46','46.1°م / 50 جم / 5 ث'],['custom','ظروف أخرى (تُدخل يدويًا وتُذكر في التقرير)']];
const PV = { std:[25,100,5], c0:[0,200,60], c4:[4,200,60], c45:[45,50,5], c46:[46.1,50,5] };
const blank = () => ({ project:'', sample:'', date:'', tester:'', preset:'std', temp:'25', load:'100', time:'5', needle:'std', readings:['','',''] });
const mod = { anchor:'d5_res', blank };
mod.S = blank();
function calc(){
  const o = { warn:[] }, S = mod.S;
  const rs = S.readings.map(num).filter(x => x != null);
  if (!rs.length) { o.warn.push('أدخل قراءات الاختراق.'); return o; }
  if (rs.length < K.minReadings) o.warn.push(`المواصفة تتطلب ${K.minReadings} قياسات على الأقل على بُعد لا يقل عن ${K.distFromWallMm} مم من جدار الإناء (${K.src95}).`);
  const mean = rs.reduce((a,b)=>a+b,0)/rs.length;
  o.mean = mean; o.result = Math.round(mean); o.rs = rs;
  const range = Math.max(...rs) - Math.min(...rs); o.range = range;
  const row = K.maxDiff.rows.find(r => mean >= r[0] && mean <= r[1]);
  if (row) { o.maxAllowed = row[2]; if (range > row[2]) o.warn.push(`الفرق بين أعلى وأدنى قراءة (${range}) يتجاوز الحد المسموح ${row[2]} لمدى الاختراق ${row[0]}-${row[1]} (${K.maxDiff.src}): لا يُعتد بالمتوسط.`); }
  if (mean > K.longNeedleOver && S.needle !== 'long') o.warn.push(`الاختراق المتوقع فوق ${K.longNeedleOver}: تُستخدم الإبرة الطويلة (~60 مم) (${K.srcNeedle}).`);
  const t = num(S.temp);
  if (t === 25 || t === 4) { const so = t === 25 ? K.precision.so25(mean) : K.precision.so4(mean); o.precNote = `تقدير الدقة عند ${t}°م (${K.precision.src}): σ مشغل واحد = ${so.toFixed(2)}، المدى المقبول لنتيجتين = ${Math.round(so * K.precision.factor)} وحدة.`; }
  return o;
}
mod.done = () => calc().result != null;
function html(){
  const S = mod.S;
  return tabBar(NS,'اختراق البيتومين D5') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">الاختراق — Penetration of Bituminous Materials</h2>
   <p class="text-gray-600">${K.edition} | الظروف القياسية 25°م، 100 جم، 5 ث (${K.stdCond.src})؛ المتوسط لأقرب وحدة صحيحة (${K.maxDiff.src})</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">
   ${hdr4(NS,S)}
   ${self(NS,S,'preset','ظروف الاختبار',PRESETS,K.stdCond.src,true)}
   ${S.preset==='custom' ? nfld(NS,S,'temp','الحرارة °م') + nfld(NS,S,'load','الحمل جم') + nfld(NS,S,'time','الزمن ث') : ''}
   ${self(NS,S,'needle','الإبرة',[['std','قياسية (~50 مم)'],['long','طويلة (~60 مم، للتوقع > 350)']],K.srcNeedle)}
  </div>
  <h3 class="text-lg font-bold mb-2 mt-4">القراءات (0.1 مم)</h3>
  <div class="no-print flex gap-2 my-2"><button class="tb-btn" onclick="D5.addR()">+ قراءة</button></div>
  <div id="d5_rows" class="a-grid"></div></div>
  <div id="d5_res" class="section-card p-6 mb-6"></div>
  <div class="report-sheet" id="d5_rpt"></div>`;
}
function rows(){
  g('d5_rows').innerHTML = mod.S.readings.map((r,i)=>`<div><label>قراءة ${i+1}${mod.S.readings.length>3?` <button class="tb-btn warn no-print" style="padding:0 6px" onclick="D5.delR(${i})">×</button>`:''}</label><input type="number" step="any" value="${esc(r)}" oninput="D5.rd(${i},this.value)"></div>`).join('');
}
mod.mount = () => { g('sectionD5').innerHTML = html(); rows(); mod.show(); };
mod.show = () => {
  const c = calc(), S = mod.S;
  g('d5_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>` + c.warn.map(w=>`<div class="a-warn">${w}</div>`).join('') +
    (c.precNote?`<div class="a-note">${c.precNote}</div>`:'') +
    (c.result!=null ? `<div class="a-grid"><div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">الاختراق (0.1 مم) لأقرب وحدة صحيحة (${K.maxDiff.src})</div><div style="font-weight:800;font-size:1.3rem">${c.result}</div></div>
    <div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">المدى (أعلى − أدنى) / المسموح</div><div style="font-weight:800;font-size:1.3rem">${c.range}${c.maxAllowed!=null?' / '+c.maxAllowed:''}</div></div></div>`:'');
  const cond = `${esc(S.temp)||'-'}°C, ${esc(S.load)||'-'} g, ${esc(S.time)||'-'} s`;
  g('d5_rpt').innerHTML = `<h2>Penetration Test Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Penetration of Bituminous Materials', 'D5 8.1, 9.1, 10.1')}
   ${rptHdr(S)}
   <div class="rpt-trio"><div>Test conditions: ${cond}${S.preset!=='std'?' (non-standard, reported per 8.1)':''}</div><div>Needle: ${S.needle==='long'?'long (~60 mm)':'standard (~50 mm)'}</div></div>
   ${c.rs&&c.rs.length?`<table class="a-tbl"><thead><tr><th>#</th><th>Penetration (0.1 mm)</th></tr></thead><tbody>${c.rs.map((r,i)=>`<tr><td>${i+1}</td><td>${r}</td></tr>`).join('')}</tbody></table>`:''}
   <p><b>Penetration (${cond}) = ${c.result!=null?c.result:'-'} (0.1 mm), nearest whole unit (10.1)</b>${c.range!=null?` &nbsp; Range: ${c.range}${c.maxAllowed!=null?' (max allowed '+c.maxAllowed+')':''}`:''}</p>
   ${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:'Demo example (not an actual result)', sample:'Example', date:new Date().toISOString().slice(0,10), preset:'std', temp:'25', load:'100', time:'5', readings:['85','87','86'] });
regHook(NS, mod);
window.D5.addR = () => { mod.S.readings.push(''); rows(); mod.show(); };
window.D5.delR = i => { mod.S.readings.splice(i,1); rows(); mod.show(); };
window.D5.rd = (i,v) => { mod.S.readings[i]=v; mod.show(); };
const _set = window.D5.set;
window.D5.set = (k,v,re) => { if(k==='preset' && PV[v]){ mod.S.temp=String(PV[v][0]); mod.S.load=String(PV[v][1]); mod.S.time=String(PV[v][2]); } _set(k,v,re); };
})();

/* ===== D36 نقطة اللين ===== */
(function(){
const K = B.D36, NS = 'D36';
const blank = () => ({ project:'', sample:'', date:'', tester:'', liquid:'water', thermo:'15C', material:'asphalt', t1:'', t2:'', conv:'none' });
const mod = { anchor:'d36_res', blank };
mod.S = blank();
function calc(){
  const o = { warn:[] }, S = mod.S;
  const t1 = num(S.t1), t2 = num(S.t2);
  if (t1==null || t2==null) { o.warn.push('أدخل درجتي الكرتين.'); return o; }
  if (Math.abs(t1-t2) > K.repeatIfDiffOverC) o.warn.push(`الفرق بين القراءتين ${Math.abs(t1-t2).toFixed(1)}°م يتجاوز ${K.repeatIfDiffOverC}°م: يُعاد الاختبار (${K.srcDiff}).`);
  const mean = (t1+t2)/2; o.mean = mean;
  const step = K.round[S.thermo] || 0.2; o.step = step;
  o.rounded = Math.round(mean/step)*step;
  if (mean < K.rangeC[0] || mean > K.rangeC[1]) o.warn.push(`المتوسط خارج مدى الطريقة ${K.rangeC[0]}-${K.rangeC[1]}°م (${K.srcRange}).`);
  const rw = K.repeatInWaterIfGlyLeC[S.material];
  if (S.liquid==='glycerin' && mean <= rw) o.warn.push(`متوسط الجلسرين ≤ ${rw}°م (${S.material==='asphalt'?'أسفلت':'قطران فحم'}): يُعاد الاختبار في حمام ماء (${K.repeatInWaterIfGlyLeC.src}).`);
  if (S.liquid==='water' && S.material==='asphalt' && mean >= K.repeatInGlyIfWaterGeC.asphalt) o.warn.push(`متوسط الماء ≥ ${K.repeatInGlyIfWaterGeC.asphalt}°م: يُعاد الاختبار في حمام جلسرين (${K.repeatInGlyIfWaterGeC.src}).`);
  if (S.conv !== 'none') {
    const corr = K.corr[S.material];
    const cm = S.conv==='toWater' ? mean - corr : mean + corr;
    o.convMean = cm; o.convRounded = Math.round(cm/step)*step; o.corr = corr;
    if (S.conv==='toWater' && S.liquid!=='glycerin') o.warn.push('التحويل إلى الماء يكون من نتيجة جلسرين.');
    if (S.conv==='toGly' && S.liquid!=='water') o.warn.push('التحويل إلى الجلسرين يكون من نتيجة ماء.');
  }
  return o;
}
mod.done = () => calc().rounded != null;
function html(){
  const S = mod.S;
  return tabBar(NS,'نقطة اللين D36 — الحلقة والكرة') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">نقطة اللين — Softening Point (Ring-and-Ball)</h2>
   <p class="text-gray-600">${K.edition} | معدل التسخين ${K.rateCpm}°م/د (انحراف ±${K.rateTolAfter3min} بعد أول 3 د، ${K.srcRate}) | التقرير لأقرب 0.2°م (ثرمومتر 15C) أو 0.5°م (16C) (${K.srcRound})</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">
   ${hdr4(NS,S)}
   ${self(NS,S,'liquid','سائل الحمام',[['water','ماء مقطر مغلي (30-80°م، بدء 5±1°م)'],['glycerin','جلسرين USP (فوق 80 حتى 157°م، بدء ≤30±1°م)']],K.srcBath)}
   ${self(NS,S,'thermo','الثرمومتر',[['15C','ASTM 15C (تقرير لأقرب 0.2°م)'],['16C','ASTM 16C (تقرير لأقرب 0.5°م)']],K.srcRound)}
   ${self(NS,S,'material','المادة',[['asphalt','أسفلت (تصحيح ±4.2°م)'],['coaltar','قطران فحم (تصحيح ±1.7°م)']],K.corr.src)}
   ${nfld(NS,S,'t1','درجة سقوط الكرة 1 (°م)',K.srcDiff)}${nfld(NS,S,'t2','درجة سقوط الكرة 2 (°م)',K.srcDiff)}
   ${self(NS,S,'conv','تحويل بين الحمامين',[['none','بدون تحويل'],['toWater','جلسرين → ماء (−التصحيح)'],['toGly','ماء → جلسرين (+التصحيح)']],K.corr.src)}
  </div></div>
  <div id="d36_res" class="section-card p-6 mb-6"></div>
  <div class="report-sheet" id="d36_rpt"></div>`;
}
mod.mount = () => { g('sectionD36').innerHTML = html(); mod.show(); };
mod.show = () => {
  const c = calc(), S = mod.S;
  const liqAr = S.liquid==='water'?'ماء':'جلسرين';
  g('d36_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>` + c.warn.map(w=>`<div class="a-warn">${w}</div>`).join('') +
    (c.rounded!=null ? `<div class="a-grid"><div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">نقطة اللين (${liqAr}) لأقرب ${c.step}°م (${K.srcRound})</div><div style="font-weight:800;font-size:1.3rem">${c.rounded.toFixed(1)} °م</div></div>
    ${c.convRounded!=null?`<div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">المتوسط المصحح (${S.conv==='toWater'?'ماء':'جلسرين'}) بتصحيح ${S.conv==='toWater'?'−':'+'}${c.corr}°م (${K.corr.src})</div><div style="font-weight:800;font-size:1.3rem">${c.convRounded.toFixed(1)} °م</div></div>`:''}</div>`:'');
  const liqEn = S.liquid==='water'?'water':'glycerin USP';
  g('d36_rpt').innerHTML = `<h2>Softening Point Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Softening Point (Ring-and-Ball)', 'D36 10.5, 10.6, 11, 12')}
   ${rptHdr(S)}
   <div class="rpt-trio"><div>Bath liquid: ${liqEn} (12.3)</div><div>Thermometer: ASTM ${esc(S.thermo)} (nearest ${c.step||0.2}°C)</div><div>Material: ${S.material==='asphalt'?'asphalt':'coal-tar pitch'}</div></div>
   <table class="a-tbl"><thead><tr><th>Ball 1 (°C)</th><th>Ball 2 (°C)</th><th>Mean (°C)</th></tr></thead><tbody><tr><td>${esc(S.t1)||'-'}</td><td>${esc(S.t2)||'-'}</td><td>${c.mean!=null?c.mean.toFixed(2):'-'}</td></tr></tbody></table>
   <p><b>Softening point = ${c.rounded!=null?c.rounded.toFixed(1)+' °C':'-'} (${liqEn} bath, nearest ${c.step||0.2}°C)</b></p>
   ${c.convRounded!=null?`<p>Corrected mean (${S.conv==='toWater'?'water':'glycerin'} equivalent, ${S.conv==='toWater'?'-':'+'}${c.corr}°C per 11.2.1/11.3): <b>${c.convRounded.toFixed(1)} °C</b></p>`:''}
   ${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:'Demo example (not an actual result)', sample:'Example', date:new Date().toISOString().slice(0,10), liquid:'water', thermo:'15C', material:'asphalt', t1:'49.5', t2:'50.1' });
regHook(NS, mod);
})();

/* ===== D113 الاستطالة ===== */
(function(){
const K = B.D113, NS = 'D113';
const blank = () => ({ project:'', sample:'', date:'', tester:'', temp:'25', speed:'5', r:[{v:'',ok:true},{v:'',ok:true},{v:'',ok:true}], limit:'', dp:'0' });
const mod = { anchor:'d113_res', blank };
mod.S = blank();
function calc(){
  const o = { warn:[] }, S = mod.S;
  const t = num(S.temp), sp = num(S.speed);
  if (t != null && Math.abs(t - K.tempC) > K.tempTolC) o.warn.push(`حرارة الحمام ${t}°م خارج ${K.tempC}±${K.tempTolC}°م (${K.srcCond}).`);
  if (sp != null && Math.abs(sp - K.speedCmMin) > K.speedCmMin*K.speedTolPct/100) o.warn.push(`السرعة ${sp} سم/د خارج ${K.speedCmMin} سم/د ±${K.speedTolPct}% (${K.srcCond}).`);
  const normals = S.r.filter(x => x.ok && num(x.v) != null).map(x => num(x.v));
  o.normals = normals;
  if (!normals.length) {
    const lim = num(S.limit);
    if (lim != null) { o.limitResult = lim; }
    else o.warn.push('لا توجد قراءة عادية. إن تعذر الحصول على اختبار عادي تُطبع النتيجة «الحد+» مثل 150 cm+ : أدخل حد طول الجهاز (6.3).');
    return o;
  }
  const mean = normals.reduce((a,b)=>a+b,0)/normals.length; o.mean = mean;
  if (normals.length < 3) o.warn.push(`أُدخلت ${normals.length} قراءات عادية من 3: يُذكر عدد القراءات في التقرير (6.3)، وطريقة التحكيم تتطلب 3 قوالب (6.4).`);
  return o;
}
mod.done = () => { const c = calc(); return c.mean != null || c.limitResult != null; };
function html(){
  const S = mod.S;
  return tabBar(NS,'الاستطالة D113') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">الاستطالة — Ductility of Bituminous Materials</h2>
   <p class="text-gray-600">${K.edition} | ${K.tempC}±${K.tempTolC}°م، سرعة ${K.speedCmMin} سم/د ±${K.speedTolPct}% (${K.srcCond}) | التقرير: متوسط 3 اختبارات عادية (${K.report})</p>
   <p class="a-note">الاختبار غير عادي إذا حدث الانقطاع عند المشبك أو لامست المادة سطح الماء أو قاع الحمام (6.1 و6.2).</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">
   ${hdr4(NS,S)}
   ${nfld(NS,S,'temp','حرارة الحمام (°م)',K.srcCond)}${nfld(NS,S,'speed','السرعة (سم/د)',K.srcCond)}
   ${nfld(NS,S,'limit','حد طول الجهاز (سم) — يُستخدم فقط إن تعذرت كل القراءات العادية','6.3')}
   ${self(NS,S,'dp','التقريب (منازل عشرية)',[['0','0'],['1','1']],null)}
  </div>
  <h3 class="text-lg font-bold mb-2 mt-4">القراءات (سم)</h3><div id="d113_rows" class="a-grid"></div></div>
  <div id="d113_res" class="section-card p-6 mb-6"></div>
  <div class="report-sheet" id="d113_rpt"></div>`;
}
function rows(){
  g('d113_rows').innerHTML = mod.S.r.map((x,i)=>`<div><label>قالب ${i+1} (سم)</label><input type="number" step="any" value="${esc(x.v)}" oninput="D113.rd(${i},this.value)">
   <label style="margin-top:4px"><input type="checkbox"${x.ok?' checked':''} onchange="D113.ok(${i},this.checked)"> اختبار عادي (6.1/6.2)</label></div>`).join('');
}
mod.mount = () => { g('sectionD113').innerHTML = html(); rows(); mod.show(); };
mod.show = () => {
  const c = calc(), S = mod.S, d = parseInt(S.dp,10);
  let resHtml = '';
  if (c.mean != null) resHtml = `<div class="a-grid"><div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">الاستطالة = متوسط ${c.normals.length} قراءات عادية (6.3)</div><div style="font-weight:800;font-size:1.3rem">${c.mean.toFixed(d)} سم</div></div></div>`;
  else if (c.limitResult != null) resHtml = `<div class="a-grid"><div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">تعذر اختبار عادي — النتيجة بحد الجهاز (6.3)</div><div style="font-weight:800;font-size:1.3rem">${c.limitResult} سم+</div></div></div>`;
  g('d113_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>` + c.warn.map(w=>`<div class="a-warn">${w}</div>`).join('') + resHtml;
  g('d113_rpt').innerHTML = `<h2>Ductility Test Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Ductility of Bituminous Materials', 'D113 1.1, 4.3, 5, 6.1-6.4')}
   ${rptHdr(S)}
   <div class="rpt-trio"><div>Bath temperature: ${esc(S.temp)||'-'} °C</div><div>Speed: ${esc(S.speed)||'-'} cm/min</div></div>
   <table class="a-tbl"><thead><tr><th>Mold</th><th>Ductility (cm)</th><th>Normal test (6.1/6.2)</th></tr></thead><tbody>${S.r.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.v)||'-'}</td><td>${x.ok?'yes':'no'}</td></tr>`).join('')}</tbody></table>
   ${c.mean!=null?`<p><b>Ductility = ${c.mean.toFixed(d)} cm</b> (average of ${c.normals.length} normal test${c.normals.length>1?'s':''}, 6.3)</p>`:''}
   ${c.limitResult!=null?`<p><b>Ductility = ${c.limitResult} cm+</b> (normal test not obtainable; machine length limitation, 6.3)</p>`:''}
   ${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:'Demo example (not an actual result)', sample:'Example', date:new Date().toISOString().slice(0,10), temp:'25', speed:'5', r:[{v:'102',ok:true},{v:'105',ok:true},{v:'99',ok:true}] });
regHook(NS, mod);
window.D113.rd = (i,v) => { mod.S.r[i].v = v; mod.show(); };
window.D113.ok = (i,b) => { mod.S.r[i].ok = b; mod.show(); };
})();

/* ===== D92 الوميض ===== */
(function(){
const K = B.D92, NS = 'D92';
const blank = () => ({ project:'', sample:'', date:'', tester:'', expected:'', flash:'', fire:'', press:'101.3', punit:'kPa' });
const mod = { anchor:'d92_res', blank };
mod.S = blank();
function corrOne(c){
  const S = mod.S;
  if (c == null) return null;
  const p = num(S.press);
  if (p == null) return { err: true };
  const d = S.punit === 'kPa' ? K.corrKpa*(101.3 - p) : K.corrMmhg*(760 - p);
  return { raw: c + d, delta: d };
}
function calc(){
  const o = { warn:[] }, S = mod.S;
  const f = num(S.flash), fi = num(S.fire);
  if (f == null && fi == null) { o.warn.push('أدخل نقطة الوميض المرصودة (ونقطة الاشتعال إن قيست).'); return o; }
  if (num(S.press) == null) o.warn.push(`أدخل ضغط الجو المحيط لتصحيح الضغط البارومتري (${K.srcCorr}).`);
  if (f != null) { o.flash = corrOne(f); if (f < K.scopeC[0] || f > K.scopeC[1]) o.warn.push(`نقطة الوميض خارج مدى الطريقة (فوق ${K.scopeC[0]}°م وتحت ${K.scopeC[1]}°م، ${K.srcScope}).`); }
  if (fi != null) o.fire = corrOne(fi);
  return o;
}
mod.done = () => { const c = calc(); return (c.flash && !c.flash.err) || (c.fire && !c.fire.err); };
function html(){
  const S = mod.S;
  return tabBar(NS,'نقطة الوميض D92 — كليفلاند المفتوح') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">نقطة الوميض والاشتعال — Cleveland Open Cup</h2>
   <p class="text-gray-600">${K.edition} | التصحيح للضغط البارومتري (${K.srcCorr}): مصحح = C + ${K.corrKpa}(101.3 − K كيلوباسكال) أو C + ${K.corrMmhg}(760 − P مم زئبق) | التقريب لأقرب ${K.roundC}°م (${K.srcRound})</p>
   <p class="a-note">إرشاد التسخين (${K.srcHeat}): ${K.heatInitCpm}°م/د في البداية، وآخر ${K.finalWindowC}°م قبل الوميض المتوقع ${K.heatFinalCpm}°م/د؛ لا تُسخن العينة فوق ${K.slowBelowExpectedC}°م تحت الوميض المتوقع.</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">
   ${hdr4(NS,S)}
   ${nfld(NS,S,'expected','نقطة الوميض المتوقعة (°م) — إرشادية')}${nfld(NS,S,'flash','نقطة الوميض المرصودة (°م)')}${nfld(NS,S,'fire','نقطة الاشتعال المرصودة (°م) — اختياري')}
   ${nfld(NS,S,'press','ضغط الجو المحيط',K.srcCorr)}
   ${self(NS,S,'punit','وحدة الضغط',[['kPa','كيلوباسكال (kPa)'],['mmHg','مم زئبق (mmHg)']],K.srcCorr)}
  </div></div>
  <div id="d92_res" class="section-card p-6 mb-6"></div>
  <div class="report-sheet" id="d92_rpt"></div>`;
}
mod.mount = () => { g('sectionD92').innerHTML = html(); mod.show(); };
function cell(x){ return x && !x.err ? Math.round(x.raw) + ' °م' : '-'; }
mod.show = () => {
  const c = calc(), S = mod.S;
  const box = (l,x,cl) => x && !x.err ? `<div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">${l}</div><div style="font-weight:800;font-size:1.3rem">${Math.round(x.raw)} °م</div><div class="a-note">تصحيح ${x.delta>=0?'+':''}${x.delta.toFixed(2)}°م (${cl})</div></div>` : '';
  g('d92_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>` + c.warn.map(w=>`<div class="a-warn">${w}</div>`).join('') +
    `<div class="a-grid">${box('نقطة الوميض المصححة لأقرب 1°م (12.1/12.2)',c.flash,'12.1')}${box('نقطة الاشتعال المصححة لأقرب 1°م (12.1/12.2)',c.fire,'12.1')}</div>`;
  const pEn = S.punit==='kPa' ? (esc(S.press)||'-')+' kPa' : (esc(S.press)||'-')+' mmHg';
  g('d92_rpt').innerHTML = `<h2>Flash and Fire Point Report (Cleveland Open Cup) — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Flash and Fire Points by Cleveland Open Cup', 'D92 11.1.4, 12.1, 12.2, 13.1')}
   ${rptHdr(S)}
   <div class="rpt-trio"><div>Ambient barometric pressure: ${pEn}</div><div>Correction (12.1): ${S.punit==='kPa'?'C + 0.25(101.3 - K)':'C + 0.033(760 - P)'}</div></div>
   <table class="a-tbl"><thead><tr><th></th><th>Observed (°C)</th><th>Corrected, nearest 1°C (12.2)</th></tr></thead><tbody>
   <tr><td>Flash point</td><td>${esc(S.flash)||'-'}</td><td><b>${c.flash&&!c.flash.err?Math.round(c.flash.raw):'-'}</b></td></tr>
   <tr><td>Fire point</td><td>${esc(S.fire)||'-'}</td><td><b>${c.fire&&!c.fire.err?Math.round(c.fire.raw):'-'}</b></td></tr></tbody></table>
   ${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:'Demo example (not an actual result)', sample:'Example', date:new Date().toISOString().slice(0,10), flash:'285', fire:'312', press:'100.5', punit:'kPa' });
regHook(NS, mod);
})();

/* ===== D70 الوزن النوعي والكثافة بالبكنومتر ===== */
(function(){
const K = B.D70, NS = 'D70';
const blank = () => ({ project:'', sample:'', date:'', tester:'', temp:'25.0', wt:'', A:'', B:'', C:'', D:'' });
const mod = { anchor:'d70_res', blank };
mod.S = blank();
function calc(){
  const o = { warn:[] }, S = mod.S;
  const A = num(S.A), Bm = num(S.B), C = num(S.C), D = num(S.D);
  if ([A,Bm,C,D].some(x => x == null)) { o.warn.push('أكمل الكتل الأربع: A (فارغ)، B (ماء)، C (عينة)، D (عينة + ماء) بالجرام.'); return o; }
  const den = (Bm - A) - (D - C);
  if (!(den > 0)) { o.warn.push('المقام [(B−A) − (D−C)] يجب أن يكون أكبر من صفر: راجع الكتل.'); return o; }
  const sg = (C - A) / den;
  if (!(sg > 0)) o.warn.push('الكثافة النسبية غير موجبة: راجع الكتل.');
  o.sg = sg;
  let wt = K.waterDensity[S.temp];
  if (wt == null) { wt = num(S.wt); if (wt == null) { o.warn.push('أدخل كثافة الماء عند حرارة الاختبار (كجم/م3) — قيمة مدخل مستخدم.'); return o; } o.wtUser = true; }
  o.wt = wt; o.density = sg * wt;
  return o;
}
mod.done = () => calc().density != null;
function html(){
  const S = mod.S;
  return tabBar(NS,'كثافة البيتومين D70 — البكنومتر') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">الكثافة والوزن النوعي — Density of Semi-Solid Bituminous Materials (Pycnometer)</h2>
   <p class="text-gray-600">${K.edition} | ${K.eq1.text} (${K.eq1.src}) | ${K.eq2.text} (${K.eq2.src}) | التقرير لأقرب ${K.reportToKgm3} كجم/م3 مع حرارة الاختبار (${K.reportSrc})</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">
   ${hdr4(NS,S)}
   ${self(NS,S,'temp','حرارة الاختبار (°م)',[['15.6','15.6 (كثافة الماء 999.0 كجم/م3، Note 6)'],['25.0','25.0 (كثافة الماء 997.0 كجم/م3، Note 6)'],['other','أخرى (تُدخل كثافة الماء)']],K.waterDensity.src,true)}
   ${S.temp==='other' ? nfld(NS,S,'wt','كثافة الماء عند حرارة الاختبار (كجم/م3)') : ''}
   ${nfld(NS,S,'A','A: كتلة البكنومتر فارغًا (جم)')}${nfld(NS,S,'B','B: ممتلئًا ماء (جم)')}
   ${nfld(NS,S,'C','C: به عينة (~3/4) (جم)')}${nfld(NS,S,'D','D: عينة + ماء (جم)')}
  </div></div>
  <div id="d70_res" class="section-card p-6 mb-6"></div>
  <div class="report-sheet" id="d70_rpt"></div>`;
}
mod.mount = () => { g('sectionD70').innerHTML = html(); mod.show(); };
mod.show = () => {
  const c = calc(), S = mod.S;
  g('d70_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>` + c.warn.map(w=>`<div class="a-warn">${w}</div>`).join('') +
    (c.density!=null ? `<div class="a-grid"><div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">الكثافة النسبية لأقرب 0.001 (${K.eq1.src})</div><div style="font-weight:800;font-size:1.3rem">${c.sg.toFixed(3)}</div></div>
    <div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">الكثافة لأقرب 1 كجم/م3 (${K.reportSrc}) — ماء ${c.wt.toFixed(1)} كجم/م3${c.wtUser?' (مدخل مستخدم)':' (Note 6)'}</div><div style="font-weight:800;font-size:1.3rem">${Math.round(c.density)} كجم/م3</div></div></div>`:'');
  g('d70_rpt').innerHTML = `<h2>Density Test Report (Pycnometer) — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Density of Semi-Solid Bituminous Materials (Pycnometer Method)', 'D70 13.1 Eq. 1, 13.2 Eq. 2, Note 6, 14.1')}
   ${rptHdr(S)}
   <table class="a-tbl"><thead><tr><th>A: pycnometer (g)</th><th>B: + water (g)</th><th>C: + sample (g)</th><th>D: + sample + water (g)</th></tr></thead>
   <tbody><tr><td>${esc(S.A)||'-'}</td><td>${esc(S.B)||'-'}</td><td>${esc(S.C)||'-'}</td><td>${esc(S.D)||'-'}</td></tr></tbody></table>
   <p>Relative density = (C−A) / [(B−A) − (D−C)] = <b>${c.sg!=null?c.sg.toFixed(3):'-'}</b> (13.1, nearest 0.001)</p>
   <p>Density = relative density × ${c.wt!=null?c.wt.toFixed(1):'-'} kg/m³ (water at test temperature${c.wtUser?', user-entered':' (Note 6)'}) = <b>${c.density!=null?Math.round(c.density)+' kg/m³':'-'}</b> at ${S.temp==='other'?esc(S.temp):esc(S.temp)}°C test temperature (14.1)</p>
   ${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:'Demo example (not an actual result)', sample:'Example', date:new Date().toISOString().slice(0,10), temp:'25.0', A:'28.500', B:'53.200', C:'38.100', D:'53.650' });
regHook(NS, mod);
})();

/* ===== D2170 اللزوجة الحركية ===== */
(function(){
const K = B.D2170, NS = 'D2170';
const blank = () => ({ project:'', sample:'', date:'', tester:'', temp:'60', tempOther:'', visc:'', C:'', t:'', dyn:'none', rho:'', sg:'' });
const mod = { anchor:'d2170_res', blank };
mod.S = blank();
const sig3 = x => Number(x.toPrecision(3));
function testTemp(){ const S = mod.S; return S.temp === 'other' ? (num(S.tempOther) != null ? String(num(S.tempOther)) : '') : S.temp; }
function calc(){
  const o = { warn:[] }, S = mod.S;
  const C = num(S.C), t = num(S.t);
  if (C == null || t == null) { o.warn.push('أدخل ثابت معايرة المقياس C (من شهادة المقياس) وزمن الانسياب t.'); return o; }
  if (t < K.minEffluxS) o.warn.push(`زمن الانسياب أقل من ${K.minEffluxS} ث: يُستبدل بمقياس أصغر قطرًا (${K.srcEfflux}).`);
  o.nu = C * t; o.nu3 = sig3(o.nu);
  const T = testTemp();
  if (S.dyn !== 'none') {
    let rho = null, rhoNote = '';
    if (S.dyn === 'density') { rho = num(S.rho); if (rho == null) o.warn.push('أدخل كثافة السائل عند حرارة الاختبار (جم/سم3) — مدخل مستخدم.'); else rhoNote = 'user-entered density at test temperature'; }
    else if (S.dyn === 'assumed') { rho = K.dyn.assumed135; rhoNote = `assumed density ${K.dyn.assumed135} g/cm³ at 135°C (A1.3, error within ±${K.dyn.assumedErrPct}%)`; if (T !== '135') o.warn.push('الكثافة المفترضة 0.948 جم/سم3 خاصة بـ 135°م (A1.3).'); }
    else { const sg = num(S.sg); if (sg == null) o.warn.push('أدخل الوزن النوعي لتحويله إلى كثافة عند 135°م (A1.2).');
      else { const f = S.dyn === 'sg2525' ? K.dyn.from2525 : K.dyn.from155; rho = sg * f; rhoNote = `density at 135°C = specific gravity ${S.dyn==='sg2525'?'25/25°C':'15.5/15.5°C'} × ${f} g/cm³ (A1.2)`; } }
    if (rho != null) { o.rho = rho; o.rhoNote = rhoNote; o.eta = o.nu * rho; o.eta3 = sig3(o.eta); }
  }
  return o;
}
mod.done = () => calc().nu != null;
function html(){
  const S = mod.S;
  return tabBar(NS,'اللزوجة الحركية D2170') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">اللزوجة الحركية — Kinematic Viscosity of Asphalts</h2>
   <p class="text-gray-600">${K.edition} | ${K.eq1.text} (${K.eq1.src}) | زمن الانسياب ≥ ${K.minEffluxS} ث ويقاس لأقرب ${K.timeToS} ث (${K.srcEfflux}) | تُذكر حرارة الاختبار مع النتيجة (${K.reportWithTemp})</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">
   ${hdr4(NS,S)}
   ${self(NS,S,'temp','حرارة الاختبار',[['60','60°م (أسفلت سائل)'],['135','135°م (أسفلت أسمنتي)'],['other','أخرى']],'1.1',true)}
   ${S.temp==='other' ? nfld(NS,S,'tempOther','حرارة الاختبار (°م)') : ''}
   ${fld(NS,S,'visc','نوع/رقم المقياس (نص حر)')}
   ${nfld(NS,S,'C','C: ثابت معايرة المقياس (مم2/ث2) — من شهادة المقياس')}${nfld(NS,S,'t','t: زمن الانسياب (ث)',K.srcEfflux)}
   ${self(NS,S,'dyn','اللزوجة الديناميكية (الملحق A1)',[['none','بدون'],['density','كثافة مُدخلة عند حرارة الاختبار'],['assumed','كثافة مفترضة 0.948 جم/سم3 عند 135°م (خطأ ≤±3%)'],['sg2525','من وزن نوعي 25/25 × 0.934'],['sg155','من وزن نوعي 15.5/15.5 × 0.931']],K.dyn.src,true)}
   ${S.dyn==='density' ? nfld(NS,S,'rho','كثافة السائل عند حرارة الاختبار (جم/سم3)') : ''}
   ${(S.dyn==='sg2525'||S.dyn==='sg155') ? nfld(NS,S,'sg','الوزن النوعي (25/25 أو 15.5/15.5)',K.dyn.src) : ''}
  </div></div>
  <div id="d2170_res" class="section-card p-6 mb-6"></div>
  <div class="report-sheet" id="d2170_rpt"></div>`;
}
mod.mount = () => { g('sectionD2170').innerHTML = html(); mod.show(); };
mod.show = () => {
  const c = calc(), S = mod.S, T = testTemp() || '-';
  g('d2170_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>` + c.warn.map(w=>`<div class="a-warn">${w}</div>`).join('') +
    (c.nu!=null ? `<div class="a-grid"><div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">اللزوجة الحركية عند ${T}°م = C×t لثلاثة أرقام معنوية (${K.eq1.src})</div><div style="font-weight:800;font-size:1.3rem">${c.nu3} مم2/ث</div></div>
    ${c.eta3!=null?`<div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">اللزوجة الديناميكية = الحركية × الكثافة (${K.dyn.src})</div><div style="font-weight:800;font-size:1.3rem">${c.eta3} مللي باسكال.ث</div><div class="a-note">${c.rhoNote}</div></div>`:''}</div>`:'');
  g('d2170_rpt').innerHTML = `<h2>Kinematic Viscosity Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Kinematic Viscosity of Asphalts (Bitumens)', 'D2170 8.3, 8.7, 9.1 Eq. 1, 10.1' + (S.dyn!=='none'?', Annex A1':''))}
   ${rptHdr(S)}
   <div class="rpt-trio"><div>Viscometer: ${esc(S.visc)||'-'}</div><div>Calibration constant C: ${esc(S.C)||'-'} mm²/s²</div><div>Efflux time t: ${esc(S.t)||'-'} s</div></div>
   <p><b>Kinematic viscosity at ${T}°C = ${c.nu3!=null?c.nu3:'-'} mm²/s [cSt]</b> (C × t, three significant figures, 9.1 and 10.1)</p>
   ${c.eta3!=null?`<p>Dynamic viscosity = kinematic viscosity × density (${c.rhoNote}) = <b>${c.eta3} mPa·s</b></p>`:''}
   ${RE.sign('Tested by')}`;
  saveTab(NS);
};
mod.demoState = () => ({ project:'Demo example (not an actual result)', sample:'Example', date:new Date().toISOString().slice(0,10), temp:'135', visc:'Zeitfuchs No. 3', C:'0.503', t:'812.4', dyn:'assumed' });
regHook(NS, mod);
})();
})();
