/* Dữ liệu minh họa ban đầu (theo thiết kế "CMS Nền tảng thanh toán").
   Đổi SEED.v khi đổi cấu trúc để trình duyệt nạp lại dữ liệu mới. */
var SEED = {
  v: 4,
  session: { role: 'ktt', menu: 'all' },
  demo: { backup: null },
  /* Tài khoản nguồn chi (VCB ****8821 thuộc BANK_TRUST) */
  balances: { available: 4812000000, dailyLimitLeft: 1760000000, perTxnLimit: 500000000 },
  /* Số dư theo tài khoản sổ cái: [đầu kỳ 11/2026, hiện tại]. SUSPENSE hiện tại = tổng tiền treo chưa gán;
     BANK_TRUST = USER_AVAILABLE + SUSPENSE (điều kiện bảo chứng). Mọi bút toán mới cộng dồn vào đây. */
  accounts: { USER_AVAILABLE: [31200000000, 38400000000], SUSPENSE: [12100000, 57800000], BANK_TRUST: [31212100000, 38457800000], FEE_REVENUE: [150300000, 162000000] },

  /* Hàng chờ duyệt (SCR-20). by: người tạo, byRole: mã vai trò người tạo; levels: số cấp cần duyệt; level: cấp đang chờ */
  approvals: [
    { id: 'APR-0311', type: 'Chi tiền', amount: 312000000, by: 'Phạm Quốc Bảo (TR)', byRole: 'tq', levels: 2, level: 2, ageH: 5.2, status: 'PENDING', reason: 'Chi hộ tháng 11 · Cầm đồ Minh Phát', ref: 'PO-20261202-028',
      hist: [{ t: 'Tạo yêu cầu', w: 'Phạm Quốc Bảo (TR)', k: 'new' }, { t: 'Duyệt cấp 1', w: 'Nguyễn Thu Hà (CA) · “Đúng hợp đồng 112/MP”', k: 'ok' }] },
    { id: 'APR-0306', type: 'Mở lại kỳ', amount: 0, by: 'Đỗ Lan (AC)', byRole: 'ktv', levels: 2, level: 1, ageH: 6.1, status: 'PENDING', reason: 'Kỳ 10/2026 thiếu bút toán điều chỉnh phí MoMo', ref: 'Kỳ 10/2026',
      hist: [{ t: 'Tạo yêu cầu', w: 'Đỗ Lan (AC)', k: 'new' }] },
    { id: 'APR-0318', type: 'Chi tiền', amount: 86000000, by: 'Phạm Quốc Bảo (TR)', byRole: 'tq', levels: 1, level: 1, ageH: 1.4, status: 'PENDING', reason: 'Chi hộ Cầm đồ Hoàng Long', ref: 'PO-20261202-030',
      hist: [{ t: 'Tạo yêu cầu', w: 'Phạm Quốc Bảo (TR)', k: 'new' }] },
    { id: 'APR-0319', type: 'Gán tiền treo', amount: 16000000, by: 'Trần Minh (RC)', byRole: 'ds', levels: 1, level: 1, ageH: 1.1, status: 'PENDING', reason: 'SUS-1051 → ORD-87140, khách xác nhận', ref: 'SUS-1051',
      hist: [{ t: 'Tạo yêu cầu', w: 'Trần Minh (RC)', k: 'new' }] },
    { id: 'APR-0320', type: 'Điều chỉnh', amount: 50000, by: 'Đỗ Lan (AC)', byRole: 'ktv', levels: 1, level: 1, ageH: 0.8, status: 'PENDING', reason: 'Lệch phí MOMO-7781230', ref: 'MOMO-7781230',
      hist: [{ t: 'Tạo yêu cầu', w: 'Đỗ Lan (AC)', k: 'new' }] },
    { id: 'APR-0321', type: 'Hoàn tiền', amount: 2450000, by: 'Vũ Nam (S1)', byRole: 'ht1', levels: 1, level: 1, ageH: 0.5, status: 'PENDING', reason: 'Khách hủy order ORD-88102', ref: 'ORD-88102',
      hist: [{ t: 'Tạo yêu cầu', w: 'Vũ Nam (S1)', k: 'new' }] },
    { id: 'APR-0322', type: 'Gán tiền treo', amount: 8500000, by: 'Lê Hoa (RC)', byRole: 'ds', levels: 1, level: 1, ageH: 0.2, status: 'PENDING', reason: 'SUS-1063 → ORD-87402', ref: 'SUS-1063',
      hist: [{ t: 'Tạo yêu cầu', w: 'Lê Hoa (RC)', k: 'new' }] }
  ],
  seq: { apr: 330, po: 31, ldg: 100 },

  /* Chi tiền (SCR-07) */
  payouts: [
    { id: 'PO-20261202-030', to: 'Cầm đồ Hoàng Long', amount: 86000000, bank: 'BIDV', status: 'Chờ cấp 1', by: 'Phạm Quốc Bảo', ap: '0/1', apr: 'APR-0318' },
    { id: 'PO-20261202-028', to: 'Cầm đồ Minh Phát', amount: 312000000, bank: 'Techcombank', status: 'Chờ cấp 2', by: 'Phạm Quốc Bảo', ap: '1/2', apr: 'APR-0311' },
    { id: 'PO-20261201-024', to: 'Hoàn khách ORD-87001', amount: 2450000, bank: 'Vietcombank', status: 'Đã chi', by: 'Đỗ Lan', ap: '1/1' },
    { id: 'PO-20261201-019', to: 'Cầm đồ An Phú', amount: 540000000, bank: 'ACB', status: 'Từ chối', by: 'Đỗ Lan', ap: 'Vượt hạn mức' },
    { id: 'PO-20261130-015', to: 'Cầm đồ Hoàng Long', amount: 120000000, bank: 'BIDV', status: 'Đã chi', by: 'Phạm Quốc Bảo', ap: '2/2' }
  ],
  payoutDraft: { id: 'PO-20261202-031', to: 'Công ty TNHH Cầm đồ Minh Phát', account: 'Techcombank · 1903 **** 4417', amount: 240000000, memo: 'Chi hộ tháng 11/2026 · HĐ 112/MP', saved: false },

  /* Tiền treo (SCR-08). status: OPEN | PENDING (đã gửi duyệt gán) | DONE */
  suspense: [
    { id: 'SUS-1042', amount: 25000000, age: 9, reason: 'Chưa rõ chủ', sug: 'ORD-87011', conf: 62, owner: 'Trần Minh (RC)', memo: 'CK TU NGUYEN VAN B', status: 'OPEN', log: [] },
    { id: 'SUS-1051', amount: 16000000, age: 8, reason: 'Sai số tiền', sug: 'ORD-87140', conf: 88, owner: 'Trần Minh (RC)', memo: 'ORD87140 CAM DO', status: 'PENDING', log: [] },
    { id: 'SUS-1063', amount: 8500000, age: 5, reason: 'Thiếu mã order', sug: 'ORD-87402', conf: 91, owner: 'Lê Hoa (RC)', memo: 'THANH TOAN CAM DO HN', status: 'PENDING', log: [] },
    { id: 'SUS-1066', amount: 4200000, age: 4, reason: 'Thiếu mã order', sug: 'ORD-87455', conf: 84, owner: 'Lê Hoa (RC)', memo: 'CHUYEN TIEN', status: 'OPEN', log: [] },
    { id: 'SUS-1071', amount: 2450000, age: 2, reason: 'Sai số tiền', sug: 'ORD-88102', conf: 95, owner: 'Trần Minh (RC)', memo: 'ORD88102', status: 'OPEN', log: [] },
    { id: 'SUS-1074', amount: 1000000, age: 1, reason: 'Thiếu mã order', sug: '', conf: 0, owner: 'Chưa gán', memo: 'NAP TIEN', status: 'OPEN', log: [] },
    { id: 'SUS-1077', amount: 650000, age: 0, reason: 'Chưa rõ chủ', sug: 'ORD-88190', conf: 80, owner: 'Lê Hoa (RC)', memo: 'TT DON HANG', status: 'OPEN', log: [] }
  ],

  /* Tra cứu giao dịch (SCR-03). reached: số bước đã qua trong 5 bước truy vết */
  txns: [
    { id: 'TXN-20261202-0418', ord: 'ORD-88213', time: '09:42', amount: 2450000, st: 'COMPLETED', prov: 'VNPay', ch: 'APP', lg: ['Đã ghi', 'ok'], se: 'T+1 03/12', bk: ['Chưa', 'mute'], reached: 4 },
    { id: 'TXN-20261202-0417', ord: 'ORD-88212', time: '09:40', amount: 5000000, st: 'PAID', prov: 'MoMo', ch: 'ZALO', lg: ['Chưa ghi 14 phút', 'bad'], se: '—', bk: ['Chưa', 'mute'], reached: 2 },
    { id: 'TXN-20261202-0415', ord: 'ORD-88210', time: '09:31', amount: 1200000, st: 'COMPLETED', prov: 'Bank API', ch: 'STORE', lg: ['Đã ghi', 'ok'], se: 'T+0 02/12', bk: ['Khớp', 'ok'], reached: 5 },
    { id: 'TXN-20261202-0412', ord: 'ORD-88207', time: '09:18', amount: 750000, st: 'PENDING', prov: 'ZaloPay', ch: 'APP', lg: ['Chưa rõ', 'mute'], se: '—', bk: ['Chưa', 'mute'], reached: 1 },
    { id: 'TXN-20261202-0409', ord: 'ORD-88204', time: '09:02', amount: 12800000, st: 'COMPLETED', prov: 'Bank API', ch: 'APP', lg: ['Đã ghi', 'ok'], se: 'T+0 02/12', bk: ['Lệch phí', 'warn'], reached: 4 },
    { id: 'TXN-20261202-0405', ord: 'ORD-88199', time: '08:51', amount: 3100000, st: 'UNKNOWN', prov: 'MoMo', ch: 'WEB', lg: ['Chưa rõ', 'mute'], se: '—', bk: ['Chưa', 'mute'], reached: 1 },
    { id: 'TXN-20261202-0401', ord: 'ORD-88195', time: '08:37', amount: 900000, st: 'FAILED', prov: 'VNPay', ch: 'WEB', lg: ['Không ghi', 'mute'], se: '—', bk: ['—', 'mute'], reached: 1 },
    { id: 'TXN-20261202-0398', ord: 'ORD-88191', time: '08:20', amount: 4600000, st: 'COMPLETED', prov: 'VNPay', ch: 'ZALO', lg: ['Đã ghi', 'ok'], se: 'T+1 03/12', bk: ['Chưa', 'mute'], reached: 3 }
  ],
  txnStats: { CREATED: 12, PENDING: 31, PAID: 3, COMPLETED: 196, FAILED: 4, UNKNOWN: 2, total: 248, sum: 612408000 },

  /* Thu tiền (SCR-05) */
  orders: [
    { id: 'ORD-88213', org: 'Cầm đồ Minh Phát', ch: 'APP', prov: 'VNPay', amount: 2450000, st: 'COMPLETED', time: '09:41' },
    { id: 'ORD-88212', org: 'Cầm đồ Hoàng Long', ch: 'ZALO', prov: 'MoMo', amount: 5000000, st: 'PAID', time: '09:39' },
    { id: 'ORD-88211', org: 'Cầm đồ An Phú', ch: 'WEB', prov: 'Bank API', amount: 3200000, st: 'PENDING', time: '09:38' },
    { id: 'ORD-88210', org: 'Cầm đồ Minh Phát', ch: 'STORE', prov: 'Bank API', amount: 1200000, st: 'COMPLETED', time: '09:30' },
    { id: 'ORD-88209', org: 'Cầm đồ Hà Đông', ch: 'APP', prov: 'ZaloPay', amount: 450000, st: 'CREATED', time: '09:29' },
    { id: 'ORD-88207', org: 'Cầm đồ An Phú', ch: 'TELE', prov: 'ZaloPay', amount: 750000, st: 'PENDING', time: '09:17' },
    { id: 'ORD-88204', org: 'Cầm đồ Hoàng Long', ch: 'APP', prov: 'Bank API', amount: 12800000, st: 'COMPLETED', time: '09:01' },
    { id: 'ORD-88199', org: 'Cầm đồ Hà Đông', ch: 'FB', prov: 'MoMo', amount: 3100000, st: 'UNKNOWN', time: '08:50' },
    { id: 'ORD-88195', org: 'Cầm đồ Minh Phát', ch: 'WEB', prov: 'VNPay', amount: 900000, st: 'FAILED', time: '08:36' }
  ],
  orderCounts: { ALL: 2420, CREATED: 12, PENDING: 43, PAID: 3, COMPLETED: 2318, FAILED: 57 },
  refunds: {},

  /* Sổ cái (SCR-09) */
  ledger: [
    { id: 'LDG-0418-1', time: '09:42:07', type: 'Thu', acc: 'PROVIDER_CLEARING', dr: 2450000, cr: 0, b0: 184210000, b1: 186660000, src: 'TXN-20261202-0418', g: 0 },
    { id: 'LDG-0418-2', time: '09:42:07', type: 'Thu', acc: 'USER_AVAILABLE', dr: 0, cr: 2401000, b0: 18423899000, b1: 18426300000, src: 'TXN-20261202-0418', g: 0 },
    { id: 'LDG-0418-3', time: '09:42:07', type: 'Thu', acc: 'FEE_REVENUE', dr: 0, cr: 49000, b0: 48863000, b1: 48912000, src: 'TXN-20261202-0418', g: 0 },
    { id: 'LDG-0415-1', time: '09:31:52', type: 'Thu', acc: 'PROVIDER_CLEARING', dr: 1200000, cr: 0, b0: 183010000, b1: 184210000, src: 'TXN-20261202-0415', g: 1 },
    { id: 'LDG-0415-2', time: '09:31:52', type: 'Thu', acc: 'USER_AVAILABLE', dr: 0, cr: 1176000, b0: 18422723000, b1: 18423899000, src: 'TXN-20261202-0415', g: 1 },
    { id: 'LDG-0415-3', time: '09:31:52', type: 'Thu', acc: 'FEE_REVENUE', dr: 0, cr: 24000, b0: 48839000, b1: 48863000, src: 'TXN-20261202-0415', g: 1 },
    { id: 'LDG-0024-1', time: '09:10:30', type: 'Chi', acc: 'USER_AVAILABLE', dr: 17200000, cr: 0, b0: 18439923000, b1: 18422723000, src: 'PO-20261201-024', g: 0 },
    { id: 'LDG-0024-2', time: '09:10:30', type: 'Chi', acc: 'BANK_TRUST', dr: 0, cr: 17200000, b0: 4829200000, b1: 4812000000, src: 'PO-20261201-024', g: 0 }
  ],

  /* Đối soát nhà cung cấp (SCR-10), ngày 01/12/2026 */
  recon: [
    { p: 'VNPay', t: 1204, ok: 1204, diff: 0, miss: 0, extra: 0, unk: 0, st: 'Đã duyệt', tone: 'ok' },
    { p: 'MoMo', t: 842, ok: 836, diff: 4, miss: 2, extra: 0, unk: 0, st: 'Còn 6 mục mở', tone: 'warn' },
    { p: 'Bank API (VCB)', t: 428, ok: 419, diff: 9, miss: 0, extra: 0, unk: 0, st: 'Lệch phí', tone: 'bad' },
    { p: 'ZaloPay', t: 216, ok: 216, diff: 0, miss: 0, extra: 0, unk: 0, st: 'Chờ duyệt', tone: 'info', importedBy: 'ds' }
  ],
  reconItems: [
    { ref: 'MOMO-7781230', type: 'Lệch', tone: 'bad', l: 5000000, p: 4950000, hint: 'Bút toán điều chỉnh phí, gửi duyệt', apr: 'APR-0320' },
    { ref: 'MOMO-7781102', type: 'Thiếu', tone: 'warn', l: 1200000, p: null, hint: 'Chờ MoMo xác nhận trong 48 giờ' },
    { ref: 'MOMO-7780987', type: 'Thiếu', tone: 'warn', l: 650000, p: null, hint: 'Chờ MoMo xác nhận trong 48 giờ' },
    { ref: 'VCB-FT26335A12', type: 'Lệch phí', tone: 'bad', l: 12800000, p: 12755000, hint: 'Đối chiếu biểu phí Bank API' },
    { ref: 'VCB-FT26335A40', type: 'Lệch phí', tone: 'bad', l: 8400000, p: 8358000, hint: 'Đối chiếu biểu phí Bank API' }
  ],

  /* Chênh lệch sao kê (SCR-12). open=false khi đã đóng */
  diffs: [
    { id: 'CL-0412', src: 'Sao kê VCB 19/11', type: 'Lệch', amount: 2100000, from: '19/11', age: 13, lvl: 'Quá 5 ngày: CFO', note: 'Sao kê 2.100.000, sổ cái 2.150.000', open: true },
    { id: 'CL-0413', src: 'Sao kê VCB 19/11', type: 'Lệch', amount: 1850000, from: '19/11', age: 13, lvl: 'Quá 5 ngày: CFO', note: 'Sai số tiền sau phí', open: true },
    { id: 'CL-0414', src: 'Sao kê VCB 19/11', type: 'Thiếu', amount: 3500000, from: '19/11', age: 13, lvl: 'Quá 5 ngày: CFO', note: 'Có trên sổ cái, chưa có trên sao kê', open: true },
    { id: 'CL-0415', src: 'Sao kê VCB 19/11', type: 'Thiếu', amount: 950000, from: '19/11', age: 13, lvl: 'Quá 5 ngày: CFO', note: 'Chưa về tài khoản', open: true },
    { id: 'CL-0416', src: 'Sao kê VCB 19/11', type: 'Thiếu', amount: 2400000, from: '19/11', age: 13, lvl: 'Quá 5 ngày: CFO', note: 'Chưa về tài khoản', open: true },
    { id: 'CL-0417', src: 'Sao kê VCB 19/11', type: 'Thừa', amount: 1550000, from: '19/11', age: 13, lvl: 'Quá 5 ngày: CFO', note: 'Có trên sao kê, chưa có order', open: true },
    { id: 'CL-0431', src: 'VNPay 30/11', type: 'Lệch', amount: 1200000, from: '30/11', age: 2, lvl: 'Đang xử lý', note: 'VNPay 1.200.000, sổ cái 1.250.000', open: true },
    { id: 'CL-0432', src: 'VNPay 30/11', type: 'Thiếu', amount: 870000, from: '30/11', age: 2, lvl: 'Đang xử lý', note: 'Thiếu giao dịch hoàn', open: true },
    { id: 'CL-0433', src: 'VNPay 30/11', type: 'Thừa', amount: 800000, from: '30/11', age: 2, lvl: 'Đang xử lý', note: 'Nhà cung cấp ghi nhận thừa', open: true }
  ],

  /* Nhập sao kê (SCR-11) */
  statements: [
    { at: '01/12 08:05', acc: 'VCB ****8821', range: '30/11/2026', lines: 396, by: 'Trần Minh (RC)', bal: 'Khớp', st: 'Đã duyệt', tone: 'ok' },
    { at: '30/11 08:11', acc: 'VCB ****8821', range: '29/11/2026', lines: 352, by: 'Lê Hoa (RC)', bal: 'Khớp', st: 'Đã duyệt', tone: 'ok' },
    { at: '30/11 08:02', acc: 'TCB ****1290', range: '29/11/2026', lines: 88, by: 'Lê Hoa (RC)', bal: 'Khớp', st: '2 ngoại lệ', tone: 'warn' }
  ],
  importedFiles: ['9f2c…a71e'],

  /* Chốt kỳ (SCR-14) */
  period: { name: '11/2026', status: 'DRAFT', at: '', apr: '' },
  periodLog: [
    { t: '02/12/2026 08:05', who: 'Hệ thống', what: 'Kiểm tra điều kiện chốt kỳ 11/2026: 4/6 đạt, 2 điều kiện chặn', m: '' },
    { t: '01/12/2026 16:42', who: 'Đỗ Lan (Kế toán viên)', what: 'Lập kỳ 11/2026', m: 'Trạng thái: — → Nháp' }
  ],

  /* Quyền theo vai trò (SCR-25) và thay đổi đang chờ duyệt */
  rolePerms: {
    ktt: ['payout:approve.l1', 'period:approve', 'period:reopen.request', 'approval:view', 'approval:decide', 'recon:approve', 'fee:view'],
    cfo: ['payout:approve.l2', 'period:reopen.approve', 'approval:view', 'approval:decide', 'fee:view'],
    ktv: ['period:create', 'approval:view', 'fee:view'],
    tq: ['payout:create', 'approval:view'],
    ds: ['statement:import', 'suspense:resolve', 'approval:view', 'fee:view'],
    kt: ['approval:view', 'fee:view'],
    ht1: ['approval:view', 'refund:create'],
    rr: ['approval:view'],
    qln: [], ksv: [], adp: [], qtkc: [],
    adm: ['approval:view', 'fee:view', 'iam:manage']
  },
  roleChanges: {},
  /* Người dùng mẫu (SCR-25, tab Người dùng) */
  users: [
    ['Nguyễn Thu Hà', 'ktt', 'ha.nguyen@nvina.vn', 'Hoạt động'], ['Lý Quang Minh', 'cfo', 'minh.ly@nvina.vn', 'Hoạt động'], ['Đỗ Lan', 'ktv', 'lan.do@nvina.vn', 'Hoạt động'],
    ['Phạm Quốc Bảo', 'tq', 'bao.pham@nvina.vn', 'Hoạt động'], ['Trần Minh', 'ds', 'minh.tran@nvina.vn', 'Hoạt động'], ['Lê Hoa', 'ds', 'hoa.le@nvina.vn', 'Hoạt động'],
    ['Vũ Nam', 'ht1', 'nam.vu@nvina.vn', 'Hoạt động'], ['Hồ Thanh', 'rr', 'thanh.ho@nvina.vn', 'Hoạt động'], ['Mai Anh', 'kt', 'anh.mai@nvina.vn', 'Hoạt động'],
    ['Lê Duy', 'ksv', 'duy.le@nvina.vn', 'Hoạt động'], ['Admin Nền tảng', 'adm', 'admin@nvina.vn', 'Hoạt động'], ['Ngô Phúc', 'tq', 'phuc.ngo@nvina.vn', 'Tạm khóa']
  ],
  /* Quyền tạm thời đang hiệu lực (SCR-25, tab Quyền tạm thời) */
  tempGrants: [
    { id: 'TG-007', who: 'Mai Anh (AU)', perm: 'ledger:export', until: '05/12/2026', by: 'Admin Nền tảng', reason: 'Kiểm toán quý IV, xuất sổ cái 11/2026' }
  ],

  /* Đối tác (dùng ở Quản lý đối tác và Đăng ký đối tác mới) */
  partners: [
    ['Đối tác mẫu 01', 'P-001', 'Chuẩn', '12/03/2026', 'Thành công', 'Hoạt động'],
    ['Đối tác mẫu 04', 'P-004', 'Nâng cao', '02/04/2026', 'Thành công', 'Hoạt động'],
    ['Đối tác mẫu 07', 'P-007', 'Chuẩn', '20/05/2026', 'Lỗi gửi 3 lần', 'Hoạt động'],
    ['Đối tác mẫu 15', 'P-015', 'Cơ bản', '25/11/2026', 'Chưa cấu hình', 'Đang kết nối thử']
  ],
  partnerTax: ['0101234567', '0109876543', '0102223334', '0107778889'],

  /* Trạng thái động của các màn danh sách (khóa: mã màn, giá trị: dòng đã đổi) */
  listState: {},

  /* Nhật ký kiểm toán (SCR-26): mới nhất ở đầu */
  audit: [
    { t: '02/12/2026 08:05', who: 'Hệ thống', what: 'Kiểm tra điều kiện chốt kỳ 11/2026: 4/6 đạt', m: 'Điều kiện chặn: 2' },
    { t: '01/12/2026 16:42', who: 'Đỗ Lan (Kế toán viên)', what: 'Lập kỳ 11/2026', m: 'Trạng thái: — → Nháp' },
    { t: '01/12/2026 15:20', who: 'Nguyễn Thu Hà (Kế toán trưởng)', what: 'Duyệt lệnh chi LC-1195', m: 'Cấp 1 › Cấp 2' },
    { t: '30/11/2026 09:10', who: 'Hệ thống', what: 'Chạy đối soát tự động', m: 'VNPay 3 mục chênh lệch' }
  ]
};
