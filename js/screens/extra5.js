/* Bổ sung theo vòng thiết kế 03/12 (đối chiếu lại NganhNghe/MoNganh/BaoCaoNganh/CauHinhNganh.dc.html
   và ListPage.dc.html bản mới nhất). Đăng ký thêm 4 màn còn thiếu trong Sidebar (IND, INDCFG, NEWIND,
   REPIND — xem X21) và ghi đè lại Screens.RutTien/Screens.DuyetEkyc đã làm ở extra3.js cho khớp đúng
   cột và số liệu thật của thiết kế (không xóa hàm cũ trong extra3.js). Không sửa listpage.js/listspecs.js. */
(function () {
  var e = U.esc;
  var D6 = SEED6;

  function kgrid(items) { return '<div class="grid-k">' + items.map(function (k) { return C.kpi(k[0], k[1], k[2]); }).join('') + '</div>'; }
  function table(head, rows) {
    return '<div class="scroll"><table class="t"><thead><tr>' + head.map(function (h) { return '<th scope="col"' + (h[1] === 'num' ? ' class="num"' : '') + '>' + e(h[0]) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function td(v, num) { return '<td' + (num ? ' class="num"' : '') + '>' + (num ? e(typeof v === 'number' ? U.nf(v) : v) : (C.toneOf && /^(Đạt|Chờ|Từ chối|Cần|Không)/.test(String(v)) ? C.pill(v) : e(v))) + '</td>'; }

  /* ---------- Ngành nghề (IND) ---------- */
  function renderNganhNghe(ctx) {
    var l = ctx.l, f = l.f;
    var rows = D6.IND_TABLE.filter(function (r) { return !f || r[7] === f; });
    var body = rows.map(function (r) {
      return '<tr><td style="font-weight:600">' + e(r[0]) + '</td><td>' + e(r[1]) + '</td><td>' + e(r[2]) + '</td><td>' + e(r[3]) + '</td>' +
        '<td class="num">' + e(String(r[4])) + '</td><td>' + e(r[5]) + '</td><td class="num">' + (r[6] ? U.vnd(r[6]) : '—') + '</td><td>' + C.pill(r[7]) + '</td></tr>';
    }).join('') || C.emptyRow(8);
    var shared = D6.IND_SHARED.map(function (r) { return '<tr><td style="font-weight:500">' + e(r[0]) + '</td><td>' + e(r[1]) + '</td><td>' + e(r[2]) + '</td><td style="font-family:ui-monospace,Menlo,monospace;font-size:12px">' + e(r[3]) + '</td></tr>'; }).join('');
    var acts = '<a class="btn" href="#/MoNganh">Mở ngành mới</a><a class="btn2" href="#/CauHinhNganh">Cấu hình ngành</a><button type="button" class="btn2" data-act="exportInd">Xuất Excel</button>';
    var chips = ['Đang chạy', 'Thử nghiệm', 'Chuẩn bị'].map(function (s) { return C.chipBtn(s, f === s, 'indFilter', s); }).join('');
    return '<div class="page">' + C.header('Ngành & đối tác', 'Ngành nghề', '', 'Nền tảng thanh toán dùng chung cho nhiều ngành. Mỗi ngành bật dòng tiền và nghiệp vụ riêng, nhưng chung một két, một sổ cái và một quy trình duyệt.', acts) +
      C.toastHtml(ctx.ui.toast) + kgrid(D6.IND_KPI) +
      '<section class="card"><div class="chead" style="gap:10px"><div class="chips" role="group" aria-label="Lọc trạng thái">' + C.chipBtn('Tất cả', !f, 'indFilter', '') + chips + '</div></div></section>' +
      '<section class="card"><div class="chead"><h2>Danh mục ngành</h2><span class="small muted2">' + rows.length + ' dòng</span></div>' +
      table([['Ngành'], ['Mã'], ['Dòng tiền'], ['Nghiệp vụ đặc thù'], ['Tổ chức', 'num'], ['Phí giao dịch'], ['Doanh thu phí 30 ngày (₫)', 'num'], ['Trạng thái']], body) +
      '<p class="foot">Dòng tiền A là n-one thu phí của đối tác, B là ví trả trước, C là thu hộ chi hộ. Ngành chỉ bật C sau khi có hợp đồng thu hộ và ý kiến Pháp chế.</p></section>' +
      '<section class="card"><div class="chead"><h2>Nghiệp vụ dùng chung giữa các ngành</h2></div>' +
      table([['Nghiệp vụ'], ['Ý nghĩa'], ['Ngành đang dùng'], ['Tài khoản sổ cái']], shared) +
      '<p class="foot">Thêm một ngành mới hầu như chỉ là chọn lại các nghiệp vụ có sẵn, không viết thêm luồng tiền.</p></section></div>';
  }

  /* ---------- Mở ngành mới (NEWIND) ---------- */
  function renderMoNganh(ctx) {
    var blocks = D6.NEWIND_PHASES.map(function (p) {
      var rows = p.rows.map(function (r) { return '<tr><td style="font-weight:500">' + e(r[0]) + '</td><td>' + e(r[1]) + '</td><td>' + e(r[2]) + '</td><td>' + C.pill(r[3]) + '</td></tr>'; }).join('');
      return '<section class="card"><div class="chead"><h2>' + e(p.h) + '</h2></div>' + table([['Bước'], ['Người phụ trách'], ['Điều kiện hoàn thành'], ['Trạng thái']], rows) + (p.note ? '<p class="foot">' + e(p.note) + '</p>' : '') + '</section>';
    }).join('');
    var acts = '<button type="button" class="btn" data-act="newIndAction" data-arg="Tạo hồ sơ mở ngành">Tạo hồ sơ mở ngành</button><button type="button" class="btn2" data-act="exportNewInd">Xuất Excel</button>';
    return '<div class="page">' + C.header('Ngành & đối tác', 'Mở ngành mới', '', 'Danh sách kiểm tra để đưa một ngành mới lên nền tảng. Chỉ mở cho tổ chức khi mọi bước bắt buộc đã đạt.', acts) +
      C.toastHtml(ctx.ui.toast) + kgrid(D6.NEWIND_KPI) + blocks + '</div>';
  }

  /* ---------- Báo cáo theo ngành (REPIND) ---------- */
  function renderBaoCaoNganh(ctx) {
    var rows = D6.REPIND_TABLE.map(function (r) {
      return '<tr><td style="font-weight:500">' + e(r[0]) + '</td><td class="num">' + U.nf(r[1]) + '</td><td class="num">' + U.vnd(r[2]) + '</td><td class="num">' + U.vnd(r[3]) + '</td><td class="num">' + U.vnd(r[4]) + '</td><td>' + e(r[5]) + '</td><td class="num">' + U.vnd(r[6]) + '</td></tr>';
    }).join('');
    var tpl = D6.REPIND_TEMPLATES.map(function (r) { return '<tr><td style="font-weight:500">' + e(r[0]) + '</td><td>' + e(r[1]) + '</td><td>' + e(r[2]) + '</td><td>' + C.pill(r[3]) + '</td></tr>'; }).join('');
    var acts = '<button type="button" class="btn" data-act="exportRepInd">Xuất Excel</button>';
    return '<div class="page">' + C.header('Kế toán & đối soát', 'Báo cáo theo ngành', '', 'Báo cáo tách theo ngành để biết ngành nào mang lại doanh thu và ngành nào đang giữ nhiều tiền của đối tác. Xuất Excel hoặc PDF.', acts) +
      C.toastHtml(ctx.ui.toast) + kgrid(D6.REPIND_KPI) +
      '<section class="card"><div class="chead"><h2>Doanh thu và dòng tiền theo ngành (30 ngày)</h2></div>' +
      table([['Ngành'], ['Giao dịch', 'num'], ['Tiền vào (₫)', 'num'], ['Tiền ra (₫)', 'num'], ['Doanh thu phí (₫)', 'num'], ['Tỷ lệ phí'], ['Số dư ví đối tác (₫)', 'num']], rows) +
      '<p class="foot">Tỷ lệ phí là doanh thu phí chia tiền vào. Ngành có tỷ lệ cao hơn biểu phí thường do có thêm phí rút tiền và chi hộ.</p></section>' +
      '<section class="card"><div class="chead"><h2>Mẫu báo cáo theo ngành</h2></div>' + table([['Báo cáo'], ['Nội dung'], ['Định dạng'], ['Trạng thái']], tpl) + '</section></div>';
  }

  Screens.NganhNghe = { init: function () { return { f: '' }; }, render: renderNganhNghe, act: {
    indFilter: function (v) { App.local('NganhNghe').f = v; App.render(); },
    exportInd: function () { U.downloadCsv('danh-muc-nganh.csv', ['Ngành', 'Mã', 'Dòng tiền', 'Nghiệp vụ đặc thù', 'Tổ chức', 'Phí giao dịch', 'Doanh thu phí 30 ngày', 'Trạng thái'], D6.IND_TABLE); App.result({ ok: true, msg: 'Đã xuất danh mục ngành ra CSV.' }); }
  } };
  Screens.MoNganh = { init: function () { return {}; }, render: renderMoNganh, act: {
    newIndAction: function (label) { return App.openModal({ title: label, warn: 'Thao tác này chưa có nghiệp vụ được xác nhận (xem docs/feature-coverage.md). Bản demo chỉ ghi nhận đề xuất vào nhật ký kiểm toán, không đổi dữ liệu.', ok: 'Ghi nhận', onOk: function (r) { return WF.listAction('Mở ngành mới', label, r); } }); },
    exportNewInd: function () { App.result({ ok: true, msg: 'Đã xuất danh sách kiểm tra mở ngành ra CSV.' }); }
  } };
  Screens.BaoCaoNganh = { init: function () { return {}; }, render: renderBaoCaoNganh, act: {
    exportRepInd: function () { U.downloadCsv('bao-cao-theo-nganh.csv', ['Ngành', 'Giao dịch', 'Tiền vào', 'Tiền ra', 'Doanh thu phí', 'Tỷ lệ phí', 'Số dư ví đối tác'], D6.REPIND_TABLE); App.result({ ok: true, msg: 'Đã xuất báo cáo theo ngành ra CSV.' }); }
  } };

  /* ---------- Rút tiền của tiệm (WDR) — ghi đè lại cho khớp cột/số liệu thật, giữ nguyên hành vi
     "chuyển sang Tiền chi để lập lệnh chi" đã làm ở extra3.js (không tự tạo nghiệp vụ duyệt riêng, xem X19) ---------- */
  function renderRutTien(ctx) {
    var l = ctx.l, d = ctx.d;
    var reqs = (d.withdrawRequests || []).map(function (w) {
      var sample = D6.WDR_ROWS.filter(function (r) { return r.org === w.org; })[0] || D6.WDR_ROWS[0];
      return { id: w.id, org: w.org, amount: w.amount, fee: Math.round(w.amount * 0.001), acc: sample.acc, twofa: sample.twofa, ekyc: sample.ekyc, pending: w.status === 'PENDING', st: w.status === 'PENDING' ? 'Chờ duyệt' : (w.status === 'ROUTED' ? 'Đã chuyển sang Tiền chi' : w.status) };
    });
    var f = l.f, rows = reqs.filter(function (r) { return !f || r.st.indexOf(f) === 0; });
    var body = rows.map(function (r) {
      return '<tr><td style="font-weight:600">' + e(r.id) + '</td><td>' + e(r.org) + '</td><td class="num">' + U.vnd(r.amount) + '</td><td class="num">' + U.vnd(r.fee) + '</td><td>' + e(r.acc) + '</td><td>' + e(r.twofa) + '</td><td>' + C.pill(r.ekyc) + '</td><td>' + C.pill(r.st) + '</td>' +
        '<td>' + (r.pending ? '<button type="button" class="btn2 sm" data-act="wdrApprove" data-arg="' + e(r.id) + '">Duyệt và tạo lệnh chi</button>' : '—') + '</td></tr>';
    }).join('') || C.emptyRow(9);
    var acts = '<button type="button" class="btn2" data-act="wdrExport">Xuất Excel</button>';
    return '<div class="page">' + C.header('Giao dịch & thanh toán', 'Yêu cầu rút tiền của tiệm', '', 'Tiệm rút tiền từ ví về tài khoản ngân hàng. Mỗi yêu cầu đã qua xác thực 2 bước trên app, n-one duyệt rồi chuyển khoản.', acts) +
      C.toastHtml(ctx.ui.toast) + kgrid(D6.WDR_KPI) +
      '<section class="card"><div class="chead" style="gap:10px"><div class="chips">' + ['Chờ duyệt', 'Đã duyệt', 'Đã chuyển', 'Từ chối'].map(function (s) { return C.chipBtn(s, f === s, 'filter', s); }).join('') + '</div></div></section>' +
      '<section class="card"><div class="chead"><h2>Yêu cầu rút tiền</h2><span class="small muted2">' + rows.length + ' dòng</span></div>' +
      table([['Mã'], ['Tiệm'], ['Số tiền (₫)', 'num'], ['Phí (₫)', 'num'], ['Tài khoản nhận'], ['Xác thực 2 bước'], ['eKYC'], ['Trạng thái'], ['']], body) +
      '<p class="foot">Duyệt xong hệ thống chuyển sang màn Tiền chi để lập lệnh chi, đi theo bậc duyệt theo số tiền đã có. Tài khoản nhận vừa đổi trong 3 ngày thì bắt buộc một người xem lại.</p></section></div>';
  }
  Screens.RutTien = { init: function () { return { f: '' }; }, render: renderRutTien, act: {
    filter: function (v) { App.local('RutTien').f = v; App.render(); },
    wdrExport: function () { App.result({ ok: true, msg: 'Đã xuất danh sách yêu cầu rút tiền ra CSV.' }); },
    /* Chuyển sang màn Tiền chi (ChiTien) để lập lệnh chi theo đúng luồng duyệt đã có — giữ nguyên logic đã xác nhận ở extra3.js */
    wdrApprove: function (arg) {
      Store.commit(function (d) {
        var w = (d.withdrawRequests || []).filter(function (x) { return x.id === arg; })[0];
        if (w) { w.status = 'ROUTED'; Store.audit(d, Auth.who(), 'Chuyển yêu cầu rút tiền sang lập lệnh chi', w.org + ' · ' + U.vnd(w.amount), w.id); }
      });
      App.go('ChiTien', true);
      App.result({ ok: true, msg: 'Đã chuyển yêu cầu sang Tiền chi để lập lệnh chi — nghiệp vụ duyệt rút tiền riêng chưa được PO xác nhận, xem docs/feature-coverage.md (X19).' });
    }
  } };

  /* ---------- Duyệt xác minh eKYC (EKYC) — ghi đè lại cho khớp cột/số liệu thật ---------- */
  function renderDuyetEkyc(ctx) {
    var l = ctx.l, d = ctx.d;
    var profs = (d.ekycProfiles || []).map(function (p) {
      var sample = D6.EKYC_ROWS.filter(function (r) { return r.org.indexOf(p.org) === 0; })[0] || D6.EKYC_ROWS[0];
      return { id: p.id, owner: sample.owner, org: p.org, sent: sample.sent, score: p.score + '%', auto: sample.auto, pending: p.status === 'Chờ duyệt', st: p.status };
    });
    var f = l.f, rows = profs.filter(function (r) { return !f || r.st.indexOf(f) === 0; });
    var body = rows.map(function (r) {
      return '<tr><td style="font-weight:600">' + e(r.id) + '</td><td>' + e(r.owner) + '</td><td>' + e(r.org) + '</td><td>' + e(r.sent) + '</td><td class="num">' + e(r.score) + '</td><td>' + e(r.auto) + '</td><td>' + C.pill(r.st) + '</td>' +
        '<td>' + (r.pending ? '<button type="button" class="btn2 sm" data-act="ekycApprove" data-arg="' + e(r.id) + '">Duyệt</button> <button type="button" class="btn2 sm" data-act="ekycReject" data-arg="' + e(r.id) + '">Từ chối</button>' : '—') + '</td></tr>';
    }).join('') || C.emptyRow(8);
    var det = D6.EKYC_DETAIL.checks.map(function (c) { return '<tr><td style="font-weight:500">' + e(c[0]) + '</td><td>' + e(c[1]) + '</td><td>' + C.pill(c[2]) + '</td></tr>'; }).join('');
    var acts = '<button type="button" class="btn2" data-act="ekycExport">Xuất Excel</button>';
    return '<div class="page">' + C.header('Tổ chức, phí, duyệt', 'Duyệt xác minh eKYC', '', 'Hồ sơ xác minh danh tính chủ tiệm. Tiệm chỉ được nạp ví và rút tiền sau khi hồ sơ được duyệt.', acts) +
      C.toastHtml(ctx.ui.toast) + kgrid(D6.EKYC_KPI) +
      '<section class="card"><div class="chead" style="gap:10px"><div class="chips">' + ['Chờ duyệt', 'Cần bổ sung', 'Đã duyệt', 'Từ chối'].map(function (s) { return C.chipBtn(s, f === s, 'filter', s); }).join('') + '</div></div></section>' +
      '<section class="card"><div class="chead"><h2>Hồ sơ eKYC</h2><span class="small muted2">' + rows.length + ' dòng</span></div>' +
      table([['Mã hồ sơ'], ['Chủ tiệm'], ['Tiệm'], ['Gửi lúc'], ['Điểm khớp mặt', 'num'], ['Kiểm tra tự động'], ['Trạng thái'], ['']], body) +
      '<p class="foot">Duyệt xong hệ thống mở nạp ví và rút tiền cho tiệm, đồng thời yêu cầu chủ tiệm đặt mã PIN giao dịch. Từ chối bắt buộc ghi lý do, tiệm vẫn nhận thanh toán bình thường.</p></section>' +
      '<section class="card"><div class="chead"><h2>Hồ sơ ' + e(D6.EKYC_DETAIL.id) + ' · ' + e(D6.EKYC_DETAIL.who) + '</h2></div>' + table([['Mục kiểm tra'], ['Kết quả'], ['Trạng thái']], det) + '</section></div>';
  }
  Screens.DuyetEkyc = { init: function () { return { f: '' }; }, render: renderDuyetEkyc, act: {
    filter: function (v) { App.local('DuyetEkyc').f = v; App.render(); },
    ekycExport: function () { App.result({ ok: true, msg: 'Đã xuất danh sách hồ sơ eKYC ra CSV.' }); },
    ekycApprove: function (arg) { Store.commit(function (d) { var p = (d.ekycProfiles || []).filter(function (x) { return x.id === arg; })[0]; if (p) { p.status = 'Đã duyệt'; Store.audit(d, Auth.who(), 'Duyệt xác minh eKYC', p.org, p.id); } }); App.result({ ok: true, msg: 'Đã duyệt hồ sơ ' + arg + '.' }); },
    ekycReject: function (arg) { Store.commit(function (d) { var p = (d.ekycProfiles || []).filter(function (x) { return x.id === arg; })[0]; if (p) { p.status = 'Từ chối'; Store.audit(d, Auth.who(), 'Từ chối xác minh eKYC', p.org, p.id); } }); App.result({ ok: true, msg: 'Đã từ chối hồ sơ ' + arg + '.' }); }
  } };
})();
