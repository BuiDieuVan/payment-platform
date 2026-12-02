/* UI đợt 3 theo thiết kế cập nhật: nút "Xuất Excel" + hộp xuất file, Báo cáo kế toán bản mới, Xuất hóa đơn điện tử,
   Người dùng & phân quyền (tab Người dùng). Bọc thêm màn cũ, không sửa file cũ. */
(function () {
  var e = U.esc;
  function goWith(route, patch) { var l = App.local(route); Object.keys(patch).forEach(function (k) { l[k] = patch[k]; }); App.go(route); }
  var XLS_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><path d="M14 3v6h6M9 13l6 6M15 13l-6 6"></path></svg>';

  /* Menu: EINV Xuất hóa đơn đầu nhóm Hồ sơ thuế */
  var tax = Auth.GROUPS.filter(function (g) { return g.id === 'tax'; })[0];
  if (!tax.items.some(function (i) { return i[0] === 'EINV'; })) tax.items.unshift(['EINV', 'Xuất hóa đơn', 'XuatHoaDon', 'einv']);
  App.badgeFns = App.badgeFns || {};
  App.badgeFns.einv = function (d) { return (d.invoices || []).filter(function (i) { return i.st !== 'Đã phát hành'; }).length; };

  /* ---------- Xuất file: hộp chọn định dạng, phạm vi, xác thực hai lớp ---------- */
  function tableData(tbl) {
    if (!tbl) return { heads: [], rows: [] };
    var heads = [].map.call(tbl.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
    var rows = [].filter.call(tbl.querySelectorAll('tbody tr'), function (tr) { return !tr.classList.contains('grp') && !tr.classList.contains('total') && !tr.querySelector('.empty'); })
      .map(function (tr) { return [].map.call(tr.children, function (td) { return td.textContent.trim(); }); });
    var keep = heads.map(function (h, i) { return h && h !== 'Chọn' && h !== 'Thao tác' ? i : -1; }).filter(function (i) { return i > -1; });
    return { heads: keep.map(function (i) { return heads[i]; }), rows: rows.map(function (r) { return keep.map(function (i) { return r[i] || ''; }); }) };
  }
  function downloadXls(name, heads, rows) {
    var x = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var row = function (r) { return '<Row>' + r.map(function (c) { return '<Cell><Data ss:Type="String">' + x(c) + '</Data></Cell>'; }).join('') + '</Row>'; };
    var xml = '<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Sheet1"><Table>' + row(heads) + rows.map(row).join('') + '</Table></Worksheet></Workbook>';
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([xml], { type: 'application/vnd.ms-excel' })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }
  /* opt: { screen, title, filtered: {heads, rows}, all: {heads, rows}, mfa } */
  function openExport(opt) {
    App.ui.modal = { fmt: 'xls', scope: 'filter', otp: '', opt: opt, html: function () {
      var m = App.ui.modal, o = m.opt, n = (m.scope === 'filter' ? o.filtered : o.all).rows.length;
      var file = WF3.slug(o.screen) + '_' + WF3.slug(o.title) + '_02122026.' + m.fmt;
      var noMfa = o.mfa && WF3.myMfa() !== 'Đã bật', otpOk = /^\d{6}$/.test(m.otp || ''), blocked = o.mfa && (!otpOk || noMfa);
      var opt2 = function (k, v, label, block) { var on = m[k] === v; return '<button type="button" role="radio" aria-checked="' + on + '" data-act="exOpt" data-arg="' + k + '|' + v + '" style="min-height:44px;padding:8px 14px;border-radius:8px;text-align:left;font-size:13px;' + (block ? '' : 'flex:1;') + (on ? 'border:2px solid var(--teal);background:var(--teal-bg);font-weight:600' : 'border:1px solid var(--input);background:#fff') + '">' + e(label) + '</button>'; };
      return '<div class="overlay" data-act="modalBackdrop"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="ex-h"><h2 id="ex-h">Xuất ' + e(o.title.toLowerCase()) + '</h2>' +
        '<div role="radiogroup" aria-label="Định dạng" style="display:flex;gap:8px">' + opt2('fmt', 'xls', 'Excel (.xls)') + opt2('fmt', 'csv', 'CSV (.csv)') + '</div>' +
        '<div role="radiogroup" aria-label="Phạm vi" style="display:flex;flex-direction:column;gap:8px">' + opt2('scope', 'filter', 'Theo bộ lọc đang chọn · ' + o.filtered.rows.length + ' dòng', true) + opt2('scope', 'all', 'Toàn bộ · ' + o.all.rows.length + ' dòng', true) + '</div>' +
        (o.mfa ? (noMfa ? '<div class="banner bad" role="alert">Tài khoản của bạn chưa bật xác thực hai lớp nên không xuất được màn này.</div>' : '<label class="fld">Mã xác thực hai lớp (bắt buộc với màn này)<input class="inp lg otp" id="f-exotp" inputmode="numeric" maxlength="6" data-model="modal.otp" data-live="1" value="' + e(m.otp) + '" placeholder="••••••"></label>') : '') +
        '<div class="note">Tên file: <b class="mono">' + e(file) + '</b> (' + n + ' dòng). Số tài khoản và dữ liệu cá nhân được che như trên màn hình. Thao tác xuất được ghi Nhật ký kiểm toán.</div>' +
        '<div class="btns"><button type="button" class="btn2" data-act="modalClose">Hủy</button><button type="button" class="btn" data-act="modalOk"' + (blocked || !n ? ' disabled' : '') + '>Tạo file</button></div></div></div>';
    }, onOk: function (r, m) {
      var o = m.opt, data = m.scope === 'filter' ? o.filtered : o.all, file = WF3.slug(o.screen) + '_' + WF3.slug(o.title) + '_02122026.' + m.fmt;
      if (o.mfa && !/^\d{6}$/.test(m.otp || '')) return { ok: false, msg: 'Nhập đủ 6 số.' };
      if (m.fmt === 'xls') downloadXls(file, data.heads, data.rows); else U.downloadCsv(file, data.heads, data.rows);
      WF3.logExport(o.screen, o.title, m.fmt, data.rows.length, file);
      return { ok: true, msg: 'Đã tạo ' + file + ' (' + data.rows.length + ' dòng). Thao tác xuất đã ghi Nhật ký kiểm toán.' };
    } };
    App.render();
  }
  window.Exporter = { open: openExport, tableData: tableData };
  var GLOBAL_ACTS = { exOpt: function (arg) { var p = arg.split('|'); App.ui.modal[p[0]] = p[1]; App.render(); } };

  /* Nút "Xuất Excel" trên đầu các màn có bảng (theo thiết kế cập nhật) */
  var HEAD_EXPORT = { ChiTien: ['Lệnh chi gần đây', -1], ChotKy: ['Số dư theo tài khoản', 0], DoiSoat: ['Theo ngày và nhà cung cấp', 0], HangChoDuyet: ['Hàng chờ duyệt', 0], NhapSaoKe: ['Lịch sử nhập', -1], TienTreo: ['Tiền treo', 0], ThuTien: ['Order thu tiền', -1] };
  function btnHtml(act, arg, sm) { return '<button type="button" class="btn2' + (sm ? ' sm' : '') + '" data-act="' + act + '"' + (arg != null ? ' data-arg="' + arg + '"' : '') + ' style="gap:8px">' + XLS_ICON + 'Xuất Excel</button>'; }
  function injectHeader(html, btn) {
    var i = html.indexOf('</header>'); if (i < 0) return html;
    var head = html.slice(0, i), m = head.indexOf('<div class="acts">');
    if (m > -1) return head.slice(0, m + 18) + btn + head.slice(m + 18) + html.slice(i);
    return head + '<div class="acts">' + btn + '</div>' + html.slice(i);
  }
  function pickTable(idx) { var t = document.querySelectorAll('#main table.t'); return idx < 0 ? t[t.length - 1] : t[idx]; }
  Object.keys(HEAD_EXPORT).forEach(function (route) {
    var scr = Screens[route]; if (!scr) return;
    var base = scr.render, cfg = HEAD_EXPORT[route];
    scr.render = function (ctx) {
      var h = base(ctx);
      if (route === 'ThuTien') return h.replace('data-act="export">Xuất CSV</button>', 'data-act="hxport" style="gap:8px">' + XLS_ICON + 'Xuất Excel</button>');
      return injectHeader(h, btnHtml('hxport'));
    };
    scr.act.hxport = function () {
      var td = tableData(pickTable(cfg[1]));
      openExport({ screen: (Auth.findItem(route) || { it: [0, route] }).it[1], title: cfg[0], filtered: td, all: td, mfa: false });
    };
  });

  /* Nút "Xuất Excel" trên từng bảng của Màn danh sách */
  Object.keys(Screens).forEach(function (route) {
    var scr = Screens[route], key = null;
    Object.keys(LIST).forEach(function (k) { if (LIST[k].t === (Auth.findItem(route) || { it: [] }).it[1] || (LIST[k].t === 'Báo cáo kế toán' && route === 'BaoCao')) key = k; });
    if (!key || !scr.act || !scr.act.filter && !scr.act.page && !scr.act.action) return;
    var base = scr.render;
    scr.render = function (ctx) {
      var spec = LIST[key], h = base(ctx), n = 0;
      return h.replace(/<div class="chead"><h2>([^<]*)<\/h2>/g, function (m0, t) { var b = (spec.b || []).findIndex(function (x) { return U.esc(x.h) === t; }); n++; return b < 0 ? m0 : '<div class="chead"><div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2>' + t + '</h2>' + btnHtml('bxport', b, true) + '</div>'; });
    };
    scr.act.bxport = function (bi) {
      var spec = LIST[key], b = spec.b[+bi], secs = document.querySelectorAll('#main section.card'), tbl = null;
      [].forEach.call(secs, function (s) { var h = s.querySelector('.chead h2'); if (h && h.textContent === b.h) tbl = s.querySelector('table.t'); });
      var filt = tableData(tbl), cols = b.c.map(function (c) { return c.split('|')[0]; });
      var all = b.r.length ? { heads: cols, rows: b.r.map(function (r) { return r.map(function (v) { return typeof v === 'number' ? U.nf(v) : v; }); }) } : filt;
      openExport({ screen: spec.t, title: b.h, filtered: filt, all: all, mfa: !!spec.mfa });
    };
    Object.keys(GLOBAL_ACTS).forEach(function (k) { scr.act[k] = GLOBAL_ACTS[k]; });
  });
  /* hộp xuất mở ở mọi màn có nút */
  Object.keys(Screens).forEach(function (r) { var s = Screens[r]; if (s.act) Object.keys(GLOBAL_ACTS).forEach(function (k) { s.act[k] = s.act[k] || GLOBAL_ACTS[k]; }); });

  /* Nhật ký kiểm toán bản mới: nút "Xuất báo cáo" mở hộp xuất, bắt buộc xác thực hai lớp */
  LIST.aud.mfa = true; LIST.aud.a = [['Xuất báo cáo', null, false]];
  if (Screens.NhatKy) Screens.NhatKy.act.action = function () {
    var d = Store.get(), rows = d.audit.map(function (a) { return [a.t, a.who, a.what, a.m]; }), heads = ['Thời gian', 'Người thực hiện', 'Hành động', 'Chi tiết'];
    var filt = tableData(document.querySelector('#main table.t'));
    openExport({ screen: 'Nhật ký kiểm toán', title: 'Nhật ký', filtered: filt.rows.length ? filt : { heads: heads, rows: rows }, all: { heads: heads, rows: rows }, mfa: true });
  };

  /* ---------- Báo cáo kế toán (bản mới) ---------- */
  var REP_BASE = [
    ['Bảng cân đối tài khoản', 'Số dư đầu kỳ, phát sinh Nợ/Có, cuối kỳ từng tài khoản', 'Excel, PDF'], ['Sổ chi tiết tài khoản', 'Từng bút toán của một tài khoản (USER_AVAILABLE, SUSPENSE…)', 'Excel'],
    ['Doanh thu phí theo đối tác', 'FEE_REVENUE theo đối tác và loại giao dịch', 'Excel'], ['Doanh thu theo kênh nguồn', 'Theo channel_effective (báo cáo kinh doanh)', 'Excel'],
    ['Bảng kê tiền treo theo tuổi', 'SUSPENSE: dưới 3, 3–7, trên 7 ngày', 'Excel'], ['Báo cáo đối soát', 'Kết quả đối soát nhà cung cấp và sao kê, mục còn mở', 'Excel, PDF'],
    ['Bảng kê hóa đơn đầu ra', 'Hóa đơn đã phát hành, thuế GTGT đầu ra (VAT_OUTPUT)', 'Excel'], ['Bảng kê lệnh chi và hoàn tiền', 'Lệnh chi, hoàn tiền, người lập và người duyệt', 'Excel']
  ];
  var REP_HIST = [['02/12 08:12', 'Nguyễn Thu Hà', 'Bảng kê tiền treo theo tuổi', 'Excel', 7], ['01/12 17:40', 'Đỗ Lan', 'Doanh thu phí theo đối tác', 'Excel', 48], ['05/11 17:20', 'Nguyễn Thu Hà', 'Bảng cân đối tài khoản 10/2026', 'PDF', 14]];
  LIST.rep = { id: 'SCR-15', g: G.ac, t: 'Báo cáo kế toán', s: 'Báo cáo theo kỳ, xuất Excel hoặc PDF để nộp và lưu trữ. Kỳ chưa khóa chỉ xuất bản nháp; kỳ đã khóa thì báo cáo là bản chính thức.', a: [['Xuất báo cáo', null, true]],
    k: [], f: ['Nháp', 'Chính thức'], q: 'Tìm báo cáo',
    b: [{ h: 'Mẫu báo cáo', c: ['Báo cáo|t', 'Nội dung|t', 'Kỳ|t', 'Định dạng|t', 'Cập nhật|t', 'Trạng thái|s'], r: [] }, { h: 'Lịch sử xuất', c: ['Thời điểm|t', 'Người xuất|t', 'Báo cáo|t', 'Định dạng|t', 'Số dòng|n'], r: [] }] };
  if (Screens.BaoCao) {
    var baseRep = Screens.BaoCao.render;
    Screens.BaoCao.render = function (ctx) {
      var d = ctx.d, locked = d.period.status === 'LOCKED' || d.period.status === 'REOPEN', st = locked ? 'Chính thức' : 'Nháp';
      LIST.rep.b[0].r = REP_BASE.map(function (r) { return [r[0], r[1], d.period.name, r[2], '02/12 08:05', st]; }).concat([['Bảng cân đối tài khoản', 'Bản chính thức sau khi khóa kỳ', '10/2026', 'Excel, PDF', '05/11 17:12', 'Chính thức']]);
      LIST.rep.b[1].r = d.exportLog.concat(REP_HIST);
      LIST.rep.k = [['Kỳ đang xem', d.period.name, locked ? 'Đã khóa: báo cáo là bản chính thức' : 'Chưa khóa: báo cáo là bản nháp', locked ? null : 'warn'], ['Mẫu báo cáo', '9', 'Theo tài khoản sổ cái và nghiệp vụ'], ['Đã xuất tháng này', (23 + d.exportLog.length) + ' file', 'Ghi Nhật ký kiểm toán']];
      return baseRep(ctx);
    };
    Screens.BaoCao.act.action = function () { Screens.BaoCao.act.bxport(0); };
  }

  /* ---------- Xuất hóa đơn điện tử ---------- */
  var INV_TONE = { 'Nháp': 'mute', 'Chờ ký số': 'warn', 'Đã phát hành': 'ok', 'Lỗi gửi cơ quan thuế': 'bad' };
  Screens.XuatHoaDon = {
    init: function () { return { fl: 'Tất cả', sel: 'HD-00001248', picks: { p11: true, p15: true } }; },
    render: function (ctx) {
      var d = ctx.d, l = ctx.l, list = d.invoices, nf = U.nf;
      var chips = ['Tất cả', 'Nháp', 'Chờ ký số', 'Đã phát hành', 'Lỗi gửi cơ quan thuế'].map(function (c) { var n = c === 'Tất cả' ? list.length : list.filter(function (i) { return i.st === c; }).length; return C.chipBtn(c + ' · ' + n, l.fl === c, 'fl', c); }).join('');
      var rows = list.filter(function (i) { return l.fl === 'Tất cả' || i.st === l.fl; });
      var s = list.filter(function (i) { return i.no === l.sel; })[0] || list[0], sv = WF3.vatOf(s);
      var pendSum = d.invPending.reduce(function (t, p) { return t + p[3]; }, 0);
      var issuedVat = list.filter(function (i) { return i.st === 'Đã phát hành' && i.date === U.TODAY; }).reduce(function (t, i) { return t + WF3.vatOf(i); }, 0);
      var kp = '<section aria-label="Chỉ số hóa đơn" class="grid-k">' + C.kpi('Đối tác chưa có hóa đơn phí tháng 11', String(d.invPending.length), 'Phí đã ghi sổ ' + U.vnd(pendSum), { color: d.invPending.length ? 'var(--warn)' : null }) +
        C.kpi('Chưa phát hành', String(list.filter(function (i) { return i.st !== 'Đã phát hành'; }).length), 'Nháp, chờ ký, lỗi gửi') + C.kpi('Đã phát hành tháng 11', U.nf(2200 + list.filter(function (i) { return i.st === 'Đã phát hành'; }).length), 'Gồm hóa đơn license tự động') +
        C.kpi('Thuế GTGT đầu ra kỳ 11', U.vnd(128430000 + issuedVat - 136364), 'Khớp VAT_OUTPUT ở Chốt kỳ') + '</section>';
      var table = '<section class="card" style="flex:3 1 600px"><div class="chead"><div class="chips">' + chips + '</div></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Số hóa đơn</th><th scope="col">Ngày</th><th scope="col">Đối tác</th><th scope="col">Nội dung</th><th class="num" scope="col">Trước thuế (₫)</th><th class="num" scope="col">Thuế (₫)</th><th class="num" scope="col">Tổng (₫)</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
        (rows.length ? rows.map(function (i) { var v = WF3.vatOf(i); return '<tr class="click' + (s.no === i.no ? ' sel' : '') + '" data-act="pick" data-arg="' + i.no + '"><td><button type="button" class="linkbtn" data-act="pick" data-arg="' + i.no + '"><span class="mono">' + i.no + '</span></button><br><span class="small muted2">' + i.sym + '</span></td><td>' + i.date + '</td><td>' + e(i.buyer) + '</td><td style="white-space:normal;min-width:200px">' + e(i.item) + '</td><td class="num">' + nf(i.sub) + '</td><td class="num">' + nf(v) + '</td><td class="num">' + nf(i.sub + v) + '</td><td>' + C.pill(i.st, INV_TONE[i.st]) + '</td></tr>'; }).join('') : C.emptyRow(8, 'Không có hóa đơn ở trạng thái này.')) +
        '</tbody></table></div></section>';
      var r = ctx.role, acts = [], hint = '', can = Auth.can('invoice:create'), sign = Auth.can('invoice:sign');
      var A2 = function (label, act, primary) { acts.push('<button type="button" class="' + (primary ? 'btn' : 'btn2') + ' sm" data-act="inv" data-arg="' + act + '">' + label + '</button>'); };
      if (s.st === 'Nháp') { if (can) { A2('Gửi ký số', 'send', true); A2('Sửa nháp', 'edit'); } hint = 'Nháp chưa có giá trị pháp lý, sửa hoặc hủy được.'; }
      else if (s.st === 'Chờ ký số') { if (sign && s.byRole !== r) { A2('Ký số và phát hành', 'sign', true); A2('Trả về nháp', 'back'); } hint = sign && s.byRole === r ? 'Bạn là người lập nên không ký số hóa đơn này.' : 'Người ký số khác người lập (đề xuất). Ký xong không sửa được nữa.' + (sign ? '' : ' Chờ Kế toán trưởng ký số.'); }
      else if (s.st === 'Lỗi gửi cơ quan thuế') { if (can) A2('Gửi lại cơ quan thuế', 'resend', true); acts.push('<a class="btn2 sm" href="#/ChiTietDoiTac">Mở hồ sơ đối tác</a>'); hint = 'Hóa đơn chưa có mã cơ quan thuế nên chưa hợp lệ.'; }
      else { if (can) A2('Gửi email cho đối tác', 'email', true); A2('Tải PDF', 'pdf'); if (can && s.sub > 0) A2('Lập hóa đơn điều chỉnh', 'adjust'); hint = 'Đã phát hành: không sửa, không xóa. Sai thì lập hóa đơn điều chỉnh hoặc thay thế.'; }
      var srcHtml = /^TXN-/.test(s.src) ? '<button type="button" class="linkbtn mono" data-act="src" data-arg="' + s.src + '">' + s.src + '</button>' : e(s.src);
      var aside = '<aside class="card pad" aria-label="Xem trước hóa đơn" style="flex:2 1 360px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><span class="small muted2">Hóa đơn giá trị gia tăng</span><h2 class="mono" style="font-size:16px">' + s.no + '</h2><span class="small muted2">Ký hiệu ' + s.sym + ' · ' + s.date + '</span></div>' + C.pill(s.st, INV_TONE[s.st]) + '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="note"><b>Bên bán</b><br>Công ty Nvina<br>MST [MST NVINA]</div><div class="note"><b>Bên mua</b><br>' + e(s.buyer) + '<br>MST ' + e(s.tax) + '</div></div>' +
        '<table class="t"><thead><tr><th scope="col">Hàng hóa, dịch vụ</th><th class="num" scope="col">Thành tiền</th></tr></thead><tbody><tr><td style="white-space:normal">' + e(s.item) + '</td><td class="num">' + nf(s.sub) + '</td></tr><tr><td>Thuế GTGT 10% (mẫu)</td><td class="num">' + nf(sv) + '</td></tr><tr class="total"><td>Tổng thanh toán</td><td class="num">' + nf(s.sub + sv) + '</td></tr></tbody></table>' +
        '<div class="kvg"><span>Nguồn</span><span>' + srcHtml + '</span><span>Người lập</span><span>' + e(s.by) + '</span><span>Mã cơ quan thuế</span><span class="mono">' + e(s.cqt) + '</span></div>' +
        (s.err ? '<div class="banner bad" role="alert">' + e(s.err) + '</div>' : '') + '<div class="acts">' + acts.join('') + '</div><span class="small muted2">' + e(hint) + '</span>' +
        (s.log && s.log.length ? '<div>' + C.timeline(s.log.map(function (x) { return { name: x.t, sub: x.w, state: 'done' }; })) + '</div>' : '') + '</aside>';
      return '<div class="page">' + C.header('Hồ sơ thuế (NĐ 181) › Xuất hóa đơn', 'Xuất hóa đơn điện tử', 'Chưa có mã SCR · invoice:create · invoice:sign', 'Hóa đơn đầu ra Nvina phát hành cho đối tác: phí giao dịch theo tháng và license. Đã phát hành thì không sửa, không xóa; sai thì lập hóa đơn điều chỉnh hoặc thay thế.',
        btnHtml('exportList') + (can ? '<button type="button" class="btn" data-act="create"' + (d.invPending.length ? '' : ' disabled') + '>Lập hóa đơn</button>' : '')) +
        '<div class="banner warn" role="note"><span><b>Thuế suất và cách xuất hóa đơn cho phí chưa chốt</b> (câu hỏi mở số 7 trong SRS, Kế toán chốt). Thuế GTGT 10% trên màn này là giá trị mẫu. Việc tách người lập và người ký số cũng là đề xuất.</span></div>' +
        C.toastHtml(ctx.ui.toast) + kp + '<div class="row stretch">' + table + aside + '</div></div>';
    },
    act: {
      fl: function (v) { App.local().fl = v; App.render(); },
      pick: function (no) { App.local().sel = no; App.render(); },
      src: function (id) { goWith('ChiTietGD', { sel: id, form: null }); },
      exportList: function () { var td = tableData(document.querySelector('#main table.t')); openExport({ screen: 'Xuất hóa đơn', title: 'Bảng kê hóa đơn đầu ra', filtered: td, all: { heads: td.heads, rows: Store.get().invoices.map(function (i) { var v = WF3.vatOf(i); return [i.no + ' ' + i.sym, i.date, i.buyer, i.item, U.nf(i.sub), U.nf(v), U.nf(i.sub + v), i.st]; }) }, mfa: false }); },
      inv: function (act) {
        var l = App.local(), no = l.sel || Store.get().invoices[0].no, i = Store.get().invoices.filter(function (x) { return x.no === no; })[0];
        if (act === 'pdf') { var v = WF3.vatOf(i), w = window.open('', '_blank'); if (w) { w.document.write('<title>' + i.no + '</title><body style="font-family:sans-serif;padding:32px"><h2>HÓA ĐƠN GIÁ TRỊ GIA TĂNG</h2><p>Số ' + i.no + ' · Ký hiệu ' + i.sym + ' · ' + i.date + '</p><p>Bên bán: Công ty Nvina<br>Bên mua: ' + e(i.buyer) + ' (MST ' + e(i.tax) + ')</p><table border="1" cellpadding="6" style="border-collapse:collapse"><tr><td>' + e(i.item) + '</td><td>' + U.nf(i.sub) + '</td></tr><tr><td>Thuế GTGT 10% (mẫu)</td><td>' + U.nf(v) + '</td></tr><tr><td><b>Tổng</b></td><td><b>' + U.nf(i.sub + v) + '</b></td></tr></table><p>Mã cơ quan thuế: ' + e(i.cqt) + '</p><script>print()<\/script></body>'); w.document.close(); } return App.result({ ok: true, msg: 'Đã mở ' + i.no + ' để in hoặc lưu PDF.' }); }
        if (act === 'edit') return App.openModal({ title: 'Sửa nháp ' + no, amount: U.nf(i.sub), item: i.item, get body() { return '<label class="fld">Nội dung<input class="inp lg" id="f-ei" data-model="modal.item" value="' + e(this.item) + '"></label><label class="fld">Trước thuế (₫)<input class="inp lg" id="f-ea" data-model="modal.amount" inputmode="numeric" value="' + e(this.amount) + '"></label>'; }, label: 'Ghi chú sửa (tối thiểu 10 ký tự)', ok: 'Lưu nháp',
          onOk: function (r, m) { var sub = U.parseMoney(m.amount); if (!(sub > 0)) return { ok: false, msg: 'Nhập số tiền trước thuế.' }; if (String(m.item || '').trim().length < 5) return { ok: false, msg: 'Nhập nội dung.' }; return WF3.invAct(no, 'edit', { sub: sub, item: m.item.trim() }); } });
        if (act === 'adjust') return App.openModal({ title: 'Lập hóa đơn điều chỉnh cho ' + no, amount: '', get body() { return '<label class="fld">Số tiền điều chỉnh giảm, trước thuế (₫)<input class="inp lg" id="f-aa" data-model="modal.amount" inputmode="numeric" placeholder="Tối đa ' + U.nf(i.sub) + '" value="' + e(this.amount) + '"></label>'; }, ok: 'Tạo nháp điều chỉnh',
          onOk: function (r, m) { var sub = U.parseMoney(m.amount); if (!(sub > 0) || sub > i.sub) return { ok: false, msg: 'Số tiền điều chỉnh phải lớn hơn 0 và không vượt ' + U.vnd(i.sub) + '.' }; var x = { sub: sub, reason: r.trim() }, res = WF3.invAct(no, 'adjust', x); if (res.ok) App.local().sel = x.created; return res; } });
        App.result(WF3.invAct(no, act));
      },
      create: function () {
        var l = App.local();
        App.ui.modal = { html: function () {
          var d = Store.get(), picked = d.invPending.filter(function (p) { return l.picks[p[0]]; }), sum = picked.reduce(function (t, p) { return t + p[3]; }, 0);
          return '<div class="overlay" data-act="modalBackdrop"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="ci-h" style="width:620px"><h2 id="ci-h">Lập hóa đơn phí giao dịch tháng 11/2026</h2><span class="s13 muted">Chọn đối tác chưa có hóa đơn. Mỗi đối tác một hóa đơn, gộp toàn bộ phí đã ghi sổ (FEE_REVENUE) trong kỳ.</span>' +
            '<table class="t"><thead><tr><th scope="col"><span class="sr">Chọn</span></th><th scope="col">Đối tác</th><th class="num" scope="col">Số giao dịch</th><th class="num" scope="col">Phí trước thuế (₫)</th></tr></thead><tbody>' +
            d.invPending.map(function (p) { return '<tr><td><input type="checkbox" aria-label="Chọn ' + e(p[1]) + '" data-act="invPick" data-arg="' + p[0] + '"' + (l.picks[p[0]] ? ' checked' : '') + '></td><td>' + e(p[1]) + '</td><td class="num">' + U.nf(p[2]) + '</td><td class="num">' + U.nf(p[3]) + '</td></tr>'; }).join('') + '</tbody></table>' +
            '<div class="kv2"><span>Trước thuế</span><span>' + U.vnd(sum) + '</span><span>Thuế GTGT 10% (mẫu)</span><span>' + U.vnd(sum * 0.1) + '</span><span>Tổng</span><span>' + U.vnd(sum * 1.1) + '</span></div>' +
            '<div class="btns"><button type="button" class="btn2" data-act="modalClose">Hủy</button><button type="button" class="btn" data-act="modalOk"' + (picked.length ? '' : ' disabled') + '>' + (picked.length ? 'Lưu ' + picked.length + ' hóa đơn nháp' : 'Chọn đối tác') + '</button></div></div></div>';
        }, onOk: function () { var res = WF3.createInvoices(l.picks); if (res.ok) { l.sel = res.made[0]; l.fl = 'Tất cả'; l.picks = {}; } return res; } };
        App.render();
      },
      invPick: function (id, el) { App.local().picks[id] = el.checked; App.render(); }
    }
  };

  /* ---------- Người dùng & phân quyền (bản mới: tab Người dùng là mặc định) ---------- */
  var prevPQ = Screens.PhanQuyen;
  var MFA_TONE = { 'Đã bật': 'ok', 'Chưa đăng ký': 'bad', 'Chờ đăng ký lại': 'warn' }, ST_TONE = { 'Hoạt động': 'ok', 'Khóa': 'bad', 'Tạm khóa': 'bad', 'Chờ duyệt': 'warn', 'Từ chối': 'mute' };
  function tabsHtml(l, d) {
    return '<div class="tabs" role="tablist" aria-label="Phân quyền">' + [['users', 'Người dùng · ' + d.users.length], ['roles', 'Vai trò & quyền']].map(function (t) { return '<button type="button" role="tab" aria-selected="' + (l.tab === t[0]) + '" class="' + (l.tab === t[0] ? 'on' : '') + '" data-act="tab" data-arg="' + t[0] + '">' + t[1] + '</button>'; }).join('') +
      '<a href="#/TachQuyen" style="align-self:center;margin-left:8px;font-size:13px">Cặp tách quyền (SoD) ↗</a><a href="#/TachQuyen" style="align-self:center;margin-left:12px;font-size:13px">Quyền tạm thời ↗</a></div>';
  }
  function usersTab(ctx) {
    var d = ctx.d, l = ctx.l, can = WF3.canManage(), q = String(l.uq || '').toLowerCase();
    var users = d.users.map(function (u) { return { u: u, i: WF3.info(u[2]) }; });
    var list = users.filter(function (x) {
      if (l.ufl === 'mfa') { if (x.i.mfa === 'Đã bật') return false; } else if (l.ufl !== 'all' && x.u[3].indexOf(l.ufl) < 0) return false;
      return !q || (x.u[0] + ' ' + x.u[2] + ' ' + Auth.ROLES[x.u[1]][0]).toLowerCase().indexOf(q) > -1;
    });
    var sel = users.filter(function (x) { return x.u[2] === l.usel; })[0] || users[0], su = sel.u, si = sel.i;
    var roleText = function (x) { return x.i.roles.length ? x.i.roles.map(function (r) { return Auth.ROLES[r][0]; }).join(', ') : (x.i.pendingRole ? 'Chờ duyệt: ' + Auth.ROLES[x.i.pendingRole][0] : '—'); };
    var kp = '<section aria-label="Tổng quan tài khoản" class="grid-k">' + C.kpi('Tài khoản', String(users.length), 'Dữ liệu mẫu') + C.kpi('Đang đăng nhập', String(users.filter(function (x) { return x.i.sessions.length; }).length), 'Có ít nhất một phiên mở') +
      C.kpi('Thiếu xác thực hai lớp', String(users.filter(function (x) { return x.i.mfa !== 'Đã bật'; }).length), 'Chưa đăng ký hoặc chờ đăng ký lại', { color: 'var(--warn)' }) + C.kpi('Bị khóa', String(users.filter(function (x) { return /Khóa|khóa/.test(x.u[3]); }).length), 'Không đăng nhập được', { color: 'var(--bad)' }) + '</section>';
    var chips = [['all', 'Tất cả · ' + users.length], ['Hoạt động', 'Hoạt động'], ['Khóa', 'Khóa'], ['Chờ duyệt', 'Chờ duyệt'], ['mfa', 'Thiếu xác thực hai lớp']].map(function (c) { return C.chipBtn(c[1], l.ufl === c[0], 'ufl', c[0]); }).join('');
    var table = '<section class="card" style="flex:3 1 560px"><div class="chead" style="gap:10px"><div class="chips">' + chips + '</div>' + C.input('uq', l.uq, { ph: 'Tìm theo tên, email, vai trò', live: true, label: 'Tìm người dùng' }) + '</div><div class="scroll"><table class="t"><thead><tr><th scope="col">Người dùng</th><th scope="col">Vai trò</th><th scope="col">Xác thực hai lớp</th><th scope="col">Đăng nhập cuối</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
      (list.length ? list.map(function (x) { return '<tr class="click' + (x.u[2] === su[2] ? ' sel' : '') + '" data-act="upick" data-arg="' + e(x.u[2]) + '"><td><button type="button" class="linkbtn" data-act="upick" data-arg="' + e(x.u[2]) + '">' + e(x.u[0]) + '</button><br><span class="small muted2">' + e(x.u[2]) + '</span></td><td>' + e(roleText(x)) + '</td><td>' + C.pill(x.i.mfa, MFA_TONE[x.i.mfa]) + '</td><td>' + e(x.i.last) + '</td><td>' + C.pill(x.u[3], ST_TONE[x.u[3]]) + '</td></tr>'; }).join('') : C.emptyRow(5, 'Không có tài khoản nào khớp bộ lọc.')) + '</tbody></table></div></section>';
    var why = WF3.assignCheck(su[2], l.upick || ''), locked = /Khóa|khóa/.test(su[3]);
    var chipsR = si.roles.map(function (r) { return C.pill(Auth.ROLES[r][0], 'mute'); }).concat(si.pendingRole ? [C.pill(Auth.ROLES[si.pendingRole][0] + ' · chờ duyệt', 'warn')] : []);
    var aside = '<aside style="flex:2 1 360px;display:flex;flex-direction:column;gap:16px" aria-label="Chi tiết tài khoản">' +
      '<section class="card pad" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;align-items:center;gap:12px"><span class="avatar" style="background:var(--navy);flex-shrink:0">' + e(su[0].split(' ').slice(-2).map(function (w) { return w[0]; }).join('')) + '</span><span style="flex:1"><b>' + e(su[0]) + '</b><br><span class="small muted2">' + e(su[2]) + ' · NVINA</span></span>' + C.pill(su[3], ST_TONE[su[3]]) + '</div>' +
      (si.mfa === 'Chưa đăng ký' ? '<div class="banner bad" role="alert">Tài khoản chưa bật xác thực hai lớp. Không xuất được nhật ký, không tải được sao kê gốc cho đến khi đăng ký.</div>' : si.mfa === 'Chờ đăng ký lại' ? '<div class="banner warn">Đã đặt lại xác thực hai lớp, chờ người dùng đăng ký lại ở lần đăng nhập sau.</div>' : '') +
      '<div><span class="small muted2">Vai trò</span><div class="chips" style="margin-top:6px">' + (chipsR.length ? chipsR.join('') : C.pill('Chưa có vai trò', 'mute')) + '</div></div>' +
      (can ? '<div class="row" style="gap:8px">' + C.select('upick', [['', 'Chọn vai trò…']].concat(Object.keys(Auth.ROLES).map(function (k) { return [k, Auth.ROLES[k][0]]; })), l.upick || '', 'lg').replace('class="sel lg"', 'class="sel lg" style="flex:1" aria-label="Chọn vai trò để gán"') + '<button type="button" class="btn" data-act="assign"' + (why ? ' disabled' : '') + '>Gửi duyệt gán vai trò</button></div><span class="small" style="color:' + (why && l.upick ? 'var(--bad)' : 'var(--muted-2)') + '">' + e(why || 'Không vi phạm tách quyền. Yêu cầu sẽ vào Hàng chờ duyệt.') + '</span>' : '') + '</section>' +
      '<section class="card pad" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Phiên đăng nhập</h2>' + (can && si.sessions.length ? '<button type="button" class="btn2 sm" data-act="uact" data-arg="logoutAll">Đăng xuất mọi thiết bị</button>' : '') + '</div>' +
      (si.sessions.length ? si.sessions.map(function (s, i) { return '<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;border-top:1px solid var(--line-2);padding-top:8px"><span class="s13"><b>' + e(s.dev) + '</b><br><span class="small muted2">IP ' + e(s.ip) + ' · bắt đầu ' + e(s.start) + ' · hoạt động ' + e(s.last) + '</span></span>' + (can ? '<button type="button" class="btn2 sm red" data-act="kill" data-arg="' + i + '">Buộc đăng xuất</button>' : '') + '</div>'; }).join('') : '<span class="small muted2">Không có phiên nào đang mở.</span>') + '</section>' +
      '<section class="card pad" style="display:flex;flex-direction:column;gap:10px"><h2>Bảo mật tài khoản</h2><div class="kvg"><span>Xác thực hai lớp</span><span>' + C.pill(si.mfa, MFA_TONE[si.mfa]) + '</span><span>Đăng nhập cuối</span><span>' + e(si.last) + '</span></div>' +
      (can ? '<div class="acts"><button type="button" class="btn2 sm" data-act="uact" data-arg="reset">Đặt lại xác thực hai lớp</button><button type="button" class="btn2 sm' + (locked ? '' : ' red') + '" data-act="uact" data-arg="lock">' + (locked ? 'Mở khóa tài khoản' : 'Khóa tài khoản') + '</button></div>' : '') +
      '<span class="small muted2">Đặt lại xác thực hai lớp sẽ đăng xuất mọi thiết bị; người dùng đăng ký lại ở lần đăng nhập sau. Mọi thao tác cần lý do và được ghi Nhật ký kiểm toán.</span></section>' +
      '<section class="card pad" style="display:flex;flex-direction:column;gap:8px"><h2>Lịch sử tài khoản</h2>' + (si.log.length ? si.log.map(function (x) { return '<div class="s13" style="border-top:1px solid var(--line-2);padding-top:8px">' + e(x.what) + '<br><span class="small muted2">' + e(x.t) + ' · ' + e(x.who) + '</span></div>'; }).join('') : '<span class="small muted2">Chưa có thay đổi.</span>') + '</section></aside>';
    return kp + (can ? '' : '<div class="banner warn">' + e(Auth.roleName()) + ' chỉ xem. Quản lý tài khoản cần iam:manage.</div>') + '<div class="row stretch">' + table + aside + '</div>';
  }
  Screens.PhanQuyen = {
    init: function () { var l = prevPQ.init(); l.tab = 'users'; l.ufl = 'all'; l.uq = ''; l.usel = 'nam.vu@nvina.vn'; l.upick = ''; return l; },
    render: function (ctx) {
      var l = ctx.l, d = ctx.d;
      if (l.tab === 'roles') return prevPQ.render(ctx).replace(/<div class="tabs" role="tablist" aria-label="Phân quyền">[\s\S]*?<\/div>/, tabsHtml(l, d));
      return '<div class="page">' + C.header('Quản trị hệ thống › Người dùng & phân quyền', 'Người dùng & phân quyền', 'SCR-25 · UC-IA-01 · iam:manage', 'Vai trò là tập hợp quyền. Mỗi quyền ghi rõ khi nào nút hiện ra. Sửa vai trò phải qua duyệt.', WF3.canManage() ? '<button type="button" class="btn" data-act="newUser">Tạo tài khoản</button>' : '') +
        C.toastHtml(ctx.ui.toast) + tabsHtml(l, d) + usersTab(ctx) + '</div>';
    },
    act: Object.assign({}, prevPQ.act, {
      ufl: function (v) { App.local().ufl = v; App.render(); },
      upick: function (em) { var l = App.local(); l.usel = em; l.upick = ''; App.render(); },
      assign: function () { var l = App.local(), res = WF3.requestAssign(l.usel, l.upick); if (res.ok) l.upick = ''; App.result(res); },
      kill: function (i) { App.result(WF3.userAct(App.local().usel, 'kill', i)); },
      uact: function (a) {
        var em = App.local().usel, u = Store.get().users.filter(function (x) { return x[2] === em; })[0], locked = /Khóa|khóa/.test(u[3]);
        var M = { reset: ['Đặt lại xác thực hai lớp cho ' + u[0] + '?', 'Mọi phiên đăng nhập của người này sẽ bị đăng xuất. Lần đăng nhập sau phải đăng ký lại ứng dụng xác thực.', 'Đặt lại'],
          lock: [(locked ? 'Mở khóa tài khoản ' : 'Khóa tài khoản ') + u[0] + '?', locked ? 'Người dùng đăng nhập lại được với vai trò hiện có.' : 'Người dùng bị đăng xuất ngay và không đăng nhập được. Các yêu cầu họ đang tạo vẫn giữ nguyên trong Hàng chờ duyệt.', locked ? 'Mở khóa' : 'Khóa tài khoản'],
          logoutAll: ['Đăng xuất mọi thiết bị của ' + u[0] + '?', 'Mọi phiên đang mở bị đóng ngay. Người dùng có thể đăng nhập lại.', 'Đăng xuất tất cả'] }[a];
        App.openModal({ title: M[0], warn: M[1], ok: M[2], danger: a !== 'lock' || !locked, onOk: function (r) { return WF3.userAct(em, a, r); } });
      },
      newUser: function () {
        App.ui.modal = { name: '', email: '', role: 'ktv', errors: {}, html: function () {
          var m = App.ui.modal, er = m.errors || {};
          var f = function (k, label, type, ph) { return '<label class="fld">' + label + '<input class="inp lg' + (er[k] ? ' err' : '') + '" id="f-nu-' + k + '" type="' + type + '" data-model="modal.' + k + '" value="' + e(m[k]) + '"' + (ph ? ' placeholder="' + ph + '"' : '') + '>' + (er[k] ? '<span class="fhelp bad">' + e(er[k]) + '</span>' : '') + '</label>'; };
          return '<div class="overlay" data-act="modalBackdrop"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="nu-h"><h2 id="nu-h">Tạo tài khoản</h2>' + f('name', 'Họ tên', 'text') + f('email', 'Email công ty', 'email', 'ten@nvina.vn') +
            '<label class="fld">Vai trò ban đầu' + C.select('modal.role', Object.keys(Auth.ROLES).map(function (k) { return [k, Auth.ROLES[k][0]]; }), m.role, 'lg') + '</label>' +
            '<div class="note">Tài khoản ở trạng thái Chờ duyệt cho đến khi người có quyền duyệt. Lần đăng nhập đầu bắt buộc đăng ký xác thực hai lớp.</div>' + (m.error ? '<div class="banner bad">' + e(m.error) + '</div>' : '') +
            '<div class="btns"><button type="button" class="btn2" data-act="modalClose">Hủy</button><button type="button" class="btn" data-act="modalOk">Gửi duyệt tạo tài khoản</button></div></div></div>';
        }, onOk: function (r, m) { var res = WF3.createUser(m); m.errors = res.errors || {}; if (res.ok) App.local().usel = m.email.trim().toLowerCase(); return res; } };
        App.render(); setTimeout(function () { var x = document.getElementById('f-nu-name'); if (x) x.focus(); }, 0);
      }
    })
  };
  /* select trong modal (vai trò ban đầu) */
  Screens.PhanQuyen.act.exOpt = GLOBAL_ACTS.exOpt;

  /* Đăng nhập: báo đăng ký xác thực hai lớp khi cần */
  if (Screens.DangNhap) {
    var baseLogin = Screens.DangNhap.render;
    Screens.DangNhap.render = function (ctx) {
      var h = baseLogin(ctx);
      if (ctx.l.step === 2 && WF3.needEnroll(ctx.l.email)) h = h.replace('<label class="fld">Mã xác thực', '<div class="banner warn">Tài khoản chưa có ứng dụng xác thực. Quét mã QR bằng ứng dụng xác thực rồi nhập mã 6 số để đăng ký.</div><div style="width:120px;height:120px;margin:0 auto;background:repeating-conic-gradient(var(--navy) 0 25%,#fff 0 50%) 0 0/20px 20px;border:6px solid #fff;outline:1px solid var(--line)" role="img" aria-label="Mã QR đăng ký (minh họa)"></div><label class="fld">Mã xác thực');
      return h;
    };
  }
})();
