/* Business Logic: mọi thao tác nghiệp vụ. Mỗi hàm kiểm quyền, kiểm điều kiện,
   cập nhật dữ liệu liên quan và ghi nhật ký kiểm toán trong một lần commit.
   Trả về { ok: true, msg } hoặc { ok: false, msg } để giao diện hiện thông báo. */
var WF = (function () {
  var S = Store, A = Auth;

  /* Bậc duyệt theo thiết kế bản sửa (SCR-07, SCR-20): cấu hình tại đây.
     Lưu ý: khác quyết định X1 trước đó, đã ghi trong docs để PO xác nhận. */
  var TIERS = [
    { max: 1000000, label: 'Bậc 1', range: 'dưới 1 triệu', levels: 1 },
    { max: 100000000, label: 'Bậc 2', range: '1–100 triệu', levels: 1 },
    { max: 500000000, label: 'Bậc 3', range: '100–500 triệu', levels: 2 }
  ];
  function tierOf(amount) {
    for (var i = 0; i < TIERS.length; i++) if (amount < TIERS[i].max || (i === TIERS.length - 1 && amount <= TIERS[i].max)) return TIERS[i];
    return null; /* vượt hạn mức mỗi giao dịch */
  }
  function fail(msg) { return { ok: false, msg: msg }; }
  function done(msg) { return { ok: true, msg: msg }; }
  function nextId(d, k, prefix, pad) { d.seq[k] += 1; return prefix + String(d.seq[k]).padStart(pad || 4, '0'); }

  /* ---------- Người duyệt kế tiếp ---------- */
  function nextRole(apr) {
    if (apr.type === 'Sửa vai trò') return 'ktt';
    return apr.level >= 2 ? 'cfo' : 'ktt';
  }
  function nextLabel(apr) {
    if (apr.status !== 'PENDING') return '—';
    var r = nextRole(apr);
    return r === 'cfo' ? 'CFO' : A.who(r);
  }
  function statusLabel(apr) {
    if (apr.status === 'PENDING') return 'Chờ cấp ' + apr.level;
    return { APPROVED: 'Đã duyệt', REJECTED: 'Từ chối', WITHDRAWN: 'Đã rút lại' }[apr.status];
  }
  function tierLabel(apr) {
    if (apr.type === 'Mở lại kỳ' || apr.type === 'Duyệt kỳ' || apr.type === 'Sửa vai trò') return apr.levels + ' cấp';
    var t = tierOf(apr.amount); return t ? t.label : 'Vượt hạn mức';
  }
  /* Trả về lý do không duyệt được, hoặc '' nếu được */
  function blockReason(apr, r) {
    r = r || A.role();
    if (apr.status !== 'PENDING') return 'Yêu cầu đã ' + statusLabel(apr).toLowerCase() + '.';
    if (!A.can('approval:decide', r)) return A.roleName(r) + ' không có quyền duyệt (approval:decide).';
    if (apr.byRole === r) return 'Người tạo không tự duyệt yêu cầu của mình (tách quyền).';
    if (nextRole(apr) !== r) return 'Chưa tới bước của bạn. Đang chờ ' + nextLabel(apr) + '.';
    if (apr.type === 'Chi tiền') {
      var need = apr.level === 2 ? 'payout:approve.l2' : 'payout:approve.l1';
      if (!A.can(need, r)) return 'Thiếu quyền ' + need + '.';
    }
    return '';
  }

  /* ---------- Sổ cái ---------- */
  var ASSETS = ['PROVIDER_CLEARING', 'BANK_TRUST'];
  var OPENING = { PROVIDER_CLEARING: 186660000, USER_AVAILABLE: 18422723000, FEE_REVENUE: 48912000, BANK_TRUST: 4812000000, SUSPENSE: 312750000 };
  function lastBalance(d, acc) {
    for (var i = 0; i < d.ledger.length; i++) if (d.ledger[i].acc === acc) return d.ledger[i].b1;
    return OPENING[acc] || 0;
  }
  /* lines: [[tài khoản, nợ, có], ...] – kiểm cân trước khi ghi */
  function post(d, type, src, lines) {
    var dr = 0, cr = 0;
    lines.forEach(function (l) { dr += l[1]; cr += l[2]; });
    if (dr !== cr) throw new Error('Bút toán không cân');
    d.seq.ldg += 1;
    var base = 'LDG-' + String(d.seq.ldg).padStart(4, '0');
    var time = U.hm() + ':00';
    var g = d.ledger.length ? (d.ledger[0].g ? 0 : 1) : 0;
    lines.slice().reverse().forEach(function (l, i) {
      var b0 = lastBalance(d, l[0]);
      /* tài sản (PROVIDER_CLEARING, BANK_TRUST): Nợ tăng; các tài khoản còn lại: Có tăng – như thiết kế SCR-09 */
      var b1 = ASSETS.indexOf(l[0]) > -1 ? b0 + l[1] - l[2] : b0 + l[2] - l[1];
      if (d.accounts[l[0]]) d.accounts[l[0]][1] += ASSETS.indexOf(l[0]) > -1 ? l[1] - l[2] : l[2] - l[1];
      d.ledger.unshift({ id: base + '-' + (lines.length - i), time: time, type: type, acc: l[0], dr: l[1], cr: l[2], b0: b0, b1: b1, src: src, g: g });
    });
  }

  /* ---------- Duyệt / từ chối (SCR-20) ---------- */
  function decide(id, approve, reason) {
    var r = A.role(), d = S.get();
    var apr = d.approvals.filter(function (a) { return a.id === id; })[0];
    if (!apr) return fail('Không tìm thấy yêu cầu ' + id + '.');
    var why = blockReason(apr, r);
    if (why) return fail(why);
    if (!approve && String(reason || '').trim().length < 10) return fail('Lý do từ chối bắt buộc, tối thiểu 10 ký tự.');
    var msg = '';
    S.commit(function (d) {
      var a = d.approvals.filter(function (x) { return x.id === id; })[0];
      if (!approve) {
        a.status = 'REJECTED';
        a.hist.push({ t: 'Từ chối ở cấp ' + a.level, w: A.who(r) + ' · “' + reason.trim() + '”', k: 'bad' });
        effects(d, a, 'reject', reason.trim());
        S.audit(d, A.whoLong(r), 'Từ chối ' + a.id + ' (' + a.type + ')', 'Lý do: ' + reason.trim(), a.id);
        msg = 'Đã từ chối ' + a.id + '. Không sinh bút toán.';
        return;
      }
      a.hist.push({ t: 'Duyệt cấp ' + a.level, w: A.who(r), k: 'ok' });
      if (a.level < a.levels) {
        a.level += 1;
        effects(d, a, 'step');
        S.audit(d, A.whoLong(r), 'Duyệt cấp ' + (a.level - 1) + ' ' + a.id, 'Chuyển cấp ' + a.level + ' · ' + nextLabel(a), a.id);
        msg = 'Đã duyệt cấp ' + (a.level - 1) + '. Chuyển ' + nextLabel(a) + ' duyệt cấp ' + a.level + '.';
      } else {
        a.status = 'APPROVED';
        effects(d, a, 'final');
        S.audit(d, A.whoLong(r), 'Duyệt ' + a.id + ' (' + a.type + ')', 'Đủ ' + a.levels + ' cấp, Core thực thi', a.id);
        msg = 'Đã duyệt đủ cấp ' + a.id + '. ' + (a.type === 'Chi tiền' || a.type === 'Gán tiền treo' || a.type === 'Hoàn tiền' || a.type === 'Điều chỉnh' ? 'Core đã tạo bút toán ở Sổ cái.' : '');
      }
    });
    return done(msg);
  }

  /* Cập nhật module nguồn khi yêu cầu đổi trạng thái */
  function effects(d, a, kind, reason) {
    var find = function (list, key, val) { return list.filter(function (x) { return x[key] === val; })[0]; };
    if (a.type === 'Chi tiền') {
      var po = find(d.payouts, 'apr', a.id);
      if (!po) return;
      if (kind === 'reject') { po.status = 'Từ chối'; po.ap = 'Từ chối'; }
      else if (kind === 'step') { po.status = 'Chờ cấp ' + a.level; po.ap = (a.level - 1) + '/' + a.levels; }
      else {
        po.status = 'Đã chi'; po.ap = a.levels + '/' + a.levels;
        post(d, 'Chi', po.id, [['USER_AVAILABLE', a.amount, 0], ['BANK_TRUST', 0, a.amount]]);
        d.balances.available -= a.amount;
      }
    } else if (a.type === 'Gán tiền treo') {
      var s = find(d.suspense, 'id', a.ref);
      if (!s) return;
      if (kind === 'reject') { s.status = 'OPEN'; s.log.push({ t: 'Từ chối gán: ' + reason, w: A.who() + ' · ' + U.hm() }); }
      else if (kind === 'final') {
        s.status = 'DONE'; s.log.push({ t: 'Đã duyệt, gán vào ' + s.sug + ' và ghi sổ', w: A.who() + ' · ' + U.hm() });
        post(d, 'Điều chỉnh', s.id + ' → ' + s.sug, [['SUSPENSE', a.amount, 0], ['USER_AVAILABLE', 0, a.amount]]);
      }
    } else if (a.type === 'Hoàn tiền') {
      if (kind === 'final') { d.refunds[a.ref] = 'Đã duyệt'; post(d, 'Hoàn', a.ref, [['USER_AVAILABLE', a.amount, 0], ['BANK_TRUST', 0, a.amount]]); }
      if (kind === 'reject') d.refunds[a.ref] = 'Từ chối';
    } else if (a.type === 'Điều chỉnh') {
      if (kind === 'final') {
        post(d, 'Điều chỉnh', a.ref, [['FEE_REVENUE', a.amount, 0], ['PROVIDER_CLEARING', 0, a.amount]]);
        var it = find(d.reconItems, 'ref', a.ref);
        if (it && !it.done) {
          it.done = true; it.hint = 'Đã điều chỉnh (' + a.id + ')';
          var rc = d.recon.filter(function (x) { return a.ref.indexOf(x.p.split(' ')[0].toUpperCase().slice(0, 4)) === 0; })[0];
          if (rc && rc.diff > 0) { rc.diff -= 1; rc.ok += 1; var left = rc.diff + rc.miss + rc.extra + rc.unk; rc.st = left ? 'Còn ' + left + ' mục mở' : 'Chờ duyệt'; rc.tone = left ? 'warn' : 'info'; }
        }
      }
    } else if (a.type === 'Duyệt kỳ') {
      periodMove(d, kind === 'final' ? 'LOCKED' : 'DRAFT', kind === 'final' ? 'Duyệt và khóa kỳ ' + d.period.name : 'Từ chối duyệt kỳ ' + d.period.name,
        kind === 'final' ? 'Trạng thái: Chờ duyệt → Đã khóa (từ Hàng chờ duyệt)' : 'Trạng thái: Chờ duyệt → Nháp · Lý do: ' + reason);
    } else if (a.type === 'Mở lại kỳ' && a.ref === 'Kỳ ' + d.period.name) {
      if (kind === 'final') periodMove(d, 'DRAFT', 'Duyệt mở lại kỳ ' + d.period.name, 'Trạng thái: Đề nghị mở lại → Nháp');
      if (kind === 'reject') periodMove(d, 'LOCKED', 'Từ chối mở lại kỳ ' + d.period.name, 'Trạng thái: Đề nghị mở lại → Đã khóa · Lý do: ' + reason);
    } else if (a.type === 'Sửa vai trò') {
      var ch = a.changes || {};
      if (kind === 'final') Object.keys(ch).forEach(function (role) {
        Object.keys(ch[role]).forEach(function (code) {
          var list = d.rolePerms[role] || (d.rolePerms[role] = []);
          var i = list.indexOf(code);
          if (ch[role][code] && i < 0) list.push(code);
          if (!ch[role][code] && i > -1) list.splice(i, 1);
        });
      });
      d.roleChanges = {};
    }
  }

  /* ---------- Chi tiền (SCR-07) ---------- */
  function payoutChecks(draft) {
    var d = S.get(), b = d.balances, amt = draft.amount || 0, t = tierOf(amt);
    return [
      { t: 'Đủ số dư khả dụng', ok: amt > 0 && amt <= b.available, v: 'còn ' + U.short(b.available - amt) },
      { t: 'Trong hạn mức mỗi giao dịch', ok: amt > 0 && amt <= b.perTxnLimit, v: '≤ ' + U.short(b.perTxnLimit) },
      { t: 'Trong hạn mức ngày', ok: amt > 0 && amt <= b.dailyLimitLeft, v: 'còn ' + U.short(b.dailyLimitLeft - amt) },
      { t: 'Tên người nhận đã xác minh', ok: !!String(draft.to || '').trim(), v: String(draft.to || '').trim() ? 'khớp 100%' : 'chưa nhập' },
      { t: 'Ngân hàng nhận sẵn sàng', ok: !!String(draft.account || '').trim(), v: String(draft.account || '').split('·')[0].trim() || 'chưa nhập' },
      { t: 'Kỳ kế toán đang mở', ok: d.period.status !== 'LOCKED', v: d.period.name }
    ].map(function (c) { c.tier = t; return c; });
  }
  function savePayoutDraft(draft) {
    if (!A.can('payout:create')) return fail('Chỉ Thủ quỹ được lập lệnh chi (payout:create).');
    S.commit(function (d) { Object.assign(d.payoutDraft, draft, { saved: true }); S.audit(d, A.whoLong(), 'Lưu nháp lệnh chi ' + d.payoutDraft.id, U.vnd(draft.amount || 0)); });
    return done('Đã lưu nháp ' + S.get().payoutDraft.id + '.');
  }
  function submitPayout(draft) {
    if (!A.can('payout:create')) return fail('Chỉ Thủ quỹ được lập lệnh chi (payout:create).');
    var errs = [];
    if (!String(draft.to || '').trim()) errs.push('Chưa nhập người nhận');
    if (!String(draft.account || '').trim()) errs.push('Chưa nhập tài khoản nhận');
    if (!(draft.amount > 0)) errs.push('Số tiền phải lớn hơn 0');
    if (!String(draft.memo || '').trim()) errs.push('Chưa nhập nội dung chi');
    var bad = payoutChecks(draft).filter(function (c) { return !c.ok; });
    if (errs.length) return fail(errs.join('. ') + '.');
    if (bad.length) return fail('Không gửi duyệt được: ' + bad.map(function (c) { return c.t.toLowerCase(); }).join(', ') + '.');
    var t = tierOf(draft.amount);
    var id;
    S.commit(function (d) {
      var po = d.payoutDraft.id;
      var aprId = nextId(d, 'apr', 'APR-');
      d.approvals.unshift({ id: aprId, type: 'Chi tiền', amount: draft.amount, by: A.who(), byRole: A.role(), levels: t.levels, level: 1, ageH: 0, status: 'PENDING', reason: draft.memo + ' · ' + draft.to, ref: po,
        hist: [{ t: 'Tạo yêu cầu', w: A.who(), k: 'new' }] });
      d.payouts.unshift({ id: po, to: draft.to, amount: draft.amount, bank: String(draft.account).split('·')[0].trim(), status: 'Chờ cấp 1', by: A.userName(), ap: '0/' + t.levels, apr: aprId });
      d.balances.dailyLimitLeft -= draft.amount;
      S.audit(d, A.whoLong(), 'Gửi duyệt lệnh chi ' + po, U.vnd(draft.amount) + ' · ' + t.label + ' · tạo ' + aprId, aprId);
      id = aprId;
      d.seq.po += 1;
      d.payoutDraft = { id: 'PO-20261202-' + String(d.seq.po).padStart(3, '0'), to: '', account: '', amount: 0, memo: '', saved: false };
    });
    return done('Đã gửi duyệt lệnh chi. Yêu cầu ' + id + ' nằm trong Hàng chờ duyệt.');
  }

  /* ---------- Tiền treo (SCR-08) ---------- */
  /* Quy tắc SCR-25: "Gán và ghi sổ" hiện trên khoản chưa có người xử lý hoặc do mình phụ trách */
  function canAssign(s, r) {
    r = r || A.role();
    return A.can('suspense:resolve', r) && s.status === 'OPEN' && !!s.sug && (s.owner === 'Chưa gán' || s.owner === A.who(r));
  }
  function assignSuspense(id, reason) {
    if (!A.can('suspense:resolve')) return fail('Vai trò này không có quyền gán tiền treo (suspense:resolve).');
    var d = S.get(), s = d.suspense.filter(function (x) { return x.id === id; })[0];
    if (!s || s.status !== 'OPEN') return fail('Khoản này không còn ở trạng thái chờ gán.');
    if (!s.sug) return fail('Chưa có order gợi ý để gán.');
    if (!canAssign(s)) return fail('Khoản này do ' + s.owner + ' phụ trách. Chỉ gán khoản chưa có người xử lý hoặc do mình phụ trách.');
    if (String(reason || '').trim().length < 10) return fail('Lý do gán bắt buộc, tối thiểu 10 ký tự.');
    var aprId;
    S.commit(function (d) {
      var x = d.suspense.filter(function (y) { return y.id === id; })[0];
      x.status = 'PENDING';
      if (x.owner === 'Chưa gán') x.owner = A.who();
      x.log.push({ t: 'Đề xuất gán vào ' + x.sug + ': ' + reason.trim(), w: A.who() + ' · ' + U.hm() });
      aprId = nextId(d, 'apr', 'APR-');
      d.approvals.unshift({ id: aprId, type: 'Gán tiền treo', amount: x.amount, by: A.who(), byRole: A.role(), levels: 1, level: 1, ageH: 0, status: 'PENDING', reason: x.id + ' → ' + x.sug + ' · ' + reason.trim(), ref: x.id,
        hist: [{ t: 'Tạo yêu cầu', w: A.who(), k: 'new' }] });
      S.audit(d, A.whoLong(), 'Đề xuất gán ' + x.id + ' vào ' + x.sug, 'Lý do: ' + reason.trim() + ' · tạo ' + aprId, aprId);
    });
    return done('Đã gửi duyệt gán ' + id + '. Yêu cầu ' + aprId + ' chờ Kế toán trưởng.');
  }

  /* ---------- Chốt kỳ (SCR-14) ---------- */
  function trustOk() { var a = S.get().accounts; return a.BANK_TRUST[1] >= a.USER_AVAILABLE[1] + a.SUSPENSE[1]; }
  function ledgerBalanced() { var l = S.get().ledger, dr = 0, cr = 0; l.forEach(function (x) { dr += x.dr; cr += x.cr; }); return dr === cr; }
  function blockers() {
    var d = S.get();
    var diffs = d.diffs.filter(function (x) { return x.open; }).length;
    /* Điều kiện 6: yêu cầu chi tiền chờ duyệt (khớp số "2" của thiết kế) – giả định, chờ PO xác nhận */
    var pend = d.approvals.filter(function (a) { return a.status === 'PENDING' && a.type === 'Chi tiền'; }).length;
    var c34 = (ledgerBalanced() ? 0 : 1) + (trustOk() ? 0 : 1);
    return { diffs: diffs, pending: pend, ledger: ledgerBalanced(), trust: trustOk(), count: (diffs ? 1 : 0) + (pend ? 1 : 0) + c34 };
  }
  function periodMove(d, status, what, m) {
    var prev = d.period.status; d.period.status = status;
    d.periodLog.unshift({ t: U.now(), who: A.whoLong(), what: what, m: m || '' });
    S.audit(d, A.whoLong(), what, m);
    return prev;
  }
  function findPeriodApr(d, type) { return d.approvals.filter(function (a) { return a.id === d.period.apr && a.type === type && a.status === 'PENDING'; })[0]; }
  function periodSubmit() {
    var d = S.get(), r = A.role();
    if (!A.can('period:create')) return fail('Chỉ Kế toán viên lập và gửi duyệt kỳ (period:create).');
    if (d.period.status !== 'DRAFT') return fail('Kỳ không ở trạng thái Nháp.');
    var b = blockers(); if (b.count) return fail('Chưa thể gửi duyệt: còn ' + b.count + ' điều kiện chặn.');
    var aprId;
    S.commit(function (d) {
      aprId = nextId(d, 'apr', 'APR-');
      d.approvals.unshift({ id: aprId, type: 'Duyệt kỳ', amount: 0, by: A.who(r), byRole: r, levels: 1, level: 1, ageH: 0, status: 'PENDING', reason: 'Khóa kỳ ' + d.period.name + ', đủ 6/6 điều kiện', ref: 'Kỳ ' + d.period.name, hist: [{ t: 'Tạo yêu cầu', w: A.who(r), k: 'new' }] });
      d.period.apr = aprId; d.period.at = U.now();
      periodMove(d, 'PENDING', 'Gửi duyệt kỳ ' + d.period.name, 'Trạng thái: Nháp → Chờ duyệt · tạo yêu cầu ' + aprId + ' trong Hàng chờ duyệt');
    });
    return done('Đã gửi duyệt kỳ ' + d.period.name + ' cho Kế toán trưởng (' + aprId + ').');
  }
  function periodWithdraw() {
    var d = S.get();
    if (!A.can('period:create')) return fail('Chỉ người lập kỳ được rút lại.');
    if (d.period.status !== 'PENDING') return fail('Kỳ không ở trạng thái Chờ duyệt.');
    S.commit(function (d) {
      var a = findPeriodApr(d, 'Duyệt kỳ'); if (a) { a.status = 'WITHDRAWN'; a.hist.push({ t: 'Rút lại', w: A.who(), k: 'bad' }); }
      periodMove(d, 'DRAFT', 'Rút lại yêu cầu duyệt kỳ ' + d.period.name, 'Trạng thái: Chờ duyệt → Nháp');
    });
    return done('Đã rút lại, kỳ về Nháp.');
  }
  function periodApprove(confirmed) {
    var d = S.get();
    if (!A.can('period:approve')) return fail('Chỉ Kế toán trưởng duyệt kỳ (period:approve).');
    if (d.period.status !== 'PENDING') return fail('Kỳ chưa được gửi duyệt.');
    if (!confirmed) return fail('Cần tích xác nhận đã kiểm tra số dư.');
    var a = findPeriodApr(d, 'Duyệt kỳ');
    if (a) return decide(a.id, true);
    S.commit(function (d) { periodMove(d, 'LOCKED', 'Duyệt và khóa kỳ ' + d.period.name, 'Trạng thái: Chờ duyệt → Đã khóa'); });
    return done('Đã khóa kỳ ' + d.period.name + '.');
  }
  function periodReject(reason) {
    var d = S.get();
    if (!A.can('period:approve')) return fail('Chỉ Kế toán trưởng từ chối duyệt kỳ.');
    if (String(reason || '').trim().length < 10) return fail('Lý do tối thiểu 10 ký tự.');
    var a = findPeriodApr(d, 'Duyệt kỳ');
    if (a) return decide(a.id, false, reason);
    return fail('Không tìm thấy yêu cầu duyệt kỳ.');
  }
  function periodReopenRequest(reason) {
    var d = S.get(), r = A.role();
    if (!A.can('period:reopen.request')) return fail('Chỉ Kế toán trưởng được đề nghị mở lại kỳ.');
    if (d.period.status !== 'LOCKED') return fail('Kỳ chưa khóa.');
    if (String(reason || '').trim().length < 10) return fail('Lý do tối thiểu 10 ký tự.');
    var aprId;
    S.commit(function (d) {
      aprId = nextId(d, 'apr', 'APR-');
      d.approvals.unshift({ id: aprId, type: 'Mở lại kỳ', amount: 0, by: A.who(r), byRole: r, levels: 2, level: 2, ageH: 0, status: 'PENDING', reason: reason.trim(), ref: 'Kỳ ' + d.period.name,
        hist: [{ t: 'Tạo yêu cầu (cấp 1: đề nghị)', w: A.who(r), k: 'new' }] });
      d.period.apr = aprId;
      periodMove(d, 'REOPEN', 'Đề nghị mở lại kỳ ' + d.period.name, 'Trạng thái: Đã khóa → Đề nghị mở lại · Lý do: ' + reason.trim());
    });
    return done('Đã gửi đề nghị cho CFO (' + aprId + ').');
  }
  function periodReopenDecide(approve, reason) {
    var d = S.get();
    if (!A.can('period:reopen.approve')) return fail('Chỉ Giám đốc tài chính duyệt mở lại kỳ.');
    if (d.period.status !== 'REOPEN') return fail('Không có đề nghị mở lại đang chờ.');
    var a = findPeriodApr(d, 'Mở lại kỳ');
    if (!a) return fail('Không tìm thấy đề nghị mở lại.');
    return decide(a.id, approve, reason);
  }

  /* ---------- Nhập sao kê (SCR-11) ---------- */
  var SCEN = [
    { file: 'VCB_8821_20261201.xlsx', hash: '3b8d…04c2', error: '' },
    { file: 'VCB_8821_20261201.xlsx', hash: '3b8d…04c2', error: 'STMT_OPENING_MISMATCH' },
    { file: 'VCB_8821_20261130.xlsx', hash: '9f2c…a71e', error: 'STMT_DUPLICATE_FILE' }
  ];
  var FEE_DIFFS = [['FT26335A12', 45000], ['FT26335A40', 42000], ['FT26335A51', 38000], ['FT26335A58', 40000], ['FT26335A63', 44000], ['FT26335A70', 39000], ['FT26335A77', 41000], ['FT26335A85', 43000], ['FT26335A92', 37000]];
  function importStatement(sc) {
    var d = S.get(), x = SCEN[sc];
    if (!A.can('statement:import')) return fail('Chỉ Đối soát viên nhập sao kê (statement:import).');
    if (x.error) return fail(x.error + ' · Chặn toàn file, không nhập một phần.');
    if (d.importedFiles.indexOf(x.hash) > -1) return fail('STMT_DUPLICATE_FILE · File này đã nhập.');
    S.commit(function (d) {
      d.importedFiles.push(x.hash);
      d.statements.unshift({ at: U.TODAY.slice(0, 5) + ' ' + U.hm(), acc: 'VCB ****8821', range: '01/12/2026', lines: 428, by: A.who(), bal: 'Khớp', st: 'Chờ duyệt', tone: 'info', mine: true });
      /* Ngoại lệ (lệch phí) chuyển sang Chênh lệch sao kê; sao kê không tự sinh bút toán */
      FEE_DIFFS.forEach(function (f, i) {
        d.diffs.push({ id: 'CL-' + (440 + i), src: 'Sao kê VCB 01/12', type: 'Lệch phí', amount: f[1], from: '01/12', age: 0, lvl: 'Đang xử lý', note: f[0] + ' · lệch phí ' + U.nf(f[1]), open: true });
      });
      S.audit(d, A.whoLong(), 'Nhập sao kê ' + x.file, '428 dòng · SHA-256 ' + x.hash + ' · khớp 419, 9 lệch phí chuyển Chênh lệch sao kê');
    });
    return done('Đã nhập ' + x.file + ': khớp 419 dòng, 9 lệch phí chuyển sang Chênh lệch sao kê chờ xử lý.');
  }

  /* ---------- Đối soát nhà cung cấp (SCR-10) ---------- */
  function approveRecon(p) {
    var d = S.get(), r = A.role(), row = d.recon.filter(function (x) { return x.p === p; })[0];
    if (!A.can('recon:approve')) return fail('Chỉ người có quyền recon:approve được duyệt kết quả đối soát.');
    if (!row) return fail('Không tìm thấy dòng.');
    if (row.importedBy === r) return fail('Không duyệt được lô do chính mình nhập (tách quyền).');
    if (row.diff + row.miss + row.extra + row.unk > 0) return fail('Ngày còn mục mở, chưa duyệt được.');
    S.commit(function (d) {
      var x = d.recon.filter(function (y) { return y.p === p; })[0]; x.st = 'Đã duyệt'; x.tone = 'ok';
      S.audit(d, A.whoLong(), 'Duyệt kết quả đối soát ' + p + ' 01/12/2026', x.t + ' dòng khớp');
    });
    return done('Đã duyệt kết quả đối soát ' + p + '.');
  }

  /* ---------- Chênh lệch sao kê (SCR-12) ---------- */
  function closeDiffs(ids, reason) {
    if (!(A.can('suspense:resolve') || A.can('recon:approve'))) return fail('Vai trò này không được đóng mục chênh lệch.');
    if (!ids.length) return fail('Chọn ít nhất một mục để đóng.');
    if (String(reason || '').trim().length < 10) return fail('Lý do đóng tối thiểu 10 ký tự.');
    S.commit(function (d) {
      d.diffs.forEach(function (x) { if (ids.indexOf(x.id) > -1) { x.open = false; x.lvl = 'Đã đóng'; x.note = reason.trim(); } });
      S.audit(d, A.whoLong(), 'Đóng ' + ids.length + ' mục chênh lệch', ids.join(', ') + ' · Lý do: ' + reason.trim());
    });
    return done('Đã đóng ' + ids.length + ' mục. Dashboard và điều kiện Chốt kỳ đã cập nhật.');
  }

  /* ---------- Hoàn tiền (SCR-05) ---------- */
  function requestRefund(orderId, reason) {
    var d = S.get(), o = d.orders.filter(function (x) { return x.id === orderId; })[0];
    if (!A.can('refund:create')) return fail('Chỉ Hỗ trợ cấp 1 tạo yêu cầu hoàn tiền.');
    if (!o || o.st !== 'COMPLETED') return fail('Chỉ hoàn được order đã hoàn tất.');
    if (d.refunds[orderId]) return fail('Order này đã có yêu cầu hoàn.');
    if (String(reason || '').trim().length < 10) return fail('Lý do tối thiểu 10 ký tự.');
    var aprId;
    S.commit(function (d) {
      aprId = nextId(d, 'apr', 'APR-');
      d.approvals.unshift({ id: aprId, type: 'Hoàn tiền', amount: o.amount, by: A.who(), byRole: A.role(), levels: 1, level: 1, ageH: 0, status: 'PENDING', reason: reason.trim() + ' · ' + orderId, ref: orderId, hist: [{ t: 'Tạo yêu cầu', w: A.who(), k: 'new' }] });
      d.refunds[orderId] = 'Chờ duyệt';
      S.audit(d, A.whoLong(), 'Yêu cầu hoàn tiền ' + orderId, U.vnd(o.amount) + ' · tạo ' + aprId, aprId);
    });
    return done('Đã tạo yêu cầu hoàn ' + aprId + ', chờ Kế toán trưởng.');
  }

  /* ---------- Phân quyền (SCR-25) ---------- */
  function toggleRolePerm(role, code) {
    if (!A.can('iam:manage')) return fail('Chỉ Admin nền tảng sửa vai trò (iam:manage).');
    var d = S.get(), base = d.rolePerms[role] || [];
    var ch = Object.assign({}, d.roleChanges[role] || {});
    var cur = ch[code] !== undefined ? ch[code] : base.indexOf(code) > -1;
    var effective = base.filter(function (p) { return ch[p] !== false; }).concat(Object.keys(ch).filter(function (k) { return ch[k]; }));
    if (!cur && A.sodConflict(code, effective)) return fail('Bị chặn tách quyền.');
    var nv = !cur;
    if (nv === (base.indexOf(code) > -1)) delete ch[code]; else ch[code] = nv;
    S.commit(function (d) { d.roleChanges[role] = ch; if (!Object.keys(ch).length) delete d.roleChanges[role]; });
    return done('');
  }
  function submitRoleChanges() {
    if (!A.can('iam:manage')) return fail('Chỉ Admin nền tảng sửa vai trò (iam:manage).');
    var d = S.get(), n = Object.keys(d.roleChanges).reduce(function (s, k) { return s + Object.keys(d.roleChanges[k]).length; }, 0);
    if (!n) return fail('Chưa có thay đổi.');
    var aprId;
    S.commit(function (d) {
      aprId = nextId(d, 'apr', 'APR-');
      d.approvals.unshift({ id: aprId, type: 'Sửa vai trò', amount: 0, by: A.who(), byRole: A.role(), levels: 1, level: 1, ageH: 0, status: 'PENDING', reason: n + ' thay đổi quyền', ref: 'SCR-25', changes: JSON.parse(JSON.stringify(d.roleChanges)), hist: [{ t: 'Tạo yêu cầu', w: A.who(), k: 'new' }] });
      S.audit(d, A.whoLong(), 'Gửi duyệt ' + n + ' thay đổi phân quyền', 'Tạo ' + aprId, aprId);
    });
    return done('Đã gửi duyệt ' + n + ' thay đổi (' + aprId + '). Quyền chỉ đổi sau khi được duyệt.');
  }

  /* ---------- Đăng ký đối tác mới ---------- */
  function validatePartner(f) {
    var e = {};
    if (String(f.name || '').trim().length < 3) e.name = 'Nhập tên đối tác (tối thiểu 3 ký tự).';
    if (!/^(\d{10}|\d{13})$/.test(String(f.tax || '').replace(/-/g, ''))) e.tax = 'Mã số thuế gồm 10 hoặc 13 chữ số.';
    else if (S.get().partnerTax.indexOf(String(f.tax).replace(/-/g, '')) > -1) e.tax = 'Mã số thuế đã được đăng ký.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(f.email || '').trim())) e.email = 'Email không đúng định dạng.';
    if (['Cơ bản', 'Chuẩn', 'Nâng cao'].indexOf(f.plan) < 0) e.plan = 'Chọn gói.';
    return e;
  }
  function registerPartner(f) {
    var e = validatePartner(f);
    if (Object.keys(e).length) return { ok: false, msg: 'Kiểm tra lại các ô báo lỗi.', errors: e };
    var code;
    S.commit(function (d) {
      code = 'P-' + String(16 + d.partners.length - 4).padStart(3, '0');
      d.partners.push([f.name.trim(), code, f.plan, U.TODAY, 'Chưa cấu hình', 'Đang kết nối thử']);
      d.partnerTax.push(String(f.tax).replace(/-/g, ''));
      S.audit(d, A.whoLong(), 'Đăng ký đối tác mới ' + f.name.trim(), code + ' · gói ' + f.plan + ' · chờ duyệt kết nối');
    });
    return done('Đã gửi đăng ký ' + f.name.trim() + ' (' + code + '). Xem ở Quản lý đối tác.');
  }

  /* ---------- Thao tác chung ở màn danh sách ---------- */
  function listAction(screen, label, reason) {
    if (String(reason || '').trim().length < 10) return fail('Lý do tối thiểu 10 ký tự.');
    S.commit(function (d) { S.audit(d, A.whoLong(), label + ' (' + screen + ')', 'Lý do: ' + reason.trim()); });
    return done('Đã ghi nhận "' + label + '" và lưu nhật ký kiểm toán.');
  }
  function revokeTemp(id, reason) {
    if (!A.can('iam:manage')) return fail('Chỉ Admin nền tảng thu hồi quyền tạm thời.');
    if (String(reason || '').trim().length < 10) return fail('Lý do tối thiểu 10 ký tự.');
    S.commit(function (d) {
      d.tempGrants = d.tempGrants.filter(function (g) { return g.id !== id; });
      S.audit(d, A.whoLong(), 'Thu hồi quyền tạm thời ' + id, 'Lý do: ' + reason.trim());
    });
    return done('Đã thu hồi ' + id + '.');
  }
  function resendWebhooks() {
    S.commit(function (d) {
      var ls = d.listState.whk || (d.listState.whk = {});
      ls['Đối tác mẫu 07|payment.completed'] = 'Chờ thử lại';
      S.audit(d, A.whoLong(), 'Gửi lại webhook lỗi', 'Đối tác mẫu 07 · payment.completed');
    });
    return done('Đã đưa webhook lỗi vào hàng thử lại.');
  }

  /* ---------- Demo: xử lý hết mục chặn / khôi phục ---------- */
  function demoResolve() {
    S.commit(function (d) {
      var bk = d.demo.backup;
      if (bk) {
        /* chỉ hoàn lại đúng những mục mà giả lập đã đổi, giữ nguyên thay đổi thật xảy ra sau đó */
        d.diffs.forEach(function (x) { if (bk.diffs[x.id]) { x.open = true; x.lvl = bk.diffs[x.id]; } });
        d.approvals.forEach(function (a) { if (bk.apr[a.id] && a.status === 'APPROVED') { a.status = 'PENDING'; a.hist.pop(); } });
        d.payouts.forEach(function (p) { if (bk.po[p.id]) p.status = bk.po[p.id]; });
        d.demo.backup = null;
        S.audit(d, 'Hệ thống', 'Demo: khôi phục mục đang chặn', '');
      } else {
        bk = { diffs: {}, apr: {}, po: {} };
        d.diffs.forEach(function (x) { if (x.open) { bk.diffs[x.id] = x.lvl; x.open = false; x.lvl = 'Đã đóng'; } });
        d.approvals.forEach(function (a) { if (a.status === 'PENDING' && a.type === 'Chi tiền') { bk.apr[a.id] = 1; a.status = 'APPROVED'; a.hist.push({ t: 'Duyệt (giả lập demo)', w: 'Hệ thống', k: 'ok' }); } });
        d.payouts.forEach(function (p) { if (/^Chờ/.test(p.status)) { bk.po[p.id] = p.status; p.status = 'Đã chi'; } });
        d.demo.backup = bk;
        S.audit(d, 'Hệ thống', 'Kiểm tra điều kiện chốt kỳ ' + d.period.name + ': 6/6 đạt', 'Demo: giả lập xử lý hết mục đang chặn');
      }
    });
  }

  return { TIERS: TIERS, tierOf: tierOf, nextRole: nextRole, nextLabel: nextLabel, statusLabel: statusLabel, tierLabel: tierLabel, blockReason: blockReason, decide: decide,
    payoutChecks: payoutChecks, savePayoutDraft: savePayoutDraft, submitPayout: submitPayout, assignSuspense: assignSuspense,
    blockers: blockers, canAssign: canAssign, trustOk: trustOk, ledgerBalanced: ledgerBalanced, periodSubmit: periodSubmit, periodWithdraw: periodWithdraw, periodApprove: periodApprove, periodReject: periodReject, periodReopenRequest: periodReopenRequest, periodReopenDecide: periodReopenDecide,
    SCEN: SCEN, importStatement: importStatement, approveRecon: approveRecon, closeDiffs: closeDiffs, requestRefund: requestRefund,
    toggleRolePerm: toggleRolePerm, submitRoleChanges: submitRoleChanges, validatePartner: validatePartner, registerPartner: registerPartner,
    listAction: listAction, revokeTemp: revokeTemp, resendWebhooks: resendWebhooks, demoResolve: demoResolve };
})();
