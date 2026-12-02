/* UI: SCR-02 Dashboard tài chính. Việc, cảnh báo và con số đều tính từ Store nên khớp các màn khác. */
(function () {
  var e = U.esc;
  var PST = { DRAFT: ['Nháp', 'mute'], PENDING: ['Chờ duyệt', 'info'], LOCKED: ['Đã khóa', 'ok'], REOPEN: ['Đề nghị mở lại', 'warn'] };
  function mil(n) { return U.short(n).replace(' tr', ' triệu').replace(' tỷ', ' tỷ'); }

  /* Số liệu chung cho Dashboard */
  function facts(d) {
    var b = WF.blockers();
    var openDiffs = d.diffs.filter(function (x) { return x.open; });
    var oldDiffs = openDiffs.filter(function (x) { return x.age > 5; });
    var payPend = d.approvals.filter(function (a) { return a.status === 'PENDING' && a.type === 'Chi tiền'; });
    var payL2Over = payPend.filter(function (a) { return a.level === 2 && a.ageH > 4; });
    var sus = d.suspense.filter(function (s) { return s.status !== 'DONE'; });
    var sus3 = sus.filter(function (s) { return s.age > 3; }), sus7 = sus.filter(function (s) { return s.age > 7; });
    var sus7open = sus7.filter(function (s) { return s.status === 'OPEN'; });
    return { b: b, openDiffs: openDiffs, oldDiffs: oldDiffs, payPend: payPend, payL2Over: payL2Over, sus: sus, sus3: sus3, sus7: sus7, sus7open: sus7open };
  }
  function sum(list, k) { return list.reduce(function (s, x) { return s + (x[k || 'amount'] || 0); }, 0); }

  /* Việc theo vai trò – theo thiết kế SCR-02; chỉ giao việc vai trò có quyền làm (quy tắc SCR-25) */
  function tasksFor(r, d, f) {
    var b = f.b, dn = f.openDiffs.length, p = f.payPend.length, blk = b.count;
    var mine = d.approvals.filter(function (a) { return a.status === 'PENDING' && WF.nextRole(a) === r; });
    var t = function (title, sub, href, main) { return { title: title, sub: sub, href: href, main: !!main }; };
    var out = [], st = d.period.status;
    if (r === 'ktt') {
      if (mine.length) out.push(t('Duyệt ' + mine.length + ' yêu cầu', 'Lệnh chi, gán tiền treo, hoàn tiền', 'HangChoDuyet', true));
      if (dn) out.push(t('Theo dõi ' + dn + ' chênh lệch', 'Đối soát viên đang xử lý', 'ChenhLech'));
      if (st === 'PENDING') out.push(t('Duyệt và khóa kỳ ' + d.period.name, 'Kế toán viên đã gửi duyệt', 'ChotKy', !mine.length));
      else if (st === 'DRAFT') out.push(blk ? t('Chốt kỳ ' + d.period.name + ': còn ' + blk + ' điều kiện chặn', 'Chưa tới bước duyệt của bạn', 'ChotKy') : t('Chờ Kế toán viên gửi duyệt kỳ', 'Đủ 6/6 điều kiện', 'ChotKy'));
    } else if (r === 'cfo') {
      var l2 = mine.filter(function (a) { return a.type === 'Chi tiền'; });
      if (l2.length) out.push(t('Duyệt cấp 2: ' + l2.length + ' lệnh chi' + (f.payL2Over.length ? ' quá 4 giờ' : ''), U.vnd(l2[0].amount) + ' · bậc 3', 'HangChoDuyet', true));
      if (f.oldDiffs.length) out.push(t(f.oldDiffs.length + ' chênh lệch quá 5 ngày', 'Đã leo thang lên bạn', 'ChenhLech'));
      out.push(st === 'REOPEN' ? t('Duyệt đề nghị mở lại kỳ ' + d.period.name, 'Kế toán trưởng đã gửi đề nghị', 'ChotKy', !l2.length) : t('Kỳ ' + d.period.name, 'Bạn duyệt khi có đề nghị mở lại kỳ', 'ChotKy'));
    } else if (r === 'ktv') {
      if (st === 'DRAFT') out.push(blk ? t('Kỳ ' + d.period.name + ' chưa thể gửi duyệt', 'Còn ' + blk + ' điều kiện chặn · ' + (6 - blk) + '/6 đạt', 'ChotKy') : t('Gửi duyệt kỳ ' + d.period.name, 'Đủ 6/6 điều kiện', 'ChotKy', true));
      else out.push(t('Kỳ ' + d.period.name + ': ' + PST[st][0], st === 'PENDING' ? 'Đang chờ Kế toán trưởng' : 'Xem lịch sử kỳ', 'ChotKy', true));
      var fee = d.reconItems.filter(function (i) { return !i.done && /Lệch/.test(i.type); }).length;
      if (fee) out.push(t('Lập bút toán điều chỉnh phí', fee + ' mục lệch phí ở Đối soát', 'DoiSoat'));
    } else if (r === 'tq') {
      out.push(t('Lập lệnh chi mới', 'Hạn mức ngày còn ' + U.short(d.balances.dailyLimitLeft), 'ChiTien', true));
      if (p) out.push(t('Theo dõi ' + p + ' lệnh chi đang chờ duyệt', 'Bạn không duyệt lệnh mình lập', 'ChiTien'));
    } else if (r === 'ds') {
      if (dn) out.push(t('Xử lý ' + dn + ' chênh lệch', f.oldDiffs.length ? 'Ưu tiên ' + f.oldDiffs.length + ' mục VCB mở từ 19/11' : 'Mục mới, chưa quá hạn', 'ChenhLech', true));
      if (f.sus7open.length) out.push(t('Gán ' + f.sus7open.length + ' khoản tiền treo quá 7 ngày', 'SUSPENSE · ' + U.vnd(sum(f.sus7open)), 'TienTreo', !dn));
      if (d.importedFiles.indexOf('3b8d…04c2') < 0) out.push(t('Nhập sao kê VCB 01/12', 'Chưa có file ngày hôm qua', 'NhapSaoKe'));
    } else if (r === 'kt') {
      out.push(t('Xem lịch sử kỳ ' + d.period.name, 'Mọi thao tác lập, duyệt, mở lại', 'ChotKy', true));
      out.push(t('Đối chiếu sổ cái', 'Chỉ xem', 'SoCai'));
    } else if (r === 'ht1') {
      out.push(t('Tra cứu giao dịch', 'Theo mã TXN, ORD', 'TraCuu', true));
      out.push(t('Yêu cầu hoàn tiền', 'Order đã hoàn tất', 'ThuTien'));
    } else if (r === 'adm') {
      out.push(t('Người dùng & phân quyền', 'Sửa vai trò phải qua duyệt', 'PhanQuyen', true));
      out.push(t('Nhật ký kiểm toán', 'Theo dõi thao tác', 'NhatKy'));
    } else out.push(t('Tra cứu giao dịch', 'Theo mã TXN, ORD', Auth.canSee('TraCuu') ? 'TraCuu' : Auth.homeRoute(), true));
    return out.filter(function (x) { return Auth.canSee(x.href); });
  }

  function reconRows(d, f) {
    var bySrc = {};
    f.openDiffs.forEach(function (x) {
      var g = bySrc[x.src] || (bySrc[x.src] = { l: 0, t: 0, th: 0, open: 0, val: 0, maxAge: 0 });
      if (/Lệch/.test(x.type)) g.l++; else if (x.type === 'Thiếu') g.t++; else g.th++;
      g.open++; g.val += x.amount; g.maxAge = Math.max(g.maxAge, x.age);
    });
    var row = function (name, ok, g) {
      g = g || { l: 0, t: 0, th: 0, open: 0, val: 0, maxAge: 0 };
      var st = g.open ? (g.maxAge > 5 ? ['Quá 5 ngày', 'bad'] : ['Còn mở', 'warn']) : ['Đã khớp', 'ok'];
      return '<tr><td>' + e(name) + '</td><td class="num">' + ok + '</td><td class="num">' + g.l + '</td><td class="num">' + g.t + '</td><td class="num">' + g.th + '</td><td class="num">' + g.open + '</td><td class="num">' + U.nf(g.val) + '</td><td>' + C.pill(st[0], st[1]) + '</td></tr>';
    };
    var bank = Object.keys(bySrc).filter(function (k) { return /^Sao kê/.test(k); });
    return '<tr class="grp"><td colspan="8">Nhà cung cấp thanh toán</td></tr>' + row('VNPay', '1.980', bySrc['VNPay 30/11']) + row('MoMo', '2.412') + row('Bank API', '2.520') +
      '<tr class="grp"><td colspan="8">Sao kê ngân hàng</td></tr>' + (bank.length ? bank.map(function (k) { return row(k, k.indexOf('19/11') > -1 ? '4.118' : '419', bySrc[k]); }).join('') : row('Sao kê VCB', '4.118'));
  }

  function render(ctx) {
    var d = ctx.d, r = ctx.role, view = ctx.ui.view, f = facts(d);
    var head = C.header('Tổng quan › Dashboard tài chính', 'Dashboard tài chính', 'SCR-02 · UC-DB-02 · report:view', 'Tiền đang ở đâu, đã khớp chưa, còn gì treo.',
      '<span class="small muted2">Dữ liệu đến ' + (ctx.l.at || '08:30') + ' · ' + U.TODAY + '</span><button type="button" class="btn2" data-act="reload">Làm mới</button>');
    if (view === 'load') return '<div class="page">' + head + '<div class="grid-k">' + [1, 2, 3, 4, 5].map(function () { return '<div class="skel" style="height:104px"></div>'; }).join('') + '</div><div class="skel" style="height:280px"></div><span class="small muted2" role="status">Đang tải số liệu…</span></div>';
    if (view === 'err') return '<div class="page">' + head + '<section class="card state" role="alert"><h2>Không tải được dữ liệu</h2><p>Hệ thống không phản hồi lúc 08:31 (mã 503). Số liệu gần nhất lúc 08:30 vẫn đúng tại thời điểm đó.</p><button type="button" class="btn" data-act="retry">Thử lại</button></section></div>';
    if (view === 'empty') return '<div class="page">' + head + '<section class="card state"><h2>Chưa có dữ liệu cho kỳ ' + d.period.name + '</h2><p>Chưa có giao dịch hoặc sao kê nào được ghi nhận. Nhập sao kê ngân hàng để bắt đầu đối soát.</p><a class="btn2" href="#/NhapSaoKe">Nhập sao kê ngân hàng</a></section></div>';

    var b = f.b, tasks = tasksFor(r, d, f);
    var taskHtml = '<section class="taskbox" aria-label="Việc của bạn hôm nay"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Việc của ' + e(Auth.roleName()) + ' hôm nay</h2><span class="small" style="color:#A9B8CE">' + tasks.length + ' việc</span></div><div class="tasks">' +
      (tasks.length ? tasks.map(function (t) { return '<a class="task' + (t.main ? ' main' : '') + '" href="#/' + t.href + '"><span style="flex:1"><b>' + e(t.title) + '</b><small>' + e(t.sub) + '</small></span>' + C.icon(C.I.arrow, 16) + '</a>'; }).join('') : '<span class="small" style="color:#A9B8CE">Không có việc cần làm.</span>') + '</div></section>';

    var alerts = [];
    if (f.openDiffs.length) alerts.push(['bad', 'ChenhLech', f.openDiffs.length + ' chênh lệch đối soát chưa đóng', f.oldDiffs.length ? f.oldDiffs.length + ' mục sao kê VCB mở ' + Math.max.apply(null, f.oldDiffs.map(function (x) { return x.age; })) + ' ngày, đã leo thang CFO' : 'Chưa có mục quá hạn']);
    if (f.payL2Over.length) alerts.push(['bad', 'HangChoDuyet', f.payL2Over.length + ' lệnh chi chờ duyệt cấp 2 quá 4 giờ', 'Chờ Giám đốc tài chính']);
    if (f.sus7.length) alerts.push(['warn', 'TienTreo', f.sus7.length + ' khoản tiền treo quá 7 ngày', 'Tổng ' + f.sus3.length + ' khoản quá 3 ngày · không chặn chốt kỳ']);
    var stuck = d.txns.filter(function (t) { return t.lg[1] === 'bad'; });
    if (stuck.length) alerts.push(['warn', 'TraCuu', stuck.length + ' giao dịch PAID chưa ghi sổ quá 10 phút', stuck[0].id + ' · ' + stuck[0].lg[0]]);
    var alertHtml = alerts.length ? '<section aria-label="Cảnh báo tài chính" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">' + alerts.map(function (a) {
      return '<a class="alert ' + a[0] + '" href="#/' + a[1] + '">' + C.icon(C.I.warn, 18) + '<span><b>' + e(a[2]) + '</b><small>' + e(a[3]) + '</small></span></a>';
    }).join('') + '</section>' : '';

    var A = d.accounts, ua = A.USER_AVAILABLE, su = A.SUSPENSE, fe = A.FEE_REVENUE;
    var payAmt = sum(f.payPend), feeToday = 5170000 + (fe[1] - 162000000);
    var noFee = !Auth.can('fee:view');
    var kpis = '<section aria-label="Chỉ số chính" class="grid-k">' +
      C.kpi('Tiền khả dụng của người dùng', mil(ua[1]) + ' ₫', 'Sổ cái USER_AVAILABLE', { go: 'SoCai', title: U.vnd(ua[1]), trend: '▲ 410 triệu so với hôm qua' }) +
      C.kpi('Tiền treo (SUSPENSE)', mil(su[1]) + ' ₫', f.sus.length + ' khoản · quá 3 ngày: ' + f.sus3.length + ' · quá 7 ngày: ' + f.sus7.length, { go: 'TienTreo', title: U.vnd(su[1]), trend: '▲ 2,1 triệu so với hôm qua', trendColor: 'var(--bad)' }) +
      C.kpi('Chênh lệch đối soát', f.openDiffs.length + ' mục', f.openDiffs.length ? groupNote(f.openDiffs) : 'Đã đóng toàn bộ', { go: 'ChenhLech', title: U.vnd(sum(f.openDiffs)), trend: f.openDiffs.length ? '▲ 3 so với hôm qua' : '▼ 9 so với hôm qua', trendColor: f.openDiffs.length ? 'var(--bad)' : 'var(--ok)' }) +
      C.kpi('Lệnh chi chờ duyệt', f.payPend.length + ' lệnh', f.payPend.length ? 'Tổng ' + mil(payAmt) + ' · ' + f.payPend.filter(function (a) { return a.ageH > 4; }).length + ' lệnh quá 4 giờ' : 'Không có lệnh chờ', { go: Auth.canSee('HangChoDuyet') ? 'HangChoDuyet' : 'ChiTien', title: U.vnd(payAmt), trend: f.payPend.length ? '▬ không đổi' : '▼ 2 so với hôm qua', trendColor: f.payPend.length ? 'var(--muted)' : 'var(--ok)' }) +
      (noFee ? '<div class="kpi"><span class="l">Doanh thu phí hôm nay</span><span class="v" style="font-size:15px;font-weight:600;color:var(--muted-2)">Không có quyền xem</span><span class="n">' + e(Auth.roleName()) + ' không xem doanh thu phí</span></div>' :
        C.kpi('Doanh thu phí hôm nay', mil(feeToday) + ' ₫', 'Tài khoản FEE_REVENUE', { go: 'SoCai', title: U.vnd(feeToday), trend: '▲ 600.000 ₫ so với hôm qua', trendColor: 'var(--ok)' })) + '</section>';

    var tot = f.openDiffs.length;
    var recon = '<section class="card" style="flex:2 1 560px"><div class="chead"><h2>Đối soát hôm nay</h2><a href="#/ChenhLech" class="small">Xem chênh lệch →</a></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Nguồn</th><th class="num" scope="col">Khớp</th><th class="num" scope="col">Lệch</th><th class="num" scope="col">Thiếu</th><th class="num" scope="col">Thừa</th><th class="num" scope="col">Mở</th><th class="num" scope="col">Giá trị mở (₫)</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
      reconRows(d, f) + '<tr class="total"><td>Tổng mở</td><td colspan="4"></td><td class="num">' + tot + '</td><td class="num">' + U.nf(sum(f.openDiffs)) + '</td><td></td></tr></tbody></table></div><p class="foot">Tổng mở khớp với thẻ Chênh lệch đối soát và điều kiện số 5 của Chốt kỳ.</p></section>';

    var passed = 6 - b.count, ps = PST[d.period.status];
    var close = '<section class="card pad" style="flex:1 1 300px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Chốt kỳ ' + d.period.name + '</h2>' + C.pill(ps[0], ps[1]) + '</div>' +
      '<div><span style="font-size:28px;font-weight:700">' + passed + '/6</span> <span class="s13 muted">điều kiện đạt</span></div>' +
      '<div role="img" aria-label="Tiến độ điều kiện chốt kỳ: ' + passed + ' trên 6" style="display:flex;gap:4px">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<span style="flex:1;height:6px;border-radius:3px;background:' + (i < passed ? 'var(--teal)' : '#E2E8F0') + '"></span>'; }).join('') + '</div>' +
      '<span class="s13" style="font-weight:500;color:' + (b.count ? 'var(--bad)' : 'var(--ok)') + '">' + (b.count ? 'Đang chặn: ' + [b.diffs ? b.diffs + ' chênh lệch' : '', b.pending ? b.pending + ' yêu cầu chờ duyệt' : '', !b.ledger ? 'sổ cái lệch' : '', !b.trust ? 'thiếu bảo chứng' : ''].filter(Boolean).join(', ') :
        (d.period.status === 'DRAFT' ? 'Đủ điều kiện, chờ Kế toán viên gửi duyệt' : 'Kỳ ở trạng thái ' + ps[0])) + '</span>' +
      '<a class="btn2" href="#/ChotKy">Mở màn Chốt kỳ</a></section>';

    return '<div class="page">' + head + C.toastHtml(ctx.ui.toast) + taskHtml + alertHtml + kpis + '<div class="row stretch">' + recon + close + '</div><p class="small muted2" style="margin:0">Dữ liệu minh họa. Rê chuột vào con số rút gọn để xem số đầy đủ.</p></div>';
  }
  function groupNote(list) {
    var g = {};
    list.forEach(function (x) { var k = /VNPay/.test(x.src) ? 'VNPay' : 'Sao kê VCB'; g[k] = (g[k] || 0) + 1; });
    return Object.keys(g).map(function (k) { return k + ' ' + g[k]; }).join(' · ');
  }

  Screens.Main = {
    init: function () { return { at: '' }; },
    render: render,
    act: {
      reload: function () { App.ui.view = 'load'; App.render(); setTimeout(function () { App.ui.view = 'ok'; App.local('Main').at = U.hm(); App.render(); }, 600); },
      retry: function () { App.ui.view = 'ok'; App.local('Main').at = U.hm(); App.result({ ok: true, msg: 'Đã tải lại số liệu.' }); }
    }
  };
})();
