/* Bổ sung theo vòng thiết kế "Tổng quan đa ngành" (n-one / OneTouch · Admin Portal).
   Không sửa auth.js/auth-ext.js — chỉ chèn thêm mục menu và badge.
   Vị trí nhóm/badge khớp đúng Sidebar.dc.html (đã đối chiếu lại 03/12, sha a334dade...): sửa 3 lỗi đặt
   sai nhóm ở lần trước (Dòng tiền phải ở "Tổng quan", Rút tiền phải ở "Giao dịch & thanh toán",
   Duyệt eKYC phải ở "Tổ chức, phí, duyệt") và bổ sung 4 mục menu còn thiếu (Ngành nghề, Cấu hình ngành,
   Mở ngành mới, Báo cáo theo ngành). */
(function () {
  function group(id) { return Auth.GROUPS.filter(function (g) { return g.id === id; })[0]; }
  function insertBefore(g, code, item) {
    var i = g.items.findIndex(function (x) { return x[0] === code; });
    g.items.splice(i > -1 ? i : 0, 0, item);
  }
  function insertAfter(g, code, item) {
    var i = g.items.findIndex(function (x) { return x[0] === code; });
    g.items.splice(i > -1 ? i + 1 : g.items.length, 0, item);
  }
  var ov = group('ov'), tx = group('tx'), ac = group('ac'), org = group('org'), pt = group('pt');

  if (ov) insertBefore(ov, 'MON', ['OV', 'Tổng quan', 'TongQuan']);
  if (ov) insertAfter(ov, 'SCR-02', ['FLOW', 'Dòng tiền vào ra', 'DongTien']);
  /* Rút tiền của tiệm: liên kết sang Tiền chi hiện có, không tạo luồng nghiệp vụ duyệt riêng (xem X19) */
  if (tx) insertAfter(tx, 'SCR-06', ['WDR', 'Yêu cầu rút tiền của tiệm', 'RutTien', 'wdr']);
  if (ac) insertAfter(ac, 'SCR-15', ['REPIND', 'Báo cáo theo ngành', 'BaoCaoNganh']);
  if (org) insertAfter(org, 'SCR-16', ['EKYC', 'Duyệt xác minh eKYC', 'DuyetEkyc', 'ekyc']);
  if (pt) {
    insertBefore(pt, 'PTL', ['IND', 'Ngành nghề', 'NganhNghe']);
    insertBefore(pt, 'PTL', ['INDCFG', 'Cấu hình ngành', 'CauHinhNganh']);
    insertBefore(pt, 'PTL', ['NEWIND', 'Mở ngành mới', 'MoNganh']);
  }

  App.badgeFns = App.badgeFns || {};
  App.badgeFns.wdr = function (d) { return (d.withdrawRequests || []).filter(function (w) { return w.status === 'PENDING'; }).length; };
  App.badgeFns.ekyc = function (d) { return (d.ekycProfiles || []).filter(function (p) { return p.status === 'Chờ duyệt'; }).length; };
  /* Hoàn tiền (SCR-06) và Khiếu nại (CMP) đã có mã khóa badge 'refund'/'cmp' từ auth-ext.js nhưng
     chưa từng được nối số liệu — bổ sung ở đây, không sửa auth-ext.js. */
  App.badgeFns.refund = function (d) { var r = d.refunds || {}; return Object.keys(r).filter(function (k) { return r[k] === 'Chờ duyệt'; }).length; };
  App.badgeFns.cmp = function (d) { return (d.complaints || []).filter(function (c) { return c.status !== 'Đã đóng'; }).length; };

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
