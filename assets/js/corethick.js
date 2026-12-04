/* تبويب الكور والسمك: D3549-11 (سمك) + Gmb بإحدى ثلاث طرق: D2726-17 (SSD) أو D1188-07(2015) (مغلفة بالبارافيلم) أو D6752-17 (الختم الفراغي الآلي) */
(function(){
const K = window.ASPH_CORE, g = id => document.getElementById(id);
const row = () => ({ id:'', layer:'', loc:'', method:'tape', t:['','','',''], gmbm:'d2726', A:'', B:'', C:'', D:'', E:'', F:'', bathT:'', area:'', fail:false });
const d36blank = () => ({ lotL:'', lotW:'', n:'3', mode:'simple', rL:[], rW:[] });
const blank = () => ({ project:'', sample:'', date:'', tester:'', gmm:'', gmbT:'', cmin:'', cmax:'', tdes:'', ttolMinus:'', ttolPlus:'', tmin:'', view:'rows', rows:[row(),row()], d3665:d36blank() });
let S = blank();
const r = (v,d) => v == null || !isFinite(v) ? '-' : v.toFixed(d);
const sig = (v,n) => v == null || !isFinite(v) ? '-' : Number(v.toPrecision(n));
const avg = a => { a = a.filter(x=>x!=null); return a.length ? a.reduce((x,y)=>x+y,0)/a.length : null; };
function calcRow(x){
  const o = { warn:[] }, t = x.t.map(num).filter(v=>v!=null);
  if (t.length) { o.t = avg(t); if (x.method !== 'volarea' && t.length < K.d3549.measurements) o.warn.push(`أقل من ${K.d3549.measurements} قياسات (${K.d3549.measSrc})`); }
  const A = num(x.A), B = num(x.B), C = num(x.C), D = num(x.D), E = num(x.E), F = num(x.F);
  const m = x.gmbm || 'd2726'; o.gmbm = m;
  if (m === 'd2726') {
    if (A != null && B != null && C != null) { const v = B - C;
      if (v <= 0) o.warn.push('B−C غير موجب'); else { o.vol = v; o.gmb = A / v; o.dens = o.gmb * K.d2726.waterKgM3; o.abs = (B - A) / v * 100;
        if (o.abs > K.d2726.absMaxPct) o.warn.push(`امتصاص ${o.abs.toFixed(1)}% أكبر من ${K.d2726.absMaxPct}%: ${K.d2726.absSrc} — اختر طريقة D1188 أو D6752 لهذا الكور.`); } }
  } else if (m === 'd1188') {
    if ([A,D,E,F].some(v=>v==null)) o.warn.push('طريقة D1188 تحتاج A (جاف) وD (مغلف هواء) وE (مغلف ماء) وF (معامل البارافيلم) (10.1).');
    else {
      let v = D - E - (D - A) / F;
      const bt = num(x.bathT);
      if (bt != null && bt !== 25) {
        const dt = 25 - bt;
        if (Math.abs(dt) <= 3 && K.d1188.kTable[String(Math.round(bt))] != null) { o.kNote = `تصحيح الحرارة: Gmb25 = ${K.d1188.kTable[String(Math.round(bt))]} × Gmb (${K.d1188.kSrc})`; o.kFactor = K.d1188.kTable[String(Math.round(bt))]; }
        else if (Math.abs(dt) > 3) { v = v + dt * K.d1188.ks * v; o.kNote = `تصحيح حرارة > 3°م (${K.d1188.ksSrc})`; }
        else o.warn.push('حرارة الحمام خارج جدول 1 (10-30°م) (10.3.1).');
      }
      if (v <= 0) o.warn.push('حجم العينة المغلفة غير موجب: راجع الكتل (10.1 معادلة 5).');
      else { o.vol = v; o.gmb = A / v; if (o.kFactor) o.gmb = o.gmb * o.kFactor; o.dens = o.gmb * K.d2726.waterKgM3;
        if (B != null && C != null && (B - C) > 0) o.abs = (B - A) / (B - C) * 100; }
    }
  } else {
    if ([A,B,C,E,F].some(v=>v==null)) o.warn.push('طريقة D6752 تحتاج A (جاف) وB (مغلق) وC (بعد فتح الكيس) وE (مغلق ماء) وFT (معامل الكيس) (9.1).');
    else {
      if (C - A > K.d6752.retestG) o.warn.push(`C تزيد عن A بأكثر من ${K.d6752.retestG} جم: تجفاف العينة وإعادة الاختبار (${K.d6752.retestSrc}).`);
      const v = (C + (B - A)) - E - (B - A) / F;
      if (v <= 0) o.warn.push('حجم العينة المغلقة غير موجب: راجع الكتل (9.1 معادلة 1).');
      else { o.vol = v; o.gmb = A / v; o.dens = o.gmb * K.d2726.waterKgM3; }
    }
  }
  if (x.method === 'volarea') { const ar = num(x.area);
    if (o.vol != null && ar) { o.tVA = o.vol / ar * 10; o.t = o.tVA; }
    else o.warn.push('طريقة الحجم/المساحة تحتاج B−C والمساحة (سم2) — تتاح مع طريقة D2726'); }
  const G = num(S.gmm); if (o.gmb != null && G) { o.pct = o.gmb / G * 100; o.va = (G - o.gmb) / G * 100;
    if (x.method === 'volarea' && o.va >= K.d3549.denseVoidsMaxPct) o.warn.push(`طريقة B للخلطات الكثيفة فقط (فراغ أقل من ${K.d3549.denseVoidsMaxPct}%) (6.4)`); }
  const T = num(S.gmbT); if (o.gmb != null && T) o.tgt = o.gmb / T * 100;
  return o;
}
function lim(){ const f = k => num(S[k]); return { cmin:f('cmin'), cmax:f('cmax'), tdes:f('tdes'), tm:f('ttolMinus'), tp:f('ttolPlus'), tmin:f('tmin') }; }
function okPct(v,L){ if (v == null || (L.cmin == null && L.cmax == null)) return null; return (L.cmin == null || v >= L.cmin) && (L.cmax == null || v <= L.cmax); }
function okT(v,L){ if (v == null) return null; let any = false, ok = true;
  if (L.tmin != null) { any = true; if (v < L.tmin) ok = false; }
  if (L.tdes != null && (L.tm != null || L.tp != null)) { any = true; if (L.tm != null && v < L.tdes - L.tm) ok = false; if (L.tp != null && v > L.tdes + L.tp) ok = false; }
  return any ? ok : null; }
const tag = ok => ok == null ? '' : ok ? '<span class="a-ok" style="padding:0 6px">✓</span>' : '<span class="a-warn" style="padding:0 6px">✗</span>';
const gmbDisp = (c, d3) => c.gmb == null ? '-' : (c.gmbm === 'd2726' ? c.gmb.toFixed(d3) : String(Number(c.gmb.toPrecision(K.d1188.sig))));
function html(){
  return tabBar('Core','الكور والسمك — D3549 + D2726/D1188/D6752') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">كور الرصف: السمك والكثافة والدمك</h2>
   <p class="text-gray-600">${K.d3549.edition} (السمك) + Gmb بإحدى ثلاث طرق: ${K.d2726.edition} (SSD) أو ${K.d1188.edition} (بارافيلم) أو ${K.d6752.edition} (ختم فراغي آلي). حدود القبول وسمك التصميم مدخلات من مواصفة المشروع: لا قيم افتراضية.</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid" id="co_top"></div></div>
  <div class="section-card p-6 mb-6">
   <div class="a-note">أعمدة الكتل حسب طريقة Gmb لكل كور — D2726: A جاف، B SSD، C تحت الماء. D1188: A جاف، D مغلف هواء، E مغلف ماء، F معامل البارافيلم (B وC اختياريان للامتصاص 7.2)، وحمام °م للتصحيح (10.3). D6752: A جاف، B مغلق، C بعد فتح الكيس، E مغلق ماء، F = FT معامل الكيس.</div>
   <div class="no-print mb-2"><button class="tb-btn" onclick="COR.add()">+ كور</button><span class="view-toggle"><button class="tb-btn" id="co_vrows" onclick="COR.view('rows')">صفوف</button><button class="tb-btn" id="co_vcols" onclick="COR.view('cols')">عمود لكل كور</button></span></div><div style="overflow-x:auto"><table class="a-tbl" id="co_tbl"></table></div><div id="co_msg"></div></div>
  <div class="section-card p-6 mb-6"><div style="overflow-x:auto"><table class="a-tbl" id="co_avg"></table></div><div class="a-note" id="co_eq"></div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">تحديد مواقع الكورات عشوائيًا — Random Core Locations (D3665)</h3><div id="co_d36"></div></div>
  <div class="report-sheet" id="co_rpt"></div>`;
}
/* D3665-12: موقع = رقم عشوائي × الطول (أقرب متر، مثال 6.3.2.2)، الإزاحة = رقم × العرض (6.3.2.3)، طبقات فرعية متساوية عند الطبقي (4.5) */
function d36calc(){
  const D = S.d3665, o = { warn:[], rows:[] };
  const L = num(D.lotL), W = num(D.lotW), n = parseInt(D.n,10) || 0;
  o.L = L; o.W = W; o.n = n;
  if (!L || !W || !n) { o.warn.push('أدخل طول اللوط وعرض الرصفة وعدد الكورات (D3665 6.3.1).'); return o; }
  for (let i = 0; i < n; i++) {
    const rl = num(D.rL[i]), rw = num(D.rW[i]), rd = { i, rl, rw };
    if (rl != null) {
      if (rl < 0.0001 || rl > 1) o.warn.push(`رقم الطول ${i+1} خارج مدى جدول الأرقام العشوائية 0.0001-1.0000 (5.1).`);
      if (D.mode === 'strat') { const sub = L / n; rd.sub = [i*sub, (i+1)*sub]; rd.station = (i + rl) * sub; }
      else rd.station = rl * L;
    }
    if (rw != null) { if (rw < 0.0001 || rw > 1) o.warn.push(`رقم العرض ${i+1} خارج المدى (5.1).`); rd.offset = rw * W; }
    o.rows.push(rd);
  }
  return o;
}
function d36render(){
  const D = S.d3665, c = d36calc();
  const inpR = (i,wh) => `<input type="number" step="any" min="0" max="1" value="${esc((wh==='rL'?D.rL:D.rW)[i]||'')}" onchange="COR.rn(${i},'${wh}',this.value)">`;
  g('co_d36').innerHTML = `<div class="a-grid">
   <div><label>طول اللوط (م) <span class="a-src">6.3.1</span></label><input type="number" step="any" value="${esc(D.lotL)}" onchange="COR.d36('lotL',this.value)"></div>
   <div><label>عرض الرصفة (م) <span class="a-src">6.3.1</span></label><input type="number" step="any" value="${esc(D.lotW)}" onchange="COR.d36('lotW',this.value)"></div>
   <div><label>عدد الكورات في اللوط</label><input type="number" step="1" min="1" value="${esc(D.n)}" onchange="COR.d36('n',this.value)"></div>
   <div><label>طريقة الانتقاء <span class="a-src">4.5</span></label><select onchange="COR.d36('mode',this.value)"><option value="simple"${D.mode==='simple'?' selected':''}>عشوائي بسيط على اللوط كاملًا</option><option value="strat"${D.mode==='strat'?' selected':''}>طبقي: لوطات فرعية متساوية، كور في كل منها (4.5)</option></select></div>
  </div>
  <div class="no-print flex gap-2 my-2"><button class="tb-btn" onclick="COR.genRand()">توليد أرقام عشوائية (دالة عشوائية، 5.2.1 وNote 4)</button></div>
  <div class="a-note">الأرقام قابلة للتعديل: تُدخل من جدول الأرقام العشوائية (جدول 1، القسم 5) أو تُولَّد. الموقع = الرقم × الطول لأقرب متر (مثال 6.3.2.2)، والإزاحة من الحافة = الرقم × العرض (6.3.2.3).</div>
  ${c.warn.map(w=>`<div class="a-warn">${esc(w)}</div>`).join('')}
  ${c.n?`<div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>#</th>${D.mode==='strat'?'<th>اللوط الفرعي (م)</th>':''}<th>رقم الطول</th><th>الموقع من البداية (م)</th><th>رقم العرض</th><th>الإزاحة من الحافة (م)</th></tr></thead><tbody>${c.rows.map(rd=>`<tr><td>${rd.i+1}</td>${D.mode==='strat'?`<td class="calc">${rd.sub?rd.sub.map(v=>v.toFixed(0)).join(' – '):'-'}</td>`:''}<td>${inpR(rd.i,'rL')}</td><td class="calc">${rd.station!=null?Math.round(rd.station)+' ('+rd.station.toFixed(2)+')':'-'}</td><td>${inpR(rd.i,'rW')}</td><td class="calc">${rd.offset!=null?rd.offset.toFixed(2):'-'}</td></tr>`).join('')}</tbody></table></div>`:''}`;
  return c;
}
function d36report(c){
  const D = S.d3665;
  if (!c.n || !c.rows.some(rd=>rd.station!=null||rd.offset!=null)) return '';
  return `<h3>Random Core Locations (ASTM D3665-12)</h3>
  <div class="rpt-trio"><div>Lot length: ${esc(D.lotL)||'-'} m</div><div>Pavement width: ${esc(D.lotW)||'-'} m</div><div>Samples: ${c.n}</div><div>Selection: ${D.mode==='strat'?'stratified random, equal sublots (4.5)':'simple random (6.3)'}</div></div>
  <table class="a-tbl"><thead><tr><th>#</th>${D.mode==='strat'?'<th>Sublot (m)</th>':''}<th>Random no. (length)</th><th>Station from start (m)</th><th>Random no. (width)</th><th>Offset from edge (m)</th></tr></thead><tbody>${c.rows.map(rd=>`<tr><td>${rd.i+1}</td>${D.mode==='strat'?`<td>${rd.sub?rd.sub.map(v=>v.toFixed(0)).join(' – '):'-'}</td>`:''}<td>${rd.rl!=null?rd.rl:'-'}</td><td>${rd.station!=null?Math.round(rd.station):'-'}</td><td>${rd.rw!=null?rd.rw:'-'}</td><td>${rd.offset!=null?rd.offset.toFixed(2):'-'}</td></tr>`).join('')}</tbody></table>
  <div class="a-note">Station = random number x lot length, rounded to the nearest metre (6.3.2.2); offset = random number x width (6.3.2.3). Random numbers from Table 1 (Section 5) or a random function (5.2.1, Note 4), as recorded above.</div>`;
}
function top(){
  const f = (k,l,t) => `<div><label>${l}</label><input ${t||'type="number" step="any"'} value="${esc(S[k])}" onchange="COR.set('${k}',this.value)"></div>`;
  g('co_top').innerHTML = f('project','المشروع','type="text"') + f('sample','رقم العينة','type="text"') + f('date','التاريخ','type="date"') + f('tester','فحص بواسطة','type="text"') +
    f('gmm','Gmm للخلطة (D2041)') + `<div style="align-self:end"><button class="tb-btn" onclick="COR.syncGmm()">سحب Gmm من تبويب Gmm</button></div>` + f('gmbT','Gmb المستهدف (اختياري)') + f('cmin','دمك أدنى % (من المواصفة)') + f('cmax','دمك أقصى % (إن وجد)') +
    f('tdes','سمك التصميم (مم)') + f('ttolMinus','تسامح سالب (مم)') + f('ttolPlus','تسامح موجب (مم)') + f('tmin','سمك أدنى مطلق (مم)');
}
function tables(){
  const L = lim(), cs = S.rows.map(calcRow);
  const inp = (i,k,t) => `<td><input ${t||'type="number" step="any"'} value="${esc(S.rows[i][k])}" onchange="COR.row(${i},'${k}',this.value)"></td>`;
  if (S.view === 'cols') {
    const rIn = (label,k,t) => `<tr><th class="rowh">${label}</th>${S.rows.map((x,i)=>inp(i,k,t)).join('')}</tr>`;
    const rCalc = (label,fn) => `<tr><th class="rowh">${label}</th>${S.rows.map((x,i)=>`<td class="calc">${fn(cs[i],x)}</td>`).join('')}</tr>`;
    const mSel = (label,k,opts) => `<tr><th class="rowh">${label}</th>${S.rows.map((x,i)=>`<td><select onchange="COR.row(${i},'${k}',this.value,1)">${opts.map(a=>`<option value="${a[0]}"${(k==='gmbm'?(x.gmbm||'d2726'):x[k])===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></td>`).join('')}</tr>`;
    g('co_tbl').classList.add('cols-view');
    g('co_tbl').innerHTML = `<thead><tr><th class="rowh">البند</th>${S.rows.map((x,i)=>`<th>كور ${i+1}</th>`).join('')}</tr></thead><tbody>` +
     rIn('رقم الكور','id','type="text"') + rIn('الطبقة','layer','type="text"') + rIn('الموقع','loc','type="text"') +
     mSel('طريقة قياس السمك (7.2)','method',[['tape','شريط/مسطرة/كاليبر (6.2)'],['jig','جيج (6.3)'],['volarea','حجم ÷ مساحة (6.4)']]) +
     [0,1,2,3].map(k=>`<tr><th class="rowh">سمك ${k+1} (مم)</th>${S.rows.map((x,i)=>`<td><input type="number" step="any" ${x.method==='volarea'?'disabled style="background:#e5e7eb"':''} value="${esc(x.t[k])}" onchange="COR.t(${i},${k},this.value)"></td>`).join('')}</tr>`).join('') +
     `<tr><th class="rowh">المساحة سم2 (طريقة B)</th>${S.rows.map((x,i)=>`<td><input type="number" step="any" ${x.method==='volarea'?'':'disabled style="background:#e5e7eb"'} value="${esc(x.area)}" onchange="COR.row(${i},'area',this.value)"></td>`).join('')}</tr>` +
     mSel('طريقة Gmb','gmbm',[['d2726','D2726'],['d1188','D1188'],['d6752','D6752']]) +
     rIn('A جاف','A') + rIn('B','B') + rIn('C','C') + rIn('D مغلف هواء','D') + rIn('E مغلف ماء','E') + rIn('F/FT','F') + rIn('حمام °م','bathT') +
     rCalc('السمك (مم)',(c)=>`${r(c.t,0)} ${tag(okT(c.t==null?null:Math.round(c.t),L))}`) +
     rCalc('Gmb',(c)=>gmbDisp(c,K.d2726.gmbDp)) +
     rCalc('الكثافة كجم/م3',(c)=>sig(c.dens,K.d2726.densitySig)) +
     rCalc('امتصاص %',(c)=>r(c.abs,1)) +
     rCalc('الدمك %Gmm',(c)=>`${r(c.pct,1)} ${tag(okPct(c.pct,L))}`) +
     rCalc('Va %',(c)=>r(c.va,1)) +
     rCalc('الدمك على المستهدف %',(c)=>r(c.tgt,1)) +
     `<tr class="no-print"><th class="rowh"></th>${S.rows.map((x,i)=>`<td><button class="tb-btn warn" onclick="COR.del(${i})">×</button></td>`).join('')}</tr>` + '</tbody>';
  } else {
  g('co_tbl').classList.remove('cols-view');
  g('co_tbl').innerHTML = `<thead><tr><th>#</th><th>رقم الكور</th><th>الطبقة</th><th>الموقع</th><th>طريقة قياس السمك (7.2)</th><th>سمك 1 (مم)</th><th>2</th><th>3</th><th>4</th><th>المساحة سم2 (طريقة B)</th><th>طريقة Gmb</th><th>A جاف</th><th>B</th><th>C</th><th>D مغلف هواء</th><th>E مغلف ماء</th><th>F/FT</th><th>حمام °م</th><th>السمك (مم)</th><th>Gmb</th><th>الكثافة كجم/م3</th><th>امتصاص %</th><th>الدمك %Gmm</th><th>Va %</th><th>الدمك على المستهدف %</th><th class="no-print"></th></tr></thead><tbody>` +
   S.rows.map((x,i)=>{ const c = cs[i]; return `<tr><td>${i+1}</td>${inp(i,'id','type="text"')}${inp(i,'layer','type="text"')}${inp(i,'loc','type="text"')}<td><select onchange="COR.row(${i},'method',this.value,1)">${[['tape','شريط/مسطرة/كاليبر (6.2)'],['jig','جيج (6.3)'],['volarea','حجم ÷ مساحة (6.4)']].map(a=>`<option value="${a[0]}"${x.method===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></td>` +
   [0,1,2,3].map(k=>`<td><input type="number" step="any" ${x.method==='volarea'?'disabled style="background:#e5e7eb"':''} value="${esc(x.t[k])}" onchange="COR.t(${i},${k},this.value)"></td>`).join('') +
   `<td><input type="number" step="any" ${x.method==='volarea'?'':'disabled style="background:#e5e7eb"'} value="${esc(x.area)}" onchange="COR.row(${i},'area',this.value)"></td>` +
   `<td><select onchange="COR.row(${i},'gmbm',this.value,1)">${[['d2726','D2726'],['d1188','D1188'],['d6752','D6752']].map(a=>`<option value="${a[0]}"${(x.gmbm||'d2726')===a[0]?' selected':''}>${a[1]}</option>`).join('')}</select></td>` +
   inp(i,'A') + inp(i,'B') + inp(i,'C') + inp(i,'D') + inp(i,'E') + inp(i,'F') + inp(i,'bathT') +
   `<td class="calc">${r(c.t,0)} ${tag(okT(c.t==null?null:Math.round(c.t),L))}</td><td class="calc">${gmbDisp(c,K.d2726.gmbDp)}${c.kNote?`<div class="a-note">${c.kNote}</div>`:''}</td><td class="calc">${sig(c.dens,K.d2726.densitySig)}</td><td class="calc">${r(c.abs,1)}</td><td class="calc">${r(c.pct,1)} ${tag(okPct(c.pct,L))}</td><td class="calc">${r(c.va,1)}</td><td class="calc">${r(c.tgt,1)}</td><td class="no-print"><button class="tb-btn warn" onclick="COR.del(${i})">×</button></td></tr>`; }).join('') + '</tbody>';
  }
  const vr = g('co_vrows'), vc = g('co_vcols'); if (vr) vr.classList.toggle('on', S.view !== 'cols'); if (vc) vc.classList.toggle('on', S.view === 'cols');
  const w = []; cs.forEach((c,i)=>c.warn.forEach(t=>w.push(`كور ${i+1}: ${t}`)));
  g('co_msg').innerHTML = w.map(t=>`<div class="a-warn">${esc(t)}</div>`).join('') + `<div class="a-note">${K.d3549.accept}. السمك يُعرض لأقرب ${K.d3549.roundMm} مم (${K.d3549.roundSrc}) والحساب الداخلي بدقته الكاملة. الجيج يجب أن يطابق الطريقة 6.2 ضمن ±${K.d3549.jigTolCm} سم (${K.d3549.jigSrc}). الدقة (D3549 بند 8) معلومة فقط وليست حد قبول.</div>`;
  const a = { t:avg(cs.map(c=>c.t)), gmb:avg(cs.map(c=>c.gmb)), dens:avg(cs.map(c=>c.dens)), pct:avg(cs.map(c=>c.pct)), va:avg(cs.map(c=>c.va)), tgt:avg(cs.map(c=>c.tgt)) };
  g('co_avg').innerHTML = `<thead><tr><th>المتوسط (${cs.filter(c=>c.gmb!=null).length} كور)</th><th>السمك (مم)</th><th>Gmb</th><th>الكثافة</th><th>الدمك %</th><th>Va %</th><th>الدمك على المستهدف %</th></tr></thead><tbody><tr><td>المتوسط</td><td class="calc">${r(a.t,0)} ${tag(okT(a.t==null?null:Math.round(a.t),L))}</td><td class="calc">${r(a.gmb,3)}</td><td class="calc">${sig(a.dens,4)}</td><td class="calc">${r(a.pct,1)} ${tag(okPct(a.pct,L))}</td><td class="calc">${r(a.va,1)}</td><td class="calc">${r(a.tgt,1)}</td></tr></tbody>`;
  g('co_eq').innerHTML = `${K.d2726.gmb} | ${K.d1188.eq5} | ${K.d6752.eq1} | الكثافة = Gmb × ${K.d2726.waterKgM3} (D2726 11.2 / D1188 10.2 / D6752 9.2) | ${K.eq.pctGmm} | ${K.eq.va} | ${K.eq.tgt}`;
  return { L, cs, a };
}
function report({L,cs,a}, c36){
  const mth = { tape:'Tape/caliper (6.2)', jig:'Jig (6.3)', volarea:'Volume/area (6.4)' };
  const mG = { d2726:'D2726 (SSD, 11.1)', d1188:'D1188 (paraffin-coated, 10.1)', d6752:'D6752 (vacuum sealing, 9.1)' };
  g('co_rpt').innerHTML = `<h2>Pavement Core Report — ${esc(S.sample)||'-'}</h2>
  ${RE.trio(K.d3549.edition + ' Thickness + Gmb per core method', 'D3549 6.2–6.4, 7.1–7.2; D2726 11.1–11.4, 12.1 / D1188 10.1–10.3, 11.1 / D6752 8.3.8, 9.1–9.2, 11.1')}
  <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Date: ${esc(S.date)||'-'}</div><div>Tested by: ${esc(S.tester)||'-'}</div><div>Gmm: ${esc(S.gmm)||'-'}</div></div>
  <table class="a-tbl"><thead><tr><th>#</th><th>Core / layer</th><th>Thickness method</th><th>Gmb method</th><th>Thickness (mm)</th><th>Gmb</th><th>Density kg/m3</th><th>Absorbed %</th><th>Compaction %</th><th>Va %</th></tr></thead><tbody>` +
  S.rows.map((x,i)=>{ const c = cs[i]; const fm = (x.gmbm||'d2726');
    return `<tr><td>${i+1}</td><td>${esc(x.id)} ${esc(x.layer)}</td><td>${mth[x.method]}</td><td>${mG[fm]}${fm!=='d2726'&&num(x.F)!=null?`<div class="a-note">${fm==='d1188'?'Parafilm F':'Bag F_T'}: ${num(x.F).toFixed(3)}</div>`:''}${c.kNote?`<div class="a-note">Bath temperature corrected (10.3)</div>`:''}</td><td>${r(c.t,0)}</td><td>${gmbDisp(c,K.d2726.gmbDp)}</td><td>${sig(c.dens,4)}</td><td>${r(c.abs,1)}</td><td>${r(c.pct,1)}</td><td>${r(c.va,1)}</td></tr>`; }).join('') +
  `<tr><td colspan="4"><b>Average</b></td><td>${r(a.t,0)}</td><td>${r(a.gmb,3)}</td><td>${sig(a.dens,4)}</td><td></td><td>${r(a.pct,1)}</td><td>${r(a.va,1)}</td></tr></tbody></table>
  ${c36 ? d36report(c36) : ''}
  <div class="a-note">Gmb and density: D2726 to 3 decimals / D1188 and D6752 to four significant figures (D1188 11.1.5-11.1.6, D6752 11.1.2-11.1.3). Acceptance limits (user input): compaction ${L.cmin==null?'-':'≥ '+L.cmin}${L.cmax==null?'':' ≤ '+L.cmax} | design thickness ${L.tdes==null?'-':L.tdes} mm</div>${RE.sign('Tested by')}`;
}
function all(){ top(); const c = tables(); const c36 = d36render(); report(c, c36); saveTab('Core'); }
function mount(){ g('sectionCore').innerHTML = html(); all(); }
window.COR = { view(v){ S.view = v === 'cols' ? 'cols' : 'rows'; all(); }, syncGmm(){ const v = window.GMM_FINAL && window.GMM_FINAL(); if (v==null) { alert('لا توجد نتيجة Gmm في تبويب Gmm بعد.'); return; } S.gmm = String(Number(v.toFixed(3))); all(); }, set(k,v){ S[k]=v; all(); }, row(i,k,v){ S.rows[i][k]=v; all(); }, t(i,k,v){ S.rows[i].t[k]=v; all(); }, add(){ S.rows.push(row()); all(); }, del(i){ if (S.rows.length>1) S.rows.splice(i,1); all(); },
  d36(k,v){ S.d3665[k]=v; all(); }, rn(i,wh,v){ S.d3665[wh][i]=v; all(); },
  genRand(){ const n = parseInt(S.d3665.n,10) || 0; const rr = () => (Math.floor(Math.random()*9999)+1)/10000;
    S.d3665.rL = Array.from({length:n}, rr); S.d3665.rW = Array.from({length:n}, rr); all(); } };
TAB_HOOKS.Core = { onShow(){ if (!g('co_tbl')) mount(); }, getState(){ return JSON.parse(JSON.stringify(S)); }, setState(s){ S = Object.assign(blank(), s); mount(); }, reset(){ S = blank(); mount(); },
  isDone(){ return S.rows.some(x=>calcRow(x).gmb != null); },
  demo(){ S = blank(); S.project = 'Demo example (not an actual result)'; S.sample = 'Example'; S.gmm = '2.500';
    S.rows[0] = Object.assign(row(), { id:'C1', t:['62','63','64','63'], A:'1100', B:'1105', C:'640' });
    S.rows[1] = Object.assign(row(), { id:'C2', method:'volarea', area:'81.1', A:'1100', B:'1105', C:'640' });
    S.rows.push(Object.assign(row(), { id:'C3', gmbm:'d1188', t:['60','61','60','61'], A:'1100', B:'1105', C:'640', D:'1110', E:'645', F:'0.900' }));
    S.rows.push(Object.assign(row(), { id:'C4', gmbm:'d6752', t:['60','61','60','61'], A:'1100', B:'1101.5', C:'1100.2', E:'638', F:'0.900' }));
    S.d3665 = { lotL:'900', lotW:'3.6', n:'3', mode:'simple', rL:['0.5269','0.7044','0.1931'], rW:['0.0918','0.4205','0.2171'] };
    mount(); } };
})();
