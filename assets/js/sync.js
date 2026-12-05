/* المزامنة السحابية — Firebase (مشروع elkasaby-lab-reports) بطريقة ConcreteCraft/التربة:
   REST فقط، لا أسرار في الملف، الإعداد العام في fbconfig.js، يُخزَّن refresh token فقط.
   المجموعتان حسب وثيقة البناء §10: profiles (مواصفة كل بروفايل ومصدره) و tests (حالة كل تبويب مع البروفايل والطريقة والمرجع وحقل المعمل). */
const ELKSYNC = (function () {
  const FB = window.ELK_FB || {};
  let CFG = { apiKey: FB.apiKey || '', projectId: FB.projectId || '', baseUrl: FB.baseUrl || '', configured: !!(FB.apiKey && FB.projectId) };
  try { const sc = JSON.parse(localStorage.getItem('asph_fb_cfg') || 'null'); if (sc && sc.apiKey && sc.projectId) CFG = { apiKey: sc.apiKey, projectId: sc.projectId, baseUrl: sc.baseUrl || CFG.baseUrl, configured: true }; } catch (e) {}
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let _tok = null;
  const TAB_METHOD = { C136: 'C136', C127: 'C127', C131: 'C131', D4791: 'D4791', C88: 'C88', C128: 'C128', Design: 'JMF', Marshall: 'D6927', Gmm: 'D2041', D2172: 'D2172', Core: 'D3549·D2726', Qty: 'Qty', Spray: 'D2995', D5: 'D5', D36: 'D36', D113: 'D113', D92: 'D92', D70: 'D70', D2170: 'D2170', RTFOT: 'D2872', TSR: 'D4867', IDT: 'D6931', SE: 'D2419', D2042: 'D2042', D95: 'D95', D4402: 'D4402', IGN: 'D6307', CAN: 'TP108' };

  /* ---- تسجيل الدخول: بريد/كلمة مرور (REST) أو نافذة Google (SDK من gstatic عند الحاجة). لا تُحفظ كلمة المرور أبدا. ---- */
  function authSave(a) {
    const prev = store('asph_fb_auth') || {};
    store('asph_fb_auth', { rt: a.refreshToken || a.refresh_token || prev.rt, e: a.email || prev.e || '', uid: a.localId || a.uid || prev.uid || '' });
    _tok = null;
  }
  function getToken() {
    if (_tok && _tok.exp > Date.now() + 60000) return Promise.resolve(_tok.t);
    const au = store('asph_fb_auth'); if (!au || !au.rt) return Promise.reject(new Error('غير مسجّل الدخول'));
    return fetch('https://securetoken.googleapis.com/v1/token?key=' + CFG.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(au.rt) })
      .then(r => r.json()).then(j => { if (!j.id_token) throw new Error('انتهت الجلسة، سجّل الدخول من جديد'); _tok = { t: j.id_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 }; if (j.refresh_token) authSave({ refreshToken: j.refresh_token }); return j.id_token; });
  }
  function signInEmail(e, p) {
    return fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + CFG.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e, password: p, returnSecureToken: true }) })
      .then(r => r.json()).then(a => { if (!a.idToken) throw new Error((a.error && a.error.message) || 'فشل تسجيل الدخول'); authSave({ refreshToken: a.refreshToken, email: a.email || e, localId: a.localId }); return a.email || e; });
  }
  function loadJs(u) { return new Promise((ok, no) => { const x = document.createElement('script'); x.src = u; x.onload = ok; x.onerror = () => no(new Error('تعذر تحميل SDK (إنترنت؟)')); document.head.appendChild(x); }); }
  function signInGoogle() {
    const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
    return (window.firebase && firebase.auth ? Promise.resolve() : loadJs(base + 'firebase-app-compat.js').then(() => loadJs(base + 'firebase-auth-compat.js'))).then(() => {
      if (!firebase.apps.length) firebase.initializeApp({ apiKey: CFG.apiKey, authDomain: CFG.projectId + '.firebaseapp.com', projectId: CFG.projectId });
      return firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());
    }).then(r => { authSave({ refreshToken: r.user.refreshToken, email: r.user.email, uid: r.user.uid }); return r.user.email; });
  }
  function ensureUid() { const au = store('asph_fb_auth'); if (!au || !au.rt || au.uid || !CFG.configured) return Promise.resolve(); return getToken().then(t => fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + CFG.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: t }) })).then(r => r.json()).then(j => { const u = j.users && j.users[0]; if (u && u.localId) authSave({ uid: u.localId, email: u.email }); }).catch(() => {}); }
  function signOut() { localStorage.removeItem('asph_fb_auth'); _tok = null; }

  /* ---- Firestore REST ---- */
  function docUrl(col, id) { return 'https://firestore.googleapis.com/v1/projects/' + CFG.projectId + '/databases/(default)/documents/' + col + (id ? '/' + encodeURIComponent(id) : ''); }
  function putDoc(col, id, fields) {
    return getToken().then(t => fetch(docUrl(col, id), { method: 'PATCH', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) })
      .then(r => { if (!r.ok) return r.json().then(j => { throw new Error('رفع فشل ' + r.status + ': ' + ((j.error && j.error.message) || '')); }); }));
  }
  function listDocs(col) {
    return getToken().then(t => fetch(docUrl(col) + '?pageSize=300', { headers: { Authorization: 'Bearer ' + t } })
      .then(r => { if (!r.ok) return r.json().then(j => { throw new Error('تنزيل فشل ' + r.status + ': ' + ((j.error && j.error.message) || '')); }); return r.json(); })
      .then(j => j.documents || []));
  }
  const sVal = d => (d.fields && d.fields.json && d.fields.json.stringValue) || '';
  const sField = (d, k) => (d.fields && d.fields[k] && d.fields[k].stringValue) || '';

  /* ---- رفع: profiles (كل بروفايل ومصدره) + tests (حالة كل تبويب فيه بيانات) ---- */
  function pushAll(lab) {
    if (!CFG.configured) return Promise.reject(new Error('إعدادات Firebase غير مضبوطة'));
    return ensureUid().then(() => pushAll2(lab));
  }
  function pushAll2(lab) {
    const au = store('asph_fb_auth') || {}, at = new Date().toISOString();
    const jobs = [];
    Object.values(ASPH_PROFILES).forEach(p => {
      jobs.push(putDoc('profiles', p.id, { json: { stringValue: JSON.stringify(p) }, nameAr: { stringValue: p.nameAr || '' }, refAr: { stringValue: p.refAr || '' }, lab: { stringValue: lab || '' }, updatedAt: { stringValue: at }, by: { stringValue: au.e || '' } }));
    });
    Object.keys(TAB_HOOKS).forEach(tab => {
      const st = TAB_HOOKS[tab].getState(); if (st == null) return;
      const prof = getProfile();
      jobs.push(putDoc('tests', (au.uid || 'x') + '_' + tab, { json: { stringValue: JSON.stringify(st) }, tab: { stringValue: tab }, profile: { stringValue: currentProfileId }, profileName: { stringValue: prof.nameAr || '' }, method: { stringValue: TAB_METHOD[tab] || tab }, ref: { stringValue: prof.refAr || '' }, lab: { stringValue: lab || '' }, updatedAt: { stringValue: at }, by: { stringValue: au.e || '' } }));
    });
    if (window.PROJ_LIB) { jobs.push(putDoc('tests', (au.uid || 'x') + '_ProjLib', { json: { stringValue: JSON.stringify(window.PROJ_LIB.get()) }, tab: { stringValue: 'ProjLib' }, profile: { stringValue: currentProfileId }, updatedAt: { stringValue: at }, by: { stringValue: au.e || '' } })); }
    if (window.CLIENTS && window.CLIENTS.sync) { jobs.push(window.CLIENTS.sync().catch(() => {})); }
    if (window.DESIGN_LIB) { const prof = getProfile();
      jobs.push(putDoc('tests', (au.uid || 'x') + '_DesignLib', { json: { stringValue: JSON.stringify(window.DESIGN_LIB.get()) }, tab: { stringValue: 'DesignLib' }, profile: { stringValue: currentProfileId }, profileName: { stringValue: prof.nameAr || '' }, method: { stringValue: 'Materials' }, ref: { stringValue: prof.refAr || '' }, lab: { stringValue: lab || '' }, updatedAt: { stringValue: at }, by: { stringValue: au.e || '' } }));
    }
    return Promise.all(jobs).then(() => jobs.length);
  }
  /* ---- تنزيل: يحدّث البروفايلات من السحابة ثم حالات التبويبات الخاصة بهذا الحساب ---- */
  function pullAll() {
    if (!CFG.configured) return Promise.reject(new Error('إعدادات Firebase غير مضبوطة'));
    return ensureUid().then(pullAll2);
  }
  function pullAll2() {
    const au = store('asph_fb_auth') || {}, out = { profiles: 0, tests: 0, cloud: 0, mine: 0, others: 0 };
    return listDocs('profiles').then(docs => {
      docs.forEach(d => {
        try { const p = JSON.parse(sVal(d)); if (p && p.id && ASPH_PROFILES[p.id]) { ASPH_PROFILES[p.id] = p; out.profiles++; } } catch (e) {}
      });
      if (out.profiles) { renderHome(); Object.values(TAB_HOOKS).forEach(h => h.onProfile && h.onProfile()); }
      return listDocs('tests');
    }).then(docs => {
      docs.forEach(d => {
        const name = (d.name || '').split('/').pop(), tab = sField(d, 'tab'); out.cloud++;
        if (!name.startsWith((au.uid || '∅') + '_')) { out.others++; return; }
        out.mine++;
        if (tab === 'ProjLib') { if (window.PROJ_LIB) { try { window.PROJ_LIB.set(JSON.parse(sVal(d))); out.tests++; } catch (e) {} } return; }
        if (tab === 'ClientReg') { if (window.CLIENT_REG) { try { window.CLIENT_REG.set(JSON.parse(sVal(d))); out.tests++; } catch (e) {} } return; }
        if (tab === 'DesignLib') { if (window.DESIGN_LIB) { try { window.DESIGN_LIB.set(JSON.parse(sVal(d))); out.tests++; } catch (e) {} } return; }
        if (!TAB_HOOKS[tab]) return;
        try { TAB_HOOKS[tab].setState(JSON.parse(sVal(d))); saveTab(tab); out.tests++; } catch (e) {}
      });
      return out;
    });
  }

  /* ---- لوحة المزامنة في لوحة التحكم ---- */
  function renderPanel() {
    const host = document.getElementById('syncPanel'); if (!host) return;
    const au = store('asph_fb_auth') || {}, lab = store('asph_lab_name') || '';
    const st = document.getElementById('syncStatus');
    host.innerHTML = '<h3 class="text-lg font-bold text-gray-800 mb-3">المزامنة السحابية — Firebase</h3>'
      + '<div class="text-sm text-gray-700 mb-2">المشروع: <bdi dir="ltr">' + esc(CFG.projectId || 'غير مضبوط') + '</bdi> · المجموعتان: <bdi dir="ltr">profiles</bdi> و <bdi dir="ltr">tests</bdi>. لا تُحفظ كلمة المرور؛ يُحفظ رمز الجلسة فقط.</div>'
      + '<div class="a-note mb-3" id="syncAuthSt">' + (au.rt ? 'مسجّل: <bdi dir="ltr">' + esc(au.e || '') + '</bdi> · معرّف الحساب: <bdi dir="ltr">…' + esc(String(au.uid || '').slice(-5) || 'غير محفوظ، سجّل خروج ثم دخول') + '</bdi> · نسخة المنصة: <bdi dir="ltr">' + esc(window.ASPH_BUILD || '-') + '</bdi>' : 'غير مسجّل — المزامنة تحتاج تسجيل دخول المعمل') + '</div>'
      + (au.rt ? '' : '<div class="grid md:grid-cols-2 gap-2 mb-2 no-print"><input type="text" id="syncE" dir="ltr" placeholder="Email" autocomplete="username"><input type="password" id="syncP" dir="ltr" placeholder="Password" autocomplete="current-password"></div>')
      + '<div class="grid md:grid-cols-2 gap-2 mb-3 no-print"><input type="text" id="syncLab" placeholder="اسم المعمل / المستخدم (يُحفظ مع كل سجل)" value="' + esc(lab) + '"></div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap" class="no-print">'
      + (au.rt
        ? '<button class="tb-btn" id="syncPush">رفع البيانات ⟵ الجهاز</button><button class="tb-btn" id="syncPull">تنزيل البيانات ⟶ الجهاز</button><button class="tb-btn warn" id="syncOut">تسجيل خروج</button>'
        : '<button class="tb-btn" id="syncInE">دخول</button><button class="tb-btn" id="syncInG">تسجيل الدخول بحساب Google</button>')
      + '</div><div class="a-note mt-2" id="syncMsg"></div>';
    const msg = t => { const m = document.getElementById('syncMsg'); if (m) m.textContent = t; };
    const labOf = () => { const el = document.getElementById('syncLab'); const v = el ? el.value.trim() : lab; store('asph_lab_name', v); return v; };
    const fail = e => msg('خطأ: ' + (e && e.message || e));
    const b = id => document.getElementById(id);
    if (b('syncInE')) b('syncInE').onclick = () => { if (!CFG.configured) return msg('إعدادات Firebase غير مضبوطة'); msg('جارٍ الدخول...'); signInEmail(b('syncE').value.trim(), b('syncP').value).then(() => renderPanel(), fail); };
    if (b('syncInG')) b('syncInG').onclick = () => { if (!CFG.configured) return msg('إعدادات Firebase غير مضبوطة'); msg('جارٍ الدخول عبر Google...'); signInGoogle().then(() => renderPanel(), fail); };
    if (b('syncOut')) b('syncOut').onclick = () => { signOut(); renderPanel(); };
    if (b('syncPush')) b('syncPush').onclick = () => { msg('جارٍ الرفع...'); pushAll(labOf()).then(n => msg('تم الرفع: ' + n + ' سجلا (بروفايلات + تبويبات).'), fail); };
    if (b('syncPull')) b('syncPull').onclick = () => { if (!confirm('سيُستبدل ما على هذا الجهاز بالنسخة السحابية لهذا الحساب. متابعة؟')) return; msg('جارٍ التنزيل...'); pullAll().then(o => { msg('تم التنزيل: ' + o.profiles + ' بروفايلا، ' + o.tests + ' تبويبا. (وثائق السحابة ' + o.cloud + '، لحسابك ' + o.mine + ')' + (o.mine === 0 ? (o.others > 0 ? ' تنبيه: فيه بيانات على السحابة تحت حساب (uid) مختلف عن هذا الجهاز. سجّل الدخول بنفس الطريقة (نفس Google أو نفس البريد) على الجهازين.' : ' تنبيه: لا توجد بيانات على السحابة. ارفع من الجهاز الأول أولا.') : '')); }, fail); };
  }
  function labDocId() { const au = store('asph_fb_auth') || {}; return au.rt ? (au.uid || 'x') + '_LabSet' : ''; }
  function pushLab(obj) { const id = labDocId(); if (!id || !CFG.configured) return Promise.resolve(false); const au = store('asph_fb_auth') || {};
    return putDoc('tests', id, { json: { stringValue: JSON.stringify(obj) }, tab: { stringValue: 'LabSet' }, updatedAt: { stringValue: new Date().toISOString() }, by: { stringValue: au.e || '' } }).then(() => true); }
  function pullLab() { const id = labDocId(); if (!id || !CFG.configured) return Promise.resolve(null);
    return getToken().then(t => fetch(docUrl('tests', id), { headers: { Authorization: 'Bearer ' + t } })).then(r => r.ok ? r.json() : null).then(d => { try { return d ? JSON.parse(sVal(d)) : null; } catch (e) { return null; } }); }
  function clientDocId() { const au = store('asph_fb_auth') || {}; return au.rt && au.uid ? au.uid + '_ClientReg' : ''; }
  function pushClients(obj) { return ensureUid().then(() => pushClients2(obj)); }
  function pushClients2(obj) { const id = clientDocId(); if (!id || !CFG.configured) return Promise.resolve(false); const au = store('asph_fb_auth') || {};
    return putDoc('tests', id, { json: { stringValue: JSON.stringify(obj) }, tab: { stringValue: 'ClientReg' }, profile: { stringValue: (typeof currentProfileId !== 'undefined' ? currentProfileId : '') }, updatedAt: { stringValue: new Date().toISOString() }, by: { stringValue: au.e || '' } }).then(() => true); }
  function pullClients() { return ensureUid().then(pullClients2); }
  function pullClients2() { const id = clientDocId(); if (!id || !CFG.configured) return Promise.resolve(null);
    return getToken().then(t => fetch(docUrl('tests', id), { headers: { Authorization: 'Bearer ' + t } })).then(r => r.ok ? r.json() : null).then(d => { try { return d ? JSON.parse(sVal(d)) : null; } catch (e) { return null; } }); }
  return { ensureUid, pushClients, pullClients, pushLab, pullLab, loggedIn: () => !!(store('asph_fb_auth') || {}).rt, getToken, renderPanel, pushAll, pullAll, signInEmail, signInGoogle, signOut, cfg: CFG, _store: store };
})();
document.addEventListener('DOMContentLoaded', () => ELKSYNC.renderPanel());
