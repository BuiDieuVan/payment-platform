/* Vai trò, nhóm menu theo vai trò, kiểm quyền và tách quyền (SoD) */
var Auth = (function () {
  /* [tên vai trò, người dùng mẫu, nhóm menu được thấy] – theo Component: Menu bên */
  var ROLES = {
    ktt: ['Kế toán trưởng', 'Nguyễn Thu Hà', ['ov', 'tx', 'ac', 'tax', 'org']],
    cfo: ['Giám đốc tài chính', 'Lý Quang Minh', ['ov', 'tx', 'ac', 'tax', 'org']],
    ktv: ['Kế toán viên', 'Đỗ Lan', ['ov', 'tx', 'ac', 'tax']],
    tq: ['Thủ quỹ', 'Phạm Quốc Bảo', ['ov', 'tx', 'ac']],
    ds: ['Đối soát viên', 'Trần Minh', ['ov', 'tx', 'ac', 'org']],
    ht1: ['Hỗ trợ cấp 1', 'Vũ Nam', ['ov', 'tx']],
    rr: ['Rủi ro', 'Hồ Thanh', ['ov', 'tx', 'org']],
    kt: ['Kiểm toán', 'Mai Anh', ['ov', 'tx', 'ac', 'tax', 'org', 'sys']],
    qln: ['Quản lý ngành', 'Trịnh Hùng', ['ov', 'pt']],
    ksv: ['Kỹ sư tích hợp', 'Lê Duy', ['pt', 'pv']],
    adp: ['Admin partner', 'Partner Admin', ['pt']],
    qtkc: ['Quản trị khẩn cấp', 'Trực khẩn cấp', ['ov', 'sys']],
    adm: ['Admin nền tảng', 'Admin Nền tảng', ['ov', 'tx', 'ac', 'tax', 'org', 'pt', 'pv', 'sys']]
  };
  var SHORT = { ktt: 'CA', cfo: 'CFO', ktv: 'AC', tq: 'TR', ds: 'RC', ht1: 'S1', rr: 'RK', kt: 'AU', qln: 'PM', ksv: 'IE', adp: 'PT', qtkc: 'SA', adm: 'AD' };

  /* Nhóm menu: [mã, nhãn, route, khóa đếm badge] */
  var GROUPS = [
    { id: 'ov', label: 'Tổng quan', icon: 'M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z', items: [['MON', 'Giám sát luồng tự động', 'Mon'], ['SCR-01', 'Dashboard vận hành', 'DashVanHanh'], ['SCR-02', 'Dashboard tài chính', 'Main'], ['DPT', 'Dashboard đối tác', 'DashDoiTac']] },
    { id: 'tx', label: 'Giao dịch & thanh toán', icon: 'M7 7h13l-4-4M17 17H4l4 4', items: [['SCR-03', 'Tra cứu giao dịch', 'TraCuu'], ['SCR-04', 'Chi tiết giao dịch', 'ChiTietGD'], ['SCR-05', 'Tiền thu từ đối tác', 'ThuTien'], ['LIC', 'License và gói dịch vụ', 'License'], ['SCR-07', 'Tiền chi', 'ChiTien'], ['SCR-08', 'Tiền treo', 'TienTreo', 'suspense']] },
    { id: 'ac', label: 'Kế toán & đối soát', icon: 'M4 4h16v16H4zM4 9h16M9 9v11', items: [['SCR-09', 'Sổ cái', 'SoCai'], ['SCR-10', 'Đối soát nhà cung cấp', 'DoiSoat'], ['SCR-11', 'Nhập sao kê ngân hàng', 'NhapSaoKe'], ['SCR-12', 'Chênh lệch sao kê', 'ChenhLech', 'diffs'], ['SCR-13', 'Tiền thực về ngân hàng', 'TienVe'], ['SCR-14', 'Chốt kỳ', 'ChotKy', 'close'], ['SCR-15', 'Báo cáo kế toán', 'BaoCao']] },
    { id: 'tax', label: 'Hồ sơ thuế (NĐ 181)', icon: 'M7 3h10v18l-5-3-5 3zM10 8h4M10 12h4', items: [['INV', 'Hóa đơn mua vào', 'HoaDon'], ['DOC', 'Chứng từ thanh toán', 'ChungTu'], ['SCH', 'Lịch thanh toán', 'LichThanhToan'], ['NET', 'Bù trừ công nợ', 'BuTru'], ['TP', 'Thanh toán bên thứ ba', 'BenThuBa'], ['MIS', 'Cảnh báo thiếu chứng từ', 'ThieuChungTu', 'mis']] },
    { id: 'org', label: 'Tổ chức, phí, duyệt', icon: 'M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6', items: [['SCR-16', 'Tổ chức', 'ToChuc'], ['SCR-17', 'Tài khoản / Ví', 'Vi'], ['SCR-18', 'Cấu hình phí', 'Phi'], ['SCR-19', 'Hạn mức giao dịch', 'HanMuc'], ['SCR-20', 'Hàng chờ duyệt', 'HangChoDuyet', 'queue']] },
    { id: 'pt', label: 'Đối tác kết nối', icon: 'M8 12h8M12 8v8M4 4h16v16H4z', items: [['PTL', 'Quản lý đối tác', 'DoiTac'], ['PTD', 'Chi tiết đối tác', 'ChiTietDoiTac'], ['PTN', 'Đăng ký đối tác mới', 'DangKyDoiTac'], ['PKG', 'Danh mục gói', 'Goi'], ['SCR-22', 'Kênh và ứng dụng', 'Kenh'], ['SCR-23', 'Giao dịch chưa gán kênh', 'ChuaGanKenh'], ['SCR-24', 'Webhook ra', 'Webhook']] },
    { id: 'pv', label: 'Nhà cung cấp thanh toán', icon: 'M2 7h20v12H2zM2 11h20', items: [['SCR-21', 'Nhà cung cấp (ngân hàng, ví)', 'NhaCungCap']] },
    { id: 'sys', label: 'Quản trị hệ thống', icon: 'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z', items: [['SCR-25', 'Người dùng & phân quyền', 'PhanQuyen'], ['RM', 'Ma trận vai trò', 'MaTranVaiTro'], ['CM', 'Ma trận tuân thủ', 'TuanThu'], ['SCR-26', 'Nhật ký kiểm toán', 'NhatKy'], ['SCR-27', 'Cảnh báo hệ thống', 'CanhBao'], ['GLO', 'Thuật ngữ thanh toán', 'ThuatNgu']] }
  ];

  /* Cặp tách quyền: không giữ cùng lúc */
  var SOD = [['payout:create', 'payout:approve.l1'], ['payout:create', 'payout:approve.l2'], ['period:create', 'period:approve'], ['period:reopen.request', 'period:reopen.approve'], ['statement:import', 'recon:approve']];

  function role() { return Store.get().session.role; }
  function roleName(r) { return ROLES[r || role()][0]; }
  function userName(r) { return ROLES[r || role()][1]; }
  function who(r) { r = r || role(); return ROLES[r][1] + ' (' + SHORT[r] + ')'; }
  function whoLong(r) { r = r || role(); return ROLES[r][1] + ' (' + ROLES[r][0] + ')'; }
  function perms(r) { return Store.get().rolePerms[r || role()] || []; }
  function can(p, r) { return perms(r).indexOf(p) > -1; }
  /* Chế độ menu: 'all' = đủ 8 nhóm như thiết kế (Component: Menu bên khi không gắn vai trò); 'role' = lọc theo vai trò */
  function menuMode() { return Store.get().session.menu === 'role' ? 'role' : 'all'; }
  function groups(r) {
    if (!r && menuMode() === 'all') return GROUPS.slice();
    var allowed = ROLES[r || role()][2];
    return GROUPS.filter(function (g) { return allowed.indexOf(g.id) > -1; });
  }
  function canSee(route, r) {
    return groups(r).some(function (g) { return g.items.some(function (i) { return i[2] === route; }); });
  }
  function homeRoute(r) {
    var gs = groups(r);
    if (gs.some(function (g) { return g.id === 'ov'; })) return 'Main';
    return gs[0].items[0][2];
  }
  function findItem(route) {
    for (var i = 0; i < GROUPS.length; i++) for (var j = 0; j < GROUPS[i].items.length; j++) if (GROUPS[i].items[j][2] === route) return { g: GROUPS[i], it: GROUPS[i].items[j] };
    return null;
  }
  function sodConflict(code, permList) {
    for (var i = 0; i < SOD.length; i++) {
      var a = SOD[i][0], b = SOD[i][1];
      if (a === code && permList.indexOf(b) > -1) return b;
      if (b === code && permList.indexOf(a) > -1) return a;
    }
    return null;
  }
  return { menuMode: menuMode, ROLES: ROLES, SHORT: SHORT, GROUPS: GROUPS, SOD: SOD, role: role, roleName: roleName, userName: userName, who: who, whoLong: whoLong, perms: perms, can: can, groups: groups, canSee: canSee, homeRoute: homeRoute, findItem: findItem, sodConflict: sodConflict };
})();
