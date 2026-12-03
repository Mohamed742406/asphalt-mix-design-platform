/* مبدّل الثيمات: وضع نهاري/ليلي + لون مميز. يُحفظ محليًا ويُطبق قبل الرسم. */
window.ELKTHEME = (function(){
  const root = document.documentElement;
  const ACCENTS = ['blue','green','maroon','sand'];
  function apply(mode, accent){
    if (!ACCENTS.includes(accent)) accent = 'blue';
    root.dataset.mode = mode === 'dark' ? 'dark' : 'light';
    root.dataset.accent = accent;
    try { localStorage.setItem('asph_theme', JSON.stringify({ mode: root.dataset.mode, accent })); } catch(e){}
    const b = document.getElementById('modeBtn'); if (b) b.textContent = root.dataset.mode === 'dark' ? '☀ نهاري' : '🌙 ليلي';
    const s = document.getElementById('accentSelect'); if (s) s.value = accent;
  }
  function init(){ let m = 'light', a = 'blue';
    try { const t = JSON.parse(localStorage.getItem('asph_theme') || '{}'); if (t.mode) m = t.mode; if (t.accent) a = t.accent; } catch(e){}
    apply(m, a); }
  return { init, apply,
    toggleMode(){ apply(root.dataset.mode === 'dark' ? 'light' : 'dark', root.dataset.accent || 'blue'); },
    setAccent(v){ apply(root.dataset.mode || 'light', v); } };
})();
