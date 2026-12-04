/* مبدّل الثيمات: وضع نهاري/ليلي + لون مميز. يُحفظ محليًا ويُطبق قبل الرسم. */
window.ELKTHEME = (function(){
  const root = document.documentElement;
  const ACCENTS = ['blue','green','maroon','sand'];
  function apply(mode, accent){
    if (!ACCENTS.includes(accent)) accent = 'blue';
    root.dataset.mode = mode === 'dark' ? 'dark' : 'light';
    root.dataset.accent = accent;
    try { localStorage.setItem('asph_theme', JSON.stringify({ mode: root.dataset.mode, accent })); } catch(e){}
    const b = document.getElementById('modeBtn'); if (b) b.innerHTML = root.dataset.mode === 'dark'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/></svg> نهاري'
      : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.6 13.1A8.6 8.6 0 1 1 10.9 3.4a7 7 0 0 0 9.7 9.7Z"/></svg> ليلي';
    const s = document.getElementById('accentSelect'); if (s) s.value = accent;
  }
  function init(){ let m = 'light', a = 'blue';
    try { const t = JSON.parse(localStorage.getItem('asph_theme') || '{}'); if (t.mode) m = t.mode; if (t.accent) a = t.accent; } catch(e){}
    apply(m, a); }
  return { init, apply,
    toggleMode(){ apply(root.dataset.mode === 'dark' ? 'light' : 'dark', root.dataset.accent || 'blue'); },
    setAccent(v){ apply(root.dataset.mode || 'light', v); } };
})();
