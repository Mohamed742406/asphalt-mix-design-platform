/* لوحة «مرجع المواصفة»: تعرض الصور المقصوصة من صفحات PDF الأصلية للتبويب الحالي */
function openSpecGuide(tab) {
  const old = document.getElementById('specGuidePanel'); if (old) old.remove();
  const items = (window.ASPH_SPEC_GUIDE && ASPH_SPEC_GUIDE[tab]) || [];
  const d = document.createElement('div'); d.id = 'specGuidePanel';
  d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box';
  const fig = it => { const parts = String(it.cap).split(' — '); const std = parts.shift(), desc = parts.join(' — ');
    return '<figure style="margin:0 0 16px"><img src="' + it.img + '" alt="" style="width:100%;border:1.5px solid #cbd5e1;border-radius:8px;background:#fff">'
      + '<figcaption style="margin-top:6px;border-right:3px solid #2f4b75;padding-right:8px">'
      + '<div style="font-size:14px;font-weight:800;color:#2f4b75;direction:ltr;text-align:right">' + esc(std) + '</div>'
      + (desc ? '<div style="font-size:13px;color:#374151;margin-top:2px">' + esc(desc) + '</div>' : '')
      + '</figcaption></figure>'; };
  const body = items.length
    ? items.map(fig).join('')
    : '<div class="a-note">لا توجد بنود مواصفة مصوّرة لهذا التبويب — حسابات الكميات تتبع بيانات المشروع (مدخل مستخدم).</div>';
  d.innerHTML = '<div style="background:#fff;border-radius:12px;width:min(860px,100%);max-height:94vh;overflow:auto;padding:16px 18px;direction:rtl;font-family:inherit">'
    + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-bottom:12px;position:sticky;top:-16px;background:#fff;z-index:2;padding-top:4px">'
    + '<h3 style="margin:0;font-size:18px;color:#2f4b75">مرجع المواصفة — ' + esc(tab) + '</h3><button type="button" class="tb-btn" id="specGuideClose">إغلاق</button></div>'
    + body + '<div class="a-note">صور مقصوصة من ملفات المواصفات الأصلية كما وردت، دون أي تعديل في النص.</div></div>';
  document.body.appendChild(d);
  d.querySelector('#specGuideClose').onclick = () => d.remove();
  d.addEventListener('click', e => { if (e.target === d) d.remove(); });
}
