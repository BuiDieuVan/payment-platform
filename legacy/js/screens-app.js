/* Màn của app/web tiệm (ngoài CMS). Chỉ mở khi chạy quy trình đầu cuối. */
(function () {
  var U = UI, tg = U.tg, btn = U.btn, btn2 = U.btn2;
  var NEXT = { act: 'stepNext' };

  function phone(title, body) {
    return '<div class="phone-wrap"><div class="mute" style="font-size:12px;margin-bottom:6px;text-align:center">Màn của app/web tiệm (ngoài CMS) · ' + title + '</div>' +
      '<div class="phone"><div class="phone-top"><img src="assets/logo.svg" alt="Nvina" width="30" height="30"><div><div style="font-weight:700;font-size:15px">Nền tảng hệ thống cầm đồ</div><div style="font-size:12px;opacity:.9">Tiệm Hưng Thịnh · thinnvina (Chủ tiệm)</div></div></div>' +
      '<div class="phone-body">' + body + '</div></div></div>';
  }
  function kv(pairs, sum) {
    return '<div class="kvbox">' + pairs.map(function (p) { return '<div class="kv"><span class="mute">' + p[0] + '</span><span>' + p[1] + '</span></div>'; }).join('') +
      (sum ? '<div class="kv sum"><span class="mute">' + sum[0] + '</span><span>' + sum[1] + '</span></div>' : '') + '</div>';
  }
  function opt(sel, title, sub, extra) {
    return '<div class="opt' + (sel ? ' sel' : '') + '"><span class="radio"></span><div style="flex:1"><b style="font-size:14px">' + title + '</b><div class="mute" style="font-size:12px">' + sub + '</div>' + (extra || '') + '</div></div>';
  }

  /* SCR-00 Đăng nhập */
  S.ext_login = function () {
    var f = function (label, input) { return '<div style="font-size:13px;font-weight:600;margin-bottom:4px">' + label + '</div>' + input; };
    return '<div class="login-bg"><div style="display:flex;align-items:center;gap:12px;color:#fff;font-size:26px;font-weight:700"><img src="assets/logo.svg" alt="Nvina" width="44" height="44">Nền tảng thanh toán</div>' +
      '<div class="login-card"><h2 style="text-align:center">Đăng nhập tài khoản</h2><div class="mute" style="text-align:center;font-size:14px;margin:4px 0 16px">Nhập thông tin tài khoản của bạn để tiếp tục</div>' +
      f('Mã số thuế doanh nghiệp <span style="color:#C0392B">*</span>', '<input value="0203090309" readonly class="w100" style="margin-bottom:12px">') +
      f('Tên tài khoản', '<input value="thinnvina" readonly class="w100" style="margin-bottom:12px;background:#E8F0FE">') +
      f('Mật khẩu', '<input type="password" value="matkhau123" readonly class="w100" style="background:#E8F0FE">') +
      '<div style="text-align:right;margin:8px 0 12px"><a href="#" onclick="return false" style="color:#4F46E5;font-size:13px;text-decoration:none;font-weight:600">Quên mật khẩu?</a></div>' +
      btn('Đăng nhập →', { act: 'stepNext', style: 'width:100%;min-height:42px' }) +
      '<div style="display:flex;align-items:center;gap:10px;margin:14px 0;color:#8A94A3;font-size:13px"><div style="flex:1;height:1px;background:#E2E6EC"></div>Hoặc đăng nhập bằng<div style="flex:1;height:1px;background:#E2E6EC"></div></div>' +
      btn2('Đăng nhập qua VNeID', { act: 'stepNext', style: 'width:100%;min-height:42px' }) + '</div>' +
      '<div style="max-width:560px;margin:14px auto 0;color:#fff;font-size:13px;line-height:1.6">Sai mật khẩu quá 5 lần sẽ khóa tài khoản 15 phút (mẫu, chờ chốt). Mật khẩu hiển thị dạng ẩn; nút mắt cho phép xem tạm khi nhập.</div></div>';
  };

  /* APP-01 Chọn gói */
  S.ext_pick = function () {
    return phone('Chọn gói', '<h2 style="font-size:18px">Chọn gói</h2><div class="mute" style="font-size:13px;margin:2px 0 12px">Giá đã gồm VAT (thuế GTGT) theo cấu hình gói</div>' +
      '<div class="pkg sel">' + tg('in', 'LICENSE') + '<div style="font-weight:700;margin-top:4px">Cầm đồ Pro 12 tháng</div><div class="mute" style="font-size:13px">Bản quyền phần mềm 1 cửa hàng · CD-LIC-12</div><div style="font-size:20px;font-weight:700;margin-top:4px">6.000.000đ</div></div>' +
      '<div class="pkg">' + tg('ok', 'SERVICE') + '<div style="font-weight:700;margin-top:4px">Gói nhắn tin khách vay</div><div class="mute" style="font-size:13px">500 tin nhắc hạn · CD-SVC-SMS · 300.000đ</div></div>' +
      '<div class="pkg" style="margin-bottom:12px">' + tg('wr', 'TOPUP') + '<div style="font-weight:700;margin-top:4px">Nạp ví tiệm</div><div class="mute" style="font-size:13px">Số dư ví 29.800.000đ · dùng để mua dịch vụ sau</div></div>' +
      btn('Mua Cầm đồ Pro 12 tháng', { act: 'stepNext', style: 'width:100%' }) + btn2('Trả bằng ví (số dư 29.800.000đ)', { act: 'stepNext', style: 'width:100%;margin-top:8px' }));
  };

  /* APP-02 Chi tiết đơn hàng và thanh toán */
  S.ext_order = function () {
    return phone('Chi tiết đơn hàng và thanh toán', '<h2 style="font-size:18px">Chi tiết đơn hàng</h2>' +
      kv([['Mã đơn', 'CD-2611-00042'], ['Bên mua', 'Tiệm Hưng Thịnh, MST 0203090309'], ['Gói', 'Cầm đồ Pro 12 tháng (CD-LIC-12)'], ['Loại', 'LICENSE (bản quyền phần mềm)'], ['Thời hạn', '23/11/2026 đến 22/11/2027'],
        ['Giá gói', '6.000.000đ'], ['VAT (thuế GTGT)', '[Chờ bổ sung] theo cấu hình gói'], ['Giảm giá', '0đ'], ['Tự động gia hạn', 'Tắt'], ['Hóa đơn điện tử', 'gửi ketoan@hungthinh.vn']], ['Tổng thanh toán', '6.000.000đ']) +
      '<h3>Phương thức thanh toán</h3>' +
      opt(true, 'Chuyển khoản QR ' + tg('in', 'Nhanh nhất'), 'Quét bằng app ngân hàng, số tiền và nội dung điền sẵn') +
      opt(false, 'Chuyển khoản tài khoản định danh', 'Số tài khoản cố định của tiệm, hệ thống tự nhận tiền', btn2('Xem số tài khoản', { set: { screen: 'ext_bank' }, style: 'margin-top:6px;min-height:32px;padding:4px 10px;font-size:13px' })) +
      opt(false, 'Ví MoMo, ZaloPay, ShopeePay', 'Mở app ví hoặc quét QR của ví') +
      opt(false, 'Thẻ quốc tế', 'Visa, Master, JCB, xác thực 3DS') +
      '<label class="mute" style="display:flex;gap:8px;font-size:13px;margin:10px 0"><input type="checkbox" checked style="min-height:0">Tôi đồng ý điều khoản dịch vụ</label>' +
      btn('Thanh toán 6.000.000đ', { act: 'stepNext', style: 'width:100%' }) +
      '<div class="mute" style="font-size:12px;margin-top:8px">Bấm lại không tạo đơn trùng: app gửi cùng mã requestId.</div>');
  };

  /* APP-03 Chờ thanh toán (QR) */
  S.ext_qr = function () {
    return phone('Chờ thanh toán', '<h2 style="font-size:18px;text-align:center">Quét mã để thanh toán</h2>' +
      '<div class="mute" style="width:170px;height:170px;margin:12px auto;border:2px dashed #C9D0DA;border-radius:12px;display:flex;align-items:center;justify-content:center;text-align:center">Mã VietQR động<br>của đơn CD-2611-00042</div>' +
      '<div class="kv"><span class="mute">Số tiền</span><span>6.000.000đ</span></div><div class="kv"><span class="mute">Nội dung</span><span>CD261100042</span></div><div class="kv"><span class="mute">Hết hạn sau</span><span id="qr-timer">14:32</span></div>' +
      '<div style="background:#EEF0FF;color:#3730A3;border-radius:10px;padding:8px 12px;font-size:13px;margin:10px 0">Đang chờ tiền về. Màn tự cập nhật khi ngân hàng báo, bạn không cần bấm gì.</div>' +
      btn('Mô phỏng: ngân hàng báo đã thu', { act: 'stepNext', style: 'width:100%' }) + btn2('Hủy giao dịch', { style: 'width:100%;margin-top:8px' }));
  };

  /* APP-04 Kết quả thanh toán */
  S.ext_done = function () {
    return phone('Kết quả', '<div style="text-align:center"><div style="width:56px;height:56px;border-radius:50%;background:#E6F5EC;color:#14663B;font-size:28px;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto">✓</div>' +
      '<h2 style="font-size:18px;color:#14663B;margin-top:8px">Thanh toán thành công</h2><div class="mute" style="font-size:13px">License Cầm đồ Pro đã kích hoạt đến 22/11/2027</div></div>' +
      kv([['Mã đơn', 'CD-2611-00042'], ['Mã license', '<span class="mono" style="font-weight:700">NVCD-PRO12-7K3Q-9XW2-H8M4</span>'], ['Mã giao dịch ngân hàng', 'FT26327123456'], ['Phương thức', 'Chuyển khoản QR'], ['Thời gian', '23/11/2026 09:42'], ['Hóa đơn điện tử', 'số 00001234, đã gửi email']], ['Đã thanh toán', '6.000.000đ']) +
      '<div class="row g8">' + btn('Xem hóa đơn', NEXT) + btn2('Gửi yêu cầu hỗ trợ', { set: { screen: 'ext_req' } }) + '</div>');
  };

  /* APP-05 Nạp ví */
  S.ext_topup = function () {
    return phone('Nạp ví', '<h2 style="font-size:18px">Nạp ví</h2><div class="mute" style="font-size:13px;margin:2px 0 12px">Số dư hiện tại 24.800.000đ</div>' +
      '<div class="row g8" style="margin-bottom:12px"><button class="rb on">5.000.000đ</button><button class="rb">10.000.000đ</button><button class="rb">20.000.000đ</button></div>' +
      opt(true, 'Chuyển khoản tài khoản định danh ' + tg('in', 'Không cần nội dung'), 'Chuyển lúc nào cũng được, hệ thống nhận ra tiệm theo số tài khoản') +
      opt(false, 'Chuyển khoản QR', 'Quét mã, số tiền điền sẵn') +
      btn('Nạp 5.000.000đ bằng tài khoản định danh', { act: 'stepNext', style: 'width:100%;margin-top:6px' }));
  };

  /* APP-06 Chuyển khoản tài khoản định danh */
  S.ext_bank = function () {
    return phone('Chuyển khoản tài khoản định danh', '<h2 style="font-size:18px">Nạp tiền qua chuyển khoản ngân hàng</h2>' +
      kv([['Ngân hàng thụ hưởng', 'BIDV'], ['Số tài khoản', 'NVCD TIEM0312'], ['Tên tài khoản', 'theo hợp đồng ngân hàng của Nvina'], ['Số tiền', 'theo đơn, ví dụ 5.000.000đ']]) +
      '<div class="mute" style="font-size:13px;line-height:1.7">Số tài khoản gồm tiền tố của Nvina và mã tiệm (ví dụ minh họa, theo mẫu BIDV: tiền tố + mã đối tượng). Mỗi mã chỉ thuộc một tiệm. Tiền chuyển đúng số tài khoản được ghi tự động, không cần gửi ảnh chuyển khoản. Sai mã thì tiền vào tiền treo và xử lý theo Khiếu nại.</div>' +
      btn('Mô phỏng: ngân hàng báo có', { act: 'stepNext', style: 'width:100%;margin-top:12px' }) + btn2('Quay lại', { set: { screen: 'ext_order' }, style: 'width:100%;margin-top:8px' }));
  };

  /* APP-07 Yêu cầu hỗ trợ */
  S.ext_req = function () {
    return phone('Yêu cầu hỗ trợ', '<h2 style="font-size:18px">Yêu cầu hỗ trợ</h2><div class="mute" style="font-size:13px;margin:2px 0 10px">Chỉ khiếu nại cần người xử lý</div>' +
      '<div style="font-size:13px;font-weight:600;margin-bottom:4px">Đơn hàng</div><select class="w100" style="margin-bottom:10px"><option>CD-2611-00042 · Cầm đồ Pro 12 tháng · 6.000.000đ</option></select>' +
      '<div style="font-size:13px;font-weight:600;margin-bottom:4px">Loại yêu cầu</div>' +
      opt(true, 'Đã trừ tiền nhưng chưa nhận gói', 'Nhập mã giao dịch ngân hàng để hệ thống tự tìm khoản tiền') +
      '<div style="font-size:13px;font-weight:600;margin:6px 0 4px">Mã giao dịch ngân hàng (nếu có)</div><input value="FT26327123456" class="w100" style="margin-bottom:10px">' +
      btn('Gửi yêu cầu', { act: 'stepNext', style: 'width:100%' }) +
      '<h3 style="margin-top:16px">Yêu cầu của tôi</h3>' + U.table(null, [['YC-0098', 'Đã trừ tiền chưa nhận gói', tg('wr', 'Đang xử lý')], ['YC-0071', 'Đã trừ tiền chưa nhận gói', tg('ok', 'Đã giải quyết')]]) +
      '<div class="mute" style="font-size:12px;margin-top:8px">Hệ thống tạo mã yêu cầu, gắn vào giao dịch gốc và báo kết quả qua thông báo. Hạn phản hồi 24 giờ làm việc (mẫu).</div>');
  };
})();
