/* UI: SCR-02 Dashboard tài chính (trang chính). Mọi con số lấy từ Store để khớp các module. */
(function () {
  var e = U.esc;

  function tasksFor(r, d) {
    var b = WF.blockers(), mine = d.approvals.filter(function (a) { return a.status === 'PENDING' && WF.nextRole(a) === r; }).length;
    var openSus = d.suspense.filter(function (s) { return s.status === 'OPEN'; }).length;
    var T = {
      ktt: [['HangChoDuyet', mine + ' yêu cầu chờ bạn duyệt', 'Chi tiền, gán tiền treo, hoàn tiền, kỳ'], ['ChotKy', 'Chốt kỳ ' + d.period.name, b.count ? b.count + ' điều kiện đang chặn' : 'Đủ điều kiện'], ['ChenhLech', b.diffs + ' chênh lệch sao kê mở', 'Quá 5 ngày leo thang CFO']],
      cfo: [['HangChoDuyet', mine + ' yêu cầu chờ duyệt cấp 2', 'Lệnh chi bậc 3, mở lại kỳ'], ['ChenhLech', b.diffs + ' chênh lệch sao kê mở', 'Đang leo thang tới CFO'], ['ChotKy', 'Kỳ ' + d.period.name, periodText(d.period.status)]],
      ktv: [['ChotKy', 'Lập và gửi duyệt kỳ ' + d.period.name, b.count ? 'Còn ' + b.count + ' điều kiện chặn' : 'Đủ 6/6 điều kiện'], ['SoCai', 'Kiểm tra sổ cái', 'Bút toán hôm nay'], ['BaoCao', 'Báo cáo kế toán', 'Kỳ ' + d.period.name]],
      tq: [['ChiTien', 'Lập lệnh chi tiền', 'Nháp ' + d.payoutDraft.id], ['ChiTien', d.payouts.filter(function (p) { return /^Chờ/.test(p.status); }).length + ' lệnh chi đang chờ duyệt', 'Theo dõi tiến độ duyệt']],
      ds: [['TienTreo', openSus + ' khoản tiền treo chờ gán', 'Gợi ý order theo độ tin cậy'], ['NhapSaoKe', 'Nhập sao kê ngày 01/12', 'VCB ****8821'], ['DoiSoat', 'Đối soát nhà cung cấp', 'MoMo còn 6 mục mở']],
      ht1: [['TraCuu', 'Tra cứu giao dịch', 'Theo mã TXN hoặc ORD'], ['ThuTien', 'Yêu cầu hoàn tiền', 'Order đã hoàn tất']],
      rr: [['TraCuu', d.txnStats.UNKNOWN + ' giao dịch chưa rõ kết quả', 'Cần đối chiếu với nhà cung cấp'], ['TienTreo', openSus + ' khoản tiền treo', 'Theo dõi tuổi khoản treo']],
      kt: [['NhatKy', 'Nhật ký kiểm toán', d.audit.length + ' bản ghi, chuỗi băm hợp lệ'], ['SoCai', 'Sổ cái', 'Chỉ xem']],
      adm: [['PhanQuyen', 'Người dùng và phân quyền', 'Sửa quyền phải qua duyệt'], ['NhatKy', 'Nhật ký kiểm toán', 'Theo dõi thao tác']]
    };
    return T[r] || [['Mon', 'Giám sát luồng tự động', 'Các luồng đang chạy']];
  }
  function periodText(s) { return { DRAFT: 'Nháp', PENDING: 'Chờ duyệt', LOCKED: 'Đã khóa', REOPEN: 'Đề nghị mở lại' }[s]; }

  function render(ctx) {
    var d = ctx.d, r = ctx.role, view = ctx.ui.view;
    var head = C.header('Tổng quan', 'Dashboard tài chính', 'SCR-02', 'Hôm nay ' + U.TODAY + ' · số liệu cập nhật ' + U.hm(),
      '<button type="button" class="btn2" data-act="reload">Tải lại</button>');
    if (view === 'load') return '<div class="page">' + head + '<div class="grid-k">' + [1, 2, 3, 4, 5].map(function () { return '<div class="skel" style="height:104px"></div>'; }).join('') + '</div><div class="skel" style="height:280px"></div><span class="small muted2" role="status">Đang tải số liệu…</span></div>';
    if (view === 'err') return '<div class="page">' + head + '<section class="card state" role="alert"><h2>Không tải được số liệu</h2><p>Kết nối tới dịch vụ báo cáo bị gián đoạn. Dữ liệu giao dịch không bị ảnh hưởng.</p><button type="button" class="btn" data-act="retry">Thử lại</button></section></div>';
    if (view === 'empty') return '<div class="page">' + head + '<section class="card state"><h2>Chưa có giao dịch trong ngày</h2><p>Khi có order đầu tiên, số liệu thu, chi và đối soát sẽ hiện ở đây.</p><a class="btn2" href="#/TraCuu">Mở Tra cứu giao dịch</a></section></div>';

    var b = WF.blockers();
    var tasks = tasksFor(r, d);
    var taskHtml = '<section class="taskbox"><h2>Việc của bạn hôm nay · ' + e(Auth.roleName()) + '</h2><div class="tasks">' + tasks.map(function (t, i) {
      return '<a class="task' + (i === 0 ? ' main' : '') + '" href="#/' + t[0] + '"><span style="flex:1"><b>' + e(t[1]) + '</b><small>' + e(t[2]) + '</small></span>' + C.icon(C.I.arrow, 16) + '</a>';
    }).join('') + '</div></section>';

    var alerts = [];
    var stuck = d.txns.filter(function (t) { return t.lg[1] === 'bad'; });
    if (stuck.length) alerts.push(['bad', 'TraCuu', stuck.length + ' giao dịch đã thu tiền nhưng chưa ghi sổ', stuck[0].id + ' · ' + stuck[0].lg[0]]);
    if (b.diffs) alerts.push(['warn', 'ChenhLech', b.diffs + ' chênh lệch sao kê còn mở', d.diffs.filter(function (x) { return x.open && x.age > 5; }).length + ' mục quá 5 ngày, leo thang CFO']);
    var over = d.approvals.filter(function (a) { return a.status === 'PENDING' && a.ageH > 4; });
    if (over.length) alerts.push(['warn', 'HangChoDuyet', over.length + ' yêu cầu chờ duyệt quá 4 giờ', over.map(function (a) { return a.id; }).join(', ')]);
    var alertHtml = alerts.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">' + alerts.map(function (a) {
      return '<a class="alert ' + a[0] + '" href="#/' + a[1] + '">' + C.icon(C.I.warn, 18) + '<span><b>' + e(a[2]) + '</b><small>' + e(a[3]) + '</small></span></a>';
    }).join('') + '</div>' : '';

    var canFee = Auth.can('fee:view');
    var pendingPay = d.approvals.filter(function (a) { return a.status === 'PENDING' && a.type === 'Chi tiền'; });
    var kpis = '<div class="grid-k">' +
      C.kpi('Tiền thu hôm nay', U.short(d.txnStats.sum), d.txnStats.total + ' giao dịch', { go: 'ThuTien', dark: true, trend: '▲ 6,2% so với hôm qua', trendColor: '#7FD8C5' }) +
      C.kpi('Tiền chi chờ duyệt', U.short(pendingPay.reduce(function (s, a) { return s + a.amount; }, 0)), pendingPay.length + ' lệnh chi', { go: 'ChiTien' }) +
      C.kpi('Số dư bảo chứng', U.short(d.balances.available), 'BANK_TRUST', { go: 'SoCai' }) +
      C.kpi('Tiền treo', U.short(d.suspense.filter(function (s) { return s.status !== 'DONE'; }).reduce(function (s, x) { return s + x.amount; }, 0)), d.suspense.filter(function (s) { return s.status !== 'DONE'; }).length + ' khoản chờ gán', { go: 'TienTreo', color: 'var(--warn)' }) +
      (canFee ? C.kpi('Doanh thu phí tháng', U.short(48912000), 'FEE_REVENUE kỳ ' + d.period.name, {}) :
        C.kpi('Doanh thu phí tháng', 'Không có quyền xem', 'Cần quyền fee:view', { color: 'var(--muted-2)' })) + '</div>';

    var openSum = function (row) { return row.diff + row.miss + row.extra + row.unk; };
    var tot = d.recon.reduce(function (s, x) { return s + openSum(x); }, 0);
    var recon = '<section class="card" style="flex:2 1 520px"><div class="chead"><h2>Đối soát ngày 01/12/2026</h2><a href="#/DoiSoat" class="small">Mở Đối soát nhà cung cấp</a></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Nguồn</th><th class="num" scope="col">Tổng dòng</th><th class="num" scope="col">Khớp</th><th class="num" scope="col">Mở</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
      '<tr class="grp"><td colspan="5">Nhà cung cấp thanh toán</td></tr>' +
      d.recon.map(function (x) { return '<tr><td>' + e(x.p) + '</td><td class="num">' + U.nf(x.t) + '</td><td class="num">' + U.nf(x.ok) + '</td><td class="num">' + (openSum(x) || '—') + '</td><td>' + C.pill(x.st, x.tone) + '</td></tr>'; }).join('') +
      '<tr class="grp"><td colspan="5">Sao kê ngân hàng</td></tr>' +
      '<tr><td><a href="#/ChenhLech">Chênh lệch sao kê</a></td><td class="num">—</td><td class="num">—</td><td class="num">' + (b.diffs || '—') + '</td><td>' + C.pill(b.diffs ? 'Còn mở' : 'Đã xử lý hết') + '</td></tr>' +
      '<tr class="total"><td>Tổng mở</td><td></td><td></td><td class="num">' + (tot + b.diffs) + '</td><td></td></tr></tbody></table></div></section>';

    var conds = [['Đối soát nhà cung cấp hoàn tất', true], ['Sao kê đã nhập đủ', true], ['Không còn giao dịch chưa rõ kết quả', true], ['Tiền treo đã gán hoặc ghi nhận', true], ['Không còn chênh lệch sao kê', !b.diffs], ['Không còn lệnh chi chờ duyệt', !b.pending]];
    var done = conds.filter(function (c) { return c[1]; }).length;
    var close = '<section class="card pad" style="flex:1 1 300px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Chốt kỳ ' + d.period.name + '</h2>' + C.pill(periodText(d.period.status)) + '</div>' +
      '<div style="display:flex;gap:4px" aria-label="' + done + ' trên 6 điều kiện đạt">' + conds.map(function (c) { return '<div style="flex:1;height:8px;border-radius:4px;background:' + (c[1] ? 'var(--ok)' : 'var(--bad)') + '"></div>'; }).join('') + '</div>' +
      '<span class="s13"><b>' + done + '/6</b> điều kiện đạt</span>' + conds.filter(function (c) { return !c[1]; }).map(function (c) { return C.checkRow(false, c[0], c[0].indexOf('chênh') > -1 ? b.diffs + ' mục còn mở' : b.pending + ' yêu cầu chờ duyệt'); }).join('') +
      '<a class="btn' + (b.count ? ' dark' : '') + '" href="#/ChotKy">Mở Chốt kỳ</a></section>';

    return '<div class="page">' + head + C.toastHtml(ctx.ui.toast) + taskHtml + alertHtml + kpis + '<div class="row stretch">' + recon + close + '</div></div>';
  }

  Screens.Main = {
    init: function () { return {}; },
    render: render,
    act: {
      reload: function () { App.ui.view = 'load'; App.render(); setTimeout(function () { App.ui.view = 'ok'; App.render(); }, 600); },
      retry: function () { App.ui.view = 'ok'; App.result({ ok: true, msg: 'Đã tải lại số liệu.' }); }
    }
  };
})();
