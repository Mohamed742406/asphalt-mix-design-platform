/* تبويب الاستخلاص: تخطيط النسخة القديمة (جدول معلومات، جدول الاختبار بالحرف والوحدة، جدول التدرج، ظروف الاختبار، ملاحظات، توقيعات)
   + حساب ASTM D2172/D2172M-17 (W1-W4) + مقام التدرج D5444. لا أرقام مواصفة بدون مصدر: حدود المناخل تُدخل يدويًا أو تُحمّل من بروفايل مصدره مذكور. */
(function(){
const K = window.ASPH_D2172;
const DEF_SIEVES = ['1"','3/4"','1/2"','3/8"','#4','#8','#16','#30','#50','#100','#200'];
const AXIS_SRC = 'FHWA Superpave Asphalt Mixture Design Workshop Workbook, v8.0 (Jan 2002), Step 2, p.31 (PDF p.39) and Figure p.35 (PDF p.43)';
const FHWA_OPEN = { '1"':25, '1/2"':12.5, '#4':4.75, '#16':1.18, '#50':0.3, '#100':0.15, '#200':0.075, '3/4"':19, '3/8"':9.5, '#8':2.36, '#30':0.6 }; // workbook p.32 (PDF p.40), English to standard sieve match
window.D2172_OPEN = r => { const o = parseFloat(r.open); if (o > 0) return o; const k = String(r.name||'').toLowerCase().replace(/\s+/g,'').replace(/no\./g,'#').replace(/inch/g,'"'); return FHWA_OPEN[k] || null; };
const cleanNum = v => String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, d => d.charCodeAt(0) - 0x6F0).replace(/[٫,]/g, '.').replace(/[^0-9.]/g, '');
const lbl = o => { const n = parseFloat(o); if (!(n > 0)) return ''; return n < 1 ? (+(n * 1000).toPrecision(6)) + ' µm' : (+n.toPrecision(6)) + ' mm'; };
const fixRows = L => (L||[]).forEach(r => { if ((r.open == null || r.open === '') && r.name) { const o = window.D2172_OPEN({name:r.name,open:''}); if (o) r.open = String(o); } if (r.open != null && r.open !== '') r.name = lbl(r.open) || r.name; });
const blankRows = () => DEF_SIEVES.map(n => { const o = FHWA_OPEN[n]; return {name:lbl(o), open:String(o), ret:'', lo:'', hi:'', tol:''}; });
const blank = () => ({ project:'', client:'', loc:'', material:'', sample:'', dateTested:'', date:'', ref:'', tester:'', reportNo:'', specNo:'', nmas:'',
  W1:'', W2:'', W3:'', fC:'', fD:'', W4:'', mm:'direct', G:'', aV1:'', aV2:'', vV2:'', vM1:'', vM2:'', vG1:'', vG2:'', vG3:'', prodControl:false, oac:'', oacTol:'',
  solvent:'', method:'A', filterType:'', dp:'2', gradRows:blankRows(), gradEntry:'individual', pan:'', preset:'', sieveSet:'', axis:'log',
  c_method:'ASTM D2172 / D2172M', c_prep:'ASTM D3665 / D3665M', c_wash:'', c_dry:'', c_bal:'', c_tech:'', notes:'',
  sig:{ t:['','',''], r:['','',''], a:['','',''] } });
let S = blank();
const g = id => document.getElementById(id);
const fmt = (v,d) => (v==null||isNaN(v)) ? '' : v.toFixed(d);
function calc(){
  const o = { warn:[], ok:[] };
  const W1=num(S.W1), W2=num(S.W2)||0, W3=num(S.W3), fC=num(S.fC), fD=num(S.fD), fg=(fC!=null&&fD!=null)?(fD-fC):0;
  if (W1==null || W3==null) { o.warn.push('أدخل W1 (كتلة العينة) وW3 (الركام المستخلص).'); return o; }
  const net = W1 - W2;
  if (!(net > 0)) { o.warn.push('W1−W2 يجب أن يكون أكبر من صفر.'); return o; }
  let W4 = 0;
  if (!S.prodControl) {
    if (S.mm === 'direct') { W4 = num(S.W4); if (W4==null) { W4 = 0; o.warn.push('W4 (معدن المستخلص) فارغ وسيحسب صفرًا. أدخله أو اختر "تحكم إنتاج بدون تصحيح معدن" ('+K.productionControl.src+').'); } }
    else if (S.mm === 'ash') { const G=num(S.G), a1=num(S.aV1), a2=num(S.aV2);
      if (G==null||a1==null||a2==null) { W4 = 0; o.warn.push('أكمل G وV1 وV2 لطريقة الرماد ('+K.ash.src+').'); }
      else if (!(a1 > a2)) { W4 = 0; o.warn.push('V1 يجب أن يكون أكبر من V2.'); }
      else { W4 = G * a1 / (a1 - a2); o.mmNote = 'W4 بالرماد = '+W4.toFixed(3)+' جم'; } }
    else { const V2=num(S.vV2), M1=num(S.vM1), M2=num(S.vM2), G1=num(S.vG1), G2=num(S.vG2), G3=num(S.vG3);
      if ([V2,M1,M2,G1,G2,G3].some(x=>x==null)) { W4 = 0; o.warn.push('أكمل V2 وM1 وM2 وG1 وG2 وG3 للطريقة الحجمية ('+K.vol.src+').'); }
      else if (G2 === G3) { W4 = 0; o.warn.push('G2 يساوي G3: K غير معرف.'); }
      else { const V1 = V2 - (M1 - M2)/G1, Kc = G2/(G2 - G3); W4 = Kc*(M2 - G3*V1); o.mmNote = 'V1 = '+V1.toFixed(2)+' مل، M3 = W4 = '+W4.toFixed(3)+' جم'; } }
    W4 += fg;
  } else o.warn.push('وضع تحكم الإنتاج: W4 = 0 بدون تصحيح معدن ('+K.productionControl.src+').');
  o.fg = fg; o.W4 = W4; o.net = net; o.agg = W3; o.dryAgg = W3 + W4;
  o.pb = (net - o.dryAgg) / net * 100;
  if (o.pb < 0) o.warn.push('نسبة البيتومين سالبة: راجع الكتل المدخلة.');
  { const oa = num(S.oac), ot = num(S.oacTol); if (oa != null && ot != null && o.pb >= 0) { o.oacLo = oa - ot; o.oacHi = oa + ot; if (o.pb < o.oacLo - 1e-9 || o.pb > o.oacHi + 1e-9) o.warn.push(`نسبة البيتومين ${o.pb.toFixed(2)}% خارج حدود التصميم ${o.oacLo.toFixed(2)} إلى ${o.oacHi.toFixed(2)}% (قيمة يدخلها المستخدم).`); } }
  if (S.nmas!=='' && K.minSampleKg.nmasMm[S.nmas]!=null && W1 < K.minSampleKg.nmasMm[S.nmas]*1000) o.warn.push(`العينة أقل من ${K.minSampleKg.nmasMm[S.nmas]} كجم للحجم الاسمي ${S.nmas} مم (${K.minSampleKg.src}).`);
  // التدرج بعد الاستخلاص
  const rs = S.gradRows.map((r,i)=>({r,i})); let cum = 0; o.rows = {}; let sum = 0;
  let prevIn = 0; rs.forEach(({r,i}) => { let v = num(r.ret); if (v==null) return; if (S.gradEntry==='cumulative') { const c = v; v = c - prevIn; if (v < -1e-9) o.warn.push('المحجوز التراكمي أقل من المنخل الأخشن عند ' + esc(r.name||r.open) + '.'); prevIn = c; } cum += v; sum += v; o.rows[i] = { ret:v, cum, pass: 100 - cum/o.dryAgg*100, pct: v/o.dryAgg*100 }; });
  const pan = num(S.pan)||0; o.sum = sum + pan;
  if (S.gradEntry !== 'cumulative' && o.dryAgg > 0 && sum > o.dryAgg + 1e-6) o.warn.push('مجموع المحجوز ' + sum.toFixed(2) + ' جم أكبر من وزن الركام الجاف ' + o.dryAgg.toFixed(2) + ' جم — يبدو أن الأرقام مُدخلة تراكميًا. اضغط «المحجوز التراكمي».');
  if (S.gradEntry === 'cumulative' && o.dryAgg > 0 && prevIn > o.dryAgg + 1e-6) o.warn.push('المحجوز التراكمي الأخير ' + prevIn.toFixed(2) + ' جم أكبر من وزن الركام الجاف ' + o.dryAgg.toFixed(2) + ' جم — راجع الأرقام.');
  if (rs.length) { o.gradLossPct = (o.dryAgg - o.sum)/o.dryAgg*100; }
  return o;
}

const dp = () => parseInt(S.dp,10);
const IN = (k,extra) => `<input ${extra||''} value="${esc(S[k])}" oninput="D2172.set('${k}',this.value)">`;
const NI = (k,id) => `<input type="number" step="any" id="${id||('d21_'+k)}" value="${esc(S[k])}" oninput="D2172.set('${k}',this.value)">`;
const RO = id => `<input id="${id}" class="readonly" readonly>`;
const trow = (lbl,unit,cell) => `<tr><td class="label">${lbl}</td><td class="unit">${unit}</td><td class="val">${cell}</td></tr>`;
function presetOpts(){
  const p = getProfile(), o = ['<option value="">-- يدوي / مخصص --</option>'];
  if (p.gradings) Object.entries(p.gradings.items).forEach(([k,v]) => o.push(`<option value="g:${k}"${S.preset==='g:'+k?' selected':''}>${v.nameAr} (${p.nameAr})</option>`));
  return o.join('');
}
function html(){
  const sg = (r,i,n) => `<div class="sig-cell"><div class="sig-role">${r}</div><input class="sig-name-input" placeholder="الاسم" value="${esc(S.sig[n][0])}" oninput="D2172.sig('${n}',0,this.value)"><div class="sig-sub-row"><input placeholder="التوقيع" value="${esc(S.sig[n][1])}" oninput="D2172.sig('${n}',1,this.value)"><input dir="ltr" placeholder="YYYY-MM-DD" value="${esc(S.sig[n][2])}" oninput="D2172.sig('${n}',2,this.value)"></div></div>`;
  return tabBar('D2172','الاستخلاص والتدرج D2172 — حفظ / استيراد') + `<div class="lg no-palette">
  <h1><span class="test-report-label">تقرير اختبار</span>الاستخلاص الكمي لرابط الأسفلت من الخلطات الإسفلتية وتحليل الحجم الميكانيكي للركام المستخلص
   <span class="sub">(${K.edition} &amp; ASTM D5444)</span></h1>
  <table class="info-table">
   <tr><td>المشروع</td><td>${IN('project')}</td><td>تاريخ أخذ العينة</td><td>${IN('date','dir="ltr" placeholder="YYYY-MM-DD"')}</td></tr>
   <tr><td>العميل</td><td>${IN('client')}</td><td>المرجع</td><td>${IN('ref')}</td></tr>
   <tr><td>الموقع</td><td>${IN('loc')}</td><td>الفاحص</td><td>${IN('tester')}</td></tr>
   <tr><td>الخامة</td><td>${IN('material')}</td><td>رقم العينة</td><td>${IN('sample')}</td></tr>
   <tr><td>تاريخ الاختبار</td><td>${IN('dateTested','dir="ltr" placeholder="YYYY-MM-DD"')}</td><td>رقم التقرير</td><td>${IN('reportNo')}</td></tr>
   <tr><td>رقم المواصفة</td><td colspan="3">${IN('specNo','placeholder="e.g. ASTM D3515 / Section 4 Type II"')}</td></tr>
  </table>
  <h2>اختبار الاستخلاص</h2>
  <table class="ext-table">
   ${trow('A . W1: وزن العينة (قبل الغسيل)','gm',NI('W1'))}
   ${trow('B . W2: كتلة الماء / الرطوبة <span class="a-src">8.2</span>','gm',NI('W2'))}
   ${trow('C . الوزن الابتدائي للفلتر','gm',NI('fC'))}
   ${trow('D . وزن الفلتر بعد الاختبار','gm',NI('fD'))}
   ${trow('E . الوزن الملتصق بالفلتر &nbsp;(D-C) <span class="a-src">'+K.filterNote.src+': يضاف إلى W4</span>','gm',RO('d21_E'))}
   ${trow('F . W3: الركام المستخلص بعد الغسيل','gm',NI('W3'))}
   ${trow('G . طريقة تحديد معدن المستخلص W4 <span class="a-src">القسم 13</span>','',`<select onchange="D2172.set('mm',this.value,true)"><option value="direct"${S.mm==='direct'?' selected':''}>إدخال W4 مباشرة</option><option value="ash"${S.mm==='ash'?' selected':''}>الرماد (13.2)</option><option value="vol"${S.mm==='vol'?' selected':''}>الحجمية (13.4)</option></select>`)}
   ${S.mm==='direct'?trow('H . W4: معدن المستخلص','gm',NI('W4')):''}
   ${S.mm==='ash'?trow('H1 . G: كتلة الرماد في الجزء المأخوذ','gm',NI('G'))+trow('H2 . V1: الحجم الكلي للمستخلص','ml',NI('aV1'))+trow('H3 . V2: الحجم بعد سحب الجزء','ml',NI('aV2')):''}
   ${S.mm==='vol'?[['vV2','V2: حجم الدورق','ml'],['vM1','M1: كتلة محتويات الدورق','gm'],['vM2','M2: كتلة الأسفلت والدقائق = كتلة العينة − الركام المستخلص','gm'],['vG1','G1: الوزن النوعي للمذيب','-'],['vG2','G2: الوزن النوعي للأسفلت','-'],['vG3','G3: الوزن النوعي للدقائق','-']].map(([k,l,u])=>trow(l,u,NI(k))).join(''):''}
   ${trow('تحكم إنتاج بدون تصحيح معدن <span class="a-src">'+K.productionControl.src+'</span>','',`<select onchange="D2172.set('prodControl',this.value==='1',true)"><option value="0">لا</option><option value="1"${S.prodControl?' selected':''}>نعم</option></select>`)}
   ${trow('J . الحجم الاسمي الأقصى <span class="a-src">'+K.minSampleKg.src+'</span>','mm',`<select onchange="D2172.set('nmas',this.value)"><option value="">-</option>${Object.keys(K.minSampleKg.nmasMm).map(k=>`<option${S.nmas===k?' selected':''}>${k}</option>`).join('')}</select>`)}
   ${trow('K . عدد المنازل العشرية للنتيجة <span class="a-nosrc">D2172 لا ينص على تقريب: مدخل مستخدم</span>','',`<select onchange="D2172.set('dp',this.value)">${[1,2,3].map(n=>`<option${String(n)===S.dp?' selected':''}>${n}</option>`).join('')}</select>`)}
   ${trow('L . W3+W4 : الركام الكلي (F)','gm',RO('d21_F'))}
   ${trow('M . وزن البيتومين &nbsp;(W1−W2−F)','gm',RO('d21_G'))}
   ${trow('N . نسبة الركام &nbsp;(F/(W1−W2) x 100)','%',RO('d21_H'))}
   ${trow('O . نسبة البيتومين Pb &nbsp;<span class="a-src">'+K.eq4.src+'</span>','%',RO('d21_I'))}
   ${trow('P . نسبة الأسفلت المثلى OAC (من تصميم المصنع) &nbsp;<span class="a-nosrc">مدخل مستخدم</span>','%',`<input type="number" step="any" style="width:45%" placeholder="OAC" value="${esc(S.oac)}" oninput="D2172.set('oac',this.value)"> ± <input type="number" step="any" style="width:35%" placeholder="±" value="${esc(S.oacTol)}" oninput="D2172.set('oacTol',this.value)">`)}
  </table>
  <div id="d21_msg"></div>
  <h2>اختبار التدرج</h2>
  <div class="btn-row no-print" style="align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px"><label style="font-weight:700;font-size:13px">مجموعة المناخل</label>
   <select id="d21_sieveset" onchange="D2172.setSet(this.value)" style="min-width:260px;max-width:100%">${SIEVESETS.selectHtml(S.sieveSet)}</select>
   <span class="a-note" id="d21_setnote">${SIEVESETS.noteHtml(S.sieveSet)}</span></div>
  <div class="btn-row" style="align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px"><label style="font-weight:700;font-size:13px">نوع الخلطة (حدود المواصفة)</label>
   <span id="d21_limname" class="a-note" style="font-weight:700"></span><button class="tb-btn" onclick="D2172.limApply(true)">تحديث الحدود من التدرج المجمع</button><button class="tb-btn" onclick="switchTab('Comb')">فتح التدرج المجمع</button><span class="a-note">الحدود تُختار في تبويب التدرج المجمع فقط وتُقرأ من هناك.</span></div>
  <div class="btn-row" style="align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px"><label style="font-weight:700;font-size:13px">محور المناخل في رسم التدرج</label>
   <select onchange="D2172.set('axis',this.value)"><option value="log"${S.axis!=='p45'?' selected':''}>لوغاريتمي (فتحة المنخل بالمم)</option><option value="p45"${S.axis==='p45'?' selected':''}>FHWA 0.45 power (الفتحة بالمم أس 0.45)</option></select><span class="a-note">${AXIS_SRC}</span></div>
  <div class="btn-row" style="align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px"><label style="font-weight:700;font-size:13px">طريقة تسجيل الوزن</label>${[['individual','المحجوز على كل منخل'],['cumulative','المحجوز التراكمي']].map(([k,t])=>`<button type="button" class="tb-btn" style="${S.gradEntry===k?'background:#f0c866;color:#1b1b1b;font-weight:800':'opacity:.8'}" onclick="D2172.setEntry('${k}')">${t}</button>`).join('')}<span class="a-note">${S.gradEntry==='cumulative'?'تُدخل الكتلة التراكمية وتُحسب كتلة كل منخل بالطرح. النتائج والرسم والتقرير نفسها في الطريقتين.':'النتائج والرسم والتقرير نفسها في الطريقتين.'}</span></div>
  <div class="table-wrap"><table class="grad-table"><thead><tr><th>فتحة المنخل<br>(مم)</th>${S.gradEntry==='cumulative'?'<th>المحتجز<br>التراكمي</th><th>الوزن<br>المحتجز</th>':'<th>الوزن<br>المحتجز</th><th>المحتجز<br>التراكمي</th>'}<th>النسبة<br>المحتجزة</th><th>النسبة<br>المارة</th><th>حد أدنى</th><th>حد أقصى</th><th>سماحية<br>JMF</th><th>مطابق<br>(x=لا)</th><th class="no-print">إجراء</th></tr></thead><tbody id="d21_gb"></tbody></table></div>
  <div class="btn-row no-print"><button class="btn btn-add" onclick="D2172.addRow()">+ إضافة منخل</button>
   <label style="margin-inline-start:12px;font-size:12px">المتبقي في الصينية (جم)</label><input type="number" step="any" style="width:90px" value="${esc(S.pan)}" oninput="D2172.set('pan',this.value)"></div>
  <div class="a-demo">المقام = W3 + W4 (الركام الجاف بدون البيتومين، W4 بما فيه زيادة الفلتر) حسب ${K.gradDenominator.src}.</div>
  <div id="d21_gmsg"></div>
  <div class="chart-section"><div class="chart-box" style="height:280px"><canvas id="d21_chart"></canvas></div></div>
  <div class="two-col-section">
   <div class="col-box"><h2>3. ظروف وطريقة الاختبار</h2><table class="cond-table">
    <tr><td class="cond-label">طريقة الاختبار</td><td>:</td><td>${IN('c_method')}</td></tr>
    <tr><td class="cond-label">تجهيز العينة</td><td>:</td><td>${IN('c_prep')}</td></tr>
    <tr><td class="cond-label">مذيب الاستخلاص</td><td>:</td><td>${IN('solvent','placeholder="Trichloroethylene"')}</td></tr>
    <tr><td class="cond-label">نوع الفلتر</td><td>:</td><td>${IN('filterType')}</td></tr>
    <tr><td class="cond-label">الغسيل</td><td>:</td><td>${IN('c_wash')}</td></tr>
    <tr><td class="cond-label">درجة حرارة التجفيف</td><td>:</td><td>${IN('c_dry')}</td></tr>
    <tr><td class="cond-label">دقة الميزان</td><td>:</td><td>${IN('c_bal')}</td></tr>
    <tr><td class="cond-label">الفني</td><td>:</td><td>${IN('c_tech')}</td></tr></table></div>
   <div class="col-box"><h2>4. ملاحظات</h2><textarea class="notes-box" rows="9" oninput="D2172.set('notes',this.value)">${esc(S.notes)}</textarea></div></div>
  <div class="signature-box">${sg('الفاحص',0,'t')}${sg('روجع بواسطة',1,'r')}${sg('اعتمد بواسطة',2,'a')}</div>
  </div>
  <div class="report-sheet" id="d21_rpt"></div>`;
}
const ci = (id,v) => { const e = g(id); if (e) e.value = v; };
function gradBody(){
  g('d21_gb').innerHTML = S.gradRows.map((r,i)=>`<tr><td><input type="text" inputmode="decimal" dir="ltr" lang="en" style="width:80px" value="${esc(r.open)}" oninput="D2172.row(${i},'open',this.value)"></td>
   <td><input type="number" step="any" value="${esc(r.ret)}" oninput="D2172.row(${i},'ret',this.value)"></td><td id="d21_c_${i}">-</td><td id="d21_r_${i}">-</td><td id="d21_p_${i}">-</td>
   <td><input type="number" step="any" value="${esc(r.lo)}" oninput="D2172.row(${i},'lo',this.value)"></td><td><input type="number" step="any" value="${esc(r.hi)}" oninput="D2172.row(${i},'hi',this.value)"></td>
   <td><input type="number" step="any" value="${esc(r.tol)}" oninput="D2172.row(${i},'tol',this.value)"></td><td id="d21_m_${i}"></td><td class="no-print"><button class="btn btn-remove" onclick="D2172.del(${i})">X</button></td></tr>`).join('');
}
let chart;
function show(){
  const c = calc(), d = dp();
  const net = c.net;
  ci('d21_E', (num(S.fC)!=null&&num(S.fD)!=null) ? fmt(num(S.fD)-num(S.fC),2) : '');
  ci('d21_F', c.dryAgg!=null ? fmt(c.dryAgg,2) : '');
  ci('d21_G', c.dryAgg!=null ? fmt(net-c.dryAgg,2) : '');
  ci('d21_H', c.dryAgg!=null ? fmt(c.dryAgg/net*100,d) : '');
  ci('d21_I', c.pb!=null ? fmt(c.pb,d) : '');
  g('d21_msg').innerHTML = c.warn.map(w=>`<div class="a-warn">${w}</div>`).join('') + (c.mmNote?`<div class="a-ok">${c.mmNote}</div>`:'');
  /* رسم التدرج: محور المناخل نصف لوغاريتمي (أو 0.45 power حسب الاختيار)، والحدود على نفس المحور،
     والنقط مرتبة من الأنعم إلى الأخشن حتى يظهر منحنى التدرج المعروف. */
  const p45 = S.axis === 'p45';
  const xs = o => p45 ? Math.pow(o, 0.45) : o;
  const pts=[], loP=[], hiP=[];
  S.gradRows.forEach((r,i)=>{ const x=c.rows&&c.rows[i];
    const set=(id,t)=>{const e=g(id); if(e) e.textContent=t;};
    set('d21_c_'+i, x?(S.gradEntry==='cumulative'?x.ret:x.cum).toFixed(1):'-'); set('d21_r_'+i, x?(100-x.pass).toFixed(1):'-'); set('d21_p_'+i, x?x.pass.toFixed(1):'-');
    const l=num(r.lo), h=num(r.hi); let bad=false;
    if (x && ((l!=null && x.pass<l) || (h!=null && x.pass>h))) bad=true;
    set('d21_m_'+i, bad?'x':''); const pe=g('d21_p_'+i); if(pe) pe.classList.toggle('fail',bad);
    const op = window.D2172_OPEN(r); if (op == null || !(op > 0)) return;
    pts.push({ x:xs(op), y:x?+x.pass.toFixed(1):null, open:op });
    if (l != null) loP.push({ x:xs(op), y:l, open:op });
    if (h != null) hiP.push({ x:xs(op), y:h, open:op }); });
  [pts, loP, hiP].forEach(a => a.sort((p,q) => p.open - q.open));
  const xTicks = pts.map(p => ({ value:p.x }));
  g('d21_gmsg').innerHTML = c.gradLossPct!=null ? `<div class="a-note">مجموع المحجوز + الصينية = ${c.sum.toFixed(1)} جم، الفرق عن وزن الركام الجاف ${c.gradLossPct.toFixed(2)}%.</div>` : '';
  if (window.Chart && g('d21_chart')) { if (chart) chart.destroy();
    chart = new Chart(g('d21_chart').getContext('2d'), { type:'line', data:{ datasets:[
      {label:'% Passing', data:pts, borderColor:'#c40000', backgroundColor:'#c40000', tension:0, borderWidth:3, pointRadius:4},
      {label:'Spec Low', data:loP, borderColor:'#8a8a8a', borderDash:[6,4], pointRadius:0, borderWidth:1.5},
      {label:'Spec High', data:hiP, borderColor:'#8a8a8a', borderDash:[6,4], pointRadius:0, borderWidth:1.5} ] },
      options:{ responsive:true, maintainAspectRatio:false, animation:false, parsing:false,
        scales:{ x:{ type: p45 ? 'linear' : 'logarithmic', title:{ display:true, text: p45 ? 'فتحة المنخل (مم) أس 0.45' : 'فتحة المنخل (مم) — مقياس لوغاريتمي' },
            afterBuildTicks:(ax)=>{ ax.ticks = xTicks; },
            ticks:{ autoSkip:true, maxRotation:0, font:{ size:9 }, callback:(v)=>{ const hit = pts.find(p => Math.abs(p.x - v) < 1e-9); return hit ? String(hit.open) : ''; } } },
          y:{ min:0, max:100 } } } }); }
  const rowsOk = S.gradRows.map((r,i)=>({r,i})).filter(x=>c.rows&&c.rows[x.i]);
  g('d21_rpt').innerHTML = `<h2>Extraction Test Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Quantitative Extraction', 'D2172 14.1 Eq. 4' + (S.mm==='ash'?', 13.2.2 Eq. 1':'') + (S.mm==='vol'?', 13.4.3 and 13.4.4 Eq. 2 and 3':'') + (c.fg?', Note 11':'') + (S.prodControl?', 13.1':'') + (rowsOk.length?', gradation denominator: D5444 6.1 / 6.5':'') + (rowsOk.length>1&&S.axis==='p45'?', chart axis (0.45 power): '+AXIS_SRC:''))}
   <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Client: ${esc(S.client)||'-'}</div><div>Date sampled: ${esc(S.date)||'-'}</div><div>Date tested: ${esc(S.dateTested)||'-'}</div><div>Solvent: ${esc(S.solvent)||'-'}</div><div>Filter: ${esc(S.filterType)||'-'}</div><div>W1: ${esc(S.W1)||'-'} g</div><div>W2: ${esc(S.W2)||'-'} g</div><div>W3: ${c.agg!=null?c.agg.toFixed(2):'-'} g</div><div>W4: ${c.W4!=null?c.W4.toFixed(3):'-'} g${S.prodControl?' (production control)':''}</div><div>Mass recording: ${S.gradEntry==='cumulative'?'Cumulative retained':'Individual retained'}</div></div>
   <p><b>Binder content: ${c.pb!=null?c.pb.toFixed(d)+' %':'-'}</b></p>
   ${rowsOk.length?`<table class="a-tbl"><thead><tr><th>Sieve</th>${S.gradEntry==='cumulative'?'<th>Cumulative retained (g)</th>':''}<th>Retained (g)</th><th>% passing</th><th>Spec low</th><th>Spec high</th></tr></thead><tbody>${rowsOk.map(x=>`<tr><td>${esc(x.r.name)}</td>${S.gradEntry==='cumulative'?`<td>${x.r.ret}</td><td>${+c.rows[x.i].ret.toFixed(3)}</td>`:`<td>${x.r.ret}</td>`}<td>${c.rows[x.i].pass.toFixed(1)}</td><td>${esc(x.r.lo)}</td><td>${esc(x.r.hi)}</td></tr>`).join('')}</tbody></table>`:''}
   ${RE.sign('Tested by')}`;
  saveTab('D2172');
}
function mount(){ g('sectionD2172').innerHTML = html(); gradBody(); show(); setTimeout(() => { try { D2172.limApply(false); } catch(e){} }, 0); }
window.D2172_CALC = st => { const keep = S; S = Object.assign(blank(), st); try { fixRows(S.gradRows); return { S, c: calc() }; } finally { S = keep; } };
window.D2172_DATA = () => ({ S, K, c: calc(), num, dp: parseInt(S.dp,10) });
window.D2172 = {
  set(k,v,re){ S[k]=v; if(re) mount(); else show(); },
  sig(n,j,v){ S.sig[n][j]=v; saveTab('D2172'); },
  setEntry(v){ if (S.gradEntry===v) return;
    /* نفس منطق تبويب C136: لو الأرقام تراكمية والمجموع أكبر من وزن الركام الجاف، تُقرأ كما هي ولا تُجمع مرة ثانية */
    let den = null; try { const c = calc(); den = c && c.dryAgg > 0 ? c.dryAgg : null; } catch(e){}
    const vals = S.gradRows.map(r => num(r.ret)).filter(n => n != null);
    const sum = vals.reduce((a,b) => a+b, 0);
    let nonDec = vals.some(x => x > 0); for (let i=1; i<vals.length; i++) { if (vals[i] < vals[i-1] - 1e-9) { nonDec = false; break; } }
    const f = x => String(+x.toFixed(3));
    if (v === 'cumulative' && nonDec && den != null && sum > den * (1 + 1e-9)) { S.gradEntry = v; mount(); return; }
    if (v !== 'cumulative' && !nonDec) { S.gradEntry = v; mount(); return; }
    let acc=0, prev=0;
    S.gradRows.forEach(r=>{ const n=num(r.ret); if(n==null) return; if(v==='cumulative'){ acc+=n; r.ret=f(acc); } else { r.ret=f(n-prev); prev=n; } });
    S.gradEntry=v; mount(); },
  setSet(key){
    const set = SIEVESETS.get(key);
    if (!set) { S.sieveSet = ''; mount(); return; }
    const cur = S.gradRows.map(r => num(r.open)).filter(v => v != null);
    const same = cur.length === set.opens.length && set.opens.every(o => cur.some(c => Math.abs(c - o) < 1e-9));
    const hasData = S.gradRows.some(r => String(r.ret).trim() !== '');
    if (hasData && !same && !confirm('هتتبدل مناخل جدول التدرج بمجموعة «' + set.label + '». الأوزان على المناخل المشتركة هتفضل زي ما هي، والمناخل اللي مش في المجموعة الجديدة هتتشال بأوزانها. نكمل؟')) { mount(); return; }
    if (!same) {
      const keep = {}; S.gradRows.forEach(r => { const o = num(r.open); if (o != null) keep[o] = r; });
      S.gradRows = set.opens.map(o => { const old = keep[o]; return { name: lbl(o), open: String(o), ret: old ? old.ret : '', lo:'', hi:'', tol:'' }; });
    }
    S.sieveSet = key;
    S.limKey = null;
    mount();
    try { D2172.limApply(false); } catch(e){}
  },
  addRow(){ S.sieveSet=''; S.gradRows.push({name:'',open:'',ret:'',lo:'',hi:'',tol:''}); gradBody(); show(); },
  del(i){ S.sieveSet=''; const r=S.gradRows[i]; if ((r.ret!==''||r.lo!==''||r.hi!=='') && !confirm('الصف فيه بيانات. متأكد من حذفه؟')) return; S.gradRows.splice(i,1); gradBody(); show(); },
  row(i,k,v){ if(k==='open'){ S.sieveSet=''; v=cleanNum(v); S.gradRows[i].name=lbl(v); } S.gradRows[i][k]=v; show(); },
  limApply(force){ const L = window.DESIGN_LIMITS && DESIGN_LIMITS(); const el = g('d21_limname');
    if (!L) { if (el) el.textContent = 'لم يُحدَّد نوع الخلطة في التدرج المجمع'; if (force) alert('اختر نوع الخلطة والحدود من تبويب التدرج المجمع أولًا.'); return; }
    if (el) el.textContent = L.name;
    if (!force && S.limKey === L.key) return;
    const kk = v => { const x = parseFloat(v); return isNaN(x) ? null : String(x); };
    S.gradRows.forEach(r => { const k = kk(r.open); const lm = k != null ? L.rows[k] : null; r.lo = lm && lm.lo != null ? String(lm.lo) : ''; r.hi = lm && lm.hi != null ? String(lm.hi) : ''; });
    S.limKey = L.key; gradBody(); show(); },
  preset(v){ S.preset=v; if(!v) return;
    const gi=(getProfile().gradings||{items:{}}).items[v.slice(2)]; if(!gi) return;
    S.gradRows = gi.rows.map(x=>({name:lbl(x.sieve), open:String(x.sieve), ret:'', lo:x.spec&&x.spec[0]!=null?String(x.spec[0]):'', hi:x.spec&&x.spec[1]!=null?String(x.spec[1]):'', tol:''}));
    S.sieveSet=v; mount(); }
};
TAB_HOOKS.D2172 = {
  onShow(){ if(!g('d21_res')) mount(); D2172.limApply(false); },
  onProfile(){ if(g('d21_res')) show(); },
  getState(){ return JSON.parse(JSON.stringify(S)); },
  setState(s){ S = Object.assign(blank(), s); fixRows(S.gradRows); mount(); },
  reset(){ S = blank(); mount(); },
  isDone(){ return calc().pb != null; },
  demo(){ /* أرقام توضيحية فقط */
    S = Object.assign(blank(), { project:'Demo example (not an actual result)', sample:'Example', date:new Date().toISOString().slice(0,10), W1:'1200', W2:'0', W3:'1138', W4:'2', mm:'direct', filterGain:'0', gradRows:blankRows().map(r=>Object.assign(r,{'#4':{ret:'500'},'#8':{ret:'200'},'#50':{ret:'250'},'#200':{ret:'140'}}[r.name]||{})), pan:'50' }); mount(); }
};
})();
