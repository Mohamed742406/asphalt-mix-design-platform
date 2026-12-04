/* ملفات المواصفات (بروفايلات) — كل بروفايل مستقل بحدوده ووحداته ومرجعه.
   القاعدة: لا رقم بدون مصدر. null = ناقصة، تُترك للمستخدم أو لحين وصول المواصفة.
   مصدر كل قيمة في الحقل src (رقم القسم في وثيقة البناء build_spec-baa4039a). الأرقام تُنقل كما هي من المصدر.
   عدّل هذا الملف فقط لتحديث المواصفات؛ لا ثوابت مواصفة داخل كود الحساب. */
window.ASPH_PROFILES = {
  taif: {
    id: 'taif', nameAr: 'الكود السعودي', nameEn: 'Saudi Code',
    refAr: 'خلطتا الطائف (تقارير ACES): حدود المشروع المطبوعة لكل خلطة',
    status: 'كل خلطة بروفايل مشروع مستقل داخل طائف. حدود المواصفة هنا حدود المشروع المطبوعة في تقرير ACES. مدخل مستخدم قابل للتعديل.',
    projects: {
      mix1: {
        nameAr: 'خلطة أساس - طائف 1', nameEn: 'Taif Mix 1 (Base Course)',
        src: 'تقرير ACES MA.MMO26000385، ص 8 من 11',
        layerNote: 'مؤكد من المستخدم (2 ديسمبر): خلطة أساس Base Course فوق التربة مباشرة. اسم الملف BWC-B وتسمية Wearing Class-B على الغلاف خطأ.',
        qualityNote: 'عمود "حدود JMF" مطبوع في المصدر بأرقام لا تتسق مع JMF±التسامح في صفوف 12.5 و9.5 و0.075 و0.425. منقول كما هو كمدخل، بدون حساب منه. المصدر وحده مرجع.',
        sieveUnit: 'mm',
        gradation: [ // jmf, tol (null = "--")، jmfLimits كما هي مطبوعة، spec = [أدنى، أقصى]
          { sieve: '25.0',  jmf: 100, tol: null, jmfLimits: null,       spec: [100, 100] },
          { sieve: '19.0',  jmf: 100, tol: null, jmfLimits: null,       spec: [100, 100] },
          { sieve: '12.5',  jmf: 91,  tol: 5,    jmfLimits: [91, 96],   spec: [90, 100] },
          { sieve: '9.5',   jmf: 81,  tol: 2.5,  jmfLimits: [78, 83],   spec: [78, 83] },
          { sieve: '4.75',  jmf: 55,  tol: 5,    jmfLimits: [50, 60],   spec: [46, 60], alias: '#4' },
          { sieve: '2.00',  jmf: 33,  tol: 4,    jmfLimits: [30, 37],   spec: [30, 42], alias: '#10' },
          { sieve: '0.425', jmf: 15,  tol: null, jmfLimits: [14, 25],   spec: [14, 25], alias: '#40' },
          { sieve: '0.15',  jmf: 11,  tol: 2,    jmfLimits: [9, 13],    spec: [8, 16],  alias: '#80' },
          { sieve: '0.075', jmf: 7.1, tol: 1.5,  jmfLimits: [5.6, 7.0], spec: [3, 7],   alias: '#200' }
        ],
        mixLimits: { src: 'بند 3.0 نفس التقرير',
          pbPct: { target: 5.0, tol: 0.4 }, stabilityKgMin: 750, stabilityLossPctMax: 25, flowMm: [2, 4],
          vaPct: [3, 5], vmaPctMin: 15, vfaPct: [65, 75] },
        designResults: { pbOptimumPctOfMix: 5.00, pbOptimumPctOfAgg: 5.32, blowsEachFace: 75, mixingTempC: [150, 158], compactionTempC: [142, 148] },
        proportions: [ { material: '3/4"', pct: 15 }, { material: '3/8"', pct: 35 }, { material: 'رمل مكسر', pct: 44 }, { material: 'فيلر', pct: 6 } ]
      },
      mix2: {
        nameAr: 'خلطة طائف 2', nameEn: 'Taif Mix 2',
        src: 'تقرير ACES MA.MMR26002443، ص 56 من 66، ASTM D5444-24 + D2172، عينة Base Course Plant Trial',
        layerNote: 'Base Course Plant Trial.',
        qualityNote: 'الجدول مقروء من صورة الصفحة بالنظر (الاستخراج النصي مختلط الأعمدة). المناخل 0.850 و0.600 و0.300 و0.150 و2.36 و1.18 بلا حدود في المصدر. "VMA 13 Max." مطبوعة كما هي في الأصل (غالبًا يقصد Min): تُنقل كما هي ولا تُصحح.',
        sieveUnit: 'mm',
        gradation: [
          { sieve: '37.5',  spec: [100, 100], jmfLimits: null },
          { sieve: '25.0',  spec: [100, 100], jmfLimits: null },
          { sieve: '19.0',  spec: [75, 90],   jmfLimits: [80, 90] },
          { sieve: '12.5',  spec: [65, 80],   jmfLimits: [65, 80] },
          { sieve: '9.5',   spec: [55, 65],   jmfLimits: [57, 65] },
          { sieve: '4.75',  spec: [35, 60],   jmfLimits: [46, 58] },
          { sieve: '2.00',  spec: [20, 35],   jmfLimits: [27, 35] },
          { sieve: '0.425', spec: [7, 20],    jmfLimits: [11, 17] },
          { sieve: '0.180', spec: [5, 15],    jmfLimits: [7, 15] },
          { sieve: '0.075', spec: [3, 7],     jmfLimits: [4.7, 7.0] }
        ],
        mixLimits: { src: 'Project Specification Requirements (ص 52 تقريبًا من التقرير)',
          pbPct: { target: 4.43, tol: 0.40 }, vaPct: [3, 5], vmaPctAsPrinted: '13 Max.', vfaPct: [65, 75],
          flowMm: [2, 4], stabilityLossPctMax: 30, stabilityKgMin: 750 }
      }
    }
  },
  saudi: {
    id: 'saudi', nameAr: 'المواصفات العامة للطرق - قسم 8', nameEn: 'Saudi General Specifications (Urban Roads, Section 8)',
    refAr: 'المواصفات العامة لإنشاء الطرق الحضرية، القسم 8 (إصدار 2019). أرقام الصفحات = صفحة PDF.',
    status: 'جداول التدرج: مدخل مستخدم.',
    marshallClasses: { src: 'الجدول 8-5-2', rows: [
      { cls: 'A', stabilityKg: 1000, blows: 75 }, { cls: 'B', stabilityKg: 750, blows: 75 }, { cls: 'C', stabilityKg: 500, blows: 50 } ],
      flowMm: [2, 4], vaPct: [3, 5] },
    stabilityRetentionPct: { surface: 75, base: 70, src: 'الجدول 8-5-2' },
    minVmaPct: {"src": "جدول 8-5-3، ص 257 مطبوعة: أدنى VMA % حسب أقصى مقاس اسمي. الحاشية: تحسب VMA بالوزن النوعي الفعال Gse.", "byNmsMm": {"63": 11, "50": 11.5, "37.5": 12, "25": 13, "19": 14, "12.5": 15, "9.5": 16, "4.75": 18, "2.36": 21, "1.18": 23.5}, "value": null},
    jmfTolerance: {"src": "جدول 8-5-1 سماحات JMF، ص 256 مطبوعة. العمود I: طريقة العينة الواحدة والفحص اليومي. العمود II: طريقة القياس الإحصائي لضمان الجودة.", "srcLabel": "Table 8.5.1 (printed p. 256)", "colLabels": {"a": "I: طريقة العينة الواحدة", "b": "II: الطريقة الإحصائية"}, "values": [5, 5, 5, 4, 3, 2, 1.5], "base": {"pb": {"a": 0.4, "b": 0.4}, "sieves": {"19": {"a": 6, "b": 8}, "9.5": {"a": 6, "b": 8}, "4.75": {"a": 6, "b": 7}, "2.0": {"a": 5, "b": 6}, "0.425": {"a": 3, "b": 4}, "0.075": {"a": 1.5, "b": 2}}}, "surface": {"pb": {"a": 0.4, "b": 0.4}, "sieves": {"19": {"a": 5, "b": 6}, "12.5": {"a": 5, "b": 6}, "4.75": {"a": 5, "b": 6}, "2.0": {"a": 4, "b": 5}, "0.425": {"a": 3, "b": 4}, "0.180": {"a": 2, "b": 3}, "0.075": {"a": 1.5, "b": 2}}}},
    gradings: {"src": "جدول 7-3-4 متطلبات تدرج الركام لخلطات الخرسانة الإسفلتية، ص 241 مطبوعة. % المار (أدنى، أقصى). الخلية الفارغة = لا حد في المصدر. خلية سطحي B عند 9.5 مم فارغة عمدًا (القيمة المطبوعة 78-83 غير مؤكدة في النسخة الممسوحة).", "unit": "mm", "items": {"base1": {"nameAr": "أساس A (جدول 7-3-4)", "nmsMm": "", "rows": [{"sieve": "37.5", "spec": [100, null]}, {"sieve": "25.0", "spec": [75, 90]}, {"sieve": "19.0", "spec": [65, 80]}, {"sieve": "12.5", "spec": [55, 70]}, {"sieve": "9.5", "spec": [45, 60]}, {"sieve": "4.75", "spec": [31, 46]}, {"sieve": "2.0", "spec": [18, 33]}, {"sieve": "0.425", "spec": [5, 18]}, {"sieve": "0.180", "spec": [3, 13]}, {"sieve": "0.075", "spec": [2, 9]}]}, "base2": {"nameAr": "أساس B (جدول 7-3-4)", "nmsMm": "", "rows": [{"sieve": "37.5", "spec": null}, {"sieve": "25.0", "spec": [100, null]}, {"sieve": "19.0", "spec": [75, 90]}, {"sieve": "12.5", "spec": [65, 80]}, {"sieve": "9.5", "spec": [55, 65]}, {"sieve": "4.75", "spec": [35, 60]}, {"sieve": "2.0", "spec": [20, 35]}, {"sieve": "0.425", "spec": [7, 20]}, {"sieve": "0.180", "spec": [5, 25]}, {"sieve": "0.075", "spec": [3, 7]}]}, "base3": {"nameAr": "أساس C (جدول 7-3-4)", "nmsMm": "", "rows": [{"sieve": "37.5", "spec": null}, {"sieve": "25.0", "spec": [100, null]}, {"sieve": "19.0", "spec": [90, 100]}, {"sieve": "12.5", "spec": [78, 93]}, {"sieve": "9.5", "spec": [57, 72]}, {"sieve": "4.75", "spec": [43, 58]}, {"sieve": "2.0", "spec": [28, 43]}, {"sieve": "0.425", "spec": [13, 28]}, {"sieve": "0.180", "spec": null}, {"sieve": "0.075", "spec": [3, 7]}]}, "surf1": {"nameAr": "سطحي A (جدول 7-3-4)", "nmsMm": "", "rows": [{"sieve": "37.5", "spec": null}, {"sieve": "25.0", "spec": null}, {"sieve": "19.0", "spec": [100, null]}, {"sieve": "12.5", "spec": [75, 90]}, {"sieve": "9.5", "spec": [64, 79]}, {"sieve": "4.75", "spec": [41, 56]}, {"sieve": "2.0", "spec": [23, 37]}, {"sieve": "0.425", "spec": [7, 20]}, {"sieve": "0.180", "spec": [5, 13]}, {"sieve": "0.075", "spec": [3, 8]}]}, "surf2": {"nameAr": "سطحي B (جدول 7-3-4)", "nmsMm": "", "rows": [{"sieve": "37.5", "spec": null}, {"sieve": "25.0", "spec": null}, {"sieve": "19.0", "spec": [100, null]}, {"sieve": "12.5", "spec": [90, 100]}, {"sieve": "9.5", "spec": null}, {"sieve": "4.75", "spec": [46, 60]}, {"sieve": "2.0", "spec": [30, 42]}, {"sieve": "0.425", "spec": [14, 25]}, {"sieve": "0.180", "spec": [8, 16]}, {"sieve": "0.075", "spec": [3, 7]}]}, "surf3": {"nameAr": "سطحي C (جدول 7-3-4)", "nmsMm": "", "rows": [{"sieve": "37.5", "spec": null}, {"sieve": "25.0", "spec": null}, {"sieve": "19.0", "spec": null}, {"sieve": "12.5", "spec": [100, null]}, {"sieve": "9.5", "spec": [90, 100]}, {"sieve": "4.75", "spec": [54, 68]}, {"sieve": "2.0", "spec": [32, 46]}, {"sieve": "0.425", "spec": [14, 25]}, {"sieve": "0.180", "spec": [8, 16]}, {"sieve": "0.075", "spec": [3, 7]}]}}},
    aggQuality731: {"src": "جدول 7-3-1 متطلبات جودة الركام، ص 239 مطبوعة. الرقم = نوع الاستخدام: 1-3 خرسانة إسفلتية (A/B/C)، 4 أساس مستحلب مفتوح، 5 أساس مستحلب كثيف، 6 أساس مستحلب رملي، 7 slurry، 8 معالجة سطحية، 9 طبقة احتكاك، 10 SMA. \"-\" = لا حد.", "types": {"1": "Asphaltic concrete base/wearing courses (Type A)", "2": "Asphaltic concrete base/wearing courses (Type B)", "3": "Asphaltic concrete base/wearing courses (Type C)", "4": "Emulsified asphalt treated base (Open-Graded)", "5": "Emulsified asphalt treated base (Dense-Graded)", "6": "Emulsified asphalt treated base (Sand-Graded)", "7": "Slurry seal", "8": "Surface treatments", "9": "Asphaltic friction course", "10": "Stone mastic asphalt (SMA)"}, "rows": [{"prop": "Los Angeles abrasion, % max", "test": "AASHTO T-96", "limits": {"1": 40, "2": 40, "3": 40, "4": 40, "5": 40, "6": null, "7": 35, "8": 30, "9": 30, "10": 30}}, {"prop": "Sand equivalent, % min (passing No. 4)", "test": "AASHTO T-176", "limits": {"1": 45, "2": 45, "3": 45, "4": null, "5": 40, "6": 45, "7": 45, "8": null, "9": null, "10": 60}}, {"prop": "Density of steel slag coarse, min", "test": "AASHTO T-19", "limits": {"1": 1120, "2": 1040, "3": 960, "4": null, "5": null, "6": null, "7": null, "8": null, "9": null, "10": null}}, {"prop": "Flat and elongated 5:1, % max", "test": "ASTM D-4791", "limits": {"1": 10, "2": 10, "3": 10, "4": null, "5": null, "6": null, "7": null, "8": null, "9": null, "10": 5}}, {"prop": "Plasticity index (passing No. 40), min", "test": "AASHTO T-90", "limits": {"1": 4, "2": 4, "3": 4, "4": null, "5": null, "6": null, "7": null, "8": null, "9": null, "10": "NP"}}, {"prop": "Soundness sodium sulfate, % max", "test": "AASHTO T-104", "limits": {"1": 10, "2": 10, "3": 10, "4": null, "5": 10, "6": 10, "7": 15, "8": 10, "9": 10, "10": 15}}, {"prop": "Soundness magnesium sulfate, % max", "test": "AASHTO T-104", "limits": {"1": 12, "2": 12, "3": 12, "4": null, "5": null, "6": null, "7": null, "8": null, "9": null, "10": 20}}, {"prop": "Percent fracture two faces (passing No. 8), min", "test": "ASTM D-5821", "limits": {"1": 90, "2": 65, "3": 25, "4": 75, "5": 75, "6": null, "7": null, "8": 90, "9": 75, "10": 90}}, {"prop": "Clay content, % max", "test": "AASHTO T-112", "limits": {"1": 0.25, "2": 0.25, "3": 0.25, "4": null, "5": null, "6": null, "7": null, "8": null, "9": null, "10": null}}, {"prop": "Coating and stripping, % min", "test": "AASHTO T-182", "limits": {"1": 95, "2": 95, "3": 95, "4": null, "5": null, "6": null, "7": null, "8": null, "9": 95, "10": null}}, {"prop": "Polishing resistance, % min", "test": "ASTM D-3319", "limits": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null, "8": null, "9": 35, "10": 40}}, {"prop": "Absorption, % max", "test": "AASHTO T-85", "limits": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null, "8": null, "9": null, "10": 2}}, {"prop": "Angularity, % min", "test": "AASHTO T-33", "limits": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null, "8": null, "9": null, "10": 45}}, {"prop": "Durability, % min", "test": "AASHTO T-210", "limits": {"1": null, "2": null, "3": null, "4": null, "5": null, "6": null, "7": null, "8": null, "9": 35, "10": 40}}]},
    layerThicknessCm: { src: 'الجدول 8-5-5، ص 379 PDF (29-8 مطبوعة). سمك تنفيذ الطبقة، لا ينطبق على قياس نواة D3549 إلا إذا قرره المستخدم.',
      rows: [ { layer: 'أساس إسفلتي تدرج 1', max: 10, min: 7 }, { layer: 'أساس إسفلتي تدرج 2', max: 7, min: 5 }, { layer: 'أساس إسفلتي تدرج 3', max: 6, min: 4 },
              { layer: 'سطح علوي تدرج 1', max: 5, min: 3.5 }, { layer: 'سطح علوي تدرج 2', max: 4, min: 3 }, { layer: 'سطح علوي تدرج 3', max: 3, min: 2.5 } ] },
    spray: {
      primeRateLPerM2: { src: 'الجدول 8-3-1، ص 357. ملاحظة 8-3-3: رمل تجفيف لو زاد المرشوش، وتخفيف المستحلب بماء مماثل يستلزم زيادة المعدل.',
        rows: [ { grade: 'MC-70 (MC1) / MC-250 (MC2)', range: [0.50, 1.75] }, { grade: 'SS-1h / CSS-1h (قبل التخفيف بالماء)', range: [0.20, 0.50] } ] },
      tackRateLPerM2: { src: 'الجدول 8-4-1، ص 362',
        rows: [ { grade: 'RC-70 / RC1', range: [0.10, 0.30] }, { grade: 'SS-1h / CSS-1h (قبل التخفيف)', range: [0.20, 0.50] } ] },
      primeTempC: { src: 'الجدول 8-3-2، ص 358',
        rows: [ { grade: 'MC-70 / MC1', range: [50, 80] }, { grade: 'MC-250 / MC2', range: [75, 100] }, { grade: 'SS-1h / CSS-1h', range: [20, 70] } ] },
      tackTempC: { src: 'الجدول 8-4-2، ص 363',
        rows: [ { grade: 'RC-70 / RC1', range: [50, 80] }, { grade: 'SS-1h / CSS-1h', range: [20, 70] } ] }
    },
    surfaceTempMinC: { src: 'الجدول 8-5-4، ص 373: أدنى متوسط حرارة السطح المستقبل حسب سمك الطبقة المدكوكة (سطح علوي أو أساس / تسوية)',
      rows: [ { thickness: 'أقل من 3 سم', topOrBase: 25, leveling: 20 }, { thickness: '3 - 6 سم', topOrBase: 20, leveling: 15 },
              { thickness: '6.1 - 10 سم', topOrBase: 'غير مطلوب', leveling: 10 }, { thickness: 'أكثر من 10 سم', topOrBase: 'غير مطلوب', leveling: 5 } ] },
    mixingTemp: { src: 'بند 8-5-6-1، ص 373', mixingViscosityCst: [150, 190], compactionViscosityCst: [250, 310],
      note: 'لزوجة الخلط 170±20 سنتيستوك والدك 280±30. إسفلت 60/70: لا يقل عن 145°م ولا يزيد عن 180°م عند دخول الخلاطة.', asphalt6070C: [145, 180] },
    moistureAtSpreadingPctMax: { value: 1, drumMixer: 3, src: 'ص 374' },
    mixClassSelection: { src: 'الجدول 8-2-2، ص 355',
      rows: [ { use: 'سريع وشرياني', surface: 'أ', base: 'أ/ب' }, { use: 'تجميعي', surface: 'أ/ب (ب لو المرور < 1500 مركبة/يوم وشاحنات < 5%)', base: null },
              { use: 'محلي', surface: 'ج', base: 'ج' }, { use: 'مناطق صناعية ومواقف شاحنات', surface: 'أ', base: 'أ' }, { use: 'مواقف صغيرة', surface: 'ج', base: 'ج' } ] }
  },
  mot: {
 "id": "mot",
 "nameAr": "دليل وزارة النقل السعودية (مارشال)",
 "nameEn": "Saudi MOT Hot Mix Asphalt Design Guide (Marshall), 2020",
 "refAr": "الدليل المطور لتصميم الخلطات الأسفلتية الساخنة، وزارة النقل السعودية، محرم 1442 / أغسطس 2020. أرقام الصفحات = صفحة PDF والمطبوعة بين قوسين.",
 "status": "بروفايل مستقل. الجداول تُسمى بعنوانها ورقمها المطبوع.",
 "gradings": {
  "src": "جدول 13 Aggregate Grading Requirements، ص PDF 99 (مطبوعة 30). % المار (أدنى، أقصى). الخلية الفارغة = لا حد في المصدر؛ \"100--\" = أدنى 100 بلا أقصى.",
  "unit": "mm",
  "items": {
   "base1": {
    "nameAr": "أساس I (تدرج 1 أساس)",
    "nmsMm": "32",
    "rows": [
     {
      "sieve": "37.5",
      "spec": [
       100,
       null
      ]
     },
     {
      "sieve": "25.0",
      "spec": [
       75,
       90
      ]
     },
     {
      "sieve": "19.0",
      "spec": [
       65,
       80
      ]
     },
     {
      "sieve": "12.5",
      "spec": [
       55,
       70
      ]
     },
     {
      "sieve": "9.5",
      "spec": [
       45,
       60
      ]
     },
     {
      "sieve": "4.75",
      "spec": [
       31,
       46
      ]
     },
     {
      "sieve": "2.0",
      "spec": [
       18,
       33
      ]
     },
     {
      "sieve": "0.425",
      "spec": [
       5,
       18
      ]
     },
     {
      "sieve": "0.180",
      "spec": [
       3,
       13
      ]
     },
     {
      "sieve": "0.075",
      "spec": [
       2,
       9
      ]
     }
    ]
   },
   "base2": {
    "nameAr": "أساس II (تدرج 2 أساس)",
    "nmsMm": "22",
    "rows": [
     {
      "sieve": "37.5",
      "spec": null
     },
     {
      "sieve": "25.0",
      "spec": [
       100,
       null
      ]
     },
     {
      "sieve": "19.0",
      "spec": [
       75,
       90
      ]
     },
     {
      "sieve": "12.5",
      "spec": [
       65,
       80
      ]
     },
     {
      "sieve": "9.5",
      "spec": [
       55,
       65
      ]
     },
     {
      "sieve": "4.75",
      "spec": [
       35,
       60
      ]
     },
     {
      "sieve": "2.0",
      "spec": [
       20,
       35
      ]
     },
     {
      "sieve": "0.425",
      "spec": [
       7,
       20
      ]
     },
     {
      "sieve": "0.180",
      "spec": [
       5,
       25
      ]
     },
     {
      "sieve": "0.075",
      "spec": [
       3,
       7
      ]
     }
    ]
   },
   "base3": {
    "nameAr": "أساس III (تدرج 3 أساس)",
    "nmsMm": "19",
    "rows": [
     {
      "sieve": "37.5",
      "spec": null
     },
     {
      "sieve": "25.0",
      "spec": [
       100,
       null
      ]
     },
     {
      "sieve": "19.0",
      "spec": [
       90,
       100
      ]
     },
     {
      "sieve": "12.5",
      "spec": [
       78,
       93
      ]
     },
     {
      "sieve": "9.5",
      "spec": [
       57,
       72
      ]
     },
     {
      "sieve": "4.75",
      "spec": [
       43,
       58
      ]
     },
     {
      "sieve": "2.0",
      "spec": [
       28,
       43
      ]
     },
     {
      "sieve": "0.425",
      "spec": [
       13,
       28
      ]
     },
     {
      "sieve": "0.180",
      "spec": null
     },
     {
      "sieve": "0.075",
      "spec": [
       3,
       7
      ]
     }
    ]
   },
   "surf1": {
    "nameAr": "سطح I (تدرج 1 سطح)",
    "nmsMm": "16",
    "rows": [
     {
      "sieve": "37.5",
      "spec": null
     },
     {
      "sieve": "25.0",
      "spec": null
     },
     {
      "sieve": "19.0",
      "spec": [
       100,
       null
      ]
     },
     {
      "sieve": "12.5",
      "spec": [
       75,
       90
      ]
     },
     {
      "sieve": "9.5",
      "spec": [
       64,
       79
      ]
     },
     {
      "sieve": "4.75",
      "spec": [
       41,
       56
      ]
     },
     {
      "sieve": "2.0",
      "spec": [
       23,
       37
      ]
     },
     {
      "sieve": "0.425",
      "spec": [
       7,
       20
      ]
     },
     {
      "sieve": "0.180",
      "spec": [
       5,
       13
      ]
     },
     {
      "sieve": "0.075",
      "spec": [
       3,
       8
      ]
     }
    ]
   },
   "surf2": {
    "nameAr": "سطح II (تدرج 2 سطح)",
    "nmsMm": "12.5",
    "rows": [
     {
      "sieve": "37.5",
      "spec": null
     },
     {
      "sieve": "25.0",
      "spec": null
     },
     {
      "sieve": "19.0",
      "spec": [
       100,
       null
      ]
     },
     {
      "sieve": "12.5",
      "spec": [
       90,
       100
      ]
     },
     {
      "sieve": "9.5",
      "spec": [
       78,
       83
      ]
     },
     {
      "sieve": "4.75",
      "spec": [
       46,
       60
      ]
     },
     {
      "sieve": "2.0",
      "spec": [
       30,
       42
      ]
     },
     {
      "sieve": "0.425",
      "spec": [
       14,
       25
      ]
     },
     {
      "sieve": "0.180",
      "spec": [
       8,
       16
      ]
     },
     {
      "sieve": "0.075",
      "spec": [
       3,
       7
      ]
     }
    ]
   },
   "surf3": {
    "nameAr": "سطح III (تدرج 3 سطح)",
    "nmsMm": "9.5",
    "rows": [
     {
      "sieve": "37.5",
      "spec": null
     },
     {
      "sieve": "25.0",
      "spec": null
     },
     {
      "sieve": "19.0",
      "spec": null
     },
     {
      "sieve": "12.5",
      "spec": [
       100,
       null
      ]
     },
     {
      "sieve": "9.5",
      "spec": [
       90,
       100
      ]
     },
     {
      "sieve": "4.75",
      "spec": [
       54,
       68
      ]
     },
     {
      "sieve": "2.0",
      "spec": [
       32,
       46
      ]
     },
     {
      "sieve": "0.425",
      "spec": [
       14,
       25
      ]
     },
     {
      "sieve": "0.180",
      "spec": [
       8,
       16
      ]
     },
     {
      "sieve": "0.075",
      "spec": [
       3,
       7
      ]
     }
    ]
   }
  },
  "notes": [
   "سطح II: حدود مطابقة حرفيًا لحدود خلطة طائف 1 (حد المواصفة).",
   "سطح III: مطابق حرفيًا لـBWC_C الأصلي في المنصة (3/8\": 90-100، #4: 54-68، #10: 32-46، #40: 14-25، #80: 8-16، #200: 3-7).",
   "أساس II: مطابق لخلطة طائف 2 إلا في المنخل 0.180: هنا 5-25 وفي تقرير خلطة 2 هو 5-15. لا يدمج؛ كل مصدر بجانب الآخر.",
   "التطابق في تسمية تدرج 1/2/3 مع جدول سمك الكود 8-5-5 مرجح لكنه استنتاج وليس نصًا."
  ]
 },
 "marshallCriteria": {
  "src": "جدول 12 Marshall Method Design Criteria، ص 100 (مطبوعة 31)",
  "blowsSurface": {
   "A": 75,
   "B": 50,
   "C": 35
  },
  "blowsBase": {
   "A": 75,
   "B": 50,
   "C": 35
  },
  "stabilityKg": {
   "A": 1000,
   "B": 750,
   "C": 500
  },
  "vaPct": 4,
  "vaNote": "قيمة واحدة بلا مدى",
  "flowMm": [
   2,
   4
  ],
  "dustProportion": [
   0.5,
   1.5
  ],
  "minVmaPctByNmsMm": {
   "37.5": 11,
   "25": 12,
   "19": 13,
   "12.5": 14,
   "9.5": 15,
   "4.75": 16
  },
  "modifiedMarshall": "ثبات الأدنى ×2.25 وflow ×1.5 لطريقة Modified Marshall (D5581)",
  "noLimitFor": "الدليل لا يتضمن حد VFA ولا فقد الثبات ولا مدى Va ولا حدود محتوى البيتومين (في الصفحات المراجعة)."
 },
 "marshallProcedure": {
  "src": "ص 101 (مطبوعة 32)",
  "bathC": 60,
  "bathTolC": 1,
  "bathMinutes": [
   30,
   40
  ],
  "loadRateMmPerMin": 50,
  "loadRateTol": 5,
  "testWithinSec": 30,
  "testHeadC": [
   21,
   37.8
  ],
  "note": "تصحيح الثبات لارتفاع غير 63.5 مم"
 },
 "compaction": {
  "src": "جدول 19 Compaction، ص 107 (مطبوعة 38)",
  "standardT245": {
   "blowsLowMedHigh": [
    35,
    50,
    75
   ],
   "trafficNote": "منخفض (<10^4 ESAL) / متوسط / عالٍ (>10^6)",
   "hammerN": 24.5,
   "dropIn": 18,
   "diameterMm": 101.6,
   "heightMm": 63.5
  },
  "modifiedD5581": {
   "blowsLowMedHigh": [
    52,
    75,
    112
   ],
   "hammerN": 98.6,
   "diameterMm": 152.4,
   "heightMm": 95.3
  },
  "viscosity": "حرارة الخلط والدك من لزوجة دورانية (T316) عند 0.17±0.02 و0.28±0.03 Pa.s"
 },
 "jmfTolerance": {
  "src": "جدول 21 Marshall JMF Tolerances (Production)، ص 119 (مطبوعة 50). (a) نتائج JMF والقبول، (b) كما بُني (التسليم النهائي)",
  "surface": {
   "pb": {
    "a": 0.4,
    "b": 0.4
   },
   "sieves": {
    "19": {
     "a": 4,
     "b": 5
    },
    "12.5": {
     "a": 4,
     "b": 5
    },
    "4.75": {
     "a": 5,
     "b": 7
    },
    "2.36": {
     "a": 4,
     "b": 5
    },
    "0.425": {
     "a": 3,
     "b": 4
    },
    "0.180": {
     "a": 2,
     "b": 3
    },
    "0.075": {
     "a": 1.5,
     "b": 2
    }
   }
  },
  "base": {
   "pb": {
    "a": 0.4,
    "b": 0.4
   },
   "sieves": {
    "19": {
     "a": 6,
     "b": 6
    },
    "9.5": {
     "a": 6,
     "b": 8
    },
    "4.75": {
     "a": 6,
     "b": 7
    },
    "2.36": {
     "a": 5,
     "b": 6
    },
    "0.425": {
     "a": 3,
     "b": 4
    },
    "0.075": {
     "a": 1.5,
     "b": 2
    }
   }
  }
 },
 "aggregateQuality": {
  "src": "جدول 11 Aggregate Quality، ص 98 (مطبوعة 29). نفس القيم للأصناف A/B/C، سطح وأساس.",
  "sodiumSulfateLossPctMax": 10,
  "laAbrasionPctMax": 40,
  "clayFriablePctMax": 0.25,
  "sandEquivalent": "Max 45 (كما هو مطبوع في المصدر، غالبًا Min)",
  "flatElongated1to5PctMax": 10
 },
 "hamburg": {
  "src": "جدول 17، ص 103",
  "grooveDepthMm": 12.5,
  "minCyclesPG64orLess": 10000,
  "minCyclesPG70": 15000,
  "minCyclesPG76orMore": 20000,
  "tempC": 50,
  "note": "دورة = تمريرتان. العينات 7±0.5% فراغات (AASHTO T324)"
 },
 "sizeFractions": {
  "src": "جدول 18 Aggregate Size Fractions (Marshall)، ص 104",
  "fractionsMm": [
   "25-37.5",
   "19-25",
   "12.5-19",
   "4.75-12.5",
   "2.00-4.75",
   "0.075-2.36",
   "أنعم من 0.075"
  ]
 },
 "trafficClassesEsal": {
  "src": "ص 98",
  "classes": [
   "أقل من 300 ألف",
   "300 ألف - 3 مليون",
   "3 - 10 مليون",
   "10 - 30 مليون",
   "أكثر من 30 مليون"
  ]
 }
},
  egypt: {
    id: 'egypt', nameAr: 'الكود المصري', nameEn: 'Egyptian Code',
    refAr: 'الكود المصري للطرق، الجزء الرابع (مواد الطرق واختباراتها)، الباب الثالث: الخلطات الأسفلتية.',
    status: 'معايير مارشال من جدول (٣-٣-١). تدرجات الخلطات الساخنة (جدول ١-٥-٩) والباردة (١-٥-١٠ إلى ١-٥-١٢) وسابقة الخلط (١-٥-١٣) والختامية (١-٥-١٤) من الباب الأول بنفس الجزء الرابع. تدرجات المخلوطات الرملية من جدول (٣-١-٢).',
    marshallClassesEgypt: { src: 'جدول (٣-٣-١) المعايير التصميمية للخلطات الأسفلتية طبقًا لحجم المرور، ص 156 مطبوعة (PDF 162)',
      classes: [
        { cls:'light',  nameAr:'طريق خفيف المرور',  stabLb:{ surface:600, base:500 }, vaPct:{ surface:[3,5], base:[2,8]  }, vmaMin:14, blows:35 },
        { cls:'medium', nameAr:'طريق متوسط المرور', stabLb:{ surface:750, base:600 }, vaPct:{ surface:[3,5], base:[3,8]  }, vmaMin:15, blows:50 },
        { cls:'heavy',  nameAr:'طريق ثقيل المرور',  stabLb:{ surface:900, base:700 }, vaPct:{ surface:[3,5], base:null }, vaBasePrinted:'15', vmaMin:15, blows:75 }
      ],
      flow001in: [8, 16],
      unitNote: 'الثبات بالرطل (lb) والانسياب بـ1/100 بوصة كما طُبعا في الجدول؛ تُحوّل تلقائيًا إلى كجم ومم. فراغات الرابطة للمرور الثقيل مطبوعة "15" كما وردت في المصدر.',
      bitumenTolPct: 0.25, bitumenTolSrc: 'نص أسفل جدول (٣-٣-١): تُحدد نسبة الأسفلت من نتائج اختبار مارشال مع حدود سماح ±0.25٪' },
    vfa: 'غير مستخدم في الكود', stabilityLoss: 'غير مستخدم في الكود',
    gradation: null,
    spray: { mode:'kgm2', binderKgPerM2:[0.90,1.25], aggregateKgPerM2:[10.80,13.60],
      src:'جدول (١-٥-١٥) معدلات رش الأسفلت والركام للطبقة الختامية، الباب الأول من الجزء الرابع، ص 46 مطبوعة (PDF 52): جو حار أو بارد، حجر ناتج تكسير أو حاد الزوايا جيد الالتصاق، أسفلت سائل سريع التطاير.',
      srcEn:'Egyptian Code for Roads, Part 4, Chapter 1, Table 1-5-15 Spray rates for the final layer, printed p. 46 (PDF p. 52): hot or cold weather, crushed sharp well-adhering stone, rapid-curing cutback asphalt.' },
    gradings: { src: 'جدول (٣-١-٢) التدرج العام للمواد الصلبة بالمخلوطات الرملية الباردة والساخنة، ص 153 مطبوعة (PDF 159). % المار بالوزن.', srcEn: 'Egyptian Code for Roads, Part 4, Chapter 3, Table 3-1-2 General gradation of solid materials for cold and hot sand mixes, printed p. 153 (PDF p. 159). Percent passing by weight.', unit:'mm', items: {
      surf2b: { nameAr:'سطحية غليظة (٢ب)', nameEn:'Coarse surface mix (2B), Table 1-5-9', nmsMm:'19', asphaltPct:[6.0,6.8],
        src:'جدول (١-٥-٩) تدرجات المواد المستخدمة في طبقات الخلطات الأسفلتية الساخنة، الباب الأول من الجزء الرابع، ص 39 مطبوعة (PDF 45). % المار بالوزن؛ الخلية الفارغة = لا حد مطبوع. خلية 9.5 مم (85-100) أوسع من 12.5 مم (75-100) كما طُبعت.',
        srcEn:'Egyptian Code for Roads, Part 4, Chapter 1, Table 1-5-9 Gradations for hot asphalt mix layers, printed p. 39 (PDF p. 45). Percent passing by weight; blank cell = no printed limit. The 9.5 mm cell (85-100) is printed wider than 12.5 mm (75-100), transcribed as printed.',
        rows: [ { sieve:'19', spec:[100,null] }, { sieve:'12.5', spec:[75,100] }, { sieve:'9.5', spec:[85,100] }, { sieve:'4.75', spec:[60,85] }, { sieve:'2.36', spec:[35,55] }, { sieve:'1.18', spec:[10,22] }, { sieve:'0.60', spec:[6,16] }, { sieve:'0.30', spec:[4,12] }, { sieve:'0.150', spec:[3,8] } ] },
      surf5b: { nameAr:'سطحية رفيعة (٥ب)', nameEn:'Fine surface mix (5B), Table 1-5-9', nmsMm:'19', asphaltPct:[6.5,7.5],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45). خليتا 4.75 مم و2.36 مم كلتاهما (65-80) وخلية 9.5 مم فارغة كما طُبعت.',
        srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45). Both 4.75 mm and 2.36 mm cells read 65-80 and the 9.5 mm cell is blank, as printed.',
        rows: [ { sieve:'19', spec:[100,null] }, { sieve:'12.5', spec:[85,100] }, { sieve:'4.75', spec:[65,80] }, { sieve:'2.36', spec:[65,80] }, { sieve:'1.18', spec:[25,40] }, { sieve:'0.60', spec:[18,30] }, { sieve:'0.30', spec:[10,20] }, { sieve:'0.150', spec:[6,13] }, { sieve:'0.075', spec:[3,10] } ] },
      surf1b: { nameAr:'سطحية حجرية (١ب)', nameEn:'Stone surface mix (1B), Table 1-5-9', nmsMm:'9.5', asphaltPct:[5.5,8.5],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45).',
        rows: [ { sieve:'9.5', spec:[100,null] }, { sieve:'4.75', spec:[85,100] }, { sieve:'2.36', spec:[65,80] }, { sieve:'1.18', spec:[47,68] }, { sieve:'0.60', spec:[30,55] }, { sieve:'0.30', spec:[20,40] }, { sieve:'0.150', spec:[10,24] }, { sieve:'0.075', spec:[3,8] } ] },
      seal3a: { nameAr:'ميكس سيل مفتوحة — دمك (٣أ)', nameEn:'Open Mix Seal, compacted (3A), Table 1-5-9', nmsMm:'9.5', asphaltPct:[4.0,5.0],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45).',
        rows: [ { sieve:'9.5', spec:[100,null] }, { sieve:'4.75', spec:[85,100] }, { sieve:'2.36', spec:[5,20] }, { sieve:'0.075', spec:[0,4] } ] },
      seal3b: { nameAr:'ميكس سيل مفتوحة (٣ب)', nameEn:'Open Mix Seal (3B), Table 1-5-9', nmsMm:'12.5', asphaltPct:[4.0,5.0],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45).',
        rows: [ { sieve:'12.5', spec:[100,null] }, { sieve:'9.5', spec:[70,100] }, { sieve:'4.75', spec:[40,60] }, { sieve:'2.36', spec:[5,20] }, { sieve:'0.075', spec:[0,4] } ] },
      base1a: { nameAr:'أساس مكدام (١أ)', nameEn:'Macadam base (1A), Table 1-5-9', nmsMm:'63', asphaltPct:[3.0,4.5],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45).',
        rows: [ { sieve:'63', spec:[100,null] }, { sieve:'37.5', spec:[35,70] }, { sieve:'19', spec:[0,15] }, { sieve:'2.36', spec:[0,5] }, { sieve:'0.075', spec:[0,3] } ] },
      base2d: { nameAr:'أساس مفتوحة (٢د)', nameEn:'Open-graded base (2D), Table 1-5-9', nmsMm:'25', asphaltPct:[4.0,6.0],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45).',
        rows: [ { sieve:'25', spec:[100,null] }, { sieve:'19', spec:[70,100] }, { sieve:'9.5', spec:[35,60] }, { sieve:'4.75', spec:[15,45] }, { sieve:'2.36', spec:[5,20] }, { sieve:'0.075', spec:[0,4] } ] },
      base5d: { nameAr:'أساس مفتوحة (٥د)', nameEn:'Open-graded base (5D), Table 1-5-9', nmsMm:'37.5', asphaltPct:[4.0,6.0],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45). خلية 19 مم (5-80) وخلية 12.5 مم فارغة كما طُبعتا.',
        srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45). The 19 mm cell reads 5-80 and the 12.5 mm cell is blank, as printed.',
        rows: [ { sieve:'37.5', spec:[100,null] }, { sieve:'25', spec:[70,100] }, { sieve:'19', spec:[5,80] }, { sieve:'9.5', spec:[35,60] }, { sieve:'4.75', spec:[10,30] }, { sieve:'2.36', spec:[5,20] }, { sieve:'0.075', spec:[0,4] } ] },
      base3d: { nameAr:'أساس غليظة (٣د)', nameEn:'Coarse base (3D), Table 1-5-9', nmsMm:'19', asphaltPct:[6.8,9.0],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45). نسبة الأسفلت (6.8-9.0) كما طُبعت.',
        srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45). Asphalt content 6.8-9.0% as printed.',
        rows: [ { sieve:'19', spec:[100,null] }, { sieve:'12.5', spec:[75,100] }, { sieve:'9.5', spec:[45,70] }, { sieve:'4.75', spec:[30,50] }, { sieve:'2.36', spec:[20,35] }, { sieve:'0.60', spec:[5,20] }, { sieve:'0.30', spec:[3,12] }, { sieve:'0.150', spec:[2,8] }, { sieve:'0.075', spec:[0,4] } ] },
      base3h: { nameAr:'أساس غليظة (٣هـ)', nameEn:'Coarse base (3H), Table 1-5-9', nmsMm:'37.5', asphaltPct:[6.0,6.8],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45). خلية 9.5 مم (85-100) أوسع من 19 مم (60-85) وخلية 12.5 مم فارغة وخلية 0.30 مم (12-23) أوسع من 0.60 مم (5-20)، كلها كما طُبعت.',
        srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45). The 9.5 mm cell (85-100) is printed wider than 19 mm (60-85), the 12.5 mm cell is blank, and the 0.30 mm cell (12-23) is wider than 0.60 mm (5-20); all transcribed as printed.',
        rows: [ { sieve:'37.5', spec:[100,null] }, { sieve:'25', spec:[75,100] }, { sieve:'19', spec:[60,85] }, { sieve:'9.5', spec:[85,100] }, { sieve:'4.75', spec:[50,70] }, { sieve:'2.36', spec:[30,50] }, { sieve:'0.60', spec:[5,20] }, { sieve:'0.30', spec:[12,23] }, { sieve:'0.150', spec:[2,8] }, { sieve:'0.075', spec:[0,4] } ] },
      base4d: { nameAr:'أساس كثيفة (٤د)', nameEn:'Dense base (4D), Table 1-5-9', nmsMm:'37.5', asphaltPct:[5.5,7.0],
        src:'جدول (١-٥-٩)، ص 39 مطبوعة (PDF 45).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-9, printed p. 39 (PDF p. 45).',
        rows: [ { sieve:'37.5', spec:[100,null] }, { sieve:'19', spec:[70,90] }, { sieve:'9.5', spec:[55,75] }, { sieve:'4.75', spec:[45,66] }, { sieve:'2.36', spec:[30,50] }, { sieve:'0.60', spec:[19,30] }, { sieve:'0.30', spec:[12,23] }, { sieve:'0.150', spec:[2,6] }, { sieve:'0.075', spec:[0,8] } ] },
      baseColdCoarse: { nameAr:'أساس بارد — ركام خشن (جدول ١-٥-١٠)', nameEn:'Cold base - coarse aggregate, Table 1-5-10', nmsMm:'25',
        src:'جدول (١-٥-١٠) تدرج الركام الخشن لطبقة الأساس على البارد، ص 41 مطبوعة (PDF 47).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-10 Coarse aggregate gradation for cold-laid base, printed p. 41 (PDF p. 47).',
        rows: [ { sieve:'25', spec:[100,null] }, { sieve:'19', spec:[90,100] }, { sieve:'9.5', spec:[30,65] }, { sieve:'4.75', spec:[5,25] }, { sieve:'2.36', spec:[0,5] } ] },
      baseColdSand: { nameAr:'أساس بارد — رمل (جدول ١-٥-١١)', nameEn:'Cold base - sand, Table 1-5-11', nmsMm:'4.75',
        src:'جدول (١-٥-١١) تدرج الرمل لطبقة الأساس على البارد، ص 42 مطبوعة (PDF 48).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-11 Sand gradation for cold-laid base, printed p. 42 (PDF p. 48).',
        rows: [ { sieve:'4.75', spec:[88,100] }, { sieve:'2.0', spec:[70,90] }, { sieve:'0.425', spec:[35,65] }, { sieve:'0.180', spec:[10,40] }, { sieve:'0.075', spec:[0,8] } ] },
      baseColdA: { nameAr:'أساس بارد — مخلوط تدرج (أ) (جدول ١-٥-١٢)', nameEn:'Cold base - combined gradation (A), Table 1-5-12', nmsMm:'25',
        src:'جدول (١-٥-١٢) التدرج المشترك لطبقة الأساس على البارد، ص 42 مطبوعة (PDF 48).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-12 Combined gradation for cold-laid base, printed p. 42 (PDF p. 48).',
        rows: [ { sieve:'25', spec:[100,null] }, { sieve:'19', spec:[75,90] }, { sieve:'9.5', spec:[45,65] }, { sieve:'4.75', spec:[30,50] }, { sieve:'2.0', spec:[15,25] }, { sieve:'0.425', spec:[8,25] }, { sieve:'0.180', spec:[2,15] }, { sieve:'0.075', spec:[0,3] } ] },
      baseColdB: { nameAr:'أساس بارد — مخلوط تدرج (ب) (جدول ١-٥-١٢)', nameEn:'Cold base - combined gradation (B), Table 1-5-12', nmsMm:'25',
        src:'جدول (١-٥-١٢) التدرج المشترك لطبقة الأساس على البارد، ص 42 مطبوعة (PDF 48).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-12 Combined gradation for cold-laid base, printed p. 42 (PDF p. 48).',
        rows: [ { sieve:'25', spec:[100,null] }, { sieve:'19', spec:[100,null] }, { sieve:'9.5', spec:[50,75] }, { sieve:'4.75', spec:[35,55] }, { sieve:'2.0', spec:[20,40] }, { sieve:'0.425', spec:[10,25] }, { sieve:'0.180', spec:[5,15] }, { sieve:'0.075', spec:[0,3] } ] },
      premix1: { nameAr:'سابقة الخلط — نوع (١) (جدول ١-٥-١٣)', nameEn:'Pre-mix macadam type (1), Table 1-5-13', nmsMm:'50',
        src:'جدول (١-٥-١٣) التدرج العام لركام سابقة الخلط بمحطات الخلط، ص 44 مطبوعة (PDF 50).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-13 General gradation of pre-mix macadam aggregate, printed p. 44 (PDF p. 50).',
        rows: [ { sieve:'50', spec:[100,null] }, { sieve:'37.5', spec:[90,100] }, { sieve:'25', spec:[20,45] }, { sieve:'9.5', spec:[0,20] }, { sieve:'4.75', spec:[0,5] } ] },
      premix2: { nameAr:'سابقة الخلط — نوع (٢) (جدول ١-٥-١٣)', nameEn:'Pre-mix macadam type (2), Table 1-5-13', nmsMm:'50',
        src:'جدول (١-٥-١٣)، ص 44 مطبوعة (PDF 50).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-13, printed p. 44 (PDF p. 50).',
        rows: [ { sieve:'50', spec:[100,null] }, { sieve:'37.5', spec:[95,100] }, { sieve:'25', spec:[35,70] }, { sieve:'9.5', spec:[10,30] }, { sieve:'4.75', spec:[0,5] } ] },
      premix3: { nameAr:'سابقة الخلط — نوع (٣) (جدول ١-٥-١٣)', nameEn:'Pre-mix macadam type (3), Table 1-5-13', nmsMm:'37.5',
        src:'جدول (١-٥-١٣)، ص 44 مطبوعة (PDF 50).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-13, printed p. 44 (PDF p. 50).',
        rows: [ { sieve:'37.5', spec:[100,null] }, { sieve:'25', spec:[90,100] }, { sieve:'19', spec:[30,55] }, { sieve:'12.5', spec:[0,10] }, { sieve:'9.5', spec:[0,5] } ] },
      premix4: { nameAr:'سابقة الخلط — نوع (٤) (جدول ١-٥-١٣)', nameEn:'Pre-mix macadam type (4), Table 1-5-13', nmsMm:'37.5',
        src:'جدول (١-٥-١٣)، ص 44 مطبوعة (PDF 50).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-13, printed p. 44 (PDF p. 50).',
        rows: [ { sieve:'37.5', spec:[100,null] }, { sieve:'25', spec:[90,100] }, { sieve:'19', spec:[40,75] }, { sieve:'12.5', spec:[15,35] }, { sieve:'9.5', spec:[0,15] }, { sieve:'4.75', spec:[0,5] } ] },
      premix5: { nameAr:'سابقة الخلط — نوع (٥) (جدول ١-٥-١٣)', nameEn:'Pre-mix macadam type (5), Table 1-5-13', nmsMm:'25',
        src:'جدول (١-٥-١٣)، ص 44 مطبوعة (PDF 50).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-13, printed p. 44 (PDF p. 50).',
        rows: [ { sieve:'25', spec:[100,null] }, { sieve:'19', spec:[90,100] }, { sieve:'9.5', spec:[20,55] }, { sieve:'4.75', spec:[0,10] }, { sieve:'2.36', spec:[0,5] } ] },
      final114: { nameAr:'الطبقة الختامية (جدول ١-٥-١٤)', nameEn:'Final (seal) layer, Table 1-5-14', nmsMm:'12.5',
        src:'جدول (١-٥-١٤) تدرج ركام الطبقة الختامية، ص 46 مطبوعة (PDF 52).', srcEn:'Egyptian Code, Part 4, Chapter 1, Table 1-5-14 Final layer aggregate gradation, printed p. 46 (PDF p. 52).',
        rows: [ { sieve:'12.5', spec:[100,null] }, { sieve:'9.5', spec:[85,100] }, { sieve:'4.75', spec:[10,30] }, { sieve:'2.36', spec:[0,10] }, { sieve:'1.18', spec:[0,5] } ] },
      sandA: { nameAr:'مخلوط رملي — تدرج (أ)', nameEn:'Sand mix - gradation (A)', nmsMm:'19', rows: [
        { sieve:'19', spec:[100,null] }, { sieve:'12.5', spec:[85,100] }, { sieve:'9.5', spec:[75,100] }, { sieve:'4.75', spec:[50,85] },
        { sieve:'2.0', spec:[30,70] }, { sieve:'0.425', spec:[15,40] }, { sieve:'0.180', spec:[8,30] }, { sieve:'0.075', spec:[0,10] } ] },
      sandB: { nameAr:'مخلوط رملي — تدرج (ب)', nameEn:'Sand mix - gradation (B)', nmsMm:'12.5', rows: [
        { sieve:'19', spec:null }, { sieve:'12.5', spec:[100,null] }, { sieve:'9.5', spec:[90,100] }, { sieve:'4.75', spec:[75,100] },
        { sieve:'2.0', spec:[70,90] }, { sieve:'0.425', spec:[30,70] }, { sieve:'0.180', spec:[10,40] }, { sieve:'0.075', spec:[5,12] } ] },
      sandC: { nameAr:'مخلوط رملي — تدرج (ج)', nameEn:'Sand mix - gradation (C)', nmsMm:'4.75', rows: [
        { sieve:'4.75', spec:[100,null] }, { sieve:'2.0', spec:[90,100] },
        { sieve:'0.425', spec:[45,85] }, { sieve:'0.180', spec:[10,35] }, { sieve:'0.075', spec:[5,10] } ] } } }
  },
  ms2: {
    id: 'ms2', nameAr: 'MS-2', nameEn: 'Asphalt Institute MS-2',
    refAr: 'MS-2 (فئات المرور)', status: 'الحدود حسب فئة المرور: مدخل مستخدم.',
    trafficClasses: null, minVmaPct: { value: null, src: 'مدخل مستخدم' }, vmaBasis: 'Gsb', gradation: null
  },
  custom: {
    id: 'custom', nameAr: 'بروفايل مخصص', nameEn: 'Custom profile', refAr: 'يدخله المستخدم', status: 'كل الحدود مدخل مستخدم.', gradation: null
  }
};
/* ASPH_GAPS نُقلت إلى BUILD_PLAN.md (سجل داخلي) — لا تُعرض في المنصة بقرار المستخدم */
