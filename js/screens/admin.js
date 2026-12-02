/* UI: SCR-20 Hàng chờ duyệt, SCR-25 Người dùng & phân quyền */
(function () {
  var e = U.esc;

  /* ---------- SCR-20 Hàng chờ duyệt ---------- */
  var TYPES = ['Chi tiền', 'Hoàn tiền', 'Điều chỉnh', 'Gán tiền treo', 'Mở lại kỳ', 'Duyệt kỳ', 'Sửa vai trò'];
  function inTab(a, tab, r) {
    if (tab === 'mine') return a.status === 'PENDING' && WF.nextRole(a) === r && a.byRole !== r;
    if (tab === 'ok') return a.status === 'APPROVED';
    if (tab === 'no') return a.status === 'REJECTED' || a.status === 'WITHDRAWN';
    if (tab === 'by') return a.byRole === r;
    return true;
  }
  function age(h) { return h >= 1 ? h.toFixed(1).replace('.', ',') + ' giờ' : Math.round(h * 60) + ' phút'; }
  function filtered(d, l, r) {
    return d.approvals.filter(function (a) { return inTab(a, l.tab, r) && (!l.type || a.type === l.type) && (!l.tier || WF.tierLabel(a) === l.tier) && U.includes(a.id + ' ' + a.reason + ' ' + a.by + ' ' + a.ref, l.q); });
  }
  function short(a) { return a.type === 'Chi tiền' ? 'chi ' + U.short(a.amount).replace(' tr', ' triệu') : a.type.toLowerCase() + (a.ref.indexOf('Kỳ') === 0 ? ' ' + a.ref.slice(3) : ''); }
  function renderQueue(ctx) {
    var d = ctx.d, l = ctx.l, r = ctx.role;
    var rows = filtered(d, l, r);
    var a = d.approvals.filter(function (x) { return x.id === l.sel; })[0] || rows[0];
    var over = d.approvals.filter(function (x) { return x.status === 'PENDING' && x.ageH > 4; });
    var tabs = '<div class="tabs" role="tablist" aria-label="Trạng thái">' + [['mine', 'Chờ tôi duyệt'], ['ok', 'Đã duyệt'], ['no', 'Từ chối'], ['by', 'Tôi tạo']].map(function (t) {
      var n = d.approvals.filter(function (x) { return inTab(x, t[0], r); }).length;
      return '<button type="button" role="tab" aria-selected="' + (l.tab === t[0]) + '" class="' + (l.tab === t[0] ? 'on' : '') + '" data-act="tab" data-arg="' + t[0] + '">' + t[1] + (t[0] === 'mine' || n ? ' · ' + n : '') + '</button>';
    }).join('') + '</div>';
    var filt = '<div class="chips">' + C.input('q', l.q, { ph: 'Tìm mã yêu cầu…', live: true, label: 'Tìm mã yêu cầu', style: 'min-width:240px' }) + C.select('type', [['', 'Mọi loại']].concat(TYPES), l.type) + C.select('tier', [['', 'Mọi bậc'], 'Bậc 1', 'Bậc 2', 'Bậc 3', '1 cấp', '2 cấp'], l.tier) + '</div>';
    var table = '<section class="card" style="flex:3 1 600px"><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã</th><th scope="col">Loại</th><th class="num" scope="col">Số tiền</th><th scope="col">Người tạo</th><th scope="col">Người duyệt kế</th><th scope="col">Bậc</th><th scope="col">Chờ</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) {
        var pend = x.status === 'PENDING';
        return '<tr class="click' + (a && a.id === x.id ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td>' + e(x.type) + '</td><td class="num">' + (x.amount ? U.vnd(x.amount) : '—') + '</td><td>' + e(x.by) + '</td><td>' + e(WF.nextLabel(x)) + '</td><td><span class="tier">' + e(WF.tierLabel(x)) + '</span></td><td>' + (pend ? C.pill(age(x.ageH), x.ageH > 4 ? 'bad' : 'mute') : '—') + '</td><td>' + C.pill(WF.statusLabel(x), pend ? (x.level === 2 ? 'info' : 'warn') : null) + '</td></tr>';
      }).join('') : C.emptyRow(8, l.tab === 'mine' ? 'Không có yêu cầu nào đang chờ bạn duyệt.' : 'Không có yêu cầu.')) + '</tbody></table></div></section>';
    var aside;
    if (a) {
      var why = WF.blockReason(a, r);
      var hist = a.hist.map(function (h) { return { name: h.t, sub: h.w, state: h.k === 'ok' ? 'done' : (h.k === 'bad' ? 'bad' : 'todo') }; });
      if (a.status === 'PENDING') hist.push({ name: 'Đang chờ cấp ' + a.level, sub: WF.nextLabel(a), state: 'stop' });
      var btns = '';
      if (a.status === 'PENDING') {
        if (why) btns = '<div class="note warn" role="status">' + e(why) + '</div>';
        else btns = (l.rejecting ? '<label class="fld">Lý do từ chối (bắt buộc)<textarea class="inp" rows="3" id="f-note" data-model="note" data-live="1" placeholder="Nêu rõ lý do để người tạo sửa lại">' + e(l.note) + '</textarea><span class="small muted2">Đã nhập ' + String(l.note).trim().length + ' ký tự · tối thiểu 10</span></label>' : '') +
          '<div class="acts"><button type="button" class="btn2 red" data-act="reject"' + (l.rejecting && String(l.note).trim().length < 10 ? ' disabled' : '') + '>' + (l.rejecting ? 'Xác nhận từ chối' : 'Từ chối') + '</button>' + (l.rejecting ? '<button type="button" class="btn2" data-act="cancelReject">Hủy</button>' : '<button type="button" class="btn" data-act="approve">' + (a.level < a.levels ? 'Duyệt cấp ' + a.level : 'Duyệt') + '</button>') + '</div>';
      }
      aside = '<aside class="card pad" style="flex:1 1 320px;display:flex;flex-direction:column;gap:14px" aria-label="Chi tiết yêu cầu"><div><span class="small muted2">' + e(a.type) + ' · ' + e(WF.tierLabel(a)) + '</span><h2 style="font-size:16px">' + a.id + ' · ' + (a.amount ? U.vnd(a.amount) : '—') + '</h2><span class="s13 muted">Lý do: ' + e(a.reason) + '</span></div>' +
        '<div class="kvg"><span>Tham chiếu</span><span class="mono">' + refLink(a) + '</span><span>Trạng thái</span><span>' + C.pill(WF.statusLabel(a)) + '</span></div>' +
        '<div><b class="s13">Lịch sử duyệt</b><div style="margin-top:10px">' + C.timeline(hist) + '</div></div>' +
        '<p class="note" style="margin:0">Khi duyệt đủ cấp, Core thực thi và tạo bút toán ở Sổ cái. Từ chối không sinh bút toán.</p>' + btns + '</aside>';
    } else aside = '<aside class="card state" style="flex:1 1 320px"><h2>Không có yêu cầu</h2><p>Đổi tab hoặc bộ lọc để xem yêu cầu khác.</p></aside>';
    return '<div class="page">' + C.header('Quản trị tài chính › Hàng chờ duyệt', 'Hàng chờ duyệt', 'SCR-20 · UC-AP-01 · approval:decide', 'Người tạo không tự duyệt; số cấp duyệt theo bậc tiền.', '') + tabs + C.toastHtml(ctx.ui.toast) +
      (over.length ? '<div class="banner bad" role="alert">' + C.icon(C.I.clock, 18) + '<span><b>' + over.length + ' yêu cầu chờ quá 4 giờ.</b> ' + over.map(function (x) { return x.id + ' (' + short(x) + ')'; }).join(' và ') + '.</span></div>' : '') +
      filt + '<div class="row stretch">' + table + aside + '</div></div>';
  }
  function refLink(a) {
    var r = a.type === 'Chi tiền' ? 'ChiTien' : a.type === 'Gán tiền treo' ? 'TienTreo' : a.type === 'Hoàn tiền' ? 'ThuTien' : a.type === 'Điều chỉnh' ? 'DoiSoat' : (a.type === 'Duyệt kỳ' || a.type === 'Mở lại kỳ') && a.ref.indexOf(Store.get().period.name) > -1 ? 'ChotKy' : a.type === 'Sửa vai trò' ? 'PhanQuyen' : '';
    return r && Auth.canSee(r) ? '<button type="button" class="linkbtn" data-act="open" data-arg="' + r + '|' + e(a.ref) + '">' + e(a.ref) + '</button>' : e(a.ref);
  }
  Screens.HangChoDuyet = {
    init: function () { return { tab: 'mine', q: '', type: '', tier: '', sel: '', note: '', rejecting: false }; },
    render: renderQueue,
    act: {
      tab: function (v) { var l = App.local(); l.tab = v; l.sel = ''; l.rejecting = false; App.render(); },
      pick: function (id) { var l = App.local(); l.sel = id; l.note = ''; l.rejecting = false; App.render(); },
      open: function (arg) {
        var p = arg.split('|'), lo = App.local(p[0]);
        if (p[0] === 'TienTreo') lo.sel = p[1]; if (p[0] === 'ThuTien') lo.sel = p[1];
        App.go(p[0]);
      },
      cancelReject: function () { var l = App.local(); l.rejecting = false; l.note = ''; App.render(); },
      approve: function () { var l = App.local(), a = curSel(); App.result(WF.decide(a.id, true)); l.sel = a.id; },
      reject: function () {
        var l = App.local(), a = curSel();
        if (!l.rejecting) { l.rejecting = true; App.render(); var t = document.getElementById('f-note'); if (t) t.focus(); return; }
        var res = WF.decide(a.id, false, l.note); if (res.ok) { l.note = ''; l.rejecting = false; l.sel = a.id; } App.result(res);
      }
    }
  };
  function curSel() { var l = App.local(), d = Store.get(); return d.approvals.filter(function (x) { return x.id === l.sel; })[0] || filtered(d, l, Auth.role())[0]; }

  /* ---------- SCR-25 Người dùng & phân quyền ---------- */
  var PERMS = [
    ['g', 'Chi tiền'],
    ['payout:create', 'Lập lệnh chi', 'Luôn hiện "Lập lệnh chi" trên màn Tiền chi. Lệnh đã gửi duyệt chỉ đọc; muốn sửa phải Rút lại về Nháp.'],
    ['payout:approve.l1', 'Duyệt lệnh chi cấp 1', 'Chỉ hiện khi lệnh ở Chờ cấp 1 và người duyệt khác người lập.', 'tq'],
    ['payout:approve.l2', 'Duyệt lệnh chi cấp 2', 'Chỉ hiện khi lệnh bậc 3 (100–500 triệu) đã qua cấp 1.'],
    ['g', 'Chốt kỳ'],
    ['period:create', 'Lập và gửi duyệt kỳ', 'Nút "Gửi duyệt kỳ" hiện khi kỳ ở Nháp; mờ kèm lý do khi chưa đủ 6/6 điều kiện. Ở Chờ duyệt có "Rút lại về Nháp".'],
    ['period:approve', 'Duyệt và khóa kỳ', 'Chỉ hiện khi kỳ ở Chờ duyệt. Lúc kỳ còn Nháp: không hiện nút, chỉ báo "Kế toán viên chưa gửi duyệt, chưa tới bước của bạn".', 'ktt'],
    ['period:reopen.request', 'Đề nghị mở lại kỳ', 'Chỉ hiện khi kỳ Đã khóa. Bắt buộc lý do tối thiểu 10 ký tự.'],
    ['period:reopen.approve', 'Duyệt mở lại kỳ', 'Chỉ hiện khi có đề nghị mở lại đang chờ.'],
    ['g', 'Duyệt chung'],
    ['approval:view', 'Xem hàng chờ duyệt', 'Thấy yêu cầu thuộc phạm vi tổ chức của mình.'],
    ['approval:decide', 'Duyệt hoặc từ chối yêu cầu', 'Chỉ với yêu cầu không do mình tạo và đúng bậc tiền. Từ chối bắt buộc lý do.'],
    ['g', 'Tiền treo và đối soát'],
    ['suspense:resolve', 'Gán tiền treo', 'Hiện "Gán và ghi sổ" trên khoản chưa có người xử lý hoặc do mình phụ trách.'],
    ['statement:import', 'Nhập sao kê ngân hàng', 'Hiện trên màn Nhập sao kê; nút Xác nhận chỉ bật khi file qua đủ 4 kiểm tra.'],
    ['recon:approve', 'Duyệt kết quả đối soát', 'Chỉ hiện với ngày không còn mục mở và lô không do mình nhập.'],
    ['g', 'Báo cáo'],
    ['fee:view', 'Xem doanh thu phí', 'Thẻ Doanh thu phí trên Dashboard. Không có quyền: thẻ ghi "Không có quyền xem".']
  ];
  var ROLE_INFO = {
    ktt: ['Duyệt cấp 1, duyệt khóa kỳ, duyệt kết quả đối soát, đề nghị mở lại kỳ.', ['Duyệt yêu cầu trong Hàng chờ duyệt', 'Chốt kỳ: chỉ có việc khi kỳ ở Chờ duyệt']],
    cfo: ['Duyệt cấp 2 lệnh chi lớn, duyệt mở lại kỳ, nhận leo thang chênh lệch quá 5 ngày.', ['Duyệt cấp 2 lệnh chi bậc 3', 'Duyệt đề nghị mở lại kỳ (khi có)']],
    ktv: ['Lập kỳ, lập bút toán điều chỉnh, gửi duyệt.', ['Lập và gửi duyệt kỳ 11/2026', 'Lập bút toán điều chỉnh phí']],
    tq: ['Lập lệnh chi. Không duyệt lệnh chi, kể cả lệnh do người khác lập (tách quyền).', ['Lập lệnh chi mới', 'Theo dõi lệnh chi đang chờ duyệt']],
    ds: ['Nhập sao kê, xử lý chênh lệch, gán tiền treo.', ['Xử lý chênh lệch đối soát', 'Gán tiền treo quá hạn', 'Nhập sao kê hằng ngày']],
    kt: ['Chỉ xem mọi màn và lịch sử, không thao tác.', ['Xem lịch sử kỳ', 'Đối chiếu sổ cái']]
  };
  var NAMES = {}; PERMS.forEach(function (p) { if (p[0] !== 'g') NAMES[p[0]] = p[1]; });
  function effective(d, role) {
    var base = d.rolePerms[role] || [], ch = d.roleChanges[role] || {};
    return base.filter(function (p) { return ch[p] !== false; }).concat(Object.keys(ch).filter(function (k) { return ch[k] && base.indexOf(k) < 0; }));
  }
  function renderPQ(ctx) {
    var d = ctx.d, l = ctx.l, can = Auth.can('iam:manage');
    var n = Object.keys(d.roleChanges).reduce(function (s, k) { return s + Object.keys(d.roleChanges[k]).length; }, 0);
    var pendingApr = d.approvals.filter(function (a) { return a.type === 'Sửa vai trò' && a.status === 'PENDING'; })[0];
    var save = can ? '<button type="button" class="btn" data-act="send"' + (n && !pendingApr ? '' : ' disabled') + '>' + (n ? 'Gửi duyệt ' + n + ' thay đổi' : 'Chưa có thay đổi') + '</button>' + (n && !pendingApr ? '<button type="button" class="btn2" data-act="discard">Bỏ thay đổi</button>' : '') : '';
    var tabs = '<div class="tabs" role="tablist" aria-label="Phân quyền">' + [['roles', 'Vai trò & quyền'], ['users', 'Người dùng · ' + d.users.length], ['sod', 'Cặp tách quyền (SoD) · ' + Auth.SOD.length], ['temp', 'Quyền tạm thời' + (d.tempGrants.length ? ' · ' + d.tempGrants.length : '')]].map(function (t) {
      return '<button type="button" role="tab" aria-selected="' + (l.tab === t[0]) + '" class="' + (l.tab === t[0] ? 'on' : '') + '" data-act="tab" data-arg="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '</div>';
    var body = '';
    if (l.tab === 'roles') {
      var rules = '<section class="card pad" aria-labelledby="rule-h" style="display:flex;flex-direction:column;gap:12px"><h2 id="rule-h">Quy tắc hiển thị nút theo quyền và bước</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">' +
        [['ok', 'Có quyền, đúng bước', 'Nút bật. Ví dụ: kỳ ở Chờ duyệt, Kế toán trưởng thấy "Duyệt và khóa kỳ".'], ['warn', 'Có quyền, chưa tới bước', 'Không hiện nút mờ. Hiện một dòng trạng thái: "Chưa tới bước của bạn" và đang chờ ai.'], ['bad', 'Không có quyền hoặc bị chặn tách quyền', 'Ẩn nút và ẩn việc trên Dashboard. Không giao việc mà vai trò không được làm.']].map(function (x) {
          return '<div style="border-left:3px solid var(--' + x[0] + ');background:#F8FAFC;border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:4px"><b class="s13">' + x[1] + '</b><span class="small muted">' + x[2] + '</span></div>';
        }).join('') + '</div></section>';
      var nav = '<nav class="card" aria-label="Danh sách vai trò" style="flex:1 1 230px;align-self:flex-start;padding:10px;display:flex;flex-direction:column;gap:4px"><span class="small muted2" style="padding:4px 8px">Vai trò</span>' + Object.keys(ROLE_INFO).map(function (k) {
        var on = l.role === k, c = d.roleChanges[k] ? Object.keys(d.roleChanges[k]).length : 0;
        return '<button type="button" aria-pressed="' + on + '" data-act="role" data-arg="' + k + '" style="display:flex;align-items:center;gap:8px;text-align:left;border:0;border-radius:8px;padding:9px 10px;background:' + (on ? 'var(--navy)' : 'transparent') + ';color:' + (on ? '#fff' : 'var(--text)') + '"><span style="flex:1"><b class="s13" style="font-weight:600">' + Auth.ROLES[k][0] + '</b><br><span class="small" style="color:' + (on ? '#A9B8CE' : 'var(--muted-2)') + '">' + effective(d, k).length + ' quyền</span></span>' +
          (c ? '<span class="ibadge">' + c + ' đổi</span>' : (k === 'tq' || k === 'ktt' ? '<span class="pill t-info">Mới</span>' : '')) + '</button>';
      }).join('') + '</nav>';
      var role = l.role, info = ROLE_INFO[role], eff = effective(d, role), ch = d.roleChanges[role] || {};
      var head = '<section class="card pad" style="display:flex;flex-direction:column;gap:10px"><div><h2>' + Auth.ROLES[role][0] + '</h2><span class="s13 muted">' + e(info[0]) + '</span></div><div class="chips"><span class="small muted2">Việc hiện trên Dashboard (sinh từ quyền):</span>' + info[1].map(function (t) { return '<span class="chip" style="height:30px">' + e(t) + '</span>'; }).join('') + '</div></section>';
      var table = '<section class="card"><div class="scroll"><table class="t wrap"><thead><tr><th scope="col">Quyền</th><th scope="col">Cấp</th><th scope="col">Khi nào nút hiện ra</th></tr></thead><tbody>' + PERMS.map(function (p) {
        if (p[0] === 'g') return '<tr class="grp"><td colspan="3">' + p[1] + '</td></tr>';
        var on = eff.indexOf(p[0]) > -1, cf = !on && Auth.sodConflict(p[0], eff), changed = ch[p[0]] !== undefined;
        var state = on ? (changed ? ['Thêm', 'ok'] : ['Có', 'ok']) : (cf ? ['Bị chặn', 'bad'] : (changed ? ['Bỏ', 'warn'] : ['Không', 'mute']));
        return '<tr' + (changed ? ' class="sel"' : '') + '><td><label style="display:flex;gap:10px;align-items:flex-start"><input type="checkbox" data-act="perm" data-arg="' + p[0] + '"' + (on ? ' checked' : '') + (!can || cf || pendingApr ? ' disabled' : '') + ' style="margin-top:3px"><span><span class="s13" style="font-weight:500">' + e(p[1]) + '</span><br><span class="mono small muted2">' + p[0] + '</span></span></label></td>' +
          '<td>' + C.pill(state[0], state[1]) + '</td><td class="s13">' + e(p[2]) + (cf ? '<br><span class="small" style="color:var(--bad);font-weight:500">Tách quyền: vai trò đã có "' + e(NAMES[cf]) + '" nên không được giữ quyền này.</span>' : '') + (p[3] === role ? '<br><span class="pill t-info" style="margin-top:4px">Quy tắc mới · từ rà soát luồng</span>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
      var status = pendingApr ? '<div class="banner warn">Yêu cầu ' + pendingApr.id + ' (' + e(pendingApr.reason) + ') đang chờ Kế toán trưởng duyệt. Chưa sửa tiếp được.</div>' : (!can ? '<div class="banner warn">' + e(Auth.roleName()) + ' chỉ xem. Sửa quyền cần iam:manage.</div>' : '');
      body = rules + status + '<div class="row stretch">' + nav + '<div style="flex:3 1 520px;display:flex;flex-direction:column;gap:16px">' + head + table + '</div></div>';
    } else if (l.tab === 'users') {
      body = '<section class="card"><div class="chead"><h2>Người dùng</h2>' + C.input('q', l.q, { ph: 'Tìm tên hoặc email', live: true, label: 'Tìm người dùng' }) + '</div><div class="scroll"><table class="t"><thead><tr><th scope="col">Họ tên</th><th scope="col">Vai trò</th><th scope="col">Email</th><th scope="col">MFA</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
        d.users.filter(function (u) { return U.includes(u[0] + ' ' + u[2], l.q); }).map(function (u) { return '<tr><td>' + e(u[0]) + '</td><td>' + e(Auth.ROLES[u[1]][0]) + '</td><td>' + e(u[2]) + '</td><td>' + C.pill('Đã bật', 'ok') + '</td><td>' + C.pill(u[3]) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="foot">Danh sách mẫu. Thêm, khóa người dùng chưa có nghiệp vụ được xác nhận.</p></section>';
    } else if (l.tab === 'sod') {
      body = '<section class="card"><div class="chead"><h2>Cặp tách quyền</h2><span class="small muted2">Một vai trò không được giữ cả hai quyền trong cặp</span></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Quyền A</th><th scope="col">Quyền B</th><th scope="col">Vai trò đang vi phạm</th></tr></thead><tbody>' +
        Auth.SOD.map(function (p) {
          var bad = Object.keys(Auth.ROLES).filter(function (r) { return Auth.can(p[0], r) && Auth.can(p[1], r); });
          return '<tr><td>' + e(NAMES[p[0]]) + ' <span class="mono small muted2">' + p[0] + '</span></td><td>' + e(NAMES[p[1]]) + ' <span class="mono small muted2">' + p[1] + '</span></td><td>' + (bad.length ? C.pill(bad.map(function (r) { return Auth.ROLES[r][0]; }).join(', '), 'bad') : C.pill('Không có', 'ok')) + '</td></tr>';
        }).join('') + '</tbody></table></div></section>';
    } else {
      body = '<section class="card"><div class="chead"><h2>Quyền tạm thời đang hiệu lực</h2></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã</th><th scope="col">Người được cấp</th><th scope="col">Quyền</th><th scope="col">Đến hết</th><th scope="col">Người cấp</th><th scope="col">Lý do</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>' +
        (d.tempGrants.length ? d.tempGrants.map(function (g) { return '<tr><td class="mono">' + g.id + '</td><td>' + e(g.who) + '</td><td class="mono">' + g.perm + '</td><td>' + g.until + '</td><td>' + e(g.by) + '</td><td>' + e(g.reason) + '</td><td>' + (can ? '<button type="button" class="btn2 sm red" data-act="revoke" data-arg="' + g.id + '">Thu hồi</button>' : '') + '</td></tr>'; }).join('') : C.emptyRow(7, 'Không có quyền tạm thời nào.')) +
        '</tbody></table></div><p class="foot">Quyền tạm thời tự hết hạn. Cấp mới chưa có nghiệp vụ được xác nhận.</p></section>';
    }
    return '<div class="page">' + C.header('Quản trị hệ thống › Người dùng & phân quyền', 'Người dùng & phân quyền', 'SCR-25 · UC-IA-01 · iam:manage', 'Vai trò là tập hợp quyền. Mỗi quyền ghi rõ khi nào nút hiện ra. Sửa vai trò phải qua duyệt.', save) + C.toastHtml(ctx.ui.toast) + tabs + body + '</div>';
  }
  Screens.PhanQuyen = {
    init: function () { return { tab: 'roles', role: 'tq', q: '' }; },
    render: renderPQ,
    act: {
      tab: function (v) { App.local().tab = v; App.render(); },
      role: function (v) { App.local().role = v; App.render(); },
      perm: function (code) { var res = WF.toggleRolePerm(App.local().role, code); if (!res.ok) App.toast(res.msg, 'bad'); App.render(); },
      discard: function () { Store.commit(function (d) { d.roleChanges = {}; }); App.result({ ok: true, msg: 'Đã bỏ các thay đổi chưa gửi.' }); },
      send: function () { App.result(WF.submitRoleChanges()); },
      revoke: function (id) { App.openModal({ title: 'Thu hồi quyền tạm thời ' + id, ok: 'Thu hồi', danger: true, onOk: function (r) { return WF.revokeTemp(id, r); } }); }
    }
  };
})();
