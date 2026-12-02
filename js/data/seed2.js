/* Data layer bổ sung cho thiết kế bản mới (Hoàn tiền SCR-06, Khiếu nại, Tách quyền & quyền tạm thời,
   Tham số & ngưỡng, Chi tiết giao dịch có khóa sửa, Đăng nhập). Chỉ thêm vào SEED, không đổi dữ liệu cũ. */
(function () {
  SEED.v = 5;
  SEED.session.auth = { loggedIn: true, email: 'ha.nguyen@nvina.vn', fails: 0 };

  /* Quyền mới (theo mã quyền trong thiết kế bản mới) */
  var add = { ktt: ['refund:approve', 'lock:override', 'txn:edit', 'complaint:handle', 'ledger:export'], cfo: ['ledger:export'], ktv: ['txn:edit', 'complaint:handle', 'refund:create'],
    ds: ['txn:edit', 'complaint:handle'], ht1: ['complaint:handle'], ksv: ['complaint:handle'], adm: ['param:propose', 'temp:grant'] };
  Object.keys(add).forEach(function (r) { SEED.rolePerms[r] = (SEED.rolePerms[r] || []).concat(add[r]); });

  /* Hoàn tiền (SCR-06). apr: yêu cầu ở Hàng chờ duyệt; collected: số đã thu của giao dịch gốc */
  SEED.refundList = [
    { id: 'RF-0321', txn: 'TXN-20261202-0418', ord: 'ORD-88102', partner: 'Đối tác mẫu 04', amount: 2450000, collected: 2450000, by: 'Vũ Nam (Hỗ trợ cấp 1)', byRole: 'ht1', reason: 'Khách hủy order ORD-88102', to: 'Ví đối tác', status: 'Chờ duyệt', apr: 'APR-0321' },
    { id: 'RF-0320', txn: 'TXN-20261130-0290', ord: 'ORD-87390', partner: 'Đối tác mẫu 07', amount: 1200000, collected: 2200000, by: 'Vũ Nam (Hỗ trợ cấp 1)', byRole: 'ht1', reason: 'Hoàn một phần do giao trễ', to: 'Tài khoản ngân hàng', status: 'Chờ duyệt', apr: 'APR-0323' },
    { id: 'RF-0318', txn: 'TXN-20261129-0211', ord: 'ORD-87212', partner: 'Đối tác mẫu 11', amount: 1200000, collected: 1200000, by: 'Đỗ Lan (Kế toán viên)', byRole: 'ktv', reason: 'Đối tác hủy license trong 7 ngày', to: 'Ví đối tác', status: 'Chờ duyệt', apr: 'APR-0324' },
    { id: 'RF-0310', txn: 'TXN-20261125-0102', ord: 'ORD-86930', partner: 'Đối tác mẫu 01', amount: 1500000, collected: 1500000, by: 'Vũ Nam (Hỗ trợ cấp 1)', byRole: 'ht1', reason: 'Trùng thanh toán', to: 'Ví đối tác', status: 'Đã hoàn', apr: '' },
    { id: 'RF-0305', txn: 'TXN-20261122-0077', ord: 'ORD-86801', partner: 'Đối tác mẫu 15', amount: 800000, collected: 600000, by: 'Vũ Nam (Hỗ trợ cấp 1)', byRole: 'ht1', reason: 'Khách khiếu nại', to: 'Ví đối tác', status: 'Từ chối: vượt số đã thu', apr: '' }
  ];
  SEED.approvals.push(
    { id: 'APR-0323', type: 'Hoàn tiền', amount: 1200000, by: 'Vũ Nam (S1)', byRole: 'ht1', levels: 1, level: 1, ageH: 0.4, status: 'PENDING', reason: 'RF-0320 · hoàn một phần do giao trễ', ref: 'RF-0320', hist: [{ t: 'Tạo yêu cầu', w: 'Vũ Nam (S1)', k: 'new' }] },
    { id: 'APR-0324', type: 'Hoàn tiền', amount: 1200000, by: 'Đỗ Lan (AC)', byRole: 'ktv', levels: 1, level: 1, ageH: 0.3, status: 'PENDING', reason: 'RF-0318 · đối tác hủy license trong 7 ngày', ref: 'RF-0318', hist: [{ t: 'Tạo yêu cầu', w: 'Đỗ Lan (AC)', k: 'new' }] }
  );
  SEED.seq.rf = 321; SEED.seq.kn = 1042; SEED.seq.tg = 7;

  /* Khiếu nại: bước duy nhất người xử lý thủ công trong luồng tự động */
  SEED.complaints = [
    { id: 'KN-1042', txn: 'TXN-20261202-0405', partner: 'Đối tác mẫu 01', content: 'Bị trừ tiền nhưng giao dịch báo thất bại', due: '02/12 17:00', owner: 'Vũ Nam', status: 'Mới', kind: 'refund', log: [] },
    { id: 'KN-1041', txn: 'TXN-20261202-0417', partner: 'Đối tác mẫu 07', content: 'Chưa nhận webhook payment.completed', due: '02/12 12:00', owner: 'Lê Duy', status: 'Đang xử lý', kind: 'webhook', log: [] },
    { id: 'KN-1039', txn: 'TXN-20261202-0412', partner: 'Đối tác mẫu 04', content: 'Sai kênh trên báo cáo', due: '03/12 09:00', owner: 'Trần Minh', status: 'Chờ đối tác', kind: 'channel', log: [] },
    { id: 'KN-1035', txn: 'TXN-20261202-0409', partner: 'Đối tác mẫu 11', content: 'Thiếu biên nhận thanh toán', due: '01/12 17:00', owner: 'Đỗ Lan', status: 'Quá hạn', kind: 'doc', log: [] },
    { id: 'KN-1033', txn: 'TXN-20261202-0398', partner: 'Đối tác mẫu 01', content: 'Số tiền trên hóa đơn khác số đã trả', due: '03/12 17:00', owner: 'Chưa gán', status: 'Mới', kind: 'doc', log: [] },
    { id: 'KN-1032', txn: 'TXN-20261202-0401', partner: 'Đối tác mẫu 04', content: 'Hỏi lý do giao dịch thất bại', due: '03/12 12:00', owner: 'Vũ Nam', status: 'Đang xử lý', kind: 'info', log: [] },
    { id: 'KN-1030', txn: 'TXN-20261202-0415', partner: 'Đối tác mẫu 15', content: 'Yêu cầu hoàn tiền', due: '29/11 17:00', owner: 'Vũ Nam', status: 'Đã đóng', kind: 'refund', log: [] }
  ];

  /* Cặp tách quyền theo màn "Tách quyền & quyền tạm thời" (nguồn SRS) */
  SEED.sodPairs = [
    ['Cặp 10', 'channel:create', 'channel:approve', 'SRS module 6', 'Đang áp dụng'], ['Cặp 11', 'app:credential', 'channel:approve', 'SRS module 6', 'Đang áp dụng'], ['Cặp 12', 'statement:import', 'recon:approve', 'SRS module 3', 'Đang áp dụng'],
    ['Mới', 'payout:create', 'payout:approve', 'Rà soát luồng: Thủ quỹ', 'Chờ chốt'], ['Mới', 'period:create', 'period:approve', 'Mockup Chốt kỳ', 'Chờ chốt'], ['Mới', 'period:reopen.request', 'period:reopen.approve', 'Mockup Chốt kỳ', 'Chờ chốt'], ['Cặp 1–9', '—', '—', 'Mục 21 SRS đầy đủ', 'Cần bổ sung']
  ];
  /* Quyền tạm thời: giữ TG-007 cũ, thêm các dòng của thiết kế mới (đổi sang người dùng mẫu của hệ thống) */
  SEED.tempGrants.forEach(function (g) { g.status = 'Có hiệu lực'; g.approver = g.by; });
  SEED.tempGrants.push(
    { id: 'TG-006', who: 'Đỗ Lan (AC)', perm: 'approval:view', until: '05/12/2026', by: 'Admin Nền tảng', approver: 'Nguyễn Thu Hà', reason: 'Thay ca nghỉ phép', status: 'Có hiệu lực' },
    { id: 'TG-005', who: 'Trần Minh (RC)', perm: 'lock:override', until: '02/12/2026', by: 'Admin Nền tảng', approver: 'Hồ Thanh (Rủi ro)', reason: 'Xử lý lô sao kê VCB 19/11', status: 'Có hiệu lực' },
    { id: 'TG-003', who: 'Ngô Phúc (TR)', perm: 'payout:create', until: '30/11/2026', by: 'Admin Nền tảng', approver: 'Nguyễn Thu Hà', reason: 'Hỗ trợ đợt chi cuối tháng', status: 'Hết hạn' }
  );

  /* Tham số & ngưỡng: giá trị mẫu trong SRS, chờ chốt */
  SEED.params = [
    ['P01', 'Cảnh báo PAID chưa ghi sổ', 'quá 10 phút', 'Dashboard vận hành, Tra cứu giao dịch', 'Lead tech'], ['P02', 'Chênh lệch leo thang Kế toán trưởng', 'quá 2 ngày', 'Chênh lệch sao kê', 'Kế toán trưởng'],
    ['P03', 'Chênh lệch leo thang CFO', 'quá 5 ngày', 'Chênh lệch sao kê', 'Kế toán trưởng'], ['P04', 'Tuổi tiền treo: vàng / đỏ', '3 ngày / 7 ngày', 'Tiền treo', 'Kế toán trưởng'],
    ['P05', 'Yêu cầu chờ duyệt quá lâu', '4 giờ', 'Hàng chờ duyệt', 'PO'], ['P06', 'Chờ nhà cung cấp xác nhận mục Thiếu', '48 giờ', 'Đối soát nhà cung cấp', 'Kế toán trưởng'],
    ['P07', 'Giao dịch chưa gán kênh leo thang', 'quá 3 ngày', 'Giao dịch chưa gán kênh', 'Kế toán trưởng'], ['P08', 'Bậc duyệt 1 / 2 / 3', 'dưới 1 triệu / đến 100 triệu / 100–500 triệu (2 cấp)', 'Tiền chi, Hàng chờ duyệt', 'Kế toán trưởng, PO'],
    ['P09', 'Số cấp duyệt kỳ', '1 cấp', 'Chốt kỳ', 'Kế toán trưởng, PO'], ['P10', 'Khóa sửa: thời hạn mỗi lần giữ', '5 phút', 'Chi tiết giao dịch, Tiền treo, Hàng chờ duyệt', 'PO'],
    ['P11', 'Khóa sửa: nhịp gia hạn', '30 giây', 'Như trên', 'PO'], ['P12', 'Khóa sửa: coi là bỏ máy', '90 giây', 'Như trên', 'PO'], ['P13', 'Khóa sửa: cảnh báo trước hết hạn', '60 giây', 'Như trên', 'PO'],
    ['P14', 'Khóa sửa: tổng thời gian tối đa', '30 phút', 'Như trên', 'PO'], ['P15', 'Giữ bản nháp', '7 ngày', 'Như trên', 'PO'], ['P16', 'Sửa hàng loạt tối đa', '50 bản ghi', 'Như trên', 'PO']
  ].map(function (p) { return { id: p[0], name: p[1], value: p[2], used: p[3], owner: p[4], status: 'Chờ chốt', pending: '' }; });

  /* Chi tiết giao dịch: khóa sửa và hồ sơ xử lý theo giao dịch (sổ cái bất biến, chỉ sửa hồ sơ) */
  SEED.locks = { 'TXN-20261202-0417': { holder: 'Trần Minh (RC)', holderName: 'Trần Minh (Đối soát viên)', since: '08:24', id: 'LK-88119', state: 'held' } };
  SEED.txnMeta = { 'TXN-20261202-0417': { ch: 'ZALO', owner: 'Trần Minh (Đối soát viên)', label: 'Chờ settlement T+1', note: 'Đối tác hỏi về hóa đơn license, đã gửi chứng từ CT-7781.', v: 12,
    log: [{ who: 'Hệ thống', what: 'Nhà cung cấp báo đã thu, chờ Core ghi sổ', t: '02/12/2026 09:40' }, { who: 'Trần Minh (Đối soát viên)', what: 'Đổi nhãn: — → Chờ settlement T+1', t: '01/12/2026 17:02' }, { who: 'Trần Minh (Đối soát viên)', what: 'Xin khóa sửa LK-88119', t: '02/12/2026 08:24' }] } };
  SEED.seq.lk = 88120;
})();
