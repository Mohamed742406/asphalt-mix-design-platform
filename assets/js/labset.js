/* Lab settings (control panel): stamp + signatures, letterhead + logo, QR switch, last report, Firebase config.
   Stored locally and, when signed in, in Firestore tests/{uid}_LabSet so any device shows it after login. All defaults are off/empty. */
window.LABSET = (function () {
  const SY = () => (typeof ELKSYNC !== 'undefined' ? ELKSYNC : null);
  const LS = 'asph_labset';
  const DEF = { stamp: false, sigs: false, letter: false, qr: true, name: '', line: '', addr: '', imgs: {} };
  const get = () => { let o; try { o = JSON.parse(localStorage.getItem(LS)); } catch (e) {} return Object.assign({}, DEF, o || {}, { imgs: Object.assign({}, (o && o.imgs) || {}) }); };
  const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let timer = null;
  const set = (o, noPush) => { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) { alert('تعذر الحفظ: ' + e.message); } if (!noPush) { clearTimeout(timer); timer = setTimeout(() => { if (SY()) ELKSYNC.pushLab(o).then(ok => msg(ok ? 'تم الحفظ ورفعه لحساب Google.' : 'تم الحفظ على هذا الجهاز (سجّل الدخول ليُرفع).'), e => msg('تم الحفظ محليًا، فشل الرفع: ' + (e && e.message || e))); }, 600); } };
  const msg = t => { const m = document.getElementById('labMsg'); if (m) m.textContent = t; };
  function shrink(file, max) {
    return new Promise((res, rej) => { const fr = new FileReader(); fr.onerror = rej; fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => {
      let w = im.width, h = im.height, k = Math.min(1, max / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
      let u = c.toDataURL('image/png'); if (u.length > 200000) u = c.toDataURL('image/jpeg', 0.85); res(u); }; im.src = fr.result; }; fr.readAsDataURL(file); });
  }
  const IMG = [['stamp', 'صورة الختم'], ['logo', 'شعار المعمل'], ['tech', 'توقيع معدّ التقرير'], ['qual', 'توقيع المراجع'], ['dir', 'توقيع المعتمد']];
  function lastReport() {
    let p = {}; try { p = JSON.parse(localStorage.getItem('asph_qr_pub')) || {}; } catch (e) {}
    const a = Object.values(p).sort((x, y) => String(y.at).localeCompare(String(x.at)))[0];
    return a ? 'آخر تقرير: <bdi dir="ltr">' + E(a.id) + '</bdi> · ' + E(a.title || a.tab) + ' · <bdi dir="ltr">' + E(String(a.at).slice(0, 16).replace('T', ' ')) + '</bdi>' : 'لا يوجد تقرير منشور بعد (يظهر بعد الطباعة وأنت مسجل الدخول).';
  }
  function render() {
    const host = document.getElementById('labPanel'); if (!host) return;
    const s = get(); const cb = (k, t) => '<label class="text-sm" style="display:flex;gap:6px;align-items:center;margin:4px 0"><input type="checkbox" data-c="' + k + '"' + (s[k] ? ' checked' : '') + '> ' + t + '</label>';
    const imgRow = (k, t) => '<div style="display:flex;gap:8px;align-items:center;margin:4px 0;flex-wrap:wrap"><span class="text-sm" style="min-width:140px">' + t + '</span>' + (s.imgs[k] ? '<img src="' + s.imgs[k] + '" style="height:34px;background:#fff;border-radius:4px;padding:2px">' : '<span class="a-note">لا توجد صورة</span>') + '<button class="tb-btn" data-up="' + k + '">تغيير صورة</button>' + (s.imgs[k] ? '<button class="tb-btn warn" data-rm="' + k + '">حذف</button>' : '') + '</div>';
    const au = (SY() && ELKSYNC.loggedIn()) ? 'مسجّل الدخول: الإعدادات تتزامن مع حساب Google على أي جهاز.' : 'غير مسجّل الدخول: الإعدادات على هذا الجهاز فقط حتى تسجّل الدخول من الأسفل.';
    let fc = {}; try { fc = JSON.parse(localStorage.getItem('asph_fb_cfg')) || {}; } catch (e) {}
    host.innerHTML = '<h3 class="text-lg font-bold text-gray-800 mb-1">إعدادات المعمل (تتزامن بحساب Google)</h3><div class="a-note mb-3">' + au + ' كل الخيارات مغلقة وفاضية افتراضيًا. الصور تُحفظ مصغّرة.</div>'
      + '<div class="grid md:grid-cols-2 gap-4">'
      + '<div class="section-card p-3"><h4 class="font-bold mb-1">1. التوقيعات والختم</h4>' + cb('stamp', 'إظهار الختم على كل التقارير') + cb('sigs', 'إظهار صور التوقيعات على التقارير') + imgRow('stamp', 'صورة الختم') + imgRow('tech', 'توقيع معدّ التقرير') + imgRow('qual', 'توقيع المراجع') + imgRow('dir', 'توقيع المعتمد') + '</div>'
      + '<div class="section-card p-3"><h4 class="font-bold mb-1">2. ترويسة المعمل والشعار</h4>' + cb('letter', 'طباعة ترويسة المعمل في التقارير')
      + '<input type="text" data-t="name" placeholder="اسم المعمل" value="' + E(s.name) + '" style="width:100%;margin:4px 0"><input type="text" data-t="line" placeholder="سطر ثانٍ (اختياري)" value="' + E(s.line) + '" style="width:100%;margin:4px 0"><textarea data-t="addr" rows="2" placeholder="العنوان / الهاتف / الإيميل (سطرين)" style="width:100%;margin:4px 0">' + E(s.addr) + '</textarea>' + imgRow('logo', 'شعار المعمل') + '</div>'
      + '<div class="section-card p-3"><h4 class="font-bold mb-1">3. QR التحقق</h4>' + cb('qr', 'إظهار QR التحقق في التقارير (يحتاج تسجيل دخول)') + '<button class="tb-btn" id="labQr">إدارة تقارير QR</button></div>'
      + '<div class="section-card p-3"><h4 class="font-bold mb-1">4. آخر تقرير</h4><div class="text-sm">' + lastReport() + '</div></div>'
      + '<div class="section-card p-3 md:col-span-2"><h4 class="font-bold mb-1">5. إعدادات Firebase</h4><div class="a-note mb-2">المشروع الحالي: <bdi dir="ltr">' + E((SY() && SY().cfg.projectId) || 'غير مضبوط') + '</bdi>. هذه مفاتيح عامة (ليست أسرارًا). فاضية = الإعداد الافتراضي من الملف.</div>'
      + '<div class="grid md:grid-cols-3 gap-2"><input type="text" id="fbApi" dir="ltr" placeholder="apiKey" value="' + E(fc.apiKey) + '"><input type="text" id="fbPid" dir="ltr" placeholder="projectId" value="' + E(fc.projectId) + '"><div style="display:flex;gap:6px"><button class="tb-btn" id="fbSave">تطبيق</button><button class="tb-btn warn" id="fbReset">إعادة الافتراضي</button></div></div></div>'
      + '</div><div class="a-note mt-2" id="labMsg"></div>';
    host.querySelectorAll('[data-c]').forEach(i => i.onchange = () => { const o = get(); o[i.dataset.c] = i.checked; set(o); });
    host.querySelectorAll('[data-t]').forEach(i => i.onchange = () => { const o = get(); o[i.dataset.t] = i.value.trim(); set(o); });
    host.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = () => { if (!f.files[0]) return; shrink(f.files[0], b.dataset.up === 'logo' ? 400 : 360).then(u => { const o = get(); o.imgs[b.dataset.up] = u; set(o); render(); }, () => alert('تعذر قراءة الصورة')); }; f.click(); });
    host.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const o = get(); delete o.imgs[b.dataset.rm]; set(o); render(); });
    const q = document.getElementById('labQr'); if (q) q.onclick = () => window.QRV && QRV.open();
    const sv = document.getElementById('fbSave'); if (sv) sv.onclick = () => { const a = document.getElementById('fbApi').value.trim(), p = document.getElementById('fbPid').value.trim(); if (!a || !p) return msg('اكتب apiKey وprojectId'); localStorage.setItem('asph_fb_cfg', JSON.stringify({ apiKey: a, projectId: p })); location.reload(); };
    const rs = document.getElementById('fbReset'); if (rs) rs.onclick = () => { localStorage.removeItem('asph_fb_cfg'); location.reload(); };
  }
  function decorate(sh) {
    const s = get(), im = s.imgs, bits = [];
    if (s.letter && (s.name || s.line || s.addr || im.logo)) {
      const t = sh.querySelector('.rf-title');
      const d = document.createElement('div'); d.className = 'rf-letter';
      d.innerHTML = (im.logo ? '<img src="' + im.logo + '" class="rf-logo">' : '<span></span>') + '<div class="rf-lt"><b>' + E(s.name) + '</b>' + (s.line ? '<div>' + E(s.line) + '</div>' : '') + (s.addr ? '<div>' + E(s.addr).replace(/\n/g, '<br>') + '</div>' : '') + '</div><span></span>';
      if (t) sh.insertBefore(d, t); else sh.prepend(d);
    }
    const sg = sh.querySelector('.rf-sig');
    if (sg) {
      if (s.sigs) { const nm = sg.querySelectorAll('.rf-sg-name'); ['tech', 'qual', 'dir'].forEach((k, i) => { if (im[k] && nm[i]) nm[i].insertAdjacentHTML('afterbegin', '<img src="' + im[k] + '" class="rf-sgimg"><br>'); }); }
      if (s.stamp && im.stamp) { sg.style.position = 'relative'; sg.insertAdjacentHTML('beforeend', '<img src="' + im.stamp + '" class="rf-stamp">'); }
    }
  }
  function boot() {
    if (!document.getElementById('labCss')) { const st = document.createElement('style'); st.id = 'labCss'; st.textContent = '.rf-letter{display:grid;grid-template-columns:22mm 1fr 22mm;align-items:center;text-align:center;font-size:8.5pt;margin-bottom:3px}.rf-logo{max-height:14mm;max-width:22mm;object-fit:contain}.rf-lt b{font-size:10.5pt}.rf-sgimg{max-height:11mm;max-width:40mm;object-fit:contain}.rf-stamp{position:absolute;left:50%;bottom:-2mm;transform:translateX(-50%);height:20mm;max-width:40mm;object-fit:contain;opacity:.92;pointer-events:none}'; document.head.appendChild(st); }
    render();
    if (SY() && ELKSYNC.loggedIn()) ELKSYNC.pullLab().then(o => { if (o && typeof o === 'object') { set(Object.assign({}, DEF, o), true); render(); msg('تم تحميل إعدادات المعمل من حساب Google.'); } }, () => {});
  }
  let was = null;
  function watch() { const p = document.getElementById('syncPanel'); if (!p) return; was = !!(SY() && ELKSYNC.loggedIn());
    new MutationObserver(() => { const now = !!(SY() && ELKSYNC.loggedIn()); if (now !== was) { was = now; render(); if (now) ELKSYNC.pullLab().then(o => { if (o && typeof o === 'object') { set(Object.assign({}, DEF, o), true); render(); msg('تم تحميل إعدادات المعمل من حساب Google.'); } }, () => {}); } }).observe(p, { childList: true }); }
  document.addEventListener('DOMContentLoaded', () => setTimeout(() => { boot(); watch(); }, 80));
  return { get, set, render, decorate };
})();
