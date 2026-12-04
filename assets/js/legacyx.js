/* حقول نقلت من المنصة القديمة (نصوص إدخال فقط، بدون أي قيمة افتراضية): بيانات التقرير، المعدات، الظروف، الملاحظات، التوقيعات.
   تُخزَّن داخل حالة كل تبويب تحت المفتاح lx. */
(function(){
const e = s => String(s==null?'':s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CFG = {};
function cell(tab,k,ph){ return `<input class="lgx-in" data-k="${k}" ${ph||''} oninput="LGX.set('${tab}','${k}',this.value)">`; }
function topHtml(tab,c){
  const rows = []; for (let i=0;i<c.info.length;i+=2){ const a=c.info[i], b=c.info[i+1];
    rows.push(`<tr><td>${a[1]}</td><td>${cell(tab,a[0])}</td>${b?`<td>${b[1]}</td><td>${cell(tab,b[0])}</td>`:'<td></td><td></td>'}</tr>`); }
  let h = `<div class="lg no-palette lgx-top"><table class="info-table">${rows.join('')}</table>`;
  if (c.equip) { const r=[]; for (let i=0;i<c.equip.length;i+=2){ const a=c.equip[i], b=c.equip[i+1];
    r.push(`<tr><td>${a[1]}</td><td>${cell(tab,a[0])}</td>${b?`<td>${b[1]}</td><td>${cell(tab,b[0])}</td>`:'<td></td><td></td>'}</tr>`); }
    h += `<h2 class="lgx-h">معلومات المعدات</h2><table class="info-table">${r.join('')}</table>`; }
  return h + '</div>';
}
function botHtml(tab,c){
  const sg = (r,n) => `<div class="sig-cell"><div class="sig-role">${r}</div><input class="sig-name-input" placeholder="الاسم" data-k="sig_${n}_0" oninput="LGX.set('${tab}','sig_${n}_0',this.value)"><div class="sig-sub-row"><input placeholder="التوقيع" data-k="sig_${n}_1" oninput="LGX.set('${tab}','sig_${n}_1',this.value)"><input placeholder="التاريخ" data-k="sig_${n}_2" oninput="LGX.set('${tab}','sig_${n}_2',this.value)"></div></div>`;
  let h = '<div class="lg no-palette lgx-bot">';
  if (c.cond) h += `<div class="col-box"><h2>ظروف وطريقة الاختبار</h2><table class="cond-table">${c.cond.map(([k,l])=>`<tr><td class="cond-label">${l}</td><td>:</td><td>${cell(tab,k)}</td></tr>`).join('')}</table></div>`;
  if (c.extra) h += c.extra();
  h += `<div class="col-box"><h2>${c.remarksTitle||'ملاحظات'}</h2><textarea class="notes-box" rows="5" data-k="remarks" oninput="LGX.set('${tab}','remarks',this.value)"></textarea></div>`;
  h += `<div class="signature-box">${sg('الفاحص','t')}${sg('روجع بواسطة','r')}${sg('اعتمد بواسطة','a')}</div></div>`;
  return h;
}
function fill(tab){ const sec = document.getElementById('section'+tab); if (!sec) return; const st = (LX[tab]||{});
  sec.querySelectorAll('[data-k]').forEach(el => { if (el.closest('.lgx-top,.lgx-bot')) el.value = st[el.dataset.k] || ''; }); }
let LX = {};
function inject(tab){
  const c = CFG[tab], sec = document.getElementById('section'+tab); if (!c || !sec) return;
  sec.querySelectorAll('.lgx-top,.lgx-bot').forEach(n => n.remove());
  const t = document.createElement('div'); t.innerHTML = topHtml(tab,c); const b = document.createElement('div'); b.innerHTML = botHtml(tab,c);
  const kids = sec.children, anchor = kids[1]; if (anchor && anchor.nextSibling) sec.insertBefore(t.firstChild, anchor.nextSibling); else sec.appendChild(t.firstChild);
  const rep = sec.querySelector('.report-sheet'); if (rep) sec.insertBefore(b.firstChild, rep); else sec.appendChild(b.firstChild); fill(tab);
}
window.LGX = {
  add(tab, cfg){ CFG[tab] = cfg;
    const h = TAB_HOOKS[tab]; if (!h) return; const gs = h.getState, ss = h.setState, rs = h.reset, os = h.onShow;
    h.getState = () => { const s = gs.call(h); s.lx = JSON.parse(JSON.stringify(LX[tab]||{})); return s; };
    h.setState = s => { LX[tab] = (s && s.lx) || {}; ss.call(h, s); inject(tab); };
    h.reset = () => { LX[tab] = {}; rs.call(h); inject(tab); };
    h.onShow = () => { if (os) os.call(h); const sec = document.getElementById('section'+tab); if (sec && !sec.querySelector('.lgx-top')) inject(tab); };
    h.onProfile = h.onProfile ? (o => () => { o(); const sec = document.getElementById('section'+tab); if (sec && !sec.querySelector('.lgx-top')) inject(tab); })(h.onProfile) : h.onProfile;
    if (h.demo) { const od = h.demo; h.demo = () => { od.call(h); inject(tab); }; }
    try { const saved = JSON.parse(localStorage.getItem('asph_tab_'+tab)||'null'); if (saved && saved.lx) LX[tab] = saved.lx; } catch(_){}
  },
  set(tab,k,v){ (LX[tab] = LX[tab]||{})[k] = v; if (typeof saveTab==='function') saveTab(tab); },
  get(tab,k){ return (LX[tab]||{})[k]; }
};
const common = [['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']];
LGX.add('Gmm', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['mixType','نوع الخلطة'],['receivedDate','تاريخ الاستلام'],['dateTested','تاريخ الاختبار']],
  equip:[['vacContainer','وعاء التفريغ'],['flaskCap','سعة الدورق'],['balId','رقم الميزان'],['balAcc','دقة الميزان'],['waterTemp','حرارة الماء'],['calib','حالة المعايرة'],['gaugeId','رقم مقياس التفريغ'],['thermId','رقم الترمومتر'],['bathId','رقم حمام الماء']],
  cond:[['c_std','المواصفة'],['c_wt','حرارة الماء'],['c_vp','ضغط التفريغ'],['c_tm','طريقة الاختبار'],['c_dt','حرارة التجفيف (إن استخدمت)'],['c_vd','مدة التفريغ'],['c_mv','أقصى مستوى تفريغ']], remarksTitle:'ملاحظات' });
LGX.add('Core', { info:[['client','العميل'],['ref','المرجع'],['loc','الطريق / القطاع'],['material','الطبقة / نوع الخلطة'],['reportNo','رقم التقرير'],['coringDate','تاريخ أخذ الكور'],['receivedDate','تاريخ الاستلام'],['dateTested','تاريخ الاختبار']],
  equip:[['balId','رقم الميزان'],['balAcc','دقة الميزان'],['bathId','رقم حمام الماء'],['waterTemp','حرارة الماء'],['susp','جهاز التعليق'],['calib','حالة المعايرة'],['coringMachine','رقم ماكينة الكور'],['caliper','رقم القدمة / المقياس']],
  cond:[['c_std','المواصفة'],['c_thk','طريقة قياس السمك'],['c_wt','حرارة الماء'],['c_coring','طريقة أخذ الكور'],['c_cond','حالة العينة'],['c_susp','مدة التعليق في الماء']] });
LGX.add('Marshall', { extra: () => { const M = window.ASPH_MARSHALL; if (!M || !M.table1) return ''; const t = M.table1;
  return `<div class="col-box"><details><summary><b>جدول 1: معاملات ارتباط الثبات حسب حجم العينة (${e(M.d6927.edition)})</b></summary><div class="a-note"><bdi dir="ltr">${e(t.src)}</bdi></div><table class="a-tbl" style="max-width:420px"><thead><tr><th>الحجم (سم³) من</th><th>إلى</th><th>نسبة الارتباط</th></tr></thead><tbody>${t.rows.map(r=>`<tr><td class="calc">${r[0]}</td><td class="calc">${r[1]}</td><td class="calc">${r[2]}</td></tr>`).join('')}</tbody></table></details></div>`; },
  info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['binderGrade','درجة البيتومين'],['specType','نوع العينة (LMLC / PMLC / RPMLC / كور)'],['testMethod','طريقة الاختبار (A حلقة وقرص / B خلية حمل)'],['testTemp','حرارة الاختبار']] });
LGX.add('Qty', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع / الطريق'],['preparedBy','أعدها']] });
LGX.add('Spray', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['station','المحطة'],['sample','رقم العينة'],['dateTested','تاريخ الاختبار'],['reportNo','رقم التقرير'],['spec','المواصفة']],
  });
})();
LGX.add('TSR', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('IDT', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('C127', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('C128', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('C131', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('C88', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('D4791', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('SE', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('D2042', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('D95', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('D4402', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('CAN', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
LGX.add('IGN', { info:[['client','العميل'],['ref','المرجع'],['loc','الموقع'],['material','الخامة'],['reportNo','رقم التقرير'],['dateTested','تاريخ الاختبار']] });
