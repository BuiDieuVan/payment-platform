/* UI cho thiết kế bản mới: Đăng nhập, Chi tiết giao dịch (khóa sửa), SCR-06 Hoàn tiền, Khiếu nại,
   Tách quyền & quyền tạm thời, Tham số & ngưỡng. Nghiệp vụ ở services/workflow2.js. */
(function () {
  var e = U.esc;
  function goWith(route, patch) { var l = App.local(route); Object.keys(patch).forEach(function (k) { l[k] = patch[k]; }); App.go(route); }
  function fld(model, label, val, err, opt) {
    opt = opt || {};
    return '<label class="fld">' + e(label) + C.input(model, val, Object.assign({ cls: 'lg', err: err }, opt)) + (err ? '<span class="fhelp bad" role="alert">' + e(err) + '</span>' : (opt.help ? '<span class="fhelp ' + (opt.helpTone || '') + '" style="font-weight:400;color:var(--muted-2)">' + e(opt.help) + '</span>' : '')) + '</label>';
  }
  function selFld(model, label, opts, val, err) {
    return '<label class="fld">' + e(label) + C.select(model, opts, val, 'lg' + (err ? ' err' : '')) + (err ? '<span class="fhelp bad" role="alert">' + e(err) + '</span>' : '') + '</label>';
  }
  function kpis(list) { return '<div class="grid-k">' + list.map(function (k) { return C.kpi(k[0], k[1], k[2], { color: k[3] ? 'var(--' + k[3] + ')' : null }); }).join('') + '</div>'; }
  function focusErr(prefix, errors) { var f = Object.keys(errors || {})[0]; if (f) setTimeout(function () { var el = document.getElementById('f-' + prefix + '-' + f); if (el) el.focus(); }, 0); }

  /* Huy hiệu trên menu */
  App.badgeFns = {
    refund: function (d) { return (d.refundList || []).filter(function (r) { return r.status === 'Chờ duyệt'; }).length; },
    cmp: function (d) { return (d.complaints || []).filter(function (k) { return k.status !== 'Đã đóng'; }).length; }
  };

  /* ---------- Đăng nhập và xác thực hai lớp ---------- */
  Screens.DangNhap = {
    bare: true, title: 'Đăng nhập',
    init: function () { return { step: 1, email: (Store.get().session.auth || {}).email || 'ha.nguyen@nvina.vn', pw: '', otp: '', err: '' }; },
    render: function (ctx) {
      var l = ctx.l, otp = String(l.otp || '').replace(/\D/g, '').slice(0, 6);
      var steps = '<ol class="steps" aria-label="Các bước đăng nhập">' + ['1. Tài khoản', '2. Xác thực hai lớp'].map(function (s, i) { var cur = l.step === i + 1, done = l.step > i + 1; return '<li class="' + (cur ? 'on' : done ? 'ok' : '') + '"' + (cur ? ' aria-current="step"' : '') + '>' + s + '</li>'; }).join('') + '</ol>';
      var body = l.step === 1 ?
        '<div><h2 style="margin:0;font-size:22px">Đăng nhập</h2><span class="s13 muted">Dùng tài khoản công ty được Admin nền tảng cấp.</span></div>' +
        (l.err ? '<div class="banner bad" role="alert">' + e(l.err) + '</div>' : '') +
        '<form data-act="noop" onsubmit="return false" style="display:flex;flex-direction:column;gap:14px">' +
        '<label class="fld">Email công ty<input class="inp lg" id="f-email" type="email" data-model="email" value="' + e(l.email) + '" placeholder="ten@nvina.vn" autocomplete="username"></label>' +
        '<label class="fld">Mật khẩu<input class="inp lg" id="f-pw" type="password" data-model="pw" value="' + e(l.pw) + '" autocomplete="current-password"></label>' +
        '<div style="display:flex;justify-content:space-between;align-items:center" class="s13"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox"> Ghi nhớ thiết bị này</label><button type="button" class="linkbtn" data-act="forgot">Quên mật khẩu?</button></div>' +
        '<button type="button" class="btn w100" data-act="next">Tiếp tục</button></form>' +
        '<p class="small muted2" style="margin:0">Demo: email của người dùng mẫu (ví dụ lan.do@nvina.vn, bao.pham@nvina.vn), mật khẩu bất kỳ, mã 6 số bất kỳ. Vai trò lấy theo người đăng nhập.</p>' :
        '<div><h2 style="margin:0;font-size:22px">Xác thực hai lớp</h2><span class="s13 muted">Nhập mã 6 số trong ứng dụng xác thực của ' + e(l.email) + '.</span></div>' +
        (l.err ? '<div class="banner bad" role="alert">' + e(l.err) + '</div>' : '') +
        '<label class="fld">Mã xác thực<input class="inp lg otp" id="f-otp" inputmode="numeric" maxlength="6" data-model="otp" data-live="1" value="' + e(otp) + '" placeholder="••••••" autocomplete="one-time-code"></label>' +
        '<button type="button" class="btn w100" data-act="verify"' + (otp.length === 6 ? '' : ' disabled') + '>' + (otp.length === 6 ? 'Xác nhận và vào CMS' : 'Nhập đủ 6 số') + '</button>' +
        '<div style="display:flex;justify-content:space-between;align-items:center" class="s13"><button type="button" class="linkbtn" data-act="back">Đổi tài khoản</button><span class="muted2">Mất thiết bị? Liên hệ Admin nền tảng</span></div>' +
        '<div class="note">Xác thực hai lớp cũng được hỏi lại khi xuất nhật ký kiểm toán, tải file sao kê gốc hoặc mở khóa chỉnh sửa.</div>';
      return '<div class="login"><section class="intro" aria-label="Giới thiệu"><div class="brand" style="padding:0"><div class="logo">' + C.icon(C.I.card, 18, '#fff') + '</div><div><b>Nvina Pay</b><small>CMS Nền tảng thanh toán</small></div></div>' +
        '<div><h1>Quầy thu ngân và két sắt chung của Nvina</h1><p>Tiền chỉ được tính khi Core đã ghi sổ. Rút, hoàn và điều chỉnh luôn cần hai người.</p></div><span class="small" style="color:#93A4BD">Chỉ dành cho nhân viên được cấp quyền. Mọi phiên đăng nhập được ghi nhật ký kiểm toán.</span></section>' +
        '<main><div class="box">' + steps + body + '</div></main></div>';
    },
    act: {
      noop: function () {},
      forgot: function () { var l = App.local(); l.err = 'Liên hệ Admin nền tảng để đặt lại mật khẩu. Bản demo không gửi email.'; App.render(); },
      next: function () { var l = App.local(), r = WF2.loginStep1(l.email, l.pw); if (!r.ok) { l.err = r.msg; App.render(); return; } l.err = ''; l.step = 2; App.render(); var o = document.getElementById('f-otp'); if (o) o.focus(); },
      back: function () { var l = App.local(); l.step = 1; l.otp = ''; l.pw = ''; l.err = ''; App.render(); },
      verify: function () {
        var l = App.local(), r = WF2.loginStep2(l.email, String(l.otp).replace(/\D/g, ''));
        if (!r.ok) { l.err = r.msg; App.render(); return; }
        delete App.ui.local.DangNhap; App.ui.local = {}; App.toast(r.msg, 'ok'); App.go(Auth.homeRoute(), true);
      }
    }
  };

  /* ---------- SCR-04 Chi tiết giao dịch (khóa sửa hồ sơ xử lý) ---------- */
  var prevDetail = Screens.ChiTietGD; /* bản cũ giữ lại, dùng lại phần truy vết */
  function traceOf(t) {
    var names = ['Order', 'Nhà cung cấp', 'Sổ cái', 'Settlement', 'Ngân hàng'];
    var done = [t.ord + ' · Nền tảng', t.prov + ' · webhook đã nhận', 'LDG-' + t.id.slice(-4) + ' · Core xác nhận', 'Lô ' + t.se, 'Sao kê: ' + t.bk[0]];
    return names.map(function (n, k) { var ok = k < t.reached, stop = k === t.reached; return { name: n, sub: ok ? done[k] : (stop ? (t.st === 'PAID' ? 'PAID chưa ghi sổ quá 10 phút' : t.st === 'UNKNOWN' ? 'Cần tra soát nhà cung cấp' : 'Đang chờ bước này') : 'Chưa tới'), state: ok ? 'done' : (stop ? (t.lg[1] === 'bad' || t.st === 'FAILED' ? 'bad' : 'stop') : 'todo') }; });
  }
  Screens.ChiTietGD = {
    init: function () { return { sel: (prevDetail && prevDetail.init().sel) || 'TXN-20261202-0417', form: null }; },
    render: function (ctx) {
      var d = ctx.d, l = ctx.l, t = d.txns.filter(function (x) { return x.id === l.sel; })[0] || d.txns[0];
      var o = d.orders.filter(function (x) { return x.id === t.ord; })[0], st = WF2.lockState(t.id), L = WF2.lockOf(t.id);
      var m = d.txnMeta[t.id] || { ch: t.ch, owner: '', label: '', note: '', v: 1, log: [] };
      if (st === 'mine' && !l.form) l.form = { ch: m.ch || t.ch, owner: m.owner, label: m.label, note: m.note };
      if (st !== 'mine') l.form = null;
      var f = l.form || { ch: m.ch || t.ch, owner: m.owner, label: m.label, note: m.note }, ro = st !== 'mine' ? ' disabled' : '';
      var fee = t.st === 'COMPLETED' || t.st === 'PAID' ? Math.round(t.amount * 0.02) : 0;
      var canEdit = Auth.can('txn:edit'), canOv = Auth.can('lock:override');
      var head = '<header class="hdr"><div class="l"><span class="crumb"><a href="#/TraCuu">Tra cứu giao dịch</a> › Chi tiết giao dịch</span><div class="tt"><h1 class="mono" style="font-size:22px">' + t.id + '</h1>' + C.stPill(t.st) + '<span class="code">SCR-04 · UC-TX-02 · txn:edit · lock:override</span></div><span class="sub">Sổ cái bất biến: chỉ sửa được hồ sơ xử lý đi kèm. Muốn đổi số tiền thì lập yêu cầu điều chỉnh.</span></div>' +
        '<div class="acts">' + (canEdit ? '<button type="button" class="btn2" data-act="adjust">Lập yêu cầu điều chỉnh</button>' : '') + (st === 'free' && canEdit ? '<button type="button" class="btn" data-act="take">Sửa hồ sơ xử lý</button>' : '') + '</div></header>';
      var banner = '';
      if (st === 'mine') banner = '<div class="banner ok" role="status"><span><b>Bạn đang giữ khóa sửa.</b> Tự gia hạn mỗi 30 giây · tối đa 30 phút. Người khác chỉ xem được.</span><span class="mono small">lock ' + L.id + ' · v' + m.v + '</span><button type="button" class="linkbtn small" data-act="lost">Giả lập mất khóa</button></div>';
      if (st === 'other') banner = '<div class="banner warn" role="alert"><span><b>' + e(L.holderName) + ' đang sửa từ ' + L.since + '.</b> Khóa hết hạn sau 5 phút nếu không gia hạn. Bạn vẫn xem được mọi thông tin.</span>' + (canOv ? '<button type="button" class="btn2 sm" data-act="override">Mở khóa chỉnh sửa</button>' : '<span class="small">Cần người có quyền lock:override nếu phải sửa gấp.</span>') + '</div>';
      if (st === 'lost') banner = '<div class="banner bad" role="alert"><span><b>Bạn đã mất khóa sửa (LOCK_LOST).</b> Không hoạt động quá 90 giây nên khóa tự nhả. Bản nháp của bạn được giữ 7 ngày.</span><button type="button" class="btn2 sm" data-act="take">Xin khóa lại và khôi phục nháp</button></div>';
      var facts = [['Đối tác', o ? o.org : '—'], ['Loại', 'Thu tiền order'], ['Số tiền', U.vnd(t.amount)], ['Phí', fee ? U.vnd(fee) + ' (2%)' : '—'], ['Nhà cung cấp', t.prov], ['Kênh gốc (channel_original)', t.ch], ['Order', t.ord], ['requestId', 'req_' + t.ord.slice(4) + '_a91f']];
      var info = '<section class="card pad" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between"><h2>Thông tin giao dịch</h2><span class="small muted2">Bất biến · chỉ Core ghi</span></div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">' +
        facts.map(function (x) { return '<div style="background:#F8FAFC;border-radius:8px;padding:8px 10px"><span class="small muted2">' + e(x[0]) + '</span><br><b class="s13">' + e(x[1]) + '</b></div>'; }).join('') + '</div></section>';
      var owners = ['', 'Trần Minh (Đối soát viên)', 'Lê Hoa (Đối soát viên)', 'Đỗ Lan (Kế toán viên)', 'Vũ Nam (Hỗ trợ cấp 1)'];
      var hs = '<section class="card pad" aria-labelledby="hs-h" style="display:flex;flex-direction:column;gap:12px;border:' + (st === 'mine' ? '2px solid var(--teal)' : '1px solid var(--line)') + '"><div style="display:flex;justify-content:space-between"><h2 id="hs-h">Hồ sơ xử lý</h2>' + C.pill(st === 'mine' ? 'Đang sửa' : 'Chỉ xem', st === 'mine' ? 'ok' : 'mute') + '</div>' +
        '<label class="fld">Kênh hiệu lực (channel_effective)' + C.select('form.ch', ['APP', 'WEB', 'ZALO', 'STORE', 'PARTNER_API'], f.ch, 'lg').replace('<select', '<select' + ro) + '<span class="small muted2" style="font-weight:400">Kênh gốc ' + t.ch + ' giữ nguyên. Mỗi lần gán lại là một dòng lịch sử, không tạo bút toán.</span></label>' +
        '<label class="fld">Người phụ trách' + C.select('form.owner', owners.map(function (x) { return [x, x || '— Chưa gán']; }), f.owner, 'lg').replace('<select', '<select' + ro) + '</label>' +
        '<label class="fld">Nhãn' + C.input('form.label', f.label, { cls: 'lg' }).replace('<input', '<input' + ro) + '</label>' +
        '<label class="fld">Ghi chú<textarea class="inp" rows="2" id="f-form-note" data-model="form.note"' + ro + '>' + e(f.note) + '</textarea></label>' +
        (st === 'mine' ? '<div class="acts"><button type="button" class="btn2" data-act="release">Hủy và nhả khóa</button><button type="button" class="btn" data-act="save">Lưu thay đổi</button></div>' : '') + '</section>';
      var ldg = d.ledger.filter(function (x) { return x.src === t.id; }), dr = ldg.reduce(function (s, x) { return s + x.dr; }, 0);
      var je = '<section class="card"><div class="chead"><h2>Bút toán sổ cái</h2>' + (ldg.length ? '<button type="button" class="linkbtn small" data-act="ledger">Mở Sổ cái →</button>' : '') + '</div><div class="scroll"><table class="t"><thead><tr><th scope="col">Bút toán</th><th scope="col">Tài khoản</th><th class="num" scope="col">Nợ</th><th class="num" scope="col">Có</th></tr></thead><tbody>' +
        (ldg.length ? ldg.map(function (x) { return '<tr><td class="mono">' + x.id + '</td><td class="mono">' + x.acc + '</td><td class="num">' + (x.dr ? U.nf(x.dr) : '') + '</td><td class="num">' + (x.cr ? U.nf(x.cr) : '') + '</td></tr>'; }).join('') + '<tr class="total"><td colspan="2">Tổng</td><td class="num">' + U.nf(dr) + '</td><td class="num">' + U.nf(ldg.reduce(function (s, x) { return s + x.cr; }, 0)) + ' ' + C.pill('✓ Cân', 'ok') + '</td></tr>' : C.emptyRow(4, 'Chưa có bút toán. Giao dịch chưa tới bước Sổ cái.')) + '</tbody></table></div></section>';
      var side = '<div style="flex:1 1 320px;display:flex;flex-direction:column;gap:16px"><section class="card pad" aria-label="Truy vết"><h2 style="margin-bottom:12px">Truy vết 5 bước</h2>' + C.timeline(traceOf(t)) + '</section>' +
        '<section class="card pad" style="display:flex;flex-direction:column;gap:10px"><h2>Lịch sử khóa và sửa</h2>' + (m.log.length ? m.log.map(function (x) { return '<div class="s13" style="border-top:1px solid var(--line-2);padding-top:8px"><b>' + e(x.who) + '</b>: ' + e(x.what) + '<br><span class="small muted2">' + e(x.t) + '</span></div>'; }).join('') : '<span class="small muted2">Chưa có lịch sử.</span>') + '<span class="small muted2">Chỉ thêm, không sửa. Mở khóa chỉnh sửa luôn ghi lý do.</span></section></div>';
      var pick = '<section class="card"><div class="chead"><span class="small muted2">Giao dịch</span>' + C.select('sel', d.txns.map(function (x) { return [x.id, x.id + ' · ' + x.st]; }), t.id) + '</div></section>';
      return '<div class="page">' + head + C.toastHtml(ctx.ui.toast) + pick + banner + '<div class="row stretch"><div style="flex:2 1 520px;display:flex;flex-direction:column;gap:16px">' + info + hs + je + '</div>' + side + '</div></div>';
    },
    act: {
      take: function () { App.local().form = null; App.result(WF2.takeLock(App.local().sel)); },
      release: function () { App.local().form = null; App.result(WF2.releaseLock(App.local().sel)); },
      save: function () { var l = App.local(), res = WF2.saveMeta(l.sel, l.form); if (res.ok) l.form = null; App.result(res); },
      lost: function () { WF2.simulateLost(App.local().sel); App.render(); },
      ledger: function () { goWith('SoCai', { q: App.local().sel, acc: '', type: '' }); },
      override: function () {
        var id = App.local().sel, L = WF2.lockOf(id);
        App.openModal({ title: 'Mở khóa chỉnh sửa ' + id + '?', warn: L.holderName + ' sẽ mất khóa và nhận thông báo. Bản nháp của họ được giữ 7 ngày. Thao tác này là ngoại lệ và được ghi nhật ký kiểm toán.', ok: 'Mở khóa và nhận quyền sửa', danger: true, onOk: function (r) { return WF2.overrideLock(id, r); } });
      },
      adjust: function () {
        var id = App.local().sel;
        App.openModal({ title: 'Lập yêu cầu điều chỉnh ' + id, get body() { return '<label class="fld">Số tiền điều chỉnh (₫)<input class="inp lg" id="f-adj" data-model="modal.amount" inputmode="numeric" placeholder="Ví dụ 50.000" value="' + e(this.amount || '') + '"></label>'; }, label: 'Lý do (tối thiểu 10 ký tự)', ok: 'Gửi duyệt', onOk: function (r, m) { return WF2.requestAdjust(id, m.amount, r); } });
      }
    }
  };

  /* ---------- SCR-06 Hoàn tiền ---------- */
  var RF_TONE = { 'Chờ duyệt': 'warn', 'Đã hoàn': 'ok' };
  Screens.HoanTien = {
    init: function () { return { f: '', q: '', form: { txn: '', amount: '', reason: '', to: 'Ví đối tác', from: '' }, errors: {}, sel: '' }; },
    render: function (ctx) {
      var d = ctx.d, l = ctx.l, list = d.refundList, can = Auth.can('refund:create');
      var pend = list.filter(function (r) { return r.status === 'Chờ duyệt'; }), done = list.filter(function (r) { return r.status === 'Đã hoàn'; }), rej = list.filter(function (r) { return /^Từ chối/.test(r.status); });
      var sum = function (a) { return a.reduce(function (s, r) { return s + r.amount; }, 0); };
      var rows = list.filter(function (r) { return (!l.f || r.status.indexOf(l.f) === 0) && U.includes(r.id + ' ' + r.txn + ' ' + r.partner, l.q); });
      var cands = WF2.refundCandidates(), c = cands.filter(function (x) { return x.id === l.form.txn; })[0], er = l.errors || {};
      var form = '<section class="card pad" style="flex:2 1 380px;display:flex;flex-direction:column;gap:12px"><h2>Yêu cầu hoàn mới</h2>' + (can ? '' : '<div class="banner warn">' + e(Auth.roleName()) + ' chỉ xem. Lập yêu cầu hoàn cần refund:create.</div>') +
        selFld('form.txn', 'Mã giao dịch gốc', [['', '— Chọn giao dịch đã hoàn tất']].concat(cands.map(function (x) { return [x.id, x.id + ' · ' + x.partner + ' · còn ' + U.short(x.left)]; })), l.form.txn, er.txn) +
        fld('form.amount', 'Số tiền hoàn (₫)', l.form.amount, er.amount, { ph: c ? 'Tối đa ' + U.nf(c.left) : 'Chọn giao dịch trước', help: c ? 'Đã thu ' + U.vnd(c.collected) + ' · còn được hoàn ' + U.vnd(c.left) : '' }) +
        fld('form.reason', 'Lý do hoàn', l.form.reason, er.reason, { ph: 'Ví dụ: đối tác hủy license trong 7 ngày' }) +
        selFld('form.to', 'Hoàn về', ['Ví đối tác', 'Tài khoản ngân hàng'], l.form.to, er.to) +
        (l.form.from ? '<div class="note">Từ khiếu nại <b>' + e(l.form.from) + '</b>. Khiếu nại tự đóng khi hoàn tiền được duyệt.</div>' : '') +
        '<button type="button" class="btn" data-act="create"' + (can ? '' : ' disabled') + '>Gửi duyệt hoàn tiền</button></section>';
      var r = list.filter(function (x) { return x.id === l.sel; })[0];
      var table = '<section class="card" style="flex:3 1 560px"><div class="chead" style="gap:10px"><div class="chips">' + C.chipBtn('Tất cả', !l.f, 'filter', '') + ['Chờ duyệt', 'Đã hoàn', 'Từ chối'].map(function (x) { return C.chipBtn(x, l.f === x, 'filter', x); }).join('') + '</div>' + C.input('q', l.q, { ph: 'Tìm theo mã yêu cầu hoặc giao dịch', live: true, label: 'Tìm' }) + '</div>' +
        '<div class="scroll"><table class="t"><thead><tr><th scope="col">Mã yêu cầu</th><th scope="col">Giao dịch gốc</th><th scope="col">Đối tác</th><th class="num" scope="col">Số hoàn (₫)</th><th class="num" scope="col">Đã thu (₫)</th><th scope="col">Người lập</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (x) { return '<tr class="click' + (l.sel === x.id ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td class="mono">' + x.txn + '</td><td>' + e(x.partner) + '</td><td class="num">' + U.nf(x.amount) + '</td><td class="num">' + U.nf(x.collected) + '</td><td>' + e(x.by) + '</td><td>' + C.pill(x.status, RF_TONE[x.status] || (/^Từ chối/.test(x.status) ? 'bad' : null)) + '</td></tr>'; }).join('') : C.emptyRow(7)) +
        '</tbody></table></div>' + (r ? '<div class="pad" style="border-top:1px solid var(--line-2);display:flex;flex-wrap:wrap;gap:10px;align-items:center" class="s13"><b>' + r.id + '</b><span class="s13 muted">' + e(r.reason) + ' · hoàn về ' + e(r.to) + '</span>' +
          (r.apr ? '<button type="button" class="btn2 sm" data-act="queue" data-arg="' + r.apr + '">Mở ' + r.apr + ' ở Hàng chờ duyệt</button>' : '') + (r.po ? '<a class="btn2 sm" href="#/ChiTien">Lệnh chi ' + r.po + '</a>' : '') + (r.txn && d.txns.some(function (t) { return t.id === r.txn; }) ? '<button type="button" class="btn2 sm" data-act="txn" data-arg="' + r.txn + '">Xem giao dịch</button>' : '') + '</div>' : '') +
        '<p class="foot">Duyệt xong Core ghi bút toán Hoàn và tạo lệnh chi ở Tiền chi. Từ chối bắt buộc lý do, không sinh bút toán.</p></section>';
      return '<div class="page">' + C.header('Giao dịch & thanh toán › Hoàn tiền', 'Hoàn tiền', 'SCR-06 · refund:create · refund:approve', 'Hoàn tiền cho đối tác theo giao dịch gốc. Số hoàn không vượt số đã thu; người lập khác người duyệt.') + C.toastHtml(ctx.ui.toast) +
        kpis([['Chờ duyệt', String(pend.length), 'Tổng ' + U.vnd(sum(pend)), 'warn'], ['Đã hoàn tháng 11', String(done.length + 17), 'Tổng ' + U.vnd(sum(done) + 25900000)], ['Bị từ chối', String(rej.length + 1), 'Thiếu chứng từ hoặc vượt số đã thu', 'bad']]) +
        '<div class="row stretch">' + table + form + '</div></div>';
    },
    act: {
      filter: function (v) { App.local().f = v; App.render(); },
      pick: function (id) { App.local().sel = id; App.render(); },
      queue: function (id) { goWith('HangChoDuyet', { tab: 'mine', sel: id, q: '', type: '', tier: '' }); },
      txn: function (id) { goWith('ChiTietGD', { sel: id, form: null }); },
      create: function () {
        var l = App.local(), res = WF2.createRefund(l.form);
        l.errors = res.errors || {};
        if (res.ok) { l.form = { txn: '', amount: '', reason: '', to: 'Ví đối tác', from: '' }; l.f = ''; }
        App.result(res); focusErr('form', l.errors);
      }
    }
  };
  /* Khi Kế toán trưởng duyệt hoàn tiền từ Hàng chờ duyệt, ghi tổng tháng ở thẻ "Đã hoàn" (mẫu: 17 yêu cầu, 25,9 triệu trước đó) */

  /* ---------- Khiếu nại ---------- */
  var KN_TONE = { 'Mới': 'info', 'Đang xử lý': 'warn', 'Chờ đối tác': 'mute', 'Quá hạn': 'bad', 'Đã đóng': 'ok' };
  Screens.KhieuNai = {
    init: function () { return { f: '', q: '', sel: 'KN-1042', creating: false, form: { txn: '', content: '', kind: 'info' }, errors: {} }; },
    render: function (ctx) {
      var d = ctx.d, l = ctx.l, list = d.complaints, can = WF2.canHandle();
      var open = list.filter(function (k) { return k.status !== 'Đã đóng'; }), over = list.filter(function (k) { return k.status === 'Quá hạn'; });
      var rows = list.filter(function (k) { return (!l.f || k.status === l.f) && U.includes(k.id + ' ' + k.txn + ' ' + k.partner + ' ' + k.content, l.q); });
      var k = list.filter(function (x) { return x.id === l.sel; })[0] || rows[0];
      var table = '<section class="card" style="flex:3 1 600px"><div class="chead" style="gap:10px"><div class="chips">' + C.chipBtn('Tất cả', !l.f, 'filter', '') + ['Mới', 'Đang xử lý', 'Chờ đối tác', 'Quá hạn', 'Đã đóng'].map(function (x) { return C.chipBtn(x, l.f === x, 'filter', x); }).join('') + '</div>' + C.input('q', l.q, { ph: 'Tìm theo mã khiếu nại hoặc giao dịch', live: true, label: 'Tìm' }) + '</div>' +
        '<div class="scroll"><table class="t"><thead><tr><th scope="col">Mã</th><th scope="col">Giao dịch</th><th scope="col">Đối tác</th><th scope="col">Nội dung</th><th scope="col">Hạn xử lý</th><th scope="col">Phụ trách</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (x) { return '<tr class="click' + (k && k.id === x.id ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td class="mono">' + x.txn + '</td><td>' + e(x.partner) + '</td><td style="white-space:normal;min-width:220px">' + e(x.content) + '</td><td>' + x.due + '</td><td>' + e(x.owner) + '</td><td>' + C.pill(x.status, KN_TONE[x.status]) + '</td></tr>'; }).join('') : C.emptyRow(7)) +
        '</tbody></table></div><p class="foot">Khiếu nại cần hoàn tiền chuyển sang Hoàn tiền; lỗi webhook chuyển cho Kỹ sư tích hợp ở Webhook ra.</p></section>';
      var aside;
      if (l.creating) {
        var er = l.errors || {};
        aside = '<aside class="card pad" style="flex:1 1 320px;display:flex;flex-direction:column;gap:12px"><h2>Tạo khiếu nại</h2>' +
          selFld('form.txn', 'Giao dịch', [['', '— Chọn giao dịch']].concat(d.txns.map(function (t) { return [t.id, t.id + ' · ' + t.st]; })), l.form.txn, er.txn) +
          selFld('form.kind', 'Loại', [['info', 'Hỏi thông tin'], ['refund', 'Cần hoàn tiền'], ['webhook', 'Lỗi webhook'], ['channel', 'Sai kênh'], ['doc', 'Chứng từ, hóa đơn']], l.form.kind) +
          '<label class="fld">Nội dung<textarea class="inp' + (er.content ? ' err' : '') + '" rows="3" id="f-form-content" data-model="form.content">' + e(l.form.content) + '</textarea>' + (er.content ? '<span class="fhelp bad">' + e(er.content) + '</span>' : '') + '</label>' +
          '<div class="acts"><button type="button" class="btn2" data-act="cancelNew">Hủy</button><button type="button" class="btn" data-act="create">Tạo khiếu nại</button></div></aside>';
      } else if (k) {
        var acts = [];
        if (can && k.status !== 'Đã đóng') {
          if (k.owner !== Auth.userName()) acts.push('<button type="button" class="btn2 sm" data-act="do" data-arg="take">Nhận xử lý</button>');
          if (k.status === 'Chờ đối tác') acts.push('<button type="button" class="btn2 sm" data-act="do" data-arg="resume">Tiếp tục xử lý</button>'); else acts.push('<button type="button" class="btn2 sm" data-act="do" data-arg="wait">Chờ đối tác</button>');
          if (k.kind === 'refund' && Auth.canSee('HoanTien')) acts.push('<button type="button" class="btn2 sm" data-act="toRefund">Chuyển sang Hoàn tiền</button>');
          acts.push('<button type="button" class="btn sm" data-act="close">Đóng khiếu nại</button>');
        }
        if (k.kind === 'webhook' && Auth.canSee('Webhook')) acts.push('<a class="btn2 sm" href="#/Webhook">Mở Webhook ra</a>');
        if (Auth.canSee('ChiTietGD')) acts.push('<button type="button" class="btn2 sm" data-act="txn">Xem giao dịch</button>');
        var log = [{ t: 'Tạo khiếu nại từ Giám sát luồng tự động', w: 'Hệ thống' }].concat(k.owner !== 'Chưa gán' && !k.log.length ? [{ t: 'Phân công phụ trách', w: k.owner }] : []).concat(k.log);
        aside = '<aside class="card pad" style="flex:1 1 320px;display:flex;flex-direction:column;gap:12px" aria-label="Chi tiết khiếu nại"><div style="display:flex;justify-content:space-between"><h2 class="mono" style="font-size:15px">' + k.id + '</h2>' + C.pill(k.status, KN_TONE[k.status]) + '</div>' +
          '<div class="kvg"><span>Giao dịch</span><span class="mono">' + k.txn + '</span><span>Đối tác</span><span>' + e(k.partner) + '</span><span>Nội dung</span><span>' + e(k.content) + '</span><span>Hạn xử lý</span><span>' + k.due + '</span><span>Phụ trách</span><span>' + e(k.owner) + '</span></div>' +
          C.timeline(log.map(function (x, i, a) { return { name: x.t, sub: x.w, state: i === a.length - 1 && k.status !== 'Đã đóng' ? 'stop' : 'done' }; })) +
          (can ? '' : '<p class="small muted2" style="margin:0">' + e(Auth.roleName()) + ' chỉ xem. Xử lý khiếu nại cần complaint:handle.</p>') + '<div class="acts">' + acts.join('') + '</div></aside>';
      } else aside = '<aside class="card state" style="flex:1 1 320px"><h2>Chọn một khiếu nại</h2></aside>';
      return '<div class="page">' + C.header('Giao dịch & thanh toán › Khiếu nại', 'Khiếu nại', '', 'Khiếu nại của đối tác về giao dịch. Đây là bước duy nhất người xử lý thủ công trong luồng tự động.', can ? '<button type="button" class="btn" data-act="new">Tạo khiếu nại</button>' : '') + C.toastHtml(ctx.ui.toast) +
        kpis([['Đang mở', String(open.length), 'Từ Giám sát luồng tự động', 'warn'], ['Quá hạn xử lý', String(over.length), 'Leo thang Kế toán trưởng', 'bad'], ['Đã đóng tuần này', String(22 + list.filter(function (x) { return x.status === 'Đã đóng'; }).length), 'Trung vị 5 giờ']]) +
        '<div class="row stretch">' + table + aside + '</div></div>';
    },
    act: {
      filter: function (v) { App.local().f = v; App.render(); },
      pick: function (id) { var l = App.local(); l.sel = id; l.creating = false; App.render(); },
      new: function () { var l = App.local(); l.creating = true; l.errors = {}; App.render(); },
      cancelNew: function () { App.local().creating = false; App.render(); },
      create: function () { var l = App.local(), res = WF2.createComplaint(l.form); l.errors = res.errors || {}; if (res.ok) { l.creating = false; l.form = { txn: '', content: '', kind: 'info' }; l.sel = Store.get().complaints[0].id; } App.result(res); focusErr('form', l.errors); },
      do: function (a) { App.result(WF2.complaintAct(App.local().sel || Store.get().complaints[0].id, a)); },
      close: function () { var id = App.local().sel; App.openModal({ title: 'Đóng khiếu nại ' + id, label: 'Kết quả xử lý (tối thiểu 10 ký tự)', ok: 'Đóng khiếu nại', onOk: function (r) { return WF2.complaintAct(id, 'close', r); } }); },
      toRefund: function () {
        var k = Store.get().complaints.filter(function (x) { return x.id === App.local().sel; })[0];
        var t = Store.get().txns.filter(function (x) { return x.id === k.txn; })[0];
        goWith('HoanTien', { form: { txn: t && t.st === 'COMPLETED' ? t.id : '', amount: '', reason: 'Theo khiếu nại ' + k.id + ': ' + k.content, to: 'Ví đối tác', from: k.id }, errors: t && t.st === 'COMPLETED' ? {} : { txn: 'Giao dịch ' + k.txn + ' chưa hoàn tất (' + (t ? t.st : '—') + '), chưa hoàn tiền được. Chọn giao dịch khác hoặc đóng khiếu nại.' } });
      },
      txn: function () { var k = Store.get().complaints.filter(function (x) { return x.id === App.local().sel; })[0]; goWith('ChiTietGD', { sel: k.txn, form: null }); }
    }
  };

  /* ---------- Tách quyền & quyền tạm thời ---------- */
  var GRANTABLE = ['approval:view', 'approval:decide', 'lock:override', 'ledger:export', 'payout:create', 'payout:approve.l1', 'statement:import', 'recon:approve', 'suspense:resolve', 'refund:create', 'fee:view'];
  Screens.TachQuyen = {
    init: function () { return { form: { who: '', perm: '', until: '05/12/2026', reason: '' }, errors: {}, open: false }; },
    render: function (ctx) {
      var d = ctx.d, l = ctx.l, can = Auth.can('temp:grant');
      var pairs = '<section class="card"><div class="chead"><h2>Cặp tách quyền (SoD)</h2></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Cặp</th><th scope="col">Quyền A</th><th scope="col">Quyền B</th><th scope="col">Nguồn</th><th scope="col">Vai trò đang vi phạm</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
        d.sodPairs.map(function (p) {
          var A = p[1], B = p[2], bad = A === '—' ? [] : Object.keys(Auth.ROLES).filter(function (r) { var has = function (x) { return x === 'payout:approve' ? (Auth.can('payout:approve.l1', r) || Auth.can('payout:approve.l2', r)) : Auth.can(x, r); }; return has(A) && has(B); });
          return '<tr><td>' + e(p[0]) + '</td><td class="mono">' + e(A) + '</td><td class="mono">' + e(B) + '</td><td>' + e(p[3]) + '</td><td>' + (A === '—' ? '—' : bad.length ? C.pill(bad.map(function (r) { return Auth.ROLES[r][0]; }).join(', '), 'bad') : C.pill('Không có', 'ok')) + '</td><td>' + C.pill(p[4], p[4] === 'Đang áp dụng' ? 'ok' : p[4] === 'Chờ chốt' ? 'warn' : 'bad') + '</td></tr>';
        }).join('') + '</tbody></table></div><p class="foot">Ngoài cặp quyền, mọi yêu cầu còn chặn theo người: người lập không duyệt yêu cầu của chính mình.</p></section>';
      var pend = d.approvals.filter(function (a) { return a.type === 'Cấp quyền tạm thời' && a.status === 'PENDING'; });
      var grants = '<section class="card"><div class="chead"><h2>Quyền tạm thời</h2>' + (pend.length ? '<span class="small">' + pend.length + ' đề xuất chờ duyệt: ' + pend.map(function (a) { return '<button type="button" class="linkbtn" data-act="queue" data-arg="' + a.id + '">' + a.id + '</button>'; }).join(', ') + '</span>' : '') + '</div><div class="scroll"><table class="t"><thead><tr><th scope="col">Người</th><th scope="col">Quyền</th><th scope="col">Lý do</th><th scope="col">Hết hạn</th><th scope="col">Người duyệt</th><th scope="col">Trạng thái</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>' +
        d.tempGrants.map(function (g) {
          var act = Auth.tempActive(g), st = act ? 'Có hiệu lực' : (g.status === 'Có hiệu lực' ? 'Hết hạn' : g.status);
          return '<tr><td>' + e(g.who) + '</td><td class="mono">' + g.perm + '</td><td style="white-space:normal">' + e(g.reason) + '</td><td>' + g.until + '</td><td>' + e(g.approver || g.by) + '</td><td>' + C.pill(st, act ? 'ok' : 'mute') + '</td><td>' + (act && Auth.can('iam:manage') ? '<button type="button" class="btn2 sm red" data-act="revoke" data-arg="' + g.id + '">Thu hồi</button>' : '') + '</td></tr>';
        }).join('') + '</tbody></table></div><p class="foot">Quyền tạm thời có hiệu lực ngay trên các màn sau khi được duyệt, ví dụ lock:override ở Chi tiết giao dịch. Tự hết hạn theo ngày.</p></section>';
      var er = l.errors || {};
      var users = d.users.filter(function (u) { return u[3] === 'Hoạt động'; }).map(function (u) { var w = u[0] + ' (' + Auth.SHORT[u[1]] + ')'; return [w, w + ' · ' + Auth.ROLES[u[1]][0]]; });
      var form = l.open ? '<section class="card pad" style="display:flex;flex-direction:column;gap:12px;max-width:720px"><h2>Cấp quyền tạm thời</h2><div class="row">' +
        '<div style="flex:1 1 280px">' + selFld('form.who', 'Người được cấp', [['', '— Chọn người']].concat(users), l.form.who, er.who) + '</div>' +
        '<div style="flex:1 1 220px">' + selFld('form.perm', 'Quyền', [['', '— Chọn quyền']].concat(GRANTABLE), l.form.perm, er.perm) + '</div></div>' +
        '<div class="row"><div style="flex:1 1 180px">' + fld('form.until', 'Hết hạn (dd/mm/yyyy)', l.form.until, er.until) + '</div><div style="flex:2 1 320px">' + fld('form.reason', 'Lý do', l.form.reason, er.reason, { ph: 'Ví dụ: thay ca nghỉ phép' }) + '</div></div>' +
        '<p class="note" style="margin:0">Hệ thống kiểm tra tách quyền với quyền hiện có của người đó trước khi gửi. Quyền chỉ có hiệu lực sau khi Kế toán trưởng duyệt ở Hàng chờ duyệt.</p>' +
        '<div class="acts"><button type="button" class="btn2" data-act="toggle">Hủy</button><button type="button" class="btn" data-act="grant">Gửi duyệt</button></div></section>' : '';
      return '<div class="page">' + C.header('Quản trị hệ thống › Tách quyền & quyền tạm thời', 'Tách quyền & quyền tạm thời', '', 'Các cặp quyền không được nằm trong cùng một vai trò hoặc một người. Hệ thống kiểm tra trước khi gán vai trò hoặc cấp quyền tạm thời.',
        (can ? '<button type="button" class="btn" data-act="toggle">Cấp quyền tạm thời</button>' : '') + '<a class="btn2" href="#/PhanQuyen">Sửa vai trò</a>') + C.toastHtml(ctx.ui.toast) + form + pairs + grants + '</div>';
    },
    act: {
      toggle: function () { var l = App.local(); l.open = !l.open; l.errors = {}; App.render(); },
      grant: function () { var l = App.local(), res = WF2.requestTemp(l.form); l.errors = res.errors || {}; if (res.ok) { l.open = false; l.form = { who: '', perm: '', until: '05/12/2026', reason: '' }; } App.result(res); focusErr('form', l.errors); },
      queue: function (id) { goWith('HangChoDuyet', { tab: 'mine', sel: id, q: '', type: '', tier: '' }); },
      revoke: function (id) { App.openModal({ title: 'Thu hồi quyền tạm thời ' + id, ok: 'Thu hồi', danger: true, onOk: function (r) { return WF.revokeTemp(id, r); } }); }
    }
  };

  /* ---------- Tham số & ngưỡng ---------- */
  Screens.ThamSo = {
    init: function () { return { f: '', q: '' }; },
    render: function (ctx) {
      var d = ctx.d, l = ctx.l, can = Auth.can('param:propose');
      var rows = d.params.filter(function (p) { return (!l.f || p.status === l.f) && U.includes(p.name + ' ' + p.used, l.q); });
      var wait = d.params.filter(function (p) { return p.status === 'Chờ chốt'; }).length;
      return '<div class="page">' + C.header('Quản trị hệ thống › Tham số & ngưỡng', 'Tham số & ngưỡng', '', 'Các giá trị mẫu trong SRS, đều cần người có thẩm quyền chốt. Đổi tham số phải qua Hàng chờ duyệt và ghi nhật ký.') + C.toastHtml(ctx.ui.toast) +
        kpis([['Tham số', String(d.params.length), 'Lấy từ SRS bản gọn'], ['Chờ chốt', String(wait), wait === d.params.length ? 'Chưa giá trị nào được phê duyệt' : (d.params.length - wait) + ' tham số đã chốt', 'warn']]) +
        '<section class="card"><div class="chead" style="gap:10px"><div class="chips">' + C.chipBtn('Tất cả', !l.f, 'filter', '') + ['Chờ chốt', 'Đã chốt'].map(function (x) { return C.chipBtn(x, l.f === x, 'filter', x); }).join('') + '</div>' + C.input('q', l.q, { ph: 'Tìm tham số', live: true, label: 'Tìm tham số' }) + '</div>' +
        '<div class="scroll"><table class="t wrap"><thead><tr><th scope="col">Tham số</th><th scope="col">Giá trị</th><th scope="col">Dùng ở</th><th scope="col">Người chốt</th><th scope="col">Trạng thái</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (p) { return '<tr><td class="s13" style="font-weight:500">' + e(p.name) + '</td><td>' + e(p.value) + '</td><td class="small muted">' + e(p.used) + '</td><td>' + e(p.owner) + '</td><td>' + C.pill(p.pending ? 'Chờ duyệt ' + p.pending : p.status, p.status === 'Đã chốt' ? 'ok' : 'warn') + '</td><td>' + (can && !p.pending ? '<button type="button" class="btn2 sm" data-act="propose" data-arg="' + p.id + '">Đề xuất đổi</button>' : (p.pending ? '<button type="button" class="linkbtn small" data-act="queue" data-arg="' + p.pending + '">Mở hàng chờ</button>' : '')) + '</td></tr>'; }).join('') : C.emptyRow(6)) +
        '</tbody></table></div><p class="foot">Duyệt ở Hàng chờ duyệt thì giá trị mới được ghi và tham số chuyển "Đã chốt". Bản demo chưa nối giá trị tham số vào cách tính của các màn (đang dùng giá trị mẫu).</p></section></div>';
    },
    act: {
      filter: function (v) { App.local().f = v; App.render(); },
      queue: function (id) { goWith('HangChoDuyet', { tab: 'mine', sel: id, q: '', type: '', tier: '' }); },
      propose: function (id) {
        var p = Store.get().params.filter(function (x) { return x.id === id; })[0];
        App.openModal({ title: 'Đề xuất đổi: ' + p.name, get body() { return '<div class="kv2"><span>Giá trị hiện tại</span><span>' + e(p.value) + '</span><span>Người chốt</span><span>' + e(p.owner) + '</span></div><label class="fld">Giá trị mới<input class="inp lg" id="f-pv" data-model="modal.value" placeholder="' + e(p.value) + '" value="' + e(this.value || '') + '"></label>'; }, ok: 'Gửi duyệt',
          onOk: function (r, m) { return WF2.proposeParam(id, m.value, r); } });
      }
    }
  };

  /* ---------- Nhật ký kiểm toán: xuất cần xác thực hai lớp (theo màn Đăng nhập) ---------- */
  if (Screens.NhatKy) {
    var baseAction = Screens.NhatKy.act.action;
    Screens.NhatKy.act.action = function (label) {
      if (!/Xuất/.test(label)) return baseAction(label);
      App.ui.modal = { otp: '', html: function () {
        var m = App.ui.modal, ok = /^\d{6}$/.test(m.otp || '');
        return '<div class="overlay" data-act="modalBackdrop"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="mfa-h"><h2 id="mfa-h">Xác thực hai lớp để xuất nhật ký</h2><p class="s13 muted" style="margin:0">Nhập mã 6 số trong ứng dụng xác thực của ' + e(Auth.userName()) + '.</p>' +
          '<input class="inp lg otp" id="f-mfa" inputmode="numeric" maxlength="6" data-model="modal.otp" data-live="1" value="' + e(m.otp || '') + '" placeholder="••••••" aria-label="Mã xác thực">' + (m.error ? '<div class="banner bad" role="alert">' + e(m.error) + '</div>' : '') +
          '<div class="btns"><button type="button" class="btn2" data-act="modalClose">Hủy</button><button type="button" class="btn" data-act="modalOk"' + (ok ? '' : ' disabled') + '>Xác nhận và xuất</button></div></div></div>';
      }, onOk: function (r, m) {
        if (!/^\d{6}$/.test(m.otp || '')) return { ok: false, msg: 'Nhập đủ 6 số.' };
        var d = Store.get();
        U.downloadCsv('nhat-ky-kiem-toan.csv', ['Thời gian', 'Người thực hiện', 'Hành động', 'Chi tiết', 'Mã băm'], d.audit.map(function (a) { return [a.t, a.who, a.what, a.m, a.h]; }));
        Store.commit(function (d) { Store.audit(d, Auth.whoLong(), 'Xuất nhật ký kiểm toán', d.audit.length + ' bản ghi · đã xác thực hai lớp'); });
        return { ok: true, msg: 'Đã xuất ' + d.audit.length + ' bản ghi nhật ký.' };
      } };
      App.render(); setTimeout(function () { var x = document.getElementById('f-mfa'); if (x) x.focus(); }, 0);
    };
  }
})();
