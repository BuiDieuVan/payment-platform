/* Dữ liệu cấu hình và dữ liệu minh họa cho CMS Nền tảng thanh toán */
var D = {};

/* ---- Menu: id, nhãn, nhóm, vai trò được thấy ('*' = tất cả) ---- */
D.NAV = [
  { id: 'mon', label: 'Giám sát luồng tự động', g: 'Tổng quan', roles: 'CA AC RC S1 RK IE PM AU AD' },
  { id: 'ops', label: 'Dashboard vận hành', g: 'Tổng quan', roles: 'CA AC TR RC S1 RK AU PM IE CFO SA' },
  { id: 'dfin', label: 'Dashboard tài chính', g: 'Tổng quan', roles: 'CA AC TR RC AU CFO' },
  { id: 'dpart', label: 'Dashboard partner', g: 'Tổng quan', roles: 'AD PT CA AC PM RK IE AU' },
  { id: 'lookup', label: 'Tra cứu giao dịch', g: 'Giao dịch và thanh toán', roles: 'CA AC TR RC S1 RK AU PM IE CFO' },
  { id: 'txn', label: 'Chi tiết giao dịch', g: 'Giao dịch và thanh toán', roles: 'CA AC TR RC S1 RK AU PM IE CFO' },
  { id: 'pay', label: 'Thanh toán', g: 'Giao dịch và thanh toán', roles: 'CA AC TR RC S1 RK AU PM IE' },
  { id: 'lic', label: 'License và gói dịch vụ', g: 'Giao dịch và thanh toán', roles: 'CA AC S1 IE PM RK AU AD PT' },
  { id: 'payout', label: 'Chi tiền', g: 'Giao dịch và thanh toán', roles: 'TR CA RK AU CFO' },
  { id: 'suspense', label: 'Tiền treo', g: 'Giao dịch và thanh toán', roles: 'RC CA AC TR RK AU' },
  { id: 'ledger', label: 'Sổ cái (Ledger)', g: 'Kế toán và đối soát', roles: 'AC CA AU CFO' },
  { id: 'recon', label: 'Đối soát nhà cung cấp', g: 'Kế toán và đối soát', roles: 'RC CA AC TR AU' },
  { id: 'stmt', label: 'Nhập sao kê ngân hàng', g: 'Kế toán và đối soát', roles: 'RC CA AU' },
  { id: 'reconq', label: 'Chênh lệch sao kê', g: 'Kế toán và đối soát', roles: 'RC CA AU' },
  { id: 'settle', label: 'Tiền thực về ngân hàng', g: 'Kế toán và đối soát', roles: 'RC CA AC TR AU CFO' },
  { id: 'close', label: 'Chốt kỳ', g: 'Kế toán và đối soát', roles: 'CA AC AU CFO' },
  { id: 'report', label: 'Báo cáo kế toán', g: 'Kế toán và đối soát', roles: 'CA AC AU CFO' },
  { id: 'inv', label: 'Hóa đơn mua vào', g: 'Hồ sơ thuế (NĐ 181)', roles: 'AC CA TR RK AU CFO' },
  { id: 'evid', label: 'Chứng từ thanh toán', g: 'Hồ sơ thuế (NĐ 181)', roles: 'AC CA TR RK AU CFO' },
  { id: 'sched', label: 'Lịch thanh toán', g: 'Hồ sơ thuế (NĐ 181)', roles: 'AC CA TR RK AU CFO' },
  { id: 'offset', label: 'Bù trừ công nợ', g: 'Hồ sơ thuế (NĐ 181)', roles: 'AC CA RK AU CFO' },
  { id: 'third', label: 'Thanh toán bên thứ ba', g: 'Hồ sơ thuế (NĐ 181)', roles: 'AC CA RK AU CFO' },
  { id: 'taxwarn', label: 'Cảnh báo thiếu chứng từ', g: 'Hồ sơ thuế (NĐ 181)', roles: 'AC CA RK AU CFO' },
  { id: 'org', label: 'Tổ chức', g: 'Tổ chức, phí, duyệt', roles: 'AD PT CA AC RK AU' },
  { id: 'accounts', label: 'Tài khoản / Ví', g: 'Tổ chức, phí, duyệt', roles: 'AC CA AU' },
  { id: 'fees', label: 'Cấu hình phí', g: 'Tổ chức, phí, duyệt', roles: 'CA AC RK AU CFO PM' },
  { id: 'limits', label: 'Hạn mức giao dịch', g: 'Tổ chức, phí, duyệt', roles: 'CA AC RK AU CFO' },
  { id: 'queue', label: 'Hàng chờ duyệt', g: 'Tổ chức, phí, duyệt', roles: 'CA AC TR RC RK AU CFO' },
  { id: 'pmgr', label: 'Quản lý partner', g: 'Partner cắm vào', roles: 'AD PM IE RK CA AU' },
  { id: 'partner', label: 'Chi tiết partner', g: 'Partner cắm vào', roles: 'AD PT CA PM RK IE AC RC AU' },
  { id: 'newp', label: 'Đăng ký partner mới', g: 'Partner cắm vào', roles: 'AD IE RK CA AU' },
  { id: 'catalog', label: 'Danh mục gói', g: 'Partner cắm vào', roles: 'AD PT PM CA AC RK AU' },
  { id: 'apps', label: 'Kênh và ứng dụng', g: 'Partner cắm vào', roles: 'AD PT CA PM RK IE AU' },
  { id: 'unassigned', label: 'Giao dịch chưa gán kênh', g: 'Partner cắm vào', roles: 'CA AC RC PM AU' },
  { id: 'webhook', label: 'Webhook ra', g: 'Partner cắm vào', roles: 'PT CA IE PM RK AU' },
  { id: 'providers', label: 'Nhà cung cấp (ngân hàng, ví)', g: 'Nhà cung cấp thanh toán', roles: 'CA RK IE AU SA' },
  { id: 'iam', label: 'Người dùng và phân quyền', g: 'Quản trị hệ thống', roles: 'AD PT CA RK AU' },
  { id: 'rmat', label: 'Ma trận role', g: 'Quản trị hệ thống', roles: 'AD PT CA RK AU' },
  { id: 'cmp', label: 'Ma trận tuân thủ', g: 'Quản trị hệ thống', roles: 'AD CA RK AU PM CFO' },
  { id: 'audit', label: 'Nhật ký kiểm toán', g: 'Quản trị hệ thống', roles: 'AD PT CA RK AU CFO SA' },
  { id: 'alerts', label: 'Cảnh báo hệ thống', g: 'Quản trị hệ thống', roles: '*' },
  { id: 'gloss', label: 'Thuật ngữ thanh toán', g: 'Quản trị hệ thống', roles: '*' }
];

/* Màn của app/web tiệm (ngoài CMS), chỉ mở trong quy trình */
D.EXT = ['ext_login', 'ext_order', 'ext_req', 'ext_pick', 'ext_topup', 'ext_qr', 'ext_done', 'ext_bank'];

D.ROLES = [
  { code: 'CA', label: 'Kế toán trưởng' }, { code: 'CFO', label: 'Giám đốc tài chính' }, { code: 'AC', label: 'Kế toán viên' }, { code: 'TR', label: 'Thủ quỹ' },
  { code: 'RC', label: 'Đối soát' }, { code: 'S1', label: 'Hỗ trợ cấp 1' }, { code: 'RK', label: 'Rủi ro' }, { code: 'AU', label: 'Kiểm toán' },
  { code: 'PM', label: 'Quản lý ngành' }, { code: 'IE', label: 'Kỹ sư tích hợp' },
  { code: 'AD', label: 'Admin nền tảng' }, { code: 'PT', label: 'Admin partner' },
  { code: 'SA', label: 'Quản trị khẩn cấp' }
];

D.RN = { CA: 'Kế toán trưởng (CA)', CFO: 'Giám đốc tài chính (CFO)', AC: 'Kế toán viên (AC)', TR: 'Thủ quỹ (TR)', RC: 'Đối soát (RC)', S1: 'Hỗ trợ cấp 1 (S1)', RK: 'Rủi ro (RK)', AU: 'Kiểm toán (AU)', PM: 'Quản lý ngành (PM)', IE: 'Kỹ sư tích hợp (IE)', AD: 'Admin nền tảng (AD)', PT: 'Admin partner (PT)', SA: 'Quản trị khẩn cấp (SA)' };

D.RD = {
  CFO: 'Duyệt bậc T2 và T3 (từ 100 triệu) sau Kế toán trưởng, duyệt đổi biểu phí và hạn mức, duyệt cấu hình VAT theo Fee Code, duyệt mở lại kỳ. Không lập lệnh tiền.',
  CA: 'Duyệt theo bậc, giật khóa sửa, duyệt kết quả đối soát, duyệt chốt kỳ.',
  AC: 'Đọc sổ cái và ví, lập điều chỉnh, xuất báo cáo, lập đề nghị chốt kỳ.',
  TR: 'Lập lệnh chi, theo dõi tiền thực về.',
  RC: 'Nhập sao kê, xử lý chênh lệch, gán tiền treo.',
  S1: 'Tra cứu giao dịch khi tiệm hỏi, xử lý khiếu nại.',
  RK: 'Duyệt kênh và partner, bật tắt nhà cung cấp, đặt hạn mức, phong tỏa khẩn cấp.',
  AU: 'Chỉ xem: đọc nhật ký, kiểm chuỗi mã băm.',
  PM: 'Khai báo gói bán và đề xuất biểu phí cho ngành mình, đề xuất kênh, theo dõi dashboard partner. Không đăng ký partner (việc của Admin nền tảng).',
  IE: 'Kỹ sư tích hợp: cấp và đổi khóa API cho partner, cấu hình, gửi thử và gửi lại webhook. Không đụng tới tiền.',
  AD: 'Admin nền tảng: tạo hồ sơ partner, kích hoạt partner và tiệm, đề nghị tạm ngưng hoặc đóng, cấp tài khoản admin. Không mặc nhiên có quyền nghiệp vụ tiền: không duyệt chi, hoàn, điều chỉnh, chốt kỳ.',
  SA: 'Quản trị khẩn cấp: chỉ mở khi có sự cố, cần hai người duyệt, tự thu hồi sau 4 giờ. Không dùng hằng ngày, không tự duyệt lệnh mình lập. Mockup chỉ cho xem để xử lý sự cố.',
  PT: 'Admin partner: quản lý tiệm và người dùng của partner mình, xem dashboard, gói, webhook, nhật ký của riêng partner mình. Không cấp quyền nhạy cảm. Mockup hiển thị mẫu partner Cầm đồ.'
};

/* KPI theo vai trò: [nhãn, giá trị, màu, ghi chú] */
D.KP = {
  CA: [['Yêu cầu chờ duyệt', '2', '#7A4A00', 'tổng 245 triệu'], ['Điều kiện chốt kỳ', '4 / 6', '#9B1C14', 'còn bị chặn'], ['Chênh lệch sao kê', '9', '#9B1C14', 'mở từ 19/11'], ['Tiền treo', '18,45 triệu', '#7A4A00', '7 khoản']],
  AC: [['Chênh lệch sao kê', '9', '#9B1C14', 'mở từ 19/11'], ['Chưa gán kênh', '2', '#7A4A00', 'giao dịch'], ['Doanh thu phí hôm nay', '5,17 triệu', '#1B2430', 'FEE_REVENUE'], ['Điều chỉnh chờ duyệt', '1', '#7A4A00', '']],
  TR: [['Lệnh chi chờ gửi', '1', '#7A4A00', 'ngân hàng'], ['Tổng lệnh chờ duyệt', '245 triệu', '#1B2430', '2 lệnh'], ['Tiền thực về hôm nay', '4,2 tỷ', '#1B2430', '3 nhà cung cấp']],
  RC: [['Chênh lệch sao kê', '9', '#9B1C14', 'cần xử lý'], ['Tiền treo', '7 khoản', '#7A4A00', 'quá 3 ngày: 2'], ['Sao kê chưa nhập', '1', '#7A4A00', 'VCB 20/11']],
  S1: [['Giao dịch đã tra hôm nay', '38', '#1B2430', ''], ['Khiếu nại đang chờ', '3', '#7A4A00', ''], ['Tiệm báo chưa thấy tiền', '2', '#9B1C14', 'xem Tiền treo']],
  RK: [['Nhà cung cấp chậm', '1', '#7A4A00', 'VNPay 1,35 giây'], ['Giao dịch nghi vấn', '4', '#9B1C14', 'chờ xem'], ['Tiệm sát hạn mức', '2', '#7A4A00', 'trên 80%'], ['Hồ sơ partner chờ duyệt', '2', '#7A4A00', 'Karaoke ABC, Lưu trú XYZ']],
  AU: [['Chuỗi mã băm', 'Hợp lệ', '#14663B', 'đến 20/11 06:00'], ['Điều chỉnh trong tuần', '3', '#1B2430', ''], ['Khóa bị giật', '1', '#7A4A00', 'có lý do']],
  PM: [['Partner chạy thật', '1', '#14663B', 'Cầm đồ'], ['Partner đang thử', '1', '#3730A3', 'Karaoke ABC'], ['Gói chờ duyệt', '1', '#7A4A00', ''], ['Chưa gán kênh', '2', '#7A4A00', 'giao dịch']],
  IE: [['Webhook hết lần gửi', '2', '#9B1C14', 'cần gửi lại'], ['Khóa sắp hết hạn', '1', '#7A4A00', ''], ['Partner đang thử', '1', '#3730A3', 'Karaoke ABC'], ['Độ trễ webhook', '0,8 giây', '#14663B', 'trung bình']],
  AD: [['Partner chạy thật', '1', '#14663B', 'Cầm đồ'], ['Hồ sơ chờ kích hoạt', '1', '#7A4A00', 'Karaoke ABC'], ['Tiệm chờ KYB', '3', '#7A4A00', 'chờ kích hoạt'], ['Đề nghị chờ Rủi ro duyệt', '1', '#7A4A00', 'tạm ngưng']],
  PT: [['Order hôm nay', '1.248', '#1B2430', 'Cầm đồ'], ['Tỷ lệ thành công', '98,6%', '#14663B', ''], ['Webhook lỗi', '2', '#9B1C14', 'chờ IE gửi lại'], ['Tiệm chờ kích hoạt', '3', '#7A4A00', 'chờ AD']]
};

/* Việc hôm nay theo vai trò: [nhãn, màn đích] */
D.TK = {
  AD: [['Tạo hồ sơ partner', 'newp'], ['Quản lý partner', 'pmgr'], ['Kích hoạt tiệm sau KYB', 'org'], ['Cấp tài khoản admin', 'iam']],
  PT: [['Xem dashboard partner của tôi', 'dpart'], ['Đăng ký tiệm mới', 'org'], ['Xem webhook', 'webhook'], ['Người dùng của partner', 'iam']],
  CA: [['Duyệt 2 yêu cầu', 'queue'], ['Xem 9 chênh lệch', 'reconq'], ['Duyệt chốt kỳ', 'close']],
  AC: [['Gán kênh cho 2 giao dịch', 'unassigned'], ['Đọc sổ cái', 'ledger'], ['Xuất báo cáo', 'report'], ['Lập đề nghị chốt kỳ', 'close']],
  TR: [['Gửi lệnh chi chờ', 'payout'], ['Xem tiền thực về', 'settle']],
  RC: [['Nhập sao kê hôm nay', 'stmt'], ['Xử lý chênh lệch', 'reconq'], ['Gán tiền treo', 'suspense']],
  S1: [['Tra cứu giao dịch tiệm hỏi', 'lookup']],
  RK: [['Duyệt kênh Messenger Cầm đồ', 'apps'], ['Xem VNPay chậm', 'providers'], ['Kiểm hạn mức tiệm', 'limits'], ['Duyệt hồ sơ partner', 'dpart']],
  AU: [['Đọc nhật ký điều chỉnh', 'audit']],
  PM: [['Khai báo gói bán', 'catalog'], ['Xem Dashboard partner', 'dpart']],
  IE: [['Gửi lại 2 webhook', 'webhook'], ['Cấp khóa cho partner mới', 'newp'], ['Xem partner', 'partner']]
};

/* Hộp xác nhận: [tiêu đề, nội dung, thông báo sau khi xác nhận] */
D.CF = {
  cfPayout: ['Gửi duyệt lệnh chi 120.000.000đ?', 'Chi cho Công ty ABC (BIDV ***0937). Trên 100 triệu nên cần 2 cấp duyệt: Kế toán trưởng rồi CFO. Chưa có tiền nào rời tài khoản cho đến khi cả hai duyệt.', 'Đã gửi duyệt lệnh PO-1119-03. Chờ Kế toán trưởng.'],
  cfApprove: ['Duyệt yêu cầu?', 'Bạn xác nhận đã kiểm tra số tiền, người nhận và lý do. Bạn không duyệt được yêu cầu do chính mình tạo.', 'Đã duyệt. Bước tiếp theo được chuyển cho người duyệt kế tiếp.'],
  cfReject: ['Từ chối yêu cầu?', 'Yêu cầu quay về người tạo kèm lý do của bạn. Không sinh bút toán.', 'Đã từ chối và trả về người tạo.'],
  cfAssign: ['Gán tiền treo SUS-0412 cho ORD-87001?', 'Sinh bút toán: Nợ SUSPENSE 5.000.000, Có USER_AVAILABLE 5.000.000. Bút toán không sửa được, chỉ đảo. Cần Kế toán trưởng duyệt theo bậc tiền.', 'Đã tạo yêu cầu AP-2205, chờ duyệt.'],
  cfRefund: ['Tạo yêu cầu hoàn cho PP-240117-0042?', 'Hoàn 2.000.000đ về đúng tài khoản nguồn bằng lệnh chuyển ngược (F5.1). Yêu cầu có refundRequestId duy nhất và vào Hàng chờ duyệt; chưa có tiền nào rời tài khoản cho đến khi được duyệt và ngân hàng xác nhận.', 'Đã tạo yêu cầu hoàn RF-0107, chờ duyệt bậc T0.'],
  cfCloseMake: ['Gửi đề nghị chốt kỳ 11/2026?', 'Chưa đủ điều kiện: còn 9 chênh lệch và 2 yêu cầu chờ duyệt. Hệ thống không cho gửi duyệt cho đến khi xử lý xong.', 'Hệ thống từ chối: điều kiện chốt chưa đạt.'],
  cfClose: ['Duyệt chốt kỳ 11/2026?', 'Chưa đủ điều kiện: còn 9 chênh lệch và 2 yêu cầu chờ duyệt. Hệ thống sẽ chặn cho đến khi xử lý xong.', 'Hệ thống từ chối chốt: điều kiện chưa đạt.'],
  cfReopen: ['Yêu cầu mở lại kỳ 10/2026?', 'Cần quyền period:reopen, lý do bằng chữ và duyệt 2 cấp (Kế toán trưởng đề nghị, CFO duyệt). Bút toán mới sẽ ghi vào kỳ mở, không sửa bút toán cũ.', 'Đã gửi yêu cầu mở lại kỳ, chờ duyệt 2 cấp.'],
  cfNewp: ['Gửi hồ sơ partner Karaoke ABC cho Rủi ro duyệt?', 'Hồ sơ gồm ứng dụng, khóa môi trường thử, 2 kênh, 3 gói và webhook. Người đề xuất không tự duyệt. Chưa có order thật nào chạy cho đến khi Rủi ro duyệt và bật môi trường thật.', 'Đã gửi hồ sơ Karaoke ABC, chờ Rủi ro duyệt.'],
  cfPkg: ['Gửi gói mới cho Kế toán trưởng duyệt giá và thuế?', 'Gói chưa bán được cho đến khi duyệt. Giá và thuế suất do Kế toán trưởng chốt.', 'Đã gửi gói mới, chờ Kế toán trưởng duyệt.'],
  cfKey: ['Đổi khóa API của Karaoke ABC?', 'Khóa mới chỉ hiện một lần. Khóa cũ còn hiệu lực 24 giờ để partner kịp đổi. Thao tác ghi nhật ký kiểm toán.', 'Đã tạo khóa mới. Khóa cũ còn hiệu lực 24 giờ.'],
  cfWh: ['Gửi thử webhook tới Karaoke ABC?', 'Hệ thống gửi sự kiện payment.test có chữ ký tới địa chỉ đã khai báo.', 'Đã gửi payment.test, partner phản hồi 200 trong 0,6 giây.'],
  cfGoLive: ['Bật môi trường thật cho Karaoke ABC?', 'Từ lúc bật, order của partner ghi sổ thật. Cần đủ: hồ sơ duyệt, gói duyệt, webhook gửi thử đạt, 12 order thử đối soát khớp.', 'Đã bật môi trường thật cho Karaoke ABC. Theo dõi ở Dashboard partner.'],
  cfPAct: ['Kích hoạt partner Karaoke ABC chạy thật?', 'Rủi ro đã duyệt hồ sơ. Từ lúc kích hoạt, order của partner ghi sổ thật. Người kích hoạt khác người duyệt hồ sơ.', 'Đã kích hoạt Karaoke ABC. Trạng thái: Hoạt động. Nhật ký đã ghi.'],
  cfPSusp: ['Đề nghị tạm ngưng partner Cầm đồ?', 'Đề nghị chuyển sang Rủi ro duyệt, chưa có hiệu lực. Khi được duyệt, partner không tạo thêm order mới; order đang chạy vẫn hoàn tất (đề xuất). Cần nhập lý do.', 'Đã gửi đề nghị tạm ngưng Cầm đồ, chờ Rủi ro duyệt.'],
  cfPClose: ['Đề nghị đóng partner?', 'Đóng là bước cuối: khóa API bị thu hồi, không mở lại trực tiếp. Cần Rủi ro duyệt và nhập lý do.', 'Đã gửi đề nghị đóng partner, chờ Rủi ro duyệt.'],
  cfPOk: ['Duyệt đề nghị tạm ngưng Cầm đồ?', 'Bạn xác nhận lý do. Người đề nghị là Admin nền tảng nên bạn được duyệt. Sau khi duyệt, partner chuyển Tạm ngưng và webhook báo cho partner.', 'Đã duyệt. Cầm đồ chuyển Tạm ngưng. Nhật ký đã ghi.'],
  cfRefulfill: ['Gửi lại giao quyền lợi cho đơn CD-2611-00031?', 'Hệ thống gọi lại dịch vụ giao quyền lợi với cùng order_id nên không sinh mã thứ hai. Không có thay đổi về tiền. Thao tác ghi nhật ký kiểm toán.', 'Đã gửi lại. Giao quyền lợi FULFILLED, mã license đã gửi cho tiệm qua webhook.']
};

/* Tên màn để hiện trong quy trình */
D.SN = { inv: 'SCR-35 Quản lý hóa đơn', evid: 'SCR-36 Quản lý chứng từ thanh toán', sched: 'SCR-37 Lịch thanh toán', offset: 'SCR-38 Bù trừ công nợ', third: 'SCR-39 Thanh toán bên thứ ba', taxwarn: 'SCR-40 Cảnh báo thiếu chứng từ', lic: 'SCR-42 License và gói dịch vụ', mon: 'SCR-43 Giám sát luồng tự động', gloss: 'SCR-41 Thuật ngữ thanh toán', ext_login: 'SCR-00 Đăng nhập', ext_order: 'APP-02 Chi tiết đơn hàng và thanh toán', ext_req: 'APP-07 Yêu cầu hỗ trợ', ext_bank: 'APP-06 Chuyển khoản tài khoản định danh', cmp: 'SCR-34 Ma trận tuân thủ', pmgr: 'SCR-32 Quản lý partner', rmat: 'SCR-33 Ma trận role', ops: 'SCR-01 Dashboard vận hành', dfin: 'SCR-02 Dashboard tài chính', dpart: 'SCR-29 Dashboard partner', lookup: 'SCR-03 Tra cứu giao dịch', txn: 'SCR-04 Chi tiết giao dịch', pay: 'SCR-05 Thanh toán', payout: 'SCR-07 Chi tiền', suspense: 'SCR-08 Tiền treo', ledger: 'SCR-09 Sổ cái', recon: 'SCR-10 Đối soát nhà cung cấp', stmt: 'SCR-11 Nhập sao kê', reconq: 'SCR-12 Chênh lệch sao kê', settle: 'SCR-13 Tiền thực về', close: 'SCR-14 Chốt kỳ', report: 'SCR-15 Báo cáo kế toán', org: 'SCR-16 Tổ chức', accounts: 'SCR-17 Tài khoản và ví', fees: 'SCR-18 Cấu hình phí', limits: 'SCR-19 Hạn mức', queue: 'SCR-20 Hàng chờ duyệt', providers: 'SCR-21 Nhà cung cấp', apps: 'SCR-22 Kênh và ứng dụng', unassigned: 'SCR-23 Chưa gán kênh', webhook: 'SCR-24 Webhook ra', iam: 'SCR-25 Người dùng, phân quyền', audit: 'SCR-26 Nhật ký kiểm toán', alerts: 'SCR-27 Cảnh báo', catalog: 'SCR-28 Danh mục gói', newp: 'SCR-30 Đăng ký partner mới', partner: 'SCR-31 Chi tiết partner', ext_pick: 'APP-01 Chọn gói', ext_topup: 'APP-05 Nạp ví', ext_qr: 'APP-03 Chờ thanh toán (QR)', ext_done: 'APP-04 Kết quả thanh toán' };

/* Quy trình đầu cuối. Mỗi bước: w người làm, r vai trò, s màn, a làm gì, p bấm gì, x kết quả, o trạng thái order, f bước luồng 12 */
var TIEM = 'Chủ tiệm';
D.PROC_LABELS = { p0: '0. Đăng nhập', p1: '1. Mua license, dịch vụ', p2: '2. Nạp ví, trả bằng ví', p4: '4. Khiếu nại (thủ công)', p5: '5. Cắm partner mới', p6: '6. Đối soát tự động, chốt kỳ', p7: '7. Quản lý partner', p8: '8. Giao quyền lợi lỗi' };
D.PROC = {
  p0: { name: '0. Đăng nhập', steps: [
    { w: 'Người dùng (mọi vai)', s: 'ext_login', a: 'Nhập mã số thuế doanh nghiệp, tên tài khoản và mật khẩu, hoặc đăng nhập qua VNeID.', p: 'Bấm "Đăng nhập" hoặc "Đăng nhập qua VNeID".', x: 'Hệ thống kiểm tra mã số thuế thuộc doanh nghiệp đã đăng ký, tài khoản còn hoạt động và mật khẩu đúng. Ghi nhật ký đăng nhập. Sai quá 5 lần thì khóa 15 phút (mẫu).', o: '–', f: '1' },
    { w: 'Kế toán trưởng', r: 'CA', s: 'dfin', a: 'Sau khi đăng nhập, hệ thống đưa tới dashboard theo vai trò và chỉ hiện menu được phép.', p: 'Đổi vai ở thanh "Xem với vai trò" để thấy menu và dashboard khác nhau.', x: 'Menu và số liệu theo vai trò (SRS mục 0.6.4).', o: '–', f: '1' }
  ] },
  p1: { name: '1. Tiệm mua license hoặc dịch vụ, thanh toán tự động', steps: [
    { w: TIEM, s: 'ext_pick', a: 'Chọn gói cần mua: license (bản quyền phần mềm) hoặc dịch vụ. Giá hiển thị đã gồm VAT (thuế GTGT) theo cấu hình gói.', p: 'Bấm "Mua Cầm đồ Pro 12 tháng".', x: 'Mở màn Chi tiết đơn hàng.', o: '–', f: '1' },
    { w: TIEM, s: 'ext_order', a: 'Xem chi tiết đơn hàng (mã đơn, bên mua, gói, thời hạn, giá, thuế, tổng, nơi nhận hóa đơn), chọn Chuyển khoản QR, đồng ý điều khoản.', p: 'Bấm "Thanh toán 6.000.000đ".', x: 'Tự động: app gọi Gateway tạo order kèm requestId và chữ ký; Gateway chặn trùng, kiểm hạn mức; Payment Engine chọn nhà cung cấp đang bật và lấy QR động.', o: 'CREATED, rồi PENDING', f: '1 đến 4' },
    { w: TIEM, s: 'ext_qr', a: 'Quét QR bằng app ngân hàng. Màn tự cập nhật khi tiền về; tiệm không phải bấm gì.', p: 'Mô phỏng: "Ngân hàng báo đã thu".', x: 'Nhà cung cấp gửi thông báo kết quả (IPN) về Payment Engine.', o: 'PENDING', f: '5' },
    { w: 'Hệ thống tự động (Payment Engine, Core)', r: 'AC', s: 'txn', a: 'Engine lưu sự kiện gốc, kiểm chữ ký, chống trùng, khớp số tiền và mã đơn, rồi Core ghi sổ kép. Không ai thao tác; Kế toán viên chỉ xem chuỗi Order, Nhà cung cấp, Sổ cái.', p: 'Chỉ xem.', x: 'Nợ PROVIDER_CLEARING; Có SERVICE_REVENUE (và VAT_OUTPUT nếu gói chịu thuế).', o: 'PAID, rồi COMPLETED', f: '6 đến 8' },
    { w: 'Hệ thống tự động (Giao quyền lợi)', r: 'IE', s: 'lic', a: 'Nhận sự kiện PAID, sinh mã license có chữ ký số (tiệm, gói, số cửa hàng, ngày hết hạn), chống trùng theo order_id. Không ai thao tác; Kỹ sư tích hợp chỉ xem.', p: 'Chỉ xem dòng NVCD-PRO12-7K3Q-9XW2-H8M4 trạng thái FULFILLED.', x: 'Trạng thái giao quyền lợi FULFILLED, mã license gắn order. Lỗi thì tự thử lại (quy trình 8).', o: 'PAID, giao quyền lợi FULFILLED', f: '8' },
    { w: TIEM, s: 'ext_done', a: 'App báo thành công. Tự động: webhook payment.completed gửi app Cầm đồ để kích hoạt license; hóa đơn điện tử phát hành và gửi email kế toán tiệm.', p: 'Bấm "Xem hóa đơn".', x: 'License dùng được ngay.', o: 'COMPLETED', f: '9, 10' },
    { w: 'Hệ thống tự động (đối soát T+1)', r: 'RC', s: 'recon', a: 'Sáng hôm sau hệ thống tự lấy file nhà cung cấp và sao kê ngân hàng qua API, khớp ba nguồn theo mã đơn và mã giao dịch. Khớp hết thì tự đóng ngày; Đối soát chỉ xem.', p: 'Chỉ xem kết quả khớp.', x: 'PROVIDER_CLEARING về 0 khi tiền thật về tài khoản Nvina. Dòng lệch liên quan tiền của tiệm chuyển sang quy trình Khiếu nại.', o: 'Đối soát xong', f: '11, 12' }
  ] },
  p2: { name: '2. Tiệm nạp ví bằng tài khoản định danh, rồi trả dịch vụ bằng ví', steps: [
    { w: TIEM, s: 'ext_topup', a: 'Chọn số tiền nạp và cách nạp: chuyển khoản vào tài khoản định danh của tiệm.', p: 'Bấm "Nạp 5.000.000đ bằng tài khoản định danh".', x: 'Hiện số tài khoản định danh cố định của tiệm.', o: '–', f: '1' },
    { w: TIEM, s: 'ext_bank', a: 'Chuyển khoản từ app ngân hàng tới số tài khoản định danh. Không cần ghi nội dung vì số tài khoản đã xác định tiệm.', p: 'Mô phỏng: "Ngân hàng báo có".', x: 'Ngân hàng gửi thông báo biến động số dư về Payment Engine.', o: 'PENDING', f: '5' },
    { w: 'Hệ thống tự động (Payment Engine, Core)', r: 'AC', s: 'accounts', a: 'Engine khớp theo số tài khoản định danh, tạo order TOPUP và Core ghi vào ví của tiệm. Đây là tiền Nvina giữ hộ, chưa phải doanh thu.', p: 'Chỉ xem số dư ví MAIN của tiệm tăng.', x: 'Nợ PROVIDER_CLEARING; Có USER_AVAILABLE.', o: 'COMPLETED', f: '6 đến 8' },
    { w: TIEM, s: 'ext_pick', a: 'Mua gói dịch vụ bằng cách trừ ví, không phải thanh toán lại.', p: 'Bấm "Trả bằng ví".', x: 'Tự động: Core trừ ví và ghi doanh thu, không gọi nhà cung cấp; hóa đơn điện tử phát hành.', o: 'COMPLETED', f: '2, 7' },
    { w: 'Hệ thống tự động (Giao quyền lợi)', r: 'IE', s: 'lic', a: 'Tạo bản ghi đăng ký gói SUB-2611-0815 (500 tin), gửi webhook service.activated cho app.', p: 'Chỉ xem dòng SERVICE trạng thái FULFILLED.', x: 'Gói dịch vụ dùng được ngay.', o: 'COMPLETED, giao quyền lợi FULFILLED', f: '8, 9' },
    { w: 'Hệ thống tự động (Core)', r: 'AC', s: 'ledger', a: 'Sổ cái có bút toán dùng dịch vụ, truy ngược về giao dịch nguồn.', p: 'Chỉ xem; bấm mã nguồn để mở SCR-04.', x: 'Nợ USER_AVAILABLE; Có SERVICE_REVENUE và VAT_OUTPUT.', o: 'COMPLETED', f: '7' }
  ] },
  p4: { name: '4. Khiếu nại: đã trừ tiền nhưng chưa nhận gói (xử lý thủ công)', steps: [
    { w: TIEM, s: 'ext_req', a: 'Tiệm báo đã bị trừ tiền nhưng chưa nhận license, kèm mã giao dịch ngân hàng.', p: 'Chọn "Đã trừ tiền nhưng chưa nhận gói", bấm "Gửi yêu cầu".', x: 'Hệ thống tạo mã yêu cầu và tự tìm khoản tiền theo mã giao dịch ngân hàng.', o: 'UNKNOWN hoặc FAILED', f: '–' },
    { w: 'Hỗ trợ cấp 1', r: 'S1', s: 'txn', a: 'Thủ công: mở giao dịch và đối chiếu. Ví dụ tiền về sau khi QR hết hạn nên không khớp đơn và đang ở tiền treo.', p: 'Mở chi tiết giao dịch.', x: 'Thấy khoản tiền ở SUSPENSE và đơn liên quan.', o: 'UNKNOWN', f: '6' },
    { w: 'Đối soát', r: 'RC', s: 'suspense', a: 'Thủ công: gán khoản tiền treo cho đúng đơn, ghi lý do và mã yêu cầu.', p: '"Gán và ghi sổ", xác nhận.', x: 'Tạo yêu cầu ghi sổ chờ duyệt.', o: 'Tiền treo', f: '7' },
    { w: 'Kế toán trưởng', r: 'CA', s: 'queue', a: 'Duyệt yêu cầu gán. Người gán không tự duyệt.', p: '"Duyệt yêu cầu đã chọn", xác nhận.', x: 'Chuyển cho Core ghi sổ.', o: 'Tiền treo', f: '7' },
    { w: 'Hệ thống tự động (Core, Payment Engine)', r: 'AC', s: 'ledger', a: 'Core ghi sổ, webhook báo app kích hoạt license, phát hành hóa đơn, đóng yêu cầu và báo tiệm. Không giao được gói thì chuyển Kỹ sư tích hợp xử lý (quy trình 8).', p: 'Chỉ xem.', x: 'Nợ SUSPENSE; Có doanh thu và VAT_OUTPUT.', o: 'COMPLETED', f: '7 đến 10' }
  ] },
  p5: { name: '5. Cắm một partner mới (ví dụ Karaoke ABC)', steps: [
    { w: 'Admin nền tảng', r: 'AD', s: 'newp', np: 0, a: 'Lập hồ sơ partner: tên, ngành, người liên hệ kỹ thuật.', p: 'Điền thông tin rồi bấm Tiếp.', x: 'Hồ sơ nháp.', o: '–', f: '–' },
    { w: 'Kỹ sư tích hợp', r: 'IE', s: 'newp', np: 1, a: 'Tạo ứng dụng và khóa API môi trường thử. Khóa chỉ hiện một lần.', p: '"Tạo khóa thử" (chỉ IE).', x: 'Có app_id và khóa thử.', o: '–', f: '–' },
    { w: 'Admin nền tảng', r: 'AD', s: 'newp', np: 2, a: 'Chọn kênh partner được dùng từ danh mục kênh chuẩn.', p: 'Tích APP, WEB rồi Tiếp.', x: 'Partner chỉ dùng được các kênh đã đăng ký.', o: '–', f: '–' },
    { w: 'Quản lý ngành', r: 'PM', s: 'catalog', a: 'Khai báo gói bán: mã, loại LICENSE, SERVICE hoặc TOPUP, giá.', p: '"Thêm gói mới", xác nhận.', x: 'Gói chờ Kế toán trưởng duyệt giá và thuế.', o: '–', f: '–' },
    { w: 'Admin nền tảng', r: 'AD', s: 'newp', np: 5, a: 'Gửi cả hồ sơ cho Rủi ro duyệt.', p: '"Gửi hồ sơ cho Rủi ro duyệt", xác nhận.', x: 'Hồ sơ vào hàng chờ của Rủi ro.', o: '–', f: '–' },
    { w: 'Rủi ro', r: 'RK', s: 'apps', a: 'Rủi ro duyệt ứng dụng và kênh. Người đề xuất không tự duyệt.', p: 'Nút Duyệt ở dòng Karaoke ABC.', x: 'Karaoke ABC được chạy ở môi trường thử.', o: '–', f: '–' },
    { w: 'Kỹ sư tích hợp', r: 'IE', s: 'partner', tab: 'key', a: 'Cấu hình webhook và gửi thử để chắc partner nhận được kết quả.', p: '"Gửi thử webhook", xác nhận.', x: 'Phản hồi 200 trong 0,6 giây.', o: '–', f: '9' },
    { w: 'Rủi ro', r: 'RK', s: 'partner', a: 'Sau khi partner chạy thử order và đối soát khớp, Rủi ro bật môi trường thật.', p: '"Bật môi trường thật", xác nhận.', x: 'Order của partner ghi sổ thật. Core không phải sửa.', o: '–', f: '1 đến 12' },
    { w: 'Quản lý ngành', r: 'PM', s: 'dpart', a: 'Theo dõi partner mới cùng các partner khác.', p: '"Mở partner" để xem chi tiết và đối soát theo partner.', x: 'Doanh thu, webhook lỗi, chênh lệch của từng partner.', o: '–', f: '–' }
  ] },
  p6: { name: '6. Đối soát tự động và chốt kỳ', steps: [
    { w: 'Hệ thống tự động, Đối soát xem', r: 'RC', s: 'partner', tab: 'rec', a: 'Xem kết quả đối soát tự động theo từng partner: order đã ghi sổ, webhook đã giao, hóa đơn đã phát hành.', p: 'Tab "Đối soát theo partner", chỉ xem.', x: 'Partner nào có ngoại lệ thì hiện cảnh báo.', o: '–', f: '12' },
    { w: 'Hệ thống tự động, Đối soát xem', r: 'RC', s: 'recon', a: 'Hệ thống tự khớp ba nguồn: sổ cái, file nhà cung cấp, sao kê lấy qua API ngân hàng. Chỉ dòng ngoại lệ cần người; tiền của tiệm thì xử lý theo Khiếu nại.', p: 'Xem năm nhóm kết quả.', x: 'Ngày khớp hết tự đóng.', o: '–', f: '11, 12' },
    { w: 'Kế toán trưởng', r: 'CA', s: 'close', a: 'Chốt kỳ khi đủ 6 điều kiện. Chưa đủ thì hệ thống chặn.', p: '"Chốt kỳ"; thử xem thông báo chặn khi chưa đủ.', x: 'Kỳ đã chốt không ghi thêm; muốn mở lại cần lý do và duyệt 2 cấp.', o: '–', f: 'sau 12' },
    { w: 'Kế toán viên', r: 'AC', s: 'report', a: 'Xuất báo cáo theo kỳ để nộp và lưu.', p: 'Nút Excel của dòng báo cáo (có ghi nhật ký xuất).', x: 'Có file báo cáo.', o: '–', f: 'sau 12' },
    { w: 'Kiểm toán', r: 'AU', s: 'audit', a: 'Đọc nhật ký và kiểm chuỗi mã băm. Chỉ xem.', p: 'Lọc theo người, hành động.', x: 'Chuỗi mã băm hợp lệ.', o: '–', f: 'sau 12' }
  ] },
  p7: { name: '7. Quản lý partner (Admin nền tảng)', steps: [
    { w: 'Admin nền tảng', r: 'AD', s: 'newp', np: 0, a: 'Tạo hồ sơ partner mới: tên, mã số thuế, người liên hệ. Hệ thống chặn mã số thuế trùng.', p: 'Điền bước 1 Thông tin, bấm "Tiếp".', x: 'Partner ở trạng thái Nháp.', o: 'Partner: Nháp', f: '-' },
    { w: 'Kỹ sư tích hợp', r: 'IE', s: 'apps', a: 'Tạo ứng dụng và khóa API môi trường thử, khai báo webhook.', p: 'Nút cấp khóa, rồi gửi thử webhook.', x: 'Khóa thử, webhook đạt.', o: 'Partner: Thử nghiệm', f: '-' },
    { w: 'Rủi ro', r: 'RK', s: 'apps', a: 'Duyệt kênh và ứng dụng của partner.', p: 'Nút duyệt kênh.', x: 'Hồ sơ đủ điều kiện kích hoạt.', o: 'Partner: Thử nghiệm', f: '-' },
    { w: 'Admin nền tảng', r: 'AD', s: 'pmgr', a: 'Kích hoạt partner chạy thật. Người kích hoạt khác người duyệt hồ sơ.', p: 'Dòng Karaoke ABC, nút "Kích hoạt", xác nhận.', x: 'Partner: Hoạt động.', o: 'Partner: Hoạt động', f: '-' },
    { w: 'Admin partner', r: 'PT', s: 'org', a: 'Đăng ký tiệm cho partner của mình. Chưa KYB thì tiệm chưa rút hay chuyển tiền được.', p: 'Thêm tiệm mới.', x: 'Tiệm chờ KYB.', o: 'Tiệm: Chờ KYB', f: '-' },
    { w: 'Admin nền tảng', r: 'AD', s: 'org', a: 'Kích hoạt tiệm sau khi KYB đạt.', p: 'Mở tiệm chờ KYB, kích hoạt.', x: 'Tiệm: Hoạt động.', o: 'Tiệm: Hoạt động', f: '-' },
    { w: 'Admin partner', r: 'PT', s: 'dpart', a: 'Xem dashboard của riêng partner mình: order, tỷ lệ thành công, webhook lỗi.', p: 'Chỉ thấy partner của mình.', x: 'Nắm tình trạng chạy.', o: '-', f: '-' },
    { w: 'Admin nền tảng', r: 'AD', s: 'pmgr', a: 'Có sự cố nên đề nghị tạm ngưng partner, nhập lý do.', p: 'Dòng Cầm đồ, nút "Đề nghị tạm ngưng", xác nhận.', x: 'Đề nghị chờ Rủi ro duyệt, chưa có hiệu lực.', o: 'Partner: Hoạt động', f: '-' },
    { w: 'Rủi ro', r: 'RK', s: 'pmgr', a: 'Xem đề nghị và quyết định.', p: 'Thẻ "Đề nghị chờ Rủi ro duyệt", nút "Duyệt đề nghị", xác nhận.', x: 'Partner: Tạm ngưng. Nhật ký ghi người đề nghị, người duyệt, lý do.', o: 'Partner: Tạm ngưng', f: '-' }
  ] },
  p8: { name: '8. Giao quyền lợi lỗi: tự thử lại, kỹ thuật gửi lại', steps: [
    { w: 'Hệ thống tự động, xem bằng vai Rủi ro', r: 'RK', s: 'mon', a: 'Bảng giám sát báo 2 đơn giao quyền lợi lỗi: 1 đang thử lại, 1 hết lượt (pain point P05).', p: 'Chỉ xem.', x: 'Thấy ngoại lệ kèm người xử lý và việc tiếp theo.', o: 'PAID', f: '8' },
    { w: 'Hệ thống tự động (Giao quyền lợi)', r: 'IE', s: 'lic', a: 'Đơn CD-2611-00057 đang FULFILL_RETRY lần 2/6, tự thử lại theo lịch 1, 5, 15 phút. Tiệm thấy "đang kích hoạt", không phải trả lại.', p: 'Lọc FULFILL_RETRY, chỉ xem.', x: 'Thành công thì FULFILLED, app nhận webhook.', o: 'PAID', f: '8' },
    { w: 'Kỹ sư tích hợp', r: 'IE', s: 'lic', a: 'Việc kỹ thuật, không đụng tới tiền: đơn CD-2611-00031 hết 6 lần. Sửa kết nối hệ thống license rồi bấm Gửi lại.', p: 'Nút "Gửi lại" ở dòng FULFILL_FAILED, xác nhận.', x: 'Chạy lại với cùng order_id, không sinh mã thứ hai; ghi nhật ký kiểm toán.', o: 'PAID, rồi COMPLETED', f: '8, 9' }
  ] }
};

/* Ma trận role (SCR-33). Cột: OW FN PT AD PM IE RK S1 RC AC TR CA AU CFO SA */
D.MX_COLS = ['OW', 'FN', 'PT', 'AD', 'PM', 'IE', 'RK', 'S1', 'RC', 'AC', 'TR', 'CA', 'AU', 'CFO', 'SA'];
D.MX = [
  ['B1 Đăng nhập, chọn phạm vi', 'LLLLLLLLLLLLLLL'],
  ['B2 Tạo hồ sơ partner, cấp khóa, kích hoạt', '--XLXLD----XXX-'],
  ['B3 Khai báo gói, phí, hạn mức', '--X-L-D--X-DXD-'],
  ['B4 Đăng ký tiệm và thành viên', 'LXLDX-X--X-XX--'],
  ['B5 Tiệm chọn gói, tạo order', 'LLX--X-X----X--'],
  ['B6 Chọn nhà cung cấp, lấy QR', '-----XLXX--XX-X'],
  ['B7 Tiệm trả tiền', 'LL-------------'],
  ['B8 Nhận kết quả, ghi sổ', 'XXX--XXXXXXXXX-'],
  ['B9 Gửi webhook, cấp license, hóa đơn', 'XXX--L-X---LXX-'],
  ['B10 Nạp ví, mua bằng ví', 'LLX----X-XXXXX-'],
  ['B12 Chi tiền NVINA (mua vào), trả lại số dư ví', 'XX----X--XLDXD-'],
  ['B13 Tiền thực về, nhập sao kê', '--------LXXXXX-'],
  ['B14 Xử lý chênh lệch, tiền treo', '------XXLLXDXX-'],
  ['B15 Đối soát theo partner', '--X-X---LXXDXX-'],
  ['B16 Báo cáo, kiểm toán', 'XXX------L-XXXX'],
  ['B17 Quản trị: người dùng, phân quyền, tạm ngưng partner', '--LL--D----DX--'],
  ['B12a Chi tiền của tiệm: rút tiền (dòng C, chờ giấy phép)', 'L-X---X----DXD-'],
  ['B15a Chốt kỳ: Kế toán viên lập, Kế toán trưởng duyệt; mở lại kỳ: CA đề nghị, CFO duyệt', '---X-----L-DXD-'],
  ['B18 Cấu hình VAT theo Fee Code', '----L-X--X-XXD-'],
  ['B19 Cấu hình thời hạn chờ trả nốt', '----L----X-DXX-'],
  ['B20 Hoàn tiền chuyển khoản (F5.1)', '--L----L-X-DXD-']
];

/* Phân quyền menu (SCR-33). Cột: PT AD PM IE RK CA AC RC AU CFO SA */
D.MENU_COLS = ['PT', 'AD', 'PM', 'IE', 'RK', 'CA', 'AC', 'RC', 'AU', 'CFO', 'SA'];
D.MENU_MX = [
  ['Đối tác', 'SCR-29 Dashboard partner', ['X*', 'X', 'X', 'X', 'X', 'X', 'X', '-', 'X', '-', '-'], 'Admin partner chỉ thấy partner của mình'],
  ['Đối tác', 'SCR-32 Quản lý partner', ['-', 'X,T,S,H', 'X', 'X', 'D,H', 'X', '-', '-', 'X', '-', '-'], 'Tạm ngưng hoặc đóng partner cần Rủi ro duyệt'],
  ['Đối tác', 'SCR-30 Đăng ký partner mới', ['-', 'T,S', 'X', 'T,S*', 'D,H', 'X', '-', '-', 'X', '-', '-'], 'Admin nền tảng tạo hồ sơ; IE chỉ tạo khóa và webhook; người đề nghị không tự duyệt'],
  ['Đối tác', 'SCR-31 Chi tiết partner', ['X*', 'X', 'X,S*', 'X,S*', 'X,D', 'X', 'X', 'X', 'X', '-', '-'], 'Admin partner thấy đối soát theo partner của mình'],
  ['Đối tác', 'SCR-22 Kênh và ứng dụng', ['X*', 'X', 'T,S', 'X,S,G', 'D,H', 'X', '-', '-', 'X', '-', '-'], 'IE đổi khóa API; RK duyệt kênh'],
  ['Đối tác', 'SCR-24 Webhook ra', ['X*', '-', 'X', 'X,G', 'X', 'X,G', '-', '-', 'X', '-', '-'], 'IE, CA gửi lại webhook'],
  ['Đối tác', 'SCR-28 Danh mục gói', ['X*', 'X', 'T,S', '-', 'X', 'D,H', 'X', '-', 'X', '-', '-'], 'CA duyệt giá và thuế'],
  ['Tổ chức', 'SCR-16 Tổ chức (tiệm)', ['X,T*', 'X,S,D', 'X', '-', 'X,D', 'X,S', 'X', '-', 'X', '-', '-'], 'AD kích hoạt sau KYB; RK phong tỏa, đặt hạn mức'],
  ['Quản trị', 'SCR-25 Người dùng và phân quyền', ['X,T,S*', 'X,T,S', '-', '-', 'D,H', 'D,H', '-', '-', 'X', '-', '-'], 'Admin partner chỉ người của partner mình, không cấp quyền nhạy cảm'],
  ['Quản trị', 'SCR-26 Nhật ký kiểm toán', ['X*', 'X', '-', '-', 'X', 'X', '-', '-', 'X', 'X', 'X'], 'Chỉ đọc; chuỗi mã băm'],
  ['Giao dịch', 'SCR-07 Chi tiền', ['-', '-', '-', '-', 'X', 'D,H', '-', '-', 'X', 'D,H', '-'], 'TR lập lệnh NVINA; tiệm lập lệnh của tiệm; CA và CFO duyệt theo bậc T0 đến T3; RK chặn ở T3'],
  ['Kế toán', 'SCR-14 Chốt kỳ', ['-', 'X', '-', '-', '-', 'D,H', 'T,G', '-', 'X', 'D,H', '-'], 'AC lập đề nghị; CA duyệt; mở lại kỳ: CA đề nghị, CFO duyệt; AD chỉ cấu hình quyền duyệt kỳ, không duyệt'],
  ['Tổ chức, phí', 'SCR-18 Cấu hình phí', ['-', '-', 'T,S', '-', 'X', 'X', 'X', '-', 'X', 'D,H', '-'], 'PM đề xuất VAT và thời hạn chờ; CFO duyệt; người lập và người duyệt không gộp'],
  ['Duyệt', 'SCR-20 Hàng chờ duyệt', ['-', '-', 'T', '-', 'X', 'D,H', 'T', 'T', 'X', 'D,H', '-'], 'Người tạo không tự duyệt; chờ duyệt gồm chi tiền, mở lại kỳ, cấu hình VAT, chính sách chờ']
];

/* Ma trận tuân thủ (SCR-34) */
D.CMP = [
  { id: 'CM-01', doc: 'Luật Các tổ chức tín dụng 2024; NĐ 52/2024/NĐ-CP và thông tư hướng dẫn của NHNN (số hiệu, điều khoản: pháp chế điền)', req: 'Dịch vụ trung gian thanh toán (ví điện tử, thu hộ chi hộ, hỗ trợ thu chi) chỉ do tổ chức được NHNN cấp phép cung cấp', ap: 'B', br: 'BR-CMP-01: dòng B và C khóa bằng cờ cấu hình, chỉ mở khi pháp chế xác nhận giấy phép; hiện chỉ mở dòng A', scr: 'SRS 2.3, 5.1; SCR-17, SCR-07', st: 'Cần bổ sung' },
  { id: 'CM-02', doc: 'NĐ 52/2024/NĐ-CP (hợp tác với tổ chức cung ứng dịch vụ thanh toán); hợp đồng với ngân hàng, ví', req: 'Chỉ nhận tiền qua ngân hàng và tổ chức trung gian thanh toán được cấp phép (VietQR, thẻ, ZaloPay, MoMo, ShopeePay, Viettel Money)', ap: 'A, B', br: 'BR-CMP-02: provider chỉ bật khi đã lưu hợp đồng và giấy phép của provider; BR-PAY-06 (bật tắt provider)', scr: 'SRS 6.1, 6.2; SCR-21', st: 'Một phần' },
  { id: 'CM-03', doc: 'NĐ 52/2024/NĐ-CP; thỏa thuận với ngân hàng về tài khoản định danh (điều khoản: pháp chế điền)', req: 'Tài khoản thu hộ hoặc tài khoản định danh (chuyển khoản BIDV) tách khỏi tiền của Nvina; mã định danh gắn đúng một đối tượng', ap: 'B (A nếu dùng VA của ngân hàng)', br: 'BR-CMP-03: mã định danh không dùng lại cho đối tượng khác; tiền sai mã vào SUSPENSE; BR-STM-01..13', scr: 'SRS 6.4, 29; SCR-11, SCR-08', st: 'Một phần' },
  { id: 'CM-04', doc: 'Luật Phòng, chống rửa tiền 2022 (14/2022/QH15); NĐ 19/2023/NĐ-CP; TT 09/2023/TT-NHNN', req: 'Nhận biết khách hàng trước khi cho nạp, rút, chuyển tiền; xác minh danh tính chủ thể là doanh nghiệp (KYB)', ap: 'B (A nếu hợp đồng yêu cầu)', br: 'BR-CMP-04: tiệm chưa KYB không rút hoặc chuyển tiền; người kích hoạt khác người đăng ký', scr: 'SRS 4; SCR-16', st: 'Một phần' },
  { id: 'CM-05', doc: 'Luật PCRT 2022; NĐ 19/2023/NĐ-CP', req: 'Giám sát giao dịch đáng ngờ; báo cáo giao dịch giá trị lớn và giao dịch đáng ngờ khi thuộc đối tượng báo cáo (ngưỡng: pháp chế điền)', ap: 'B', br: 'BR-CMP-05: bộ luật gắn cờ giao dịch (ngưỡng, tần suất, nguồn); hàng chờ rủi ro; xuất báo cáo kèm nhật ký', scr: 'SRS 8; SCR-01, SCR-16, SCR-26', st: 'Cần bổ sung' },
  { id: 'CM-06', doc: 'Luật PCRT 2022; Luật Kế toán 2015; Luật Quản lý thuế (thời hạn lưu: pháp chế điền)', req: 'Lưu hồ sơ nhận biết khách hàng và chứng từ giao dịch đủ thời hạn luật định, không sửa xóa', ap: 'A, B', br: 'Sổ cái bất biến (mục 5.3); BR-CMP-06: cấu hình thời hạn lưu, chặn xóa trong thời hạn', scr: 'SRS 5.3, 8; SCR-09, SCR-26', st: 'Một phần' },
  { id: 'CM-07', doc: 'Luật PCRT 2022; yêu cầu của cơ quan có thẩm quyền (điều khoản: pháp chế điền)', req: 'Phong tỏa hoặc tạm ngưng giao dịch khi có yêu cầu hợp lệ, có lưu biên bản', ap: 'B (A khi hợp đồng yêu cầu)', br: 'BR-CMP-07: phong tỏa chỉ do Rủi ro, ghi lý do và số văn bản; Admin không tự duyệt', scr: 'SRS 8; SCR-16, SCR-32', st: 'Một phần' },
  { id: 'CM-08', doc: 'Luật An toàn thông tin mạng 2015; Luật An ninh mạng 2018; NĐ 85/2016/NĐ-CP (cấp độ hệ thống)', req: 'Xác định cấp độ an toàn hệ thống thông tin và thực hiện biện pháp tương ứng; kiểm tra, đánh giá định kỳ', ap: 'A, B', br: 'BR-CMP-08: hồ sơ cấp độ, kiểm thử xâm nhập định kỳ, ghi vào lịch tuân thủ', scr: 'SRS 9', st: 'Chờ pháp chế' },
  { id: 'CM-09', doc: 'TT 09/2020/TT-NHNN; TT 50/2024/TT-NHNN; QĐ 2345/QĐ-NHNN (xác thực sinh trắc học); chuẩn của ngân hàng đối tác', req: 'Xác thực mạnh cho giao dịch trực tuyến và thao tác nhạy cảm; hạn mức xác thực', ap: 'B (A: do ngân hàng, ví xử lý)', br: 'BR-CMP-09: xác thực hai bước cho quyền nhạy cảm; chi tiền thêm bước xác nhận; 12 cặp cấm gộp quyền', scr: 'SRS 8.4; SCR-25, SCR-07', st: 'Một phần' },
  { id: 'CM-10', doc: 'Chuẩn PCI DSS (tiêu chuẩn ngành do tổ chức thẻ yêu cầu); hợp đồng cổng thẻ', req: 'Không lưu số thẻ, CVV; nhập thẻ chỉ trên trang của cổng được chứng nhận', ap: 'A, B', br: 'BR-CMP-10: Nền tảng thanh toán không nhận và không lưu PAN, CVV; chỉ lưu token và 4 số cuối', scr: 'SRS 6.1; BR-PAY-03', st: 'Cần bổ sung' },
  { id: 'CM-11', doc: 'NĐ 13/2023/NĐ-CP; Luật Bảo vệ dữ liệu cá nhân (số hiệu, hiệu lực: pháp chế điền)', req: 'Bảo mật khóa, chữ ký, dữ liệu nhạy cảm của provider và đối tác', ap: 'A, B', br: 'BR-PAY-03 (khóa lưu mã hóa, tách môi trường); BR-CMP-11: khóa API chỉ hiện một lần, đổi khóa còn hiệu lực 24 giờ', scr: 'SRS 6.1, 7; SCR-22, SCR-24', st: 'Đã có' },
  { id: 'CM-12', doc: 'Luật An ninh mạng 2018; NĐ 53/2022/NĐ-CP (lưu trữ dữ liệu trong nước, điều kiện: pháp chế điền)', req: 'Dữ liệu người dùng Việt Nam lưu trong nước khi thuộc diện yêu cầu', ap: 'A, B', br: 'BR-CMP-12: dữ liệu giao dịch và dữ liệu cá nhân đặt tại trung tâm dữ liệu trong nước; ghi vào hồ sơ hạ tầng', scr: 'SRS 9, 15', st: 'Chờ pháp chế' },
  { id: 'CM-13', doc: 'NĐ 13/2023/NĐ-CP; Luật Bảo vệ dữ liệu cá nhân (số điều: pháp chế điền)', req: 'Thông báo mục đích xử lý, có sự đồng ý của chủ thể; quyền truy cập, rút lại đồng ý; thông báo vi phạm trong thời hạn luật định', ap: 'A, B', br: 'BR-CMP-13: lưu bản ghi đồng ý (phiên bản, thời điểm, người đồng ý); quy trình xử lý yêu cầu của chủ thể; sổ sự cố dữ liệu', scr: 'SRS 4, 8; SCR-25', st: 'Cần bổ sung' },
  { id: 'CM-14', doc: 'NĐ 13/2023/NĐ-CP (dữ liệu cá nhân nhạy cảm, hạn chế truy cập)', req: 'Chỉ người có thẩm quyền xem dữ liệu cá nhân; che dữ liệu; mọi lần bỏ che đều có lý do và nhật ký', ap: 'A, B', br: 'BR-CMP-14: che số tài khoản, điện thoại; bỏ che tạm thời cần lý do, hạn giờ, người duyệt', scr: 'SRS 8; SCR-03, SCR-25', st: 'Một phần' },
  { id: 'CM-15', doc: 'Luật Bảo vệ quyền lợi người tiêu dùng 2023 (19/2023/QH15); NĐ 52/2013/NĐ-CP (thương mại điện tử) sửa đổi bởi NĐ 85/2021', req: 'Niêm yết giá rõ ràng, nêu giá đã gồm VAT, tổng thanh toán và các khoản phí trước khi người mua thanh toán', ap: 'A, B', br: 'BR-CMP-15: hiển thị giá gốc, giảm giá, VAT, tổng thanh toán; giá lưu theo phiên bản có hiệu lực từ ngày', scr: 'SCR-28; màn Chọn gói app partner', st: 'Một phần' },
  { id: 'CM-16', doc: 'Luật BVQLNTD 2023; NĐ 13/2023/NĐ-CP; Luật Giao dịch điện tử 2023 (điều khoản: pháp chế điền)', req: 'Tự động gia hạn: người mua đồng ý rõ ràng, được nhắc trước kỳ thu, hủy dễ dàng; lưu bằng chứng đồng ý', ap: 'A, B', br: 'BR-CMP-16 (đề xuất): gia hạn là lựa chọn bật, mặc định tắt; nhắc trước kỳ thu (mẫu 3 ngày); hủy một bước; lưu đồng ý', scr: 'SCR-28; màn Chọn gói app partner', st: 'Cần bổ sung' },
  { id: 'CM-17', doc: 'Luật Giao dịch điện tử 2023; Bộ luật Dân sự 2015 (hợp đồng điện tử)', req: 'Điều khoản sử dụng hiển thị trước khi thanh toán; đồng ý bằng thao tác rõ ràng; lưu phiên bản và thời điểm', ap: 'A, B', br: 'BR-CMP-17: order lưu mã phiên bản điều khoản và thời điểm đồng ý', scr: 'SRS 5.2; màn Chọn gói app partner', st: 'Cần bổ sung' },
  { id: 'CM-18', doc: 'Luật BVQLNTD 2023 (hủy, đổi trả, khiếu nại)', req: 'Công khai chính sách hủy, đổi trả; tiếp nhận và xử lý khiếu nại trong thời hạn. Hệ thống không có chức năng hoàn tiền: pháp chế xác nhận cách đáp ứng', ap: 'A, B', br: 'BR-CMP-18: ghi mốc thời gian tiếp nhận và xử lý khiếu nại', scr: 'SCR-20, APP-07', st: 'Chờ pháp chế' },
  { id: 'CM-19', doc: 'Luật Thương mại 2005; NĐ 81/2018/NĐ-CP (khuyến mại)', req: 'Khuyến mại và giảm giá theo mức, thời hạn quy định; không gây hiểu nhầm về giá', ap: 'A', br: 'BR-CMP-19: chương trình giảm giá có hạn, mức trần, đối tượng; hiển thị giá gốc cạnh giá giảm', scr: 'SCR-28', st: 'Chờ pháp chế' },
  { id: 'CM-20', doc: 'NĐ 123/2020/NĐ-CP; TT 78/2021/TT-BTC (hóa đơn điện tử); NĐ 70/2025/NĐ-CP (sửa đổi, hiệu lực: pháp chế điền)', req: 'Lập hóa đơn điện tử đúng thời điểm và đúng đối tượng khi bán hàng hoặc dịch vụ; gắn mã hóa đơn với giao dịch', ap: 'A, B', br: 'BR-CMP-20: hóa đơn gắn order, không xuất khi chưa COMPLETED; thời điểm xuất khi trừ ví chờ Kế toán trưởng', scr: 'SRS 5.2, 6.3; SCR-04', st: 'Cần bổ sung' },
  { id: 'CM-21', doc: 'Luật Thuế giá trị gia tăng 2024 (số hiệu: pháp chế điền)', req: 'Khai và nộp VAT (thuế GTGT) đầu ra đúng thời điểm, đúng thuế suất', ap: 'A, B', br: 'Tài khoản VAT_OUTPUT, SERVICE_REVENUE (mục 5.3); BR-CMP-21: nạp ví chưa phải doanh thu, ghi doanh thu khi dùng ví (đề xuất)', scr: 'SRS 5.3; SCR-09', st: 'Chờ pháp chế' },
  { id: 'CM-22', doc: 'Luật Kế toán 2015; chế độ kế toán doanh nghiệp hiện hành (thông tư: pháp chế điền)', req: 'Sổ kế toán đúng chế độ, chốt kỳ, không sửa số liệu đã chốt, lưu chứng từ', ap: 'A, B', br: 'Kỳ đã chốt không ghi thêm; mở lại cần hai cấp duyệt; BR-CMP-22: sổ đảo thay vì sửa', scr: 'SRS 5.3, 6.4; SCR-14, SCR-15', st: 'Đã có' },
  { id: 'CM-23', doc: 'Chuẩn kiểm soát nội bộ; yêu cầu của NHNN với tổ chức TGTT (điều khoản: pháp chế điền)', req: 'Tách người lập và người duyệt; không một người giữ hai quyền xung đột', ap: 'A, B', br: 'Bậc duyệt T0 đến T3; 12 cặp cấm gộp quyền; BR-CMP-23: Admin không mặc nhiên có quyền nghiệp vụ tiền', scr: 'SRS 8.4; SCR-20, SCR-25, SCR-33', st: 'Đã có' },
  { id: 'CM-24', doc: 'Luật Kế toán 2015; chuẩn kiểm toán; nhu cầu truy vết của cơ quan quản lý', req: 'Nhật ký kiểm toán chỉ thêm, không sửa; truy vết người, hành động, thời điểm, trước và sau', ap: 'A, B', br: 'Chuỗi mã băm (mục 5.3); BR-CMP-24: nhật ký xuất ghi chính nó', scr: 'SRS 8; SCR-26', st: 'Đã có' },
  { id: 'CM-25', doc: 'NĐ 52/2024/NĐ-CP (đối soát, bảo đảm khả năng thanh toán; điều khoản: pháp chế điền)', req: 'Đối soát giữa hệ thống, nhà cung cấp, ngân hàng theo chu kỳ; xử lý chênh lệch đúng hạn', ap: 'B (A: thỏa thuận với đối tác)', br: 'BR-STM-01..13 (nhập sao kê, khớp, treo, leo thang 2 và 5 ngày)', scr: 'SRS 6.4, 29; SCR-10 đến SCR-13', st: 'Đã có' },
  { id: 'CM-26', doc: 'NĐ 52/2024/NĐ-CP; hướng dẫn của NHNN (chế độ báo cáo; điều khoản: pháp chế điền)', req: 'Báo cáo định kỳ và đột xuất cho NHNN về hoạt động thanh toán khi có giấy phép', ap: 'B', br: 'BR-CMP-26: mẫu báo cáo cấu hình được; xuất ghi nhật ký', scr: 'SCR-15', st: 'Cần bổ sung' },
  { id: 'CM-27', doc: 'Quy định về bảo đảm an toàn, liên tục hoạt động; thỏa thuận mức dịch vụ với đối tác', req: 'Kế hoạch dự phòng, khôi phục sự cố; thông báo sự cố cho đối tác và cơ quan quản lý khi cần', ap: 'A, B', br: 'BR-PAY-05, BR-PAY-06; BR-CMP-27: sổ sự cố, thời hạn thông báo', scr: 'SRS 9; SCR-21, SCR-27', st: 'Một phần' }
];
D.CMP_ST = ['Đã có', 'Một phần', 'Cần bổ sung', 'Chờ pháp chế'];
D.CMP_CLS = { 'Đã có': 'ok', 'Một phần': 'in', 'Cần bổ sung': 'er', 'Chờ pháp chế': 'wr' };

/* Thuật ngữ (SCR-41): c nhóm, t thuật ngữ, e tên khác, d giải thích, w gặp ở */
D.GL_GROUPS = ['Đơn và trạng thái', 'Kết nối và bảo mật', 'Phương thức thanh toán', 'Tiền và sổ cái', 'Đối soát', 'Tiền ra và hóa đơn đầu vào', 'Hóa đơn và thuế', 'Kiểm soát và tuân thủ'];
D.GL = [
  { c: 'Đơn và trạng thái', t: 'Order (đơn thanh toán)', e: 'order, order_id', d: 'Một yêu cầu thu tiền cho một gói cụ thể. Mọi khoản tiền, bút toán, hóa đơn, webhook đều gắn về một order.', w: 'APP-02, SCR-03, SCR-04' },
  { c: 'Đơn và trạng thái', t: 'requestId', e: 'idempotency key', d: 'Mã app tạo cho mỗi lần bấm Thanh toán. Gửi lại cùng mã thì Gateway trả về order cũ, không tạo đơn trùng, không trừ tiền hai lần.', w: 'APP-02, POST /v1/orders' },
  { c: 'Đơn và trạng thái', t: 'CREATED', e: 'trạng thái order', d: 'Gateway đã nhận order hợp lệ, chưa có cách trả.', w: 'SCR-05' },
  { c: 'Đơn và trạng thái', t: 'PENDING', e: 'trạng thái order', d: 'Đã có QR hoặc tài khoản định danh, đang chờ tiền về.', w: 'APP-03' },
  { c: 'Đơn và trạng thái', t: 'PAID', e: 'trạng thái order', d: 'Nhà cung cấp báo đã thu; Engine đã kiểm chữ ký, số tiền, mã đơn. Core chưa ghi sổ xong.', w: 'SCR-04' },
  { c: 'Đơn và trạng thái', t: 'COMPLETED', e: 'trạng thái order', d: 'Core đã ghi sổ và webhook đã gửi; quyền lợi đã giao cho tiệm.', w: 'APP-04' },
  { c: 'Đơn và trạng thái', t: 'FAILED', e: 'trạng thái order', d: 'Hết hạn, bị hủy hoặc bị từ chối. Tiệm chưa bị trừ tiền; đơn được giữ để thử lại.', w: 'APP-04' },
  { c: 'Đơn và trạng thái', t: 'UNKNOWN', e: 'trạng thái order', d: 'Chưa chắc tiền đã về (sai số tiền, sai chữ ký, mất IPN). Hệ thống không đoán: chờ truy vấn, đối soát hoặc khiếu nại.', w: 'APP-04, quy trình 4' },
  { c: 'Đơn và trạng thái', t: 'DISPUTED', e: 'tranh chấp thẻ, chargeback', d: 'Chủ thẻ đòi lại tiền qua ngân hàng phát hành. Cổng thẻ báo qua IPN hoặc báo cáo; order chuyển DISPUTED, Hỗ trợ cấp 1 nộp chứng cứ trong hạn của cổng. Thua tranh chấp thì ghi giảm doanh thu, thắng thì trở lại COMPLETED. Mặc định đề xuất, chờ hợp đồng cổng thẻ xác nhận.', w: 'SCR-03, SCR-05' },
  { c: 'Tiền và sổ cái', t: 'BANK_OPERATING', e: 'tài khoản ngân hàng vận hành', d: 'Tài khoản ngân hàng của NVINA dùng cho chi phí mua vào, tách khỏi BANK_TRUST là tiền thu hộ của khách. Chuyển từ BANK_TRUST sang đây chỉ cho phần doanh thu đã ghi nhận.', w: 'SCR-07' },
  { c: 'Tiền và sổ cái', t: 'Fee Code', e: 'mã phí', d: 'Mã loại phí. Cấu hình VAT, thuế suất và cách thu (doanh thu hoặc thu hộ) theo cặp mã phí và loại dịch vụ; thuế suất lưu cùng giao dịch lúc phát sinh.', w: 'SCR-18' },
  { c: 'Đơn và trạng thái', t: 'Hết hạn phiên', e: 'session expiry', d: 'Thời gian QR hoặc trang cổng còn dùng được (mặc định 15 phút). Quá hạn thì order FAILED.', w: 'APP-03' },
  { c: 'Kết nối và bảo mật', t: 'Gateway', e: 'API Gateway', d: 'Cửa vào duy nhất của app partner: kiểm khóa API, chữ ký, chặn requestId trùng, kiểm hạn mức.', w: 'Mục 5.13' },
  { c: 'Kết nối và bảo mật', t: 'Payment Engine', e: 'bộ điều phối thanh toán', d: 'Chọn nhà cung cấp, lấy QR, nhận IPN, khớp số tiền, gửi webhook. Không tự đổi số dư.', w: 'Mục 5.13' },
  { c: 'Kết nối và bảo mật', t: 'Core Ledger (Core)', e: 'sổ cái lõi', d: 'Sổ cái kép, nơi duy nhất được phép đổi số dư.', w: 'SCR-09' },
  { c: 'Kết nối và bảo mật', t: 'Nhà cung cấp thanh toán', e: 'payment provider, PSP', d: 'Ngân hàng, cổng hoặc ví điện tử có phép mà Nvina kết nối để thu tiền.', w: 'SCR-21' },
  { c: 'Kết nối và bảo mật', t: 'IPN', e: 'Instant Payment Notification', d: 'Thông báo nhà cung cấp gửi máy chủ Nvina khi giao dịch có kết quả. Chỉ tin IPN hoặc truy vấn máy chủ với máy chủ.', w: 'Bước 6, POST /v1/provider/{code}/ipn' },
  { c: 'Kết nối và bảo mật', t: 'Return URL', e: 'đường quay về', d: 'Trang cổng đưa người dùng quay lại app sau khi trả. Chỉ để hiển thị, không dùng để ghi sổ.', w: 'APP-03, APP-04' },
  { c: 'Kết nối và bảo mật', t: 'Truy vấn trạng thái', e: 'status inquiry', d: 'Engine chủ động hỏi nhà cung cấp khi không nhận được IPN sau 2 phút.', w: 'Quy trình 1' },
  { c: 'Kết nối và bảo mật', t: 'Webhook', e: 'sự kiện gửi partner', d: 'Thông báo Nvina gửi app partner (payment.completed, topup.completed) để giao quyền lợi. Không nhận phản hồi 2xx thì gửi lại có giãn cách.', w: 'SCR-24, SCR-31' },
  { c: 'Kết nối và bảo mật', t: 'Chữ ký HMAC', e: 'signature', d: 'Mã ký bằng khóa bí mật để bên nhận biết thông điệp đúng người gửi và không bị sửa.', w: 'Mọi API' },
  { c: 'Kết nối và bảo mật', t: 'Khóa API, app_id', e: 'API key', d: 'Định danh và bí mật của mỗi ứng dụng partner. Khóa môi trường thử và thật tách riêng, chỉ hiện một lần.', w: 'SCR-22, SCR-30' },
  { c: 'Kết nối và bảo mật', t: 'Partner', e: 'đối tác cắm vào', d: 'Hệ thống bán hàng cắm vào Nền tảng thanh toán, ví dụ app Cầm đồ.', w: 'SCR-29 đến SCR-32' },
  { c: 'Kết nối và bảo mật', t: 'Kênh', e: 'channel', d: 'Nơi phát sinh order (APP, WEB...). Partner chỉ dùng kênh đã đăng ký.', w: 'SCR-22, SCR-23' },
  { c: 'Phương thức thanh toán', t: 'VietQR, QR động', e: 'dynamic QR', d: 'Mã QR theo chuẩn chung của ngân hàng Việt Nam, có sẵn số tiền và nội dung của một order, có hạn dùng.', w: 'APP-03' },
  { c: 'Phương thức thanh toán', t: 'Tài khoản định danh', e: 'virtual account, VA', d: 'Số tài khoản riêng cho từng tiệm (tiền tố Nvina + mã tiệm). Tiền vào số này tự nhận ra tiệm, không cần nội dung chuyển khoản.', w: 'APP-06' },
  { c: 'Phương thức thanh toán', t: 'Biến động số dư', e: 'balance notification', d: 'Thông báo ngân hàng gửi khi tài khoản thu có tiền vào; dùng cho tài khoản định danh.', w: 'Quy trình 2' },
  { c: 'Phương thức thanh toán', t: 'Ví tiệm', e: 'wallet, USER_AVAILABLE', d: 'Tiền tiệm nạp trước, Nvina giữ hộ. Chưa phải doanh thu cho tới khi tiệm dùng dịch vụ.', w: 'APP-05, SCR-17' },
  { c: 'Phương thức thanh toán', t: 'Trừ ví', e: 'wallet payment', d: 'Trả gói bằng số dư ví, không gọi nhà cung cấp.', w: 'APP-01' },
  { c: 'Phương thức thanh toán', t: '3DS', e: '3-D Secure', d: 'Bước xác thực chủ thẻ (thường là OTP) khi trả bằng thẻ quốc tế, do ngân hàng phát hành thẻ thực hiện.', w: 'APP-02' },
  { c: 'Phương thức thanh toán', t: 'Tự động gia hạn', e: 'auto-renew, recurring', d: 'Trích tiền định kỳ khi gói hết hạn. Mặc định tắt, chỉ bật với phương thức hỗ trợ.', w: 'APP-02' },
  { c: 'Tiền và sổ cái', t: 'Bút toán kép', e: 'double entry', d: 'Mỗi nghiệp vụ ghi Nợ một tài khoản và Có tài khoản khác; tổng Nợ luôn bằng tổng Có.', w: 'SCR-09' },
  { c: 'Tiền và sổ cái', t: 'Bút toán đảo', e: 'reversal', d: 'Sửa sai bằng bút toán ngược chiều. Không sửa hay xóa bút toán cũ (sổ bất biến).', w: 'SCR-09' },
  { c: 'Tiền và sổ cái', t: 'PROVIDER_CLEARING', e: 'tài khoản trung gian', d: 'Tiền nhà cung cấp đã thu nhưng chưa chuyển về tài khoản Nvina. Về 0 khi tiền thật về.', w: 'SCR-10, SCR-13' },
  { c: 'Tiền và sổ cái', t: 'SUSPENSE (tiền treo)', e: 'suspense', d: 'Tiền đã về nhưng chưa xác định được thuộc đơn nào; chờ hệ thống tự khớp hoặc khiếu nại.', w: 'SCR-08' },
  { c: 'Tiền và sổ cái', t: 'SERVICE_REVENUE (tên cũ: LICENSE_REVENUE)', e: 'doanh thu', d: 'Doanh thu bán bản quyền phần mềm và dịch vụ.', w: 'SCR-09' },
  { c: 'Tiền và sổ cái', t: 'VAT_OUTPUT', e: 'VAT (thuế GTGT) đầu ra', d: 'VAT (thuế GTGT) đầu ra phải nộp, ghi khi bán gói chịu thuế. Thuế suất và cách tính: [Chờ bổ sung]', w: 'SCR-09' },
  { c: 'Tiền và sổ cái', t: 'Tiền thực về', e: 'settlement', d: 'Tiền nhà cung cấp chuyển về tài khoản ngân hàng của Nvina, thường ngày làm việc kế tiếp.', w: 'SCR-13' },
  { c: 'Đối soát', t: 'Đối soát', e: 'reconciliation', d: 'So sổ của Nvina với file nhà cung cấp và sao kê ngân hàng để chắc từng đồng khớp.', w: 'SCR-10' },
  { c: 'Đối soát', t: 'Đối soát ba nguồn', e: 'three-way reconciliation', d: 'Khớp đồng thời sổ cái, file nhà cung cấp và sao kê ngân hàng theo mã đơn, mã giao dịch.', w: 'Quy trình 6' },
  { c: 'Đối soát', t: 'T+1', e: 'ngày làm việc kế tiếp', d: 'Ngày làm việc ngay sau ngày giao dịch; đối soát tự động chạy vào T+1.', w: 'Quy trình 1, 6' },
  { c: 'Đối soát', t: 'Sao kê', e: 'bank statement', d: 'Danh sách giao dịch của tài khoản ngân hàng. Lấy qua API; tải file chỉ là dự phòng.', w: 'SCR-11' },
  { c: 'Đối soát', t: 'Chênh lệch, ngoại lệ', e: 'exception', d: 'Dòng không tự khớp. Nếu là tiền của tiệm thì xử lý theo Khiếu nại.', w: 'SCR-12' },
  { c: 'Đối soát', t: 'Chốt kỳ', e: 'period close', d: 'Khóa kỳ kế toán; đã chốt thì không ghi thêm vào kỳ đó, mở lại cần lý do và duyệt 2 cấp.', w: 'SCR-14' },
  { c: 'Tiền ra và hóa đơn đầu vào', t: 'Tiền ra (chi tiền)', e: 'payout', d: 'Tiền rời tài khoản Nvina: trả nhà cung cấp theo hóa đơn.', w: 'SCR-07, Prototype Tiền ra' },
  { c: 'Tiền ra và hóa đơn đầu vào', t: 'Lệnh chi', e: 'payout order', d: 'Lệnh chi một khoản cho một người nhận, gắn hóa đơn đầu vào. Người lập và người duyệt khác nhau.', w: 'SCR-07, CHI-01, CHI-02' },
  { c: 'Tiền ra và hóa đơn đầu vào', t: 'Hóa đơn đầu vào', e: 'purchase invoice', d: 'Hóa đơn nhà cung cấp xuất cho Nvina; căn cứ lập lệnh chi và hồ sơ thuế.', w: 'CHI-01' },
  { c: 'Tiền ra và hóa đơn đầu vào', t: 'Phải trả nhà cung cấp', e: 'ACCOUNTS_PAYABLE', d: 'Khoản Nvina còn nợ nhà cung cấp; giảm khi lệnh chi thành công.', w: 'SCR-09' },
  { c: 'Tiền ra và hóa đơn đầu vào', t: 'Tài khoản nguồn', e: 'source account', d: 'Tài khoản ngân hàng của Nvina dùng để chi; phải đang hoạt động và đủ số dư.', w: 'SCR-07' },
  { c: 'Tiền ra và hóa đơn đầu vào', t: 'Hồ sơ thuế', e: 'tax dossier', d: 'Bộ hóa đơn, chứng từ thanh toán và liên kết của một khoản chi. Trạng thái lưu riêng với trạng thái thanh toán.', w: 'CHI-04' },
  { c: 'Tiền ra và hóa đơn đầu vào', t: 'Trạng thái hồ sơ thuế', e: 'CHƯA ĐỦ, ĐỦ, CẦN XEM XÉT, NGOẠI LỆ', d: 'Do kế toán duyệt. Thanh toán thành công không tự làm hồ sơ thành ĐỦ.', w: 'CHI-04' },
  { c: 'Tiền ra và hóa đơn đầu vào', t: 'Ngưỡng 5 triệu', e: 'threshold', d: 'Khoản chi đã gồm thuế từ 5 triệu đồng cần chứng từ thanh toán không dùng tiền mặt (NĐ 181/2025, chờ xác nhận pháp lý). Ngưỡng là tham số cấu hình.', w: 'CHI-01' },
  { c: 'Tiền ra và hóa đơn đầu vào', t: 'VAT (thuế GTGT) đầu vào', e: 'VAT_INPUT', d: 'VAT (thuế GTGT) trên hóa đơn mua vào. Điều kiện khấu trừ, thuế suất: [Chờ bổ sung]', w: 'CHI-04, SCR-09' },
  { c: 'Hóa đơn và thuế', t: 'Hóa đơn điện tử', e: 'e-invoice', d: 'Hóa đơn lập, gửi, lưu dạng điện tử; phát hành tự động khi order COMPLETED.', w: 'APP-04' },
  { c: 'Hóa đơn và thuế', t: 'Giá đã gồm thuế', e: 'tax-inclusive price', d: 'Số tiền hiển thị và thu đã bao gồm VAT (thuế GTGT). Thuế suất theo từng loại gói: [Chờ bổ sung]', w: 'APP-01, APP-02' },
  { c: 'Hóa đơn và thuế', t: 'Chứng từ thanh toán không dùng tiền mặt', e: 'non-cash payment proof', d: 'Bằng chứng tiền đi qua ngân hàng hoặc ví; liên quan điều kiện khấu trừ VAT (thuế GTGT) với khoản từ 5 triệu đồng (NĐ 181/2025, chờ xác nhận pháp lý).', w: 'Luồng chi tiền, SCR-07' },
  { c: 'Hóa đơn và thuế', t: 'Xuất hóa đơn', e: 'issue invoice', d: 'Lập và gửi hóa đơn điện tử đầu ra cho tiệm. Thời điểm xuất theo từng loại gói: [Chờ bổ sung]', w: 'APP-04, mục 1.5' },
  { c: 'Hóa đơn và thuế', t: 'Ký hiệu, số hóa đơn', e: 'invoice series, number', d: 'Định danh của một hóa đơn điện tử; hiện ở APP-04 và gắn vào order.', w: 'APP-04' },
  { c: 'Hóa đơn và thuế', t: 'Hóa đơn thay thế', e: 'replacement invoice', d: 'Hóa đơn lập thay cho hóa đơn đã lập sai.', w: 'SCR-09' },
  { c: 'Hóa đơn và thuế', t: 'Thuế suất GTGT', e: 'VAT rate', d: 'Tỷ lệ thuế áp cho từng loại gói hoặc hóa đơn đầu vào: [Chờ bổ sung]', w: 'SCR-28, CHI-01' },
  { c: 'Kiểm soát và tuân thủ', t: 'Maker–checker', e: 'người lập, người duyệt', d: 'Thao tác tiền thủ công phải có người lập và người duyệt là hai người khác nhau.', w: 'SCR-20' },
  { c: 'Kiểm soát và tuân thủ', t: 'Hạn mức', e: 'limit', d: 'Giới hạn số tiền mỗi giao dịch, mỗi ngày theo tiệm hoặc kênh.', w: 'SCR-19' },
  { c: 'Kiểm soát và tuân thủ', t: 'KYB', e: 'Know Your Business', d: 'Xác minh doanh nghiệp (đăng ký kinh doanh, mã số thuế, người đại diện) trước khi cho giao dịch.', w: 'SCR-16' },
  { c: 'Kiểm soát và tuân thủ', t: 'Nhật ký kiểm toán', e: 'audit log, hash chain', d: 'Ghi mọi thao tác; mỗi dòng chứa mã băm của dòng trước nên không sửa lén được.', w: 'SCR-26' },
  { c: 'Kiểm soát và tuân thủ', t: 'Ticket (yêu cầu hỗ trợ)', e: 'ticket', d: 'Hồ sơ khiếu nại tiệm gửi ở APP-07, gắn vào giao dịch gốc.', w: 'APP-07, quy trình 4' },
  { c: 'Kiểm soát và tuân thủ', t: 'Mô hình A, B', e: 'mô hình pháp lý', d: 'A: Nvina là đơn vị chấp nhận thanh toán qua cổng có phép. B: Nvina tự có giấy phép trung gian thanh toán.', w: 'Mục 0.8' },
  { c: 'Kiểm soát và tuân thủ', t: 'Trung gian thanh toán', e: 'payment intermediary', d: 'Dịch vụ cần giấy phép của Ngân hàng Nhà nước (cổng, ví điện tử, thu hộ chi hộ...). Ví nạp trước của tiệm cần pháp chế xác định có thuộc diện này không.', w: 'Mục 0.8, 5.15' },
  { c: 'Kiểm soát và tuân thủ', t: 'PCI DSS', e: 'chuẩn bảo mật thẻ', d: 'Chuẩn bảo mật dữ liệu thẻ. Nvina không lưu số thẻ; cổng xử lý thẻ phải đạt chuẩn.', w: 'Mục 5.15' }
];

/* License và gói dịch vụ (SCR-42) */
D.LIC = [
  { code: 'NVCD-PRO12-7K3Q-9XW2-H8M4', tiem: 'Tiệm Hưng Thịnh', goi: 'Cầm đồ Pro 12 tháng', loai: 'LICENSE', order: 'CD-2611-00042', st: 'FULFILLED', han: 'đến 25/11/2027', note: 'Sinh lúc 09:42:07, lần 1' },
  { code: 'SUB-2611-0815', tiem: 'Tiệm Hưng Thịnh', goi: 'Gói nhắn tin khách vay', loai: 'SERVICE', order: 'CD-2611-00051', st: 'FULFILLED', han: 'còn 500 tin', note: 'Trả bằng ví' },
  { code: '(chưa sinh)', tiem: 'Tiệm Phát Đạt', goi: 'Cầm đồ Pro 12 tháng', loai: 'LICENSE', order: 'CD-2611-00057', st: 'FULFILL_RETRY', han: '–', note: 'Lần 2/6, thử lại lúc 10:20' },
  { code: '(chưa sinh)', tiem: 'Tiệm Kim Ngân', goi: 'Cầm đồ Pro 12 tháng', loai: 'LICENSE', order: 'CD-2611-00031', st: 'FULFILL_FAILED', han: '–', note: 'Hết 6 lần trong 24 giờ, hệ thống license không phản hồi' },
  { code: 'NVCD-PRO12-2M8D-QP4L-7HZ1', tiem: 'Tiệm An Bình', goi: 'Cầm đồ Pro 12 tháng', loai: 'LICENSE', order: 'CD-2511-00988', st: 'EXPIRED', han: 'hết hạn 20/11/2026', note: 'Đã nhắc 7, 3, 1 ngày; dữ liệu giữ nguyên' }
];
D.LIC_ST = ['FULFILLED', 'FULFILL_RETRY', 'FULFILL_FAILED', 'EXPIRED'];
D.LIC_CLS = { FULFILLED: 'ok', FULFILL_RETRY: 'wr', FULFILL_FAILED: 'er', EXPIRED: 'wr' };
