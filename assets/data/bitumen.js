/* ثوابت اختبارات البيتومين (المرحلة 2) — كل قيمة ورقم من نص ملف PDF الأصلي، ورقم البند بجانبها.
   المصادر: D5/D5M-13 (file-1d68a7ba)، D36/D36M-14 (file-a07c574d)، D113-07 (file-f076619d)،
   D92-16b (file-226aacbb)، D70-09 (file-9772b7a7)، D2170/D2170M-10 (file-23ab8027).
   لا حدود قبول للمنتج في هذه المواصفات: حدود درجة الأسفلت مدخل مستخدم لحين وصول مواصفة المنتج. */
window.ASPH_BITUMEN = {
  D5: {
    edition: 'ASTM D5/D5M-13',
    stdCond: { tempC: 25, loadG: 100, timeS: 5, src: '8.1' },
    otherConds: [ // جدول الظروف الأخرى في 8.1 كما طُبع
      { tempC: 0, loadG: 200, timeS: 60 }, { tempC: 4, loadG: 200, timeS: 60 },
      { tempC: 45, loadG: 50, timeS: 5 }, { tempC: 46.1, loadG: 50, timeS: 5 }
    ],
    minReadings: 3, distFromWallMm: 10, src95: '9.5',
    longNeedleOver: 350, srcNeedle: '9.1', // فوق 350 تُستخدم الإبرة الطويلة
    maxDiff: { src: '10.1', rows: [ [0, 49, 2], [50, 149, 4], [150, 249, 12], [250, 500, 20] ] },
    precision: { // بند 11.1: معادلات الانحراف المعياري σ (نص الملف)، و11.2: المدى المقبول لنتيجتين = σ × 2.83 مقربًا لعدد صحيح
      src: '11.1 و11.2', factor: 2.83,
      so25: x => x < 60 ? 0.8 : 0.8 + 0.03 * (x - 60),
      ml25: x => x < 60 ? 2.5 : 2.5 + 0.05 * (x - 60),
      so4: x => 0.8 + 0.02 * x,
      ml4: x => 2.5 + 0.08 * x
    }
  },
  D36: {
    edition: 'ASTM D36/D36M-14',
    rangeC: [30, 157], srcRange: '1.1',
    waterRangeC: [30, 80], waterStartC: '5±1', glyStartMaxC: '30±1', srcBath: '10.1',
    rateCpm: 5, rateTolAfter3min: 0.5, srcRate: '10.5',
    repeatIfDiffOverC: 1, srcDiff: '10.6',
    round: { '15C': 0.2, '16C': 0.5 }, srcRound: '12.1 و12.2', reportLiquid: '12.3',
    corr: { asphalt: 4.2, coaltar: 1.7, src: '11.2.1 و11.3' }, // جلسرين→ماء: −، ماء→جلسرين: +
    repeatInWaterIfGlyLeC: { asphalt: 80.0, coaltar: 77.5, src: '11.2.2' },
    repeatInGlyIfWaterGeC: { asphalt: 85.0, src: '11.3.1' }, // لقطران الفحم: غير منصوص في 11.3.1 المستخرج
    lowestGlyAsphaltC: 84.5, srcLowest: '11.2',
    precision: { // جدولا 1 و2 (بند 13.1): r وR لكل مادة
      src: 'جداول 1 و2 (13.1)',
      electronic: [ ['PG 64-22', 50.08, 0.80, 5.47], ['PG 76-22', 63.79, 1.04, 6.15], ['Coating-grade', 97.34, 0.97, 9.32] ],
      mercury: [ ['PG 64-22', 50.37, 1.06, 5.15], ['PG 76-22', 64.31, 2.05, 5.88], ['Coating-grade', 98.01, 3.95, 9.63] ]
    }
  },
  D113: {
    edition: 'ASTM D113-07',
    tempC: 25, tempTolC: 0.5, speedCmMin: 5, speedTolPct: 5.0, srcCond: '1.1 و4.3',
    bathBeforeTrimMin: '35±5', bathBeforePullMin: '90±5', srcTiming: '5',
    report: '6.3 و6.4', // اختبار عادي = متوسط ثلاثة اختبارات عادية؛ إن تعذر: «الحد+» مثل 150 cm+
    precisionNote: 'الدقة في شكل 2 (صورة) وملاحظة 6: عند 15.6°م متوسط 45 سم، D2S متعدد المعامل = 23 سم (7.1)'
  },
  D92: {
    edition: 'ASTM D92-16b',
    scopeC: [79, 400], srcScope: '1.1',
    heatInitCpm: '5–17', heatFinalCpm: '5–6', finalWindowC: 28, slowBelowExpectedC: 56, srcHeat: '11.1.4',
    corrKpa: 0.25, corrMmhg: 0.033, srcCorr: '12.1', // مصحح = C + 0.25(101.3−K) أو C + 0.033(760−P)
    roundC: 1, srcRound: '12.2', report: '13.1',
    precision: { src: '14.1 و14.2', flash_r: 8, flash_R: 18, fire_r: 8, fire_R: 14, fireNote: '14.2' }
  },
  D70: {
    edition: 'ASTM D70-09',
    eq1: { src: '13.1 معادلة 1', text: 'الكثافة النسبية = (C−A) ÷ [(B−A) − (D−C)] لأقرب 0.001' },
    eq2: { src: '13.2 معادلة 2', text: 'الكثافة = الكثافة النسبية × كثافة الماء عند حرارة الاختبار' },
    waterDensity: { '15.6': 999.0, '25.0': 997.0, src: 'Note 6' }, // كجم/م3
    reportToKgm3: 1, reportSrc: '14.1',
    precision: { src: '15.1 و15.2 وجدول 1', soSD: { '15.6': 0.0013, '25.0': 0.00082 }, mlSD: { '15.6': 0.0024, '25.0': 0.0019 }, soRangeKgm3: { '15.6': 3.7, '25.0': 2.3 }, mlRangeKgm3: { '15.6': 6.8, '25.0': 5.4 } }
  },
  D2170: {
    edition: 'ASTM D2170/D2170M-10',
    eq1: { src: '9.1 معادلة 1', text: 'اللزوجة الحركية (مم2/ث) = C × t لثلاثة أرقام معنوية' },
    minEffluxS: 60, srcEfflux: '8.3 و8.7', timeToS: 0.1,
    bathTolC: 0.01, srcBath: '8.2',
    reportWithTemp: '10.1',
    rangeMm2s: [6, 100000], srcRange: '1.1',
    dyn: { // الملحق A1 (إلزامي)
      src: 'A1.1 إلى A1.3',
      assumed135: 0.948, assumedErrPct: 3, // جم/سم3 عند 135°م بخطأ لا يتجاوز ±3%
      from2525: 0.934, from155: 0.931, // كثافة عند 135 = الوزن النوعي × المعامل جم/سم3
      expansionPerC: 0.00061
    },
    precision: { // جدول 1 (11.1): معامل التغاير % / المدى المقبول %
      src: 'جدول 1 (11.1)',
      single: [ ['Asphalt cement at 135°C', 0.64, 1.8], ['Liquid asphalt at 60°C, <3000', 0.53, 1.5], ['Liquid asphalt at 60°C, 3000–6000', 0.71, 2.0], ['Liquid asphalt at 60°C, >6000', 3.2, 8.9] ],
      multi: [ ['Asphalt cement at 135°C', 3.1, 8.8], ['Liquid asphalt at 60°C, <3000', 1.06, 3.0], ['Liquid asphalt at 60°C, 3000–6000', 3.11, 9.0], ['Liquid asphalt at 60°C, >6000', 3.6, 10.0] ]
    }
  }
};
