/* ثوابت ASTM C136/C136M-25 — كل قيمة بجانبها رقم البند. */
window.ASPH_C136 = {
  edition: 'ASTM C136/C136M-25',
  fmSieves: { mm: [0.15, 0.3, 0.6, 1.18, 2.36, 4.75, 9.5, 19, 37.5], src: '9.2 (150µm حتى 37.5 مم، ومضاعفات 2:1 فوقها)' },
  minFineSampleG: { value: 300, src: '7.3' },
  minCoarseSampleKg: { src: '7.4', nmasMm: { '9.5': 1, '12.5': 2, '19': 5, '25': 10, '37.5': 15, '50': 20, '63': 35, '75': 60, '90': 100, '100': 150, '125': 300 } },
  balance: { fine: { g: 0.1, pct: 0.1, src: '6.1.1' }, coarse: { g: 0.5, pct: 0.1, src: '6.1.2' } },
  sieveLoad: { fineKgPerM2: 7, belowMm: 4.75, coarseFactor: 2.5, example203mmG: 200, src: '8.3' },
  sievingAdequacyPct: { value: 1, src: '8.4' },
  lossLimitPct: { value: 0.3, src: '8.7' },
  dryTempC: { value: 110, tol: 5, src: '8.1' },
  rounding: { pctRetainedDp: 1, src9: '9.1', passingIntegerSrc: '10.2', passing75BelowPct: 10, passing75Dp: 1, fmDp: 2, fmSrc: '10.3' },
  sieves: { // تسميات المناخل (الفتحة بالمم) كمدخل مساعد فقط
    names: [ ['150 µm',0.15],['300 µm',0.3],['600 µm',0.6],['1.18 mm',1.18],['2.36 mm',2.36],['4.75 mm',4.75],['9.5 mm',9.5],['19 mm',19],['37.5 mm',37.5],['75 µm',0.075] ] }
};
