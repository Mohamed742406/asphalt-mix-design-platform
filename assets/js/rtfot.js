/* تبويب RTFOT: ASTM D2872-12ε1 (فرن الفيلم الرقيق الدوار). تخطيط القديم (جدول معلومات، جدول اختبار بحرف ووحدة وخانة، ظروف، ملاحظات، توقيعات).
   كل رقم هنا من نص D2872-12ε1 ورقم البند بجانبه. لا شارة نجاح/فشل: المواصفة لا تحدد حد قبول. */
(function(){
const K = {
  edition: 'ASTM D2872-12ε1',
  req: [
    ['temp','درجة حرارة الاختبار (°C)','163 ± 0.5','8.4'],
    ['dur','مدة الاختبار (دقيقة)','85','8.4'],
    ['air','تدفق الهواء (مل/د)','4000 ± 200','8.4'],
    ['rot','سرعة دوران الحامل (لفة/د)','15 ± 0.2','8.4'],
    ['cool','زمن التبريد قبل وزن الأوعية (دقيقة)','60 إلى 180','8.7'] ],
  sample: { nominal:35, tol:0.5, src:'8.2' },
  report: { dp:3, src:'9.2' },
  prec: { src:'10.2', text:'1S = 0.013 − 0.070·X عند X ≤ −0.1%، و1S = 0.020 عند X > −0.1%' }
};
const blank = () => ({ project:'', client:'', loc:'', material:'', sample:'', dateTested:'', date:'', ref:'', tester:'', reportNo:'', specNo:'',
  e1:['',''], b1:['',''], a1:['',''], act:{temp:'',dur:'',air:'',rot:'',cool:''}, bal:'', notes:'', sig:{t:['','',''],r:['','',''],a:['','','']} });
let S = blank(); const g = id => document.getElementById(id);
const IN = (k,extra) => `<input ${extra||''} value="${esc(S[k])}" oninput="RTFOT.set('${k}',this.value)">`;
const cell = (k,i) => `<input type="number" step="any" value="${esc(S[k][i])}" oninput="RTFOT.arr('${k}',${i},this.value)">`;
function calc(){
  const o = { c:[null,null], warn:[] };
  [0,1].forEach(i=>{
    const e=num(S.e1[i]), b=num(S.b1[i]), a=num(S.a1[i]);
    if (e==null||b==null) return;
    const m0=b-e; const c={m0};
    if (m0<=0) { o.warn.push('الوعاء '+(i+1)+': كتلة العينة قبل الاختبار يجب أن تكون أكبر من صفر.'); return; }
    if (Math.abs(m0-K.sample.nominal) > K.sample.tol + 1e-9) o.warn.push('الوعاء '+(i+1)+': كتلة العينة '+m0.toFixed(3)+' جم خارج '+K.sample.nominal+' ± '+K.sample.tol+' جم (بند '+K.sample.src+').');
    if (a!=null){ c.m1=a-e; c.chg=(c.m1-m0)/m0*100; }
    o.c[i]=c;
  });
  const ch=o.c.map(c=>c&&c.chg!=null?c.chg:null);
  if (ch[0]!=null&&ch[1]!=null){ o.avg=(ch[0]+ch[1])/2; o.diff=Math.abs(ch[0]-ch[1]); }
  else if (ch.filter(x=>x!=null).length) o.warn.push('تغير الكتلة يُحسب كمتوسط وعاءين منفصلين (بند 8.3.2): أدخل بيانات الوعاءين.');
  if (o.avg!=null) { const X=o.avg; o.s1 = X<=-0.1 ? 0.013-0.070*X : 0.020; }
  return o;
}
const trow = (l,u,a,b) => `<tr><td class="label">${l}</td><td class="unit">${u}</td><td class="val">${a}</td><td class="val">${b}</td></tr>`;
const RO = id => `<input id="${id}" class="readonly" readonly>`;
function html(){
  const sg = (r,n) => `<div class="sig-cell"><div class="sig-role">${r}</div><input class="sig-name-input" placeholder="الاسم" value="${esc(S.sig[n][0])}" oninput="RTFOT.sig('${n}',0,this.value)"><div class="sig-sub-row"><input placeholder="التوقيع" value="${esc(S.sig[n][1])}" oninput="RTFOT.sig('${n}',1,this.value)"><input dir="ltr" placeholder="YYYY-MM-DD" value="${esc(S.sig[n][2])}" oninput="RTFOT.sig('${n}',2,this.value)"></div></div>`;
  return tabBar('RTFOT','RTFOT D2872 — حفظ / استيراد') + `<div class="lg no-palette">
  <h1><span class="test-report-label">تقرير اختبار</span>تأثير الحرارة والهواء على فيلم متحرك من الأسفلت — فرن الفيلم الرقيق الدوار (RTFOT)<span class="sub">(${K.edition})</span></h1>
  <table class="info-table">
   <tr><td>المشروع</td><td>${IN('project')}</td><td>تاريخ أخذ العينة</td><td>${IN('date','dir="ltr" placeholder="YYYY-MM-DD"')}</td></tr>
   <tr><td>العميل</td><td>${IN('client')}</td><td>المرجع</td><td>${IN('ref')}</td></tr>
   <tr><td>الموقع</td><td>${IN('loc')}</td><td>الفاحص</td><td>${IN('tester')}</td></tr>
   <tr><td>الخامة</td><td>${IN('material')}</td><td>رقم العينة</td><td>${IN('sample')}</td></tr>
   <tr><td>تاريخ الاختبار</td><td>${IN('dateTested','dir="ltr" placeholder="YYYY-MM-DD"')}</td><td>رقم التقرير</td><td>${IN('reportNo')}</td></tr>
   <tr><td>رقم المواصفة</td><td colspan="3">${IN('specNo')}</td></tr></table>
  <h2>اختبار تغير الكتلة</h2>
  <table class="ext-table"><thead><tr><th>البند</th><th>الوحدة</th><th>الوعاء 1</th><th>الوعاء 2</th></tr></thead>
   ${trow('A . كتلة الوعاء الفارغ <span class="a-src">8.3.2</span>','gm',cell('e1',0),cell('e1',1))}
   ${trow('B . كتلة الوعاء + العينة قبل الاختبار','gm',cell('b1',0),cell('b1',1))}
   ${trow('C . كتلة العينة الأصلية &nbsp;(B-A) <span class="a-src"><bdi dir="ltr">'+K.sample.nominal+' ± '+K.sample.tol+' g</bdi> '+K.sample.src+'</span>','gm',RO('rt_c0'),RO('rt_c1'))}
   ${trow('D . كتلة الوعاء + المتبقي بعد الاختبار <span class="a-src">8.7</span>','gm',cell('a1',0),cell('a1',1))}
   ${trow('E . كتلة المتبقي &nbsp;(D-A)','gm',RO('rt_e0'),RO('rt_e1'))}
   ${trow('F . تغير الكتلة &nbsp;((E-C)/C x 100)','%',RO('rt_f0'),RO('rt_f1'))}
  </table>
  <table class="ext-table" style="margin-top:8px"><tr><td class="label">G . متوسط تغير الكتلة (الوعاءين) <span class="a-src">${K.report.src}: بأقرب 0.001%، الفقد بإشارة سالبة</span></td><td class="unit">%</td><td class="val">${RO('rt_avg')}</td></tr>
   <tr><td class="label">H . الانحراف المعياري لمشغل واحد 1S <span class="a-src">${K.prec.src}: <bdi dir="ltr">${K.prec.text}</bdi></span></td><td class="unit">%</td><td class="val">${RO('rt_s1')}</td></tr></table>
  <div id="rt_msg"></div>
  <div class="two-col-section">
   <div class="col-box"><h2>3. ظروف الاختبار</h2><table class="grad-table"><thead><tr><th>البند</th><th>المتطلب</th><th>البند</th><th>الفعلي</th></tr></thead><tbody>
    ${K.req.map(([k,l,r,c])=>`<tr><td>${l}</td><td dir="ltr">${r}</td><td>${c}</td><td><input value="${esc(S.act[k])}" oninput="RTFOT.act('${k}',this.value)"></td></tr>`).join('')}
    <tr><td>دقة الميزان</td><td dir="ltr">0.001 g</td><td>8.7</td><td><input value="${esc(S.bal)}" oninput="RTFOT.set('bal',this.value)"></td></tr></tbody></table></div>
   <div class="col-box"><h2>4. ملاحظات</h2><textarea class="notes-box" rows="9" oninput="RTFOT.set('notes',this.value)">${esc(S.notes)}</textarea></div></div>
  <div class="signature-box">${sg('الفاحص','t')}${sg('روجع بواسطة','r')}${sg('اعتمد بواسطة','a')}</div></div>
  <div class="report-sheet" id="rt_rpt"></div>`;
}
const ci=(id,v)=>{const e=g(id); if(e) e.value=v;};
const f=(v,d)=>v==null?'':v.toFixed(d);
function show(){
  const c=calc();
  [0,1].forEach(i=>{ const x=c.c[i]; ci('rt_c'+i,x?f(x.m0,3):''); ci('rt_e'+i,x&&x.m1!=null?f(x.m1,3):''); ci('rt_f'+i,x&&x.chg!=null?f(x.chg,3):''); });
  ci('rt_avg',c.avg!=null?f(c.avg,K.report.dp):''); ci('rt_s1',c.s1!=null?f(c.s1,3):'');
  g('rt_msg').innerHTML=c.warn.map(w=>`<div class="a-warn">${w}</div>`).join('');
  g('rt_rpt').innerHTML=`<h2>RTFOT Test Report — ${esc(S.sample)||'-'}</h2>
   ${RE.trio(K.edition+' — Effect of Heat and Air on a Moving Film of Asphalt (RTFOT)','D2872 8.2, 8.3.2, 8.4, 8.7, 9.2, 10.2')}
   <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Client: ${esc(S.client)||'-'}</div><div>Date tested: ${esc(S.dateTested)||'-'}</div><div>Material: ${esc(S.material)||'-'}</div></div>
   <table class="a-tbl"><thead><tr><th></th><th>Container 1</th><th>Container 2</th></tr></thead><tbody>
   <tr><td>Original sample mass (g)</td><td>${c.c[0]?f(c.c[0].m0,3):'-'}</td><td>${c.c[1]?f(c.c[1].m0,3):'-'}</td></tr>
   <tr><td>Residue mass (g)</td><td>${c.c[0]&&c.c[0].m1!=null?f(c.c[0].m1,3):'-'}</td><td>${c.c[1]&&c.c[1].m1!=null?f(c.c[1].m1,3):'-'}</td></tr>
   <tr><td>Mass change (%)</td><td>${c.c[0]&&c.c[0].chg!=null?f(c.c[0].chg,3):'-'}</td><td>${c.c[1]&&c.c[1].chg!=null?f(c.c[1].chg,3):'-'}</td></tr></tbody></table>
   <p><b>Average mass change: ${c.avg!=null?f(c.avg,K.report.dp)+' %':'-'}</b> (loss reported as negative, D2872 9.2)</p>
   ${RE.sign('Tested by')}`;
  saveTab('RTFOT');
}
function mount(){ g('sectionRTFOT').innerHTML=html(); show(); }
window.RTFOT={
  set(k,v){S[k]=v;show();}, arr(k,i,v){S[k][i]=v;show();}, act(k,v){S.act[k]=v;saveTab('RTFOT');}, sig(n,j,v){S.sig[n][j]=v;saveTab('RTFOT');}
};
TAB_HOOKS.RTFOT={
  onShow(){ if(!g('rt_msg')) mount(); }, onProfile(){ if(g('rt_msg')) show(); },
  getState(){ return JSON.parse(JSON.stringify(S)); }, setState(s){ S=Object.assign(blank(),s); mount(); }, reset(){ S=blank(); mount(); },
  isDone(){ return calc().avg!=null; },
  demo(){ S=Object.assign(blank(),{ project:'Demo example (not an actual result)', sample:'Example', date:new Date().toISOString().slice(0,10), e1:['110.000','111.000'], b1:['145.000','146.100'], a1:['144.900','146.000'] }); mount(); }
};
})();
