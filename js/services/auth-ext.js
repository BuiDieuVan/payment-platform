/* Mở rộng Auth cho thiết kế bản mới, không sửa auth.js:
   - Thêm mục menu: SCR-06 Hoàn tiền, CMP Khiếu nại (nhóm Giao dịch), SOD Tách quyền & quyền tạm thời, CFG Tham số & ngưỡng (nhóm Quản trị).
   - Quyền tạm thời còn hiệu lực được tính như quyền của người đó. */
(function () {
  function group(id) { return Auth.GROUPS.filter(function (g) { return g.id === id; })[0]; }
  function insertAfter(g, code, item) {
    var i = g.items.findIndex(function (x) { return x[0] === code; });
    if (g.items.some(function (x) { return x[0] === item[0]; })) return;
    g.items.splice(i + 1, 0, item);
  }
  var tx = group('tx'), sys = group('sys');
  insertAfter(tx, 'SCR-07', ['SCR-06', 'Hoàn tiền', 'HoanTien', 'refund']);
  insertAfter(tx, 'SCR-08', ['CMP', 'Khiếu nại', 'KhieuNai', 'cmp']);
  insertAfter(sys, 'SCR-27', ['SOD', 'Tách quyền & quyền tạm thời', 'TachQuyen']);
  insertAfter(sys, 'SOD', ['CFG', 'Tham số & ngưỡng', 'ThamSo']);

  /* Quyền tạm thời: so ngày hết hạn (dd/mm/yyyy) với ngày dữ liệu mẫu */
  function dayNum(s) { var p = String(s).split(/[\/ ]/); return (+p[2] || 2026) * 10000 + (+p[1]) * 100 + (+p[0]); }
  var TODAY = dayNum(U.TODAY);
  function tempActive(g) { return g.status === 'Có hiệu lực' && dayNum(g.until) >= TODAY; }
  function tempPerms(r) {
    var me = Auth.who(r || Auth.role());
    return (Store.get().tempGrants || []).filter(function (g) { return g.who === me && tempActive(g); }).map(function (g) { return g.perm; });
  }
  var baseCan = Auth.can;
  Auth.can = function (p, r) { return baseCan(p, r) || tempPerms(r).indexOf(p) > -1; };
  Auth.tempPerms = tempPerms;
  Auth.tempActive = tempActive;
})();
