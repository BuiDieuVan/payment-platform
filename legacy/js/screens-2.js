/* Màn CMS phần 2: hồ sơ thuế, tổ chức và phí, partner, nhà cung cấp, quản trị */
(function () {
  var U = UI, tg = U.tg, table = U.table, flush = U.flush, scr = U.scr, lead = U.lead, lock = U.lock, card = U.card, col = U.col, row = U.row, dot = U.dot, kpi = U.kpi, btn = U.btn, btn2 = U.btn2, iff = U.iff, filter = U.filter, pager = U.pager;
  var TAX_LOCK = lock('Hệ thống chỉ kiểm tra hồ sơ và cảnh báo. Không tự kết luận khấu trừ VAT. Căn cứ NĐ 181/2025/NĐ-CP đang chờ pháp chế xác nhận.');
  var m13 = function (t) { return '<span class="mute" style="font-size:13px">' + t + '</span>'; };

  /* ---------- Hồ sơ thuế (NĐ 181) ---------- */
  S.inv = function () {
    return col('<h2>Quản lý hóa đơn mua vào</h2>' + scr('Mã màn: SCR-35 · Quyền: invoice:view, invoice:edit · API: GET /v1/invoices · POST /v1/invoices · Luồng: F9 (SRS mục 4) · Dữ liệu minh họa') +
      lead('Tiếp nhận hóa đơn nhà cung cấp, kiểm hợp lệ, gắn vào giao dịch chi. Hóa đơn là mắt xích đầu tiên của chuỗi hóa đơn, giao dịch, chứng từ.') +
      flush(table(['Số hóa đơn', 'Ký hiệu', 'Ngày', 'MST nhà cung cấp', 'Chưa VAT', 'VAT', 'Tổng (đã gồm VAT)', 'Trạng thái'], [
        ['0001234', 'C26TAA', '18/11/2026', '0101234567', '4.545.455', '454.545', '5.000.000', tg('ok', 'Hợp lệ')],
        ['0001240', 'C26TAA', '19/11/2026', '0309876543', '4.545.000', '454.000', '4.999.000', tg('in', 'Mới')],
        ['0001234', 'C26TAA', '20/11/2026', '0101234567', '2.000.000', '200.000', '2.200.000', tg('er', 'Trả lại: trùng số và ký hiệu')],
        ['0007781', 'C26TBB', '20/11/2026', '0102223334', '11.454.545', '1.145.455', '12.600.000', tg('ok', 'Đã gắn giao dịch')]
      ], { minWidth: 900 })) +
      U.rules(['Trùng số và ký hiệu hóa đơn: báo lỗi, không cho lưu.', 'Tổng phải bằng chưa VAT cộng VAT; lệch thì trả lại.', 'Giá trị đã gồm VAT là giá trị dùng để so ngưỡng (BR-181-02).']) + TAX_LOCK);
  };

  S.evid = function () {
    return col('<h2>Quản lý chứng từ thanh toán</h2>' + scr('Mã màn: SCR-36 · Quyền: evidence:view, evidence:edit · API: GET /v1/payment-evidence · POST /v1/payment-evidence · Luồng: F9 (SRS mục 4) · Dữ liệu minh họa') +
      lead('Lưu và liên kết chứng từ chuyển tiền (sao kê, lệnh chuyển, biên lai cổng) với hóa đơn và giao dịch. Người tải chứng từ không là người duyệt hồ sơ.') +
      flush(table(['Loại', 'Mã tham chiếu ngân hàng', 'Ngày', 'Số tiền', 'TK gửi', 'TK nhận', 'Hóa đơn, giao dịch', 'Trạng thái'], [
        ['Lệnh chuyển', 'FT26323A1B2C', '21/11/2026', '12.600.000', 'Nvina ***4471', 'Công ty ABC ***0937', '0007781 / PAY-0098', tg('ok', 'Đã liên kết')],
        ['Biên lai cổng', 'PP-240115-77', '21/11/2026', '5.000.000', 'Nvina ***4471', 'Công ty XYZ ***2208', '0001234 / PAY-0101', tg('wr', 'Chờ liên kết')],
        ['Sao kê', 'SK_VCB_19-11', '25/11/2026', '12.600.000', 'Nvina ***4471', 'Công ty ABC ***0937', '0007781 / PAY-0098', tg('wr', 'Bổ sung sau hạn')]
      ], { minWidth: 900 })) +
      U.rules(['Số tiền chứng từ phải khớp giao dịch; phương thức không phải tiền mặt (BR-181-04).', 'Thiếu một mắt xích hóa đơn, giao dịch, chứng từ thì hồ sơ CHƯA ĐỦ (BR-181-05).', 'Thay chứng từ tạo phiên bản mới, giữ bản cũ.']) + TAX_LOCK);
  };

  S.sched = function () {
    return col('<h2>Lịch thanh toán trả chậm, trả góp</h2>' + scr('Mã màn: SCR-37 · Quyền: schedule:view, schedule:edit · API: GET /v1/payment-schedules · Luồng: F9 (SRS mục 4) · Dữ liệu minh họa') +
      lead('Theo dõi từng kỳ của hợp đồng trả chậm, trả góp. Job chạy hằng ngày đặt cờ quá hạn thiếu chứng từ.') +
      flush(table(['Hợp đồng', 'Kỳ', 'Ngày đến hạn', 'Số tiền kỳ', 'Chứng từ kỳ', 'Trạng thái'], [
        ['HD-2026-014', '1/3', '15/11/2026', '10.000.000', 'Chưa có', tg('er', 'Quá hạn thiếu chứng từ')],
        ['HD-2026-014', '2/3', '15/12/2026', '10.000.000', '–', tg('in', 'Chưa đến hạn')],
        ['HD-2026-014', '3/3', '15/01/2027', '10.000.000', '–', tg('in', 'Chưa đến hạn')],
        ['HD-2026-009', '2/2', '10/11/2026', '6.500.000', 'FT26310Q9X', tg('ok', 'Đã thanh toán')]
      ], { minWidth: 900 })) +
      U.rules(['Tổng các kỳ bằng giá trị hợp đồng; kỳ sau không trước kỳ trước.', 'Đến hạn chưa có chứng từ: cờ QUÁ HẠN THIẾU CHỨNG TỪ, cảnh báo kế toán (BR-181-10).', 'Hệ thống không tự tính số thuế điều chỉnh; cho bổ sung chứng từ sau hạn, ghi ngày và người (BR-181-11).']) + TAX_LOCK);
  };

  S.offset = function () {
    return col('<h2>Bù trừ công nợ</h2>' + scr('Mã màn: SCR-38 · Quyền: offset:view, offset:edit · API: GET /v1/offsets · POST /v1/offsets · Luồng: F9 (SRS mục 4) · Dữ liệu minh họa') +
      lead('Lập hồ sơ bù trừ hai hoặc ba bên. Phần còn lại phải thanh toán đi theo luồng chi thông thường (F4).') +
      flush(table(['Các bên', 'Hợp đồng', 'Công nợ chiều 1', 'Công nợ chiều 2', 'Bù trừ', 'Còn phải trả', 'Trạng thái'], [
        ['Nvina và Công ty ABC', 'HD-2026-021', '10.000.000', '7.000.000', '7.000.000', '3.000.000', tg('wr', 'Chờ kế toán')],
        ['Nvina, ABC, XYZ (ba bên)', 'HD-2026-030', '8.000.000', '8.000.000', '8.000.000', '0', tg('in', 'Chờ xác nhận các bên')],
        ['Nvina và Công ty DEF', 'Chưa có', '4.000.000', '2.500.000', '–', '–', tg('er', 'Nháp: thiếu hợp đồng')]
      ], { minWidth: 900 })) +
      U.rules(['Thiếu hợp đồng quy định bù trừ hoặc biên bản đối chiếu thì không gửi duyệt (BR-181-08).', 'Số bù trừ không vượt công nợ mỗi chiều.', 'Các bên xác nhận công nợ trước khi chuyển kế toán.']) + TAX_LOCK);
  };

  S.third = function () {
    return col('<h2>Thanh toán bên thứ ba</h2>' + scr('Mã màn: SCR-39 · Quyền: thirdparty:view, thirdparty:edit · API: GET /v1/third-party-payments · Luồng: F9 (SRS mục 4) · Dữ liệu minh họa') +
      lead('Ghi nhận khoản do bên khác thanh toán thay bên mua; kiểm ủy quyền và đối chiếu bên nhận tiền với nhà cung cấp trên hóa đơn.') +
      flush(table(['Bên mua', 'Bên thanh toán', 'Bên nhận', 'Ủy quyền', 'Chứng từ chuyển tiền', 'Đối chiếu bên nhận', 'Trạng thái'], [
        ['Nvina', 'Công ty mẹ GHI', 'Công ty ABC', 'UQ-2026-05', 'Có', 'Khớp hóa đơn', tg('ok', 'Đã đủ hồ sơ')],
        ['Nvina', 'Ông Trần V.', 'Công ty XYZ', 'Chưa có', 'Có', 'Khớp hóa đơn', tg('er', 'Thiếu căn cứ')],
        ['Nvina', 'Công ty mẹ GHI', 'Công ty KLM', 'UQ-2026-06', 'Có', 'Lệch: hóa đơn ghi Công ty ABC', tg('wr', 'Lệch bên nhận')]
      ], { minWidth: 900 })) +
      U.rules(['Bên thanh toán khác bên mua thì bắt buộc ủy quyền và chứng từ chuyển tiền (BR-181-07).', 'Bên nhận phải khớp nhà cung cấp trên hóa đơn; lệch thì NGOẠI LỆ chuyển kế toán.', 'Thiếu căn cứ thì chặn gửi duyệt.']) + TAX_LOCK);
  };

  S.taxwarn = function () {
    var k = function (v, l, cl, go) { return '<div class="kpi" style="cursor:pointer" data-go="' + go + '"><div class="v" style="color:' + cl + '">' + v + '</div><div class="mute" style="font-size:13px">' + l + '</div></div>'; };
    return col('<h2>Cảnh báo thiếu chứng từ</h2>' + scr('Mã màn: SCR-40 · Quyền: taxreport:view · API: GET /v1/tax-files/alerts · Luồng: F9 (SRS mục 4) · Dữ liệu minh họa') +
      lead('Nhìn nhanh hồ sơ cần xử lý. Bấm thẻ để xem danh sách tương ứng; số liệu phải khớp danh sách giao dịch khi lọc cùng điều kiện.') +
      row(k('7', 'Giao dịch thiếu chứng từ', '#9B1C14', 'evid') + k('3', 'Kỳ quá hạn thiếu chứng từ', '#9B1C14', 'sched') + k('2', 'Bù trừ đang chờ', '#7A4A00', 'offset') + k('1', 'Bên thứ ba lệch bên nhận', '#7A4A00', 'third'), 'g12') +
      flush(table(['Tuổi quá hạn', 'Số kỳ', 'Số tiền'], [['1 đến 7 ngày', '2', '20.000.000'], ['8 đến 30 ngày', '1', '10.000.000'], ['Trên 30 ngày', '0', '0']])) +
      U.rules(['Chỉ hiển thị; kế toán xử lý ở SCR-35 đến SCR-39.', 'Báo cáo tình trạng hồ sơ thuế (mở rộng SCR-15) ghi rõ đây là kiểm tra hồ sơ, không phải kết luận khấu trừ.']) + TAX_LOCK);
  };

  /* ---------- Tổ chức, phí, duyệt ---------- */
  S.org = function () {
    return col('<h2>Tổ chức: Tiệm Hưng Thịnh</h2>' + scr('Mã màn: SCR-16 · Quyền: org:view, org:edit · API: GET /v1/organizations · Use case: UC-OR-01') +
      '<div class="row g8">' + tg('ok', 'ACTIVE') + tg('ok', 'KYB đã duyệt') + tg('in', 'Ngành: Cầm đồ') + tg('in', 'Hạng: Tiêu chuẩn') + '</div>' +
      row(card('<h3>Tài khoản</h3>' + table(['Loại', 'Khả dụng', 'Tạm giữ'], [['MAIN (VND)', '24.800.000đ', '2.000.000đ'], ['SAFE (VND)', '0đ', '0đ']]) +
        '<div class="row g8" style="margin-top:12px">' + btn2('Phong tỏa khẩn cấp') + '</div>', 'flex:1 1 340px') +
        card('<h3>Thành viên và vai trò trong tổ chức</h3>' + table(['Thành viên', 'Vai trò', 'Trạng thái'], [['Chủ tiệm', 'Chủ tiệm (OW)', tg('ok', 'Hoạt động')], ['Nhân viên quầy', 'Thu ngân (FN)', tg('ok', 'Hoạt động')]]), 'flex:1 1 340px')) +
      card('<h3>Hạn mức</h3><div class="mute" style="font-size:14px">Mỗi giao dịch 50.000.000đ · mỗi ngày 200.000.000đ · tổ chức chỉ được đặt thêm hạn mức chặt hơn.</div>'));
  };

  S.accounts = function () {
    return col('<h2>Tài khoản / Ví</h2>' + lead('Ví của user, ví nội bộ và tài khoản ngân hàng tập trung.') +
      scr('Mã màn: SCR-17 · Quyền: account:view · API: GET /v1/accounts · Use case: UC-AC-01') +
      filter(['Mã tài khoản / tổ chức'], [['Loại: tất cả', 'Ví user', 'Ví nội bộ', 'Ngân hàng']]) +
      flush(table(['Mã', 'Chủ sở hữu', 'Loại', 'Số dư (đ)', 'Trạng thái'], [
        ['ACC-0001', 'Nvina Pay', 'Ví nội bộ', '38.400.000.000', tg('ok', 'Hoạt động')],
        ['ACC-0207', 'Công ty ABC', 'Ví user', '1.240.000.000', tg('ok', 'Hoạt động')],
        ['BANK-VCB', 'VCB ***4821', 'Ngân hàng', '2.140.000.000', tg('ok', 'Đã đối chiếu')]
      ])) + pager('Hiển thị 1–3 / 64 dòng · 20 dòng mỗi trang'));
  };

  S.fees = function () {
    return col('<h2>Cấu hình phí</h2>' + lead('Biểu phí theo nhà cung cấp và loại giao dịch. Đổi phí có hiệu lực từ ngày chỉ định, cần duyệt.') +
      scr('Mã màn: SCR-18 · Quyền: fee:view · fee:edit · fee:vat:manage · fee:vat:approve · wait:policy:manage · API: GET /v1/fees · PUT /v1/fees/{id} · Use case: UC-FE-01, UC-FE-02, UC-WP-01') +
      filter(['Nhà cung cấp'], [['Trạng thái: tất cả', 'Đang áp dụng', 'Chờ duyệt']]) +
      flush(table(['Nhà cung cấp', 'Loại', 'Phí', 'Hiệu lực từ', 'Phiên bản', 'Trạng thái'], [
        ['VNPay', 'Thu QR', '2,0%', '01/10/2026', 'v3', tg('ok', 'Đang áp dụng')],
        ['MoMo', 'Thu ví', '1,8%', '01/10/2026', 'v2', tg('ok', 'Đang áp dụng')],
        ['VNPay', 'Thu QR', '1,9%', '01/12/2026', 'v4', tg('wr', 'Chờ duyệt')]
      ])) + pager('Hiển thị 1–3 / 9 dòng · 20 dòng mỗi trang') +
      card('<h3>VAT theo Fee Code và loại dịch vụ</h3><div class="mute" style="font-size:13px;margin-bottom:8px">Mỗi cặp (Fee Code, loại dịch vụ) có cấu hình riêng. Giao dịch lưu thuế suất tại thời điểm phát sinh; đổi cấu hình không đổi giao dịch cũ. Thuế suất là giá trị mẫu, chờ Kế toán.</div>' +
        flush(table(['Fee Code', 'Loại dịch vụ', 'Chịu VAT', 'Thuế suất', 'Cơ sở giá', 'Thu theo', 'Hiệu lực từ', 'Trạng thái'], [
          ['PAYOUT_FEE', 'PAYOUT', 'Có', '10% (mẫu)', 'Chưa VAT', 'Doanh thu', '01/10/2026', tg('ok', 'Đang áp dụng')],
          ['TOPUP_FEE', 'TOPUP', 'Có', '10% (mẫu)', 'Đã gồm VAT', 'Doanh thu', '01/10/2026', tg('ok', 'Đang áp dụng')],
          ['API_CALL_FEE', 'API_CALL', 'Có', '10% (mẫu)', 'Chưa VAT', 'Doanh thu', '01/10/2026', tg('ok', 'Đang áp dụng')],
          ['PSP_FEE_PASS', 'SERVICE', 'Không', '–', '–', 'Thu hộ (PASS_THROUGH)', '01/10/2026', tg('wr', 'Chờ Kế toán xác nhận')],
          ['PAYOUT_FEE', 'PAYOUT', 'Có', '8% (mẫu)', 'Chưa VAT', 'Doanh thu', '01/12/2026', tg('wr', 'Chờ CFO duyệt')]
        ])) + '<div class="mute" style="font-size:13px;margin-top:8px">Ví dụ giá đã gồm VAT: phí 100.000đ gồm VAT 10% ghi FEE_REVENUE 90.909 và VAT_OUTPUT 9.091. Không có cấu hình khớp thì hệ thống từ chối tính phí, không tự chọn thuế suất.</div>') +
      card('<h3>Chính sách thời hạn chờ trả nốt</h3><div class="mute" style="font-size:13px;margin-bottom:8px">Áp dụng cho chuyển khoản vào tài khoản định danh. Thời hạn lưu vào order khi tạo; đổi cấu hình không đổi order đang chạy. Giới hạn mẫu: từ 1 giờ đến 7 ngày.</div>' +
        flush(table(['Loại giao dịch', 'Phương thức', 'Thời hạn chờ', 'Mốc thông báo', 'Khi hết hạn', 'Trạng thái'], [
          ['LICENSE, SERVICE', 'Tài khoản định danh', '24 giờ (mặc định)', '12 giờ, 2 giờ trước hạn', 'Giữ tiền trong ví', tg('ok', 'Đang áp dụng')],
          ['TOPUP', 'Tài khoản định danh', '72 giờ', '24 giờ, 2 giờ trước hạn', 'Giữ tiền trong ví', tg('ok', 'Đang áp dụng')],
          ['API_CALL (gói trả trước)', 'Tài khoản định danh', '48 giờ', '24 giờ', 'Hoàn về nguồn (chờ duyệt)', tg('wr', 'Chờ duyệt')]
        ])) + '<div class="mute" style="font-size:13px;margin-top:8px">Hết hạn mà vẫn thiếu: order EXPIRED, số tiền đã chuyển vẫn nằm ở ví của tiệm. Ví và thẻ không áp dụng vì số tiền cố định theo order.</div>'));
  };

  S.limits = function () {
    return col('<h2>Hạn mức giao dịch</h2>' + lead('Hạn mức theo tổ chức, loại giao dịch và bậc duyệt.') +
      scr('Mã màn: SCR-19 · Quyền: limit:view · limit:edit · API: GET /v1/limits · Use case: UC-LM-01') +
      filter(['Tổ chức'], [['Loại: tất cả', 'Thu', 'Chi', 'Hoàn']]) +
      flush(table(['Tổ chức', 'Loại', 'Mỗi giao dịch (đ)', 'Mỗi ngày (đ)', 'Bậc duyệt', 'Trạng thái'], [
        ['Nvina Pay', 'Chi', '500.000.000', '1.000.000.000', 'T1 dưới 1 triệu · T2 đến 100 triệu · T3 đến 500 triệu', tg('ok', 'Hiệu lực')],
        ['Công ty ABC', 'Thu', '200.000.000', '2.000.000.000', '–', tg('ok', 'Hiệu lực')]
      ])) + pager('Hiển thị 1–2 / 12 dòng · 20 dòng mỗi trang'));
  };

  S.queue = function (c) {
    return col('<h2>Hàng chờ duyệt</h2>' + lead('Mọi yêu cầu cần người thứ hai duyệt: chi tiền, điều chỉnh, gán tiền treo, mở lại kỳ, cấu hình VAT, chính sách thời hạn chờ.') +
      scr('Mã màn: SCR-20 · Quyền: approval:view · approval:decide (theo bậc) · API: GET /v1/approvals · POST /v1/approvals/{id}/decide · Use case: UC-AP-01') +
      U.banner('amber', 'Có 2 yêu cầu quá 4 giờ chưa duyệt.') +
      filter(['Mã yêu cầu / người tạo'], [['Loại: tất cả', 'Chi tiền', 'Điều chỉnh', 'Gán tiền treo', 'Mở lại kỳ', 'Cấu hình VAT', 'Chính sách thời hạn chờ'], ['Trạng thái: tất cả', 'Chờ duyệt', 'Đã duyệt', 'Từ chối', 'Rút lại']]) +
      flush(table(['Mã', 'Loại', 'Số tiền (đ)', 'Người tạo', 'Người duyệt kế', 'Hạn mức bậc', 'Lý do', 'Trạng thái', 'Lịch sử duyệt'], [
        ['AP-2211', 'Chi tiền (NVINA mua vào)', '120.000.000', 'Thủ quỹ', 'Kế toán trưởng', 'T2: 100 triệu đến dưới 1 tỷ', 'Thanh toán đối tác ABC', tg('wr', 'Chờ cấp 1'), 'Chưa có'],
        ['AP-2210', 'Chi tiền (NVINA mua vào)', '125.000.000', 'Thủ quỹ', 'CFO', 'T2: 100 triệu đến dưới 1 tỷ', 'Thanh toán đối tác XYZ', tg('wr', 'Chờ cấp 2'), 'Cấp 1: Kế toán trưởng duyệt 09:10'],
        ['AP-2207', 'Điều chỉnh', '10.000', 'Chuyên viên A', 'Kế toán trưởng', 'T0: dưới 5 triệu', 'Lệch phí VNP-7790', tg('ok', 'Đã duyệt'), 'Kế toán trưởng duyệt 18/11 16:20'],
        ['AP-2205', 'Gán tiền treo', '5.000.000', 'Chuyên viên A', 'Kế toán trưởng', 'T1: 5 đến dưới 100 triệu', 'SUS-0412 khớp ORD-87001', tg('wr', 'Chờ cấp 1'), 'Chưa có'],
        ['AP-2213', 'Chi tiền (tiệm rút tiền)', '20.000.000', 'Chủ tiệm Hưng Thịnh', 'Kế toán trưởng', 'T1: 5 đến dưới 100 triệu', 'Rút về VCB ***2210', tg('wr', 'Chờ cấp 1'), 'Chưa có'],
        ['AP-2214', 'Mở lại kỳ', '–', 'Kế toán trưởng', 'CFO', 'Mở lại kỳ: 2 cấp', 'Sai phí VNPay kỳ 10/2026', tg('wr', 'Chờ cấp 2'), 'Cấp 1: Kế toán trưởng đề nghị 09:05'],
        ['AP-2215', 'Cấu hình VAT', '–', 'Quản lý ngành', 'CFO', 'Đổi biểu phí: CFO duyệt', 'PAYOUT_FEE · PAYOUT · 8% từ 01/12 (mẫu)', tg('wr', 'Chờ cấp 1'), 'Chưa có'],
        ['AP-2216', 'Chính sách thời hạn chờ', '–', 'Quản lý ngành', 'Kế toán trưởng', 'Chính sách thời hạn chờ: 1 cấp', 'API_CALL · 48 giờ · hoàn về nguồn', tg('wr', 'Chờ cấp 1'), 'Chưa có'],
        { total: true, cells: ['Tổng chờ', '265.000.000', '', '', '', '', '', '', ''] }
      ])) + pager('Hiển thị 1–8 / 8 dòng · 20 dòng mỗi trang') +
      '<div class="row g8">' + (c.can.approve ? btn('Duyệt yêu cầu đã chọn', { cf: 'cfApprove' }) + btn2('Từ chối (nhập lý do)', { cf: 'cfReject' }) :
        '<span class="mute">Chỉ Kế toán trưởng / CFO duyệt. Người tạo không tự duyệt yêu cầu của mình.</span>') + '</div>');
  };

  /* ---------- Partner cắm vào ---------- */
  S.pmgr = function (c) {
    var only = m13('Chỉ Admin nền tảng thao tác');
    return col('<h2>Quản lý partner</h2>' + scr('Mã màn: SCR-32 · Quyền: partner:manage · API: POST /v1/partners, POST /v1/partners/{id}/status · Use case: UC-PT-04') +
      lead('Admin nền tảng tạo hồ sơ và đề nghị đổi trạng thái partner. Rủi ro duyệt mọi lần kích hoạt, tạm ngưng, mở lại hoặc đóng. Người đề nghị không tự duyệt.') +
      flush(table(['Partner', 'Trạng thái', 'Môi trường', 'Số tiệm', 'Order hôm nay', 'Thao tác'], [
        ['<b>Cầm đồ</b>', tg('ok', 'Hoạt động'), 'Thật', '312', '1.248', c.can.padmin ? btn2('Đề nghị tạm ngưng', { cf: 'cfPSusp' }) + ' ' + btn2('Đề nghị đóng', { cf: 'cfPClose' }) : only],
        ['<b>Karaoke ABC</b>', tg('in', 'Thử nghiệm'), 'Thử', '0', '12 (thử)', c.can.padmin ? btn('Kích hoạt', { cf: 'cfPAct' }) : m13('Rủi ro đã duyệt hồ sơ; chờ Admin nền tảng kích hoạt')],
        ['<b>Lưu trú XYZ</b>', tg('wr', 'Nháp, chờ duyệt hồ sơ'), 'Chưa cấp', '0', '–', c.can.padmin ? btn2('Mở hồ sơ', { go: 'newp', set: { np: 0 } }) : m13('Chờ Rủi ro duyệt')]
      ])) +
      row(card('<h3>Đề nghị chờ Rủi ro duyệt</h3>' + dot('#C77700', '<b>Tạm ngưng Cầm đồ</b><div class="mute" style="font-size:13px">Admin nền tảng đề nghị lúc 10:12 · lý do: khóa API có dấu hiệu lộ (ví dụ)</div>') +
        (c.can.pdecide ? '<div class="row g8" style="margin-top:8px">' + btn('Duyệt đề nghị', { cf: 'cfPOk' }) + btn2('Từ chối', { cf: 'cfReject' }) + '</div>' : '<div class="mute" style="font-size:13px;margin-top:8px">Chỉ Rủi ro được duyệt.</div>'), 'flex:1 1 340px') +
        card('<h3>Vòng đời partner</h3>' + dot('#4F46E5', 'Nháp, Thử nghiệm, Hoạt động, Tạm ngưng, Đóng.') + dot('#4F46E5', 'Mỗi lần đổi trạng thái ghi nhật ký kiểm toán, kèm người đề nghị, người duyệt và lý do.') +
          dot('#4F46E5', 'Tạm ngưng hoặc đóng không sửa sổ cái: tiền và bút toán cũ giữ nguyên.'), 'flex:1 1 340px')) +
      lock('Admin nền tảng không mặc nhiên có quyền duyệt chi, hoàn, điều chỉnh hay chốt kỳ.'));
  };

  S.partner = function (c) {
    var pt = c.state.pTab;
    var tabs = [['ov', 'Tổng quan'], ['key', 'Khóa và webhook'], ['pkg', 'Gói bán'], ['rec', 'Đối soát theo partner']].map(function (d) { return { label: d[1], on: pt === d[0], a: { set: { pTab: d[0] } } }; });
    var body = '';
    if (pt === 'ov') body = row(card('<h3>Hồ sơ</h3>' + U.kvTable([['Ngành', 'Karaoke'], ['Ứng dụng (app_id)', 'app_karaoke_abc'], ['Kênh', 'APP, WEB'], ['Môi trường', tg('in', 'Thử nghiệm')], ['Người phụ trách', 'Quản lý ngành Karaoke']]), 'flex:1 1 340px') +
      card('<h3>Sẵn sàng bật thật?</h3>' + dot('#14663B', 'Hồ sơ, khóa, kênh: đã khai báo') + dot('#14663B', 'Gói bán: 3 gói đã duyệt') + dot('#14663B', 'Webhook gửi thử: phản hồi 200') + dot('#14663B', '12 order thử: đối soát khớp') +
        '<div style="margin-top:10px">' + (c.can.chApprove ? btn('Bật môi trường thật', { cf: 'cfGoLive' }) : m13('Chỉ Rủi ro bật môi trường thật')) + '</div>', 'flex:1 1 320px'));
    if (pt === 'key') body = row(card('<h3>Khóa API</h3>' + U.kvTable([['Môi trường thử', 'pk_test_••••••••a91c'], ['Hiệu lực', 'đến 20/02/2027'], ['Lần đổi gần nhất', 'chưa đổi']]) +
      '<div style="margin-top:10px">' + (c.can.cred ? btn2('Đổi khóa API', { cf: 'cfKey' }) : m13('Chỉ Tích hợp (IE) đổi khóa. Khóa mới chỉ hiện một lần.')) + '</div>', 'flex:1 1 340px') +
      card('<h3>Webhook ra</h3>' + U.kvTable([['Địa chỉ nhận', 'https://api.karaoke-abc.example/webhook'], ['Sự kiện', 'payment.completed, payment.failed'], ['Chữ ký', 'HMAC, khóa riêng của partner'], ['Lần gửi thử gần nhất', tg('ok', '200 · 0,6 giây')]]) +
        '<div style="margin-top:10px">' + (c.can.cred ? btn2('Gửi thử webhook', { cf: 'cfWh' }) : m13('Chỉ IE gửi thử và gửi lại')) + '</div>', 'flex:1 1 340px'));
    if (pt === 'pkg') body = flush(table(['Mã gói', 'Tên', 'Loại', 'Giá', 'Trạng thái'], [
      ['KRK-LIC-12', 'Karaoke Pro 12 tháng', 'LICENSE', '4.800.000đ', tg('ok', 'Đã duyệt')], ['KRK-SMS-1K', 'Gói 1.000 tin nhắn', 'SERVICE', '250.000đ', tg('ok', 'Đã duyệt')], ['KRK-TOP', 'Nạp ví', 'TOPUP', 'tự chọn', tg('ok', 'Đã duyệt')]
    ])) + m13('Giá và thuế do Kế toán trưởng duyệt ở Danh mục gói (SCR-28).');
    if (pt === 'rec') body = flush(table(['Ngày', 'Order COMPLETED', 'Webhook đã giao', 'Webhook lỗi', 'Doanh thu ghi sổ', 'Hóa đơn đã xuất', 'Chênh lệch'], [
      ['20/11', '12', '12', '0', '0 (thử nghiệm)', '0', tg('ok', '0')], ['19/11', '9', '9', '0', '0 (thử nghiệm)', '0', tg('ok', '0')]
    ])) + m13('Đối soát theo partner so ba thứ: order đã ghi sổ, webhook đã giao đủ, hóa đơn đã xuất. Đối soát tiền với nhà cung cấp và ngân hàng vẫn ở SCR-10, SCR-11, SCR-12.');
    return col('<div class="head-row"><h2>Chi tiết partner: Karaoke ABC</h2>' + scr('Mã màn: SCR-31 · Quyền: partner:view, app:credential, webhook:resend · API: GET /v1/partners/{id} · Use case: UC-PT-02') + '</div>' +
      U.chips(tabs) + body + lock('Partner nào cũng dùng đúng một bộ màn này. Thêm partner không thêm màn.'));
  };

  S.newp = function (c) {
    var np = c.state.np;
    var chips = ['1 Thông tin', '2 Khóa API', '3 Kênh', '4 Gói bán', '5 Webhook', '6 Gửi duyệt'].map(function (l, i) { return { label: l, on: np === i, a: { set: { np: i } } }; });
    var lbl = function (t) { return '<div class="mute" style="font-size:12px">' + t + '</div>'; };
    var steps = [
      '<h3>1. Thông tin partner</h3><div class="row g12"><div>' + lbl('Tên partner') + '<input value="Karaoke ABC"></div><div>' + lbl('Ngành') + '<select><option>Karaoke</option><option>Lưu trú</option><option>Khác</option></select></div><div>' + lbl('Người liên hệ kỹ thuật') + '<input value="Nguyễn Văn A"></div></div>',
      '<h3>2. Ứng dụng và khóa API</h3><div style="font-size:14px;line-height:1.7">Hệ thống tạo app_id và khóa môi trường thử. Khóa chỉ hiện một lần; partner phải lưu ngay.</div><div class="row g8" style="margin-top:8px;align-items:center"><input value="app_karaoke_abc" style="min-width:240px">' + (c.can.cred ? btn2('Tạo khóa thử', { set: { gm: 'Đã tạo khóa thử pk_test_••••••••a91c. Khóa chỉ hiện một lần.' } }) : m13('Chỉ Tích hợp (IE) tạo khóa')) + '</div>',
      '<h3>3. Kênh được dùng</h3><div class="row g12" style="font-size:14px"><label><input type="checkbox" checked style="min-height:0"> APP</label><label><input type="checkbox" checked style="min-height:0"> WEB</label><label><input type="checkbox" style="min-height:0"> ZALO</label><label><input type="checkbox" style="min-height:0"> TELE</label><label><input type="checkbox" style="min-height:0"> STORE</label></div><div class="mute" style="font-size:13px;margin-top:8px">Chỉ chọn trong danh mục kênh chuẩn. Kênh mới do Quản lý ngành đề xuất, Rủi ro duyệt.</div>',
      '<h3>4. Gói bán</h3><div style="font-size:14px;line-height:1.7">Khai báo ở Danh mục gói (SCR-28): mã gói, loại (LICENSE, SERVICE, TOPUP), giá. Kế toán trưởng duyệt giá và thuế. Đã khai báo 3 gói.</div><div style="margin-top:8px">' + btn2('Mở Danh mục gói', { go: 'catalog' }) + '</div>',
      '<h3>5. Webhook và chạy thử</h3><div>' + lbl('Địa chỉ nhận webhook') + '<input value="https://api.karaoke-abc.example/webhook" style="min-width:320px"></div><div class="mute" style="font-size:13px;margin-top:8px">Sau khi duyệt, partner gọi thử 1 order thử nghiệm và nhận webhook; Tích hợp xem kết quả ở Chi tiết partner.</div>',
      '<h3>6. Gửi duyệt</h3><div style="font-size:14px;line-height:1.7">Hồ sơ gồm ứng dụng, khóa thử, 2 kênh, 3 gói, webhook. Người đề xuất không tự duyệt; Rủi ro duyệt, rồi bật môi trường thật.</div><div style="margin-top:10px">' + btn('Gửi hồ sơ cho Rủi ro duyệt', { cf: 'cfNewp' }) + '</div>'
    ];
    return col('<div class="head-row"><h2>Đăng ký partner mới</h2>' + scr('Mã màn: SCR-30 · Quyền: channel:create, app:credential · API: POST /v1/partners · Use case: UC-PT-03') + '</div>' +
      U.chips(chips) + card(steps[np] + '<div class="row g8" style="margin-top:14px">' + btn2('Quay lại', { set: { np: Math.max(0, np - 1) } }) + btn('Tiếp', { set: { np: Math.min(5, np + 1) } }) + '</div>'));
  };

  S.catalog = function (c) {
    return col('<div class="head-row"><h2>Danh mục gói</h2>' + scr('Mã màn: SCR-28 · Quyền: package:view, package:edit (PM), package:approve (CA) · API: GET, POST /v1/packages · Use case: UC-PK-01') + iff(c.can.pkg, btn('Thêm gói mới', { cf: 'cfPkg' })) + '</div>' +
      lead('Gói là thứ tiệm mua: license, dịch vụ hoặc nạp ví. Core ghi sổ theo loại gói. Hệ thống mới cắm vào chỉ cần khai báo gói ở đây.') +
      flush(table(['Mã gói', 'Tên', 'Partner', 'Loại', 'Giá', 'Thuế', 'Trạng thái'], [
        ['CD-LIC-12', 'Cầm đồ Pro 12 tháng', 'Cầm đồ', 'LICENSE', '6.000.000đ', 'theo cấu hình', tg('ok', 'Đang bán')],
        ['CD-SVC-SMS', 'Gói nhắn tin khách vay', 'Cầm đồ', 'SERVICE', '300.000đ', 'theo cấu hình', tg('ok', 'Đang bán')],
        ['CD-TOP', 'Nạp ví tiệm', 'Cầm đồ', 'TOPUP', 'tự chọn', 'không (xuất khi dùng)', tg('ok', 'Đang bán')],
        ['KRK-LIC-12', 'Karaoke Pro 12 tháng', 'Karaoke ABC', 'LICENSE', '4.800.000đ', 'theo cấu hình', tg('wr', 'Chờ duyệt giá')]
      ])) + lock('Thuế suất và thời điểm xuất hóa đơn do Kế toán trưởng chốt. Dữ liệu minh họa. Giá gói mới cần Kế toán trưởng duyệt ở Hàng chờ duyệt.'));
  };

  S.apps = function (c) {
    var appr = c.can.chApprove ? '<div class="row g6">' + btn('Duyệt', { cf: 'cfApprove' }) + btn2('Từ chối', { cf: 'cfReject' }) + '</div>' : m13('Chờ Rủi ro duyệt');
    return col('<div class="head-row"><h2>Kênh và Ứng dụng tích hợp</h2>' + scr('Mã màn: SCR-22 · Quyền: channel:create, channel:approve, app:credential · API: GET, POST /v1/channels, /v1/apps · Use case: UC-CH-01') + iff(c.can.newp, btn('Đăng ký partner mới', { go: 'newp', set: { np: 0 } })) + '</div>' +
      lead('Mỗi ứng dụng cắm vào Nền tảng thanh toán có khóa API riêng. Máy chủ gán ứng dụng từ khóa; ứng dụng chỉ được dùng các kênh đã đăng ký.') +
      flush(table(['Ứng dụng', 'Tổ chức, ngành', 'Kênh được dùng', 'Môi trường', 'Trạng thái', 'Thao tác'], [
        ['Cầm đồ App', 'Cầm đồ', 'APP, WEB', 'Thật', tg('ok', 'Hoạt động'), m13('–')],
        ['Bot Zalo Hưng Thịnh', 'Tiệm Hưng Thịnh', 'ZALO', 'Thật', tg('ok', 'Hoạt động'), c.can.cred ? btn2('Đổi khóa API', { cf: 'cfKey' }) : m13('Chỉ IE đổi khóa')],
        ['Bot Telegram Cầm đồ', 'Cầm đồ', 'TELE', 'Thật', tg('wr', 'Cảnh báo lỗi cao'), m13('Xem ở Nguồn tiền theo kênh')],
        ['Fanpage Messenger Cầm đồ', 'Cầm đồ', 'FB', 'Thử nghiệm', tg('in', 'Chờ duyệt'), appr],
        ['Karaoke ABC (partner mới)', 'Karaoke', 'APP, WEB', 'Thử nghiệm', tg('in', 'Chờ duyệt'), '<div class="row g6">' + iff(c.can.chApprove, btn('Duyệt', { cf: 'cfApprove' })) + btn2('Mở partner', { go: 'partner', set: { pTab: 'ov' } }) + '</div>'],
        ['Đối tác Vay nhanh X', 'Đối tác', 'PARTNER_API', 'Thật', tg('ok', 'Hoạt động'), m13('–')]
      ])) +
      row(card('<h3>Danh mục kênh chuẩn</h3>' + table(['Mã', 'Kênh', 'Trạng thái'], [
        ['APP', 'Ứng dụng di động', tg('ok', 'Bật')], ['WEB', 'Cổng web khách', tg('ok', 'Bật')], ['ZALO', 'Zalo OA, mini app', tg('ok', 'Bật')], ['TELE', 'Telegram bot', tg('ok', 'Bật')],
        ['FB', 'Facebook, Messenger', tg('ok', 'Bật')], ['STORE', 'Quầy, QR in', tg('ok', 'Bật')], ['PARTNER_API', 'Ứng dụng đối tác', tg('ok', 'Bật')], ['OTHER', 'Khác (cần gán lại)', tg('in', 'Mặc định')]
      ]), 'flex:1 1 360px') + card('<h3>Quy tắc ghi nhận kênh</h3>' + dot('#4F46E5', '<b>Ứng dụng</b> do máy chủ gán từ khóa API, không nhận từ dữ liệu gửi lên.') +
        dot('#4F46E5', '<b>Kênh</b> do ứng dụng gửi, phải nằm trong danh sách đã đăng ký cho ứng dụng đó.') + dot('#4F46E5', '<b>Kênh gốc</b> ghi cố định cùng bút toán; gán lại chỉ đổi kênh hiệu lực cho thống kê.') +
        dot('#C77700', '<b>Thiếu kênh</b>: vào hàng chờ "Giao dịch chưa gán kênh".'), 'flex:1 1 320px')) +
      lock('Thêm kênh mới: Quản lý ngành đề xuất, Rủi ro duyệt. Người đề xuất không tự duyệt. Kênh không xóa, chỉ ngừng.'));
  };

  S.unassigned = function (c) {
    var act = c.can.attrib ? btn('Mở và gán', { go: 'txn', set: { lock: 'free', msg: '', ovr: false } }) : m13('Chỉ xem');
    return col('<h2>Giao dịch chưa gán kênh</h2>' + scr('Mã màn: SCR-23 · Quyền: attribution:reassign · API: GET /v1/transactions?channel=none · Use case: UC-CH-02') +
      lead('Tiền về không kèm kênh hoặc không có đơn (chuyển khoản vào tài khoản ảo, ứng dụng không gửi mã kênh). Gán kênh chỉ ảnh hưởng thống kê; bút toán sổ cái và kênh gốc không đổi.') +
      flush(table(['Mã', 'Số tiền', 'Nguồn gốc', 'Gợi ý kênh (điểm tin cậy)', 'Trạng thái', 'Thao tác'], [
        ['UNA-0412', '2.000.000đ', 'Chuyển vào VA tổ chức Hưng Thịnh, 09:02', 'ZALO · 82%', tg('wr', 'Chưa gán'), act],
        ['UNA-0413', '350.000đ', 'API của ứng dụng Đối tác Vay nhanh X, thiếu channel_code', 'PARTNER_API · 99%', tg('wr', 'Chưa gán'), act],
        ['UNA-0414', '5.000.000đ', 'Webhook ngân hàng, không có mã QR', 'Không có gợi ý', tg('in', 'Đang khóa sửa: Chuyên viên A'), m13('Chỉ xem đến khi khóa được nhả')]
      ])) + lock('Giao dịch chưa gán kênh quá 3 ngày leo thang lên Kế toán trưởng. Mục tiêu: tỷ lệ chưa gán dưới 1%.'));
  };

  S.webhook = function (c) {
    var resend = c.role === 'IE' || c.role === 'CA' ? btn2('Gửi lại', { set: { gm: 'Đã đưa sự kiện payment.completed của PP-240117-0036 vào hàng gửi lại. Nhật ký đã ghi.' } }) : m13('Chỉ IE, CA gửi lại');
    return col('<h2>Webhook ra cho hệ thống ngành</h2>' + scr('Mã màn: SCR-24 · Quyền: webhook:view, webhook:resend · API: GET /v1/webhooks · Use case: UC-WH-01') +
      flush(table(['Sự kiện', 'Ngành', 'Order', 'Số lần gửi', 'Phản hồi', 'Trạng thái', 'Thao tác'], [
        ['payment.completed', 'Cầm đồ', 'PP-240117-0040', '1', '200', tg('ok', 'Đã giao'), m13('–')],
        ['payment.completed', 'Cầm đồ', 'PP-240117-0036', '6', '503', tg('er', 'Hết lần gửi'), resend]
      ])));
  };

  /* ---------- Nhà cung cấp ---------- */
  S.providers = function () {
    return col('<h2>Nhà cung cấp thanh toán</h2>' + lead('Kết nối tới ngân hàng và ví điện tử. Theo dõi sức khỏe và bật tắt.') +
      scr('Mã màn: SCR-21 · Quyền: provider:view · provider:toggle (Rủi ro) · API: GET /v1/providers · Use case: UC-PV-01') +
      filter(['Tên nhà cung cấp'], [['Trạng thái: tất cả', 'Bật', 'Chậm', 'Tắt']]) +
      flush(table(['Nhà cung cấp', 'Trạng thái', 'Thành công 24h', 'Độ trễ', 'Phí mặc định', 'Lần đối soát cuối'], [
        ['Bank API', tg('ok', 'Bật'), '99,2%', '420 ms', '1,5%', '19/11'], ['MoMo', tg('ok', 'Bật'), '98,1%', '610 ms', '1,8%', '19/11'],
        ['VNPay', tg('wr', 'Chậm'), '96,4%', '1.350 ms', '2,0%', '19/11'], ['ZaloPay', tg('er', 'Tắt'), '–', '–', '2,0%', '15/11']
      ])) + pager('Hiển thị 1–4 / 4 dòng · 20 dòng mỗi trang'));
  };

  /* ---------- Quản trị hệ thống ---------- */
  S.iam = function () {
    return col('<h2>Người dùng và phân quyền</h2>' + scr('Mã màn: SCR-25 · Quyền: iam:manage · API: GET /v1/users, /v1/roles · Use case: UC-IA-01') +
      row(card('<h3>Vai trò admin mặc định</h3>' + table(['Mã', 'Vai trò', 'Người giữ'], [
        ['CFO', 'Giám đốc tài chính', '1'], ['CA', 'Kế toán trưởng', '1'], ['AC', 'Kế toán viên', '3'], ['TR', 'Thủ quỹ', '2'], ['RC', 'Chuyên viên đối soát', '2'], ['RK', 'Rủi ro và tuân thủ', '1'],
        ['PM', 'Quản lý ngành', '1 mỗi ngành'], ['IE', 'Kỹ sư tích hợp', '2'], ['S1', 'Hỗ trợ cấp 1', '4'], ['AU', 'Kiểm toán', '1'],
        ['AD', 'Admin nền tảng (quản lý partner, tiệm, người dùng)', '2'], ['PT', 'Admin partner (chỉ phạm vi partner mình)', '1 mỗi partner'],
        ['SA', 'Quản trị khẩn cấp (mở bằng hai người duyệt, tự thu hồi sau 4 giờ)', 'Khóa sẵn']
      ]), 'flex:1 1 360px') + card('<h3>Kiểm tra cấm gộp quyền khi gán vai trò</h3>' +
        dot('#B3261E', '<b>Bị chặn:</b> gán TR cho người đang giữ CA<div class="mute" style="font-size:13px">payout:create cùng payout:approve</div>') +
        dot('#B3261E', '<b>Bị chặn:</b> gán period:create và period:approve cho cùng một người<div class="mute" style="font-size:13px">người lập kỳ không được giữ quyền duyệt kỳ; cặp fee:vat:manage và fee:vat:approve cũng bị chặn</div>') +
        dot('#14663B', '<b>Hợp lệ:</b> gán AC cho người mới<div class="mute" style="font-size:13px">không vi phạm cặp nào</div>') +
        dot('#C77700', '<b>Cảnh báo mềm:</b> CA giữ thêm quyền bỏ che dữ liệu<div class="mute" style="font-size:13px">cần lý do và duyệt</div>'), 'flex:1 1 340px')) +
      card('<h3>Quyền tạm thời đang mở</h3><div class="mute" style="font-size:14px">Hỗ trợ cấp 2 · bỏ che dữ liệu · còn 2 giờ 10 phút · ticket INC-2214 · duyệt bởi Rủi ro</div>') +
      lock('Sửa vai trò hoặc cấp quyền nhạy cảm đều đi qua hàng chờ duyệt.'));
  };

  S.rmat = function () {
    var mh = '<thead><tr><th>Bước</th>' + D.MX_COLS.map(function (x) { return '<th class="c">' + x + '</th>'; }).join('') + '</tr></thead>';
    var mb = D.MX.map(function (r) { return '<tr><td>' + r[0] + '</td>' + r[1].split('').map(function (ch) { return '<td class="c mx-' + ch + '">' + ch + '</td>'; }).join('') + '</tr>'; }).join('');
    var nh = '<thead><tr><th>Menu</th><th>Màn hình</th>' + D.MENU_COLS.map(function (x) { return '<th class="c">' + x + '</th>'; }).join('') + '<th>Ghi chú</th></tr></thead>';
    var nb = D.MENU_MX.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td>' + r[2].map(function (v) { return '<td class="c">' + v + '</td>'; }).join('') + '<td>' + r[3] + '</td></tr>'; }).join('');
    return col('<h2>Ma trận role</h2>' + scr('Mã màn: SCR-33 · Quyền: iam:view · API: GET /v1/roles/matrix · Use case: UC-IA-02') +
      lead('L: thực hiện. D: duyệt hoặc quyết định. X: chỉ xem. Dấu gạch: không tham gia. Admin nền tảng (AD) quản trị partner, tiệm và người dùng, không có chữ D ở các bước nghiệp vụ tiền.') +
      '<div class="card flush"><table class="t mx">' + mh + '<tbody>' + mb + '</tbody></table></div>' +
      '<div class="card flush"><h3 style="padding:12px 16px 0">Phân quyền menu cho Admin partner và Admin nền tảng</h3><div class="mute" style="font-size:13px;padding:0 16px 8px">X xem · T tạo · S sửa · D duyệt · G thực hiện thao tác · H hủy hoặc từ chối · dấu * là chỉ trong phạm vi partner của mình</div><table class="t">' + nh + '<tbody>' + nb + '</tbody></table></div>' +
      lock('Quyền nhạy cảm cần người duyệt thứ hai. Gán vai trò vẫn bị kiểm tra các cặp cấm gộp quyền, gồm period:create với period:approve và fee:vat:manage với fee:vat:approve.'));
  };

  S.cmp = function (c) {
    var f = c.state.cmpF;
    var chips = [{ label: 'Tất cả (' + D.CMP.length + ')', on: f === 'all', a: { set: { cmpF: 'all' } } }].concat(D.CMP_ST.map(function (k) {
      return { label: k + ' (' + D.CMP.filter(function (r) { return r.st === k; }).length + ')', on: f === k, a: { set: { cmpF: k } } };
    }));
    var cols = 'grid-template-columns:70px 1.4fr 1.2fr 60px 1.6fr 110px 100px;font-size:12px';
    var rows = D.CMP.filter(function (r) { return f === 'all' || r.st === f; }).map(function (r) {
      return '<div class="gr" style="' + cols + ';align-items:start"><div><b>' + r.id + '</b></div><div>' + r.req + '</div><div class="mute">' + r.doc + '</div><div>' + r.ap + '</div><div>' + r.br + '</div><div>' + r.scr + '</div><div>' + tg(D.CMP_CLS[r.st], r.st) + '</div></div>';
    }).join('');
    return col('<h2>Ma trận tuân thủ</h2>' + scr('Mã màn: SCR-34 · Quyền: compliance:view · API: GET /v1/compliance/matrix · Use case: UC-CP-01') +
      lead('Mỗi dòng ánh xạ một yêu cầu pháp luật sang nghiệp vụ, module, Business Rule và SRS. Số điều khoản để trống cho pháp chế điền; tên văn bản chưa được kiểm chứng với văn bản gốc. Áp dụng A: Nvina là đơn vị chấp nhận thanh toán qua cổng có phép. Áp dụng B: Nvina tự có giấy phép trung gian thanh toán.') +
      U.chips(chips) +
      '<div class="card flush"><div class="grid-table" style="min-width:980px"><div class="gh" style="' + cols + '"><div>Mã</div><div>Yêu cầu</div><div>Văn bản (điều khoản: pháp chế điền)</div><div>Áp dụng</div><div>Business Rule</div><div>SRS, màn hình</div><div>Trạng thái</div></div>' + rows + '</div></div>' +
      '<div class="card flush"><h3 style="padding:12px 16px 0">Hình thức thanh toán và ràng buộc tuân thủ</h3><div class="mute" style="font-size:13px;padding:0 16px 8px">Tham chiếu từ luồng thanh toán FPT Play (thẻ, Zalopay, MoMo, ShopeePay, Viettel Money) và hướng dẫn chuyển khoản BIDV vào tài khoản định danh.</div>' +
      table(['Phương thức', 'Hình thức', 'Nhà cung cấp', 'Tuân thủ', 'Ghi chú cho Nvina'], [
        ['<b>Thẻ quốc tế (Visa, Master, Amex, JCB)</b>', 'Cổng thẻ, nhập thẻ trên trang cổng', 'Adapter thẻ (qua cổng được chứng nhận)', 'CM-10, CM-09, CM-15', 'Không nhận, không lưu số thẻ'],
        ['<b>Zalopay (VietQR)</b>', 'QR chuẩn VietQR, quét bằng app ngân hàng hoặc ví; có nút Hủy giao dịch', 'Adapter Zalopay', 'CM-02, CM-15, CM-25', 'Order hết hạn, hủy giao dịch cần webhook hủy'],
        ['<b>Ví MoMo</b>', 'QR liên kết (quét bằng app MoMo); đếm ngược hết hạn 10 phút', 'Adapter MoMo', 'CM-02, CM-16, CM-25', 'Liên kết để gia hạn cần đồng ý riêng'],
        ['<b>Ví ShopeePay</b>', 'Chuyển sang app ví', 'Adapter ShopeePay', 'CM-02, CM-19', 'Giá khuyến mại do ví đứng ra, tách khỏi giá của Nvina'],
        ['<b>Ví Viettel Money</b>', 'Chuyển sang app ví', 'Adapter Viettel Money', 'CM-02', 'Cấu hình bật tắt theo BR-PAY-06'],
        ['<b>Chuyển khoản ngân hàng (tài khoản định danh BIDV)</b>', 'Chuyển khoản thủ công đến tài khoản định danh của đối tượng', 'Sao kê ngân hàng (mục 29), khớp theo mã định danh', 'CM-03, CM-04, CM-25', 'Cho Nvina: mã định danh theo mã tiệm; tiền sai mã vào SUSPENSE'],
        ['<b>Trừ vào ví nội bộ (M3)</b>', 'Trừ ví tiệm, không qua nhà cung cấp', 'Core (sổ cái)', 'CM-01, CM-20, CM-21', 'Chỉ khi dòng B được pháp chế xác nhận']
      ]) + '</div>' +
      lock('Giai đoạn đầu Nvina chỉ mở dòng A. Dòng nạp ví và thu hộ chi hộ khóa bằng cờ cấu hình cho đến khi pháp chế xác nhận giấy phép (BR-CMP-01).'));
  };

  S.audit = function () {
    return col('<h2>Nhật ký kiểm toán</h2>' + scr('Mã màn: SCR-26 · Quyền: audit:view · API: GET /v1/audit-logs · Use case: UC-AU-01') +
      '<div class="row g8">' + tg('ok', 'Chuỗi mã băm hợp lệ đến 20/11 06:00') + tg('in', 'Chỉ thêm, không sửa') + '</div>' +
      flush(table(['Thời điểm', 'Người', 'Hành động', 'Đối tượng', 'Trước và sau'], [
        ['20/11 09:22', 'Kế toán trưởng', 'Duyệt chi', 'PO-0930', 'Chờ duyệt, Đã duyệt'],
        ['20/11 09:05', 'Thủ quỹ B', 'Tạo lệnh chi', 'PO-0931', '(mới), Chờ duyệt'],
        ['20/11 08:40', 'Chuyên viên A', 'Gán tay tiền treo', 'SUS-0188', 'Chưa giao, Chờ xác nhận'],
        ['20/11 08:10', 'Hỗ trợ cấp 2', 'Bỏ che dữ liệu', 'PP-240117-0042', 'Lý do: khách khiếu nại']
      ])));
  };

  S.alerts = function () {
    return col('<h2>Cảnh báo hệ thống</h2>' + lead('Cảnh báo tài chính và kỹ thuật. Mỗi cảnh báo có mức độ, nguồn, người nhận.') +
      scr('Mã màn: SCR-27 · Quyền: alert:view · API: GET /v1/alerts · Use case: UC-AL-01') +
      filter([], [['Mức độ: tất cả', 'Nghiêm trọng', 'Cảnh báo', 'Thông tin'], ['Nhóm: tất cả', 'Tài chính', 'Kỹ thuật']]) +
      flush(table(['Thời gian', 'Mức độ', 'Nhóm', 'Nội dung', 'Người nhận', 'Trạng thái'], [
        ['09:50', tg('er', 'Nghiêm trọng'), 'Tài chính', 'Chênh lệch sao kê 9 mục chưa đóng', 'Kế toán trưởng', tg('wr', 'Mở')],
        ['09:20', tg('wr', 'Cảnh báo'), 'Tài chính', 'Tiền treo SUS-0412 quá 7 ngày', 'Đối soát', tg('wr', 'Mở')],
        ['08:10', tg('wr', 'Cảnh báo'), 'Kỹ thuật', 'VNPay chậm trên 1 giây', 'Tích hợp', tg('in', 'Đã nhận')]
      ])) + pager('Hiển thị 1–3 / 23 dòng · 20 dòng mỗi trang'));
  };

  S.gloss = function (c) {
    var f = c.state.glF;
    var chips = [{ label: 'Tất cả (' + D.GL.length + ')', on: f === 'all', a: { set: { glF: 'all' } } }].concat(D.GL_GROUPS.map(function (k) {
      return { label: k + ' (' + D.GL.filter(function (r) { return r.c === k; }).length + ')', on: f === k, a: { set: { glF: k } } };
    }));
    var cols = 'grid-template-columns:150px 190px 170px 1fr 170px';
    var rows = D.GL.filter(function (r) { return f === 'all' || r.c === f; }).map(function (r) {
      return '<div class="gr" style="' + cols + ';align-items:start"><div class="mute">' + r.c + '</div><div><b>' + r.t + '</b></div><div class="mute">' + r.e + '</div><div>' + r.d + '</div><div class="mute">' + r.w + '</div></div>';
    }).join('');
    var wait = function (t) { return tg('wr', t || '[Chờ bổ sung]'); };
    return col('<h2>Thuật ngữ thanh toán</h2>' + scr('Mã màn: SCR-41 · Mọi vai trò xem được · Nguồn: SRS mục 1.4 và 1.5') +
      lead('Từ chuyên dụng của hệ thống thanh toán dùng trong Mockup, Prototype và SRS. Lọc theo nhóm; cột "Gặp ở" cho biết màn hoặc quy trình có dùng từ đó.') +
      U.chips(chips) +
      '<div class="card flush"><div class="grid-table"><div class="gh" style="' + cols + '"><div>Nhóm</div><div>Thuật ngữ</div><div>Tên khác, mã</div><div>Giải thích</div><div>Gặp ở</div></div>' + rows + '</div></div>' +
      '<div class="card flush"><h3 style="padding:12px 16px 0">Hóa đơn và VAT (thuế GTGT) theo luồng tiền</h3><div class="mute" style="font-size:13px;padding:0 16px 8px">Khung cho cả tiền vào và tiền ra. Cột VAT (thuế GTGT) để trống có chủ đích, người dùng bổ sung sau (SRS mục 1.5).</div>' +
      table(['Luồng', 'Sự kiện', 'Hóa đơn', 'Bút toán (minh họa)', 'VAT (thuế GTGT)'], [
        ['Tiền vào', 'Mua license, order COMPLETED', 'Xuất hóa đơn đầu ra cho tiệm, gửi email (APP-04)', 'Nợ PROVIDER_CLEARING; Có SERVICE_REVENUE, VAT_OUTPUT', wait()],
        ['Tiền vào', 'Mua dịch vụ, order COMPLETED', 'Xuất hóa đơn đầu ra cho tiệm', 'Nợ PROVIDER_CLEARING; Có SERVICE_REVENUE, VAT_OUTPUT', wait()],
        ['Tiền vào', 'Nạp ví, order TOPUP COMPLETED', 'Chưa xuất (đề xuất); xuất khi dùng dịch vụ', 'Nợ PROVIDER_CLEARING; Có USER_AVAILABLE', wait('[Chờ bổ sung] thời điểm xuất khi nạp hay khi dùng')],
        ['Tiền vào', 'Trả bằng ví', 'Xuất hóa đơn đầu ra khi dùng dịch vụ', 'Nợ USER_AVAILABLE; Có SERVICE_REVENUE, VAT_OUTPUT', wait()],
        ['Tiền ra', 'Nhận hóa đơn đầu vào của nhà cung cấp', 'Kiểm hợp lệ, tính giá trị đã gồm thuế, lưu vào hồ sơ thuế (CHI-01)', 'Nợ chi phí, VAT_INPUT; Có ACCOUNTS_PAYABLE', wait()],
        ['Tiền ra', 'Lệnh chi thành công (PAID)', 'Không xuất hóa đơn; tự gắn chứng từ chuyển khoản vào hồ sơ thuế', 'Nợ ACCOUNTS_PAYABLE; Có tiền tại ngân hàng', wait('Ngưỡng 5 triệu, chờ xác nhận pháp lý')],
        ['Tiền ra', 'Kế toán duyệt hồ sơ thuế (CHI-04)', 'Ghi trạng thái hồ sơ thuế', 'Không có bút toán', wait('[Chờ bổ sung] điều kiện khấu trừ')]
      ]) + '</div>');
  };
})();
