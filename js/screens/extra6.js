/* Cấu hình ngành (CauHinhNganh) — chuyển thể từ CauHinhNganh.dc.html (đối chiếu lại 03/12, sha 9418d...
   không, sha thật: cf24c0... xem feature-coverage X21). Giữ nguyên dữ liệu 12 ngành, 2 bảng tra cứu
   (FLOW, FEAT), 4 tab, logic bật/tắt dòng tiền và nghiệp vụ, và hành vi "Gửi duyệt" chỉ hiện thông báo,
   không đổi dữ liệu thật — đúng như bản thiết kế gốc (nút Lưu không ghi dữ liệu ngành, chỉ xóa nháp và
   báo đã gửi Hàng chờ duyệt). File độc lập, không sửa extra5.js/seed6.js. */
(function () {
  var e = U.esc;
  var D = SEED6.CAUHINH, FLOW = SEED6.FLOW, FEAT = SEED6.FEAT;

  function renderCauHinhNganh(ctx) {
    var l = ctx.l, cur = l.sel || 'CD', tab = l.tab || 'flow';
    var row = D.filter(function (r) { return r[0] === cur; })[0] || D[0];
    var dr = l.draft[cur] || {};
    var flows = dr.flows !== undefined ? dr.flows : row[4];
    var feats = dr.feats !== undefined ? dr.feats : row[5];
    var dirtyNow = !!l.draft[cur];
    var ST_C = SEED6.ST_COLOR;

    var nav = D.map(function (r) {
      var on = r[0] === cur, c = ST_C[r[2]];
      return '<button type="button" data-act="indPick" data-arg="' + e(r[0]) + '" aria-pressed="' + (on ? 'true' : 'false') + '" style="display:flex;align-items:center;gap:10px;min-height:54px;padding:8px 12px;border:0;border-radius:8px;font:inherit;cursor:pointer;width:100%;text-align:left;' + (on ? 'background:#1F6BFF;color:#FFFFFF' : 'background:transparent;color:#0F1E45') + '">' +
        '<span style="display:flex;flex-direction:column;gap:2px;flex:1;min-width:0"><span style="font-weight:600;font-size:14px">' + e(r[1]) + '</span><span style="font-size:12px;color:' + (on ? '#3E4F73' : '#5F6F8F') + '">' + (r[3] > 0 ? r[3] + ' tổ chức · ' + r[4].split('').join('+') : 'Chưa mở · ' + r[4].split('').join('+')) + '</span></span>' +
        '<span style="width:8px;height:8px;border-radius:4px;flex-shrink:0;background:' + c[1] + '"></span></button>';
    }).join('');

    var c0 = ST_C[row[2]];
    var tabs = [['flow', 'Dòng tiền & nghiệp vụ'], ['fee', 'Phí & hạn mức'], ['acc', 'Sổ cái & hóa đơn'], ['kyb', 'Hồ sơ & duyệt']].map(function (t) {
      var on = tab === t[0];
      return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-act="indTab" data-arg="' + t[0] + '" style="height:42px;padding:0 14px;border:0;border-bottom:2px solid ' + (on ? '#1F6BFF' : 'transparent') + ';background:transparent;color:' + (on ? '#0F1E45' : '#5F6F8F') + ';font:inherit;font-size:14px;font-weight:' + (on ? '600' : '400') + ';cursor:pointer">' + e(t[1]) + '</button>';
    }).join('');

    var body = '';
    if (tab === 'flow') {
      var flowRows = ['A', 'B', 'C'].map(function (k) {
        var on = flows.indexOf(k) > -1, f = FLOW[k];
        return '<label style="display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:10px;cursor:pointer;border:' + (on ? '2px solid #1F6BFF;background:#F3F6FC' : '1px solid #DDE5F3;background:#FFFFFF') + '">' +
          '<input type="checkbox" ' + (on ? 'checked' : '') + ' data-act="indFlowToggle" data-arg="' + k + '" style="width:20px;height:20px;margin:2px 0 0;accent-color:#1F6BFF;flex-shrink:0">' +
          '<span style="display:flex;flex-direction:column;gap:3px;flex:1"><span style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="font-size:14px;font-weight:600">' + e(f[0]) + '</span><span style="background:#F3F6FC;color:#3E4F73;border-radius:6px;padding:1px 7px;font-size:11px;font-weight:600">' + e(f[1]) + '</span></span>' +
          '<span style="font-size:12px;color:#5F6F8F;line-height:1.5">' + e(f[2]) + '</span><span style="font-size:12px;color:#1F6BFF;font-weight:500">' + e(f[3]) + '</span></span></label>';
      }).join('');
      var featItems = Object.keys(FEAT).map(function (k) {
        var on = feats.indexOf(k) > -1, f = FEAT[k];
        return '<label style="display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:10px;cursor:pointer;border:' + (on ? '2px solid #1F6BFF;background:#F3F6FC' : '1px solid #DDE5F3;background:#FFFFFF') + '">' +
          '<input type="checkbox" ' + (on ? 'checked' : '') + ' data-act="indFeatToggle" data-arg="' + k + '" style="width:18px;height:18px;margin:1px 0 0;accent-color:#1F6BFF;flex-shrink:0">' +
          '<span style="display:flex;flex-direction:column;gap:2px"><span style="font-size:13px;font-weight:600">' + e(f[0]) + '</span><span style="font-size:12px;color:#5F6F8F;line-height:1.45">' + e(f[1]) + '</span></span></label>';
      }).join('');
      body = '<div style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0;font-size:14px;font-weight:600">Dòng tiền được bật</h3><span style="font-size:13px;color:#5F6F8F">Quyết định ngành này được dùng những loại giao dịch nào trên nền tảng.</span></div>' +
        flowRows + '<div style="display:flex;flex-direction:column;gap:8px;border-top:1px solid #F3F6FC;padding-top:16px"><h3 style="margin:0;font-size:14px;font-weight:600">Nghiệp vụ đặc thù của ngành</h3><span style="font-size:13px;color:#5F6F8F">Bật thêm bước xử lý tiền mà ngành này cần.</span></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px">' + featItems + '</div>';
    } else if (tab === 'fee') {
      var feeFields = [['Phí giao dịch', row[7], 'Tính trên số tiền khách trả'], ['Phí tối thiểu (₫)', row[8], 'Áp khi phí tính ra nhỏ hơn'],
        ['Hạn mức mỗi giao dịch (₫)', row[9], 'Vượt thì từ chối tại cổng'], ['Hạn mức ngày của một tổ chức (₫)', row[10], 'Tính theo tổng tiền vào'],
        ['Chu kỳ chi trả đối tác', row[6], 'Khi nào tiền thu hộ được trả về'], ['Bậc duyệt chi áp dụng', 'Theo cấu hình chung', 'Xem Cấu hình hệ thống']];
      var feeFieldsHtml = feeFields.map(function (f) {
        return '<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:500">' + e(f[0]) +
          '<input type="text" value="' + e(f[1]) + '" data-act="indDirty" style="height:44px;border:1px solid #C5D2EA;border-radius:8px;padding:0 12px;font:inherit;font-size:14px;color:#0F1E45">' +
          '<span style="font-size:12px;color:#5F6F8F;font-weight:400">' + e(f[2]) + '</span></label>';
      }).join('');
      var feeRows = [['Khách cuối trả qua cổng thanh toán', row[7], row[8], 'Đối tác']];
      if (flows.indexOf('B') > -1) feeRows.push(['Nạp ví', 'Miễn phí', '0', '—']);
      if (flows.indexOf('B') > -1 || flows.indexOf('C') > -1) feeRows.push(['Rút tiền về ngân hàng', '0,1%', '5.500', 'Đối tác']);
      if (flows.indexOf('C') > -1) feeRows.push(['Chi hộ theo bảng kê', '0,05%', '5.500', 'Đối tác']);
      feeRows.push(['Hoàn tiền cho khách', 'Miễn phí', '0', '—']);
      var feeRowsHtml = feeRows.map(function (r) { return '<tr><td style="font-weight:500">' + e(r[0]) + '</td><td>' + e(r[1]) + '</td><td class="num">' + e(r[2]) + '</td><td style="color:#3E4F73">' + e(r[3]) + '</td></tr>'; }).join('');
      body = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px">' + feeFieldsHtml + '</div>' +
        '<div style="border:1px solid #DDE5F3;border-radius:10px;overflow:hidden"><table class="t"><thead><tr><th>Loại giao dịch</th><th>Phí</th><th class="num">Tối thiểu (₫)</th><th>Bên trả phí</th></tr></thead><tbody>' + feeRowsHtml + '</tbody></table></div>' +
        '<span style="font-size:12px;color:#5F6F8F;line-height:1.5">Sửa biểu phí phải qua Hàng chờ duyệt, người đề xuất khác người duyệt. Biểu phí chung của mọi ngành xem ở Cấu hình phí.</span>';
    } else if (tab === 'acc') {
      var acc = [['BANK_TRUST', 'Két chung, tiền thật của nền tảng', 'Mọi dòng tiền vào và ra']];
      if (flows.indexOf('C') > -1) acc.push(['PROVIDER_CLEARING', 'Phải thu từ cổng thanh toán', 'Khách cuối trả tiền, chờ settlement']);
      if (flows.indexOf('B') > -1 || flows.indexOf('C') > -1) acc.push(['USER_AVAILABLE', 'Số dư ví của tổ chức trong ngành', 'Nạp ví, thu hộ xong, rút tiền']);
      if (feats.indexOf('escrow') > -1 || feats.indexOf('deposit') > -1) acc.push(['USER_LOCKED', 'Tiền giữ lại: cọc hoặc chờ hoàn tất', 'Bật đặt cọc hoặc giữ tiền']);
      if (flows.indexOf('A') > -1) { acc.push(['FEE_REVENUE', 'Doanh thu phí giao dịch của ngành', 'Mỗi giao dịch thu phí']); acc.push(['VAT_OUTPUT', 'Thuế giá trị gia tăng đầu ra', 'Xuất hóa đơn phí']); }
      acc.push(['SUSPENSE', 'Tiền về chưa gán được tổ chức', 'Sao kê không khớp order']);
      acc.push(['PROVIDER_FEE_EXPENSE', 'Phí trả cổng thanh toán', 'Settlement về sau khi trừ phí']);
      var accHtml = acc.map(function (a) { return '<tr><td style="font-family:ui-monospace,Menlo,monospace;font-size:12px;font-weight:600">' + e(a[0]) + '</td><td>' + e(a[1]) + '</td><td style="color:#3E4F73">' + e(a[2]) + '</td></tr>'; }).join('');
      var inv = row[11] === 'both'
        ? [['Hóa đơn n-one xuất cho đối tác', 'Hóa đơn phí giao dịch, theo tháng', 'Gộp phí đã ghi sổ trong kỳ, thuế 10% (giá trị mẫu)'],
           ['Hóa đơn đối tác xuất cho khách', 'Đối tác tự xuất', 'Nền tảng chỉ cung cấp bảng kê giao dịch để đối chiếu'],
           ['Chứng từ thu hộ', 'Bắt buộc', 'Mỗi lần trả tiền cho đối tác có bảng kê và ủy nhiệm chi'],
           ['Ai xuất', 'Kế toán viên lập, Kế toán trưởng ký', 'Người lập khác người ký']]
        : [['Hóa đơn n-one xuất cho đối tác', 'Hóa đơn phí giao dịch, theo tháng', 'Gộp phí đã ghi sổ trong kỳ, thuế 10% (giá trị mẫu)'],
           ['Hóa đơn đối tác xuất cho khách', 'Ngoài phạm vi nền tảng', 'Ngành này không có thu hộ nên không phát sinh chứng từ thu hộ'],
           ['Ai xuất', 'Kế toán viên lập, Kế toán trưởng ký', 'Người lập khác người ký']];
      var invHtml = inv.map(function (i) { return '<div style="background:#F3F6FC;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:3px"><span style="font-size:12px;color:#5F6F8F">' + e(i[0]) + '</span><span style="font-size:14px;font-weight:600">' + e(i[1]) + '</span><span style="font-size:12px;color:#5F6F8F;line-height:1.45">' + e(i[2]) + '</span></div>'; }).join('');
      body = '<div style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0;font-size:14px;font-weight:600">Tài khoản sổ cái ngành dùng</h3><span style="font-size:13px;color:#5F6F8F">Sổ cái dùng chung; ngành nào bật nghiệp vụ nào thì phát sinh thêm tài khoản tương ứng.</span></div>' +
        '<div style="border:1px solid #DDE5F3;border-radius:10px;overflow:hidden"><table class="t"><thead><tr><th>Tài khoản</th><th>Ý nghĩa với ngành này</th><th>Phát sinh khi</th></tr></thead><tbody>' + accHtml + '</tbody></table></div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;border-top:1px solid #F3F6FC;padding-top:16px"><h3 style="margin:0;font-size:14px;font-weight:600">Hóa đơn và chứng từ</h3></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px">' + invHtml + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><a href="#/XuatHoaDon" class="btn2">Mở màn Xuất hóa đơn</a><a href="#/BaoCaoNganh" class="btn2">Báo cáo theo ngành</a></div>';
    } else {
      var pillSty = function (req) { var cc = req === 'Bắt buộc' ? ['#FDE8EE', '#D13B5C'] : (req === 'Khi vượt hạn mức' ? ['#FFF2DC', '#C27A00'] : ['#F3F6FC', '#3E4F73']); return 'background:' + cc[0] + ';color:' + cc[1] + ';border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600;white-space:nowrap'; };
      var kyb = [
        ['Giấy phép kinh doanh, mã số thuế', 'Bắt buộc', 'Nhận thanh toán'],
        ['Căn cước người đại diện', 'Bắt buộc', 'Nhận thanh toán'],
        ['Tài khoản ngân hàng đứng tên tổ chức', 'Bắt buộc', 'Rút tiền, nhận chi hộ'],
        ['eKYC chủ tiệm, đặt mã PIN giao dịch', flows.indexOf('B') > -1 || flows.indexOf('C') > -1 ? 'Bắt buộc' : 'Không cần', 'Nạp ví, rút tiền'],
        ['Hợp đồng thu hộ chi hộ', flows.indexOf('C') > -1 ? 'Bắt buộc' : 'Không cần', 'Thu hộ, chi hộ'],
        ['Giấy phép ngành nghề riêng', ['CD', 'YT', 'BDS', 'DL'].indexOf(cur) > -1 ? 'Bắt buộc' : 'Không cần', 'Mở ngành cho tổ chức']
      ];
      var kybHtml = kyb.map(function (k) { return '<tr><td style="font-weight:500">' + e(k[0]) + '</td><td><span style="' + pillSty(k[1]) + '">' + e(k[1]) + '</span></td><td style="color:#3E4F73">' + e(k[2]) + '</td></tr>'; }).join('');
      var approval = [['Duyệt mở ngành cho một tổ chức', 'Quản lý ngành đề xuất, Rủi ro duyệt'], ['Duyệt đổi biểu phí ngành', 'Kế toán trưởng đề xuất, CFO duyệt'], ['Tạm dừng ngành', 'Rủi ro hoặc Admin nền tảng']];
      var apprHtml = approval.map(function (a) { return '<div style="background:#F3F6FC;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:3px"><span style="font-size:12px;color:#5F6F8F">' + e(a[0]) + '</span><span style="font-size:14px;font-weight:600">' + e(a[1]) + '</span></div>'; }).join('');
      body = '<div style="display:flex;flex-direction:column;gap:8px"><h3 style="margin:0;font-size:14px;font-weight:600">Hồ sơ tổ chức phải có</h3><span style="font-size:13px;color:#5F6F8F">Thiếu giấy tờ bắt buộc thì tổ chức không được bật dòng tiền tương ứng.</span></div>' +
        '<div style="border:1px solid #DDE5F3;border-radius:10px;overflow:hidden"><table class="t"><thead><tr><th>Giấy tờ, bước xác minh</th><th>Yêu cầu</th><th>Mở ra tính năng</th></tr></thead><tbody>' + kybHtml + '</tbody></table></div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;border-top:1px solid #F3F6FC;padding-top:16px">' + apprHtml + '</div>';
    }

    var stats = [['Dòng tiền bật', flows.split('').join(' + ') || '—'], ['Chu kỳ chi trả đối tác', row[6]], ['Phí giao dịch', row[7]]];
    var statsHtml = stats.map(function (x) { return '<div style="display:flex;flex-direction:column;gap:2px;flex:0 1 150px"><span style="font-size:12px;color:#5F6F8F">' + e(x[0]) + '</span><span style="font-size:16px;font-weight:700;color:#0F1E45">' + e(x[1]) + '</span></div>'; }).join('');

    var foot = row[2] === 'Chuẩn bị' ? 'Ngành chưa mở: cấu hình xong thì chạy danh sách kiểm tra ở màn Mở ngành mới.' : 'Thay đổi cấu hình ngành đi qua Hàng chờ duyệt và áp dụng cho ' + row[3] + ' tổ chức.';

    return '<div class="n1cfg-scope page" style="color:#0F1E45">' +
      '<style>.n1cfg-scope table.t{border-collapse:collapse;width:100%;font-size:13px}.n1cfg-scope table.t th{text-align:left;font-weight:600;color:#5F6F8F;font-size:12px;padding:10px 12px;background:#F3F6FC;border-bottom:1px solid #DDE5F3;white-space:nowrap}.n1cfg-scope table.t td{padding:10px 12px;border-bottom:1px solid #F3F6FC;color:#0F1E45}.n1cfg-scope .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}</style>' +
      C.header('Ngành & đối tác', 'Cấu hình ngành', '', 'Mỗi ngành bật dòng tiền, nghiệp vụ, biểu phí và loại hóa đơn riêng. Nền tảng dùng chung một két và một sổ cái.', '<a href="#/MoNganh" class="btn2">Mở ngành mới</a>') +
      C.toastHtml(ctx.ui.toast) +
      '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start">' +
      '<nav aria-label="Danh sách ngành" style="flex:1 1 250px;min-width:0;background:#FFFFFF;border:1px solid #DDE5F3;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:2px">' + nav + '</nav>' +
      '<div style="flex:4 1 640px;min-width:0;display:flex;flex-direction:column;gap:16px">' +
      '<section style="background:#FFFFFF;color:#3E4F73;border-radius:12px;padding:18px 20px;display:flex;flex-wrap:wrap;gap:16px;align-items:center">' +
      '<div style="display:flex;flex-direction:column;gap:3px;flex:1 1 220px"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0;font-size:19px;font-weight:700;color:#0F1E45">' + e(row[1]) + '</h2><span style="background:' + c0[0] + ';color:' + c0[1] + ';border-radius:999px;padding:3px 10px;font-size:12px;font-weight:600">' + e(row[2]) + '</span></div>' +
      '<span style="font-size:12px;color:#5F6F8F">Mã ngành ' + e(row[0]) + ' · ' + e(String(row[3])) + ' tổ chức đang hoạt động</span></div>' + statsHtml + '</section>' +
      '<section style="background:#FFFFFF;border:1px solid #DDE5F3;border-radius:12px;padding:18px 20px;display:flex;flex-direction:column;gap:16px">' +
      '<div role="tablist" aria-label="Cấu hình ngành" style="display:flex;gap:2px;border-bottom:1px solid #DDE5F3;flex-wrap:wrap">' + tabs + '</div>' + body +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-top:1px solid #F3F6FC;padding-top:14px">' +
      '<span style="font-size:12px;color:#5F6F8F">' + e(foot) + '</span><div style="display:flex;gap:8px">' +
      '<button type="button" data-act="indDiscard"' + (dirtyNow ? '' : ' disabled') + ' style="height:44px;padding:0 16px;border:1px solid #C5D2EA;border-radius:8px;background:#FFFFFF;color:#0F1E45;font:inherit;font-size:14px;cursor:' + (dirtyNow ? 'pointer' : 'not-allowed') + ';opacity:' + (dirtyNow ? '1' : '0.6') + '">Hủy thay đổi</button>' +
      '<button type="button" data-act="indSave"' + (dirtyNow ? '' : ' disabled') + ' style="height:44px;padding:0 18px;border:0;border-radius:8px;font:inherit;font-size:14px;font-weight:600;' + (dirtyNow ? 'background:#1F6BFF;color:#FFFFFF;cursor:pointer' : 'background:#F3F6FC;color:#5F6F8F;cursor:not-allowed') + '">Gửi duyệt thay đổi</button></div></div>' +
      '</section></div></div></div>';
  }

  Screens.CauHinhNganh = {
    init: function () { return { sel: 'CD', tab: 'flow', draft: {} }; },
    render: renderCauHinhNganh,
    act: {
      indPick: function (code) { var l = App.local('CauHinhNganh'); l.sel = code; l.tab = 'flow'; App.render(); },
      indTab: function (t) { App.local('CauHinhNganh').tab = t; App.render(); },
      indFlowToggle: function (k) {
        var l = App.local('CauHinhNganh'), cur = l.sel, row = SEED6.CAUHINH.filter(function (r) { return r[0] === cur; })[0];
        var dr = l.draft[cur] || {}, flows = dr.flows !== undefined ? dr.flows : row[4];
        var nf = flows.indexOf(k) > -1 ? flows.split('').filter(function (x) { return x !== k; }).join('') : (flows + k).split('').sort().join('');
        l.draft[cur] = Object.assign({}, dr, { flows: nf }); App.render();
      },
      indFeatToggle: function (k) {
        var l = App.local('CauHinhNganh'), cur = l.sel, row = SEED6.CAUHINH.filter(function (r) { return r[0] === cur; })[0];
        var dr = l.draft[cur] || {}, feats = dr.feats !== undefined ? dr.feats : row[5];
        var nf = feats.indexOf(k) > -1 ? feats.filter(function (x) { return x !== k; }) : feats.concat([k]);
        l.draft[cur] = Object.assign({}, dr, { feats: nf }); App.render();
      },
      indDirty: function () { var l = App.local('CauHinhNganh'), cur = l.sel; l.draft[cur] = Object.assign({}, l.draft[cur], { meta: true }); App.render(); },
      indDiscard: function () { var l = App.local('CauHinhNganh'); delete l.draft[l.sel]; App.render(); },
      indSave: function () {
        var l = App.local('CauHinhNganh'), cur = l.sel, row = SEED6.CAUHINH.filter(function (r) { return r[0] === cur; })[0];
        if (!l.draft[cur]) return;
        delete l.draft[cur];
        App.toast('Đã gửi duyệt thay đổi cấu hình ngành ' + row[1] + '. Yêu cầu nằm trong Hàng chờ duyệt.', 'ok');
        App.render();
      }
    }
  };
})();
