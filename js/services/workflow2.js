/* Business logic bổ sung (thiết kế bản mới). Không sửa workflow.js: chỉ bọc thêm các hàm cũ
   để đồng bộ module mới sau khi yêu cầu được duyệt hoặc từ chối. */
var WF2 = (function () {
  var S = Store, A = Auth;
  function fail(msg) { return { ok: false, msg: msg }; }
  function done(msg) { return { ok: true, msg: msg }; }
  function nextId(d, k, prefix, pad) { d.seq[k] = (d.seq[k] || 0) + 1; return prefix + String(d.seq[k]).padStart(pad || 4, '0'); }
  function newApr(d, type, amount, reason, ref, extra) {
    var id = nextId(d, 'apr', 'APR-');
    d.approvals.unshift(Object.assign({ id: id, type: type, amount: amount, by: A.who(), byRole: A.role(), levels: 1, level: 1, ageH: 0, status: 'PENDING', reason: reason, ref: ref,
      hist: [{ t: 'Tạo yêu cầu', w: A.who(), k: 'new' }] }, extra || {}));
    return id;
  }
  function find(list, id) { return (list || []).filter(function (x) { return x.id === id; })[0]; }

  /* ---------- Đồng bộ sau khi duyệt/từ chối ở Hàng chờ duyệt ---------- */
  function sync(d) {
    (d.refundList || []).forEach(function (rf) {
      var a = find(d.approvals, rf.apr); if (!a) return;
      if (a.status === 'APPROVED' && rf.status === 'Chờ duyệt') {
        rf.status = 'Đã hoàn';
        /* Duyệt xong: Core đã ghi bút toán Hoàn (workflow.js) và tạo lệnh chi ở Tiền chi */
        d.seq.po += 1;
        var po = 'PO-20261202-' + String(d.seq.po).padStart(3, '0');
        d.payouts.unshift({ id: po, to: 'Hoàn ' + rf.partner + ' · ' + rf.id, amount: rf.amount, bank: rf.to, status: 'Đã chi', by: rf.by.split(' (')[0], ap: '1/1' });
        rf.po = po;
        if (rf.ord) d.refunds[rf.ord] = 'Đã hoàn';
        closeComplaintsFor(d, rf.txn, 'Đã hoàn tiền ' + rf.id);
      }
      if (a.status === 'REJECTED' && rf.status === 'Chờ duyệt') { rf.status = 'Từ chối'; if (rf.ord) d.refunds[rf.ord] = 'Từ chối'; }
    });
    d.approvals.forEach(function (a) {
      if (a.type === 'Cấp quyền tạm thời' && a.grant && !a.synced && a.status !== 'PENDING') {
        a.synced = true;
        if (a.status === 'APPROVED') d.tempGrants.unshift(Object.assign({}, a.grant, { status: 'Có hiệu lực', approver: a.hist[a.hist.length - 1].w.split(' · ')[0] }));
      }
      if (a.type === 'Đổi tham số' && a.param && !a.synced && a.status !== 'PENDING') {
        a.synced = true;
        var p = find(d.params, a.param.id);
        if (p) { p.pending = ''; if (a.status === 'APPROVED') { p.value = a.param.value; p.status = 'Đã chốt'; } }
      }
    });
  }
  function closeComplaintsFor(d, txn, why) {
    (d.complaints || []).forEach(function (k) { if (k.txn === txn && k.status !== 'Đã đóng' && k.kind === 'refund') { k.status = 'Đã đóng'; k.log.push({ t: why, w: 'Hệ thống · ' + U.hm() }); } });
  }
  var baseDecide = WF.decide;
  WF.decide = function (id, ok, reason) {
    var res = baseDecide(id, ok, reason);
    if (res.ok) S.commit(sync);
    return res;
  };
  var baseTier = WF.tierLabel;
  WF.tierLabel = function (a) { return !a.amount ? a.levels + ' cấp' : baseTier(a); };
  /* Hoàn tiền tạo từ màn Thu tiền cũng sinh bản ghi RF để hiện ở màn Hoàn tiền */
  var baseRefund = WF.requestRefund;
  WF.requestRefund = function (orderId, reason) {
    var res = baseRefund(orderId, reason);
    if (res.ok) S.commit(function (d) {
      var a = d.approvals[0], o = d.orders.filter(function (x) { return x.id === orderId; })[0], t = d.txns.filter(function (x) { return x.ord === orderId; })[0];
      var id = nextId(d, 'rf', 'RF-');
      d.refundList.unshift({ id: id, txn: t ? t.id : '—', ord: orderId, partner: o.org, amount: o.amount, collected: o.amount, by: A.whoLong(), byRole: A.role(), reason: reason.trim(), to: 'Ví đối tác', status: 'Chờ duyệt', apr: a.id });
    });
    return res;
  };

  /* ---------- SCR-06 Hoàn tiền ---------- */
  function refundCandidates() {
    var d = S.get();
    return d.txns.filter(function (t) { return t.st === 'COMPLETED'; }).map(function (t) {
      var o = d.orders.filter(function (x) { return x.id === t.ord; })[0];
      var already = d.refundList.filter(function (r) { return r.txn === t.id && !/^Từ chối/.test(r.status); }).reduce(function (s, r) { return s + r.amount; }, 0);
      return { id: t.id, ord: t.ord, partner: o ? o.org : 'Đối tác', collected: t.amount, left: t.amount - already };
    });
  }
  function validateRefund(f) {
    var e = {}, c = refundCandidates().filter(function (x) { return x.id === f.txn; })[0];
    if (!c) e.txn = 'Chọn giao dịch gốc đã hoàn tất (COMPLETED).';
    var amt = U.parseMoney(f.amount);
    if (!(amt > 0)) e.amount = 'Nhập số tiền hoàn lớn hơn 0.';
    else if (c && amt > c.left) e.amount = 'Vượt số còn được hoàn: tối đa ' + U.vnd(c.left) + '.';
    if (String(f.reason || '').trim().length < 10) e.reason = 'Lý do tối thiểu 10 ký tự.';
    if (!f.to) e.to = 'Chọn nơi nhận tiền hoàn.';
    return e;
  }
  function createRefund(f) {
    if (!A.can('refund:create')) return fail('Vai trò này không được lập yêu cầu hoàn (refund:create).');
    var e = validateRefund(f);
    if (Object.keys(e).length) return { ok: false, msg: 'Kiểm tra lại các ô báo lỗi.', errors: e };
    var c = refundCandidates().filter(function (x) { return x.id === f.txn; })[0], amt = U.parseMoney(f.amount), id, apr;
    S.commit(function (d) {
      id = nextId(d, 'rf', 'RF-');
      apr = newApr(d, 'Hoàn tiền', amt, id + ' · ' + f.reason.trim(), id);
      d.refundList.unshift({ id: id, txn: c.id, ord: c.ord, partner: c.partner, amount: amt, collected: c.collected, by: A.whoLong(), byRole: A.role(), reason: f.reason.trim(), to: f.to, status: 'Chờ duyệt', apr: apr, from: f.from || '' });
      if (f.from) { var k = find(d.complaints, f.from); if (k) { k.status = 'Đang xử lý'; k.log.push({ t: 'Chuyển sang Hoàn tiền: ' + id, w: A.who() + ' · ' + U.hm() }); } }
      S.audit(d, A.whoLong(), 'Lập yêu cầu hoàn ' + id, U.vnd(amt) + ' · ' + c.id + ' · tạo ' + apr, apr);
    });
    return done('Đã gửi duyệt hoàn tiền ' + id + ' (' + apr + '). Người duyệt phải khác người lập.');
  }

  /* ---------- Khiếu nại ---------- */
  function canHandle() { return A.can('complaint:handle'); }
  function complaintAct(id, action, note) {
    if (!canHandle()) return fail('Vai trò này không xử lý khiếu nại (complaint:handle).');
    var d = S.get(), k = find(d.complaints, id);
    if (!k) return fail('Không tìm thấy ' + id + '.');
    if (k.status === 'Đã đóng') return fail('Khiếu nại đã đóng.');
    if (action === 'close' && String(note || '').trim().length < 10) return fail('Kết quả xử lý tối thiểu 10 ký tự.');
    var msg = '';
    S.commit(function (d) {
      var x = find(d.complaints, id), me = A.userName();
      if (action === 'take') { x.owner = me; if (x.status === 'Mới') x.status = 'Đang xử lý'; msg = 'Bạn đã nhận xử lý ' + id + '.'; }
      if (action === 'wait') { x.status = 'Chờ đối tác'; msg = 'Đã chuyển ' + id + ' sang Chờ đối tác.'; }
      if (action === 'resume') { x.status = 'Đang xử lý'; msg = 'Đã mở lại xử lý ' + id + '.'; }
      if (action === 'close') { x.status = 'Đã đóng'; msg = 'Đã đóng ' + id + '.'; }
      x.log.push({ t: { take: 'Nhận xử lý', wait: 'Chờ đối tác phản hồi', resume: 'Tiếp tục xử lý', close: 'Đóng: ' + String(note || '').trim() }[action], w: A.who() + ' · ' + U.hm() });
      S.audit(d, A.whoLong(), msg.replace(/^Bạn đã /, '').replace(/\.$/, ''), note ? 'Ghi chú: ' + note.trim() : '', id);
    });
    return done(msg);
  }
  function createComplaint(f) {
    if (!canHandle()) return fail('Vai trò này không tạo khiếu nại (complaint:handle).');
    var e = {};
    if (!S.get().txns.some(function (t) { return t.id === f.txn; })) e.txn = 'Chọn giao dịch.';
    if (String(f.content || '').trim().length < 10) e.content = 'Nội dung tối thiểu 10 ký tự.';
    if (Object.keys(e).length) return { ok: false, msg: 'Kiểm tra lại các ô báo lỗi.', errors: e };
    var id;
    S.commit(function (d) {
      var t = d.txns.filter(function (x) { return x.id === f.txn; })[0], o = d.orders.filter(function (x) { return x.id === t.ord; })[0];
      id = nextId(d, 'kn', 'KN-');
      d.complaints.unshift({ id: id, txn: f.txn, partner: o ? o.org : 'Đối tác', content: f.content.trim(), due: '03/12 17:00', owner: A.userName(), status: 'Đang xử lý', kind: f.kind || 'info', log: [{ t: 'Tạo khiếu nại', w: A.who() + ' · ' + U.hm() }] });
      S.audit(d, A.whoLong(), 'Tạo khiếu nại ' + id, f.txn + ' · ' + f.content.trim(), id);
    });
    return done('Đã tạo ' + id + ', hạn xử lý 03/12 17:00.');
  }

  /* ---------- Tách quyền & quyền tạm thời ---------- */
  function userRole(who) { var u = S.get().users.filter(function (x) { return x[0] + ' (' + A.SHORT[x[1]] + ')' === who; })[0]; return u ? u[1] : null; }
  function requestTemp(f) {
    if (!A.can('temp:grant')) return fail('Chỉ Admin nền tảng đề xuất cấp quyền tạm thời (temp:grant).');
    var e = {}, r = userRole(f.who);
    if (!r) e.who = 'Chọn người được cấp.';
    if (!f.perm) e.perm = 'Chọn quyền.';
    if (String(f.reason || '').trim().length < 10) e.reason = 'Lý do tối thiểu 10 ký tự.';
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(f.until || '')) e.until = 'Ngày hết hạn dạng dd/mm/yyyy.';
    if (r && f.perm) {
      var have = (S.get().rolePerms[r] || []).concat(A.tempPerms(r));
      if (have.indexOf(f.perm) > -1) e.perm = 'Người này đã có quyền ' + f.perm + '.';
      var cf = A.sodConflict(f.perm, have);
      if (cf) e.perm = 'Bị chặn tách quyền: người này đang có ' + cf + '.';
    }
    if (Object.keys(e).length) return { ok: false, msg: 'Kiểm tra lại các ô báo lỗi.', errors: e };
    var apr;
    S.commit(function (d) {
      var id = nextId(d, 'tg', 'TG-', 3);
      apr = newApr(d, 'Cấp quyền tạm thời', 0, f.who + ' · ' + f.perm + ' đến ' + f.until + ' · ' + f.reason.trim(), id,
        { grant: { id: id, who: f.who, perm: f.perm, until: f.until, by: A.userName(), reason: f.reason.trim() } });
      S.audit(d, A.whoLong(), 'Đề xuất cấp quyền tạm thời ' + id, f.who + ' · ' + f.perm + ' · tạo ' + apr, apr);
    });
    return done('Đã gửi duyệt cấp quyền tạm thời (' + apr + '). Quyền có hiệu lực sau khi Kế toán trưởng duyệt.');
  }

  /* ---------- Tham số & ngưỡng ---------- */
  function proposeParam(id, value, reason) {
    if (!A.can('param:propose')) return fail('Chỉ Admin nền tảng đề xuất đổi tham số (param:propose).');
    var p = find(S.get().params, id);
    if (!p) return fail('Chọn tham số.');
    if (p.pending) return fail('Tham số này đang có đề xuất chờ duyệt (' + p.pending + ').');
    if (!String(value || '').trim()) return fail('Nhập giá trị mới.');
    if (String(reason || '').trim().length < 10) return fail('Lý do tối thiểu 10 ký tự.');
    var apr;
    S.commit(function (d) {
      apr = newApr(d, 'Đổi tham số', 0, p.name + ': ' + p.value + ' → ' + value.trim() + ' · ' + reason.trim(), p.id, { param: { id: p.id, value: value.trim() } });
      find(d.params, id).pending = apr;
      S.audit(d, A.whoLong(), 'Đề xuất đổi tham số ' + p.id, p.name + ': ' + p.value + ' → ' + value.trim(), apr);
    });
    return done('Đã gửi duyệt đổi tham số (' + apr + ').');
  }

  /* ---------- Chi tiết giao dịch: khóa sửa hồ sơ xử lý ---------- */
  function lockOf(txn) { return S.get().locks[txn] || { state: 'free' }; }
  function lockState(txn) {
    var L = lockOf(txn);
    if (L.state === 'lost' && L.holder === A.who()) return 'lost';
    if (L.state !== 'held') return 'free';
    return L.holder === A.who() ? 'mine' : 'other';
  }
  function metaLog(d, txn, what) {
    var m = d.txnMeta[txn] || (d.txnMeta[txn] = { ch: '', owner: '', label: '', note: '', v: 1, log: [] });
    m.log.unshift({ who: A.whoLong(), what: what, t: U.now() });
    return m;
  }
  function takeLock(txn) {
    if (!A.can('txn:edit')) return fail('Vai trò này không sửa hồ sơ xử lý (txn:edit).');
    var st = lockState(txn);
    if (st === 'other') return fail(lockOf(txn).holderName + ' đang giữ khóa sửa.');
    if (st === 'mine') return done('');
    var id;
    S.commit(function (d) {
      d.seq.lk += 1; id = 'LK-' + d.seq.lk;
      d.locks[txn] = { holder: A.who(), holderName: A.whoLong(), since: U.hm(), id: id, state: 'held' };
      metaLog(d, txn, st === 'lost' ? 'Xin khóa lại ' + id + ' và khôi phục nháp' : 'Xin khóa sửa ' + id);
      S.audit(d, A.whoLong(), 'Xin khóa sửa ' + txn, id);
    });
    return done('Bạn đang giữ khóa sửa ' + id + '.');
  }
  function releaseLock(txn) {
    if (lockState(txn) !== 'mine') return fail('Bạn không giữ khóa.');
    S.commit(function (d) { d.locks[txn] = { state: 'free' }; metaLog(d, txn, 'Nhả khóa, không lưu thay đổi'); });
    return done('Đã nhả khóa.');
  }
  function saveMeta(txn, f) {
    if (lockState(txn) !== 'mine') return fail('Cần giữ khóa sửa trước khi lưu.');
    var m;
    S.commit(function (d) {
      var cur = d.txnMeta[txn] || { v: 1, log: [] }, changes = [];
      ['ch', 'owner', 'label', 'note'].forEach(function (k) { if ((cur[k] || '') !== (f[k] || '')) changes.push({ ch: 'Kênh hiệu lực', owner: 'Người phụ trách', label: 'Nhãn', note: 'Ghi chú' }[k] + ': ' + (cur[k] || '—') + ' → ' + (f[k] || '—')); });
      m = metaLog(d, txn, 'Lưu hồ sơ xử lý (v' + cur.v + ' → v' + (cur.v + 1) + ')' + (changes.length ? ' · ' + changes.join('; ') : ''));
      Object.assign(m, { ch: f.ch, owner: f.owner, label: f.label, note: f.note, v: (cur.v || 1) + 1 });
      d.locks[txn] = { state: 'free' };
      S.audit(d, A.whoLong(), 'Lưu hồ sơ xử lý ' + txn, changes.join('; ') || 'Không đổi', txn);
    });
    return done('Đã lưu hồ sơ xử lý (v' + m.v + ') và nhả khóa. Sổ cái không đổi.');
  }
  function overrideLock(txn, reason) {
    if (!A.can('lock:override')) return fail('Cần quyền lock:override.');
    if (lockState(txn) !== 'other') return fail('Không có ai đang giữ khóa.');
    if (String(reason || '').trim().length < 10) return fail('Lý do tối thiểu 10 ký tự.');
    S.commit(function (d) {
      var old = d.locks[txn];
      d.seq.lk += 1;
      d.locks[txn] = { holder: A.who(), holderName: A.whoLong(), since: U.hm(), id: 'LK-' + d.seq.lk, state: 'held' };
      metaLog(d, txn, 'Mở khóa chỉnh sửa (lock:override) của ' + old.holderName + ' · Lý do: ' + reason.trim());
      S.audit(d, A.whoLong(), 'Mở khóa chỉnh sửa ' + txn, 'Lấy khóa của ' + old.holderName + ' · Lý do: ' + reason.trim(), txn);
    });
    return done('Đã mở khóa và nhận quyền sửa. Người giữ khóa trước nhận thông báo, nháp của họ được giữ 7 ngày.');
  }
  function simulateLost(txn) {
    if (lockState(txn) !== 'mine') return fail('Bạn không giữ khóa.');
    S.commit(function (d) { d.locks[txn].state = 'lost'; metaLog(d, txn, 'Mất khóa (LOCK_LOST): không hoạt động quá 90 giây'); });
    return done('');
  }
  function requestAdjust(txn, amountText, reason) {
    if (!A.can('txn:edit')) return fail('Vai trò này không lập yêu cầu điều chỉnh.');
    var amt = U.parseMoney(amountText);
    if (!(amt > 0)) return fail('Nhập số tiền điều chỉnh.');
    if (String(reason || '').trim().length < 10) return fail('Lý do tối thiểu 10 ký tự.');
    var apr;
    S.commit(function (d) {
      apr = newApr(d, 'Điều chỉnh', amt, txn + ' · ' + reason.trim(), txn);
      metaLog(d, txn, 'Lập yêu cầu điều chỉnh ' + apr + ' · ' + U.vnd(amt));
      S.audit(d, A.whoLong(), 'Lập yêu cầu điều chỉnh ' + txn, U.vnd(amt) + ' · tạo ' + apr, apr);
    });
    return done('Đã tạo yêu cầu điều chỉnh ' + apr + ' trong Hàng chờ duyệt. Sổ cái chỉ đổi khi được duyệt.');
  }

  /* ---------- Đăng nhập + xác thực hai lớp ---------- */
  function userByEmail(email) { return S.get().users.filter(function (u) { return u[2] === String(email || '').trim().toLowerCase(); })[0]; }
  function loginStep1(email, pw) {
    var d = S.get(), a = d.session.auth || {};
    if ((a.fails || 0) >= 5) return fail('Tài khoản tạm khóa do nhập sai nhiều lần. Liên hệ Admin nền tảng.');
    var u = userByEmail(email);
    if (!u || !pw) {
      S.commit(function (d) { d.session.auth = Object.assign({}, d.session.auth, { fails: (a.fails || 0) + 1 }); S.audit(d, 'Hệ thống', 'Đăng nhập thất bại', String(email || '')); });
      return fail('Email hoặc mật khẩu chưa đúng. Nhập sai nhiều lần, tài khoản sẽ bị tạm khóa.');
    }
    if (u[3] !== 'Hoạt động') return fail('Tài khoản ' + u[2] + ' đang ' + u[3].toLowerCase() + '. Liên hệ Admin nền tảng.');
    return done('');
  }
  function loginStep2(email, otp) {
    if (!/^\d{6}$/.test(otp || '')) return fail('Nhập đủ 6 số.');
    var u = userByEmail(email);
    if (!u) return fail('Phiên đăng nhập không hợp lệ.');
    S.commit(function (d) {
      d.session.role = u[1]; d.session.auth = { loggedIn: true, email: u[2], fails: 0 };
      S.audit(d, u[0] + ' (' + A.ROLES[u[1]][0] + ')', 'Đăng nhập CMS', 'Xác thực hai lớp thành công');
    });
    return done('Xin chào ' + u[0] + '. Bạn đang dùng CMS với vai trò ' + A.ROLES[u[1]][0] + '.');
  }
  function logout() {
    S.commit(function (d) { S.audit(d, A.whoLong(), 'Đăng xuất', ''); d.session.auth = Object.assign({}, d.session.auth, { loggedIn: false }); });
  }

  return { refundCandidates: refundCandidates, validateRefund: validateRefund, createRefund: createRefund, canHandle: canHandle, complaintAct: complaintAct, createComplaint: createComplaint,
    userRole: userRole, requestTemp: requestTemp, proposeParam: proposeParam, lockState: lockState, lockOf: lockOf, takeLock: takeLock, releaseLock: releaseLock, saveMeta: saveMeta,
    overrideLock: overrideLock, simulateLost: simulateLost, requestAdjust: requestAdjust, loginStep1: loginStep1, loginStep2: loginStep2, logout: logout, sync: sync };
})();
