/* ثوابت ASTM D2041/D2041M-19 من نص المواصفة (رقم البند بجانب كل قيمة). */
window.ASPH_D2041 = {
  edition: 'ASTM D2041/D2041M-19',
  eq: { bowlWater: { src: '10.1.1 معادلة 1', text: 'Gmm = A / (A − (C − B))', sym: 'A كتلة العينة الجافة في الهواء (جم)، B كتلة الوعاء تحت الماء (جم)، C كتلة الوعاء والعينة تحت الماء (جم)' },
        bowlAir:   { src: '10.1.2 معادلة 2', text: 'Gmm = A / (A + D − E)', sym: 'D كتلة الغطاء والوعاء مع الماء عند 25°م (جم)، E كتلة الغطاء والوعاء والعينة والماء عند 25°م (جم)' },
        flask:     { src: '10.1.3 معادلة 3', text: 'Gmm = A / (A + D − E)', sym: 'D كتلة لوح الغطاء والدورق مملوءًا بالماء عند 25°م (جم)، E كتلة الدورق ولوح الغطاء والعينة والماء عند 25°م (جم)' } },
  minSampleG: { src: '7.2', rows: [ { label: '37.5 مم أو أكبر', g: 5000, nmas: 37.5 }, { label: '19 إلى 25 مم', g: 2500, nmas: 19 }, { label: '12.5 مم أو أصغر', g: 1500, nmas: 12.5 } ] },
  minPortionG: { value: 1250, src: '7.3' },
  waterTempC: { value: 25, tol: 1, src: '8.1 / 9.5' },
  vacuum: { kPa: 3.7, tolKPa: 0.3, mmHg: 27.5, tolMmHg: 2.5, minutes: 15, tolMinutes: 2, withinMin: 2, src: '9.4' },
  drying: { tempC: 110, tol: 5, constantPct: 0.1, minutes: 15, src: '9.1' },
  balance: { g: 0.1, src: '6.2' },
  report: { dp: 3, src: '12.1.1' },
  portions: { src: '10.2', text: 'عند اختبار العينة على أجزاء يُذكر المتوسط الموزون لـGmm لكل الأجزاء (النص لا يحدد الوزن؛ الوزن هنا بكتلة A)' },
  surfaceDry: { src: '11.4', text: 'تُستبدل كتلة السطح الجاف النهائية بـA في مقام معادلات القسم 10 (الركام ماص للماء)', constantPct: 0.05, minutes: 15, drySrc: '11.3' },
  precision: { src: '13.1', noSec11: { singleSD: 0.0080, singleD2s: 0.023, multiSD: 0.0160, multiD2s: 0.044 }, sec11Bowl: { singleSD: 0.0064, singleD2s: 0.018, multiSD: 0.0193, multiD2s: 0.055 } }
};
