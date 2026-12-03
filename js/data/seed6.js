/* Dữ liệu xác nhận lại từ thiết kế mới nhất (03/12, đối chiếu lại CauHinhNganh.dc.html và ListPage.dc.html
   bản mới nhất — khác với số liệu minh họa đã đoán ở seed4.js/extra3.js vòng trước).
   Dùng cho: NganhNghe (ind), MoNganh (newind), BaoCaoNganh (repind), CauHinhNganh, và để sửa lại
   RutTien (wdr) / DuyetEkyc (ekyc) cho khớp đúng cột và số liệu của thiết kế. Không sửa seed4.js. */
var SEED6 = (function () {
  /* [mã, tên, trạng thái, số tổ chức, dòng tiền(ABC), nghiệp vụ, chu kỳ chi trả, phí giao dịch, phí tối thiểu, hạn mức/GD, hạn mức/ngày, loại hóa đơn] */
  var CAUHINH = [
    ['CD', 'Cầm đồ', 'Đang chạy', 412, 'ABC', ['inst', 'wallet', 'escrow'], 'T+1', '1,0%', '5.000', '50.000.000', '500.000.000', 'both'],
    ['CTX', 'Cho thuê xe', 'Đang chạy', 86, 'AC', ['deposit', 'escrow'], 'T+1', '1,2%', '5.000', '30.000.000', '300.000.000', 'both'],
    ['VT', 'Vận tải, giao hàng', 'Đang chạy', 64, 'AC', ['cod', 'escrow'], 'Hằng ngày', '1,5%', '3.000', '20.000.000', '500.000.000', 'both'],
    ['GD', 'Giáo dục, trung tâm', 'Đang chạy', 58, 'AC', ['inst', 'escrow'], 'T+2', '0,9%', '3.000', '50.000.000', '200.000.000', 'both'],
    ['SPA', 'Spa, thẩm mỹ', 'Đang chạy', 47, 'AB', ['wallet', 'inst'], 'T+1', '1,1%', '3.000', '20.000.000', '100.000.000', 'fee'],
    ['YT', 'Phòng khám, y tế', 'Thử nghiệm', 12, 'AC', ['escrow', 'inst'], 'T+2', '0,8%', '3.000', '30.000.000', '200.000.000', 'both'],
    ['BDS', 'Bất động sản', 'Thử nghiệm', 9, 'AC', ['deposit', 'escrow'], 'T+2', '0,5%', '20.000', '500.000.000', '2.000.000.000', 'both'],
    ['DL', 'Du lịch, lưu trú', 'Thử nghiệm', 7, 'AC', ['deposit', 'inst', 'escrow'], 'T+2', '1,2%', '5.000', '100.000.000', '500.000.000', 'both'],
    ['FB', 'Nhà hàng, cà phê', 'Đang chạy', 121, 'A', [], 'Hằng ngày', '1,3%', '2.000', '10.000.000', '100.000.000', 'fee'],
    ['BL', 'Bán lẻ, cửa hàng', 'Đang chạy', 98, 'A', ['cod'], 'Hằng ngày', '1,3%', '2.000', '20.000.000', '200.000.000', 'fee'],
    ['NS', 'Nông sản, thu mua', 'Chuẩn bị', 0, 'AC', ['escrow'], 'T+1', '0,7%', '5.000', '100.000.000', '1.000.000.000', 'both'],
    ['SC', 'Sửa chữa, garage', 'Chuẩn bị', 0, 'A', ['deposit'], 'T+1', '1,2%', '3.000', '20.000.000', '100.000.000', 'fee']
  ];
  var FLOW = {
    A: ['n-one thu phí của đối tác', 'Dòng tiền A', 'Đối tác trả phí nền tảng: phí giao dịch, license, gói dịch vụ. Tiền thuộc n-one.', 'Ghi FEE_REVENUE, SERVICE_REVENUE, VAT_OUTPUT'],
    B: ['Ví trả trước của đối tác', 'Dòng tiền B', 'Đối tác nạp tiền vào ví để trừ dần, hoặc giữ số dư trả trước cho khách.', 'Ghi USER_AVAILABLE, BANK_TRUST'],
    C: ['Thu hộ và chi hộ', 'Dòng tiền C', 'n-one thu tiền của khách cuối rồi trả cho đối tác, hoặc chi hộ theo yêu cầu.', 'Ghi PROVIDER_CLEARING, USER_AVAILABLE, SUSPENSE']
  };
  var FEAT = {
    deposit: ['Đặt cọc và hoàn cọc', 'Giữ một phần tiền đến khi kết thúc hợp đồng, hoàn lại hoặc trừ vào công nợ.'],
    inst: ['Trả góp, trả theo kỳ', 'Một hợp đồng chia nhiều kỳ thu, theo dõi kỳ đến hạn và quá hạn.'],
    cod: ['Thu hộ khi giao hàng (COD)', 'Tài xế hoặc đơn vị giao thu tiền, nền tảng đối chiếu theo từng chuyến.'],
    wallet: ['Số dư trả trước của khách', 'Khách nạp trước vào thẻ hoặc gói, mỗi lần dùng trừ dần.'],
    escrow: ['Giữ tiền đến khi hoàn tất', 'Tiền về két nhưng chưa trả đối tác cho đến khi dịch vụ hoàn tất.']
  };
  var ST_COLOR = { 'Đang chạy': ['#E3F6EC', '#15915A'], 'Thử nghiệm': ['#E6F0FF', '#1F6BFF'], 'Chuẩn bị': ['#FFF2DC', '#C27A00'] };

  /* NganhNghe (ind) */
  var IND_KPI = [['Ngành đang chạy', '8', 'Có tổ chức phát sinh giao dịch'], ['Đang thử nghiệm', '3', 'Chạy với vài tổ chức đầu tiên'], ['Đang chuẩn bị', '2', 'Chưa mở cho tổ chức nào'], ['Tổ chức đang hoạt động', '914', 'Trên toàn bộ các ngành']];
  var IND_TABLE = [
    ['Cầm đồ', 'CD', 'A+B+C', 'Trả góp, ví trả trước, giữ tiền', 412, '1,0%', 708000000, 'Đang chạy'],
    ['Nhà hàng, cà phê', 'FB', 'A', '—', 121, '1,3%', 102000000, 'Đang chạy'],
    ['Bán lẻ, cửa hàng', 'BL', 'A', 'Thu hộ khi giao hàng', 98, '1,3%', 72000000, 'Đang chạy'],
    ['Cho thuê xe', 'CTX', 'A+C', 'Đặt cọc, giữ tiền', 86, '1,2%', 102000000, 'Đang chạy'],
    ['Vận tải, giao hàng', 'VT', 'A+C', 'Thu hộ khi giao hàng, giữ tiền', 64, '1,5%', 183000000, 'Đang chạy'],
    ['Giáo dục, trung tâm', 'GD', 'A+C', 'Trả góp theo kỳ, giữ tiền', 58, '0,9%', 87000000, 'Đang chạy'],
    ['Spa, thẩm mỹ', 'SPA', 'A+B', 'Ví trả trước, trả góp', 47, '1,1%', 63000000, 'Đang chạy'],
    ['Phòng khám, y tế', 'YT', 'A+C', 'Giữ tiền, trả góp', 12, '0,8%', 18000000, 'Thử nghiệm'],
    ['Bất động sản', 'BDS', 'A+C', 'Đặt cọc, giữ tiền', 9, '0,5%', 24000000, 'Thử nghiệm'],
    ['Du lịch, lưu trú', 'DL', 'A+C', 'Đặt cọc, trả góp, giữ tiền', 7, '1,2%', 14000000, 'Thử nghiệm'],
    ['Nông sản, thu mua', 'NS', 'A+C', 'Giữ tiền', 0, '0,7%', 0, 'Chuẩn bị'],
    ['Sửa chữa, garage', 'SC', 'A', 'Đặt cọc', 0, '1,2%', 0, 'Chuẩn bị']
  ];
  var IND_SHARED = [
    ['Đặt cọc và hoàn cọc', 'Giữ một phần tiền đến khi kết thúc hợp đồng', 'Cho thuê xe, Bất động sản, Du lịch, Sửa chữa', 'USER_LOCKED'],
    ['Trả góp, trả theo kỳ', 'Một hợp đồng chia nhiều kỳ thu', 'Cầm đồ, Giáo dục, Spa, Phòng khám, Du lịch', 'USER_AVAILABLE'],
    ['Thu hộ khi giao hàng (COD)', 'Đơn vị giao thu tiền, đối chiếu theo chuyến', 'Vận tải, Bán lẻ', 'PROVIDER_CLEARING'],
    ['Ví trả trước', 'Khách hoặc đối tác nạp trước, trừ dần', 'Cầm đồ, Spa', 'USER_AVAILABLE'],
    ['Giữ tiền đến khi hoàn tất', 'Tiền về két nhưng chưa trả đối tác', 'Cầm đồ, Cho thuê xe, Vận tải, Giáo dục, Y tế, Bất động sản, Du lịch, Nông sản', 'USER_LOCKED']
  ];

  /* MoNganh (newind) */
  var NEWIND_KPI = [['Ngành đang mở', 'Nông sản, thu mua (NS)', 'Hồ sơ mở ngành MN-004'], ['Bước đã đạt', '7 / 14', 'Còn 7 bước, 3 bước đang chặn'], ['Dự kiến mở', '15/01/2027', 'Sau khi Pháp chế trả lời']];
  var NEWIND_PHASES = [
    { h: '1. Pháp lý và nghiệp vụ', rows: [
      ['Mô tả nghiệp vụ và dòng tiền của ngành', 'BA', 'Có sơ đồ tiền vào ra, chốt bật A, B hay C', 'Đạt'],
      ['Ý kiến Pháp chế về thu hộ chi hộ', 'Pháp chế', 'Văn bản trả lời có hoặc không cần giấy phép', 'Chờ xử lý'],
      ['Mẫu hợp đồng với tổ chức trong ngành', 'Pháp chế', 'Hợp đồng và phụ lục thu hộ đã duyệt', 'Chờ xử lý'],
      ['Danh sách giấy tờ tổ chức phải có', 'Rủi ro', 'Chốt giấy tờ bắt buộc và giấy tờ tùy chọn', 'Đạt']
    ] },
    { h: '2. Cấu hình trên nền tảng', rows: [
      ['Tạo mã ngành và bật dòng tiền', 'Admin nền tảng', 'Mã ngành có trong danh mục', 'Đạt'],
      ['Chọn nghiệp vụ đặc thù', 'Quản lý ngành', 'Đặt cọc, trả góp, thu hộ khi giao hàng, ví trả trước', 'Đạt'],
      ['Biểu phí và hạn mức cho ngành', 'Kế toán trưởng', 'Đã qua Hàng chờ duyệt', 'Chờ duyệt'],
      ['Tài khoản sổ cái phát sinh thêm', 'Kế toán trưởng', 'Khớp với nghiệp vụ đã bật', 'Đạt'],
      ['Loại hóa đơn và thuế suất', 'Kế toán', 'Chốt hóa đơn phí và chứng từ thu hộ', 'Chờ xử lý']
    ] },
    { h: '3. Tích hợp và kỹ thuật', rows: [
      ['Chọn cổng thanh toán cho ngành', 'Kỹ sư tích hợp', 'Ít nhất một cổng đã bật và đối soát được', 'Đạt'],
      ['Khai báo kênh và khóa API', 'Kỹ sư tích hợp', 'Tổ chức đầu tiên gọi được thử nghiệm', 'Đạt'],
      ['Webhook trả kết quả cho hệ thống ngành', 'Kỹ sư tích hợp', 'Nhận 2xx và thử lại được khi lỗi', 'Chờ xử lý']
    ] },
    { h: '4. Thử nghiệm và mở', rows: [
      ['Chạy thử với 1 tổ chức', 'Quản lý ngành', '10 giao dịch thật, đối soát khớp 100%', 'Chờ xử lý'],
      ['Đối soát và chốt kỳ thử', 'Đối soát, Kế toán trưởng', 'Một kỳ thử không còn mục mở', 'Chờ xử lý']
    ], note: 'Hai bước này là điều kiện cuối: đạt xong thì ngành chuyển từ Chuẩn bị sang Thử nghiệm, rồi sang Đang chạy khi có từ 5 tổ chức.' }
  ];

  /* BaoCaoNganh (repind) */
  var REPIND_KPI = [['Doanh thu phí 30 ngày', '1,37 tỷ ₫', 'Tổng mọi ngành'], ['Ngành dẫn đầu', 'Cầm đồ', '52% doanh thu phí'], ['Tiền của đối tác đang giữ', '38,4 tỷ ₫', 'Có bảo chứng tại két'], ['Kỳ báo cáo', '11/2026', 'Bản nháp đến khi khóa kỳ']];
  var REPIND_TABLE = [
    ['Cầm đồ', 68400, 35412000000, 27060000000, 708000000, '2,0%', 14200000000],
    ['Vận tải, giao hàng', 41200, 12366000000, 11640000000, 183000000, '1,5%', 2800000000],
    ['Cho thuê xe', 9800, 8595000000, 6030000000, 102000000, '1,2%', 4100000000],
    ['Nhà hàng, cà phê', 58600, 8052000000, 7380000000, 102000000, '1,3%', 1200000000],
    ['Giáo dục, trung tâm', 7400, 9720000000, 7200000000, 87000000, '0,9%', 6400000000],
    ['Bán lẻ, cửa hàng', 27300, 5538000000, 4860000000, 72000000, '1,3%', 980000000],
    ['Spa, thẩm mỹ', 12900, 5904000000, 4440000000, 63000000, '1,1%', 3900000000],
    ['Y tế, bất động sản, du lịch', 3100, 2073000000, 741000000, 56000000, '2,7%', 4840000000]
  ];
  var REPIND_TEMPLATES = [
    ['Doanh thu phí theo ngành', 'Phí giao dịch, phí rút, phí chi hộ, tách theo ngành và tháng', 'Excel, PDF', 'Nháp'],
    ['Dòng tiền vào ra theo ngành', 'Tiền vào, tiền ra, ròng, số dư ví cuối kỳ', 'Excel', 'Nháp'],
    ['Số dư đối tác theo ngành', 'USER_AVAILABLE và USER_LOCKED của từng ngành', 'Excel', 'Nháp'],
    ['Bảng kê thu hộ chi hộ', 'Chỉ ngành bật dòng tiền C, kèm chứng từ', 'Excel', 'Nháp'],
    ['Hóa đơn phí theo ngành', 'Hóa đơn đã phát hành và thuế đầu ra', 'Excel', 'Nháp'],
    ['Đối soát theo ngành', 'Khớp, lệch, thiếu, thừa của từng ngành', 'Excel, PDF', 'Nháp'],
    ['Doanh thu phí theo ngành', 'Kỳ 10/2026 đã khóa', 'Excel, PDF', 'Chính thức']
  ];

  /* RutTien (wdr) — số liệu đúng thiết kế, thay cho bản đoán ở extra3.js */
  var WDR_KPI = [['Chờ duyệt', '6', 'Tổng 184.500.000 ₫'], ['Đã duyệt hôm nay', '12', 'Tổng 410.200.000 ₫'], ['Cần xem lại', '1', 'Tài khoản nhận mới đổi'], ['Từ chối tháng này', '3', 'Sai tên tài khoản nhận']];
  var WDR_ROWS = [
    { id: 'RT-8841', org: 'Cầm đồ Phúc An', amount: 5000000, fee: 5500, acc: 'Techcombank 4417', twofa: 'PIN và OTP lúc 09:30', ekyc: 'Đã duyệt', st: 'Chờ duyệt' },
    { id: 'RT-8840', org: 'Cầm đồ Minh Phát', amount: 120000000, fee: 120000, acc: 'BIDV 8821', twofa: 'PIN và OTP lúc 09:05', ekyc: 'Đã duyệt', st: 'Chờ duyệt' },
    { id: 'RT-8839', org: 'Cầm đồ Bích Ngọc', amount: 24000000, fee: 24000, acc: 'ACB 1190 · đổi 2 ngày trước', twofa: 'PIN và OTP lúc 08:52', ekyc: 'Đã duyệt', st: 'Cần xem lại: tài khoản mới đổi' },
    { id: 'RT-8835', org: 'Cầm đồ An Phú', amount: 18500000, fee: 18500, acc: 'Vietcombank 7730', twofa: 'PIN và OTP lúc 08:10', ekyc: 'Đã duyệt', st: 'Đã duyệt' },
    { id: 'RT-8830', org: 'Cầm đồ Hoàng Long', amount: 9000000, fee: 9000, acc: 'BIDV 2210', twofa: 'PIN và OTP lúc 07:40', ekyc: 'Đã duyệt', st: 'Đã chuyển' },
    { id: 'RT-8828', org: 'Cầm đồ Hà Đông', amount: 3000000, fee: 5500, acc: 'MB 5512', twofa: 'PIN và OTP lúc 07:02', ekyc: 'Từ chối', st: 'Từ chối: chưa xác minh eKYC' }
  ];

  /* DuyetEkyc (ekyc) — số liệu đúng thiết kế */
  var EKYC_KPI = [['Chờ duyệt', '14', '3 hồ sơ quá 24 giờ'], ['Tự động khớp đạt', '11', 'Khuôn mặt khớp căn cước từ 90%'], ['Cần kiểm tra tay', '3', 'Điểm khớp thấp hoặc ảnh mờ'], ['Đã duyệt tháng này', '182', 'Tỷ lệ từ chối 4%']];
  var EKYC_ROWS = [
    { id: 'EK-2412', owner: 'Trần Văn Phúc', org: 'Cầm đồ Phúc An (P-001)', sent: '02/12 09:12', score: '96%', auto: 'Đạt 4/4', st: 'Chờ duyệt' },
    { id: 'EK-2411', owner: 'Nguyễn Thị Bích', org: 'Cầm đồ Bích Ngọc (P-018)', sent: '02/12 08:40', score: '94%', auto: 'Đạt 4/4', st: 'Chờ duyệt' },
    { id: 'EK-2409', owner: 'Lê Hoàng Sơn', org: 'Cầm đồ Hoàng Long (P-007)', sent: '02/12 08:02', score: '71%', auto: 'Mặt lệch căn cước', st: 'Cần bổ sung' },
    { id: 'EK-2404', owner: 'Phạm Thị Hạnh', org: 'Cầm đồ An Phú (P-022)', sent: '01/12 16:20', score: '89%', auto: 'Ảnh mặt sau mờ', st: 'Cần bổ sung' },
    { id: 'EK-2398', owner: 'Đỗ Minh Quân', org: 'Cầm đồ Minh Phát (P-004)', sent: '01/12 10:05', score: '97%', auto: 'Đạt 4/4', st: 'Đã duyệt' },
    { id: 'EK-2390', owner: 'Vũ Thành', org: 'Cầm đồ Hà Đông (P-031)', sent: '30/11 14:48', score: '62%', auto: 'Nghi ảnh chụp lại màn hình', st: 'Từ chối' }
  ];
  var EKYC_DETAIL = { id: 'EK-2412', who: 'Trần Văn Phúc', checks: [
    ['Căn cước mặt trước', 'Đọc được đủ trường, không dấu hiệu chỉnh sửa', 'Đạt'],
    ['Căn cước mặt sau', 'Rõ nét, ngày cấp 12/08/2021', 'Đạt'],
    ['Khuôn mặt khớp căn cước', 'Điểm khớp 96%', 'Đạt'],
    ['Kiểm tra người thật', 'Quay mặt hai chiều, không phát hiện ảnh in hoặc màn hình', 'Đạt'],
    ['Tên chủ tiệm khớp hồ sơ tổ chức', 'Trần Văn Phúc · Cầm đồ Phúc An', 'Đạt'],
    ['Số nhận mã OTP', '09xx xxx 678 · đã xác minh qua tin nhắn', 'Đạt']
  ] };

  return {
    CAUHINH: CAUHINH, FLOW: FLOW, FEAT: FEAT, ST_COLOR: ST_COLOR,
    IND_KPI: IND_KPI, IND_TABLE: IND_TABLE, IND_SHARED: IND_SHARED,
    NEWIND_KPI: NEWIND_KPI, NEWIND_PHASES: NEWIND_PHASES,
    REPIND_KPI: REPIND_KPI, REPIND_TABLE: REPIND_TABLE, REPIND_TEMPLATES: REPIND_TEMPLATES,
    WDR_KPI: WDR_KPI, WDR_ROWS: WDR_ROWS, EKYC_KPI: EKYC_KPI, EKYC_ROWS: EKYC_ROWS, EKYC_DETAIL: EKYC_DETAIL
  };
})();
