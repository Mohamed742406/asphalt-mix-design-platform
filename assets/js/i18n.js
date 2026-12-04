/* ===== تبديل لغة الواجهة عربي/إنجليزي (v4) =====
   قاموس نصوص ثابتة + ترجمة تلقائية لأي إعادة رسم عبر MutationObserver.
   الاتجاه RTL ثابت مثل باقي منصات المستخدم؛ التقارير إنجليزية أصلًا. */
window.I18N = (function(){
const D = {
/* الشريط الجانبي */
'لوحة التحكم':'Control Panel','الرئيسية':'Home','الركام':'Aggregates','التحليل المنخلي':'Sieve Analysis','تصميم الخلطة':'Mix Design','مارشال':'Marshall','الوزن النوعي الأقصى':'Max Specific Gravity','ضبط الجودة':'Quality Control','الاستخلاص':'Extraction','الكور والسمك':'Cores & Thickness','الكميات':'Quantities','الرش MC / RC':'Spray MC / RC','اختبارات البيتومين':'Bitumen Tests','الاختراق':'Penetration','نقطة اللين':'Softening Point','الاستطالة':'Ductility','الوميض كليفلاند':'Cleveland Flash','الكثافة بالبكنومتر':'Pycnometer Density','اللزوجة الحركية':'Kinematic Viscosity','طيّ القائمة':'Collapse menu','طيّ / فتح القائمة':'Collapse / expand menu','منظومة القصبي':'Elkasaby Platform',
/* شريط البروفايل والرئيسية */
'بروفايل المواصفة النشط':'Active spec profile','لون المنصة':'Platform color','تبديل الوضع الليلي/النهاري':'Toggle dark/light mode','كحلي':'Navy','أخضر':'Green','عنابي':'Maroon','رملي':'Sand','فتح الصورة بالحجم الكامل':'Open image full size','البروفايلات':'Profiles','لوحة التحكم — Control Panel':'Control Panel','اختر بروفايل المواصفة أعلى الصفحة. كل بروفايل مستقل بحدوده ووحداته ومرجعه، وكل تقرير يطبع اسم البروفايل واسم الطريقة والمرجع.':'Choose the spec profile at the top of the page. Each profile is independent with its own limits, units and reference, and every report prints the profile name, method and reference.',
/* شريط أزرار التبويبات */
'تحميل مثال تجريبي':'Load demo example','تصدير':'Export','استيراد':'Import','تصدير إكسيل':'Export Excel','نمط التقرير:':'Report style:','مرجع المواصفة':'Spec reference','طباعة التقرير':'Print report','إعادة تعيين':'Reset','قفل النتائج':'Lock results','إلغاء قفل النتائج':'Unlock results','هذا القسم مقفل. اضغط «إلغاء قفل النتائج» للتعديل أو إعادة التعيين.':'This section is locked. Press "Unlock results" to edit or reset.','كلاسيكي':'Classic','رسمي':'Formal','مختصر':'Compact','مؤطر':'Framed','إغلاق':'Close',
/* أزرار عامة */
'صفوف':'Rows','عمود لكل عينة':'Column per specimen','عمود لكل كور':'Column per core','عمود لكل بلتة':'Column per pad','حذف':'Delete','تحميل':'Load','حفظ التصميم الحالي':'Save current design','+ عينة':'+ Specimen','+ مجموعة':'+ Set','+ كور':'+ Core','+ بلتة':'+ Pad','+ طبقة':'+ Layer','+ خامة':'+ Material','+ ركام':'+ Aggregate','+ قراءة':'+ Reading','+ تحديد':'+ Add','+ منخل':'+ Sieve','+ منخل إضافي':'+ Extra sieve','+ إضافة خامة':'+ Add material','+ إضافة منخل':'+ Add sieve','+ إضافة جدول تدرج جديد':'+ New grading table','+ اختبار رش':'+ Spray test','+ عينة AC% جديدة':'+ New AC% specimen','حذف الخامة':'Delete material','حذف الجدول':'Delete table','حذف العينة':'Delete specimen','حذف الطبقة':'Delete layer','إضافة للخلطة':'Add to blend','إضافة مناخل معامل النعومة (9.2)':'Add fineness-modulus sieves (9.2)','سحب من تبويب التحليل المنخلي (C136)':'Pull from Sieve Analysis tab (C136)','سحب Gmm من تبويب Gmm':'Pull Gmm from Gmm tab','سحب Pb ونسب الركام من تبويب تصميم الخلطة (للطبقة الأولى)':'Pull Pb and aggregate ratios from Mix Design tab (first layer)','توليد أرقام عشوائية (دالة عشوائية، 5.2.1 وNote 4)':'Generate random numbers (random function, 5.2.1 & Note 4)','رفع البيانات ⟵ الجهاز':'Upload data from device','تنزيل البيانات ⟶ الجهاز':'Download data to device','تسجيل خروج':'Sign out','دخول':'Sign in','تسجيل الدخول بحساب Google':'Sign in with Google','MC (طبقة أولية / Prime)':'MC (Prime coat)','RC (طبقة لاصقة / Tack)':'RC (Tack coat)',
/* عناوين الأقسام */
'التحليل المنخلي للركام — Sieve Analysis of Fine and Coarse Aggregates':'Sieve Analysis of Fine and Coarse Aggregates — C136','بيانات العينة':'Sample data','1. قائمة المناخل (موحّدة لكل الخامات)':'1. Sieve list (common to all materials)','2. التدرج لكل خامة':'2. Grading per material','تصميم الخلطة — Job Mix Formula (التدرج المجمّع وحدود JMF)':'Job Mix Formula — combined grading and JMF limits','مكتبة الخامات والجداول المخصصة':'Materials library and custom tables','التصميمات المحفوظة':'Saved designs','الركام ونسب الخلط':'Aggregates and blend ratios','2. العينات التجريبية بنسب أسفلت مختلفة (AC%)':'2. Trial specimens at different asphalt contents (AC%)','منحنيات تصميم مارشال (مقابل AC%)':'Marshall design curves (vs AC%)','3. تحديد نسبة البيتومين المثلى (OBC)':'3. Optimum binder content (OBC)','اختبار مارشال — Marshall Stability, Flow & Volumetrics':'Marshall Stability, Flow & Volumetrics — D6927','حدود المواصفة':'Specification limits','المجموعات (محتوى البيتومين)':'Sets (binder content)','العينات':'Specimens','نتائج المجموعات':'Set results','الوزن النوعي الأقصى للخلطة — Theoretical Maximum Specific Gravity (Gmm)':'Theoretical Maximum Specific Gravity (Gmm) — D2041','بيانات الإدخال والحسابات باستخدام متوسط Gmm':'Input data and calculations using average Gmm','كور الرصف: السمك والكثافة والدمك':'Pavement cores: thickness, density and compaction','تحديد مواقع الكورات عشوائيًا — Random Core Locations (D3665)':'Random Core Locations (D3665)','حساب كميات الخلطة والرابط والركام':'Mix, binder and aggregate quantities','ملخص مشتريات الخامات (كل الطبقات)':'Materials purchase summary (all layers)','معدل رش الرابط (طبقة أولية / لاصقة) بالبلتات':'Binder spray rate (prime / tack) by pads','الاختراق — Penetration of Bituminous Materials':'Penetration of Bituminous Materials — D5','القراءات (0.1 مم)':'Readings (0.1 mm)','النتيجة':'Result','نقطة اللين — Softening Point (Ring-and-Ball)':'Softening Point (Ring-and-Ball) — D36','الاستطالة — Ductility of Bituminous Materials':'Ductility of Bituminous Materials — D113','القراءات (سم)':'Readings (cm)','نقطة الوميض والاشتعال — Cleveland Open Cup':'Flash and Fire Points — Cleveland Open Cup — D92','الكثافة والوزن النوعي — Density of Semi-Solid Bituminous Materials (Pycnometer)':'Density of Semi-Solid Bituminous Materials (Pycnometer) — D70','اللزوجة الحركية — Kinematic Viscosity of Asphalts':'Kinematic Viscosity of Asphalts — D2170','اختبار الاستخلاص':'Extraction test','اختبار التدرج':'Gradation test','اختبار تغير الكتلة':'Mass change test','3. ظروف الاختبار':'3. Test conditions','3. ظروف وطريقة الاختبار':'3. Test conditions and method','ظروف وطريقة الاختبار':'Test conditions and method','معلومات المعدات':'Equipment information','4. ملاحظات':'4. Notes','المزامنة السحابية — Firebase':'Cloud sync — Firebase',
/* حقول شائعة */
'المشروع':'Project','التاريخ':'Date','الفاحص':'Tested by','العينة':'Sample','رقم العينة':'Sample No.','المصدر':'Source','رقم الخلطة':'Mix No.','ملاحظات':'Notes','النوع':'Type','الكمية':'Quantity','الوحدة':'Unit','المتوسط':'Average','الحد':'Limit','الاسم':'Name','التوقيع':'Signature','البند':'Item','الموقع':'Location','الطبقة':'Layer','الخامة':'Material','درجة الحرارة':'Temperature','الوقت':'Time','الحمولة':'Load','الطريقة':'Method','القيمة':'Value','المحطة':'Plant','العمل':'Work','المادة':'Material'
};
Object.assign(D, window.I18N_DICT2 || {});
{ const nd = {}; for (const k in D) nd[k.replace(/\u00a0/g,' ').replace(/ {2,}/g,' ')] = D[k]; for (const k in D) delete D[k]; Object.assign(D, nd); }
const RD = {}; for (const k in D) RD[D[k]] = k;
let lang = 'ar';
try { lang = localStorage.getItem('asph_lang') === 'en' ? 'en' : 'ar'; } catch(e){}
const orig = new WeakMap();
let applying = false;
const RX = [
[/^فحص الفقد ([\d.]+)% ضمن ([\d.]+)% \(([^)]+)\)\.?$/, (m)=>'Loss check '+m[1]+'% within '+m[2]+'% ('+m[3]+').'],
[/^مجموعة (\d+) عينة (\d+): امتصاص ([\d.]+)% أكبر من 2%: (.*)$/, (m)=>'Set '+m[1]+' specimen '+m[2]+': absorption '+m[3]+'% above 2%: '+m[4].replace('فوقها يلزم D1188 أو D6752','above it D1188 or D6752 required')],
[/^فوقها يلزم (D1188 أو D6752)$/, (m)=>'above it D1188 or D6752 required'],
[/^مجموع المحجوز \+ الصينية = ([\d.]+) جم، الفرق عن وزن الركام الجاف ([\d.]+)%\.?$/, (m)=>'Sum retained + pan = '+m[1]+' g, difference from dry aggregate mass '+m[2]+'%.'],
[/^إجمالي الركام حسب النوع \(طن\): ركام خشن ([\d.]+) \| ركام ناعم ([\d.]+) \| فيلر ([\d.]+)$/, (m)=>'Total aggregate by type (t): coarse '+m[1]+' | fine '+m[2]+' | filler '+m[3]],
[/^المتوسط \((\d+) كور\)$/, (m)=>'Average ('+m[1]+' cores)'],
[/^([\d.]+) °م$/, (m)=>m[1]+' °C'],
[/^([\d.]+) سم$/, (m)=>m[1]+' cm'],
[/^([\d.]+) مم$/, (m)=>m[1]+' mm'],
[/^([\d.]+) كجم\/م3$/, (m)=>m[1]+' kg/m³'],
[/^([\d.]+) مم2\/ث$/, (m)=>m[1]+' mm²/s'],
[/^([\d.]+) مللي باسكال\.ث$/, (m)=>m[1]+' mPa·s'],
[/^تصحيح ([+\-]?[\d.]+)°م \(([^)]+)\)$/, (m)=>'Correction '+m[1]+'°C ('+m[2]+')'],
[/^حد المعدل: (.*?) \| حد الحرارة: (.*)$/, (m)=>'Rate limit: '+m[1].replace('غير محدد','not set').replace(/لتر\/م2/g,'L/m²')+' | Temperature limit: '+m[2].replace('غير محدد','not set')],
[/^([\d.]+) مم \(حد أدنى ([\d.]+) كجم\)$/, (m)=>m[1]+' mm (min '+m[2]+' kg)'],
[/^العينة (\d+): الوزن الجاف ([\d.]+) جم أقل من الحد الأدنى ([\d.]+) كجم للحجم الاسمي الأقصى ([\d.]+) مم \((.*)\)\.$/, (m)=>'Specimen '+m[1]+': dry mass '+m[2]+' g is below the minimum '+m[3]+' kg for nominal maximum size '+m[4]+' mm ('+m[5].replace('جدول','Table')+').'],
[/^درجة (?:حرارة ماء الغمر|الحرارة) ([\d.]+)°م خارج ([\d.]+)±([\d.]+)°م \((.*)\)\.$/, (m)=>'Temperature '+m[1]+'°C is outside '+m[2]+'±'+m[3]+'°C ('+m[4]+').'],
[/^مدى (.*) بين العينات \(([\d.]+)\) يتجاوز حد d2s لمشغل واحد \(([\d.]+)\) \((.*)\)\.$/, (m)=>'Range of '+m[1].replace('الوزن النوعي','relative density').replace('الظاهري','apparent').replace('الامتصاص','absorption')+' between specimens ('+m[2]+') exceeds the single-operator d2s limit ('+m[3]+') ('+m[4].replace('جدول 1 (مشغل واحد)','Table 1, single operator')+').'],
[/^العينة (\d+): وزن SSD \(([\d.]+) جم\) خارج ([\d.]+)±([\d.]+) جم \((.*)\)\.$/, (m)=>'Specimen '+m[1]+': SSD mass ('+m[2]+' g) is outside '+m[3]+'±'+m[4]+' g ('+m[5]+').'],
[/^العينة (\d+): وزن عينة القارورة \(([\d.]+) جم\) خارج ([\d.]+)±([\d.]+) جم \((.*)\)\.$/, (m)=>'Specimen '+m[1]+': flask specimen mass ('+m[2]+' g) is outside '+m[3]+'±'+m[4]+' g ('+m[5]+').'],
[/^اختبار (\d+)$/, (m)=>'Test '+m[1]],
[/^([\d.]+) → ([\d.]+) مم \((\d+)±(\d+) جم\)$/, (m)=>m[1]+' → '+m[2]+' mm ('+m[3]+'±'+m[4]+' g)'],
[/^اختبار (\d+): كتلة الجزء ([\d.]+ → [\d.]+) مم \(([\d.]+) جم\) خارج ([\d.]+)±([\d.]+) جم \((.*)\)\.$/, (m)=>'Test '+m[1]+': fraction mass '+m[2]+' mm ('+m[3]+' g) is outside '+m[4]+'±'+m[5]+' g ('+m[6].replace('جدول','Table')+').'],
[/^اختبار (\d+): كتلة العينة ([\d.]+) جم خارج ([\d.]+)±([\d.]+) جم \((.*)\)\.$/, (m)=>'Test '+m[1]+': sample mass '+m[2]+' g is outside '+m[3]+'±'+m[4]+' g ('+m[5].replace('جدول','Table')+').'],
[/^اختبار (\d+): الكتلة النهائية أكبر من الأصلية\.$/, (m)=>'Test '+m[1]+': final mass is greater than the original mass.'],
[/^عدد الكرات ([\d.]+) غير (\d+) للتدرج ([A-D]) \((.*)\)\.$/, (m)=>'Number of spheres '+m[1]+' is not '+m[2]+' for grading '+m[3]+' ('+m[4]+').'],
[/^كتلة الشحنة ([\d.]+) جم خارج ([\d.]+)±([\d.]+) جم للتدرج ([A-D]) \((.*)\)\.$/, (m)=>'Charge mass '+m[1]+' g is outside '+m[2]+'±'+m[3]+' g for grading '+m[4]+' ('+m[5]+').'],
[/^عدد الدورات ([\d.]+) غير (\d+) \((.*)\)\.$/, (m)=>'Revolutions '+m[1]+' is not '+m[2]+' ('+m[3]+').'],
[/^السرعة ([\d.]+) لفة\/د خارج ([\d.]+) إلى ([\d.]+) \((.*)\)\.$/, (m)=>'Speed '+m[1]+' rpm is outside '+m[2]+' to '+m[3]+' ('+m[4]+').'],
[/^حرارة الفرن ([\d.]+)°م خارج ([\d.]+)±([\d.]+)°م \((.*)\)\.$/, (m)=>'Oven temperature '+m[1]+'°C is outside '+m[2]+'±'+m[3]+'°C ('+m[4]+').'],
[/^اختبار (\d+): نسبة فقد 100 دورة إلى فقد 500 دورة = ([\d.]+) وتزيد على ([\d.]+) \((.*): المفروض ألا تتجاوزه كثيرًا لخامة منتظمة الصلادة\)\.$/, (m)=>'Test '+m[1]+': ratio of loss at 100 revolutions to loss at 500 revolutions = '+m[2]+', above '+m[3]+' ('+m[4].replace('ملاحظة','Note')+': should not greatly exceed it for material of uniform hardness).'],
[/^الفرق بين النتيجتين ([\d.]+) نقطة يتجاوز ([\d.]+)% من متوسطهما \(([\d.]+)\) \((.*)\)\.$/, (m)=>'Difference between the two results '+m[1]+' points exceeds '+m[2]+'% of their average ('+m[3]+') ('+m[4]+').'],
[/^الصف (\d+): عدد\/كتلة مجموعة أكبر من إجمالي المختبر\.$/, (m)=>'Row '+m[1]+': a group count/mass exceeds the tested total.'],
[/^الصف (\d+): مجموع المفلطحة والمستطيلة أكبر من إجمالي المختبر\.$/, (m)=>'Row '+m[1]+': flat plus elongated exceeds the tested total.'],
[/^الصف (\d+): الجزء يمثل ([\d.]+)% من العينة \(أقل من (\d+)%\)، والمواصفة تطلب تقليل الأجزاء (\d+)% فأكثر فقط \((.*)\)\.$/, (m)=>'Row '+m[1]+': the fraction is '+m[2]+'% of the sample (below '+m[3]+'%); the specification requires reducing only fractions of '+m[4]+'% or more ('+m[5]+').'],
[/^كتلة العينة ([\d.]+) كجم أقل من الحد الأدنى ([\d.]+) كجم للحجم الاسمي الأقصى ([\d.]+) مم \((.*)\)\.$/, (m)=>'Sample mass '+m[1]+' kg is below the minimum '+m[2]+' kg for nominal maximum size '+m[3]+' mm ('+m[4]+').'],
[/^مقارنة بجدول 7-3-1 \(نوع (\d+)\)$/, (m)=>'Comparison with Table 7.3.1 (type '+m[1]+')'],
[/^(مطابق |غير مطابق )?حد (أقصى|أدنى) ([\d.]+)$/, (m)=>(m[1]?(m[1].trim()==='مطابق'?'Meets, ':'Does not meet, '):'')+(m[2]==='أقصى'?'max ':'min ')+m[3]],
[/^الوزن النوعي للمحلول قبل الاستخدام \(([\d.]+) إلى ([\d.]+)\)$/, (m)=>'Solution specific gravity before use ('+m[1]+' to '+m[2]+')'],
[/^[\d.]+( و[\d.]+)+$/, (m)=>m[0].replace(/ و/g,' and ')],
[/^الجزء (\d+): المحجوز بعد الاختبار أكبر من الكتلة قبل الاختبار\.$/, (m)=>'Fraction '+m[1]+': the mass retained after the test is larger than the mass before the test.'],
[/^الجزء (\d+): كتلة العينة ([\d.]+) جم خارج ([\d.]+)±([\d.]+) جم \((.*)\)\.$/, (m)=>'Fraction '+m[1]+': sample mass '+m[2]+' g is outside '+m[3]+'±'+m[4]+' g ('+m[5].replace(/ و/g,' and ')+').'],
[/^الجزء (\d+): يمثل ([\d.]+)% من العينة \(أقل من (\d+)%\) فيُعطى فقدًا مساويًا لمتوسط الجزء الأصغر والأكبر التاليين أو لأحدهما إن غاب الآخر \((.*)\)\.$/, (m)=>'Fraction '+m[1]+': it is '+m[2]+'% of the sample (below '+m[3]+'%), so it takes the average loss of the next smaller and next larger size, or of the one present ('+m[4].replace(/ و/g,' and ')+').'],
[/^الجزء (\d+): لم يُدخل تدرجه في العينة الأصلية، لن يدخل في المتوسط الموزون\.$/, (m)=>'Fraction '+m[1]+': its grading in the original sample was not entered, so it is left out of the weighted average.'],
[/^مجموع التدرج المدخل ([\d.]+)% وليس 100%\.$/, (m)=>'The entered grading adds up to '+m[1]+'%, not 100%.'],
[/^الوزن النوعي للمحلول ([\d.]+) خارج ([\d.]+) إلى ([\d.]+) \((.*)\)\.$/, (m)=>'Solution specific gravity '+m[1]+' is outside '+m[2]+' to '+m[3]+' ('+m[4].replace(/ و/g,' and ')+').'],
[/^مدة الغمر ([\d.]+) س خارج ([\d.]+) إلى ([\d.]+) س \((.*)\)\.$/, (m)=>'Immersion time '+m[1]+' h is outside '+m[2]+' to '+m[3]+' h ('+m[4]+').'],
[/^حرارة (المحلول|الفرن|ماء الغسيل) ([\d.]+)°م خارج ([\d.]+)±([\d.]+)°م \((.*)\)\.$/, (m)=>({'المحلول':'Solution','الفرن':'Oven','ماء الغسيل':'Wash water'})[m[1]]+' temperature '+m[2]+' °C is outside '+m[3]+'±'+m[4]+' °C ('+m[5].replace(/ و/g,' and ')+').'],
[/^الفرق بين النتيجتين ([\d.]+) يتجاوز (\d+)% من متوسطهما \(([\d.]+)\) \((.*)، مشغل واحد\)\.$/, (m)=>'The difference between the two results, '+m[1]+', exceeds '+m[2]+'% of their average ('+m[3]+') ('+m[4]+', single operator).'],
[/^الدقة المنشورة \(12\.1\) للركام الخشن عند فقد (\d+) إلى (\d+)% لهذا الملح، والمتوسط الحالي خارجه أو الركام ناعم\.$/, (m)=>'The published precision (12.1) applies to coarse aggregate with loss of '+m[1]+' to '+m[2]+'% for this salt; the current average is outside it or the aggregate is fine.'],
[/^الفحص النوعي للجزء (.*): مجموع الحبيبات المتأثرة أكبر من العدد قبل الاختبار\.$/, (m)=>'Qualitative examination of '+m[1]+': the affected particles exceed the number before the test.'],
[/^تعذر نشر (\d+) تقرير \(يُطبع بدون QR\): (.*)$/, (m)=>'Could not publish '+m[1]+' report(s) (printing without QR): '+(trText(m[2])||m[2])],
[/^(?:مجموعة (\d+): )?فراغات الهواء ([\d.]+)% ≥ ([\d.]+)%: خلطة مفتوحة، تُحدد الكثافة من أبعاد العينة وتُعاد \((.*)\)\.$/, (m)=>(m[1]?'Set '+m[1]+': ':'')+'Air voids '+m[2]+'% ≥ '+m[3]+'%: open mix, density is taken from specimen dimensions and repeated ('+m[4]+').'],
[/^نسبة البيتومين ([\d.]+)% خارج حدود التصميم ([\d.]+) إلى ([\d.]+)% \(قيمة يدخلها المستخدم\)\.$/, (m)=>'Bitumen content '+m[1]+'% is outside the design limits '+m[2]+' to '+m[3]+'% (user-entered value).'],
[/^Gmm المحسوب \(عند Pb = (.+)%\)$/, m=>'Calculated Gmm (at Pb = '+m[1]+'%)'],
[/^عينة (\d+)$/, (m)=>'Sample '+m[1]],
[/^المصدر: (.*)$/, (m)=>'Source: '+(trText(m[1])||m[1].replace(/\.$/,''))+(m[1].endsWith('.')?'.':'')]
];
const VALD = {'رمل تكسير':'Crushed sand','فلر':'Filler','خلطة أساس - طائف 1':'Base mix - Taif 1','خلطة طائف 2':'Taif mix 2'};
const norm = (s)=>s.trim().replace(/\u00a0/g,' ').replace(/ {2,}/g,' ');
function trText(s){ const k = norm(s); const t = D[k]; if (t) return t; for (const [rx, fn] of RX){ const m = k.match(rx); if (m) return fn(m); } return null; }
const filter = n => { const p = n.parentElement; return (p && (p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; };
function walk(root, toEn){
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, filter);
  const nodes = []; let n;
  while ((n = w.nextNode())) nodes.push(n);
  for (const nd of nodes){
    if (!orig.has(nd)) orig.set(nd, nd.nodeValue);
    const o = orig.get(nd);
    if (toEn){ const t = trText(o); if (t){ const nv = o.replace(o.trim(), t); if (nd.nodeValue !== nv) nd.nodeValue = nv; } }
    else if (nd.nodeValue !== o) nd.nodeValue = o;
  }
}
function walkVals(root, toEn){
  root.querySelectorAll('input,textarea').forEach(el => {
    let rec = orig.get(el); if (!rec) { rec = {}; orig.set(el, rec); }
    if (!('value' in rec)) rec.value = el.value;
    const d = el.closest('th') ? D : VALD;
    if (toEn){ const k = norm(rec.value); const t = d[k] || (el.closest('th') ? null : D[k] === undefined ? VALD[k] : null); if (t) el.value = t; }
    else el.value = rec.value;
  });
}
function walkAttrs(root, toEn){
  root.querySelectorAll('[placeholder],[title]').forEach(el => {
    let rec = orig.get(el); if (!rec) { rec = {}; orig.set(el, rec); }
    ['placeholder','title'].forEach(a => {
      const v = el.getAttribute(a); if (v == null) return;
      if (!(a in rec)) rec[a] = v;
      if (toEn){ const t = trText(rec[a]); if (t) el.setAttribute(a, t); }
      else el.setAttribute(a, rec[a]);
    });
  });
}
function trLabel(v, toEn){
  if (v == null) return v;
  const s = String(v), k = norm(s);
  if (toEn){ const t = D[k]; return t || s; }
  return RD[s] || RD[k] || s;
}
function walkCharts(toEn){
  if (typeof Chart === 'undefined' || !Chart.instances) return;
  Object.values(Chart.instances).forEach(ch => {
    try {
      (ch.data.datasets || []).forEach(d => { if (d.label != null) d.label = trLabel(d.label, toEn); });
      const sc = ch.options && ch.options.scales || {};
      ['x','y'].forEach(ax => { const t = sc[ax] && sc[ax].title; if (t && t.text) t.text = trLabel(t.text, toEn); });
      const tt = ch.options && ch.options.plugins && ch.options.plugins.title;
      if (tt && tt.text) tt.text = trLabel(tt.text, toEn);
      ch.update('none');
    } catch(e){}
  });
}
window.T = function(s){ try { return lang === 'en' ? trLabel(s, true) : s; } catch(e){ return s; } };
function apply(toEn, root){
  applying = true;
  try { walk(root || document.body, toEn); walkAttrs(root || document.body, toEn); walkVals(root || document.body, toEn); walkCharts(toEn); }
  finally { applying = false; }
}
function trNode(nd){
  if (nd.nodeType !== 3) return;
  const p = nd.parentElement;
  if (p && (p.tagName === 'SCRIPT' || p.tagName === 'STYLE')) return;
  if (!orig.has(nd)) orig.set(nd, nd.nodeValue);
  const o = orig.get(nd);
  const t = trText(o);
  if (t){ const nv = o.replace(o.trim(), t); if (nd.nodeValue !== nv) nd.nodeValue = nv; }
}
const mo = new MutationObserver(muts => {
  if (lang !== 'en' || applying) return;
  for (const m of muts){
    if (m.type === 'characterData'){ trNode(m.target); continue; }
    m.addedNodes.forEach(nd => {
      if (nd.nodeType === 1) apply(true, nd);
      else trNode(nd);
    });
  }
});
function btnText(){ const b = document.getElementById('langBtn'); if (b) b.textContent = lang === 'ar' ? 'English' : 'عربي'; }
function toggle(){
  lang = lang === 'en' ? 'ar' : 'en';
  try { localStorage.setItem('asph_lang', lang); } catch(e){}
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  apply(lang === 'en', document.body);
  btnText();
}
function init(){
  const modeBtn = document.getElementById('modeBtn');
  if (modeBtn && !document.getElementById('langBtn')){
    const b = document.createElement('button');
    b.id = 'langBtn'; b.className = 'tb-btn'; b.title = 'تبديل اللغة / Switch language';
    b.onclick = toggle;
    modeBtn.parentElement.insertBefore(b, modeBtn);
  }
  btnText();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  if (lang === 'en') apply(true, document.body);
  mo.observe(document.body, { childList:true, subtree:true, characterData:true });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
return { toggle, apply, get lang(){ return lang; } };
})();
