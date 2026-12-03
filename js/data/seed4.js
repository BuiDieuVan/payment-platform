/* Dữ liệu cho vòng thiết kế "OneTouch · Admin Portal" (đa ngành, giao diện tối).
   Chỉ bổ sung, không sửa seed.js/seed2.js/seed3.js. Đọc qua SEED4.* */
var SEED4 = (function () {
  var INDUSTRIES = [
    { code: 'pawn', name: 'Cầm đồ', status: 'Đang chạy', orgs: 182, flow: 'C', feat: ['deposit'], color: '#6D5BE3' },
    { code: 'ecom', name: 'Thương mại điện tử', status: 'Đang chạy', orgs: 140, flow: 'C', feat: ['cod', 'escrow'], color: '#7FB0FF' },
    { code: 'edu', name: 'Giáo dục', status: 'Đang chạy', orgs: 96, flow: 'B', feat: ['installment'], color: '#5EE4A8' },
    { code: 'health', name: 'Y tế', status: 'Đang chạy', orgs: 74, flow: 'B', feat: ['wallet'], color: '#F5C06B' },
    { code: 'travel', name: 'Du lịch', status: 'Đang chạy', orgs: 58, flow: 'C', feat: ['escrow'], color: '#F58BA8' },
    { code: 'logi', name: 'Giao nhận', status: 'Đang chạy', orgs: 112, flow: 'C', feat: ['cod'], color: '#A99BFF' },
    { code: 'realestate', name: 'Bất động sản', status: 'Đang chạy', orgs: 31, flow: 'C', feat: ['deposit', 'escrow'], color: '#86EFC4' },
    { code: 'retail', name: 'Bán lẻ', status: 'Đang chạy', orgs: 221, flow: 'B', feat: ['wallet'], color: '#C4A5FF' },
    { code: 'agri', name: 'Nông sản', status: 'Thử nghiệm', orgs: 6, flow: 'C', feat: ['cod'], color: '#8E97B8' },
    { code: 'f2', name: 'Ngành thử nghiệm 2', status: 'Thử nghiệm', orgs: 3, flow: 'B', feat: [], color: '#8E97B8' },
    { code: 'p1', name: 'Ngành chuẩn bị 1', status: 'Chuẩn bị', orgs: 0, flow: 'C', feat: [], color: '#39416B' },
    { code: 'p2', name: 'Ngành chuẩn bị 2', status: 'Chuẩn bị', orgs: 0, flow: 'B', feat: [], color: '#39416B' }
  ];
  /* KPI tổng quan trang TongQuan */
  var OVERVIEW = {
    txCount: 184620, txCountDelta: 6.4,
    totalValue: 12840000000, totalValueDelta: 8.1,
    activeMerchants: 914, activeMerchantsDelta: 2.3,
    industriesLive: 8, industriesTotal: 12
  };
  /* Doanh thu theo ngày/tuần/tháng cho biểu đồ đường (giá trị minh họa, đơn vị triệu đồng) */
  var REVENUE_SERIES = {
    day: [210, 240, 232, 260, 255, 280, 310, 298, 320, 305, 330, 342, 318, 360],
    week: [1820, 1960, 2105, 2240, 2310, 2440, 2560, 2690],
    tuần: [1820, 1960, 2105, 2240, 2310, 2440, 2560, 2690],
    month: [7200, 7650, 8100, 8420, 8900, 9240, 9680, 10120, 10560, 11080, 11640, 12840],
    tháng: [7200, 7650, 8100, 8420, 8900, 9240, 9680, 10120, 10560, 11080, 11640, 12840]
  };
  var RECENT_TX = [
    { id: 'TXN-98213', org: 'Cầm đồ Kim Phát', ind: 'pawn', amount: 18500000, status: 'Thành công', time: '2 phút trước' },
    { id: 'TXN-98214', org: 'Shop Thời Trang An', ind: 'retail', amount: 420000, status: 'Thành công', time: '4 phút trước' },
    { id: 'TXN-98215', org: 'VNExpress Travel', ind: 'travel', amount: 3200000, status: 'Đang xử lý', time: '6 phút trước' },
    { id: 'TXN-98216', org: 'Giao Hàng Nhanh Chi nhánh 3', ind: 'logi', amount: 85000, status: 'Thành công', time: '9 phút trước' },
    { id: 'TXN-98217', org: 'Trường Anh ngữ Galaxy', ind: 'edu', amount: 2500000, status: 'Thành công', time: '12 phút trước' },
    { id: 'TXN-98218', org: 'Phòng khám Đa khoa Tâm An', ind: 'health', amount: 650000, status: 'Thất bại', time: '15 phút trước' }
  ];
  var QUICK_ACTIONS = [
    ['Duyệt yêu cầu rút tiền', 'RutTien', 6],
    ['Gán tiền treo', 'TienTreo', 7],
    ['Đối chiếu chênh lệch', 'DoiSoat', 9],
    ['Duyệt xác minh eKYC', 'DuyetEkyc', 14],
    ['Hàng chờ duyệt', 'HangChoDuyet', 2],
    ['Xuất hóa đơn', 'XuatHoaDon', 3]
  ];
  var ALERTS = [
    { level: 'bad', text: '6 yêu cầu rút tiền đang chờ duyệt, 184.5 triệu đồng', href: 'RutTien' },
    { level: 'warn', text: '9 giao dịch chênh lệch sao kê chưa đối chiếu', href: 'DoiSoat' },
    { level: 'info', text: '14 hồ sơ eKYC đang chờ duyệt, 3 hồ sơ quá 24 giờ', href: 'DuyetEkyc' }
  ];

  /* Dòng tiền vào/ra (trang DongTien) */
  var CASHFLOW = {
    periods: [['today', 'Hôm nay'], ['w7', '7 ngày'], ['month', 'Tháng 11']],
    unitMultiplier: { today: 1, w7: 1, month: 1000 },
    vault: { bankTrust: 38418450000, userAvailable: 38400000000, suspense: 18450000 },
    moneyIn: [
      { label: 'Thu hộ từ cổng thanh toán', amount: 9840000000, acc: 'PROVIDER_CLEARING → BANK_TRUST' },
      { label: 'Đối tác nạp ví trước', amount: 1200000000, acc: 'USER_AVAILABLE' },
      { label: 'Phí dịch vụ thu từ đối tác', amount: 186000000, acc: 'FEE_REVENUE' },
      { label: 'Tiền chưa rõ chủ (chờ gán)', amount: 18450000, acc: 'SUSPENSE' }
    ],
    moneyOut: [
      { label: 'Chi trả rút tiền cho đối tác', amount: 8420000000, acc: 'USER_AVAILABLE → BANK_TRUST' },
      { label: 'Thu hộ, chi hộ (COD/escrow)', amount: 1640000000, acc: 'PROVIDER_CLEARING' },
      { label: 'Hoàn tiền giao dịch', amount: 94000000, acc: 'USER_AVAILABLE' },
      { label: 'Phí cổng thanh toán', amount: 42000000, acc: 'SERVICE_REVENUE' },
      { label: 'Nộp thuế VAT', amount: 18600000, acc: 'VAT_OUTPUT' }
    ],
    byIndustry: [
      { ind: 'pawn', flow: 'C', in: 2840000000, out: 2210000000, fee: 42600000, wallet: 0 },
      { ind: 'ecom', flow: 'C', in: 3120000000, out: 2960000000, fee: 46800000, wallet: 0 },
      { ind: 'edu', flow: 'B', in: 980000000, out: 120000000, fee: 14700000, wallet: 860000000 },
      { ind: 'health', flow: 'B', in: 540000000, out: 60000000, fee: 8100000, wallet: 480000000 },
      { ind: 'travel', flow: 'C', in: 1860000000, out: 1790000000, fee: 27900000, wallet: 0 },
      { ind: 'logi', flow: 'C', in: 2320000000, out: 2180000000, fee: 34800000, wallet: 0 },
      { ind: 'realestate', flow: 'C', in: 640000000, out: 420000000, fee: 9600000, wallet: 0 },
      { ind: 'retail', flow: 'B', in: 740000000, out: 380000000, fee: 11100000, wallet: 360000000 }
    ],
    settlement: [
      { provider: 'VNPay', cycle: 'T+1', booked: 4820000000, settled: 4820000000 },
      { provider: 'Bank API', cycle: 'T+0', booked: 2640000000, settled: 2621550000 },
      { provider: 'MoMo', cycle: 'T+1', booked: 1380000000, settled: 1380000000 },
      { provider: 'ZaloPay', cycle: 'T+2', booked: 1000000000, settled: 1000000000 }
    ],
    todo: [
      { t: 'Duyệt 6 yêu cầu rút tiền', s: '184.500.000 ₫ đang chờ', href: 'RutTien' },
      { t: 'Gán 7 khoản tiền treo', s: '18.450.000 ₫ chưa có chủ', href: 'TienTreo' },
      { t: 'Đối chiếu 9 chênh lệch', s: 'Cổng chưa chuyển đủ tiền về', href: 'DoiSoat' },
      { t: 'Xuất hóa đơn phí tháng 11', s: '3 đối tác chưa có hóa đơn', href: 'XuatHoaDon' }
    ]
  };

  return { INDUSTRIES: INDUSTRIES, OVERVIEW: OVERVIEW, REVENUE_SERIES: REVENUE_SERIES, RECENT_TX: RECENT_TX, QUICK_ACTIONS: QUICK_ACTIONS, ALERTS: ALERTS, CASHFLOW: CASHFLOW };
})();
