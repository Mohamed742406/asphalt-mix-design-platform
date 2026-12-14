/* تبويب 1: التحليل المنخلي للركام — ASTM C136/C136M-25 (ثوابت من assets/data/c136.js) */
(function(){
const K = window.ASPH_C136;
let S = { project:'', source:'', date:'', tester:'', sieves:[], materials:[], sieveSet:'' };
let charts = {};
const TYPES = { fine:'ركام ناعم', coarse:'ركام خشن', combined:'تدرج مخلوط / مجمّع' };

/* الفتحة (مم) هي البيان الوحيد للمنخل؛ الاسم يتولد منها (37.5 mm أو 600 µm) ولا يُدخل يدويا */
const cleanNum = v => String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 0x660).replace(/[\u06F0-\u06F9]/g, d => d.charCodeAt(0) - 0x6F0).replace(/[٫,]/g, '.').replace(/[^0-9.]/g, '');
const lbl = o => { const n = parseFloat(o); if (!(n > 0)) return ''; return n < 1 ? (+(n * 1000).toPrecision(6)) + ' µm' : (+n.toPrecision(6)) + ' mm'; };
/* عرض الكتل: رقمين عشريين بلا كسور عائمة (الحساب الداخلي يبقى كامل الدقة) */
const r2 = v => (v == null || !isFinite(v)) ? '-' : String(+Number(v).toFixed(2));
/* هل سلسلة الأرقام لا تنازلية؟ (شكل القراءة التراكمية) */
const nonDec = a => { for (let i = 1; i < a.length; i++) { if (a[i] < a[i - 1] - 1e-9) return false; } return a.some(v => v > 0); };
const fixNames = L => (L||[]).forEach(r => { if ((r.open == null || r.open === '') && r.name) { const f = (K.sieves.names||[]).find(x => String(x[0]).trim() === String(r.name).trim()); if (f) r.open = f[1]; } if (r.open != null && r.open !== '') r.name = lbl(r.open) || r.name; });
function newRow(name, open){ return { name: lbl(open) || '', open: open==null?'':open, ret:'', area:'' }; }
function newMat(n){ return { name: n||('خامة '+(S.materials.length+1)), type:'fine', nmas:'', entry:'individual', A:'', B:'', pan:'', wash:false,
  sieving:'mechanical', ovenC:'', balanceRead:'', adequacy:false, limitSrc:'none', rows:[], manual:{} }; }

function sortedRows(m){ return m.rows.map((r,i)=>({r,i})).filter(x=>num(x.r.open)!=null).sort((a,b)=>num(b.r.open)-num(a.r.open)); }

/* تحويل القيم المُدخلة عند تغيير طريقة التسجيل ليبقى الناتج نفسه.
   حالة خاصة: لو الأرقام مُدخلة تراكميًا والمستخدم كان على وضع «على كل منخل»، فمجموعها يزيد عن كتلة العينة A
   (مستحيل كأوزان فردية). في هذه الحالة تُقرأ كما هي ولا تُجمع مرة ثانية، وهو سبب ظهور محجوز أكبر من 100% ومار سالب. */
function convEntry(m, to){
  const rs = sortedRows(m), vals = rs.map(({r}) => num(r.ret)).filter(v => v != null);
  const A = num(m.A), sum = vals.reduce((a, b) => a + b, 0), f = x => String(+x.toFixed(3));
  m.entryNote = '';
  if (!vals.length) return;
  if (to === 'cumulative') {
    if (nonDec(vals) && A > 0 && sum > A * (1 + 1e-9)) { m.entryNote = 'cum'; return; }
    let acc = 0; rs.forEach(({r}) => { const v = num(r.ret); if (v == null) return; acc += v; r.ret = f(acc); });
    return;
  }
  if (!nonDec(vals)) { m.entryNote = 'ind'; return; }
  let prev = 0; rs.forEach(({r}) => { const v = num(r.ret); if (v == null) return; r.ret = f(v - prev); prev = v; });
}
function calcMat(m){
  const A = num(m.A), Bm = m.wash ? num(m.B) : A, pan = num(m.pan) || 0;
  const out = { rows:{}, warn:[], ok:[] };
  if (!(A > 0)) { out.warn.push('أدخل كتلة العينة الجافة الأصلية.'); return out; }
  const rs = sortedRows(m);
  let cum = 0, prevCumIn = 0, sumRet = 0;
  rs.forEach(({r,i}) => {
    let ind;
    if (m.entry === 'cumulative') { const c = num(r.ret); ind = c==null ? null : c - prevCumIn; if (c!=null){ if (c < prevCumIn - 1e-9) out.warn.push(`المنخل ${esc(r.name||r.open)}: التراكمي أقل من المنخل الأخشن.`); prevCumIn = c; } }
    else ind = num(r.ret);
    if (ind == null) { out.rows[i] = null; return; }
    cum += ind; sumRet += ind;
    out.rows[i] = { ind, cum, pctRet: ind/A*100, cumPct: cum/A*100, pass: 100 - cum/A*100 };
  });
  // اتساق طريقة التسجيل: المحجوز لا يزيد عن كتلة العينة
  if (m.entry === 'cumulative') {
    if (prevCumIn > A + 1e-6) out.warn.push(`المحجوز التراكمي الأخير ${r2(prevCumIn)} جم أكبر من كتلة العينة ${r2(A)} جم — راجع الأرقام.`);
  } else if (sumRet > A + 1e-6) {
    out.warn.push(`مجموع المحجوز ${r2(sumRet)} جم أكبر من كتلة العينة ${r2(A)} جم — يبدو أن الأرقام مُدخلة تراكميًا. اضغط «المحجوز التراكمي».`);
  }
  // 8.7 فقد التنخيل: على كتلة العينة المنخّلة (بعد الغسيل إن وُجد)
  if (Bm > 0) {
    const total = sumRet + pan;
    const lossPct = (Bm - total) / Bm * 100;
    out.loss = lossPct; out.total = total;
    if (Math.abs(lossPct) > K.lossLimitPct.value) out.warn.push(`فرق الكتلة بعد التنخيل ${lossPct.toFixed(2)}% أكبر من ${K.lossLimitPct.value}% — لا تستخدم النتائج للقبول (C136 ${K.lossLimitPct.src}).`);
    else out.ok.push(`فحص الفقد ${lossPct.toFixed(2)}% ضمن ${K.lossLimitPct.value}% (${K.lossLimitPct.src}).`);
  } else if (m.wash) out.warn.push('أدخل كتلة العينة الجافة بعد الغسيل (C117).');
  // 7.3 / 7.4 كتلة العينة الدنيا
  if (m.type === 'fine' && A < K.minFineSampleG.value) out.warn.push(`عينة الناعم أقل من ${K.minFineSampleG.value} جم (${K.minFineSampleG.src}).`);
  if (m.type === 'coarse' && m.nmas !== '') { const min = K.minCoarseSampleKg.nmasMm[m.nmas]; if (min != null && A < min*1000) out.warn.push(`عينة الخشن أقل من ${min} كجم للحجم الاسمي ${m.nmas} مم (${K.minCoarseSampleKg.src}).`); }
  // 6.1 قراءة الميزان
  const bal = m.type === 'coarse' ? K.balance.coarse : K.balance.fine;
  out.balReq = Math.max(bal.g, A * bal.pct / 100); out.balSrc = bal.src;
  const br = num(m.balanceRead); if (br != null && br > out.balReq + 1e-9) out.warn.push(`قراءة الميزان ${br} جم أكبر من المطلوب ${out.balReq.toFixed(2)} جم (${bal.src}).`);
  const oc = num(m.ovenC); if (oc != null && Math.abs(oc - K.dryTempC.value) > K.dryTempC.tol) out.warn.push(`حرارة التجفيف خارج ${K.dryTempC.value}±${K.dryTempC.tol}°م (${K.dryTempC.src}).`);
  // 8.3 حمل المنخل
  out.load = {};
  rs.forEach(({r,i}) => { const o = num(r.open), a = num(r.area), x = out.rows[i];
    if (o==null || a==null || !x) return;
    const limG = (o < K.sieveLoad.belowMm ? K.sieveLoad.fineKgPerM2 : K.sieveLoad.coarseFactor * o) * a * 1000;
    out.load[i] = limG; if (x.ind > limG) out.warn.push(`المنخل ${esc(r.name||r.open)}: المحجوز ${x.ind} جم أكبر من حد الحمل ${limG.toFixed(0)} جم (${K.sieveLoad.src}).`); });
  // 9.2 معامل النعومة
  const need = K.fmSieves.mm, have = need.map(o => rs.find(x => Math.abs(num(x.r.open)-o) < 1e-9));
  if (m.type !== 'coarse') {
    if (have.every(h => h && out.rows[h.i])) { let s = 0;
      rs.forEach(({r,i}) => { const o = num(r.open); if (out.rows[i] && (need.includes(o) || (o>37.5 && [75,150].includes(o)))) s += out.rows[i].cumPct; });
      out.fm = s/100; } else out.fmMissing = true;
  }
  return out;
}
function fmtPass(v, open){ if (v == null) return '-';
  const R = K.rounding; if (Math.abs(open-0.075)<1e-9 && v < R.passing75BelowPct) return v.toFixed(R.passing75Dp);
  return String(Math.round(v)); }

/* ============ الواجهة ============ */
function html(){
  return tabBar('C136','التحليل المنخلي للركام — حفظ / استيراد') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">التحليل المنخلي للركام — Sieve Analysis of Fine and Coarse Aggregates</h2>
   <p class="text-gray-600">${K.edition} | الحسابات الداخلية بدون تقريب، والتقريب في العرض فقط حسب المواصفة.</p></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-3">بيانات العينة</h3>
   <div class="a-grid">
    <div><label>المشروع</label><input id="c136_project" oninput="C136.top('project',this.value)"></div>
    <div><label>المصدر / المحجر</label><input id="c136_source" oninput="C136.top('source',this.value)"></div>
    <div><label>تاريخ الاختبار</label><input type="date" id="c136_date" oninput="C136.top('date',this.value)"></div>
    <div><label>فحص بواسطة</label><input id="c136_tester" oninput="C136.top('tester',this.value)"></div></div></div>
  <div class="section-card p-6 mb-6"><h3 class="text-lg font-bold mb-2">1. قائمة المناخل (موحّدة لكل الخامات)</h3>
   <p class="a-note">اختر مجموعة المناخل فتتملا أرقام المناخل وحدها، وتكتب الأوزان فقط. وأيضًا يمكنك إضافة منخل أو حذفه يدويًا، فيتطبق على جدول كل خامة تلقائيًا ليبقى الترتيب موحّدًا.</p>
   <div class="no-print" style="margin-bottom:10px"><label style="display:block;font-weight:700;margin-bottom:4px">مجموعة المناخل</label>
    <select id="c136_sieveset" onchange="C136.setSet(this.value)" style="width:100%;max-width:560px">${SIEVESETS.selectHtml(S.sieveSet)}</select>
    <div class="a-note" id="c136_setnote">${SIEVESETS.noteHtml(S.sieveSet)}</div></div>
   <div class="no-print flex gap-2 mb-2 flex-wrap"><button class="tb-btn" onclick="C136.addSieve()">+ إضافة منخل</button><button class="tb-btn" onclick="C136.addSieveFM()">إضافة مناخل معامل النعومة (9.2)</button></div>
   <div id="c136_sieves" style="display:flex;flex-wrap:wrap;gap:8px"></div></div>
  <h3 class="text-lg font-bold mb-2">2. التدرج لكل خامة</h3>
  <div class="no-print flex gap-2 mb-4 flex-wrap"><button class="tb-btn" onclick="C136.addMat()">+ إضافة خامة</button></div>
  <div id="c136_mats"></div>`;
}
function matHtml(m, mi){
  const rs = m.rows;
  const rowsHtml = rs.map((r,ri) => `<tr>
    <td><input type="text" inputmode="decimal" dir="ltr" lang="en" value="${esc(r.open)}" oninput="this.value=C136.cn(this.value);C136.row(${mi},${ri},'open',this.value)" placeholder="mm"></td>
    <td><input type="number" step="any" value="${esc(r.ret)}" oninput="C136.row(${mi},${ri},'ret',this.value)"></td>
    <td><input type="number" step="any" value="${esc(r.area)}" oninput="C136.row(${mi},${ri},'area',this.value)" placeholder="م²"></td>
    <td class="calc" id="c136_ind_${mi}_${ri}">-</td><td class="calc" id="c136_pr_${mi}_${ri}">-</td><td class="calc" id="c136_cp_${mi}_${ri}">-</td>
    <td class="calc" id="c136_ps_${mi}_${ri}">-</td><td class="calc" id="c136_pr2_${mi}_${ri}">-</td><td class="calc" id="c136_ld_${mi}_${ri}">-</td>
    ${m.type==='combined' ? limCells(m,mi,ri) : ''}
    <td class="no-print"><button class="tb-btn warn" onclick="C136.delRow(${mi},${ri})">×</button></td></tr>`).join('');
  return `<div class="a-mat" id="c136_m_${mi}">
   <div class="a-grid" style="margin-bottom:10px">
    <div><label>اسم الخامة</label><input value="${esc(m.name)}" oninput="C136.mat(${mi},'name',this.value)"></div>
    <div><label>نوع العينة</label><select onchange="C136.mat(${mi},'type',this.value,true)">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}"${m.type===k?' selected':''}>${v}</option>`).join('')}</select></div>
    ${m.type==='coarse' ? `<div><label>الحجم الاسمي الأقصى (مم) <span class="a-src">${K.minCoarseSampleKg.src}</span></label><select onchange="C136.mat(${mi},'nmas',this.value)"><option value="">-</option>${Object.keys(K.minCoarseSampleKg.nmasMm).map(k=>`<option${m.nmas===k?' selected':''}>${k}</option>`).join('')}</select></div>`:''}
    <div style="grid-column:1/-1"><label>طريقة تسجيل الوزن</label><div style="display:flex;gap:6px;flex-wrap:wrap">${[['individual','المحجوز على كل منخل'],['cumulative','المحجوز التراكمي']].map(([k,t])=>`<button type="button" class="tb-btn" style="${m.entry===k?'background:#f0c866;color:#1b1b1b;font-weight:800':'opacity:.8'}" onclick="C136.mat(${mi},'entry','${k}',true)">${t}</button>`).join('')}</div><div class="a-note">${m.entry==='cumulative'?'تُدخل الكتلة التراكمية على كل منخل، وتُحسب كتلة كل منخل بالطرح. النتائج والرسم والتقرير نفسها في الطريقتين.':'تُدخل كتلة المحجوز على كل منخل لوحده. النتائج والرسم والتقرير نفسها في الطريقتين.'}</div></div>
    <div><label>كتلة العينة الجافة الأصلية A (جم)</label><input type="number" step="any" value="${esc(m.A)}" oninput="C136.mat(${mi},'A',this.value)"></div>
    <div><label>سبق غسيل C117؟</label><select onchange="C136.mat(${mi},'wash',this.value==='1',true)"><option value="0">لا</option><option value="1"${m.wash?' selected':''}>نعم</option></select></div>
    ${m.wash ? `<div><label>الكتلة الجافة بعد الغسيل B (جم)</label><input type="number" step="any" value="${esc(m.B)}" oninput="C136.mat(${mi},'B',this.value)"></div>`:''}
    <div><label>المتبقي في الصينية (جم)</label><input type="number" step="any" value="${esc(m.pan)}" oninput="C136.mat(${mi},'pan',this.value)"></div>
    <div><label>طريقة التنخيل</label><select onchange="C136.mat(${mi},'sieving',this.value)"><option value="mechanical"${m.sieving==='mechanical'?' selected':''}>ميكانيكي</option><option value="hand"${m.sieving==='hand'?' selected':''}>يدوي</option></select></div>
    <div><label>حرارة التجفيف (°م)</label><input type="number" step="any" value="${esc(m.ovenC)}" oninput="C136.mat(${mi},'ovenC',this.value)"></div>
    <div><label>قراءة الميزان (جم)</label><input type="number" step="any" value="${esc(m.balanceRead)}" oninput="C136.mat(${mi},'balanceRead',this.value)"></div>
    <div><label>فحص كفاية التنخيل (≤1% في الدقيقة، ${K.sievingAdequacyPct.src})</label><select onchange="C136.mat(${mi},'adequacy',this.value==='1')"><option value="0">لم يُسجل</option><option value="1"${m.adequacy?' selected':''}>تم وكان مقبولًا</option></select></div>
   </div>
   <div class="no-print flex gap-2 mb-2 flex-wrap">
    <button class="tb-btn" onclick="C136.addRow(${mi})">+ منخل</button>
    <button class="tb-btn" onclick="C136.addFM(${mi})">إضافة مناخل معامل النعومة (${K.fmSieves.src.split(' ')[0]})</button>
    <button class="tb-btn warn" onclick="C136.delMat(${mi})">حذف الخامة</button></div>
   <div class="table-wrap" style="overflow-x:auto"><table class="a-tbl elk-wide"><thead><tr>
    <th>الفتحة (مم)</th><th>${m.entry==='cumulative'?'المحجوز التراكمي (جم)':'المحجوز (جم)'}</th><th>المساحة الفعالة (م²)</th>
    <th>المحجوز (جم)</th><th>% محجوز</th><th>% محجوز تراكمي</th><th>% مار (حسابي)</th><th>% مار (للتقرير)</th><th>حد الحمل (جم)</th>
    ${m.type==='combined' ? limHead(m,mi) : ''}<th class="no-print"></th></tr></thead><tbody>${rowsHtml||'<tr><td colspan="12" class="a-note">لا مناخل بعد.</td></tr>'}</tbody></table></div>
   <div id="c136_msg_${mi}"></div>
   <div id="c136_sum_${mi}" class="a-grid" style="margin:8px 0"></div>
   <div style="height:280px;margin-top:8px"><canvas id="c136_ch_${mi}"></canvas></div>
   <div class="report-sheet" id="c136_rpt_${mi}"></div></div>`;
}
function limOptions(){
  const p = getProfile(), opts = [['none','بدون حدود'],['manual','حدود يدخلها المستخدم (بدون مصدر)']];
  if (p.gradings) Object.entries(p.gradings.items).forEach(([k,v]) => opts.push(['g:'+k, v.nameAr+' — '+p.nameAr+' (جدول 13)']));
  if (p.projects) Object.entries(p.projects).forEach(([k,v]) => { opts.push([k+':spec', v.nameAr+' — حد المواصفة']); opts.push([k+':jmf', v.nameAr+' — حدود JMF كما هي مطبوعة']); });
  return opts;
}
function limHead(m,mi){
  return `<th>أدنى</th><th>أقصى</th><th>المطابقة</th>`;
}
function limFor(m, open){
  if (m.limitSrc === 'none') return null;
  if (m.limitSrc === 'manual') { const k = String(open); const v = m.manual[k]; return v ? { lo: num(v.lo), hi: num(v.hi) } : null; }
  if (m.limitSrc.startsWith('g:')) { const gi = (getProfile().gradings||{items:{}}).items[m.limitSrc.slice(2)]; if (!gi) return null;
    const row = gi.rows.find(g => Math.abs(parseFloat(g.sieve) - open) < 1e-9); if (!row || !row.spec) return null; return { lo: row.spec[0], hi: row.spec[1] }; }
  const [pk, kind] = m.limitSrc.split(':'), proj = (getProfile().projects||{})[pk]; if (!proj) return null;
  const row = proj.gradation.find(g => Math.abs(parseFloat(g.sieve) - open) < 1e-9); if (!row) return null;
  const a = kind === 'spec' ? row.spec : row.jmfLimits; return a ? { lo: a[0], hi: a[1] } : null;
}
function limCells(m,mi,ri){
  if (m.limitSrc === 'manual') { const o = String(m.rows[ri].open), v = m.manual[o] || {};
    return `<td><input type="number" step="any" value="${esc(v.lo)}" oninput="C136.man(${mi},'${o}','lo',this.value)"></td><td><input type="number" step="any" value="${esc(v.hi)}" oninput="C136.man(${mi},'${o}','hi',this.value)"></td><td class="calc" id="c136_ok_${mi}_${ri}">-</td>`; }
  return `<td class="calc" id="c136_lo_${mi}_${ri}">-</td><td class="calc" id="c136_hi_${mi}_${ri}">-</td><td class="calc" id="c136_ok_${mi}_${ri}">-</td>`;
}

function render(skipSv){
  document.getElementById('c136_project').value = S.project; document.getElementById('c136_source').value = S.source;
  document.getElementById('c136_date').value = S.date; document.getElementById('c136_tester').value = S.tester;
  const ssel = document.getElementById('c136_sieveset');
  if (ssel) { ssel.innerHTML = SIEVESETS.selectHtml(S.sieveSet); const sn = document.getElementById('c136_setnote'); if (sn) sn.innerHTML = SIEVESETS.noteHtml(S.sieveSet); }
  const sv = document.getElementById('c136_sieves'); if (sv && !skipSv) sv.innerHTML = (S.sieves||[]).map((q,i)=>`<div style="display:flex;gap:4px;align-items:center;border:1px solid #334155;border-radius:6px;padding:3px 5px"><input style="width:72px" type="text" inputmode="decimal" dir="ltr" lang="en" value="${esc(q.open)}" placeholder="مم" oninput="this.value=C136.cn(this.value);C136.sv(${i},'open',this.value)"><button class="tb-btn warn" onclick="C136.delSieve(${i})">×</button></div>`).join('') || '<span class="a-note">لا مناخل بعد.</span>';
  const box = document.getElementById('c136_mats');
  Object.values(charts).forEach(c => c.destroy()); charts = {};
  box.innerHTML = S.materials.map(matHtml).join('') || '<div class="a-note">أضف خامة للبدء.</div>';
  S.materials.forEach((m,mi) => { if (m.type==='combined') insertLimitSelect(m,mi); recalc(mi); });
}
function insertLimitSelect(m,mi){
  const el = document.querySelector(`#c136_m_${mi} .a-grid`);
  const d = document.createElement('div');
  d.innerHTML = `<label>حدود المقارنة <span class="a-nosrc">${getProfile().projects?'':'بروفايل بدون جداول: مدخل مستخدم'}</span></label><select onchange="C136.mat(${mi},'limitSrc',this.value,true)">${limOptions().map(([k,v])=>`<option value="${k}"${m.limitSrc===k?' selected':''}>${v}</option>`).join('')}</select>`;
  el.appendChild(d);
}
function set(id, txt){ const e = document.getElementById(id); if (e) e.textContent = txt; }
function recalc(mi){
  const m = S.materials[mi], c = calcMat(m), box = document.getElementById('c136_msg_'+mi); if (!box) return;
  const rs = sortedRows(m);
  m.rows.forEach((r,ri) => { ['ind','pr','cp','ps','pr2','ld','lo','hi','ok'].forEach(k => set(`c136_${k}_${mi}_${ri}`, '-')); });
  let prevOpen = null, unsorted = false; m.rows.forEach(r => { const o = num(r.open); if (o!=null){ if (prevOpen!=null && o>prevOpen) unsorted = true; prevOpen = o; } });
  const pts = [], lo = [], hi = [];
  let nonConf = 0;
  rs.forEach(({r,i}) => { const x = c.rows && c.rows[i], o = num(r.open); const ri = i;
    if (x) { set(`c136_ind_${mi}_${ri}`, r2(x.ind)); set(`c136_pr_${mi}_${ri}`, x.pctRet.toFixed(1)); set(`c136_cp_${mi}_${ri}`, x.cumPct.toFixed(1));
      set(`c136_ps_${mi}_${ri}`, x.pass.toFixed(1)); set(`c136_pr2_${mi}_${ri}`, fmtPass(x.pass, o)); pts.push({x:o,y:x.pass}); }
    if (c.load && c.load[ri] != null) set(`c136_ld_${mi}_${ri}`, c.load[ri].toFixed(0));
    if (m.type==='combined') { const L = limFor(m, o); if (L) { set(`c136_lo_${mi}_${ri}`, L.lo==null?'-':L.lo); set(`c136_hi_${mi}_${ri}`, L.hi==null?'-':L.hi);
        if (x && L.lo!=null && L.hi!=null) { const ok = x.pass >= L.lo - 1e-9 && x.pass <= L.hi + 1e-9; set(`c136_ok_${mi}_${ri}`, ok?'مطابق':'خارج'); if(!ok) nonConf++; }
        if (L.lo!=null) lo.push({x:o,y:L.lo}); if (L.hi!=null) hi.push({x:o,y:L.hi}); } } });
  let msg = '';
  if (unsorted) msg += '<div class="a-warn">المناخل غير مرتبة من الأخشن للأنعم؛ الحساب يرتبها تلقائيًا حسب الفتحة.</div>';
  (c.warn||[]).forEach(w => msg += `<div class="a-warn">${w}</div>`); (c.ok||[]).forEach(w => msg += `<div class="a-ok">${w}</div>`);
  if (m.entryNote === 'cum') msg += '<div class="a-demo">الأرقام كانت مُدخلة تراكميًا بالفعل، فقُرئت على وضع «المحجوز التراكمي» دون جمع مرة أخرى.</div>';
  if (m.entryNote === 'ind') msg += '<div class="a-demo">الأرقام كانت أوزانًا فردية بالفعل، فقُرئت على وضع «المحجوز على كل منخل» دون طرح.</div>';
  if (m.type==='combined' && m.limitSrc!=='none') msg += '<div class="a-demo">حدود المقارنة هنا ' + (m.limitSrc==='manual' ? 'مدخل مستخدم بدون مصدر.' : (m.limitSrc.startsWith('g:')?'من '+getProfile().nameAr+' (جدول 13 من الدليل).':'من بروفايل طائف (حدود تقرير ACES).')) + '</div>';
  box.innerHTML = msg;
  const sum = document.getElementById('c136_sum_'+mi);
  const cards = []; 
  if (c.total != null) cards.push(['مجموع الكتل بعد التنخيل (جم)', c.total.toFixed(1)], ['فرق الكتلة % ('+K.lossLimitPct.src+')', c.loss.toFixed(2)]);
  if (c.balReq != null) cards.push(['قراءة الميزان المطلوبة (جم) ('+c.balSrc+')', c.balReq.toFixed(2)]);
  if (c.fm != null) cards.push(['معامل النعومة FM ('+K.rounding.fmSrc+', 9.2)', c.fm.toFixed(K.rounding.fmDp)]);
  else if (c.fmMissing && m.type!=='coarse') cards.push(['معامل النعومة FM', 'غير مكتمل: يلزم كل مناخل 9.2']);
  sum.innerHTML = cards.map(([a,b]) => `<div style="background:#f1f5f9;border-radius:8px;padding:8px"><div class="a-note">${a}</div><div style="font-weight:800;font-size:1.1rem">${b}</div></div>`).join('');
  drawChart(mi, pts, lo, hi);
  rpt(mi, m, c, rs, nonConf);
  saveTab('C136');
}
function drawChart(mi, pts, lo, hi){
  const cv = document.getElementById('c136_ch_'+mi); if (!cv || typeof Chart==='undefined') return;
  const ds = [{ label:T('% مار'), data:pts, borderColor:'#2f4b75', backgroundColor:'#2f4b75', tension:0 }];
  if (lo.length) ds.push({ label:T('أدنى'), data:lo, borderColor:'#c0392b', borderDash:[5,4], pointRadius:2 });
  if (hi.length) ds.push({ label:T('أقصى'), data:hi, borderColor:'#c0392b', borderDash:[5,4], pointRadius:2 });
  const key = mi; if (charts[key]) charts[key].destroy();
  charts[key] = new Chart(cv, { type:'line', data:{ datasets: ds }, options:{ animation:false, maintainAspectRatio:false, parsing:false,
    scales:{ x:{ type:'logarithmic', title:{display:true,text:T('فتحة المنخل (مم) — مقياس لوغاريتمي')}, afterBuildTicks:(ax)=>{ ax.ticks = pts.map(p=>({value:p.x})); }, ticks:{ autoSkip:true, maxRotation:0, font:{ size:9 }, callback:(v)=>String(v) } }, y:{ min:0, max:100, title:{display:true,text:T('% مار')} } } } });
}
function rpt(mi, m, c, rs, nonConf){
  const p = getProfile(), el = document.getElementById('c136_rpt_'+mi);
  const lim = m.type==='combined' && m.limitSrc!=='none';
  let body = rs.map(({r,i}) => { const x = c.rows && c.rows[i]; if (!x) return '';
    const L = lim ? limFor(m, num(r.open)) : null;
    return `<tr><td>${esc(lbl(r.open) || r.name)}</td>${m.entry==='cumulative'?`<td>${r2(x.cum)}</td>`:''}<td>${r2(x.ind)}</td><td>${x.pctRet.toFixed(1)}</td><td>${fmtPass(x.pass, num(r.open))}</td>${lim?`<td>${L&&L.lo!=null?L.lo:'-'}</td><td>${L&&L.hi!=null?L.hi:'-'}</td>`:''}</tr>`; }).join('');
  el.innerHTML = `<h2>Sieve Analysis Report — ${esc(m.name)} (${RE.c136Types[m.type]})</h2>
   ${RE.trio(K.edition + ' — Sieve Analysis', 'C136 ' + K.lossLimitPct.src + ' (loss), ' + K.rounding.src9 + ' (percentages), ' + K.rounding.passingIntegerSrc + ' (rounding), 9.2/' + K.rounding.fmSrc + ' (FM)')}
   <div class="rpt-trio"><div>Project: ${esc(S.project)||'-'}</div><div>Source: ${esc(S.source)||'-'}</div><div>Date: ${esc(S.date)||'-'}</div><div>Tested by: ${esc(S.tester)||'-'}</div>
    <div>Dry sample mass A: ${esc(m.A)||'-'} g</div><div>Sieving method: ${m.sieving==='hand'?'Hand':'Mechanical'}</div><div>Mass recording: ${m.entry==='cumulative'?'Cumulative retained':'Individual retained'}</div></div>
   <table class="a-tbl"><thead><tr><th>Sieve size</th>${m.entry==='cumulative'?'<th>Cumulative retained (g)</th>':''}<th>Retained (g)</th><th>% retained</th><th>% passing</th>${lim?'<th>Min</th><th>Max</th>':''}</tr></thead><tbody>${body}</tbody></table>
   <p class="a-note">% passing rounded to the nearest whole number; passing 75µm below 10% reported to the nearest 0.1 (${K.rounding.passingIntegerSrc}). ${c.fm!=null?'Fineness modulus FM = '+c.fm.toFixed(2)+'. ':''}${c.loss!=null?'Mass difference '+c.loss.toFixed(2)+'%. ':''}</p>
   ${lim ? `<p class="a-note">Comparison limits: ${RE.c136LimSrc(m, p)}. ${nonConf?('Sieves outside limits: '+nonConf):''}</p>`:''}
   ${RE.sign('Tested by')}`;
}

/* تطبيق مجموعة مناخل: تُبنى قائمة المناخل من جديد، وأوزان المناخل المشتركة تفضل في مكانها (حسب الفتحة) */
function setSieves(opens){
  const oldByOpen = {};
  S.materials.forEach((m, mi) => { (m.rows || []).forEach(r => { const o = num(r.open); if (o == null) return; (oldByOpen[o] = oldByOpen[o] || {})[mi] = r; }); });
  const prev = {}; (S.sieves || []).forEach(q => { const o = num(q.open); if (o != null) prev[o] = q; });
  S.sieves = opens.map(o => ({ id: (prev[o] && prev[o].id) || ('s' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), name: lbl(o), open: String(o) }));
  S.materials.forEach((m, mi) => {
    m.rows = S.sieves.map(q => { const o = num(q.open), old = (oldByOpen[o] || {})[mi]; const r = newRow(q.name, q.open); r.mk = q.id;
      if (old) { r.ret = old.ret == null ? '' : old.ret; r.area = old.area == null ? '' : old.area; } return r; });
  });
}
function applySieves(){ S.materials.forEach(m=>{ S.sieves.forEach(q=>{ if(!m.rows.some(r=>(r.mk||'')===q.id)) m.rows.push(Object.assign(newRow(q.name,q.open),{mk:q.id})); });
  m.rows=m.rows.filter(r=>!r.mk||S.sieves.some(q=>q.id===r.mk)); m.rows.forEach(r=>{ const q=S.sieves.find(x=>x.id===r.mk); if(q){ r.name=q.name; r.open=q.open; } }); }); }
window.C136 = {
  setSet(key){
    const set = SIEVESETS.get(key);
    if (!set) { S.sieveSet = ''; render(); saveTab('C136'); return; }
    const cur = (S.sieves || []).map(q => num(q.open)).filter(v => v != null);
    const same = cur.length === set.opens.length && set.opens.every(o => cur.some(c => Math.abs(c - o) < 1e-9));
    const hasData = S.materials.some(m => (m.rows || []).some(r => String(r.ret).trim() !== '' || String(r.area).trim() !== ''));
    if (hasData && !same) {
      if (!confirm('هتتبدل قائمة المناخل بمجموعة «' + set.label + '». أوزان المناخل المشتركة هتفضل زي ما هي، والمناخل اللي مش في المجموعة الجديدة هتتشال بأوزانها. نكمل؟')) { render(); return; }
    }
    if (!same) setSieves(set.opens);
    S.sieveSet = key;
    render(); saveTab('C136');
  },
  addSieve(name,open){ S.sieveSet=''; S.sieves.push({id:'s'+Date.now()+Math.random().toString(36).slice(2,6),name:lbl(open),open:open==null?'':open}); applySieves(); render(); },
  addSieveFM(){ S.sieveSet=''; K.fmSieves.mm.forEach(o=>{ if(!S.sieves.some(q=>num(q.open)===o)){ const n=K.sieves.names.find(x=>x[1]===o); S.sieves.push({id:'s'+Date.now()+Math.random().toString(36).slice(2,6),name:lbl(o),open:o}); } });
    S.sieves.sort((a,b)=>(num(b.open)||0)-(num(a.open)||0)); applySieves(); render(); },
  delSieve(i){ S.sieveSet=''; const q=S.sieves[i]; const has=S.materials.some(m=>m.rows.some(r=>r.mk===q.id&&r.ret!=='')); if(has&&!confirm('المنخل فيه بيانات في خامة أو أكثر. تحذفه؟')) return; S.sieves.splice(i,1); applySieves(); render(); },
  sv(i,k,v){ S.sieveSet=''; S.sieves[i][k]=v; if(k==='open') S.sieves[i].name=lbl(v); applySieves(); render(true); },
  cn: cleanNum,
  top(k,v){ S[k]=v; saveTab('C136'); S.materials.forEach((m,mi)=>recalc(mi)); },
  addMat(){ S.materials.push(newMat()); applySieves(); render(); saveTab('C136'); },
  delMat(mi){ if(!confirm('حذف الخامة؟')) return; S.materials.splice(mi,1); render(); saveTab('C136'); },
  mat(mi,k,v,rerender){ const m=S.materials[mi]; if (k==='entry' && m.entry!==v) convEntry(m, v); else if (k!=='entry') m.entryNote=''; m[k]=v; if (rerender) render(); else recalc(mi); },
  addRow(mi){ S.materials[mi].rows.push(newRow()); render(); },
  delRow(mi,ri){ S.materials[mi].rows.splice(ri,1); render(); },
  row(mi,ri,k,v){ const r=S.materials[mi].rows[ri]; S.materials[mi].entryNote=''; r[k]=v; if(k==='open') r.name=lbl(v); recalc(mi); },
  man(mi,o,k,v){ const m=S.materials[mi]; (m.manual[o]=m.manual[o]||{})[k]=v; recalc(mi); },
  addFM(mi){ const m=S.materials[mi]; K.fmSieves.mm.forEach(o => { if (!m.rows.some(r=>num(r.open)===o)) { const n = K.sieves.names.find(x=>x[1]===o); m.rows.push(newRow('', o)); } });
    m.rows.sort((a,b)=>(num(b.open)||0)-(num(a.open)||0)); render(); }
};
/* نسب المار المحسوبة لكل خامة — يستخدمها تبويب التصميم في زر «سحب من تبويب التحليل المنخلي» */
window.C136_PASSING = function(){
  return S.materials.map(m => {
    const c = calcMat(m), pass = {};
    m.rows.forEach((r, ri) => { const o = num(r.open), x = c.rows && c.rows[ri];
      if (o != null && x) pass[String(o)] = String(Math.round(x.pass * 10) / 10); });
    return { name: m.name, type: m.type, nmas: m.nmas, pass };
  }).filter(m => Object.keys(m.pass).length);
};
/* حالة كل خامة في التبويب: جاهزة (لها نسب مار محسوبة) ولا لأ وليه — يستخدمها تبويب التدرج المجمع */
window.C136_INFO = function(){
  return S.materials.map(m => {
    const c = calcMat(m);
    const ready = !!(c.rows && Object.values(c.rows).some(Boolean));
    const hasData = (m.rows || []).some(r => num(r.open) != null || String(r.ret).trim() !== '');
    let why = '';
    if (!ready) why = (!(num(m.A) > 0)) ? 'كتلة العينة A فاضية' : (hasData ? 'الأوزان ناقصة على منخل أو أكثر' : 'مفيش أوزان محجوز');
    return { name:m.name, type:m.type, nmas:m.nmas, ready, hasData, why };
  });
};
TAB_HOOKS.C136 = {
  onShow(){ if (!document.getElementById('c136_mats')) { document.getElementById('sectionC136').innerHTML = html(); render(); } },
  onProfile(){ if (document.getElementById('c136_mats')) render(); },
  getState(){ return JSON.parse(JSON.stringify(S)); },
  setState(s){ S = Object.assign({ project:'', source:'', date:'', tester:'', sieves:[], materials:[], sieveSet:'' }, s); if(!S.sieves) S.sieves=[]; if(S.sieveSet==null) S.sieveSet=''; fixNames(S.sieves); S.materials.forEach(m=>{ fixNames(m.rows); m.entryNote=''; }); document.getElementById('sectionC136').innerHTML = html(); render(); },
  reset(){ S = { project:'', source:'', date:'', tester:'', sieves:[], materials:[], sieveSet:'' }; document.getElementById('sectionC136').innerHTML = html(); render(); },
  isDone(){ return S.materials.some(m => { const c = calcMat(m); return c.rows && Object.values(c.rows).some(Boolean); }); },
  /* مثال تجريبي: أرقام توضيحية فقط، وليست نتيجة اختبار فعلية */
  demo(){
    const mk = (open,name,ret) => ({ name:lbl(open), open, ret:String(ret), area:'' });
    S = { project:'Demo example (not an actual result)', source:'Example', date:new Date().toISOString().slice(0,10), tester:'', sieveSet:'', materials:[ Object.assign(newMat('Example material'), { type:'fine', A:'500', pan:'', entry:'individual',
      rows:[mk(9.5,'3/8"',0),mk(4.75,'#4',20),mk(2.36,'#8',70),mk(1.18,'#16',100),mk(0.6,'#30',110),mk(0.3,'#50',100),mk(0.15,'#100',60),mk(0.075,'#200',30)] }) ] };
    S.materials[0].pan = '10'; 
    document.getElementById('sectionC136').innerHTML = html(); render();
  }
};
})();
