/* UI: SCR-20 Hàng chờ duyệt, SCR-25 Người dùng & phân quyền */
(function () {
  var e = U.esc;

  /* ---------- SCR-20 Hàng chờ duyệt ---------- */
  var TYPES = ['Chi tiền', 'Gán tiền treo', 'Hoàn tiền', 'Điều chỉnh', 'Duyệt kỳ', 'Mở lại kỳ', 'Sửa vai trò'];
  function inTab(a, tab, r) {
    if (tab === 'mine') return a.status === 'PENDING' && WF.nextRole(a) === r;
    if (tab === 'all') return a.status === 'PENDING';
    if (tab === 'ok') return a.status === 'APPROVED';
    if (tab === 'no') return a.status === 'REJECTED' || a.status === 'WITHDRAWN';
    if (tab === 'by') return a.byRole === r;
    return true;
  }
  function age(h) { return h < 1 ? Math.round(h * 60) + ' phút' : String(h).replace('.', ',') + ' giờ'; }
  function renderQueue(ctx) {
    var d = ctx.d, l = ctx.l, r = ctx.role;
    var tabs = [['mine', 'Chờ tôi duyệt'], ['all', 'Tất cả đang chờ'], ['ok', 'Đã duyệt'], ['no', 'Từ chối'], ['by', 'Tôi tạo']];
    var rows = d.approvals.filter(function (a) { return inTab(a, l.tab, r) && (!l.type || a.type === l.type) && (!l.tier || WF.tierLabel(a) === l.tier) && U.includes(a.id + ' ' + a.reason + ' ' + a.by + ' ' + a.ref, l.q); });
    var a = d.approvals.filter(function (x) { return x.id === l.sel; })[0] || rows[0];
    var over = d.approvals.filter(function (x) { return x.status === 'PENDING' && x.ageH > 4; });
    var tabHtml = '<div class="tabs" role="tablist">' + tabs.map(function (t) {
      var n = d.approvals.filter(function (x) { return inTab(x, t[0], r); }).length;
      return '<button type="button" role="tab" aria-selected="' + (l.tab === t[0]) + '" class="' + (l.tab === t[0] ? 'on' : '') + '" data-act="tab" data-arg="' + t[0] + '">' + t[1] + ' · ' + n + '</button>';
    }).join('') + '</div>';
    var filt = '<div class="chead" style="gap:10px">' + C.input('q', l.q, { ph: 'Tìm mã APR, người tạo, nội dung', live: true, label: 'Tìm yêu cầu', style: 'min-width:260px' }) +
      '<div class="chips">' + C.select('type', [['', 'Mọi loại']].concat(TYPES), l.type) + C.select('tier', [['', 'Mọi bậc'], 'Bậc 1', 'Bậc 2', 'Bậc 3', '1 cấp', '2 cấp'], l.tier) + '</div></div>';
    var table = '<section class="card" style="flex:3 1 560px">' + '<div class="chead" style="padding-bottom:0">' + tabHtml + '</div>' + filt + '<div class="scroll"><table class="t"><thead><tr><th scope="col">Mã</th><th scope="col">Loại</th><th class="num" scope="col">Số tiền (₫)</th><th scope="col">Bậc</th><th scope="col">Người tạo</th><th scope="col">Chờ</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) {
        return '<tr class="click' + (a && a.id === x.id ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td>' + e(x.type) + '</td><td class="num">' + (x.amount ? U.nf(x.amount) : '—') + '</td><td><span class="tier">' + e(WF.tierLabel(x)) + '</span></td><td>' + e(x.by) + '</td><td style="' + (x.status === 'PENDING' && x.ageH > 4 ? 'color:var(--bad);font-weight:600' : '') + '">' + (x.status === 'PENDING' ? age(x.ageH) : '—') + '</td><td>' + C.pill(WF.statusLabel(x), x.status === 'PENDING' ? 'info' : null) + '</td></tr>';
      }).join('') : C.emptyRow(7, l.tab === 'mine' ? 'Không có yêu cầu nào đang chờ bạn duyệt.' : null)) + '</tbody></table></div></section>';
    var aside = '';
    if (a) {
      var why = WF.blockReason(a, r);
      aside = '<aside class="card pad" style="flex:1 1 320px;display:flex;flex-direction:column;gap:14px" aria-label="Chi tiết yêu cầu"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><span class="small muted2">' + e(a.type) + '</span><h2 class="mono" style="font-size:15px">' + a.id + '</h2></div>' + C.pill(WF.statusLabel(a), a.status === 'PENDING' ? 'info' : null) + '</div>' +
        '<div class="kvg"><span>Số tiền</span><span>' + (a.amount ? U.vnd(a.amount) : '—') + '</span><span>Bậc</span><span>' + e(WF.tierLabel(a)) + ' · ' + a.levels + ' cấp</span><span>Tham chiếu</span><span class="mono">' + e(a.ref) + '</span><span>Nội dung</span><span>' + e(a.reason) + '</span><span>Người duyệt kế</span><span>' + e(WF.nextLabel(a)) + '</span></div>' +
        '<div><h2 style="font-size:14px;margin-bottom:10px">Lịch sử</h2>' + C.timeline(a.hist.map(function (h) { return { name: h.t, sub: h.w, state: h.k === 'ok' ? 'done' : (h.k === 'bad' ? 'bad' : 'info') }; }).concat(a.status === 'PENDING' ? [{ name: 'Chờ duyệt cấp ' + a.level, sub: WF.nextLabel(a), state: 'stop' }] : [])) + '</div>' +
        (a.status === 'PENDING' ? (why ? '<div class="note warn">' + e(why) + '</div>' :
          '<label class="fld">Ghi chú hoặc lý do từ chối<textarea class="inp" rows="3" id="f-note" data-model="note" data-live="1" placeholder="Bắt buộc khi từ chối, tối thiểu 10 ký tự">' + e(l.note) + '</textarea></label>' +
          '<div class="acts"><button type="button" class="btn" data-act="approve">' + (a.level < a.levels ? 'Duyệt cấp ' + a.level : 'Duyệt') + '</button><button type="button" class="btn2 red" data-act="reject"' + (String(l.note).trim().length < 10 ? ' disabled title="Nhập lý do tối thiểu 10 ký tự"' : '') + '>Từ chối</button></div>') : '') + '</aside>';
    } else aside = '<aside class="card state" style="flex:1 1 320px"><h2>Không có yêu cầu</h2><p>Đổi tab hoặc bộ lọc để xem yêu cầu khác.</p></aside>';
    return '<div class="page">' + C.header('Tổ chức, phí, duyệt', 'Hàng chờ duyệt', 'SCR-20', 'Mọi yêu cầu cần duyệt ở một chỗ. Người tạo không tự duyệt; bậc theo số tiền.') + C.toastHtml(ctx.ui.toast) +
      (over.length ? '<div class="banner bad" role="alert">' + C.icon(C.I.clock, 18) + '<span><b>' + over.length + ' yêu cầu chờ quá 4 giờ:</b> ' + over.map(function (x) { return x.id; }).join(', ') + '. Quá hạn sẽ leo thang lên cấp trên.</span></div>' : '') +
      '<div class="row stretch">' + table + aside + '</div></div>';
  }
  Screens.HangChoDuyet = {
    init: function () { return { tab: 'mine', q: '', type: '', tier: '', sel: '', note: '' }; },
    render: renderQueue,
    act: {
      tab: function (v) { var l = App.local(); l.tab = v; l.sel = ''; App.render(); },
      pick: function (id) { var l = App.local(); l.sel = id; l.note = ''; App.render(); },
      approve: function () { var l = App.local(), a = curSel(); var res = WF.decide(a.id, true, l.note); if (res.ok) l.note = ''; App.result(res); },
      reject: function () { var l = App.local(), a = curSel(); var res = WF.decide(a.id, false, l.note); if (res.ok) l.note = ''; App.result(res); }
    }
  };
  function curSel() {
    var l = App.local(), d = Store.get(), r = Auth.role();
    return d.approvals.filter(function (x) { return x.id === l.sel; })[0] || d.approvals.filter(function (a) { return inTab(a, l.tab, r) && (!l.type || a.type === l.type) && (!l.tier || WF.tierLabel(a) === l.tier) && U.includes(a.id + ' ' + a.reason + ' ' + a.by + ' ' + a.ref, l.q); })[0];
  }

  /* ---------- SCR-25 Người dùng & phân quyền ---------- */
  var PERMS = [['payout:create', 'Lập lệnh chi'], ['payout:approve.l1', 'Duyệt lệnh chi cấp 1'], ['payout:approve.l2', 'Duyệt lệnh chi cấp 2'], ['period:create', 'Lập kỳ'], ['period:approve', 'Duyệt kỳ'],
    ['period:reopen.request', 'Đề nghị mở lại kỳ'], ['period:reopen.approve', 'Duyệt mở lại kỳ'], ['statement:import', 'Nhập sao kê'], ['recon:approve', 'Duyệt đối soát'], ['suspense:resolve', 'Gán tiền treo'],
    ['refund:create', 'Tạo yêu cầu hoàn'], ['approval:view', 'Xem hàng chờ duyệt'], ['approval:decide', 'Duyệt yêu cầu'], ['fee:view', 'Xem doanh thu phí'], ['iam:manage', 'Quản trị người dùng']];
  var USERS = [['Nguyễn Thu Hà', 'ktt', 'ha.nguyen@nvina.vn', 'Hoạt động'], ['Lý Quang Minh', 'cfo', 'minh.ly@nvina.vn', 'Hoạt động'], ['Đỗ Lan', 'ktv', 'lan.do@nvina.vn', 'Hoạt động'], ['Phạm Quốc Bảo', 'tq', 'bao.pham@nvina.vn', 'Hoạt động'],
    ['Trần Minh', 'ds', 'minh.tran@nvina.vn', 'Hoạt động'], ['Lê Hoa', 'ds', 'hoa.le@nvina.vn', 'Hoạt động'], ['Vũ Nam', 'ht1', 'nam.vu@nvina.vn', 'Hoạt động'], ['Mai Anh', 'kt', 'anh.mai@nvina.vn', 'Tạm khóa']];
  function effective(d, role) {
    var base = d.rolePerms[role] || [], ch = d.roleChanges[role] || {};
    return base.filter(function (p) { return ch[p] !== false; }).concat(Object.keys(ch).filter(function (k) { return ch[k] && base.indexOf(k) < 0; }));
  }
  function renderPQ(ctx) {
    var d = ctx.d, l = ctx.l, can = Auth.can('iam:manage');
    var n = Object.keys(d.roleChanges).reduce(function (s, k) { return s + Object.keys(d.roleChanges[k]).length; }, 0);
    var pendingApr = d.approvals.filter(function (a) { return a.type === 'Sửa vai trò' && a.status === 'PENDING'; })[0];
    var tabs = '<div class="tabs" role="tablist">' + [['roles', 'Vai trò và quyền'], ['users', 'Người dùng']].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (l.tab === t[0]) + '" class="' + (l.tab === t[0] ? 'on' : '') + '" data-act="tab" data-arg="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    var rules = '<section class="darkcard"><h2>Quy tắc tách quyền</h2>' + Auth.SOD.map(function (p) { return '<span>' + e(label(p[0])) + ' ≠ ' + e(label(p[1])) + '</span>'; }).join('') + '<span style="color:#7FD8C5">Thay đổi quyền chỉ có hiệu lực sau khi Kế toán trưởng duyệt ở Hàng chờ duyệt.</span></section>';
    var body;
    if (l.tab === 'users') {
      body = '<section class="card"><div class="chead"><h2>Người dùng</h2>' + C.input('q', l.q, { ph: 'Tìm tên hoặc email', live: true, label: 'Tìm người dùng' }) + '</div><div class="scroll"><table class="t"><thead><tr><th scope="col">Họ tên</th><th scope="col">Vai trò</th><th scope="col">Email</th><th scope="col">MFA</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
        USERS.filter(function (u) { return U.includes(u[0] + ' ' + u[2], l.q); }).map(function (u) { return '<tr><td>' + e(u[0]) + '</td><td>' + e(Auth.ROLES[u[1]][0]) + '</td><td>' + e(u[2]) + '</td><td>' + C.pill('Đã bật', 'ok') + '</td><td>' + C.pill(u[3]) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    } else {
      var list = '<section class="card" style="flex:1 1 240px;align-self:flex-start"><div class="chead"><h2>Vai trò</h2></div><div style="display:flex;flex-direction:column;padding:0 8px 8px">' + Object.keys(Auth.ROLES).map(function (k) {
        var c = d.roleChanges[k] ? Object.keys(d.roleChanges[k]).length : 0;
        return '<button type="button" class="chip' + (l.role === k ? ' on' : '') + '" style="border:0;border-radius:8px;justify-content:space-between;height:40px" data-act="role" data-arg="' + k + '"><span>' + e(Auth.ROLES[k][0]) + '</span><span class="small">' + effective(d, k).length + (c ? ' · ' + c + ' đổi' : '') + '</span></button>';
      }).join('') + '</div></section>';
      var eff = effective(d, l.role), ch = d.roleChanges[l.role] || {};
      var table = '<section class="card" style="flex:3 1 480px"><div class="chead"><h2>Quyền của ' + e(Auth.ROLES[l.role][0]) + '</h2>' + (can ? '' : '<span class="small muted2">Chỉ xem. Sửa quyền cần iam:manage.</span>') + '</div><div class="scroll"><table class="t"><thead><tr><th scope="col">Quyền</th><th scope="col">Mã</th><th scope="col">Có quyền</th><th scope="col">Ghi chú</th></tr></thead><tbody>' +
        PERMS.map(function (p) {
          var has = eff.indexOf(p[0]) > -1, conflict = !has && Auth.sodConflict(p[0], eff), changed = ch[p[0]] !== undefined;
          return '<tr' + (changed ? ' class="sel"' : '') + '><td>' + e(p[1]) + '</td><td class="mono">' + p[0] + '</td><td><input type="checkbox" aria-label="' + e(p[1]) + '" data-act="perm" data-arg="' + p[0] + '"' + (has ? ' checked' : '') + (!can || conflict || pendingApr ? ' disabled' : '') + '></td><td>' +
            (conflict ? C.pill('Bị chặn: trùng ' + label(conflict), 'bad') : (changed ? C.pill(ch[p[0]] ? 'Thêm, chờ gửi duyệt' : 'Bỏ, chờ gửi duyệt', 'warn') : '')) + '</td></tr>';
        }).join('') + '</tbody></table></div></section>';
      body = '<div class="row stretch">' + list + table + '</div>';
    }
    var bar = can ? '<div class="card pad acts" style="justify-content:space-between"><span class="s13">' + (pendingApr ? 'Đang có yêu cầu ' + pendingApr.id + ' chờ duyệt. Chưa sửa tiếp được.' : (n ? n + ' thay đổi chưa gửi duyệt.' : 'Chưa có thay đổi.')) + '</span><span class="acts">' +
      (n && !pendingApr ? '<button type="button" class="btn2" data-act="discard">Bỏ thay đổi</button>' : '') + '<button type="button" class="btn" data-act="send"' + (n && !pendingApr ? '' : ' disabled') + '>Gửi duyệt ' + n + ' thay đổi</button></span></div>' : '';
    return '<div class="page">' + C.header('Quản trị hệ thống', 'Người dùng & phân quyền', 'SCR-25', 'Quyền gán theo vai trò. Cặp quyền tách biệt không cùng nằm ở một vai trò.') + C.toastHtml(ctx.ui.toast) + tabs + rules + body + bar + '</div>';
  }
  function label(code) { var p = PERMS.filter(function (x) { return x[0] === code; })[0]; return p ? p[1] : code; }
  Screens.PhanQuyen = {
    init: function () { return { tab: 'roles', role: 'tq', q: '' }; },
    render: renderPQ,
    act: {
      tab: function (v) { App.local().tab = v; App.render(); },
      role: function (v) { App.local().role = v; App.render(); },
      perm: function (code) { var res = WF.toggleRolePerm(App.local().role, code); if (!res.ok) App.toast(res.msg, 'bad'); App.render(); },
      discard: function () { Store.commit(function (d) { d.roleChanges = {}; }); App.result({ ok: true, msg: 'Đã bỏ các thay đổi chưa gửi.' }); },
      send: function () { App.result(WF.submitRoleChanges()); }
    }
  };
})();
