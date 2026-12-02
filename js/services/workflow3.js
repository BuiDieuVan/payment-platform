/* Business logic đợt 3: tài khoản người dùng, hóa đơn đầu ra, xuất file. Không sửa logic cũ; bọc thêm WF.decide và đăng nhập. */
var WF3 = (function () {
  var S = Store, A = Auth;
  function fail(m) { return { ok: false, msg: m }; }
  function done(m) { return { ok: true, msg: m }; }
  function nextId(d, k, p) { d.seq[k] = (d.seq[k] || 0) + 1; return p + String(d.seq[k]).padStart(4, '0'); }
  function newApr(d, type, reason, ref, extra) {
    var id = nextId(d, 'apr', 'APR-');
    d.approvals.unshift(Object.assign({ id: id, type: type, amount: 0, by: A.who(), byRole: A.role(), levels: 1, level: 1, ageH: 0, status: 'PENDING', reason: reason, ref: ref, hist: [{ t: 'Tạo yêu cầu', w: A.who(), k: 'new' }] }, extra || {}));
    return id;
  }
  var stamp = function () { return U.hm() + ' ' + U.TODAY.slice(0, 5); };
  function user(d, email) { return d.users.filter(function (u) { return u[2] === email; })[0]; }
  function info(d, email) { return d.userInfo[email] || (d.userInfo[email] = { mfa: 'Chưa đăng ký', last: '—', sessions: [], log: [], pendingRole: '', roles: [] }); }
  function logU(d, email, what) { info(d, email).log.unshift({ what: what, t: stamp(), who: A.userName() }); }
  function rolePermsOf(d, roles) { return [].concat.apply([], roles.map(function (r) { return d.rolePerms[r] || []; })); }

  /* ---------- Người dùng ---------- */
  function canManage() { return A.can('iam:manage') || A.can('user:manage'); }
  function assignCheck(email, role) {
    var d = S.get(), u = user(d, email), I = info(d, email);
    if (!role) return 'Chọn vai trò. Hệ thống kiểm tra tách quyền trước khi gửi duyệt.';
    if (u[3] === 'Khóa' || u[3] === 'Tạm khóa') return 'Tài khoản đang khóa, mở khóa trước khi gán vai trò.';
    if (I.roles.indexOf(role) > -1 || I.pendingRole === role) return 'Người này đã có hoặc đang chờ duyệt vai trò này.';
    var mine = rolePermsOf(d, I.roles), add = d.rolePerms[role] || [];
    for (var i = 0; i < A.SOD.length; i++) {
      var p = A.SOD[i];
      if ((mine.indexOf(p[0]) > -1 && add.indexOf(p[1]) > -1) || (mine.indexOf(p[1]) > -1 && add.indexOf(p[0]) > -1)) return 'Vi phạm tách quyền: ' + p[0] + ' ↔ ' + p[1] + '. Không thể gán chung với vai trò hiện có.';
    }
    return '';
  }
  function requestAssign(email, role) {
    if (!canManage()) return fail('Chỉ Admin nền tảng quản lý tài khoản (iam:manage).');
    var why = assignCheck(email, role); if (why) return fail(why);
    var apr, u;
    S.commit(function (d) {
      u = user(d, email);
      apr = newApr(d, 'Gán vai trò', u[0] + ' · ' + A.ROLES[role][0], email, { assign: { email: email, role: role } });
      info(d, email).pendingRole = role; logU(d, email, 'Gửi duyệt gán vai trò ' + A.ROLES[role][0] + ' (' + apr + ')');
      S.audit(d, A.whoLong(), 'Gửi duyệt gán vai trò cho ' + u[0], A.ROLES[role][0] + ' · ' + apr, apr);
    });
    return done('Đã gửi duyệt gán vai trò ' + A.ROLES[role][0] + ' cho ' + u[0] + '. Yêu cầu ' + apr + ' nằm trong Hàng chờ duyệt.');
  }
  function createUser(f) {
    if (!canManage()) return fail('Chỉ Admin nền tảng tạo tài khoản.');
    var e = {}, d = S.get(), email = String(f.email || '').trim().toLowerCase();
    if (String(f.name || '').trim().length < 2) e.name = 'Nhập họ tên.';
    if (!/^[^@\s]+@nvina\.vn$/.test(email)) e.email = 'Email phải là email công ty @nvina.vn.';
    else if (user(d, email)) e.email = 'Email đã có tài khoản.';
    if (!A.ROLES[f.role]) e.role = 'Chọn vai trò.';
    if (Object.keys(e).length) return { ok: false, msg: 'Kiểm tra lại các ô báo lỗi.', errors: e };
    var apr;
    S.commit(function (d) {
      d.users.unshift([f.name.trim(), f.role, email, 'Chờ duyệt']);
      d.userInfo[email] = { mfa: 'Chưa đăng ký', last: '—', sessions: [], log: [], pendingRole: f.role, roles: [] };
      apr = newApr(d, 'Tạo tài khoản', f.name.trim() + ' · ' + email + ' · ' + A.ROLES[f.role][0], email, { create: { email: email, role: f.role } });
      logU(d, email, 'Gửi duyệt tạo tài khoản, vai trò ' + A.ROLES[f.role][0] + ' (' + apr + ')');
      S.audit(d, A.whoLong(), 'Gửi duyệt tạo tài khoản ' + email, A.ROLES[f.role][0] + ' · ' + apr, apr);
    });
    return done('Đã gửi duyệt tạo tài khoản ' + email + ' (' + apr + '). Cần người có quyền khác duyệt.');
  }
  function userAct(email, act, reason) {
    if (!canManage()) return fail('Chỉ Admin nền tảng thao tác tài khoản.');
    if (act !== 'kill' && String(reason || '').trim().length < 10) return fail('Lý do tối thiểu 10 ký tự.');
    var msg = '';
    S.commit(function (d) {
      var u = user(d, email), I = info(d, email), r = String(reason || '').trim();
      if (act === 'reset') { I.mfa = 'Chờ đăng ký lại'; I.sessions = []; logU(d, email, 'Đặt lại xác thực hai lớp · Lý do: ' + r); msg = 'Đã đặt lại xác thực hai lớp cho ' + u[0] + ' và đăng xuất mọi thiết bị.'; }
      if (act === 'lock') {
        if (u[3] === 'Khóa' || u[3] === 'Tạm khóa') { u[3] = 'Hoạt động'; logU(d, email, 'Mở khóa tài khoản · Lý do: ' + r); msg = 'Đã mở khóa ' + u[0] + '.'; }
        else { u[3] = 'Khóa'; I.sessions = []; logU(d, email, 'Khóa tài khoản · Lý do: ' + r); msg = 'Đã khóa ' + u[0] + '. Người này không đăng nhập được.'; }
      }
      if (act === 'logoutAll') { I.sessions = []; logU(d, email, 'Buộc đăng xuất mọi thiết bị · Lý do: ' + r); msg = 'Đã đăng xuất mọi thiết bị của ' + u[0] + '.'; }
      if (act === 'kill') { var s = I.sessions.splice(+reason, 1)[0]; logU(d, email, 'Buộc đăng xuất phiên ' + s.dev); msg = 'Đã đăng xuất phiên ' + s.dev + ' của ' + u[0] + '.'; }
      S.audit(d, A.whoLong(), msg.replace(/\.$/, ''), r && act !== 'kill' ? 'Lý do: ' + r : '', email);
    });
    return done(msg);
  }

  /* ---------- Hóa đơn đầu ra ---------- */
  function inv(d, no) { return d.invoices.filter(function (i) { return i.no === no; })[0]; }
  function vatOf(i) { return i.vat !== undefined ? i.vat : Math.round(i.sub * 0.1); }
  function invAct(no, act, extra) {
    var d = S.get(), i = inv(d, no), r = A.role();
    if (!i) return fail('Không tìm thấy hóa đơn.');
    var need = { send: 'invoice:create', back: 'invoice:sign', sign: 'invoice:sign', resend: 'invoice:create', adjust: 'invoice:create', edit: 'invoice:create', email: 'invoice:create' }[act];
    if (need && !A.can(need)) return fail('Thiếu quyền ' + need + '.');
    if (act === 'sign' && i.byRole === r) return fail('Người ký số khác người lập (đề xuất tách quyền).');
    var msg = '';
    S.commit(function (d) {
      var x = inv(d, no), add = function (t) { x.log.unshift({ t: t, w: A.who() + ' · ' + U.hm() }); };
      if (act === 'send' && x.st === 'Nháp') { x.st = 'Chờ ký số'; add('Gửi ký số'); msg = 'Đã gửi ' + no + ' sang người ký số.'; }
      else if (act === 'back' && x.st === 'Chờ ký số') { x.st = 'Nháp'; add('Trả về nháp'); msg = 'Đã trả ' + no + ' về nháp.'; }
      else if (act === 'sign' && x.st === 'Chờ ký số') { x.st = 'Đã phát hành'; x.cqt = 'M1-26-XXXX-' + no.slice(-5); add('Ký số và phát hành'); msg = 'Đã ký số và phát hành ' + no + '. Cơ quan thuế đã cấp mã.'; }
      else if (act === 'resend' && x.st === 'Lỗi gửi cơ quan thuế') { x.st = 'Đã phát hành'; x.err = ''; x.cqt = 'M1-26-XXXX-' + no.slice(-5); add('Gửi lại cơ quan thuế'); msg = 'Đã gửi lại ' + no + ' và nhận mã cơ quan thuế.'; }
      else if (act === 'email' && x.st === 'Đã phát hành') { add('Gửi email PDF và XML cho đối tác'); msg = 'Đã gửi ' + no + ' (PDF và XML) tới email liên hệ của ' + x.buyer + '.'; }
      else if (act === 'edit' && x.st === 'Nháp') { var old = x.sub; x.sub = extra.sub; x.item = extra.item; add('Sửa nháp: ' + U.nf(old) + ' → ' + U.nf(x.sub)); msg = 'Đã lưu nháp ' + no + '.'; }
      else if (act === 'adjust' && x.st === 'Đã phát hành') {
        var nn = 'HD-' + String(nextNo(d)).padStart(8, '0');
        d.invoices.unshift({ no: nn, sym: x.sym, date: U.TODAY, buyer: x.buyer, tax: x.tax, item: 'Điều chỉnh ' + x.no + ': ' + extra.reason, sub: -extra.sub, st: 'Nháp', by: A.whoLong(), byRole: r, src: 'Điều chỉnh cho ' + x.no, cqt: '—', log: [{ t: 'Lập hóa đơn điều chỉnh', w: A.who() + ' · ' + U.hm() }] });
        add('Lập hóa đơn điều chỉnh ' + nn); msg = 'Đã tạo hóa đơn điều chỉnh ' + nn + ' ở trạng thái Nháp, tham chiếu ' + no + '.'; extra.created = nn;
      } else { msg = ''; return; }
      S.audit(d, A.whoLong(), msg.replace(/\.$/, ''), x.buyer + ' · ' + U.vnd(x.sub + vatOf(x)), no);
    });
    return msg ? done(msg) : fail('Thao tác không hợp lệ ở trạng thái hiện tại.');
  }
  function nextNo(d) { d.seq.inv += 1; return d.seq.inv; }
  function createInvoices(picks) {
    if (!A.can('invoice:create')) return fail('Chỉ Kế toán viên lập hóa đơn (invoice:create).');
    var d = S.get(), list = d.invPending.filter(function (p) { return picks[p[0]]; });
    if (!list.length) return fail('Chọn ít nhất một đối tác.');
    var made = [];
    S.commit(function (d) {
      list.forEach(function (p) {
        var no = 'HD-' + String(nextNo(d)).padStart(8, '0');
        d.invoices.unshift({ no: no, sym: '1C26TNV', date: U.TODAY, buyer: p[1], tax: '01xxxxxxxx', item: 'Phí giao dịch thanh toán tháng 11/2026', sub: p[3], st: 'Nháp', by: A.whoLong(), byRole: A.role(), src: U.nf(p[2]) + ' giao dịch · FEE_REVENUE kỳ 11', cqt: '—', log: [{ t: 'Lập nháp', w: A.who() + ' · ' + U.hm() }] });
        made.push(no);
      });
      d.invPending = d.invPending.filter(function (p) { return !picks[p[0]]; });
      S.audit(d, A.whoLong(), 'Lập ' + made.length + ' hóa đơn nháp phí tháng 11/2026', made.join(', '));
    });
    return { ok: true, msg: 'Đã lưu ' + made.length + ' hóa đơn nháp. Gửi ký số để phát hành.', made: made };
  }

  /* ---------- Xuất file ---------- */
  function slug(t) { return String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
  function myMfa() { var d = S.get(), u = d.users.filter(function (x) { return x[0] === A.userName(); })[0]; return u ? info(d, u[2]).mfa : 'Đã bật'; }
  function logExport(screen, title, fmt, n, file) {
    S.commit(function (d) {
      d.exportLog.unshift([U.TODAY.slice(0, 5) + ' ' + U.hm(), A.userName(), title, fmt === 'xls' ? 'Excel' : 'CSV', n]);
      S.audit(d, A.whoLong(), 'Xuất file ' + file, screen + ' · ' + n + ' dòng');
    });
  }

  /* ---------- Đồng bộ sau duyệt + đăng nhập ---------- */
  function sync(d) {
    d.approvals.forEach(function (a) {
      if ((a.type === 'Gán vai trò' || a.type === 'Tạo tài khoản') && !a.synced && a.status !== 'PENDING') {
        a.synced = true;
        var x = a.assign || a.create, I = info(d, x.email), u = user(d, x.email), ok = a.status === 'APPROVED';
        I.pendingRole = '';
        if (ok) { if (I.roles.indexOf(x.role) < 0) I.roles.push(x.role); if (u) { u[1] = x.role; if (u[3] === 'Chờ duyệt') u[3] = 'Hoạt động'; } }
        else if (u && u[3] === 'Chờ duyệt') u[3] = 'Từ chối';
        I.log.unshift({ what: (ok ? 'Đã duyệt ' : 'Từ chối ') + a.type.toLowerCase() + ' ' + A.ROLES[x.role][0] + ' (' + a.id + ')', t: stamp(), who: A.userName() });
      }
    });
  }
  var baseDecide = WF.decide;
  WF.decide = function (id, ok, reason) { var res = baseDecide(id, ok, reason); if (res.ok) S.commit(sync); return res; };
  /* Đăng nhập: tài khoản khóa không vào được; lần đầu hoặc sau khi đặt lại thì đăng ký xác thực hai lớp; cập nhật phiên */
  var base1 = WF2.loginStep1, base2 = WF2.loginStep2;
  WF2.loginStep1 = function (email, pw) {
    var u = user(S.get(), String(email || '').trim().toLowerCase());
    if (u && u[3] === 'Khóa') return fail('Tài khoản ' + u[2] + ' đang bị khóa. Liên hệ Admin nền tảng.');
    if (u && u[3] === 'Chờ duyệt') return fail('Tài khoản ' + u[2] + ' đang chờ duyệt, chưa đăng nhập được.');
    return base1(email, pw);
  };
  WF2.loginStep2 = function (email, otp) {
    var res = base2(email, otp);
    if (res.ok) S.commit(function (d) {
      var em = String(email).trim().toLowerCase(), I = info(d, em), first = I.mfa !== 'Đã bật';
      I.mfa = 'Đã bật'; I.last = stamp(); I.sessions.unshift({ dev: 'Trình duyệt hiện tại', ip: '113.161.x.x', start: U.hm(), last: 'vừa xong' });
      I.log.unshift({ what: first ? 'Đăng ký xác thực hai lớp và đăng nhập' : 'Đăng nhập thành công', t: stamp(), who: 'Hệ thống' });
    });
    return res;
  };
  function needEnroll(email) { var d = S.get(), I = d.userInfo[String(email || '').trim().toLowerCase()]; return I && I.mfa !== 'Đã bật'; }

  return { canManage: canManage, assignCheck: assignCheck, requestAssign: requestAssign, createUser: createUser, userAct: userAct, info: function (e) { return info(S.get(), e); },
    vatOf: vatOf, invAct: invAct, createInvoices: createInvoices, slug: slug, myMfa: myMfa, logExport: logExport, needEnroll: needEnroll };
})();
