/* ===== قائمة الموبايل (<=768px): زرار يفتح/يقفل القايمة الجانبية =====
   الكمبيوتر مش متأثر — الزرار مخفي فوق 768 والـ CSS بتاعه في mobile.css. */
(function(){
  function init(){
    var b = document.getElementById('elkMenuBtn');
    var k = document.getElementById('elkNavBack');
    var sn = document.getElementById('sidebarNav');
    if (!b || !k || !sn) return;
    var lbl = b.querySelector('.em-lbl');
    function label(){
      var en = window.I18N && window.I18N.lang === 'en';
      var t = en ? 'Menu' : 'القائمة';
      if (lbl) lbl.textContent = t;
      b.setAttribute('aria-label', t);
      b.title = t;
    }
    function isOpen(){ return document.body.classList.contains('elk-nav-open'); }
    function open(){ document.body.classList.add('elk-nav-open'); b.setAttribute('aria-expanded','true'); }
    function close(){ document.body.classList.remove('elk-nav-open'); b.setAttribute('aria-expanded','false'); }
    b.addEventListener('click', function(e){ e.preventDefault(); if (isOpen()) close(); else open(); });
    k.addEventListener('click', close);
    sn.addEventListener('click', function(e){
      var it = e.target && e.target.closest && e.target.closest('.sb-item');
      if (!it) return;
      /* الموبايل: ننزل على التبويب المختار على طول بدل ما الصفحة ترجع للغلاف */
      if (window.innerWidth <= 768){
        var id = (it.id || '').replace(/^tab/, '');
        var sec = id ? document.getElementById('section' + id) : null;
        if (sec){
          var y = sec.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - 52;
          window.scrollTo(0, y < 0 ? 0 : y);
        }
      }
      setTimeout(close, 60);
    });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
    window.addEventListener('resize', function(){ if (window.innerWidth > 768) close(); });
    label();
    try { new MutationObserver(label).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] }); } catch(e){}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
