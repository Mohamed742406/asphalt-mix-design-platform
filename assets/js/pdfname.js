/* اسم ملف PDF عند الطباعة/الحفظ: اسم الاختبار + كود العينة (Sample ID). لو الكود فاضي: اسم الاختبار + المواصفة. التقرير الموحد: اسم المشروع. */
(function () {
  const clean = s => String(s || '').replace(/[\\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim();
  const val = s => { s = clean(s); return (s === '-' || s === '—') ? '' : s; };
  function cell(sheet, label) {
    const ls = sheet.querySelectorAll('td.rf-l');
    for (const l of ls) if (l.textContent.replace(/\*/g, '').trim().toLowerCase() === label.toLowerCase()) { const v = l.nextElementSibling; return v ? val(v.textContent) : ''; }
    return '';
  }
  function trio(sheet, key) {
    let out = '';
    sheet.querySelectorAll('.rpt-trio > *').forEach(k => { const tx = k.textContent.trim(), i = tx.indexOf(':'); if (!out && i > 0 && tx.slice(0, i).trim() === key) out = val(tx.slice(i + 1)); });
    return out;
  }
  function sheetOf(tab) { return document.querySelector('#section' + tab + ' .report-sheet'); }
  const NAMES = { C136:'Sieve Analysis', C127:'Coarse Aggregate Specific Gravity', C128:'Fine Aggregate Specific Gravity', C131:'Los Angeles Abrasion', D4791:'Flat and Elongated Particles', C88:'Soundness', SE:'Sand Equivalent', Comb:'Combined Gradation', D2172:'Extraction', Gmm:'Maximum Theoretical Specific Gravity', Marshall:'Marshall Test', Design:'Mix Design', TSR:'Moisture Damage TSR', IDT:'Indirect Tensile Strength', IGN:'Ignition Asphalt Content', CAN:'Cantabro Loss', D5:'Penetration', D36:'Softening Point', D113:'Ductility', D92:'Flash and Fire Point', D70:'Pycnometer Density', D2170:'Kinematic Viscosity', D2042:'Solubility', D95:'Water by Distillation', D4402:'Rotational Viscosity', RTFOT:'RTFOT', Core:'Core Thickness and Density', Qty:'Quantities', Spray:'Spray Application Rate' };
  function nameOf(sheet, tab) {
    if (NAMES[tab]) return NAMES[tab];
    const h2 = sheet && sheet.querySelector('h2'); if (h2 && val(h2.textContent)) return val(h2.textContent);
    return tab;
  }
  function stdOf(tab) { const e = document.querySelector('#tab' + tab + ' .sb-std'); return e ? val(e.textContent) : ''; }
  function stateOf(tab) { try { return TAB_HOOKS[tab].getState() || {}; } catch (e) { return {}; } }
  function compute(tab) {
    const name = nameOf(null, tab);
    const id = val(window.SAMPID && SAMPID.get(tab)) || (stdOf(tab) === 'Qty' ? '' : stdOf(tab));
    return id ? name + ' - ' + id : name;
  }
  function unified() {
    let proj = '';
    for (const sec of document.querySelectorAll('.tab-section.pa-on')) { const t = sec.id.replace('section', ''); proj = val(stateOf(t).project); if (proj) break; }
    const cl = window.__unifiedClient || ''; const base = cl ? 'Report - ' + cl : 'Unified Report';
    return proj ? base + ' - ' + proj : base;
  }
  function current() {
    const b = document.body.classList;
    if (b.contains('print-all')) return unified();
    return compute(typeof currentTab !== "undefined" ? currentTab : "");
  }
  const orig = window.print.bind(window);
  let saved = null;
  window.print = function () {
    let n = ''; try { n = current(); } catch (e) {}
    if (n) { if (saved === null) saved = document.title; document.title = n; }
    const restore = () => { if (saved !== null) { document.title = saved; saved = null; } window.removeEventListener('afterprint', restore); };
    window.addEventListener('afterprint', restore);
    return orig();
  };
  window.PDFNAME = { compute, unified, current };
})();
