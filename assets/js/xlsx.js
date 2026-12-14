/* تصدير إكسيل لكل تبويب: يمشي على عناصر القسم (عناوين، جداول، رسوم، ملاحظات) ويخرج ملف xlsx منسق.
   يعتمد على ExcelJS (assets/exceljs.min.js). لون الترويسة #3a5a8c مثل منصات المعمل الأخرى. */
(function(){
const HDR = 'FF3A5A8C', CALC_FILL = 'FFFFF6CC', CALC_FONT = 'FF7A5C00', TXT = 'FF1A1A1A';

function cellVal(cell){
  const inp = cell.querySelector('input');
  if (inp) return inp.value || '';
  const ta = cell.querySelector('textarea');
  if (ta) return ta.value || '';
  const sel = cell.querySelector('select');
  if (sel) return sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : '';
  const clone = cell.cloneNode(true);
  clone.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
  clone.querySelectorAll('.no-print').forEach(x => x.remove());
  return clone.textContent.trim();
}
function typed(v){
  if (v === '' || v == null) return v;
  if (/^-?\d+(\.\d+)?$/.test(String(v).trim())) { const n = Number(v); if (!isNaN(n)) return n; }
  return v;
}
function loadScript(src){ return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function ensureExcelJS(){
  if (typeof ExcelJS !== 'undefined') return true;
  try { await loadScript('assets/exceljs-fix.js'); await loadScript('assets/exceljs.min.js'); } catch (e) { return false; }
  return typeof ExcelJS !== 'undefined';
}
window.ensureExcelJS = ensureExcelJS;
window.tabExcel = async function(tab){
  if (!(await ensureExcelJS())) { alert('مكتبة الإكسيل غير محمّلة.'); return; }
  const sec = document.getElementById('section' + tab);
  if (!sec) return;
  let name = window.prompt('اكتب اسم الملف قبل الحفظ:', tab + '_Report');
  if (name === null) return;
  name = (name || '').trim() || (tab + '_Report');

  const wb = new ExcelJS.Workbook();
  const sh = wb.addWorksheet('Report', { views: [{ rightToLeft: true }] });
  let row = 1, maxCols = 1;
  const sty = (c, o) => {
    c.font = { bold: !!o.bold, color: { argb: o.font || TXT }, name: 'Segoe UI', size: o.size || 11 };
    c.alignment = { vertical: 'middle', horizontal: o.align || 'right', wrapText: true };
    if (o.fill) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: o.fill } };
    c.border = { top:{style:'thin',color:{argb:'FFCCCCCC'}}, left:{style:'thin',color:{argb:'FFCCCCCC'}}, bottom:{style:'thin',color:{argb:'FFCCCCCC'}}, right:{style:'thin',color:{argb:'FFCCCCCC'}} };
  };
  const heading = txt => {
    if (!txt) return;
    const r = sh.addRow([txt]);
    sh.mergeCells(row, 1, row, 9);
    sty(r.getCell(1), { bold: true, font: 'FFFFFFFF', fill: HDR, align: 'center', size: 12 });
    maxCols = Math.max(maxCols, 9); row++;
  };
  const spacer = () => { sh.addRow([]); row++; };
  const table = tbl => {
    tbl.querySelectorAll('tr').forEach(tr => {
      const cells = Array.from(tr.querySelectorAll('th, td')).filter(c => !c.classList.contains('no-print') && !c.querySelector('.no-print button'));
      if (!cells.length) return;
      const isHead = !!tr.closest('thead') || cells.every(c => c.tagName === 'TH');
      const vals = [];
      cells.forEach(c => { const cs = parseInt(c.getAttribute('colspan')) || 1; vals.push(isHead ? cellVal(c) : typed(cellVal(c))); for (let k = 1; k < cs; k++) vals.push(''); });
      maxCols = Math.max(maxCols, vals.length);
      const er = sh.addRow(vals);
      let off = 0;
      cells.forEach((c, ci) => {
        const cs = parseInt(c.getAttribute('colspan')) || 1;
        const isCalc = c.classList.contains('calc') || !!c.querySelector('.calc b');
        const o = isHead ? { bold: true, font: 'FFFFFFFF', fill: HDR } : isCalc ? { bold: true, font: CALC_FONT, fill: CALC_FILL } : {};
        sty(er.getCell(off + 1), o);
        if (cs > 1) sh.mergeCells(row, off + 1, row, off + cs);
        off += cs;
      });
      row++;
    });
    spacer();
  };
  const chart = cv => {
    try {
      const url = cv.toDataURL('image/png', 1.0);
      const id = wb.addImage({ base64: url, extension: 'png' });
      const w = 620, h = Math.round(w * (cv.height || 300) / (cv.width || 600));
      sh.addImage(id, { tl: { col: 0, row: row - 1 }, ext: { width: w, height: Math.min(h, 380) } });
      const rows = Math.ceil(Math.min(h, 380) / 20) + 1;
      for (let i = 0; i < rows; i++) spacer();
    } catch(e) {}
  };
  const walk = el => {
    Array.from(el.children).forEach(ch => {
      if (ch.classList && ch.classList.contains('no-print')) return;
      if (ch.tagName === 'H2' || ch.tagName === 'H3' || ch.tagName === 'H4') { heading(ch.textContent.trim()); return; }
      if (ch.tagName === 'TABLE') { table(ch); return; }
      if (ch.tagName === 'CANVAS') { chart(ch); return; }
      if (ch.tagName === 'TEXTAREA') { const v = (ch.value || '').trim(); const r = sh.addRow([v || '-']); sh.mergeCells(row, 1, row, 9); sty(r.getCell(1), {}); maxCols = Math.max(maxCols, 9); row++; spacer(); return; }
      if (ch.tagName === 'P' || ch.tagName === 'DIV') {
        const hasBlocks = ch.querySelector('table, canvas, h2, h3, h4, div.section-card, div.report-sheet, textarea');
        if (!hasBlocks && ch.textContent.trim() && !ch.querySelector('input, select, button')) { const r = sh.addRow([ch.textContent.trim()]); sh.mergeCells(row, 1, row, 9); sty(r.getCell(1), { size: 10 }); row++; return; }
        walk(ch);
      }
    });
  };
  walk(sec);
  for (let i = 1; i <= Math.min(maxCols, 20); i++) sh.getColumn(i).width = 18;
  const buf = await wb.xlsx.writeBuffer();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  a.download = name + '.xlsx';
  a.click();
};
})();
