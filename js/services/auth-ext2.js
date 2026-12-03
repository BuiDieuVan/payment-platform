/* Bổ sung theo vòng thiết kế "Tổng quan đa ngành" (OneTouch · Admin Portal).
   Không sửa auth.js/auth-ext.js — chỉ chèn thêm mục menu và badge. */
(function () {
  function group(id) { return Auth.GROUPS.filter(function (g) { return g.id === id; })[0]; }
  function insertBefore(g, code, item) {
    var i = g.items.findIndex(function (x) { return x[0] === code; });
    g.items.splice(i > -1 ? i : 0, 0, item);
  }
  var ov = group('ov'), tx = group('tx'), org = group('org');
  if (ov) insertBefore(ov, 'MON', ['OVW', 'Tổng quan đa ngành', 'TongQuan']);
  if (tx) insertBefore(tx, 'SCR-05', ['CF', 'Dòng tiền vào ra', 'DongTien']);
  /* Rút tiền của tiệm: liên kết sang Tiền chi hiện có, không tạo luồng nghiệp vụ mới */
  if (org) {
    var afterIdx = org.items.findIndex(function (x) { return x[0] === 'SCR-20'; });
    org.items.splice(afterIdx > -1 ? afterIdx : org.items.length, 0, ['WDR', 'Yêu cầu rút tiền của tiệm', 'RutTien', 'wdr']);
  }
  /* Duyệt eKYC nằm trong nhóm Đối tác kết nối theo canvas thiết kế */
  var pt = group('pt');
  if (pt) insertBefore(pt, 'PKG', ['EKYC', 'Duyệt xác minh eKYC', 'DuyetEkyc', 'ekyc']);

  App.badgeFns = App.badgeFns || {};
  App.badgeFns.wdr = function () { return (Store.get().withdrawRequests || []).filter(function (w) { return w.status === 'PENDING'; }).length; };
  App.badgeFns.ekyc = function () { return (Store.get().ekycProfiles || []).filter(function (p) { return p.status === 'Chờ duyệt'; }).length; };

  /* Seed tối thiểu cho 2 badge trên. Đăng ký qua Store.subscribe để tự tái tạo sau khi demo
     gọi Store.reset() ("Làm lại từ đầu"), vì reset() nạp lại fresh() từ SEED gốc, không có 2 mảng này. */
  function ensureExtraSeed() {
    var d = Store.get(), need = !d.withdrawRequests || !d.ekycProfiles;
    if (!need) return;
    Store.commit(function (d) {
      if (!d.withdrawRequests) {
        d.withdrawRequests = [
          { id: 'WDR-8841', org: 'Cầm đồ Kim Phát', amount: 42000000, status: 'PENDING' },
          { id: 'WDR-8842', org: 'Shop Thời Trang An', amount: 18500000, status: 'PENDING' },
          { id: 'WDR-8843', org: 'VNExpress Travel', amount: 36000000, status: 'PENDING' },
          { id: 'WDR-8844', org: 'Giao Hàng Nhanh CN3', amount: 15400000, status: 'PENDING' },
          { id: 'WDR-8845', org: 'Trường Anh ngữ Galaxy', amount: 28600000, status: 'PENDING' },
          { id: 'WDR-8846', org: 'Phòng khám Tâm An', amount: 44000000, status: 'PENDING' }
        ];
      }
      if (!d.ekycProfiles) {
        d.ekycProfiles = [
          { id: 'EKYC-301', org: 'Cầm đồ Kim Phát', score: 96, status: 'Chờ duyệt' },
          { id: 'EKYC-302', org: 'Quán Trà Sữa Bụi', score: 88, status: 'Chờ duyệt' },
          { id: 'EKYC-303', org: 'Nhà sách Tri Thức', score: 91, status: 'Chờ duyệt' }
        ];
      }
    });
  }
  ensureExtraSeed();
  Store.subscribe(ensureExtraSeed);
})();
