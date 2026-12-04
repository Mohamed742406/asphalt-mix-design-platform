/* QR + نشر التقارير للتحقق (بطريقة منظومة التربة والخرسانة).
   عند الطباعة والمستخدم مسجل الدخول: كل تقرير يُنشر في Firestore (asphalt_reports) برقم AS-سنة-ترقيم وبصمة (fp للنص، hfp للـHTML)،
   ويُطبع QR في خانة التوقيع يفتح verify.html (قراءة فقط). نفس المحتوى لا يُنشر مرتين؛ تغيّر المحتوى ينشر نسخة جديدة ويضع القديمة "مستبدلة".
   لا أسرار هنا: الإعداد من fbconfig.js وتسجيل الدخول من ELKSYNC. */
const QRV = (function () {
  const COL = 'asphalt_reports', CNT = 'asphalt_counter';
  const FB = window.ELK_FB || {};
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const PUB = () => store('asph_qr_pub') || {};
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const base = () => (FB.baseUrl || (location.origin + location.pathname.replace(/[^/]*$/, ''))).replace(/\/+$/, '');
  const linkOf = tok => base() + '/verify.html?t=' + encodeURIComponent(tok);
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  async function sha(s) {
    if (window.crypto && crypto.subtle) return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
    let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return ('00000000' + h.toString(16)).slice(-8).repeat(8);
  }
  const norm = t => t.replace(/\s+/g, ' ').trim();
  function rnd(n) { const a = new Uint8Array(n), c = 'abcdefghjkmnpqrstuvwxyz23456789'; crypto.getRandomValues(a); return [...a].map(x => c[x % c.length]).join(''); }
  function qrObj(url) { const q = qrcode(0, 'Q'); q.addData(url); q.make(); return q; }
  function qrSvg(url) {
    const q = qrObj(url), n = q.getModuleCount(); let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }
  function qrPngUrl(url, id) {
    const q = qrObj(url), n = q.getModuleCount(), m = 4, s = Math.max(8, Math.floor(900 / (n + 2 * m))), W = (n + 2 * m) * s, H = W + (id ? 70 : 0);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect((c + m) * s, (r + m) * s, s, s);
    if (id) { x.fillStyle = '#000'; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.fillText(id, W / 2, W + 38); }
    return cv.toDataURL('image/png');
  }
  /* ---- Firestore REST (مع توكن ELKSYNC) ---- */
  const au = () => store('asph_fb_auth') || {};
  const loggedIn = () => !!(au().rt && FB.apiKey);
  function tok() { return ELKSYNC.getToken(); }
  const docUrl = (c, id) => 'https://firestore.googleapis.com/v1/projects/' + FB.projectId + '/databases/(default)/documents/' + c + (id ? '/' + encodeURIComponent(id) : '');
  async function api(url, opt) {
    const t = await tok(); opt = opt || {}; opt.headers = Object.assign({ Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, opt.headers || {});
    const r = await fetch(url, opt); if (r.status === 404 && opt.method !== 'PATCH') return null;
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status)); return j;
  }
  async function nextNumber() {
    const y = new Date().getFullYear(), key = 'y' + y, cur = await api(docUrl(CNT, key));
    const n = cur && cur.fields && cur.fields.n ? parseInt(cur.fields.n.integerValue, 10) : 0, nn = n + 1;
    await api(docUrl(CNT, key), { method: 'PATCH', body: JSON.stringify({ fields: { n: { integerValue: String(nn) } } }) });
    return 'AS-' + y + '-' + String(nn).padStart(6, '0');
  }
  const S = v => ({ stringValue: String(v == null ? '' : v) });
  async function createDoc(token, f) {
    await api(docUrl(COL, token), { method: 'PATCH', body: JSON.stringify({ fields: { id: S(f.id), fp: S(f.fp), hfp: S(f.hfp), html: S(f.html), at: S(f.at), status: S('active'), tab: S(f.tab), title: S(f.title), profile: S(f.profile) } }) });
  }
  async function supersede(oldTok, newTok) {
    await api(docUrl(COL, oldTok) + '?updateMask.fieldPaths=status&updateMask.fieldPaths=supersededBy', { method: 'PATCH', body: JSON.stringify({ fields: { status: S('superseded'), supersededBy: S(newTok) } }) });
  }
  /* ---- تجهيز تقرير واحد ---- */
  function cleanHtml(sh) {
    const c = sh.cloneNode(true);
    c.querySelectorAll('.qr-cell,script,.no-print').forEach(n => n.remove());
    c.querySelectorAll('input,select,textarea').forEach(n => { const s = document.createElement('span'); s.textContent = n.value || ''; n.replaceWith(s); });
    return c.outerHTML;
  }
  function keyOf(sh, i) {
    const tab = (sh.closest('.tab-section') || { id: '' }).id.replace('section', ''), t = norm(sh.textContent);
    const pick = re => { const m = t.match(re); return m ? m[1].trim() : ''; };
    return tab + '|' + i + '|' + pick(/Project:\s*(.*?)\s*(?:Sample|Date|Tested)/) + '|' + pick(/Sample(?: No\.?)?:\s*(.*?)\s*(?:Date|Tested|Project)/);
  }
  function cell(sh, rec) {
    sh.querySelectorAll('.qr-cell').forEach(n => n.remove());
    const d = document.createElement('div'); d.className = 'qr-cell';
    d.innerHTML = '<div class="qr-img">' + qrSvg(linkOf(rec.tok)) + '</div><div class="qr-t">Scan to verify this report</div><div class="qr-id">' + rec.id + '</div><div class="qr-fp">FP ' + rec.fp.slice(0, 8).toUpperCase() + '</div>';
    const host = sh.querySelector('.rf-sig') || sh.querySelector('.rpt-sig');
    if (host) { host.classList.add('has-qr'); host.appendChild(d); } else { d.classList.add('qr-solo'); sh.appendChild(d); }
  }
  async function prepare(sheets) {
    const out = { ok: 0, fail: [] };
    const pub = PUB();
    for (let i = 0; i < sheets.length; i++) {
      const sh = sheets[i];
      try {
        const html = cleanHtml(sh), fp = await sha(norm(sh.textContent.replace(/Scan to verify this report|AS-\d{4}-\d{6}|FP [0-9A-F]{8}/g, ''))), hfp = await sha(html);
        const key = keyOf(sh, i), old = pub[key];
        let rec;
        if (old && old.fp === fp) rec = old;
        else {
          if (html.length > 900000) throw new Error('حجم التقرير أكبر من حد التخزين (1MB)');
          const id = await nextNumber(), token = rnd(24), at = new Date().toISOString(), tab = key.split('|')[0];
          const h2 = sh.querySelector('.rf-t2,h2'), title = h2 ? norm(h2.textContent) : tab;
          await createDoc(token, { id, fp, hfp, html, at, tab, title, profile: (typeof currentProfileId !== 'undefined' ? currentProfileId : '') });
          if (old && old.tok) { try { await supersede(old.tok, token); } catch (e) {} }
          rec = { tok: token, id, fp, hfp, at, tab, title, key };
          pub[key] = rec; store('asph_qr_pub', pub);
        }
        cell(sh, rec); out.ok++;
      } catch (e) { out.fail.push((e && e.message) || String(e)); }
    }
    return out;
  }
  function printableSheets() {
    return [...document.querySelectorAll('.tab-section .report-sheet')].filter(sh => { const s = sh.closest('.tab-section'); return sh.dataset.rf && s && (!s.classList.contains('hidden') || s.classList.contains('pa-on')); });
  }
  let busy = false;
  async function beforePrint() {
    if (busy) return; if (window.LABSET && !LABSET.get().qr) return; busy = true;
    try {
      await sleep(120);
      const sheets = printableSheets(); if (!sheets.length) return;
      if (!loggedIn()) { alert('لم تسجّل الدخول: سيُطبع التقرير بدون QR ولن يُنشر للتحقق. للنشر سجّل الدخول من لوحة المزامنة ثم اطبع.'); return; }
      const r = await prepare(sheets);
      if (r.fail.length) alert('تعذر نشر ' + r.fail.length + ' تقرير (يُطبع بدون QR): ' + r.fail[0]);
      refresh();
    } finally { busy = false; }
  }
  const _print = window.print.bind(window);
  window.print = function () { beforePrint().then(() => _print(), () => _print()); };
  /* ---- لوحة QR (زر عائم): قائمة المنشور + تنزيل QR كصورة + نسخ الرابط + مشاركة ---- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function open() {
    let d = document.getElementById('qrModal'); if (d) d.remove();
    const items = Object.values(PUB()).sort((a, b) => (b.at || '').localeCompare(a.at || ''));
    d = document.createElement('div'); d.id = 'qrModal'; d.className = 'no-print';
    d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:12px';
    d.innerHTML = '<div style="background:#1e293b;color:#e5e7eb;border-radius:12px;max-width:640px;width:100%;max-height:90vh;overflow:auto;padding:16px">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="font-weight:800;font-size:1.1rem">QR التحقق من التقارير</h3><button class="tb-btn" id="qrClose">إغلاق</button></div>'
      + '<div class="a-note" style="margin-bottom:8px">' + (loggedIn() ? 'مسجّل الدخول: أي تقرير تطبعه يُنشر تلقائيا ويظهر هنا.' : 'غير مسجّل الدخول: التقارير تُطبع بدون QR. سجّل الدخول من لوحة المزامنة (لوحة التحكم) ثم اطبع.') + '</div>'
      + (items.length ? items.map((it, i) => '<div style="border:1px solid #475569;border-radius:8px;padding:8px;margin-bottom:6px"><div style="font-weight:700"><bdi dir="ltr">' + esc(it.id) + '</bdi> <span style="color:#86efac">منشور ✓</span></div><div class="a-note">' + esc(it.title) + ' · <bdi dir="ltr">' + esc((it.at || '').slice(0, 10)) + '</bdi> · FP <bdi dir="ltr">' + esc((it.fp || '').slice(0, 8).toUpperCase()) + '</bdi></div>'
        + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button class="tb-btn" data-q="png" data-i="' + i + '">تنزيل QR كصورة</button><button class="tb-btn" data-q="copy" data-i="' + i + '">نسخ الرابط</button><button class="tb-btn" data-q="share" data-i="' + i + '">مشاركة</button><a class="tb-btn" style="text-decoration:none" target="_blank" rel="noopener" href="' + esc(linkOf(it.tok)) + '">فتح صفحة التحقق</a></div></div>').join('') : '<div class="a-note">لا يوجد تقرير منشور على هذا الجهاز بعد.</div>')
      + '</div>';
    document.body.appendChild(d);
    d.onclick = e => { if (e.target === d || e.target.id === 'qrClose') d.remove(); const b = e.target.closest('[data-q]'); if (!b) return; const it = items[+b.dataset.i], u = linkOf(it.tok);
      if (b.dataset.q === 'png') { const a = document.createElement('a'); a.href = qrPngUrl(u, it.id); a.download = 'QR-' + it.id + '.png'; a.click(); }
      else if (b.dataset.q === 'copy') { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { b.textContent = 'تم النسخ'; }, () => { prompt('انسخ الرابط', u); }); }
      else if (navigator.share) navigator.share({ title: it.id, url: u }).catch(() => {}); else prompt('انسخ الرابط', u); };
  }
  function refresh() { const b = document.getElementById('qrFab'); if (b) b.textContent = 'QR' + (Object.keys(PUB()).length ? ' (' + Object.keys(PUB()).length + ')' : ''); }
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('button'); b.id = 'qrFab'; b.className = 'tb-btn no-print'; b.title = 'QR التحقق من التقارير'; b.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:900';
    b.onclick = open; /* floating button removed: QR manager opens from the settings panel */
  });
  return { open, prepare, beforePrint, linkOf, sha, PUB };
})();
