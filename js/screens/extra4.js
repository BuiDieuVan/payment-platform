/* Thiết kế mới nhất của Tổng quan: "Nền tảng thanh toán đa ngành nghề" (thương hiệu n-one), giao diện sáng,
   mô hình Merchant – Store. Đây là bản vẽ lại Screens.TongQuan (đăng ký sau, ghi đè con trỏ trong Screens,
   KHÔNG xóa hay sửa hàm renderTongQuan cũ trong extra3.js) vì nội dung đổi hẳn quy mô dữ liệu
   (Merchant/Store) khác với bản trước (industry-only). Xem docs/feature-coverage.md mục X21. */
(function () {
  var e = U.esc;

  function iconSpan(bg, fg, path, sz) {
    sz = sz || 40;
    return '<span style="width:' + sz + 'px;height:' + sz + 'px;border-radius:' + Math.round(sz * 0.28) + 'px;flex-shrink:0;background:' + bg + ';color:' + fg + ';display:flex;align-items:center;justify-content:center">' +
      '<svg width="' + Math.round(sz * 0.5) + '" height="' + Math.round(sz * 0.5) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"></path></svg></span>';
  }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  function buildChart(metricIdx) {
    var MET = SEED5.METRICS, d = MET[metricIdx], vals = d.vals, n = vals.length;
    var mx = Math.max.apply(null, vals), steps = [50, 100, 200, 500, 1000, 2000, 2500], step = 2500, i;
    for (i = 0; i < steps.length; i++) { if (steps[i] * 6 >= mx * 1.02) { step = steps[i]; break; } }
    var top = step * 6, W = 720, H = 220, pad = 10;
    var pts = vals.map(function (v, k) { return [Math.round(pad + k * (W - 2 * pad) / (n - 1)), Math.round(H - (v / top) * H)]; });
    var line = pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
    var area = pts[0][0] + ',' + H + ' ' + line + ' ' + pts[n - 1][0] + ',' + H;
    var grid = [], yl = [];
    for (i = 0; i <= 6; i++) { grid.push(Math.round(i * H / 6)); yl.push(fmt(top - i * step)); }
    var lp = pts[n - 1];
    return { d: d, pts: pts, line: line, area: area, grid: grid, yl: yl, lpx: lp[0], lpy: lp[1], W: W, H: H };
  }

  function renderTongQuanN1(ctx) {
    var m = ctx.l.m || 0, ch = buildChart(m);
    var tot = SEED5.SEG.reduce(function (a, s) { return a + s[1]; }, 0), off = 0;
    var donutArcs = SEED5.SEG.map(function (s) {
      var len = s[1] / tot * 100, o = off; off += len;
      return '<circle cx="21" cy="21" r="15.915" fill="none" stroke="' + s[2] + '" stroke-width="6" stroke-dasharray="' + len.toFixed(2) + ' ' + (100 - len).toFixed(2) + '" stroke-dashoffset="' + (100 - o).toFixed(2) + '" transform="rotate(-90 21 21)"></circle>';
    }).join('');
    var legend = SEED5.SEG.map(function (s) {
      return '<div style="display:flex;align-items:center;gap:8px;font-size:12px"><span style="width:9px;height:9px;border-radius:2px;flex-shrink:0;background:' + s[2] + '"></span><span style="flex:1;color:#3E4F73">' + e(s[0]) + '</span><span style="font-weight:600;font-variant-numeric:tabular-nums">' + s[1].toFixed(1).replace('.', ',') + '%</span></div>';
    }).join('');

    var kpis = SEED5.KPIS.map(function (k) {
      return '<div class="n1-card" style="padding:14px 16px;display:flex;gap:12px;align-items:flex-start">' + iconSpan(k.bg, k.fg, k.path, 48) +
        '<span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span style="font-size:12.5px;color:#3E4F73">' + e(k.l) + '</span>' +
        '<span style="font-size:24px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.15">' + e(k.v) + '</span>' +
        '<span style="font-size:12px;color:#15915A;font-weight:600">▲ ' + k.d + ' <span style="color:#5F6F8F;font-weight:400">so với kỳ trước</span></span></span></div>';
    }).join('');

    var tabs = SEED5.METRICS.map(function (t, k) {
      var on = m === k;
      return '<button type="button" data-act="tq1Tab" data-arg="' + k + '" aria-pressed="' + on + '" style="height:30px;padding:0 11px;border:0;border-radius:6px;font:inherit;font-size:12px;cursor:pointer;white-space:nowrap;' +
        (on ? 'background:#1F6BFF;color:#FFFFFF;font-weight:600' : 'background:transparent;color:#3E4F73') + '">' + e(t.tab) + '</button>';
    }).join('');

    var featured = SEED5.FEAT.map(function (f) {
      return '<a class="click" data-act="goRoute" data-arg="NganhNghe" style="display:flex;flex-direction:column;border-radius:12px;overflow:hidden;border:1px solid #DDE5F3;background:#FFFFFF;text-decoration:none;color:#0F1E45;box-shadow:0 3px 10px rgba(31,70,140,.06);cursor:pointer">' +
        '<div style="height:70px;background:' + f.grad + ';display:flex;align-items:center;justify-content:center">' + iconSpan('rgba(255,255,255,.85)', f.fg, f.path, 40) + '</div>' +
        '<div style="padding:9px 10px;display:flex;flex-direction:column;gap:2px"><span style="font-size:12.5px;font-weight:600">' + e(f.name) + '</span><span style="font-size:13px;font-weight:700;font-variant-numeric:tabular-nums">' + e(f.v) + '</span><span style="font-size:12px;color:#15915A;font-weight:600">▲ ' + f.d + '</span></div></a>';
    }).join('');

    var actions = SEED5.ACTIONS.map(function (a) {
      return '<a class="click" data-act="goRoute" data-arg="' + e(a.href) + '" style="display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;padding:12px 4px;border-radius:12px;border:1px solid #E6ECF7;background:#F8FAFE;text-decoration:none;color:#0F1E45;text-align:center;cursor:pointer">' +
        iconSpan('#E6F0FF', '#1F6BFF', a.path, 38) + '<span style="font-size:12px;font-weight:500;line-height:1.3">' + e(a.label) + '</span></a>';
    }).join('');

    var txRows = SEED5.TXNS.map(function (t) {
      return '<tr><td style="color:#5F6F8F">' + t.i + '</td><td style="color:#3E4F73">' + e(t.time) + '</td><td><a class="click" data-act="goTx1" data-arg="' + e(t.id) + '" style="font-family:ui-monospace,Menlo,monospace;font-size:12px;font-weight:600;text-decoration:none;cursor:pointer">' + e(t.id) + '</a></td>' +
        '<td style="font-weight:600">' + e(t.m) + '</td><td style="color:#3E4F73">' + e(t.store) + '</td><td style="color:#3E4F73">' + e(t.ind) + '</td><td style="color:#3E4F73">' + e(t.pm) + '</td>' +
        '<td class="num" style="font-weight:600;text-align:right">' + e(t.amt) + '</td><td><span style="display:inline-flex;align-items:center;gap:5px;background:#E3F6EC;color:#15915A;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600"><span style="width:6px;height:6px;border-radius:3px;background:#15915A"></span>' + e(t.st) + '</span></td></tr>';
    }).join('');

    var alerts = SEED5.ALERTS.map(function (a) {
      return '<a class="click" data-act="goRoute" data-arg="' + e(a.href) + '" style="display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:10px;background:#F8FAFE;border:1px solid #E6ECF7;text-decoration:none;color:#0F1E45;cursor:pointer">' +
        iconSpan(a.bg, a.fg, a.path, 32) + '<span style="flex:1;font-size:13px;line-height:1.4">' + e(a.t) + '</span><span style="font-size:11px;color:#5F6F8F;white-space:nowrap">' + e(a.ago) + '</span></a>';
    }).join('');

    var scope = SEED5.SCOPE.map(function (s) {
      return '<div style="background:#FFFFFF;border:1px solid #DDE5F3;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:3px;box-shadow:0 4px 12px rgba(31,70,140,.08)">' +
        iconSpan('#E6F0FF', '#1F6BFF', s.path, 28) + '<span style="font-size:19px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.1">' + e(s.v) + '</span><span style="font-size:12px;color:#3E4F73">' + e(s.l) + '</span></div>';
    }).join('');

    return '<div class="n1-scope page" style="background:radial-gradient(90% 45% at 92% 0%,#DCE8FF 0%,#EEF3FB 60%);margin:-24px;padding:24px;color:#0F1E45">' +
      '<style>.n1-scope .n1-card{background:#FFFFFF;border:1px solid #DDE5F3;border-radius:14px;box-shadow:0 4px 14px rgba(31,70,140,.07)}' +
      '.n1-scope table{border-collapse:collapse;width:100%;font-size:12.5px}.n1-scope th{text-align:left;font-weight:600;color:#5F6F8F;font-size:12px;padding:9px 12px;background:#F3F6FC;white-space:nowrap}' +
      '.n1-scope td{padding:10px 12px;border-bottom:1px solid #E6ECF7;color:#0F1E45}.n1-scope a{color:#1F6BFF}</style>' +
      C.toastHtml(ctx.ui.toast) +
      '<div style="max-width:1280px;margin:0 auto;display:flex;flex-direction:column;gap:16px">' +
      '<header style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px">' +
      '<div style="display:flex;flex-direction:column;gap:4px;min-width:0"><h1 style="margin:0;font-size:26px;font-weight:700;letter-spacing:-.01em">Nền tảng thanh toán đa ngành nghề</h1>' +
      '<span style="font-size:13px;color:#3E4F73">Quản lý tập trung Merchant – Store – Giao dịch – Dòng tiền – Đối soát – Thanh toán an toàn, minh bạch, mở rộng</span></div></header>' +

      '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:stretch">' +
      '<div style="flex:3 1 640px;min-width:0;display:flex;flex-direction:column;gap:16px">' +
      '<section aria-label="Chỉ số chính" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px">' + kpis + '</section>' +

      '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:stretch">' +
      '<section class="n1-card" style="flex:3 1 400px;min-width:0;padding:16px 18px;display:flex;flex-direction:column;gap:10px">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px"><h2 style="margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px"><span style="width:4px;height:16px;border-radius:2px;background:#1F6BFF"></span>Tình hình giao dịch &amp; dòng tiền</h2>' +
      '<div role="group" aria-label="Chỉ số hiển thị" style="display:flex;gap:2px;background:#F3F6FC;border-radius:8px;padding:3px">' + tabs + '</div></div>' +
      '<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><span style="font-size:26px;font-weight:700;font-variant-numeric:tabular-nums">' + e(ch.d.total) + '</span><span style="font-size:13px;color:#15915A;font-weight:600">▲ ' + ch.d.delta + ' <span style="color:#5F6F8F;font-weight:400">so với kỳ trước</span></span></div>' +
      '<div style="display:flex;gap:8px">' +
      '<div style="display:flex;flex-direction:column;justify-content:space-between;height:220px;font-size:11px;color:#5F6F8F;text-align:right;font-variant-numeric:tabular-nums;flex-shrink:0;width:40px;box-sizing:border-box">' + ch.yl.map(function (y) { return '<span>' + y + '</span>'; }).join('') + '</div>' +
      '<div style="flex:1;min-width:0"><div style="position:relative;height:220px">' +
      '<svg viewBox="0 0 720 220" width="100%" height="220" preserveAspectRatio="none" role="img" aria-label="Biểu đồ ' + e(ch.d.name) + ' theo tháng">' +
      '<defs><linearGradient id="n1g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F6BFF" stop-opacity="0.28"></stop><stop offset="1" stop-color="#1F6BFF" stop-opacity="0"></stop></linearGradient></defs>' +
      ch.grid.map(function (g) { return '<line x1="0" y1="' + g + '" x2="720" y2="' + g + '" stroke="#E6ECF7" stroke-width="1"></line>'; }).join('') +
      '<polygon points="' + ch.area + '" fill="url(#n1g1)"></polygon>' +
      '<polyline points="' + ch.line + '" fill="none" stroke="#1F6BFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></polyline>' +
      ch.pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#FFFFFF" stroke="#1F6BFF" stroke-width="2"></circle>'; }).join('') +
      '</svg><span style="position:absolute;left:' + (ch.lpx / ch.W * 100).toFixed(1) + '%;top:' + (ch.lpy / ch.H * 100).toFixed(1) + '%;transform:translate(-100%,-170%);background:#FFFFFF;border:1px solid #BBD3FF;color:#1F6BFF;font-size:12px;font-weight:700;padding:4px 9px;border-radius:6px;white-space:nowrap;box-shadow:0 4px 10px rgba(31,70,140,.12)">' + e(ch.d.last) + '</span></div>' +
      '<div style="display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:#5F6F8F">' + SEED5.MONTH_LABELS.map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div></div></div></section>' +

      '<section class="n1-card" style="flex:2 1 300px;min-width:0;padding:16px 18px;display:flex;flex-direction:column;gap:12px">' +
      '<h2 style="margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px"><span style="width:4px;height:16px;border-radius:2px;background:#1F6BFF"></span>Cơ cấu giao dịch theo ngành nghề</h2>' +
      '<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><div style="position:relative;width:140px;height:140px;flex-shrink:0">' +
      '<svg viewBox="0 0 42 42" width="140" height="140" role="img" aria-label="Tỷ trọng giao dịch theo ngành"><circle cx="21" cy="21" r="15.915" fill="none" stroke="#F3F6FC" stroke-width="6"></circle>' + donutArcs + '</svg>' +
      '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><span style="font-size:15px;font-weight:700;font-variant-numeric:tabular-nums">12.840,75</span><span style="font-size:11px;color:#5F6F8F">tỷ đồng</span></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:6px;flex:1;min-width:140px">' + legend + '</div></div></section></div></div>' +

      '<aside class="n1-card" style="flex:1 1 290px;min-width:0;padding:16px 18px;display:flex;flex-direction:column;gap:10px;overflow:hidden;background:linear-gradient(180deg,#FFFFFF 0%,#F3F8FF 100%)">' +
      '<h2 style="margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px"><span style="width:4px;height:16px;border-radius:2px;background:#1F6BFF"></span>Phạm vi hoạt động</h2>' +
      '<div style="display:flex;gap:8px;align-items:stretch;flex:1"><div style="flex:1;min-width:0;display:flex;align-items:center;justify-content:center">' +
      '<img src="img/map-vietnam.webp" alt="Bản đồ phạm vi hoạt động trên cả nước, kèm quần đảo Hoàng Sa và Trường Sa" style="display:block;width:100%;height:auto;max-height:480px;object-fit:contain"></div>' +
      '<div style="width:118px;flex-shrink:0;display:flex;flex-direction:column;justify-content:center;gap:12px">' + scope + '</div></div></aside></div>' +

      '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:stretch">' +
      '<section class="n1-card" style="flex:3 1 640px;min-width:0;padding:16px 18px;display:flex;flex-direction:column;gap:12px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px"><span style="width:4px;height:16px;border-radius:2px;background:#1F6BFF"></span>Hiệu quả theo ngành nghề</h2>' +
      '<a class="click" data-act="goRoute" data-arg="NganhNghe" style="font-size:13px;font-weight:600;text-decoration:none;cursor:pointer">Xem chi tiết →</a></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:10px">' + featured + '</div></section>' +

      '<section class="n1-card" style="flex:2 1 320px;min-width:0;padding:16px 18px;display:flex;flex-direction:column;gap:12px">' +
      '<h2 style="margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px"><span style="width:4px;height:16px;border-radius:2px;background:#1F6BFF"></span>Thao tác nhanh</h2>' +
      '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px">' + actions + '</div></section></div>' +

      '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">' +
      '<section class="n1-card" style="flex:3 1 640px;min-width:0;overflow:hidden">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;gap:10px"><h2 style="margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px"><span style="width:4px;height:16px;border-radius:2px;background:#1F6BFF"></span>Giao dịch gần đây</h2>' +
      '<a class="click" data-act="goRoute" data-arg="TraCuu" style="font-size:13px;font-weight:600;text-decoration:none;cursor:pointer">Xem tất cả →</a></div>' +
      '<div style="overflow-x:auto"><table><thead><tr><th style="width:32px">#</th><th>Thời gian</th><th>Mã giao dịch</th><th>Merchant</th><th>Store</th><th>Ngành nghề</th><th>Phương thức</th><th class="num">Giá trị</th><th>Trạng thái</th></tr></thead><tbody>' + txRows + '</tbody></table></div></section>' +

      '<section class="n1-card" style="flex:2 1 320px;min-width:0;padding:14px 18px 16px;display:flex;flex-direction:column;gap:10px">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0;font-size:16px;font-weight:700;display:flex;align-items:center;gap:8px"><span style="width:4px;height:16px;border-radius:2px;background:#1F6BFF"></span>Cảnh báo &amp; Thông báo</h2><a class="click" data-act="goRoute" data-arg="CanhBao" style="font-size:13px;font-weight:600;text-decoration:none;cursor:pointer">Xem tất cả →</a></div>' +
      alerts + '</section></div>' +

      '<p style="margin:0;font-size:12px;color:#5F6F8F">Dữ liệu minh họa. Mọi con số truy ngược được về sổ cái và màn chi tiết tương ứng.</p>' +
      '</div></div>';
  }

  /* Ghi đè con trỏ Screens.TongQuan sang bản thiết kế mới nhất; hàm renderTongQuan cũ trong extra3.js vẫn còn nguyên, không xóa. */
  Screens.TongQuan = {
    init: function () { return { m: 0 }; },
    render: renderTongQuanN1,
    act: {
      tq1Tab: function (arg) { App.local('TongQuan').m = parseInt(arg, 10) || 0; App.render(); },
      goRoute: function (arg) { if (Screens[arg]) { App.go(arg); } else { App.result({ ok: false, msg: 'Màn "' + arg + '" chưa có trong prototype — xem docs/feature-coverage.md (X21).' }); } },
      goTx1: function (arg) { if (Screens.TraCuu) { App.go('TraCuu'); App.local('TraCuu').q = arg; } }
    }
  };
})();
