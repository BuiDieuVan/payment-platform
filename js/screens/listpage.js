/* UI: "Component: Màn danh sách" – dùng cho các màn theo đặc tả LIST.
   Màn có dữ liệu động (dif, ptl, rm, aud, ptn) lấy dòng từ Store để thống nhất với các module khác. */
(function () {
  var e = U.esc;
  var ROUTES = { Mon: 'mon', DashVanHanh: 'dops', DashDoiTac: 'dpt', License: 'lic', ChenhLech: 'dif', TienVe: 'rcv', BaoCao: 'rep', HoaDon: 'inv', ChungTu: 'doc',
    LichThanhToan: 'sch', BuTru: 'net', BenThuBa: 'tp', ThieuChungTu: 'mis', ToChuc: 'orgs', Vi: 'wal', Phi: 'fee', HanMuc: 'lim', DoiTac: 'ptl', ChiTietDoiTac: 'ptd', DangKyDoiTac: 'ptn',
    Goi: 'pkg', Kenh: 'chn', ChuaGanKenh: 'unc', Webhook: 'whk', NhaCungCap: 'prv', MaTranVaiTro: 'rm', TuanThu: 'cm', NhatKy: 'aud', CanhBao: 'alr', ThuatNgu: 'glo' };
  var TONE = { good: 'var(--ok)', bad: 'var(--bad)', warn: 'var(--warn)' };
  var PAGE = 8;

  /* Dòng động từ Store */
  function rowsFor(key, bi, spec) {
    var d = Store.get();
    if (key === 'dif') return d.diffs.filter(function (x) { return x.open; }).map(function (x) { return { id: x.id, cells: [x.id, x.src, x.type, x.amount, x.from, x.age, x.age > 5 ? 'Quá 5 ngày: CFO' : (x.age > 2 ? 'Quá 2 ngày: Kế toán trưởng' : 'Đang xử lý'), x.note] }; });
    if (key === 'ptl') return d.partners.map(function (p) { return { cells: p }; });
    if (key === 'aud') return d.audit.map(function (a) { return { cells: [a.t, a.who, a.what, a.m] }; });
    if (key === 'rm') {
      var P = ['period:create', 'period:approve', 'period:reopen.request', 'period:reopen.approve', 'payout:create', 'payout:approve.l1|payout:approve.l2', 'fee:view'];
      return Object.keys(Auth.ROLES).map(function (r) {
        var have = Auth.perms(r);
        return { cells: [Auth.ROLES[r][0]].concat(P.map(function (p) {
          if (p.indexOf('|') > -1) { if (Auth.can('payout:approve.l1', r)) return 'Có (cấp 1)'; if (Auth.can('payout:approve.l2', r)) return 'Có (cấp 2)'; return Auth.sodConflict('payout:approve.l1', have) ? 'Bị chặn' : '—'; }
          return Auth.can(p, r) ? 'Có' : '—';
        })) };
      });
    }
    var ls = d.listState[key] || {};
    return spec.b[bi].r.map(function (r) {
      var cells = r.slice(), k = r[0] + '|' + r[1];
      if (ls[k]) cells[cells.length - 1] = ls[k];
      return { cells: cells };
    });
  }
  function cell(v, type) {
    if (type === 's') return '<td>' + C.pill(v) + '</td>';
    if (type === 'm') return '<td class="num">' + (typeof v === 'number' ? (v === 0 ? '—' : U.nf(v)) : e(v)) + '</td>';
    if (type === 'n') return '<td class="num">' + e(typeof v === 'number' ? U.nf(v) : v) + '</td>';
    return '<td>' + e(v) + '</td>';
  }

  function block(key, spec, b, bi, l, first) {
    var cols = b.c.map(function (c) { var p = c.split('|'); return { h: p[0], t: p[1] }; });
    var sIdx = cols.findIndex(function (c) { return c.t === 's'; });
    var rows = rowsFor(key, bi, spec);
    if (first) {
      if (l.f && sIdx > -1) rows = rows.filter(function (r) { return String(r.cells[sIdx]).indexOf(l.f) === 0 || (key === 'dif' && l.f === 'Quá 5 ngày' && r.cells[5] > 5) || (key === 'dif' && l.f === 'Đang xử lý' && r.cells[5] <= 5); });
      if (l.q) rows = rows.filter(function (r) { return U.includes(r.cells.join(' '), l.q); });
    }
    var total = rows.length, pages = Math.max(1, Math.ceil(total / PAGE)), pg = first ? Math.min(l.page || 1, pages) : 1;
    var shown = first ? rows.slice((pg - 1) * PAGE, pg * PAGE) : rows;
    var selectable = key === 'dif' && first;
    var head = (selectable ? '<th scope="col"><span class="sr">Chọn</span></th>' : '') + cols.map(function (c) { return '<th scope="col"' + (c.t === 'm' || c.t === 'n' ? ' class="num"' : '') + '>' + e(c.h) + '</th>'; }).join('');
    var body = shown.length ? shown.map(function (r) {
      var on = selectable && l.sel[r.id];
      return '<tr' + (on ? ' class="sel"' : '') + '>' + (selectable ? '<td><input type="checkbox" aria-label="Chọn ' + e(r.id) + '" data-act="pick" data-arg="' + e(r.id) + '"' + (on ? ' checked' : '') + '></td>' : '') +
        r.cells.map(function (v, i) { return cell(v, cols[i].t); }).join('') + '</tr>';
    }).join('') : C.emptyRow(cols.length + (selectable ? 1 : 0), key === 'dif' && !l.q && !l.f ? 'Không còn mục chênh lệch mở. Điều kiện 5 của Chốt kỳ đã đạt.' : (key === 'aud' ? 'Không có nhật ký khớp tìm kiếm.' : null));
    var pager = first && total > PAGE ? '<div class="chead" style="border-top:1px solid var(--line-2)"><span class="small muted2">' + ((pg - 1) * PAGE + 1) + '–' + Math.min(pg * PAGE, total) + ' / ' + total + ' dòng</span><div class="chips">' +
      '<button type="button" class="btn2 sm" data-act="page" data-arg="' + (pg - 1) + '"' + (pg <= 1 ? ' disabled' : '') + '>Trước</button><span class="small">Trang ' + pg + '/' + pages + '</span><button type="button" class="btn2 sm" data-act="page" data-arg="' + (pg + 1) + '"' + (pg >= pages ? ' disabled' : '') + '>Sau</button></div></div>' : '';
    return '<section class="card"><div class="chead"><h2>' + e(b.h) + '</h2><span class="small muted2">' + total + ' dòng</span></div><div class="scroll"><table class="t">' +
      '<thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>' + pager + (b.n ? '<p class="foot">' + e(b.n) + '</p>' : '') + '</section>';
  }

  function partnerForm(l) {
    var f = l.form, er = l.errors || {};
    function fld(k, label, ph, type) {
      return '<label class="fld">' + e(label) + C.input('form.' + k, f[k], { ph: ph, err: er[k], type: type, cls: 'lg' }) + (er[k] ? '<span class="fhelp bad" role="alert">' + e(er[k]) + '</span>' : '') + '</label>';
    }
    return '<section class="card pad" style="display:flex;flex-direction:column;gap:14px;max-width:640px"><h2>Thông tin đối tác</h2>' +
      fld('name', 'Tên đối tác', 'Ví dụ: Đối tác mẫu 16') + fld('tax', 'Mã số thuế', '10 hoặc 13 chữ số') + fld('email', 'Email liên hệ', 'ten@congty.vn', 'email') +
      '<label class="fld">Gói' + C.select('form.plan', ['Cơ bản', 'Chuẩn', 'Nâng cao'], f.plan, 'lg') + '</label>' +
      '<div class="acts"><button type="button" class="btn" data-act="registerPartner">Gửi đăng ký</button><a class="btn2" href="#/DoiTac">Hủy</a></div>' +
      '<p class="note">Hồ sơ gửi sang duyệt trước khi kết nối. Đối tác mới xuất hiện ở Quản lý đối tác với trạng thái "Đang kết nối thử".</p></section>';
  }

  function render(ctx, key) {
    var spec = LIST[key], l = ctx.l;
    var acts = (spec.a || []).map(function (a) {
      if (a[1]) return '<a class="' + (a[2] ? 'btn' : 'btn2') + '" href="#/' + a[1] + '">' + e(a[0]) + '</a>';
      return '<button type="button" class="' + (a[2] ? 'btn' : 'btn2') + '" data-act="action" data-arg="' + e(a[0]) + '">' + e(a[0]) + '</button>';
    }).join('');
    if (key === 'ptn') acts = '';
    var out = C.header(spec.g, spec.t, spec.id, spec.s, acts) + C.toastHtml(ctx.ui.toast);
    if (spec.k) out += '<div class="grid-k">' + spec.k.map(function (k) { return C.kpi(k[0], k[1], k[2], { color: TONE[k[3]] }); }).join('') + '</div>';
    if (key === 'dif') {
      var open = ctx.d.diffs.filter(function (x) { return x.open; }), old = open.filter(function (x) { return x.age > 5; });
      var mid = open.filter(function (x) { return x.age > 2 && x.age <= 5; }), young = open.filter(function (x) { return x.age <= 2; });
      out += '<div class="grid-k">' + C.kpi('Còn mở', String(open.length), U.vnd(open.reduce(function (s, x) { return s + x.amount; }, 0)), { color: open.length ? 'var(--bad)' : 'var(--ok)' }) +
        C.kpi('Quá 5 ngày (CFO)', String(old.length), old.length ? old[0].src : 'Không có', { color: old.length ? 'var(--bad)' : null }) +
        C.kpi('Quá 2 ngày (Kế toán trưởng)', String(mid.length), young.length ? young.map(function (x) { return x.src; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ') + ' mới ' + Math.max.apply(null, young.map(function (x) { return x.age; })) + ' ngày' : '—') + '</div>';
    }
    if (spec.kv) out += '<section class="card pad"><div class="kvg">' + spec.kv.map(function (p) { return '<span>' + e(p[0]) + '</span><span style="font-weight:500">' + e(p[1]) + '</span>'; }).join('') + '</div></section>';
    if (key === 'ptn') return '<div class="page">' + out + partnerForm(l) + '</div>';
    if (spec.f || spec.q) {
      out += '<section class="card"><div class="chead" style="gap:10px">' +
        (spec.f ? '<div class="chips" role="group" aria-label="Lọc trạng thái">' + C.chipBtn('Tất cả', !l.f, 'filter', '') + spec.f.map(function (f) { return C.chipBtn(f, l.f === f, 'filter', f); }).join('') + '</div>' : '<span></span>') +
        (spec.q ? C.input('q', l.q, { ph: spec.q, live: true, label: spec.q, style: 'min-width:260px' }) : '') + '</div></section>';
    }
    if (key === 'dif') {
      var n = Object.keys(l.sel).filter(function (k) { return l.sel[k]; }).length;
      out += '<div class="banner ' + (n ? 'ok' : 'warn') + '">' + (n ? 'Đã chọn ' + n + ' mục. Bấm "Đóng mục đã chọn" và nhập lý do.' : 'Chọn mục bằng ô tích ở đầu dòng, rồi bấm "Đóng mục đã chọn".') + '</div>';
    }
    out += (spec.b || []).map(function (b, i) { return block(key, spec, b, i, l, i === 0); }).join('');
    if (spec.n) out += '<p class="notebox">' + e(spec.n) + '</p>';
    if (key === 'aud') {
      var okc = Store.verifyChain(ctx.d.audit);
      out += '<div class="banner ' + (okc ? 'ok' : 'bad') + '">' + (okc ? 'Chuỗi băm nhật ký hợp lệ: ' + ctx.d.audit.length + ' bản ghi, không có bản ghi bị sửa hoặc xóa.' : 'Chuỗi băm không hợp lệ: có bản ghi đã bị thay đổi.') + '</div>';
    }
    return '<div class="page">' + out + '</div>';
  }

  function actions(key) {
    return {
      filter: function (v) { var l = App.local(); l.f = v; l.page = 1; App.render(); },
      page: function (v) { App.local().page = +v; App.render(); },
      pick: function (id, el) { App.local().sel[id] = el.checked; App.render(); },
      registerPartner: function () {
        var l = App.local(), res = WF.registerPartner(l.form);
        l.errors = res.errors || {};
        if (res.ok) { l.form = { name: '', tax: '', email: '', plan: 'Chuẩn' }; App.toast(res.msg, 'ok'); App.go('DoiTac', true); return; }
        App.result(res);
        var first = Object.keys(l.errors)[0]; if (first) { var el = document.getElementById('f-form-' + first); if (el) el.focus(); }
      },
      action: function (label) {
        if (key === 'dif' && label === 'Đóng mục đã chọn') {
          var l = App.local(), ids = Object.keys(l.sel).filter(function (k) { return l.sel[k]; });
          if (!ids.length) return App.result({ ok: false, msg: 'Chọn ít nhất một mục để đóng.' });
          return App.openModal({ title: 'Đóng ' + ids.length + ' mục chênh lệch', body: '<p class="s13 muted" style="margin:0">' + e(ids.join(', ')) + '</p>', ok: 'Đóng mục',
            onOk: function (r) { var res = WF.closeDiffs(ids, r); if (res.ok) l.sel = {}; return res; } });
        }
        if (key === 'whk' && label === 'Gửi lại') return App.result(WF.resendWebhooks());
        if (key === 'aud') return App.result({ ok: false, msg: 'Xuất nhật ký cần xác thực MFA. Bản demo không có bước MFA nên không xuất.' });
        if (key === 'rep' && label === 'Xuất báo cáo') {
          var b = LIST.rep.b[0];
          U.downloadCsv('bao-cao-ke-toan-11-2026.csv', b.c.map(function (c) { return c.split('|')[0]; }), b.r);
          return App.result({ ok: true, msg: 'Đã xuất danh sách báo cáo ra CSV (mở được bằng Excel).' });
        }
        App.openModal({ title: label, warn: 'Thao tác này chưa có nghiệp vụ được xác nhận. Bản demo chỉ ghi nhận đề xuất vào nhật ký kiểm toán, không đổi dữ liệu.', ok: 'Ghi nhận',
          onOk: function (r) { return WF.listAction(LIST[key].id || LIST[key].t, label, r); } });
      }
    };
  }

  Object.keys(ROUTES).forEach(function (route) {
    var key = ROUTES[route];
    Screens[route] = {
      init: function () { return { f: '', q: '', page: 1, sel: {}, form: { name: '', tax: '', email: '', plan: 'Chuẩn' }, errors: {} }; },
      render: function (ctx) { return render(ctx, key); },
      act: actions(key)
    };
  });
})();
