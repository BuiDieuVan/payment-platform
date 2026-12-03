/* Bổ sung màn theo vòng thiết kế "OneTouch · Admin Portal" (đa ngành, giao diện tối):
   TongQuan (Tổng quan đa ngành), DongTien (Dòng tiền vào ra), RutTien (Yêu cầu rút tiền của tiệm),
   DuyetEkyc (Duyệt xác minh eKYC). Không sửa screens/main.js, money.js, extra.js, extra2.js. */
(function () {
  var e = U.esc;

  /* ========== TongQuan ========== */
  function sparkPath(vals, w, h) {
    var max = Math.max.apply(null, vals), min = Math.min.apply(null, vals);
    var span = (max - min) || 1;
    var step = w / (vals.length - 1);
    return vals.map(function (v, i) { return (i ? 'L' : 'M') + (i * step).toFixed(1) + ',' + (h - ((v - min) / span) * h).toFixed(1); }).join(' ');
  }
  function donutSegs(items, cx, cy, r) {
    var total = items.reduce(function (s, x) { return s + x.orgs; }, 0) || 1;
    var a0 = -90, out = [];
    items.forEach(function (it) {
      var frac = it.orgs / total, a1 = a0 + frac * 360;
      var p0 = polar(cx, cy, r, a0), p1 = polar(cx, cy, r, a1);
      var large = (a1 - a0) > 180 ? 1 : 0;
      out.push('<path d="M' + cx + ',' + cy + ' L' + p0.x.toFixed(1) + ',' + p0.y.toFixed(1) + ' A' + r + ',' + r + ' 0 ' + large + ' 1 ' + p1.x.toFixed(1) + ',' + p1.y.toFixed(1) + ' Z" fill="' + it.color + '"><title>' + e(it.name) + ' · ' + Math.round(frac * 100) + '%</title></path>');
      a0 = a1;
    });
    return out.join('');
  }
  function polar(cx, cy, r, deg) { var rad = (deg * Math.PI) / 180; return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }; }

  function renderTongQuan(ctx) {
    var ov = SEED4.OVERVIEW, tab = ctx.l.tab || 'day';
    var series = SEED4.REVENUE_SERIES[tab] || SEED4.REVENUE_SERIES.day;
    var path = sparkPath(series, 560, 120);
    var live = SEED4.INDUSTRIES.filter(function (x) { return x.status !== 'Chuẩn bị'; });
    var right = '<a class="btn2" href="#/NganhNghe">Danh mục ngành</a>';
    return '<div class="page">' + C.header('Tổng quan', 'Tổng quan đa ngành', 'OVW', 'Số liệu gộp trên toàn bộ ngành đang vận hành', right) + C.toastHtml(ctx.ui.toast) +
      '<div class="grid-k">' +
      C.kpi('Tổng giao dịch', U.nf(ov.txCount), '+' + ov.txCountDelta + '% so với kỳ trước', { trend: '▲ ' + ov.txCountDelta + '%', trendColor: '#5EE4A8' }) +
      C.kpi('Tổng giá trị thanh toán', U.short(ov.totalValue), '+' + ov.totalValueDelta + '% so với kỳ trước', { trend: '▲ ' + ov.totalValueDelta + '%', trendColor: '#5EE4A8', dark: true }) +
      C.kpi('Đối tác đang hoạt động', U.nf(ov.activeMerchants), '+' + ov.activeMerchantsDelta + '% so với kỳ trước', { trend: '▲ ' + ov.activeMerchantsDelta + '%', trendColor: '#5EE4A8' }) +
      C.kpi('Ngành đã triển khai', ov.industriesLive + '/' + ov.industriesTotal, (ov.industriesTotal - ov.industriesLive) + ' ngành đang chuẩn bị / thử nghiệm', { go: 'NganhNghe' }) +
      '</div>' +
      '<div class="row" style="align-items:flex-start;gap:16px;margin-top:16px">' +
      '<section class="card" style="flex:2;min-width:0">' +
      '<div class="row" style="justify-content:space-between"><h3>Doanh thu theo thời gian</h3><div class="seg">' +
      [['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng']].map(function (o) { return '<button type="button" class="' + (tab === o[0] ? 'on' : '') + '" data-act="tqTab" data-arg="' + o[0] + '">' + o[1] + '</button>'; }).join('') +
      '</div></div>' +
      '<svg viewBox="0 0 560 120" width="100%" height="120" style="margin-top:8px" aria-label="Biểu đồ doanh thu"><path d="' + path + '" fill="none" stroke="#A99BFF" stroke-width="2.5"></path></svg>' +
      '</section>' +
      '<section class="card" style="flex:1;min-width:0">' +
      '<h3>Tỷ trọng đối tác theo ngành</h3>' +
      '<svg viewBox="0 0 160 160" width="160" height="160" style="margin:8px auto;display:block"><g transform="translate(0,0)">' + donutSegs(live, 80, 80, 70) + '<circle cx="80" cy="80" r="42" fill="var(--card)"></circle></g></svg>' +
      '<div class="legend" style="display:flex;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--muted)">' + live.map(function (x) { return '<span><span class="dot8" style="background:' + x.color + ';display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px"></span>' + e(x.name) + '</span>'; }).join('') + '</div>' +
      '</section></div>' +
      '<div class="row" style="align-items:flex-start;gap:16px;margin-top:16px">' +
      '<section class="card" style="flex:2;min-width:0">' +
      '<h3>Giao dịch gần đây</h3><table class="t"><thead><tr><th>Mã GD</th><th>Đối tác</th><th>Ngành</th><th>Số tiền</th><th>Trạng thái</th><th>Thời gian</th></tr></thead><tbody>' +
      SEED4.RECENT_TX.map(function (x) {
        var ind = SEED4.INDUSTRIES.filter(function (i) { return i.code === x.ind; })[0];
        return '<tr class="click" data-act="goTx" data-arg="' + e(x.id) + '"><td>' + e(x.id) + '</td><td>' + e(x.org) + '</td><td>' + e(ind ? ind.name : x.ind) + '</td><td>' + U.vnd(x.amount) + '</td><td>' + C.pill(x.status) + '</td><td>' + e(x.time) + '</td></tr>';
      }).join('') + '</tbody></table></section>' +
      '<section class="card" style="flex:1;min-width:0">' +
      '<h3>Cảnh báo</h3>' + SEED4.ALERTS.map(function (a) {
        return '<a class="banner ' + a.level + '" style="display:block;margin-bottom:8px;cursor:pointer" href="#/' + a.href + '">' + e(a.text) + '</a>';
      }).join('') +
      '<h3 style="margin-top:16px">Tác vụ nhanh</h3><div class="qa-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
      SEED4.QUICK_ACTIONS.map(function (q) { return '<a class="btn2" href="#/' + q[1] + '">' + e(q[0]) + (q[2] ? ' <b>' + q[2] + '</b>' : '') + '</a>'; }).join('') + '</div>' +
      '</section></div></div>';
  }
  Screens.TongQuan = {
    init: function () { return { tab: 'day' }; },
    render: renderTongQuan,
    act: {
      tqTab: function (arg) { App.local('TongQuan').tab = arg; App.render(); },
      goTx: function (arg) { App.go('TraCuu'); App.local('TraCuu').q = arg; }
    }
  };

  /* ========== DongTien ========== */
  function renderDongTien(ctx) {
    var cf = SEED4.CASHFLOW, per = ctx.l.period || 'today';
    var cover = cf.vault.bankTrust - cf.vault.userAvailable - cf.vault.suspense;
    return '<div class="page">' + C.header('Tổng quan đa ngành', 'Dòng tiền vào ra', 'CF', 'Theo dõi tiền vào, tiền ra và số dư tại từng tài khoản sổ cái',
      '<div class="seg">' + cf.periods.map(function (p) { return '<button type="button" class="' + (per === p[0] ? 'on' : '') + '" data-act="dtPeriod" data-arg="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div> ' +
      '<button type="button" class="btn" data-act="dtExport">Xuất Excel</button>') + C.toastHtml(ctx.ui.toast) +
      '<div class="grid-k">' +
      C.kpi('Số dư ví tin cậy (BANK_TRUST)', U.vnd(cf.vault.bankTrust), 'Tiền thực tại ngân hàng', { dark: true }) +
      C.kpi('Số dư khả dụng đối tác (USER_AVAILABLE)', U.vnd(cf.vault.userAvailable), 'Tổng ví các đối tác') +
      C.kpi('Tiền treo (SUSPENSE)', U.vnd(cf.vault.suspense), 'Chưa rõ chủ') +
      C.kpi('Chênh lệch bao phủ', U.vnd(cover), cover >= 0 ? 'Đủ bao phủ ví đối tác' : 'Thiếu bao phủ – cần xử lý', { color: cover >= 0 ? '#5EE4A8' : '#F58BA8' }) +
      '</div>' +
      '<div class="row" style="align-items:flex-start;gap:16px;margin-top:16px">' +
      '<section class="card" style="flex:1;min-width:0"><h3>Tiền vào</h3><table class="t"><tbody>' +
      cf.moneyIn.map(function (x) { return '<tr><td>' + e(x.label) + '<br><small style="color:var(--muted-2)">' + e(x.acc) + '</small></td><td style="text-align:right;color:#5EE4A8">+' + U.vnd(x.amount) + '</td></tr>'; }).join('') +
      '</tbody></table></section>' +
      '<section class="card" style="flex:1;min-width:0"><h3>Tiền ra</h3><table class="t"><tbody>' +
      cf.moneyOut.map(function (x) { return '<tr><td>' + e(x.label) + '<br><small style="color:var(--muted-2)">' + e(x.acc) + '</small></td><td style="text-align:right;color:#F58BA8">−' + U.vnd(x.amount) + '</td></tr>'; }).join('') +
      '</tbody></table></section></div>' +
      '<section class="card" style="margin-top:16px"><h3>Theo ngành</h3><table class="t"><thead><tr><th>Ngành</th><th>Dòng tiền</th><th>Tiền vào</th><th>Tiền ra</th><th>Ròng</th><th>Phí</th><th>Số dư ví</th></tr></thead><tbody>' +
      cf.byIndustry.map(function (x) {
        var ind = SEED4.INDUSTRIES.filter(function (i) { return i.code === x.ind; })[0];
        return '<tr><td>' + e(ind ? ind.name : x.ind) + '</td><td>' + C.pill(x.flow, 'info') + '</td><td>' + U.vnd(x.in) + '</td><td>' + U.vnd(x.out) + '</td><td>' + U.vnd(x.in - x.out) + '</td><td>' + U.vnd(x.fee) + '</td><td>' + (x.wallet ? U.vnd(x.wallet) : '—') + '</td></tr>';
      }).join('') + '</tbody></table></section>' +
      '<div class="row" style="align-items:flex-start;gap:16px;margin-top:16px">' +
      '<section class="card" style="flex:1;min-width:0"><h3>Đối soát cổng thanh toán</h3><table class="t"><thead><tr><th>Nhà cung cấp</th><th>Chu kỳ</th><th>Đã ghi sổ</th><th>Đã về thực tế</th></tr></thead><tbody>' +
      cf.settlement.map(function (x) { return '<tr><td>' + e(x.provider) + '</td><td>' + e(x.cycle) + '</td><td>' + U.vnd(x.booked) + '</td><td>' + U.vnd(x.settled) + (x.booked !== x.settled ? ' ' + C.pill('Lệch', 'warn') : '') + '</td></tr>'; }).join('') +
      '</tbody></table></section>' +
      '<section class="card" style="flex:1;min-width:0"><h3>Việc cần làm với dòng tiền</h3>' +
      cf.todo.map(function (x) { return '<a class="btn2" style="display:block;margin-bottom:8px" href="#/' + x.href + '"><b>' + e(x.t) + '</b><br><small style="color:var(--muted-2)">' + e(x.s) + '</small></a>'; }).join('') +
      '</section></div></div>';
  }
  Screens.DongTien = {
    init: function () { return { period: 'today' }; },
    render: renderDongTien,
    act: {
      dtPeriod: function (arg) { App.local('DongTien').period = arg; App.render(); },
      dtExport: function () { U.downloadCsv('DongTienVaoRa_' + U.now().replace(/[^\d]/g, '') + '.csv', ['Ngành', 'Dòng tiền', 'Tiền vào', 'Tiền ra', 'Ròng', 'Phí'], SEED4.CASHFLOW.byIndustry.map(function (x) { return [x.ind, x.flow, x.in, x.out, x.in - x.out, x.fee]; })); App.result({ ok: true, msg: 'Đã tạo DongTienVaoRa.csv' }); }
    }
  };

  /* ========== RutTien: liên kết trực tiếp vào luồng ChiTien hiện có, không tạo nghiệp vụ duyệt mới ========== */
  function renderRutTien(ctx) {
    var reqs = (ctx.d.withdrawRequests || []).filter(function (w) { return w.status === 'PENDING'; });
    return '<div class="page">' + C.header('Tổ chức, phí, duyệt', 'Yêu cầu rút tiền của tiệm', 'WDR', 'Đối tác yêu cầu rút số dư ví khả dụng (USER_AVAILABLE) về tài khoản ngân hàng') + C.toastHtml(ctx.ui.toast) +
      '<div class="grid-k">' + C.kpi('Đang chờ duyệt', reqs.length, U.vnd(reqs.reduce(function (s, x) { return s + x.amount; }, 0))) + '</div>' +
      '<section class="card" style="margin-top:16px"><table class="t"><thead><tr><th>Mã yêu cầu</th><th>Đối tác</th><th>Số tiền</th><th></th></tr></thead><tbody>' +
      (reqs.length ? reqs.map(function (x) {
        return '<tr><td>' + e(x.id) + '</td><td>' + e(x.org) + '</td><td>' + U.vnd(x.amount) + '</td><td><button type="button" class="btn" data-act="wdrApprove" data-arg="' + e(x.id) + '">Duyệt và tạo lệnh chi</button></td></tr>';
      }).join('') : C.emptyRow(4, 'Không còn yêu cầu nào đang chờ duyệt.')) +
      '</tbody></table></section></div>';
  }
  Screens.RutTien = {
    init: function () { return {}; },
    render: renderRutTien,
    act: {
      /* Chuyển sang màn Tiền chi (ChiTien) để lập lệnh chi theo đúng luồng duyệt đã có, không tự tạo nghiệp vụ duyệt riêng cho rút tiền */
      wdrApprove: function (arg) {
        Store.commit(function (d) {
          var w = (d.withdrawRequests || []).filter(function (x) { return x.id === arg; })[0];
          if (w) { w.status = 'ROUTED'; Store.audit(d, Auth.who(), 'Chuyển yêu cầu rút tiền sang lập lệnh chi', w.org + ' · ' + U.vnd(w.amount), w.id); }
        });
        App.go('ChiTien', true);
        App.result({ ok: true, msg: 'Đã chuyển yêu cầu sang Tiền chi để lập lệnh chi — nghiệp vụ duyệt rút tiền riêng chưa được PO xác nhận, xem docs/feature-coverage.md (X19).' });
      }
    }
  };

  /* ========== DuyetEkyc ========== */
  function renderDuyetEkyc(ctx) {
    var profs = (ctx.d.ekycProfiles || []).filter(function (p) { return p.status === 'Chờ duyệt'; });
    return '<div class="page">' + C.header('Đối tác kết nối', 'Duyệt xác minh eKYC', 'EKYC', 'Hồ sơ định danh điện tử của chủ tiệm, đối chiếu tự động trước khi duyệt thủ công') + C.toastHtml(ctx.ui.toast) +
      '<div class="grid-k">' + C.kpi('Chờ duyệt', profs.length, 'Đối chiếu tự động đã chạy') + '</div>' +
      '<section class="card" style="margin-top:16px"><table class="t"><thead><tr><th>Mã hồ sơ</th><th>Đối tác</th><th>Điểm khớp</th><th></th></tr></thead><tbody>' +
      (profs.length ? profs.map(function (x) {
        return '<tr><td>' + e(x.id) + '</td><td>' + e(x.org) + '</td><td>' + x.score + '%</td><td><button type="button" class="btn" data-act="ekycApprove" data-arg="' + e(x.id) + '">Duyệt</button> <button type="button" class="btn2" data-act="ekycReject" data-arg="' + e(x.id) + '">Từ chối</button></td></tr>';
      }).join('') : C.emptyRow(4, 'Không còn hồ sơ nào đang chờ duyệt.')) +
      '</tbody></table></section></div>';
  }
  Screens.DuyetEkyc = {
    init: function () { return {}; },
    render: renderDuyetEkyc,
    act: {
      ekycApprove: function (arg) { Store.commit(function (d) { var p = (d.ekycProfiles || []).filter(function (x) { return x.id === arg; })[0]; if (p) { p.status = 'Đã duyệt'; Store.audit(d, Auth.who(), 'Duyệt xác minh eKYC', p.org, p.id); } }); App.result({ ok: true, msg: 'Đã duyệt hồ sơ ' + arg + '.' }); },
      ekycReject: function (arg) { Store.commit(function (d) { var p = (d.ekycProfiles || []).filter(function (x) { return x.id === arg; })[0]; if (p) { p.status = 'Từ chối'; Store.audit(d, Auth.who(), 'Từ chối xác minh eKYC', p.org, p.id); } }); App.result({ ok: true, msg: 'Đã từ chối hồ sơ ' + arg + '.' }); }
    }
  };
})();
