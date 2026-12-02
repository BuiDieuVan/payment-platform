/* Data layer bổ sung đợt 3: tài khoản người dùng (SCR-25 bản mới), hóa đơn đầu ra (Xuất hóa đơn), lịch sử xuất file. */
(function () {
  SEED.v = 6;
  /* Quyền mới */
  var add = { ktv: ['invoice:create'], ktt: ['invoice:sign'], adm: ['user:manage'] };
  Object.keys(add).forEach(function (r) { SEED.rolePerms[r] = (SEED.rolePerms[r] || []).concat(add[r]); });

  /* Tài khoản: thêm thông tin xác thực hai lớp, phiên đăng nhập, lịch sử. users[] cũ giữ nguyên dạng [tên, vai trò, email, trạng thái]. */
  var S = function (dev, ip, start, last) { return { dev: dev, ip: ip, start: start, last: last }; };
  var extra = {
    'ha.nguyen@nvina.vn': { mfa: 'Đã bật', last: '08:31 02/12', sessions: [S('Chrome · macOS', '113.161.x.x', '07:58', 'vừa xong'), S('Safari · iPhone', '27.72.x.x', 'hôm qua', '22:10 01/12')], log: [{ what: 'Đăng nhập thành công', t: '07:58 02/12', who: 'Hệ thống' }] },
    'minh.ly@nvina.vn': { mfa: 'Đã bật', last: '18:10 01/12', sessions: [S('Edge · Windows', '113.161.x.x', '08:40 01/12', '18:10 01/12')] },
    'lan.do@nvina.vn': { mfa: 'Đã bật', last: '08:05 02/12', sessions: [S('Chrome · Windows', '113.161.x.x', '08:05', '5 phút trước')] },
    'bao.pham@nvina.vn': { mfa: 'Đã bật', last: '08:10 02/12', sessions: [S('Chrome · Windows', '113.161.x.x', '08:10', '2 phút trước')] },
    'minh.tran@nvina.vn': { mfa: 'Đã bật', last: '08:24 02/12', sessions: [S('Chrome · macOS', '113.161.x.x', '08:20', 'vừa xong'), S('Chrome · Windows', '14.226.x.x', '30/11', '17:45 30/11')] },
    'nam.vu@nvina.vn': { mfa: 'Chưa đăng ký', last: '07:50 02/12', sessions: [S('Firefox · Windows', '113.161.x.x', '07:50', '20 phút trước')] },
    'thanh.ho@nvina.vn': { mfa: 'Đã bật', last: '16:30 01/12' },
    'anh.mai@nvina.vn': { mfa: 'Chờ đăng ký lại', last: '28/11', log: [{ what: 'Đặt lại xác thực hai lớp · Lý do: đổi điện thoại công ty', t: '29/11 09:15', who: 'Admin Nền tảng' }] },
    'hoa.le@nvina.vn': { mfa: 'Đã bật', last: '20/11', status: 'Khóa', log: [{ what: 'Khóa tài khoản · Lý do: nghỉ phép dài hạn', t: '21/11 08:00', who: 'Admin Nền tảng' }] },
    'duy.le@nvina.vn': { mfa: 'Đã bật', last: '01/12', pendingRole: 'ksv', log: [{ what: 'Gửi duyệt gán vai trò Kỹ sư tích hợp (APR-0331)', t: '01/12 10:02', who: 'Admin Nền tảng' }] },
    'admin@nvina.vn': { mfa: 'Đã bật', last: '08:00 02/12', sessions: [S('Chrome · macOS', '113.161.x.x', '08:00', 'vừa xong')] },
    'phuc.ngo@nvina.vn': { mfa: 'Đã bật', last: '15/11', log: [{ what: 'Khóa tạm thời sau 5 lần nhập sai mật khẩu', t: '15/11 09:40', who: 'Hệ thống' }] }
  };
  SEED.users.forEach(function (u) { var x = extra[u[2]]; if (x && x.status) u[3] = x.status; });
  SEED.userInfo = {};
  SEED.users.forEach(function (u) {
    var x = extra[u[2]] || {};
    SEED.userInfo[u[2]] = { mfa: x.mfa || 'Đã bật', last: x.last || '—', sessions: x.sessions || [], log: x.log || [], pendingRole: x.pendingRole || '', roles: x.pendingRole ? [] : [u[1]] };
  });
  SEED.approvals.push({ id: 'APR-0331', type: 'Gán vai trò', amount: 0, by: 'Admin Nền tảng (AD)', byRole: 'adm', levels: 1, level: 1, ageH: 22, status: 'PENDING', reason: 'Lê Duy · Kỹ sư tích hợp', ref: 'duy.le@nvina.vn', assign: { email: 'duy.le@nvina.vn', role: 'ksv' }, hist: [{ t: 'Tạo yêu cầu', w: 'Admin Nền tảng (AD)', k: 'new' }] });

  /* Hóa đơn đầu ra (Xuất hóa đơn điện tử). vat: chỉ ghi khi khác 10% (hóa đơn license giá đã gồm thuế) */
  SEED.invoices = [
    { no: 'HD-00001248', sym: '1C26TNV', date: '02/12/2026', buyer: 'Đối tác mẫu 01', tax: '0101xxxxxx', item: 'Phí giao dịch thanh toán tháng 11/2026', sub: 28500000, st: 'Chờ ký số', by: 'Đỗ Lan (Kế toán viên)', byRole: 'ktv', src: '1.420 giao dịch · FEE_REVENUE kỳ 11', cqt: '—', log: [] },
    { no: 'HD-00001247', sym: '1C26TNV', date: '02/12/2026', buyer: 'Đối tác mẫu 04', tax: '0102xxxxxx', item: 'Phí giao dịch thanh toán tháng 11/2026', sub: 24100000, st: 'Nháp', by: 'Đỗ Lan (Kế toán viên)', byRole: 'ktv', src: '1.180 giao dịch · FEE_REVENUE kỳ 11', cqt: '—', log: [] },
    { no: 'HD-00001246', sym: '1C26TNV', date: '01/12/2026', buyer: 'Đối tác mẫu 07', tax: '0103xxxxxx', item: 'Phí giao dịch thanh toán tháng 11/2026', sub: 17900000, st: 'Lỗi gửi cơ quan thuế', by: 'Đỗ Lan (Kế toán viên)', byRole: 'ktv', src: '860 giao dịch · FEE_REVENUE kỳ 11', cqt: '—', err: 'Cơ quan thuế trả lỗi: mã số thuế bên mua không hợp lệ. Sửa hồ sơ đối tác rồi gửi lại.', log: [] },
    { no: 'HD-00001245', sym: '1C26TNV', date: '02/12/2026', buyer: 'Đối tác mẫu 01', tax: '0101xxxxxx', item: 'License gói Chuẩn đến 31/12/2026 (giá đã gồm thuế)', sub: 1363636, vat: 136364, st: 'Đã phát hành', by: 'Hệ thống (tự động khi ghi sổ)', byRole: '', src: 'TXN-20261202-0418', cqt: 'M1-26-XXXX-00417', log: [] },
    { no: 'HD-00001238', sym: '1C26TNV', date: '30/11/2026', buyer: 'Đối tác mẫu 11', tax: '0104xxxxxx', item: 'Phí giao dịch thanh toán tháng 10/2026', sub: 16500000, st: 'Đã phát hành', by: 'Đỗ Lan (Kế toán viên)', byRole: 'ktv', src: '790 giao dịch · FEE_REVENUE kỳ 10', cqt: 'M1-26-XXXX-01238', log: [] },
    { no: 'HD-00001230', sym: '1C26TNV', date: '28/11/2026', buyer: 'Đối tác mẫu 15', tax: '0105xxxxxx', item: 'Điều chỉnh giảm HĐ-00001190 (sai số giao dịch)', sub: -400000, st: 'Đã phát hành', by: 'Đỗ Lan (Kế toán viên)', byRole: 'ktv', src: 'Thay cho HĐ-00001190', cqt: 'M1-26-XXXX-01230', log: [] }
  ];
  /* Đối tác chưa có hóa đơn phí tháng 11: [mã, tên, số giao dịch, phí trước thuế] */
  SEED.invPending = [['p11', 'Đối tác mẫu 11', 812, 15800000], ['p15', 'Đối tác mẫu 15', 215, 4300000], ['p20', 'Đối tác mẫu 20', 96, 1920000]];
  SEED.seq.inv = 1248;
  SEED.seq.apr = Math.max(SEED.seq.apr, 331); /* APR-0331 đã dùng ở trên */

  /* Lịch sử xuất file (Báo cáo kế toán, nút Xuất Excel ở các màn) */
  SEED.exportLog = [];
})();
