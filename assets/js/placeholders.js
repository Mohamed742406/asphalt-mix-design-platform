/* تبويبات لم تُبنَ بعد: واجهة حجز مكان فقط، بدون أي رقم */
(function(){
  const soon = {};
  Object.keys(soon).forEach(t => { document.getElementById('section' + t).innerHTML =
    `<div class="section-card a-soon"><h2 class="text-xl font-bold">${soon[t]}</h2><p>هذا التبويب في الجزء التالي من البناء.</p></div>`; });
})();
