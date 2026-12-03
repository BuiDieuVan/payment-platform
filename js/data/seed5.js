/* Dữ liệu cho thiết kế mới nhất của Tổng quan ("Nền tảng thanh toán đa ngành nghề", thương hiệu n-one,
   giao diện sáng, mô hình Merchant – Store). Đọc qua SEED5.*, không sửa seed.js/seed2/3/4.js. */
var SEED5 = (function () {
  var KPIS = [
    { l: 'Tổng số Merchant', v: '28.430', d: '8,3%', bg: '#E6F0FF', fg: '#1F6BFF', path: 'M3 9l1.5-5h15L21 9a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 12v8h14v-8' },
    { l: 'Tổng số Store', v: '500.274', d: '12,6%', bg: '#E6F0FF', fg: '#1F6BFF', path: 'M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6' },
    { l: 'Tổng giao dịch', v: '3.892.721', d: '12,4%', bg: '#FFF2DC', fg: '#C27A00', path: 'M7 7h13l-4-4M17 17H4l4 4' },
    { l: 'Tổng giá trị giao dịch', v: '12.840,75 tỷ đồng', d: '18,6%', bg: '#E3F6EC', fg: '#15915A', path: 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' }
  ];
  /* Chuỗi 12 tháng cho 4 chỉ số có thể chọn ở biểu đồ chính */
  var METRICS = [
    { tab: 'Giá trị giao dịch', name: 'giá trị giao dịch', total: '12.840,75 tỷ đồng', delta: '18,6%', last: '12.840,75 tỷ đồng', vals: [3300, 4200, 5600, 5200, 7100, 6200, 8000, 7900, 9900, 9800, 11800, 12840] },
    { tab: 'Số lượng giao dịch', name: 'số lượng giao dịch', total: '3.892.721 giao dịch', delta: '12,4%', last: '648.000 giao dịch', vals: [210, 262, 330, 312, 402, 380, 452, 441, 524, 512, 590, 648] },
    { tab: 'Dòng tiền thu', name: 'dòng tiền thu', total: '8.214 tỷ đồng', delta: '15,2%', last: '8.214 tỷ đồng', vals: [2100, 2700, 3600, 3500, 4700, 4100, 5300, 5200, 6500, 6400, 7600, 8214] },
    { tab: 'Dòng tiền chi', name: 'dòng tiền chi', total: '6.130 tỷ đồng', delta: '11,8%', last: '6.130 tỷ đồng', vals: [1500, 2000, 2700, 2600, 3500, 3100, 4000, 3900, 4800, 4700, 5600, 6130] }
  ];
  var MONTH_LABELS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
  /* Cơ cấu giao dịch theo ngành nghề (tỷ trọng %, cho donut) */
  var SEG = [
    ['Cầm đồ & tài chính', 28.4, '#EF5B5B'], ['F&B (ăn uống)', 15.2, '#F59E0B'], ['Du lịch & lưu trú', 11.6, '#F4C430'],
    ['Giáo dục', 10.8, '#22C55E'], ['Y tế', 9.4, '#22C3EE'], ['Vận tải & logistics', 8.4, '#2F6BFF'],
    ['Tiện ích & dịch vụ', 7.1, '#8B5CF6'], ['Khác', 8.6, '#B79BF2']
  ];
  var SCOPE = [
    { v: '63', l: 'Tỉnh, thành phố', path: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' },
    { v: '500.274', l: 'Store', path: 'M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6' },
    { v: '28.430', l: 'Merchant', path: 'M3 9l1.5-5h15L21 9a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 12v8h14v-8' }
  ];
  /* Hiệu quả theo ngành nghề (8 thẻ lưới) */
  var FEAT = [
    { name: 'Cầm đồ & TC', v: '3.648,12 tỷ', d: '20,1%', grad: 'linear-gradient(135deg,#FFE3E3,#FFC9C9)', fg: '#D13B5C', path: 'M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6' },
    { name: 'F&B', v: '1.949,50 tỷ', d: '17,6%', grad: 'linear-gradient(135deg,#FFEFD1,#FFD9A0)', fg: '#C27A00', path: 'M6 2v6a6 6 0 0 0 12 0V2M9 14v7M4 22h10' },
    { name: 'Du lịch & Lưu trú', v: '1.489,31 tỷ', d: '14,9%', grad: 'linear-gradient(135deg,#D8F6FF,#B4E9FF)', fg: '#0E7490', path: 'M3 21V9l4-3 4 3v12M3 13h8M13 21v-7h8v7M13 10h8' },
    { name: 'Giáo dục', v: '1.386,42 tỷ', d: '11,2%', grad: 'linear-gradient(135deg,#E1E9FF,#C5D5FF)', fg: '#2F6BFF', path: 'M12 3 2 8l10 5 10-5-10-5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5' },
    { name: 'Y tế', v: '1.207,36 tỷ', d: '16,8%', grad: 'linear-gradient(135deg,#E3F6EC,#BDEBD2)', fg: '#15915A', path: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z' },
    { name: 'Vận tải & Logistics', v: '1.144,30 tỷ', d: '13,5%', grad: 'linear-gradient(135deg,#FFF2DC,#FFE1A8)', fg: '#B45309', path: 'M3 17h2l2-9h8l2 5h3M7 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z' },
    { name: 'Tiện ích & DV', v: '913,18 tỷ', d: '9,7%', grad: 'linear-gradient(135deg,#E6F0FF,#C9DDFF)', fg: '#1F6BFF', path: 'M13 2 3 14h7l-1 8 10-12h-7l1-8z' },
    { name: 'Khác', v: '1.102,56 tỷ', d: '12,4%', grad: 'linear-gradient(135deg,#EFE6FF,#DCCBFF)', fg: '#7C3AED', path: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5' }
  ];
  var TXNS = [
    { i: 1, time: '14:26:31', id: '2F8A91D4', m: 'Siêu thị MegaMart', store: 'MM Hà Nội 01', ind: 'Bán lẻ & TM', pm: 'Thẻ ngân hàng', amt: '2.350.000 đ', st: 'Thành công' },
    { i: 2, time: '14:25:09', id: '9C7E32AF', m: 'Highland Coffee', store: 'HLC Láng Hạ', ind: 'F&B', pm: 'Ví điện tử', amt: '89.000 đ', st: 'Thành công' },
    { i: 3, time: '14:24:17', id: 'D4B8E6C1', m: 'Vinpearl Resort', store: 'VPR Nha Trang', ind: 'Du lịch & Lưu trú', pm: 'Thẻ tín dụng', amt: '5.600.000 đ', st: 'Thành công' },
    { i: 4, time: '14:22:49', id: '7A1C9B5E', m: 'Bệnh viện An Việt', store: 'AV Cơ sở 2', ind: 'Y tế', pm: 'QR Payment', amt: '350.000 đ', st: 'Thành công' },
    { i: 5, time: '14:21:10', id: '3E5D28F9', m: 'VinaEdu', store: 'VE Cầu Giấy', ind: 'Giáo dục', pm: 'Ví điện tử', amt: '1.200.000 đ', st: 'Thành công' },
    { i: 6, time: '14:19:58', id: 'B2F740A3', m: 'Cầm đồ Phúc An', store: 'PA Chi nhánh 1', ind: 'Cầm đồ & TC', pm: 'Chuyển khoản', amt: '8.000.000 đ', st: 'Thành công' }
  ];
  var ACTIONS = [
    { label: 'Tạo Merchant', href: 'DangKyDoiTac', path: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM19 8v6M22 11h-6' },
    { label: 'Tạo Store', href: 'DoiTac', path: 'M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6' },
    { label: 'Tra cứu giao dịch', href: 'TraCuu', path: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3' },
    { label: 'Đối soát', href: 'DoiSoat', path: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11' },
    { label: 'Cấu hình ngành nghề', href: 'CauHinhNganh', path: 'M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5' },
    { label: 'Xuất hóa đơn', href: 'XuatHoaDon', path: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6' },
    { label: 'Báo cáo', href: 'BaoCaoNganh', path: 'M3 3v18h18M7 14l3-4 3 3 5-6' },
    { label: 'Phân quyền', href: 'PhanQuyen', path: 'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z' }
  ];
  var ALERTS = [
    { t: 'Phát hiện 15 giao dịch nghi ngờ rủi ro', ago: '2 phút trước', href: 'CanhBao', bg: '#FDE8EE', fg: '#D13B5C', path: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z' },
    { t: 'Đối soát ngày T12 đã hoàn tất', ago: '10 phút trước', href: 'DoiSoat', bg: '#E3F6EC', fg: '#15915A', path: 'M20 6 9 17l-5-5' },
    { t: 'Có 3 Merchant mới chờ phê duyệt', ago: '25 phút trước', href: 'DoiTac', bg: '#E6F0FF', fg: '#1F6BFF', path: 'M12 8v8M8 12h8M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z' }
  ];
  return { KPIS: KPIS, METRICS: METRICS, MONTH_LABELS: MONTH_LABELS, SEG: SEG, SCOPE: SCOPE, FEAT: FEAT, TXNS: TXNS, ACTIONS: ACTIONS, ALERTS: ALERTS };
})();
