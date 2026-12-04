function aggQualityHtml(){
  const p = (window.getProfile && getProfile()) || {}, q = p.aggQuality731; if (!q) return '';
  const ids = Object.keys(q.types), cell = v => v == null ? '-' : String(v);
  const th = 'border:1px solid #6b7280;padding:4px 6px;background:#e5e7eb;font-size:12px;text-align:center', td = 'border:1px solid #6b7280;padding:4px 6px;font-size:12.5px;text-align:center';
  return '<div style="margin:0 0 16px;direction:ltr;text-align:left"><div style="font-size:14px;font-weight:800;color:#2f4b75;margin-bottom:6px">Table 7.3.1: Aggregate quality requirements for asphaltic mixes</div>'
   + '<div style="overflow:auto"><table style="border-collapse:collapse;width:100%;min-width:720px"><thead><tr><th style="'+th+';text-align:left" rowspan="2">Test</th><th style="'+th+'" rowspan="2">Test used</th><th style="'+th+'" colspan="'+ids.length+'">Limits (by aggregate type)</th></tr><tr>'
   + ids.map(i => '<th style="'+th+'">Type ('+i+')</th>').join('') + '</tr></thead><tbody>'
   + q.rows.map(r => '<tr><td style="'+td+';text-align:left">'+esc(r.prop)+'</td><td style="'+td+'">'+esc(r.test)+'</td>' + ids.map(i => '<td style="'+td+'">'+esc(cell(r.limits[i]))+'</td>').join('') + '</tr>').join('')
   + '</tbody></table></div><div style="font-size:12px;color:#475569;margin-top:4px">"-" = no limit printed for that type. Source: General Specification of Urban Road Construction, Division 7, printed p. 239 (page 6 of the reviewed PDF).</div>'
   + '<div style="font-size:14px;font-weight:800;color:#2f4b75;margin:12px 0 6px">Aggregate uses index</div><table style="border-collapse:collapse;width:100%"><thead><tr><th style="'+th+'">Type</th><th style="'+th+';text-align:left">Use</th></tr></thead><tbody>'
   + ids.map(i => '<tr><td style="'+td+'">'+i+'</td><td style="'+td+';text-align:left">'+esc(q.types[i])+'</td></tr>').join('') + '</tbody></table></div>';
}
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
  const AGG = ['C136','Design','Marshall','SE','C127','C128','C131','D4791','C88'].indexOf(tab) >= 0 ? aggQualityHtml() : '';
  const body = AGG + (items.length
    ? items.map(fig).join('')
    : '<div class="a-note">لا توجد بنود مواصفة مصوّرة لهذا التبويب — حسابات الكميات تتبع بيانات المشروع (مدخل مستخدم).</div>');
  d.innerHTML = '<div style="background:#fff;border-radius:12px;width:min(860px,100%);max-height:94vh;overflow:auto;padding:16px 18px;direction:rtl;font-family:inherit">'
    + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;margin-bottom:12px;position:sticky;top:-16px;background:#fff;z-index:2;padding-top:4px">'
    + '<h3 style="margin:0;font-size:18px;color:#2f4b75">مرجع المواصفة — ' + esc(tab) + '</h3><button type="button" class="tb-btn" id="specGuideClose">إغلاق</button></div>'
    + body + '<div class="a-note">صور مقصوصة من ملفات المواصفات الأصلية كما وردت، دون أي تعديل في النص.</div></div>';
  document.body.appendChild(d);
  d.querySelector('#specGuideClose').onclick = () => d.remove();
  d.addEventListener('click', e => { if (e.target === d) d.remove(); });
}

/* مقارنة اختيارية مع جدول 7-3-1 (البروفايل السعودي): الحد يأتي من الجدول فقط */
window.AGGQ = {
  q(){ const p = (window.getProfile && getProfile()) || {}; return p.aggQuality731 || null; },
  sel(ns, S){ const q = this.q(); if (!q) return '';
    return '<div><label>نوع الركام للمقارنة بجدول 7-3-1 <span class="a-src">اختياري</span></label><select onchange="' + ns + ".set('aggType',this.value,true)\"><option value=\"\">-</option>" + Object.keys(q.types).map(k => '<option value="' + k + '"' + (String(S.aggType||'') === k ? ' selected' : '') + '>' + k + '</option>').join('') + '</select></div>'; },
  cmp(S, row, val, kind){ const q = this.q(); if (!q || !S.aggType) return null; const r = q.rows[row], lim = r.limits[S.aggType];
    const o = { type: S.aggType, test: r.prop, kind, lim, pass: null };
    if (lim == null || typeof lim !== 'number') return o; if (val == null || !isFinite(val)) return o;
    o.pass = kind === 'max' ? val <= lim : val >= lim; return o; },
  card(c){ if (!c) return ''; const v = c.lim == null || typeof c.lim !== 'number' ? 'لا حد مطبوع لهذا النوع' : (c.pass == null ? (c.kind === 'max' ? '≤ ' : '≥ ') + c.lim : (c.pass ? 'مطابق ' : 'غير مطابق ') + (c.kind === 'max' ? '≤ ' : '≥ ') + c.lim);
    return '<div class="a-card"><div class="a-note">مقارنة بجدول 7-3-1 (نوع ' + c.type + ')</div><b>' + v + '</b></div>'; },
  rpt(c){ if (!c) return ''; const lt = c.lim == null || typeof c.lim !== 'number' ? 'no limit printed for this type' : (c.kind === 'max' ? 'max ' : 'min ') + c.lim + (c.pass == null ? '' : (c.pass ? ' - meets' : ' - does not meet'));
    return '<p>Table 7.3.1 (aggregate type ' + c.type + '): ' + lt + '.</p>'; }
};
