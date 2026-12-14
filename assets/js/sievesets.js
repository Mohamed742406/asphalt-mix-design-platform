/* مجموعات المناخل: قائمة منسدلة فوق جدول التدرج (التحليل المنخلي C136 والاستخلاص والتدرج D2172).
   تختار مجموعة فتتملا أرقام المناخل وحدها، ويكتب المستخدم الأوزان فقط.
   كل مجموعة من ورقة التحليل التي أرسلها محمد أو من جداول التدرج الموجودة في البروفايل النشط نفسه — لا أرقام من عندنا. */
(function(){
  /* ورقة التحليل: ١½″ · 1″ · ¾″ · ½″ · ⅜″ · #4 · #10 · #40 · #80 · #200 */
  const SHEET = [37.5, 25, 19, 12.5, 9.5, 4.75, 2, 0.425, 0.18, 0.075];
  const lbl = o => { const n = parseFloat(o); if (!(n > 0)) return ''; return n < 1 ? (+(n * 1000).toPrecision(6)) + ' µm' : (+n.toPrecision(6)) + ' mm'; };
  const clean = list => { const out = []; (list || []).forEach(v => { const n = parseFloat(v); if (n > 0 && !out.some(x => Math.abs(x - n) < 1e-9)) out.push(n); }); out.sort((a, b) => b - a); return out; };
  const en = () => !!(window.I18N && I18N.lang === 'en');
  const fm = () => clean(((window.ASPH_C136 || {}).fmSieves || {}).mm || []);
  function tables(){
    const p = (typeof getProfile === 'function') ? getProfile() : null, out = [];
    if (!p) return out;
    if (p.gradings && p.gradings.items) Object.keys(p.gradings.items).forEach(k => { const v = p.gradings.items[k];
      out.push({ key: 'g:' + k, name: v.nameAr || k, opens: clean((v.rows || []).map(r => r.sieve)) }); });
    if (p.projects) Object.keys(p.projects).forEach(k => { const v = p.projects[k];
      out.push({ key: 'p:' + k, name: v.nameAr || k, opens: clean((v.gradation || []).map(r => r.sieve)) }); });
    return out.filter(t => t.opens.length);
  }
  function list(){
    const out = [
      { key: 'sheet', label: 'ورقة التحليل المنخلي (١½″ → #٢٠٠)', opens: SHEET },
      { key: 'sheetfm', label: 'ورقة التحليل + مناخل معامل النعومة (9.2)', opens: clean(SHEET.concat(fm())) },
      { key: 'fm', label: 'مناخل معامل النعومة فقط (C136 9.2)', opens: fm() }
    ];
    const t = tables();
    t.forEach(x => out.push({ key: x.key, label: x.name + (en() ? ' — spec table sieves' : ' — مناخل جدول المواصفة'), opens: x.opens }));
    if (t.length) out.push({ key: 'all', label: 'كل مناخل البروفايل (موحّدة)', opens: clean([].concat.apply([], t.map(x => x.opens))) });
    out.push({ key: 'clear', label: 'تفريغ القائمة (إدخال يدوي)', opens: [] });
    return out.filter(x => x.key === 'clear' || x.opens.length);
  }
  window.SIEVESETS = {
    list,
    lbl,
    get(key){ if (!key) return null; return list().find(x => x.key === key) || null; },
    selectHtml(sel){
      return '<option value="">— اختر مجموعة المناخل —</option>' + list().map(s =>
        `<option value="${esc(s.key)}"${sel === s.key ? ' selected' : ''}>${esc(s.label)}</option>`).join('');
    },
    noteHtml(key){
      const s = this.get(key);
      if (!s) return 'اختر مجموعة فتتملا أرقام المناخل وحدها، أو أضف المناخل يدويًا من زر «+ إضافة منخل».';
      if (!s.opens.length) return 'القائمة فاضية: أضف المناخل يدويًا من زر «+ إضافة منخل».';
      return (en() ? 'Sieves: ' : 'المناخل: ') + s.opens.map(lbl).join(' · ') + (en() ? ' — type the weights only.' : ' — اكتب الأوزان فقط.');
    }
  };
})();
