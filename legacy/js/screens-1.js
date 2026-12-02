/* Màn CMS phần 1: tổng quan, giao dịch và thanh toán, kế toán và đối soát */
var S = {};
(function () {
  var U = UI, tg = U.tg, table = U.table, flush = U.flush, scr = U.scr, lead = U.lead, lock = U.lock, card = U.card, col = U.col, row = U.row, dot = U.dot, kpi = U.kpi, btn = U.btn, btn2 = U.btn2, iff = U.iff, filter = U.filter, pager = U.pager;
  var ONLY_VIEW = '<span class="mute" style="font-size:13px">Chỉ xem</span>';

  /* Thẻ dashboard theo vai trò (dùng ở SCR-01, SCR-02) */
  function roleCard(c) {
    var kp = (D.KP[c.role] || []).map(function (k) {
      return '<div class="kpi" style="flex:1 1 170px;padding:10px 12px"><div class="mute" style="font-size:12px">' + k[0] + '</div><div style="font-size:22px;font-weight:700;color:' + k[2] + '">' + k[1] + '</div><div class="mute" style="font-size:12px">' + k[3] + '</div></div>';
    }).join('');
    var tasks = (D.TK[c.role] || []).map(function (k) { return btn2(k[0], { go: k[1] }); }).join('');
    return '<div class="card" style="border-color:#C7CBF5;background:#F5F9FF"><div class="head-row" style="align-items:baseline"><h3 style="margin:0">Dashboard của bạn: ' + c.roleName + '</h3><div class="mute" style="font-size:12px">Thẻ này đổi theo vai trò. Các bảng bên dưới là số liệu chung.</div></div>' +
      '<div class="row g8" style="margin:10px 0">' + kp + '</div>' +
      '<div style="font-size:13px;font-weight:600;margin-bottom:6px">Việc của bạn hôm nay</div><div class="row g8">' + tasks + '</div></div>';
  }
  S.roleCard = roleCard;

  /* SCR-43 Giám sát luồng tự động */
  S.mon = function () {
    return col('<h2>Giám sát luồng tự động</h2>' + scr('Mã màn: SCR-43 · Quyền: monitor:view · API: GET /v1/monitor/automation · Dữ liệu minh họa ngày 26/11/2026') +
      lead('Một nơi để biết luồng thanh toán tự động có đang chạy trơn không, và ngoại lệ nào cần người. Mỗi ô gắn mã pain point ở SRS mục 0.11.') +
      row(kpi('Đơn tự động hoàn tất', '98,6%', '1.412 / 1.432 đơn hôm nay', '#14663B') + kpi('Đơn UNKNOWN đang tự truy vấn (P04)', '3', 'cũ nhất 12 phút', '#7A4A00') +
        kpi('Giao quyền lợi lỗi (P05)', '2', '1 đang thử lại, 1 hết lượt', '#9B1C14') + kpi('Hóa đơn chờ phát hành (P06)', '4', 'đang thử lại, không chặn license', '#7A4A00') +
        kpi('Ticket đang mở (P13)', '1', 'khiếu nại') + kpi('Quy tắc BR-AUTO đã tự xử lý', '17', 'khôi phục 9, dư 5, thiếu 3', '#3730A3'), 'g12') +
      flush(table(['Loại', 'Mã', 'Tuổi', 'Tình trạng', 'Pain point', 'Ai xử lý', 'Việc tiếp theo'], [
        [tg('er', 'Giao quyền lợi hết lượt'), 'CD-2611-00031', '26 giờ', 'Hệ thống license không phản hồi', 'P05', 'Kỹ sư tích hợp', 'Mở SCR-42, sửa kết nối, bấm Gửi lại'],
        [tg('wr', 'Đơn UNKNOWN'), 'CD-2611-00063', '12 phút', 'Chưa nhận IPN, đang tự truy vấn', 'P04', 'Hệ thống', 'Quá 30 phút thì vào đối soát'],
        [tg('wr', 'Hóa đơn chờ'), 'CD-2611-00058', '40 phút', 'API hóa đơn lỗi, thử lại lần 3', 'P06', 'Hệ thống', 'Hết lượt thì báo Kế toán viên'],
        [tg('in', 'Khiếu nại'), 'YC-0100', '5 giờ', 'Tiền vào sai số tài khoản định danh', 'P13', 'Hỗ trợ cấp 1', 'Đối chiếu ở SCR-04, chuyển Đối soát gán'],
        [tg('er', 'Nhà cung cấp'), 'Cổng QR B', '15 phút', 'Tỷ lệ lỗi 7%', 'P18', 'Rủi ro', 'Tắt ở SCR-21, Engine tự chuyển nhà khác']
      ]), 'Ngoại lệ cần chú ý') +
      lock('Màn chỉ xem; mọi thao tác thực hiện ở màn nghiệp vụ tương ứng. Ngưỡng cảnh báo là tham số cấu hình.'));
  };

  /* SCR-01 Dashboard vận hành */
  S.ops = function (c) {
    return col(roleCard(c) + '<h2>Dashboard vận hành</h2>' +
      U.banner('amber', '<b>Cảnh báo:</b> VNPay chậm 1,35 giây · 1 order PAID chưa ghi sổ quá 10 phút · 2 webhook hết lần gửi.') +
      scr('Mã màn: SCR-01 · Quyền: dashboard:view · API: GET /v1/dashboard/ops · Use case: UC-DB-01') +
      row(kpi('Order hôm nay', '1.248', 'so với hôm qua: +6%') + kpi('Tỷ lệ thành công', '98,7%', '4 nhà cung cấp') + kpi('Order PAID chưa ghi sổ', '3', 'quá 10 phút: 1') + kpi('Webhook hết lần gửi', '2', 'cần gửi lại tay'), 'g12') +
      row(card('<h3>Sức khỏe nhà cung cấp</h3>' + table(['Nhà cung cấp', 'Trạng thái', 'Thành công', 'Độ trễ'], [
        ['Bank API', tg('ok', 'Bật'), '99,2%', '420 ms'], ['MoMo', tg('ok', 'Bật'), '98,1%', '610 ms'], ['VNPay', tg('wr', 'Chậm'), '96,4%', '1.350 ms'], ['ZaloPay', tg('er', 'Tắt'), '–', '–']
      ]), 'flex:1 1 360px') + card('<h3>Cảnh báo đang mở</h3>' +
        dot('#B3261E', '<b>Order PAID quá hạn ghi sổ</b><div class="mute" style="font-size:13px">PP-240117-0042 · Cầm đồ · 12 phút</div>') +
        dot('#C77700', '<b>Webhook hết lần gửi</b><div class="mute" style="font-size:13px">payment.completed · ngành Cầm đồ · 2 sự kiện</div>') +
        dot('#C77700', '<b>VNPay phản hồi chậm</b><div class="mute" style="font-size:13px">độ trễ vượt ngưỡng 1.000 ms</div>'), 'flex:1 1 320px')));
  };

  /* SCR-02 Dashboard tài chính */
  S.dfin = function (c) {
    return col(roleCard(c) + '<h2>Dashboard tài chính</h2>' + lead('Tiền đang ở đâu, đã khớp chưa, còn gì treo. Dành cho Kế toán, Thủ quỹ, Đối soát, Kiểm toán.') +
      scr('Mã màn: SCR-02 · Quyền: report:view · API: GET /v1/dashboard/finance · Use case: UC-DB-02') +
      U.banner('red', '<b>3 cảnh báo tài chính cần xử lý:</b> 9 chênh lệch sao kê chưa đóng · 1 khoản tiền treo quá 7 ngày · 1 lệnh chi chờ duyệt cấp 2 quá 4 giờ.', btn2('Xem chênh lệch', { go: 'reconq' })) +
      row(kpi('Tiền khả dụng của user', '38,4 tỷ', 'sổ cái USER_AVAILABLE') + kpi('Tiền treo (SUSPENSE)', '18,45 triệu', '7 khoản · quá 3 ngày: 2', '#7A4A00') +
        kpi('Chênh lệch sao kê', '9', 'mở từ 19/11', '#9B1C14') + kpi('Lệnh chi chờ duyệt', '2', 'tổng 245 triệu', '#7A4A00') +
        iff(c.can.seeFee, kpi('Doanh thu phí hôm nay', '5,17 triệu', 'FEE_REVENUE')), 'g12') +
      row(card('<h3>Đối soát hôm nay theo nhà cung cấp</h3>' + flush(table(['Nhà cung cấp', 'Khớp', 'Lệch / thiếu / thừa', 'Trạng thái'], [
        ['VNPay', '1.980', '3 / 1 / 2', tg('wr', 'Còn mở')], ['MoMo', '2.412', '0 / 0 / 0', tg('ok', 'Đã khớp')], ['Bank API', '2.520', '0 / 0 / 1', tg('wr', 'Còn mở')]
      ])), 'flex:1 1 380px') + card('<h3>Chốt kỳ 11/2026</h3><div style="font-size:14px;line-height:1.7">Điều kiện đạt: 4 / 6<br>' + tg('er', 'Chặn') + ' còn 9 chênh lệch, 2 yêu cầu chờ duyệt</div><div style="margin-top:10px">' + btn2('Mở màn Chốt kỳ', { go: 'close' }) + '</div>', 'flex:1 1 320px')) +
      '<div class="mute" style="font-size:12px">Thủ quỹ không thấy doanh thu phí. Dữ liệu minh họa.</div>');
  };

  /* SCR-29 Dashboard partner */
  S.dpart = function (c) {
    var open = function (l) { return btn2(l || 'Mở partner', { go: 'partner', set: { pTab: 'ov' } }); };
    return col('<div class="head-row"><h2>Dashboard partner (hệ thống cắm vào)</h2>' + scr('Mã màn: SCR-29 · Quyền: partner:view · API: GET /v1/dashboard/partners · Use case: UC-PT-01') + '</div>' +
      lead('Mỗi partner là một hệ thống bán hàng (Cầm đồ, Karaoke, Lưu trú, hệ thống mới sau này) gọi Gateway để thu tiền tiệm. Tất cả đi cùng một luồng 12 bước; màn này cho thấy từng partner đang chạy ra sao.') +
      row(kpi('Partner chạy thật', '1', 'Cầm đồ') + kpi('Đang chạy thử', '1', 'Karaoke ABC', '#3730A3') + kpi('Hồ sơ chờ duyệt', '1', 'Lưu trú XYZ', '#7A4A00') + kpi('Webhook lỗi hôm nay', '2', 'cùng một partner', '#9B1C14'), 'g12') +
      flush(table(['Partner', 'Môi trường', 'Order hôm nay', 'Tỷ lệ thành công', 'Doanh thu ghi sổ', 'Webhook lỗi', 'Chênh lệch đối soát', 'Trạng thái', 'Thao tác'], [
        ['<b>Cầm đồ</b>', 'Thật', '1.248', '98,6%', '142,6 triệu', tg('er', '2'), tg('wr', '9 mục'), tg('ok', 'Hoạt động'), open()],
        ['<b>Karaoke ABC</b>', 'Thử nghiệm', '12 (thử)', '100%', '0 (chưa ghi sổ thật)', '0', '0', tg('in', 'Đang thử'), open()],
        ['<b>Lưu trú XYZ</b>', 'Chưa cấp', '0', '–', '–', '–', '–', tg('wr', 'Chờ duyệt hồ sơ'), open('Mở hồ sơ')]
      ])) +
      row(card('<h3>Doanh thu ghi sổ hôm nay theo partner</h3><div style="font-size:14px;line-height:2">' +
        '<div style="display:flex;align-items:center;gap:10px"><span style="width:110px">Cầm đồ</span><div style="flex:1;background:#EEF1F5;border-radius:6px"><div style="width:100%;background:#4F46E5;height:14px;border-radius:6px"></div></div><span>142,6 triệu</span></div>' +
        '<div style="display:flex;align-items:center;gap:10px"><span style="width:110px">Karaoke ABC</span><div style="flex:1;background:#EEF1F5;border-radius:6px"><div style="width:1%;background:#4F46E5;height:14px;border-radius:6px"></div></div><span>0</span></div></div>' +
        '<div class="mute" style="font-size:12px">Partner thử nghiệm không ghi sổ thật.</div>', 'flex:1 1 360px') +
        card('<h3>Cắm thêm một partner thế nào</h3>' + dot('#4F46E5', 'Admin nền tảng lập hồ sơ, Kỹ sư tích hợp cấp khóa (SCR-30).') + dot('#4F46E5', 'Rủi ro duyệt, khác người đề xuất.') +
          dot('#4F46E5', 'Chạy thử order thử nghiệm, kiểm webhook và đối soát.') + dot('#4F46E5', 'Bật môi trường thật. Core không phải sửa.') +
          '<div style="margin-top:8px">' + iff(c.can.newp, btn('Đăng ký partner mới', { go: 'newp', set: { np: 0 } })) + '</div>', 'flex:1 1 320px')));
  };

  /* SCR-03 Tra cứu giao dịch */
  S.lookup = function () {
    var box = function (n, st, code, time) {
      return '<div style="flex:1 1 150px;border:1px solid #E2E6EC;border-radius:10px;padding:10px 12px;background:#fff"><div class="mute" style="font-size:12px">' + n + '</div><div style="margin:4px 0">' + st + '</div><div style="font-size:13px;font-weight:600">' + code + '</div><div class="mute" style="font-size:12px">' + time + '</div></div>';
    };
    var arrow = '<div class="mute" style="align-self:center">›</div>';
    return col('<h2>Tra cứu giao dịch</h2>' + lead('Một mã giao dịch, thấy đủ chuỗi Order, Nhà cung cấp, Sổ cái, Settlement, Ngân hàng.') +
      scr('Mã màn: SCR-03 · Quyền: txn:view · API: GET /v1/transactions · GET /v1/transactions/{id}/trace · Use case: UC-TX-01') + U.STATUS_LEGEND +
      filter(['Mã giao dịch / order / mã nhà cung cấp', 'Từ ngày – đến ngày'], [
        ['Trạng thái: tất cả', 'CREATED', 'PENDING', 'PAID', 'COMPLETED', 'FAILED', 'UNKNOWN', 'DISPUTED'],
        ['Nhà cung cấp: tất cả', 'VNPay', 'MoMo', 'Bank API', 'ZaloPay'], ['Kênh: tất cả', 'App Mobile', 'Web', 'Đối tác']]) +
      flush(table(['Mã giao dịch', 'Order', 'Thời gian', 'Số tiền (đ)', 'Trạng thái', 'Nhà cung cấp', 'Sổ cái', 'Settlement', 'Ngân hàng'], [
        ['TXN-1119-0007', 'ORD-88123', '19/11 09:14', '2.450.000', tg('ok', 'COMPLETED'), 'VNPay', tg('ok', 'Đã ghi'), tg('ok', 'STL-1119'), tg('ok', 'Khớp VCB')],
        ['TXN-1119-0008', 'ORD-88130', '19/11 09:20', '890.000', tg('ok', 'PAID'), 'MoMo', tg('wr', 'Chưa ghi 12 phút'), tg('in', 'Chưa'), tg('in', 'Chưa')],
        ['TXN-1119-0011', 'ORD-88141', '19/11 09:31', '1.200.000', tg('wr', 'PENDING'), 'VNPay', '–', '–', '–'],
        ['TXN-1119-0014', 'ORD-88152', '19/11 09:40', '300.000', tg('er', 'UNKNOWN'), 'ZaloPay', tg('er', 'Chưa rõ'), '–', '–'],
        ['TXN-1118-0902', 'ORD-87990', '18/11 22:10', '5.000.000', tg('ok', 'COMPLETED'), 'Bank API', tg('ok', 'Đã ghi'), tg('ok', 'STL-1118'), tg('wr', 'Lệch phí 2.000')],
        ['TXN-1118-0850', 'ORD-87940', '18/11 15:20', '1.800.000', tg('wr', 'DISPUTED'), 'VNPay (thẻ)', tg('ok', 'Đã ghi'), tg('ok', 'STL-1118'), tg('wr', 'Tranh chấp, hạn nộp chứng cứ 3 ngày')],
        ['TXN-1118-0877', 'ORD-87951', '18/11 20:02', '150.000', tg('er', 'FAILED'), 'MoMo', '–', '–', '–'],
        { total: true, cells: ['Tổng trang', '', '', '10.790.000', '', '', '', '', ''] }
      ])) + pager('Hiển thị 1–6 / 1.248 dòng · 20 dòng mỗi trang') +
      card('<h3>Truy vết giao dịch TXN-1119-0007 (dòng đầu tiên)</h3><div class="row g8" style="align-items:stretch">' +
        box('1. Order', tg('ok', 'COMPLETED'), 'ORD-88123', '19/11 09:14') + arrow + box('2. Nhà cung cấp', tg('ok', 'Thành công'), 'VNP-7781', '09:14:08') + arrow +
        box('3. Sổ cái', tg('ok', 'Đã ghi'), '3 bút toán · LDG-55021', '09:14:09') + arrow + box('4. Settlement', tg('ok', 'Đã đối'), 'STL-1119-VNP', 'T+1 20/11') + arrow +
        box('5. Ngân hàng', tg('ok', 'Khớp'), 'VCB ***4821 +2.450.000', '19/11 15:02') + '</div>' +
        '<div class="row g8" style="margin-top:10px">' + btn('Mở chi tiết giao dịch', { go: 'txn', set: { lock: 'free', msg: '', ovr: false } }) + btn2('Xem bút toán sổ cái', { go: 'ledger' }) + '</div>' +
        '<div class="mute" style="font-size:12px;margin-top:8px">Với dòng ORD-88130 chuỗi dừng ở bước 3 và hiện cảnh báo vàng; dòng UNKNOWN dừng ở bước 2.</div>'));
  };

  /* SCR-04 Chi tiết giao dịch (mô phỏng khóa sửa) */
  S.txn = function (c) {
    var L = c.L, st = c.state;
    var lockBtns = [['free', 'Chưa ai sửa'], ['mine', 'Tôi đang sửa'], ['other', 'Người khác đang sửa'], ['expired', 'Khóa của tôi hết hạn']].map(function (d) {
      return { label: d[1], on: st.lock === d[0], a: { set: { lock: d[0], ovr: false, msg: '' } } };
    });
    var banner = '';
    if (L.free) banner = U.banner('grey', '<b>Chưa ai đang sửa.</b> <span class="mute">Bấm Sửa để giữ khóa 5 phút. Trong lúc bạn sửa, người khác chỉ xem được.</span>',
      c.can.edit ? btn('Sửa', { set: { lock: 'mine', msg: '', ovr: false } }) : '<span class="mute" style="font-size:13px">Vai trò này chỉ xem</span>');
    if (L.mine) banner = U.banner('blue', '<b>Bạn đang giữ khóa sửa.</b> Còn 4:12, tự gia hạn khi bạn còn thao tác (tối đa 30 phút). Người khác thấy "Đang được bạn chỉnh sửa".',
      btn2('Gia hạn', { set: { msg: 'Đã gia hạn thêm 5 phút (tổng tối đa 30 phút).' } }));
    if (L.other) banner = U.banner('amber', '<b>Đang được Chuyên viên A (Đối soát) chỉnh sửa</b> từ 09:31, còn khoảng 3:40. Bạn đang xem bản chỉ đọc; nội dung có thể thay đổi sau khi họ lưu.',
      '<div class="row g6">' + btn2('Báo khi khóa được nhả', { set: { msg: 'Sẽ báo cho bạn khi khóa được nhả.' } }) + btn2('Yêu cầu quyền sửa', { set: { msg: 'Đã gửi yêu cầu tới Chuyên viên A. Họ có thể chuyển quyền hoặc nhả khóa.' } }) +
      iff(c.can.override, btn2('Giật khóa', { set: { ovr: true } })) + '</div>');
    if (L.expired) banner = U.banner('red', '<b>Khóa của bạn đã hết hạn</b> vì không có thao tác trong 90 giây. Chuyên viên A đã giữ khóa. Bản nháp của bạn vẫn được lưu riêng, nếu lưu lúc này hệ thống từ chối (409 LOCK_LOST).',
      '<div class="row g6">' + btn2('Thử lưu', { set: { msg: 'Lưu bị từ chối: 409 LOCK_LOST. Bản nháp của bạn vẫn được giữ.' } }) + btn2('Lấy lại khóa', { set: { lock: 'mine', msg: 'Đã lấy lại khóa. Hãy tải phiên bản mới nhất (8) trước khi sửa tiếp.' } }) + '</div>');
    var ovr = iff(st.ovr, card('<h3>Giật khóa của Chuyên viên A</h3><div class="mute" style="font-size:13px;margin-bottom:8px">Chỉ Kế toán trưởng và Admin nền tảng. Bản nháp của người đang sửa được giữ lại, họ nhận thông báo, hành động ghi nhật ký kèm lý do.</div>' +
      '<div class="row g8"><input placeholder="Lý do (bắt buộc)" style="flex:1 1 280px" aria-label="Lý do giật khóa">' +
      btn('Xác nhận giật khóa', { set: { lock: 'free', ovr: false, msg: 'Đã giật khóa. Chuyên viên A được báo, bản nháp của họ được giữ, hành động ghi nhật ký kèm lý do.' } }) + btn2('Hủy', { set: { ovr: false } }) + '</div>', 'border-color:#B3261E'));
    var msg = iff(st.msg, card('<b>' + U.esc(st.msg) + '</b>', 'border-color:#14663B;background:#F2FAF5'));
    var editable = L.mine ?
      '<div class="col" style="gap:10px">' +
      '<label class="mute" style="font-size:13px">Ghi chú nội bộ<br><input value="Khách báo chuyển lúc 09:10, đối chiếu xong" class="w100"></label>' +
      '<label class="mute" style="font-size:13px">Nhãn<br><select class="w100"><option>Đã xác minh</option><option>Cần theo dõi</option></select></label>' +
      '<label class="mute" style="font-size:13px">Kênh nguồn hiệu lực<br><select class="w100"><option>ZALO</option><option>FB</option><option>TELE</option><option>APP</option></select></label>' +
      '<label class="mute" style="font-size:13px">Mã nguồn (source_ref)<br><input value="zl-conv-7f3a" class="w100"></label>' +
      '<div class="row g8">' + btn('Lưu và nhả khóa', { set: { lock: 'free', msg: 'Đã lưu (phiên bản 7 lên 8) và nhả khóa. Người khác thấy cập nhật ngay.' } }) + btn2('Hủy', { set: { lock: 'free', msg: 'Đã hủy, khóa được nhả.' } }) + '</div></div>' :
      U.kvTable([['Ghi chú nội bộ', 'Khách báo chuyển lúc 09:10, đối chiếu xong'], ['Nhãn', 'Đã xác minh'], ['Kênh nguồn hiệu lực', 'ZALO'], ['Mã nguồn', 'zl-conv-7f3a']]);
    return col('<div class="head-row"><h2>Chi tiết giao dịch PP-240117-0042</h2>' + scr('Mã màn: SCR-04 · Quyền: txn:view, txn:edit, lock:override · API: GET /v1/transactions/{id}, POST /v1/locks · Use case: UC-TX-02') +
      '<div class="row g6">' + tg('ok', 'PAID') + tg('ok', 'Đã ghi sổ') + tg('in', 'Phiên bản 7') + '</div></div>' +
      card('<div class="mute" style="font-size:13px;margin-bottom:8px">Mô phỏng khóa sửa (chọn trạng thái để xem màn hình thay đổi thế nào):</div>' + U.chips(lockBtns), 'border-style:dashed') +
      banner + ovr + msg +
      row(card('<h3>Thông tin hệ thống (không sửa được)</h3>' + U.kvTable([['Số tiền', '2.000.000đ'], ['Nhà cung cấp', 'Bank API'], ['Bút toán sổ cái', 'LED-88213 (bất biến, mã băm đã khóa)'], ['Kênh gốc lúc ghi sổ', 'ZALO (ghi cố định)'], ['Ứng dụng', 'Bot Zalo Hưng Thịnh (máy chủ gán từ khóa API)']]) +
        lock('Muốn đổi số tiền hoặc ghi sổ: tạo bút toán điều chỉnh mới ở Hàng chờ duyệt, không sửa dòng cũ.', 'margin-top:10px'), 'flex:1 1 340px') +
        card('<h3>Trường được sửa (cần khóa)</h3>' + editable, 'flex:1 1 340px')) +
      row(card('<h3>Phí và VAT (lưu lúc giao dịch phát sinh)</h3>' + U.kvTable([['Fee Code', 'TOPUP_FEE'], ['Loại dịch vụ', 'TOPUP'], ['Cơ sở giá', 'Đã gồm VAT'], ['Thuế suất lúc phát sinh', '10% (mẫu)'], ['Tổng phí khách trả', '5.500đ'], ['Phí chưa VAT', '5.000đ → FEE_REVENUE'], ['VAT', '500đ → VAT_OUTPUT']]) +
        lock('Phí và VAT là hai dòng riêng trong sổ cái. Đổi cấu hình ở SCR-18 sau này không đổi dòng này; hoàn phí dùng đúng thuế suất đã lưu.', 'margin-top:10px'), 'flex:1 1 340px') +
        card('<h3>Hoàn tiền</h3>' + U.kvTable([['Số tiền gốc', '2.000.000đ'], ['Đã hoàn', '0đ'], ['Còn được hoàn', '2.000.000đ'], ['Cách hoàn', 'Chuyển khoản ngược về đúng tài khoản nguồn (F5.1), vì chuyển khoản không có API hoàn'], ['Bậc duyệt', 'T0: dưới 5 triệu']]) +
          '<div style="margin-top:10px">' + (c.can.refund ? btn('Tạo yêu cầu hoàn', { cf: 'cfRefund' }) : '<span class="mute" style="font-size:13px">Chỉ Hỗ trợ cấp 1 hoặc partner tạo yêu cầu hoàn; Kế toán trưởng, CFO duyệt theo bậc.</span>') + '</div>', 'flex:1 1 340px') +
        card('<h3>Order chuyển thiếu (ví dụ ORD-88160)</h3>' + U.kvTable([['Trạng thái', tg('wr', 'PENDING') + ' chờ trả nốt'], ['Phải trả', '1.100.000đ'], ['Đã nhận (đã cộng vào ví)', '700.000đ'], ['shortfallAmount', '400.000đ'], ['waitUntil', '20/11 09:10 (còn 14 giờ)'], ['Chính sách chờ', 'LICENSE, SERVICE · tài khoản định danh · 24 giờ'], ['Khi hết hạn', 'Order EXPIRED, 700.000đ vẫn ở ví của tiệm']]) +
          lock('Đủ tiền trong hạn thì hệ thống tự trừ ví, order PAID rồi COMPLETED. Đổi chính sách ở SCR-18 không đổi order đang chạy.', 'margin-top:10px'), 'flex:1 1 340px')) +
      flush(table(['Thời điểm', 'Người', 'Sự kiện', 'Chi tiết'], [
        ['09:31', 'Chuyên viên A', 'Lấy khóa', 'lease 5 phút, fencing token 118'],
        ['09:27', 'Kế toán viên', 'Khóa hết hạn', 'không thao tác 90 giây; bản nháp được giữ'],
        ['09:22', 'Kế toán viên', 'Lưu và nhả khóa', 'phiên bản 6 sang 7: đổi nhãn']
      ]), 'Lịch sử khóa và sửa'));
  };

  /* SCR-05 Thanh toán */
  S.pay = function () {
    return col('<h2>Thanh toán</h2>' + lead('Danh sách order tiệm trả cho Nvina (mua license, mua dịch vụ, nạp ví) qua các nhà cung cấp. Lọc được theo partner.') +
      scr('Mã màn: SCR-05 · Quyền: payment:view · API: GET /v1/payments · Use case: UC-PM-01') + U.STATUS_LEGEND +
      filter(['Mã order'], [['Trạng thái: tất cả', 'CREATED', 'PENDING', 'PAID', 'COMPLETED', 'FAILED'], ['Kênh: tất cả', 'App Mobile', 'Web', 'Đối tác']]) +
      flush(table(['Order', 'Kênh', 'Số tiền (đ)', 'Phương thức', 'Trạng thái', 'Tạo lúc'], [
        ['ORD-88123', 'App Mobile', '2.450.000', 'VNPay QR', tg('ok', 'COMPLETED'), '09:14'],
        ['ORD-88130', 'Web', '890.000', 'MoMo', tg('ok', 'PAID'), '09:20'],
        ['ORD-88141', 'Đối tác', '1.200.000', 'VNPay', tg('wr', 'PENDING'), '09:31'],
        { total: true, cells: ['Tổng trang', '', '4.540.000', '', '', ''] }
      ])) + pager('Hiển thị 1–3 / 1.248 dòng · 20 dòng mỗi trang'));
  };

  /* SCR-42 License và gói dịch vụ */
  S.lic = function (c) {
    var f = c.state.licF;
    var chips = [{ label: 'Tất cả (' + D.LIC.length + ')', on: f === 'all', a: { set: { licF: 'all' } } }].concat(D.LIC_ST.map(function (k) {
      return { label: k + ' (' + D.LIC.filter(function (r) { return r.st === k; }).length + ')', on: f === k, a: { set: { licF: k } } };
    }));
    var cols = 'grid-template-columns:210px 130px 150px 80px 120px 130px 120px 1fr 90px';
    var rows = D.LIC.filter(function (r) { return f === 'all' || r.st === f; }).map(function (r) {
      var retry = r.st === 'FULFILL_FAILED' && c.role === 'IE' ? btn('Gửi lại', { cf: 'cfRefulfill' }, 'btn sm') : '';
      return '<div class="gr" style="' + cols + '"><div class="mono" style="font-size:12px">' + r.code + '</div><div>' + r.tiem + '</div><div>' + r.goi + '</div><div class="mute">' + r.loai + '</div><div>' + r.order + '</div><div>' + tg(D.LIC_CLS[r.st], r.st) + '</div><div class="mute">' + r.han + '</div><div class="mute">' + r.note + '</div><div>' + retry + '</div></div>';
    }).join('');
    return col('<h2>License và gói dịch vụ</h2>' + scr('Mã màn: SCR-42 · Quyền: fulfillment:view, fulfillment:retry (chỉ IE) · API: GET /v1/entitlements, POST /v1/entitlements/{order_id}/retry') +
      lead('Mọi quyền lợi hệ thống tự giao sau khi tiền về: mã license (LICENSE) và đăng ký gói (SERVICE). Trạng thái giao quyền lợi lưu riêng với trạng thái thanh toán. Không ai tạo hay sửa mã bằng tay; chỉ Kỹ sư tích hợp được bấm Gửi lại khi hết lượt tự thử.') +
      U.chips(chips) +
      '<div class="card flush"><div class="grid-table" style="min-width:1160px"><div class="gh" style="' + cols + '"><div>Mã license, mã đăng ký</div><div>Tiệm</div><div>Gói</div><div>Loại</div><div>Order</div><div>Giao quyền lợi</div><div>Hiệu lực</div><div>Ghi chú</div><div></div></div>' + rows + '</div></div>' +
      lock('Gọi lại với cùng order_id luôn trả đúng mã cũ, không sinh mã thứ hai. Tự thử lại 6 lần trong 24 giờ (1, 5, 15 phút, rồi giãn dần). Quá hạn chưa gia hạn thì EXPIRED.'));
  };

  /* SCR-07 Chi tiền */
  S.payout = function (c) {
    return col('<h2>Chi tiền</h2>' + lead('Tạo lệnh chi cho người nhận, do NVINA hoặc tiệm chi. Mọi lệnh từ 100 triệu qua 2 cấp duyệt; người tạo không duyệt.') +
      scr('Mã màn: SCR-07 · Quyền: payout:create (Thủ quỹ) · payout:approve · API: POST /v1/payouts · POST /v1/payouts/{id}/approve · Use case: UC-PO-01 đến UC-PO-04') +
      row(card('<h3>Lệnh chi mới</h3>' + flush(table(['Mục', 'Giá trị', 'Kiểm tra'], [
        ['Đơn vị chi', 'NVINA', tg('in', 'payerType = NVINA')], ['Loại chi', 'Mua vào (nhà cung cấp)', tg('in', 'purpose = PURCHASE')],
        ['Tài khoản nguồn', 'VCB vận hành ***5530 (BANK_OPERATING)', tg('ok', 'Tách khỏi tiền thu hộ')], ['Số dư khả dụng', '640.000.000đ', tg('ok', 'Đủ chi')],
        ['Hạn mức ngày', 'còn 500.000.000 / 1.000.000.000đ', tg('ok', 'Trong hạn mức')], ['Người nhận', 'Công ty ABC · BIDV ***0937', tg('ok', 'Đã xác minh tên')],
        ['Số tiền', '120.000.000đ', tg('wr', 'Trên 100 triệu: duyệt 2 cấp')], ['Chứng từ', 'Hóa đơn HĐ-0192, đã gồm VAT', tg('wr', 'Hồ sơ thuế CHƯA ĐỦ')],
        ['Trạng thái ngân hàng nhận', 'BIDV hoạt động bình thường', tg('ok', 'Sẵn sàng')]
      ])) + '<div style="margin-top:10px">' + (c.can.payout ? btn('Gửi duyệt lệnh chi', { cf: 'cfPayout' }) : '<span class="mute">Lệnh NVINA do Thủ quỹ lập; lệnh của tiệm do người có quyền payout:create của tiệm lập.</span>') + '</div>', 'flex:1 1 380px') +
        card('<h3>Chuỗi duyệt 2 cấp</h3>' + dot('#14663B', '<span style="font-size:14px">Tạo lệnh · Thủ quỹ · 09:40</span>') + dot('#B37400', '<span style="font-size:14px">Cấp 1 · Kế toán trưởng · chờ</span>') +
          dot('#9AA5B4', '<span style="font-size:14px">Cấp 2 · CFO · chưa tới lượt</span>') + dot('#9AA5B4', '<span style="font-size:14px">Gửi ngân hàng · chưa</span>') +
          '<div class="mute" style="font-size:13px">Ba người khác nhau: tạo, duyệt 1, duyệt 2.</div>', 'flex:1 1 300px')) +
      row(card('<h3>Bút toán: NVINA chi mua vào (120.000.000đ gồm VAT, mẫu)</h3>' + flush(table(['Bước', 'Nợ', 'Có', 'Số tiền (đ)'], [
        ['Duyệt hóa đơn', 'OPEX_EXPENSE, VAT_INPUT', 'ACCOUNTS_PAYABLE', '120.000.000'], ['Ngân hàng xác nhận chi', 'ACCOUNTS_PAYABLE', 'PROVIDER_CLEARING', '120.000.000'], ['Sao kê hiện tiền ra', 'PROVIDER_CLEARING', 'BANK_OPERATING', '120.000.000']
      ])) + '<div class="mute" style="font-size:13px;margin-top:8px">Chi phí của NVINA chỉ đi từ BANK_OPERATING, không dùng BANK_TRUST (tiền khách). Thất bại: không có bút toán tiền, khoản phải trả giữ nguyên. Thuế suất là ví dụ, chờ Kế toán.</div>', 'flex:1 1 380px') +
        card('<h3>Bút toán: tiệm rút tiền 120.000.000đ, phí 10.000 + VAT 1.000 (mẫu)</h3>' + flush(table(['Bước', 'Nợ', 'Có', 'Số tiền (đ)'], [
          ['Sau duyệt: phong tỏa', 'USER_AVAILABLE', 'USER_LOCKED', '120.011.000'], ['Ngân hàng xác nhận chi', 'USER_LOCKED', 'PROVIDER_CLEARING', '120.000.000'],
          ['Ghi phí và VAT', 'USER_LOCKED', 'FEE_REVENUE 10.000, VAT_OUTPUT 1.000', '11.000'], ['Sao kê hiện tiền ra', 'PROVIDER_CLEARING', 'BANK_TRUST', '120.000.000']
        ])) + '<div class="mute" style="font-size:13px;margin-top:8px">Thất bại: giải tỏa USER_LOCKED về USER_AVAILABLE. Timeout (UNKNOWN): giữ phong tỏa, truy vấn trước khi gửi lại. Lệnh của tiệm là dòng C, chờ pháp chế xác nhận giấy phép.</div>', 'flex:1 1 380px')) +
      filter(['Mã lệnh / người nhận'], [['Trạng thái: tất cả', 'Chờ duyệt', 'Đã duyệt', 'Đã gửi ngân hàng', 'Đã chi', 'Không rõ (UNKNOWN)', 'Thất bại', 'Từ chối'], ['Đơn vị chi: tất cả', 'NVINA', 'Tiệm']]) +
      flush(table(['Mã lệnh', 'Đơn vị chi', 'Loại chi', 'Người nhận', 'Số tiền (đ)', 'Ngân hàng nhận', 'Trạng thái', 'Người tạo', 'Duyệt'], [
        ['PO-1119-03', 'NVINA', 'Mua vào', 'Công ty ABC', '120.000.000', 'BIDV', tg('wr', 'Chờ cấp 1'), 'Thủ quỹ', '0 / 2'],
        ['PO-1119-02', 'NVINA', 'Mua vào', 'Đối tác XYZ', '125.000.000', 'VCB', tg('wr', 'Chờ cấp 2'), 'Thủ quỹ', '1 / 2'],
        ['PO-1118-07', 'NVINA', 'Hoàn tiền (F5.1)', 'Hoàn khách', '2.000.000', 'MB', tg('ok', 'Đã chi'), 'Hỗ trợ', '1 / 1'],
        ['PO-1119-04', 'Tiệm Hưng Thịnh', 'Rút tiền', 'Chủ tiệm (VCB ***2210)', '20.000.000', 'VCB', tg('wr', 'Chờ cấp 1 (T1)'), 'Chủ tiệm', '0 / 1'],
        { total: true, cells: ['Tổng trang', '', '', '', '267.000.000', '', '', '', ''] }
      ])) + pager('Hiển thị 1–4 / 42 dòng · 20 dòng mỗi trang'));
  };

  /* SCR-08 Tiền treo */
  S.suspense = function (c) {
    var act = function () { return c.can.resolve ? btn2('Gán và ghi sổ', { cf: 'cfAssign' }) : '<span class="mute">Chỉ xem</span>'; };
    return col('<h2>Tiền treo (SUSPENSE)</h2>' + lead('Tiền đã về nhưng chưa biết thuộc về ai hoặc giao dịch nào. Phải có người phụ trách và hạn xử lý.') +
      scr('Mã màn: SCR-08 · Quyền: suspense:view · suspense:resolve (RC) · API: GET /v1/suspense · POST /v1/suspense/{id}/resolve · Use case: UC-SU-01') +
      row(kpi('Tổng tiền treo', '18.450.000đ', '7 khoản') + kpi('Quá 3 ngày', '2', 'cần xử lý hôm nay', '#7A4A00') + kpi('Quá 7 ngày', '1', 'leo thang kế toán trưởng', '#9B1C14') + kpi('Đã có gợi ý khớp', '4 / 7', 'tự gợi ý theo số tiền và nội dung'), 'g12') +
      filter(['Mã khoản / nội dung CK', 'Người phụ trách'], [['Lý do: tất cả', 'Thiếu mã order', 'Sai số tiền', 'Chưa rõ chủ'], ['Tuổi: tất cả', '&gt; 3 ngày', '&gt; 7 ngày']]) +
      flush(table(['Mã khoản', 'Số tiền (đ)', 'Tuổi', 'Lý do', 'Gợi ý khớp', 'Lịch sử xử lý', 'Người phụ trách', 'Thao tác'], [
        ['SUS-0412', '5.000.000', tg('er', '9 ngày'), 'Thiếu mã order', 'ORD-87001 (khớp số tiền) · tin cậy 92%', '3 bước · 17/11 gọi khách', 'Chuyên viên A', act()],
        ['SUS-0419', '2.100.000', tg('wr', '4 ngày'), 'Sai số tiền (thiếu 50.000)', 'ORD-87420 · tin cậy 71%', '2 bước', 'Chuyên viên A', act()],
        ['SUS-0431', '1.350.000', tg('in', '2 ngày'), 'Chưa rõ chủ', 'Không có gợi ý', '1 bước', 'Chưa phân công', tg('in', 'Chờ nhận')],
        ['SUS-0440', '10.000.000', tg('in', '1 ngày'), 'Thiếu mã order', 'ORD-88002 · tin cậy 88%', '0 bước', 'Chuyên viên B', act()],
        { total: true, cells: ['Tổng trang', '18.450.000', '', '', '', '', '', ''] }
      ])) + pager('Hiển thị 1–4 / 7 dòng · 20 dòng mỗi trang') +
      card('<h3>Lịch sử xử lý SUS-0412</h3>' + dot('#14663B', '<span style="font-size:14px">13/11 08:57 · Hệ thống: nhận tiền từ sao kê VCB, đưa vào tiền treo</span>') +
        dot('#4F46E5', '<span style="font-size:14px">14/11 · Chuyên viên A nhận xử lý</span>') + dot('#4F46E5', '<span style="font-size:14px">17/11 · Gọi khách xác nhận, chờ mã order</span>') +
        dot('#B37400', '<span style="font-size:14px">Hiện tại · Gợi ý ORD-87001, chờ gán</span>') +
        '<div class="mute" style="font-size:13px">Gán tiền treo là sinh bút toán: Nợ SUSPENSE, Có USER_AVAILABLE. Cần xác nhận và lý do.</div>'));
  };

  /* SCR-09 Sổ cái */
  S.ledger = function () {
    var src = function (id, t) { return '<b style="color:#3730A3;cursor:pointer" data-go="txn">' + id + '</b> (' + t + ')'; };
    return col('<h2>Sổ cái (Ledger)</h2>' + lead('Nhật ký bút toán kép, bất biến. Mỗi dòng truy ngược được về giao dịch nguồn. Không sửa, không xóa; sai thì ghi bút toán đảo.') +
      scr('Mã màn: SCR-09 · Quyền: ledger:view · API: GET /v1/ledger/entries · Use case: UC-LG-01') +
      U.banner('green', 'Bút toán cân: tổng Nợ = tổng Có = 2.450.000đ cho nhóm LDG-55021. Sổ cái chỉ do Core ghi.') +
      filter(['Mã giao dịch nguồn', 'Từ ngày – đến ngày'], [['Tài khoản: tất cả', 'USER_AVAILABLE', 'USER_LOCKED', 'PROVIDER_CLEARING', 'PROVIDER_FEE_EXPENSE', 'SUSPENSE', 'FEE_REVENUE', 'SERVICE_REVENUE', 'VAT_OUTPUT', 'BANK_TRUST'], ['Loại: tất cả', 'Thu', 'Chi', 'Hoàn', 'Điều chỉnh', 'Đảo']]) +
      flush(table(['Bút toán', 'Thời gian', 'Tài khoản', 'Nợ (đ)', 'Có (đ)', 'Số dư trước', 'Số dư sau', 'Giao dịch nguồn'], [
        ['LDG-55021-1', '19/11 09:14:09', 'PROVIDER_CLEARING', '2.450.000', '–', '118.600.000', '121.050.000', src('TXN-1119-0007', 'Thu')],
        ['LDG-55021-2', '19/11 09:14:09', 'USER_AVAILABLE', '–', '2.401.000', '36.000.000', '38.401.000', src('TXN-1119-0007', 'Thu')],
        ['LDG-55021-3', '19/11 09:14:09', 'FEE_REVENUE', '–', '49.000', '5.120.000', '5.169.000', src('TXN-1119-0007', 'Phí 2%')],
        ['LDG-55030-1', '19/11 10:02:41', 'USER_AVAILABLE', '120.000.000', '–', '38.401.000', '38.281.000', src('PO-1118-07', 'Chi')],
        ['LDG-55030-2', '19/11 10:02:41', 'BANK_TRUST', '–', '120.000.000', '2.260.000.000', '2.140.000.000', src('PO-1118-07', 'Chi')],
        { total: true, cells: ['Tổng trang', '', '', '122.450.000', '122.450.000', '', '', tg('ok', 'Cân')] }
      ])) + pager('Hiển thị 1–5 / 12.480 dòng · 20 dòng mỗi trang') +
      lock('Số dư trước/sau tính theo thứ tự ghi sổ của từng tài khoản. Bấm mã giao dịch nguồn để mở Chi tiết giao dịch. Xuất sổ cái cần quyền ledger:export và ghi nhật ký.'));
  };

  /* SCR-10 Đối soát nhà cung cấp */
  S.recon = function (c) {
    return col('<h2>Đối soát nhà cung cấp</h2>' + lead('So sổ của hệ thống với file của nhà cung cấp theo từng ngày. Năm nhóm kết quả.') +
      scr('Mã màn: SCR-10 · Quyền: recon:view · recon:approve · API: GET /v1/reconciliations · POST /v1/reconciliations/{id}/approve · Use case: UC-RC-01') +
      row(kpi('Khớp', '6.912', '98,6%', '#14663B') + kpi('Lệch số tiền', '12', 'cần điều chỉnh', '#9B1C14') + kpi('Thiếu (sổ có, NCC không)', '5', 'chờ NCC xác nhận', '#7A4A00') + kpi('Thừa (NCC có, sổ không)', '9', 'có thể mất ghi sổ', '#9B1C14') + kpi('Chưa xác định', '4', 'thiếu dữ liệu', '#7A4A00'), 'g12') +
      filter(['Từ ngày – đến ngày'], [['Nhà cung cấp: tất cả', 'VNPay', 'MoMo', 'Bank API'], ['Kết quả: tất cả', 'Khớp', 'Lệch', 'Thiếu', 'Thừa', 'Chưa xác định']]) +
      flush(table(['Ngày', 'Nhà cung cấp', 'Tổng dòng', 'Khớp', 'Lệch', 'Thiếu', 'Thừa', 'Chưa xác định', 'Trạng thái'], [
        ['19/11', 'VNPay', '1.988', '1.980', '3', '1', '2', '2', tg('wr', 'Còn 8 mục mở')],
        ['19/11', 'MoMo', '2.412', '2.412', '0', '0', '0', '0', tg('ok', 'Đã duyệt')],
        ['19/11', 'Bank API', '2.521', '2.520', '0', '0', '1', '0', tg('wr', 'Còn 1 mục mở')],
        ['18/11', 'VNPay', '1.940', '1.940', '0', '0', '0', '0', tg('ok', 'Đã duyệt')],
        { total: true, cells: ['Tổng trang', '', '8.861', '8.852', '3', '1', '3', '2', ''] }
      ])) + pager('Hiển thị 1–4 / 38 dòng · 20 dòng mỗi trang') +
      card('<h3>Dòng chênh lệch của VNPay 19/11</h3>' + flush(table(['Mã tham chiếu', 'Loại', 'Số sổ', 'Số NCC', 'Chênh', 'Gợi ý xử lý'], [
        ['VNP-7790', tg('er', 'Lệch'), '1.000.000', '990.000', '10.000', 'Bút toán điều chỉnh phí'],
        ['VNP-7793', tg('wr', 'Thiếu'), '450.000', '–', '450.000', 'Chờ NCC xác nhận 48 giờ'],
        ['VNP-7801', tg('er', 'Thừa'), '–', '320.000', '320.000', 'Ghi vào tiền treo'],
        ['VNP-7810', tg('wr', 'Chưa xác định'), '?', '?', '?', 'Thiếu cột mã đơn trong file']
      ])) + '<div class="row g8" style="margin-top:10px">' + btn('Xử lý chênh lệch', { go: 'reconq' }) + iff(c.can.approve, btn2('Duyệt kết quả đối soát', { cf: 'cfApprove' })) + '</div>'));
  };

  /* SCR-11 Nhập sao kê ngân hàng */
  S.stmt = function (c) {
    var sv = c.state.stmt, reset = { set: { stmt: 'idle' } };
    var flow = ['1. Xuất file ở ngân hàng', '2. Chọn tài khoản, tải file', '3. Hệ thống kiểm tra', '4. Xác nhận'].map(function (t) { return '<span class="tg in" style="padding:8px 12px">' + t + '</span><span class="mute">›</span>'; }).join('') +
      '<span class="tg ok" style="padding:8px 12px">5. Tự khớp, ra ngoại lệ</span><span class="mute">›</span><span class="tg in" style="padding:8px 12px">6. Xử lý, duyệt, chốt kỳ</span>';
    var upload = '';
    if (c.can.import) {
      var inner = '<div class="row g8" style="align-items:center;margin-bottom:10px"><span class="mute">Tài khoản:</span><span class="tg in" style="padding:6px 10px">Vietcombank ***4821 (tài khoản tập trung)</span></div>';
      if (sv === 'idle') inner += '<div class="row g8">' + btn('Chọn file: SK_VCB_19-11.csv', { set: { stmt: 'checked' } }) + btn2('Thử file lỗi: lệch số dư', { set: { stmt: 'error' } }) + btn2('Thử file đã nhập', { set: { stmt: 'dup' } }) + '</div>';
      if (sv === 'checked') inner += card('<b>Xem trước kết quả đọc file</b><div style="font-size:14px;margin-top:6px;line-height:1.7">Khoảng ngày: 19/11 · 428 dòng · Tổng có 1.284.500.000đ · Tổng nợ 836.200.000đ<br>Số dư đầu kỳ khớp số dư cuối kỳ file trước: ' + tg('ok', 'Đạt') + ' · Đầu + có − nợ = cuối: ' + tg('ok', 'Đạt') + ' · Đúng tài khoản: ' + tg('ok', 'Đạt') + '</div><div class="row g8" style="margin-top:10px">' + btn('Xác nhận nhập', { set: { stmt: 'done' } }) + btn2('Hủy', reset) + '</div>', 'background:#F6F8FB');
      if (sv === 'error') inner += U.banner('red', '<b>Bị chặn: lệch số dư.</b> Số dư đầu kỳ của file (412.300.000đ) khác số dư cuối kỳ file trước (412.000.000đ). Không nhập một phần. Hãy tải lại file mới từ ngân hàng, hoặc kiểm tra có dòng nào bị thiếu.') + '<div style="margin-top:8px">' + btn2('Làm lại', reset) + '</div>';
      if (sv === 'dup') inner += U.banner('amber', '<b>File này đã nhập lúc 08:57 hôm nay</b> (trùng mã băm SHA-256). Không nhập lại.') + '<div style="margin-top:8px">' + btn2('Làm lại', reset) + '</div>';
      if (sv === 'done') inner += card('<b>Đã nhập và tự khớp</b><div style="font-size:14px;margin-top:6px;line-height:1.7">428 dòng: khớp order 361 · khớp lô nhà cung cấp 58 · chưa rõ chủ (BANK_ONLY) 6 · sổ có mà sao kê không có (LEDGER_ONLY) 1 · lệch số tiền 2</div><div class="row g8" style="margin-top:10px">' + iff(c.can.resolve, btn('Xử lý 9 mục chênh lệch', { go: 'reconq' })) + btn2('Nhập file khác', reset) + '</div>', 'background:#F6F8FB');
      upload = card('<h3>Tải file sao kê</h3>' + inner);
    }
    var preview = iff(sv === 'checked', card('<h3>Xem trước file SK_VCB_19-11.csv (5 trong 428 dòng)</h3>' + flush(table(['Ngày', 'Mô tả', 'Nợ', 'Có', 'Số dư'], [
      ['19/11 07:02', 'CK ORD-88123 VNPAY', '–', '2.450.000', '414.750.000'], ['19/11 07:15', 'CK MOMO BATCH 1119', '–', '48.200.000', '462.950.000'],
      ['19/11 08:00', 'Phí dịch vụ ngân hàng', '11.000', '–', '462.939.000'], ['19/11 08:30', 'CK khong ro noi dung', '–', '5.000.000', '467.939.000'], ['19/11 08:41', 'Chi PO-1118-07', '2.000.000', '–', '465.939.000']
    ])) + '<div style="height:10px"></div>' + flush(table(['Kiểm tra', 'Kết quả'], [
      ['Trùng file (mã băm SHA-256)', tg('ok', 'Chưa nhập')], ['Số dư đầu kỳ = số dư cuối file trước', tg('ok', '412.000.000 = 412.000.000')],
      ['Số dư cuối = đầu + có − nợ', tg('ok', 'Khớp')], ['Không hở ngày', tg('ok', '18/11 → 19/11 liên tục')]
    ]))));
    return col('<h2>Nhập sao kê ngân hàng</h2>' + scr('Mã màn: SCR-11 · Quyền: statement:import · API: POST /v1/statements · Use case: UC-ST-01') +
      lead('Xuất sao kê từ internet banking, tải lên đây để hệ thống khớp với sổ và nhà cung cấp. Không lưu mật khẩu ngân hàng; file gốc được giữ nguyên kèm mã băm.') +
      card('<h3>Quy trình</h3><div class="row g8" style="align-items:center">' + flow + '</div>') +
      iff(sv === 'done', U.banner('green', 'Đã nhập file SK_VCB_19-11.csv, lưu file gốc và mã băm, nhật ký đã ghi.')) +
      iff(c.cannot.import, lock('Vai trò này chỉ xem. Chỉ Đối soát (RC) được nhập sao kê; Kế toán trưởng duyệt kết quả. Người nhập không duyệt lô của mình.')) +
      upload + preview + '<h3 style="margin:0">Lịch sử nhập sao kê</h3>' +
      flush(table(['Ngày nhập', 'Tài khoản', 'Khoảng ngày', 'Số dòng', 'Người nhập', 'Số dư', 'Trạng thái'], [
        ['19/11 08:57', 'VCB ***4821', '18/11', '391', 'Chuyên viên A (RC)', tg('ok', 'Khớp'), tg('wr', 'Còn 3 ngoại lệ')],
        ['18/11 09:02', 'VCB ***4821', '17/11', '402', 'Chuyên viên A (RC)', tg('ok', 'Khớp'), tg('ok', 'Đã duyệt')],
        ['18/11 09:05', 'BIDV ***0937', '17/11', '57', 'Chuyên viên A (RC)', tg('ok', 'Khớp'), tg('ok', 'Đã duyệt')]
      ])) + lock('Người duyệt kết quả (Kế toán trưởng) phải khác người nhập sao kê. Sao kê không tự sinh bút toán; mọi điều chỉnh qua bút toán điều chỉnh có lý do và duyệt theo bậc tiền (dữ liệu minh họa).'));
  };

  /* SCR-12 Chênh lệch sao kê */
  S.reconq = function (c) {
    var act = function (l) { return c.can.resolve ? btn(l, { go: 'txn', set: { lock: 'free', msg: '', ovr: false } }) : '<span class="mute" style="font-size:13px">Chỉ xem</span>'; };
    return col('<h2>Chênh lệch sao kê</h2>' + scr('Mã màn: SCR-12 · Quyền: recon:resolve · API: GET /v1/reconciliation-items · Use case: UC-RQ-01') +
      lead('Sau khi nhập sao kê, hệ thống tự khớp. Đây là phần còn lại cần người xử lý. Mục chênh lệch quá 2 ngày leo thang Kế toán trưởng, quá 5 ngày leo thang CFO (giá trị mẫu).') +
      card('<h3>Luồng: Nhập sao kê › Kết quả › <b>Chênh lệch</b> › Chi tiết dòng › Hàng chờ duyệt › Chốt kỳ</h3><div class="row g8" style="margin-top:8px">' +
        tg('ok', 'Khớp order 361') + tg('ok', 'Khớp lô 58') + tg('wr', 'BANK_ONLY 6') + tg('wr', 'LEDGER_ONLY 1') + tg('er', 'AMOUNT_DIFF 2') + tg('in', 'Tổng nghĩa vụ ví khớp BANK_TRUST: lệch 0đ') + '</div>') +
      iff(c.state.stmt === 'done', U.banner('green', 'Vừa nhập file SK_VCB_19-11.csv. Danh sách dưới đây là các dòng cần xử lý.')) +
      flush(table(['Mã dòng', 'Kết quả', 'Số tiền', 'Nội dung', 'Tuổi', 'Gợi ý', 'Thao tác'], [
        ['BK-0412', tg('wr', 'BANK_ONLY'), '2.000.000đ', 'CK ***7731 noi dung trong', '0 ngày', 'VA tổ chức Hưng Thịnh, 82%', act('Mở và gán')],
        ['BK-0418', tg('wr', 'BANK_ONLY'), '350.000đ', 'CK ***1290 PP240114', '1 ngày', 'Order PP-240114-0310', act('Mở và gán')],
        ['LG-0093', tg('wr', 'LEDGER_ONLY'), '1.200.000đ', 'Sổ ghi đã nhận, sao kê chưa có', '2 ngày', tg('er', 'Quá 2 ngày: leo thang CA'), act('Mở và xử lý')],
        ['BK-0377', tg('er', 'AMOUNT_DIFF'), 'lệch 1.000đ', 'Lô VNPay 18/11, phí khác biểu phí', '1 ngày', 'Đối chiếu nhà cung cấp', act('Mở và xử lý')]
      ])) +
      '<div class="row g8">' + btn2('Nhập sao kê khác', { go: 'stmt', set: { stmt: 'idle' } }) + iff(c.can.resolve, btn('Gửi đề xuất điều chỉnh lên duyệt', { go: 'queue' })) + iff(c.can.close, btn2('Sang chốt kỳ', { go: 'close' })) + '</div>' +
      lock('Mở một dòng sẽ vào Chi tiết giao dịch: lấy khóa sửa, gán tay hoặc đề xuất điều chỉnh. Người đang giữ khóa sẽ hiện ở banner; Kế toán trưởng có thể giật khóa kèm lý do (dữ liệu minh họa).'));
  };

  /* SCR-13 Tiền thực về */
  S.settle = function () {
    return col('<h2>Tiền thực về ngân hàng</h2>' + scr('Mã màn: SCR-13 · Quyền: settlement:view · API: GET /v1/settlements · Use case: UC-SE-01') +
      lead('So sánh số nhà cung cấp báo chuyển (settlement) với sao kê ngân hàng thực nhận.') +
      flush(table(['Ngày', 'Nhà cung cấp', 'Nhà cung cấp báo', 'Sao kê ngân hàng', 'Chênh lệch', 'Trạng thái'], [
        ['19/11', 'Bank API', '4.820.000.000đ', '4.820.000.000đ', '0đ', tg('ok', 'Khớp')],
        ['19/11', 'MoMo', '312.400.000đ', '312.400.000đ', '0đ', tg('ok', 'Khớp')],
        ['19/11', 'VNPay', '96.150.000đ', '93.000.000đ', '3.150.000đ', tg('er', 'Lệch')],
        ['20/11', 'ZaloPay', '–', '–', '–', tg('in', 'Chờ sao kê')]
      ])) + '<div class="row g8">' + btn2('Nhập sao kê (file)', { go: 'stmt', set: { stmt: 'idle' } }) + '</div>');
  };

  /* SCR-14 Chốt kỳ */
  S.close = function (c) {
    return col('<h2>Chốt kỳ</h2>' + lead('Khóa sổ một kỳ kế toán sau khi đủ điều kiện. Kỳ đã chốt không ghi thêm; muốn mở lại phải có lý do và duyệt.') +
      scr('Mã màn: SCR-14 · Quyền: period:create (Kế toán viên) · period:approve (Kế toán trưởng) · period:reopen · API: POST /v1/periods/{id}/submit · POST /v1/periods/{id}/approve · POST /v1/periods/{id}/reopen · Use case: UC-PC-01 đến UC-PC-04') +
      U.banner('red', '<b>Chưa thể chốt kỳ 11/2026.</b> Còn 2 điều kiện chưa đạt.') +
      row(card('<h3>Trạng thái kỳ 11/2026</h3><div class="row g6" style="align-items:center">' + tg('wr', 'DRAFT') + ' › ' + tg('in', 'Chờ duyệt') + ' › ' + tg('in', 'Đã duyệt') + ' › ' + tg('in', 'Đã khóa') + '</div><div class="mute" style="font-size:13px;margin-top:8px">Kế toán viên lập và gửi duyệt, Kế toán trưởng duyệt, hệ thống khóa kỳ. Bị từ chối thì về DRAFT kèm lý do.</div>', 'flex:1 1 360px') +
        card('<h3>Chính sách duyệt kỳ (tổ chức NVINA)</h3>' + flush(table(['Mục', 'Cấu hình'], [
          ['Quyền lập kỳ', 'period:create · Kế toán viên (AC)'], ['Quyền duyệt kỳ', 'period:approve · Kế toán trưởng (CA)'], ['Số cấp duyệt', 'Kỳ ngày 1 cấp · kỳ tháng 1 cấp (giá trị mẫu)'], ['Mở lại kỳ', '2 cấp: Kế toán trưởng đề nghị, CFO duyệt']
        ])) + '<div class="mute" style="font-size:13px;margin-top:8px">Người duyệt theo quyền được cấp trong tổ chức. Người lập không tự duyệt kỳ mình lập; một người không giữ cả hai quyền lập và duyệt; đổi chính sách qua hàng chờ duyệt.</div>', 'flex:1 1 360px')) +
      row(card('<h3>Điều kiện chốt (4 / 6)</h3><div class="row g8" style="margin-bottom:8px">' + btn2('Xử lý 9 chênh lệch', { go: 'reconq' }) + btn2('Mở hàng chờ duyệt', { go: 'queue' }) + '</div>' + flush(table(['Điều kiện', 'Kết quả'], [
        ['Đã nhập đủ sao kê mọi ngày trong kỳ', tg('ok', 'Đạt')], ['Đối soát nhà cung cấp đã duyệt hết', tg('ok', 'Đạt')], ['Sổ cái cân (Nợ = Có)', tg('ok', 'Đạt')],
        ['Số dư sổ cái = số dư ngân hàng', tg('ok', 'Đạt')], ['Chênh lệch sao kê còn mở', tg('er', '9 mục: chặn')], ['Yêu cầu chờ duyệt', tg('er', '2 yêu cầu: chặn')]
      ])), 'flex:1 1 360px') + card('<h3>Số dư theo tài khoản (đ)</h3>' + flush(table(['Tài khoản', 'Đầu kỳ', 'Cuối kỳ'], [
        ['USER_AVAILABLE', '31.200.000.000', '38.400.000.000'], ['BANK_TRUST', '2.050.000.000', '2.140.000.000'], ['SUSPENSE', '12.100.000', '18.450.000'], ['FEE_REVENUE', '150.300.000', '162.000.000']
      ])), 'flex:1 1 360px')) +
      card('<h3>Chênh lệch còn mở</h3>' + flush(table(['Nguồn', 'Số mục', 'Giá trị'], [['Sao kê VCB 19/11', '6', '12.350.000'], ['Đối soát VNPay 19/11', '3', '1.200.000']]))) +
      '<div class="row g8">' + iff(c.can.closeMake, btn('Lập đề nghị chốt kỳ (chưa đủ điều kiện)', { cf: 'cfCloseMake' }, 'btn dim')) +
      iff(c.can.close, btn('Duyệt chốt kỳ (chưa có đề nghị)', { cf: 'cfClose' }, 'btn dim') + btn2('Yêu cầu mở lại kỳ 10/2026', { cf: 'cfReopen' })) +
      iff(c.cannot.close, '<span class="mute">Kế toán viên lập đề nghị, Kế toán trưởng duyệt. Người lập không tự duyệt kỳ mình lập; vai trò khác chỉ xem.</span>') + '</div>' +
      card('<h3>Cơ chế mở lại kỳ</h3>' + flush(table(['Kỳ', 'Chốt lúc', 'Người lập / người duyệt', 'Mở lại'], [
        ['10/2026', '02/11 17:30', 'Kế toán viên / Kế toán trưởng', 'Chưa'],
        ['09/2026', '03/10 16:00', 'Kế toán viên / Kế toán trưởng', 'Có · 12/10 · lý do: sai phí VNPay · CA đề nghị, CFO duyệt (2 cấp)']
      ])) + '<div class="mute" style="font-size:13px;margin-top:8px">Mở lại cần: quyền period:reopen, lý do bằng chữ, duyệt đủ số cấp đã cấu hình (mặc định 2: CA đề nghị, CFO duyệt), ghi nhật ký; bút toán mới ghi vào kỳ mở, không sửa bút toán cũ.</div>'));
  };

  /* SCR-15 Báo cáo kế toán */
  S.report = function () {
    return col('<h2>Báo cáo kế toán</h2>' + lead('Báo cáo theo kỳ để nộp và lưu. Xuất có ghi nhật ký.') +
      scr('Mã màn: SCR-15 · Quyền: report:view · report:export · API: GET /v1/reports · Use case: UC-RP-01') +
      filter([], [['Kỳ: tất cả', '11/2026', '10/2026'], ['Loại: tất cả', 'Sổ cái tổng hợp', 'Doanh thu phí', 'Tiền treo', 'Đối soát']]) +
      flush(table(['Báo cáo', 'Kỳ', 'Tạo lúc', 'Trạng thái kỳ', 'Tải về'], [
        ['Sổ cái tổng hợp', '10/2026', '02/11', tg('ok', 'Đã chốt'), btn2('PDF') + ' ' + btn2('Excel')],
        ['Doanh thu phí', '10/2026', '02/11', tg('ok', 'Đã chốt'), btn2('Excel')],
        ['Tiền treo', '11/2026', '20/11', tg('wr', 'Kỳ đang mở'), btn2('Excel')]
      ])) + pager('Hiển thị 1–3 / 18 dòng · 20 dòng mỗi trang'));
  };
})();
