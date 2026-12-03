/* تبويب الكميات: مساحة × سمك × كثافة → خلطة / رابط / ركام / خامات. كل المدخلات من المستخدم. */
(function(){
const K = window.ASPH_QTY, g = id => document.getElementById(id);
const mat = () => ({ name:'', type:'coarse', pct:'' });
const layer = n => ({ name:'Layer '+n, len:'', wid:'', area:'', thk:'', dens:'', pb:'', mats:[mat()] });
const blank = () => ({ project:'', date:'', tester:'', sg:'', truck:'', layers:[layer(1)] });
let S = blank();
const TYPES = { coarse:'ركام خشن', fine:'ركام ناعم', filler:'فيلر', rap:'RAP', other:'أخرى' };
const r = (v,d) => v == null || !isFinite(v) ? '-' : v.toFixed(d);
function calc(L){
  const o = { warn:[], mats:[] };
  const len = num(L.len), wid = num(L.wid);
  o.area = (len != null && wid != null) ? len * wid : num(L.area);
  const thk = num(L.thk), d = num(L.dens), pb = num(L.pb);
  if (o.area != null && thk != null) o.vol = o.area * thk / 1000;
  if (o.vol != null && d != null) o.mix = o.vol * d / 1000;
  if (o.mix != null && pb != null) { o.bind = o.mix * pb / 100; o.agg = o.mix - o.bind; }
  const sg = num(S.sg); if (o.bind != null && sg) o.liters = o.bind * 1000 / (sg * K.binderDensity.waterKgM3At25 / 1000);
  const tc = num(S.truck); if (o.mix != null && tc) o.trucks = Math.ceil(o.mix / tc);
  let sum = 0; L.mats.forEach(m => { const p = num(m.pct); sum += p || 0; o.mats.push(o.agg != null && p != null ? o.agg * p / 100 : null); });
  o.sum = sum; if (L.mats.some(m=>num(m.pct)!=null) && Math.abs(sum - 100) > 0.05) o.warn.push(`مجموع نسب الخامات ${sum.toFixed(1)}% وليس 100%`);
  if (len != null && wid != null && num(L.area) != null && Math.abs(len*wid - num(L.area)) > 0.005) o.warn.push('المساحة المدخلة تختلف عن الطول×العرض: المستخدم الطول×العرض');
  return o;
}
function html(){
  return tabBar('Qty','حساب الكميات') + `
  <div class="section-card p-6 mb-6"><h2 class="text-2xl font-bold text-gray-800">حساب كميات الخلطة والرابط والركام</h2>
   <p class="text-gray-600">كل المدخلات (كثافة الطبقة المدموكة، Pb، الكثافة النسبية للرابط، سعة الشاحنة) من المستخدم بدون قيم افتراضية. الكثافة النسبية للرابط تُقاس بطريقة D70.</p></div>
  <div class="section-card p-6 mb-6"><div class="a-grid" id="q_top"></div></div>
  <div id="q_layers"></div>
  <div class="section-card p-6 mb-6"><div class="no-print mb-2"><button class="tb-btn" onclick="QTY.addLayer()">+ طبقة</button> <button class="tb-btn" onclick="QTY.pull()">سحب Pb ونسب الركام من تبويب تصميم الخلطة (للطبقة الأولى)</button></div>
   <div style="overflow-x:auto"><table class="a-tbl" id="q_tot"></table></div><div class="a-note" id="q_eq"></div></div>
  <div class="report-sheet" id="q_rpt"></div>`;
}
function top(){
  const f = (k,l,t) => `<div><label>${l}</label><input ${t||'type="number" step="any"'} value="${esc(S[k])}" onchange="QTY.set('${k}',this.value)"></div>`;
  g('q_top').innerHTML = f('project','المشروع','type="text"') + f('date','التاريخ','type="date"') + f('tester','أعدّه','type="text"') + f('sg','الكثافة النسبية للرابط (D70، عند 25°م)') + f('truck','سعة الشاحنة (طن)');
}
function layers(){
  const cs = S.layers.map(calc);
  g('q_layers').innerHTML = S.layers.map((L,i)=>{ const c = cs[i];
    const f = (k,l) => `<div><label>${l}</label><input type="number" step="any" value="${esc(L[k])}" onchange="QTY.lay(${i},'${k}',this.value)"></div>`;
    return `<div class="section-card p-6 mb-6"><div class="flex justify-between"><h3 class="font-bold"><input type="text" value="${esc(L.name)}" style="max-width:260px" onchange="QTY.lay(${i},'name',this.value)"></h3><button class="tb-btn warn no-print" onclick="QTY.delLayer(${i})">حذف الطبقة</button></div>
     <div class="a-grid">${f('len','الطول (م)')}${f('wid','العرض (م)')}${f('area','المساحة م2 (إن لم يوجد طول وعرض)')}${f('thk','السمك المدموك (مم)')}${f('dens','الكثافة المدموكة (كجم/م3)')}${f('pb','Pb % من الخلطة')}</div>
     <div class="a-grid" style="margin-top:8px">${[['المساحة م2',r(c.area,2)],['الحجم م3',r(c.vol,2)],['الخلطة طن',r(c.mix,2)],['الرابط طن',r(c.bind,2)],['الركام طن',r(c.agg,2)],['الرابط لتر (25°م)',c.liters!=null?c.liters.toFixed(0):'-'],['شاحنات',c.trucks!=null?c.trucks:'-']].map(x=>`<div style="border:1.5px solid #cbd5e1;border-radius:8px;padding:6px"><div class="a-note">${x[0]}</div><b>${x[1]}</b></div>`).join('')}</div>
     <div class="no-print mt-2"><button class="tb-btn" onclick="QTY.addMat(${i})">+ خامة</button></div>
     <div style="overflow-x:auto"><table class="a-tbl"><thead><tr><th>الخامة</th><th>النوع</th><th>% من الركام</th><th>كتلة طن</th><th class="no-print"></th></tr></thead><tbody>` +
     L.mats.map((m,k)=>`<tr><td><input type="text" value="${esc(m.name)}" onchange="QTY.mt(${i},${k},'name',this.value)"></td><td><select onchange="QTY.mt(${i},${k},'type',this.value)">${Object.entries(TYPES).map(([a,b])=>`<option value="${a}"${m.type===a?' selected':''}>${b}</option>`).join('')}</select></td><td><input type="number" step="any" value="${esc(m.pct)}" onchange="QTY.mt(${i},${k},'pct',this.value)"></td><td class="calc">${r(c.mats[k],2)}</td><td class="no-print"><button class="tb-btn warn" onclick="QTY.delMat(${i},${k})">×</button></td></tr>`).join('') +
     `<tr><td colspan="2">المجموع</td><td class="calc">${c.sum.toFixed(1)}</td><td class="calc">${r(c.agg!=null&&c.sum?cs[i].mats.reduce((a,b)=>a+(b||0),0):null,2)}</td><td class="no-print"></td></tr></tbody></table></div>` +
     c.warn.map(t=>`<div class="a-warn">${esc(t)}</div>`).join('') + '</div>'; }).join('');
  return cs;
}
function totals(cs){
  const sum = k => { const v = cs.map(c=>c[k]).filter(x=>x!=null); return v.length ? v.reduce((a,b)=>a+b,0) : null; };
  const typeTot = {}; S.layers.forEach((L,i)=>L.mats.forEach((m,k)=>{ const v = cs[i].mats[k]; if (v != null) typeTot[m.type] = (typeTot[m.type]||0) + v; }));
  g('q_tot').innerHTML = `<thead><tr><th>الطبقة</th><th>المساحة م2</th><th>الحجم م3</th><th>الخلطة طن</th><th>الرابط طن</th><th>الركام طن</th><th>الرابط لتر</th><th>شاحنات</th></tr></thead><tbody>` +
   S.layers.map((L,i)=>{ const c = cs[i]; return `<tr><td>${esc(L.name)}</td><td class="calc">${r(c.area,2)}</td><td class="calc">${r(c.vol,2)}</td><td class="calc">${r(c.mix,2)}</td><td class="calc">${r(c.bind,2)}</td><td class="calc">${r(c.agg,2)}</td><td class="calc">${c.liters!=null?c.liters.toFixed(0):'-'}</td><td class="calc">${c.trucks!=null?c.trucks:'-'}</td></tr>`; }).join('') +
   `<tr><td><b>الإجمالي</b></td><td class="calc">${r(sum('area'),2)}</td><td class="calc">${r(sum('vol'),2)}</td><td class="calc">${r(sum('mix'),2)}</td><td class="calc">${r(sum('bind'),2)}</td><td class="calc">${r(sum('agg'),2)}</td><td class="calc">${sum('liters')!=null?sum('liters').toFixed(0):'-'}</td><td class="calc">${sum('trucks')!=null?sum('trucks'):'-'}</td></tr></tbody>` +
   (Object.keys(typeTot).length ? `<tfoot><tr><td colspan="8" class="a-note">إجمالي الركام حسب النوع (طن): ${Object.entries(typeTot).map(([a,b])=>TYPES[a]+' '+b.toFixed(2)).join(' | ')}</td></tr></tfoot>` : '');
  g('q_eq').innerHTML = Object.values(K.eq).join(' | ') + ' | ' + K.binderDensity.src;
  return { sum, typeTot };
}
function report(cs,t){
  const p = getProfile();
  g('q_rpt').innerHTML = `<h2>Quantities Report — ${esc(S.project)||'-'}</h2>
  ${RE.trio('Quantity calculation from user inputs (volume x compacted density)', 'ASTM D70-09 13.2 (density = specific gravity x water density, 997.0 kg/m3 at 25 °C)')}
  <div class="rpt-trio"><div>Date: ${esc(S.date)||'-'}</div><div>Prepared by: ${esc(S.tester)||'-'}</div><div>Binder specific gravity: ${esc(S.sg)||'-'}</div><div>Truck capacity: ${esc(S.truck)||'-'} t</div></div>
  <table class="a-tbl"><thead><tr><th>Layer</th><th>Area m2</th><th>Thickness mm</th><th>Density kg/m3</th><th>Pb %</th><th>Mix t</th><th>Binder t</th><th>Aggregate t</th><th>Binder L</th></tr></thead><tbody>` +
  S.layers.map((L,i)=>{ const c = cs[i]; return `<tr><td>${esc(L.name)}</td><td>${r(c.area,2)}</td><td>${esc(L.thk)||'-'}</td><td>${esc(L.dens)||'-'}</td><td>${esc(L.pb)||'-'}</td><td>${r(c.mix,2)}</td><td>${r(c.bind,2)}</td><td>${r(c.agg,2)}</td><td>${c.liters!=null?c.liters.toFixed(0):'-'}</td></tr>`; }).join('') +
  `<tr><td colspan="5"><b>Total</b></td><td>${r(t.sum('mix'),2)}</td><td>${r(t.sum('bind'),2)}</td><td>${r(t.sum('agg'),2)}</td><td>${t.sum('liters')!=null?t.sum('liters').toFixed(0):'-'}</td></tr></tbody></table>${RE.sign('Prepared by')}`;
}
function all(){ top(); const cs = layers(); const t = totals(cs); report(cs,t); saveTab('Qty'); }
function mount(){ g('sectionQty').innerHTML = html(); all(); }
window.QTY = {
  set(k,v){ S[k]=v; all(); }, lay(i,k,v){ S.layers[i][k]=v; all(); }, mt(i,k,f,v){ S.layers[i].mats[k][f]=v; all(); },
  addLayer(){ S.layers.push(layer(S.layers.length+1)); all(); }, delLayer(i){ if (S.layers.length>1) S.layers.splice(i,1); all(); },
  addMat(i){ S.layers[i].mats.push(mat()); all(); }, delMat(i,k){ if (S.layers[i].mats.length>1) S.layers[i].mats.splice(k,1); all(); },
  pull(){ const d = TAB_HOOKS.Design && TAB_HOOKS.Design.getState && TAB_HOOKS.Design.getState(); if (!d) return alert('لا توجد بيانات في تبويب تصميم الخلطة');
    const L = S.layers[0]; if (d.pb) L.pb = d.pb; if (d.stock && d.stock.length) L.mats = d.stock.map(s=>({ name:s.name, type:'other', pct:s.pct })); all(); }
};
TAB_HOOKS.Qty = { onShow(){ if (!g('q_tot')) mount(); }, getState(){ return JSON.parse(JSON.stringify(S)); }, setState(s){ S = Object.assign(blank(), s); mount(); }, reset(){ S = blank(); mount(); },
  isDone(){ return calc(S.layers[0]).mix != null; },
  demo(){ S = blank(); S.project = 'Demo example (not an actual result)'; S.sg = '1.030'; S.truck = '20';
    S.layers = [Object.assign(layer(1), { name:'Surface layer (example)', len:'1000', wid:'7', thk:'50', dens:'2300', pb:'5', mats:[{name:'Coarse aggregate',type:'coarse',pct:'60'},{name:'Sand',type:'fine',pct:'34'},{name:'Filler',type:'filler',pct:'6'}] })]; mount(); } };
})();
