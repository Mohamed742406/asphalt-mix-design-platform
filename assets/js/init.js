document.addEventListener('DOMContentLoaded', () => {
  if (window.ELKTHEME) ELKTHEME.init();
  renderHome();
  let pid = 'taif'; try { pid = localStorage.getItem('asph_profile') || 'taif'; } catch(e){}
  Object.keys(TAB_HOOKS).forEach(loadTab);
  setProfile(pid);
  switchTab('Home');
});
/* رابط مباشر لتبويب: index.html#C136 ، ومع ‎-demo‎ يحمّل المثال التجريبي */
window.addEventListener('load', () => {
  const h = (location.hash || '').replace('#',''); if (!h) return;
  const [t, d] = h.split('-'); if (!ASPH_TABS.includes(t)) return;
  switchTab(t); if (d === 'demo' && TAB_HOOKS[t]) { TAB_HOOKS[t].demo(); }
});
