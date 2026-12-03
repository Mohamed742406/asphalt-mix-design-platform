/* تبويب الاستخلاص — ASTM D2172/D2172M-17 + تدرج الركام المستخلص (مقام D5444) */
(function(){
const K = window.ASPH_D2172;
const blank = () => ({ project:'', sample:'', date:'', tester:'', nmas:'', W1:'', W2:'', W3:'', filterGain:'', W4:'', mm:'direct', G:'', aV1:'', aV2:'', vV2:'', vM1:'', vM2:'', vG1:'', vG2:'', vG3:'', prodControl:false,
  solvent:'', method:'A', filterType:'', dp:'2', gradRows:[], pan:'' });
let S = blank();
const g = id => document.getElementById(id);
const sorted = () => S.gradRows.map((r,i)=>({r,i})).filter(x=>num(x.r.open)!=null).sort((a,b)=>num(b.r.open)-num(a.r.open));

function calc(){
  const o = { warn:[], ok:[] };
  const W1=num(S.W1), W2=num(S.W2)||0, W3=num(S.W3), fg=num(S.filterGain)||0;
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
  o.W4 = W4; o.agg = W3; o.dryAgg = W3 + W4;
  o.pb = (net - o.dryAgg) / net * 100;
  if (o.pb < 0) o.warn.push('نسبة البيتومين سالبة: راجع الكتل المدخلة.');
  if (S.nmas!=='' && K.minSampleKg.nmasMm[S.nmas]!=null && W1 < K.minSampleKg.nmasMm[S.nmas]*1000) o.warn.push(`العينة أقل من ${K.minSampleKg.nmasMm[S.nmas]} كجم للحجم الاسمي ${S.nmas} مم (${K.minSampleKg.src}).`);
  // التدرج بعد الاستخلاص
  const rs = sorted(); let cum = 0; o.rows = {}; let sum = 0;
  rs.forEach(({r,i}) => { const v = num(r.ret); if (v==null) return; cum += v; sum += v; o.rows[i] = { ret:v, cum, pass: 100 - cum/o.dryAgg*100, pct: v/o.dryAgg*100 }; });
  const pan = num(S.pan)||0; o.sum = sum + pan;
  if (rs.length) { o.gradLossPct = (o.dryAgg - o.sum)/o.dryAgg*100; }
  return o;
}
const dp = () => parseInt(S.dp,10);
function html(){
  return tabBar('D2172','الاستخلاص بالمذيب D2172 — حفظ / استيراد') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">محتوى البيتومين بالاستخلاص — Quantitative Extraction of Asphalt Binder</h2>
   <p class="text-gray-600">${K.edition} | ${K.eq4.text} (${K.eq4.src})</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid">
   ${f('project','المشروع')}${f('sample','رقم العينة')}${f('date','التاريخ','date')}${f('tester','فحص بواسطة')}
   <div><label>الحجم الاسمي الأقصى (مم) <span class="a-src">${K.minSampleKg.src}</span></label><select onchange="D2172.set('nmas',this.value)"><option value="">-</option>${Object.keys(K.minSampleKg.nmasMm).map(k=>`<option${S.nmas===k?' selected':''}>${k}</option>`).join('')}</select></div>
   ${f('method','طريقة الاستخلاص (نص حر)')}${f('solvent','المذيب')}${f('filterType','نوع الفلتر')}
   <div><label>W1: كتلة العينة (جم)</label><input type="number" step="any" id="d21_W1" value="${esc(S.W1)}" oninput="D2172.set('W1',this.value)"></div>
   <div><label>W2: كتلة الماء / الرطوبة (جم) <span class="a-src">8.2</span></label><input type="number" step="any" value="${esc(S.W2)}" oninput="D2172.set('W2',this.value)"></div>
   <div><label>W3: الركام المستخلص (جم)</label><input type="number" step="any" value="${esc(S.W3)}" oninput="D2172.set('W3',this.value)"></div>
   <div><label>طريقة تحديد معدن المستخلص W4 <span class="a-src">القسم 13</span></label><select onchange="D2172.set('mm',this.value,true)"><option value="direct"${S.mm==='direct'?' selected':''}>إدخال W4 مباشرة</option><option value="ash"${S.mm==='ash'?' selected':''}>الرماد (13.2)</option><option value="vol"${S.mm==='vol'?' selected':''}>حجمية (13.4)</option></select></div>
   ${S.mm==='direct'?`<div><label>W4: معدن المستخلص (جم)</label><input type="number" step="any" value="${esc(S.W4)}" oninput="D2172.set('W4',this.value)"></div>`:''}
   ${S.mm==='ash'?`${nf('G','G: كتلة الرماد في الجزء المأخوذ (جم)')}${nf('aV1','V1: الحجم الكلي للمستخلص (مل)')}${nf('aV2','V2: الحجم بعد سحب الجزء (مل)')}`:''}
   ${S.mm==='vol'?Object.entries({vV2:'V2: حجم الدورق (مل)',vM1:'M1: كتلة محتويات الدورق (جم)',vM2:'M2: كتلة الأسفلت والدقائق = كتلة العينة − الركام المستخلص (جم)',vG1:'G1: وزن نوعي للمذيب (D2111)',vG2:'G2: وزن نوعي للدقائق (C128)',vG3:'G3: وزن نوعي للأسفلت (D70)'}).map(([k,l])=>nf(k,l)).join(''):''}
   <div><label>زيادة كتلة حلقة الفلتر (جم) <span class="a-src">${K.filterNote.src}: تضاف إلى W4</span></label><input type="number" step="any" value="${esc(S.filterGain)}" oninput="D2172.set('filterGain',this.value)"></div>
   <div><label>تحكم إنتاج بدون تصحيح معدن <span class="a-src">${K.productionControl.src}</span></label><select onchange="D2172.set('prodControl',this.value==='1',true)"><option value="0">لا</option><option value="1"${S.prodControl?' selected':''}>نعم</option></select></div>
   <div><label>عدد المنازل العشرية للنتيجة <span class="a-nosrc">D2172 لا ينص على تقريب: مدخل مستخدم</span></label><select onchange="D2172.set('dp',this.value)">${[1,2,3].map(n=>`<option${String(n)===S.dp?' selected':''}>${n}</option>`).join('')}</select></div>
  </div></div>
  <div id="d21_res" class="section-card p-6 mb-6"></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">تدرج الركام المستخلص</h3>
   <div class="a-demo">المقام = W3 + W4 (وزن الركام الجاف بدون البيتومين، W4 بما فيه زيادة الفلتر) حسب ${K.gradDenominator.src}.</div>
   <div class="no-print flex gap-2 my-2"><button class="tb-btn" onclick="D2172.addRow()">+ منخل</button></div>
   <div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>المنخل</th><th>الفتحة (مم)</th><th>المحجوز (جم)</th><th>% محجوز</th><th>% مار</th><th class="no-print"></th></tr></thead><tbody id="d21_gb"></tbody></table></div>
   <div class="grid md:grid-cols-4 gap-3 mt-2"><div><label class="a-note">المتبقي في الصينية (جم)</label><input class="input-field w-full border-2 rounded-lg px-2 py-1" type="number" step="any" value="${esc(S.pan)}" oninput="D2172.set('pan',this.value)"></div></div>
   <div id="d21_gmsg"></div></div>
  <div class="report-sheet" id="d21_rpt"></div>`;
}
function nf(k,l){ return `<div><label>${l}</label><input type="number" step="any" value="${esc(S[k])}" oninput="D2172.set('${k}',this.value)"></div>`; }
function f(k,l,t){ return `<div><label>${l}</label><input type="${t||'text'}" value="${esc(S[k])}" oninput="D2172.set('${k}',this.value)"></div>`; }
function gradBody(){
  g('d21_gb').innerHTML = S.gradRows.map((r,i)=>`<tr><td><input value="${esc(r.name)}" oninput="D2172.row(${i},'name',this.value)"></td><td><input type="number" step="any" value="${esc(r.open)}" oninput="D2172.row(${i},'open',this.value)"></td><td><input type="number" step="any" value="${esc(r.ret)}" oninput="D2172.row(${i},'ret',this.value)"></td><td class="calc" id="d21_p_${i}">-</td><td class="calc" id="d21_s_${i}">-</td><td class="no-print"><button class="tb-btn warn" onclick="D2172.del(${i})">×</button></td></tr>`).join('') || '<tr><td colspan="6" class="a-note">لا مناخل.</td></tr>';
}
function show(){
  const c = calc(), d = dp();
  g('d21_res').innerHTML = `<h3 class="text-lg font-bold mb-2">النتيجة</h3>` + c.warn.map(w=>`<div class="a-warn">${w}</div>`).join('') +
   (c.mmNote?`<div class="a-ok">${c.mmNote}</div>`:'') + (c.pb!=null ? `<div class="a-grid"><div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">محتوى البيتومين % (${K.eq4.src})</div><div style="font-weight:800;font-size:1.3rem">${c.pb.toFixed(d)}</div></div>
   <div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">وزن الركام الجاف W3+W4 (جم)</div><div style="font-weight:800;font-size:1.3rem">${c.dryAgg.toFixed(2)}</div></div></div>` : '');
  S.gradRows.forEach((r,i)=>{ const x=c.rows&&c.rows[i]; const p=g('d21_p_'+i), s=g('d21_s_'+i); if(p) p.textContent = x?x.pct.toFixed(1):'-'; if(s) s.textContent = x?x.pass.toFixed(1):'-'; });
  let gm=''; if (c.gradLossPct!=null) gm = `<div class="a-note">مجموع المحجوز + الصينية = ${c.sum.toFixed(1)} جم، الفرق عن وزن الركام الجاف ${c.gradLossPct.toFixed(2)}%.</div>`;
  g('d21_gmsg').innerHTML = gm;
  const p = getProfile();
  g('d21_rpt').innerHTML = `<h2>Extraction Test Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition + ' — Quantitative Extraction', 'D2172 14.1 Eq. 4' + (S.mm==='ash'?', 13.2.2 Eq. 1':'') + (S.mm==='vol'?', 13.4.3 and 13.4.4 Eq. 2 and 3':'') + (S.filterGain?', Note 11':'') + (S.prodControl?', 13.1':'') + (c.rows&&Object.keys(c.rows).length?', gradation denominator: D5444 6.1 / 6.5':''))}
   <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Date: ${esc(S.date)||'-'}</div><div>Solvent: ${esc(S.solvent)||'-'}</div><div>Filter: ${esc(S.filterType)||'-'}</div><div>W1: ${esc(S.W1)||'-'} g</div><div>W2: ${esc(S.W2)||'-'} g</div><div>W3: ${c.agg!=null?c.agg.toFixed(2):'-'} g</div><div>W4: ${c.W4!=null?c.W4.toFixed(3):'-'} g${S.prodControl?' (production control)':''}</div></div>
   <p><b>Binder content: ${c.pb!=null?c.pb.toFixed(d)+' %':'-'}</b></p>
   ${sorted().filter(x=>c.rows&&c.rows[x.i]).length?`<table class="a-tbl"><thead><tr><th>Sieve</th><th>Opening (mm)</th><th>Retained (g)</th><th>% passing</th></tr></thead><tbody>${sorted().filter(x=>c.rows&&c.rows[x.i]).map(x=>`<tr><td>${esc(x.r.name)}</td><td>${esc(x.r.open)}</td><td>${x.r.ret}</td><td>${c.rows[x.i].pass.toFixed(1)}</td></tr>`).join('')}</tbody></table>`:''}
   ${RE.sign('Tested by')}`;
  saveTab('D2172');
}
function mount(){ g('sectionD2172').innerHTML = html(); gradBody(); show(); }
window.D2172 = {
  set(k,v,re){ S[k]=v; if(re) mount(); else show(); },
  addRow(){ S.gradRows.push({name:'',open:'',ret:''}); gradBody(); show(); },
  del(i){ S.gradRows.splice(i,1); gradBody(); show(); },
  row(i,k,v){ S.gradRows[i][k]=v; show(); }
};
TAB_HOOKS.D2172 = {
  onShow(){ if(!g('d21_res')) mount(); },
  onProfile(){ if(g('d21_res')) show(); },
  getState(){ return JSON.parse(JSON.stringify(S)); },
  setState(s){ S = Object.assign(blank(), s); mount(); },
  reset(){ S = blank(); mount(); },
  isDone(){ return calc().pb != null; },
  demo(){ /* أرقام توضيحية فقط */
    S = Object.assign(blank(), { project:'Demo example (not an actual result)', sample:'Example', date:new Date().toISOString().slice(0,10), W1:'1200', W2:'0', W3:'1138', W4:'2', mm:'direct', filterGain:'0', gradRows:[
      {name:'#4',open:'4.75',ret:'500'},{name:'#10',open:'2',ret:'200'},{name:'#40',open:'0.425',ret:'250'},{name:'#200',open:'0.075',ret:'140'}], pan:'50' }); mount(); }
};
})();
