/* UI: SCR-09 Sổ cái, SCR-10 Đối soát nhà cung cấp, SCR-11 Nhập sao kê, SCR-14 Chốt kỳ */
(function () {
  var e = U.esc;
  function goWith(route, patch) { var l = App.local(route); Object.keys(patch).forEach(function (k) { l[k] = patch[k]; }); App.go(route); }

  /* ---------- SCR-09 Sổ cái ---------- */
  var ACC = ['USER_AVAILABLE', 'PROVIDER_CLEARING', 'FEE_REVENUE', 'SUSPENSE', 'BANK_TRUST'];
  function ledgerRows(d, l) {
    return d.ledger.filter(function (x) { return (!l.acc || x.acc === l.acc) && (!l.type || x.type === l.type) && U.includes(x.id + ' ' + x.src, l.q); });
  }
  function srcLink(src) {
    if (/^TXN-/.test(src)) return '<button type="button" class="linkbtn mono" data-act="src" data-arg="' + e(src) + '">' + e(src) + '</button>';
    var r = /^PO-/.test(src) ? 'ChiTien' : (/^SUS-/.test(src) ? 'TienTreo' : (/^ORD-/.test(src) ? 'ThuTien' : (/^MOMO|^VCB/.test(src) ? 'DoiSoat' : '')));
    return r && Auth.canSee(r) ? '<a class="mono" href="#/' + r + '">' + e(src) + '</a>' : '<span class="mono">' + e(src) + '</span>';
  }
  function renderSoCai(ctx) {
    var d = ctx.d, l = ctx.l, rows = ledgerRows(d, l);
    var dr = d.ledger.reduce(function (s, x) { return s + x.dr; }, 0), cr = d.ledger.reduce(function (s, x) { return s + x.cr; }, 0);
    var groups = {}; d.ledger.forEach(function (x) { groups[x.id.replace(/-\d+$/, '')] = 1; });
    var pdr = rows.reduce(function (s, x) { return s + x.dr; }, 0), pcr = rows.reduce(function (s, x) { return s + x.cr; }, 0);
    var tone = { Thu: 'ok', Chi: 'warn', Hoàn: 'warn', 'Điều chỉnh': 'info', Đảo: 'violet' };
    var banner = '<div class="banner ' + (dr === cr ? 'ok' : 'bad') + '" role="status"><b>' + (dr === cr ? 'Bút toán cân' : 'Sổ lệch') + '</b><span>Tổng Nợ = Tổng Có = ' + U.vnd(dr) + ' trong ngày ' + U.TODAY + ' · ' + Object.keys(groups).length + ' nhóm bút toán mẫu</span></div>';
    var filt = '<section class="card"><div class="filters"><label class="fld sm">Mã giao dịch nguồn' + C.input('q', l.q, { ph: 'TXN-… / PO-… / SUS-…', live: true }) + '</label>' +
      '<label class="fld sm">Ngày' + C.select('day', [['d', U.TODAY]], 'd') + '</label>' +
      '<label class="fld sm">Tài khoản' + C.select('acc', [['', 'Tất cả']].concat(ACC), l.acc) + '</label><label class="fld sm">Loại' + C.select('type', [['', 'Tất cả'], 'Thu', 'Chi', 'Hoàn', 'Điều chỉnh', 'Đảo'], l.type) + '</label>' +
      '<button type="button" class="btn2" data-act="clear">Xóa lọc</button></div></section>';
    var table = '<section class="card"><div class="scroll"><table class="t"><thead><tr><th scope="col">Bút toán</th><th scope="col">Thời gian</th><th scope="col">Loại</th><th scope="col">Tài khoản</th><th class="num" scope="col">Nợ</th><th class="num" scope="col">Có</th><th class="num" scope="col">Số dư trước</th><th class="num" scope="col">Số dư sau</th><th scope="col">Giao dịch nguồn</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) { return '<tr' + (x.g ? ' style="background:#FAFBFD"' : '') + '><td class="mono">' + x.id + '</td><td>' + x.time + '</td><td>' + C.pill(x.type, tone[x.type]) + '</td><td class="mono">' + x.acc + '</td><td class="num">' + (x.dr ? U.nf(x.dr) : '') + '</td><td class="num">' + (x.cr ? U.nf(x.cr) : '') + '</td><td class="num">' + U.nf(x.b0) + '</td><td class="num">' + U.nf(x.b1) + '</td><td>' + srcLink(x.src) + '</td></tr>'; }).join('') +
        '<tr class="total"><td colspan="4">Tổng trang</td><td class="num">' + U.nf(pdr) + '</td><td class="num">' + U.nf(pcr) + '</td><td colspan="3">' + (pdr === pcr ? C.pill('✓ Cân', 'ok') : C.pill('Trang đang lọc một phần bút toán', 'mute')) + '</td></tr>' : C.emptyRow(9, 'Không có bút toán khớp bộ lọc.')) +
      '</tbody></table></div><p class="foot">Bút toán mới xuất hiện ở đây khi lệnh chi, hoàn tiền, gán tiền treo hoặc điều chỉnh được duyệt đủ cấp ở Hàng chờ duyệt.</p></section>';
    return '<div class="page">' + C.header('Kế toán & đối soát › Sổ cái', 'Sổ cái (Ledger)', 'SCR-09 · UC-LG-01 · ledger:view', 'Chỉ Core ghi, không sửa, không xóa. Ghi nhầm thì lập bút toán điều chỉnh hoặc đảo.',
      '<button type="button" class="btn2" data-act="export">Xuất sổ (ledger:export)</button>') + C.toastHtml(ctx.ui.toast) + banner + filt + table + '</div>';
  }
  Screens.SoCai = {
    init: function () { return { acc: '', type: '', q: '' }; },
    render: renderSoCai,
    act: {
      clear: function () { var l = App.local(); l.acc = ''; l.type = ''; l.q = ''; App.render(); },
      src: function (id) { goWith('TraCuu', { sel: id, q: '', st: '', prov: '', ch: '' }); },
      export: function () {
        var has = Store.get().tempGrants.some(function (g) { return g.perm === 'ledger:export' && g.who.indexOf(Auth.userName()) === 0; });
        if (!has && Auth.role() !== 'ktt' && Auth.role() !== 'cfo') return App.result({ ok: false, msg: 'Cần quyền ledger:export. ' + Auth.roleName() + ' chưa được cấp.' });
        var rows = ledgerRows(Store.get(), App.local());
        U.downloadCsv('so-cai.csv', ['Bút toán', 'Thời gian', 'Loại', 'Tài khoản', 'Nợ', 'Có', 'Số dư trước', 'Số dư sau', 'Giao dịch nguồn'], rows.map(function (x) { return [x.id, x.time, x.type, x.acc, x.dr, x.cr, x.b0, x.b1, x.src]; }));
        Store.commit(function (d) { Store.audit(d, Auth.whoLong(), 'Xuất sổ cái', rows.length + ' dòng'); });
        App.result({ ok: true, msg: 'Đã xuất ' + rows.length + ' bút toán.' });
      }
    }
  };

  /* ---------- SCR-10 Đối soát nhà cung cấp ---------- */
  function renderDoiSoat(ctx) {
    var d = ctx.d, l = ctx.l, r = ctx.role;
    var rows = d.recon.filter(function (x) { return !l.p || x.p.indexOf(l.p) === 0; });
    var t = d.recon.reduce(function (a, x) { a.t += x.t; a.ok += x.ok; a.diff += x.diff; a.miss += x.miss; a.extra += x.extra; a.unk += x.unk; return a; }, { t: 0, ok: 0, diff: 0, miss: 0, extra: 0, unk: 0 });
    var k = function (label, n, sub, col) { return '<div class="kpi"><span class="l"><span class="dot8" style="background:var(--' + col + ')"></span>' + label + '</span><span class="v">' + U.nf(n) + '</span><span class="n">' + sub + '</span></div>'; };
    var kpis = '<section aria-label="Kết quả khớp" class="grid-k">' + k('Khớp', t.ok, (Math.round(t.ok / t.t * 1000) / 10 + '').replace('.', ',') + '% số dòng', 'ok') + k('Lệch', t.diff, 'Số tiền hoặc phí khác', 'bad') + k('Thiếu', t.miss, 'Sổ có, nhà cung cấp chưa có', 'warn') + k('Thừa', t.extra, 'Vào tiền treo nếu có', 'info') + k('Chưa xác định', t.unk, 'Thiếu dữ liệu kết luận', 'violet') + '</section>';
    var day = '<section class="card"><div class="chead"><h2>Theo ngày và nhà cung cấp</h2><span class="small muted2">Ngày chỉ duyệt được khi không còn mục mở, hoặc có lý do và người chịu trách nhiệm</span></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Ngày</th><th scope="col">Nhà cung cấp</th><th class="num" scope="col">Tổng dòng</th><th class="num" scope="col">Khớp</th><th class="num" scope="col">Lệch</th><th class="num" scope="col">Thiếu</th><th class="num" scope="col">Thừa</th><th class="num" scope="col">Chưa xác định</th><th scope="col">Trạng thái</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) {
        var open = x.diff + x.miss + x.extra + x.unk;
        var btn = x.st === 'Chờ duyệt' && !open ? (Auth.can('recon:approve') && x.importedBy !== r ? '<button type="button" class="btn xs" data-act="approve" data-arg="' + e(x.p) + '">Duyệt kết quả</button>' : '<span class="small muted2">' + (x.importedBy === r ? 'Lô do bạn nhập' : 'Chờ Kế toán trưởng') + '</span>') : '';
        return '<tr><td>01/12/2026</td><td>' + e(x.p) + '</td><td class="num">' + U.nf(x.t) + '</td><td class="num">' + U.nf(x.ok) + '</td><td class="num">' + x.diff + '</td><td class="num">' + x.miss + '</td><td class="num">' + x.extra + '</td><td class="num">' + x.unk + '</td><td>' + C.pill(x.st, x.tone) + '</td><td>' + btn + '</td></tr>';
      }).join('') : C.emptyRow(10)) + '</tbody></table></div></section>';
    var items = d.reconItems;
    var it = '<section class="card"><div class="chead"><div><h2>Dòng chênh lệch · MoMo, Bank API</h2><span class="small muted2">Chênh = Số sổ − Số nhà cung cấp</span></div>' + (Auth.canSee('ChenhLech') ? '<a class="btn sm" href="#/ChenhLech">Xử lý chênh lệch</a>' : '') + '</div><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã tham chiếu</th><th scope="col">Loại</th><th class="num" scope="col">Số sổ</th><th class="num" scope="col">Số nhà cung cấp</th><th class="num" scope="col">Chênh</th><th scope="col">Gợi ý xử lý</th></tr></thead><tbody>' +
      items.map(function (i) {
        var apr = i.apr ? d.approvals.filter(function (a) { return a.id === i.apr; })[0] : null;
        var hint = i.done ? C.pill(i.hint, 'ok') : e(i.hint) + (apr && apr.status === 'PENDING' ? ' · <a href="#/HangChoDuyet">' + apr.id + ' chờ duyệt</a>' : '');
        return '<tr' + (i.done ? ' style="opacity:.6"' : '') + '><td class="mono">' + i.ref + '</td><td>' + C.pill(i.type, i.tone) + '</td><td class="num">' + U.nf(i.l) + '</td><td class="num">' + (i.p == null ? '—' : U.nf(i.p)) + '</td><td class="num">' + U.nf(i.l - (i.p || 0)) + '</td><td>' + hint + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
    return '<div class="page">' + C.header('Kế toán & đối soát › Đối soát nhà cung cấp', 'Đối soát nhà cung cấp', 'SCR-10 · UC-RC-01 · recon:approve', '',
      '<label class="fld sm">Ngày' + C.select('day', [['d', '01/12/2026']], 'd') + '</label>' + C.select('p', [['', 'Mọi nhà cung cấp'], 'VNPay', 'MoMo', 'Bank API', 'ZaloPay'], l.p)) + C.toastHtml(ctx.ui.toast) + kpis + day + it + '</div>';
  }
  Screens.DoiSoat = {
    init: function () { return { p: '' }; },
    render: renderDoiSoat,
    act: { approve: function (p) { App.result(WF.approveRecon(p)); } }
  };

  /* ---------- SCR-11 Nhập sao kê ---------- */
  var PREVIEW = [['01/12', 'FT26335A001', 'ORD88102 CAM DO HN', '****1123', 0, 2450000], ['01/12', 'FT26335A002', 'VNPAY SETTLEMENT 30/11', '****0098', 0, 418226000], ['01/12', 'FT26335A003', 'CHI HO PO-20261130-015', '****4417', 120000000, 0], ['01/12', 'FT26335A004', 'NAP TIEN', '****7730', 0, 1000000], ['01/12', 'FT26335A005', 'PHI QLTK THANG 11', '—', 22000, 0]];
  function renderSaoKe(ctx) {
    var d = ctx.d, l = ctx.l, sc = WF.SCEN[l.sc], can = Auth.can('statement:import');
    var already = !sc.error && d.importedFiles.indexOf(sc.hash) > -1 && !l.done;
    var errOpen = sc.error === 'STMT_OPENING_MISMATCH', errDup = sc.error === 'STMT_DUPLICATE_FILE' || already, blocked = errOpen || errDup;
    var seg = '<div class="seg" role="group" aria-label="Kịch bản thử">' + ['File đúng', 'Lệch số dư', 'File đã nhập'].map(function (n, i) { return '<button type="button" class="' + (l.sc === i ? 'on' : '') + '" aria-pressed="' + (l.sc === i) + '" data-act="sc" data-arg="' + i + '">' + n + '</button>'; }).join('') + '</div>';
    var cur = l.done ? 4 : 2;
    var steps = '<ol class="card pad" aria-label="Quy trình 5 bước" style="list-style:none;margin:0;display:flex;gap:8px;flex-wrap:wrap">' + ['Chọn tài khoản', 'Tải file gốc', 'Xem trước & kiểm tra', 'Xác nhận nhập', 'Xử lý chênh lệch'].map(function (n, i) {
      var done = i < cur, on = i === cur;
      return '<li style="flex:1 1 150px;display:flex;align-items:center;gap:8px"' + (on ? ' aria-current="step"' : '') + '><span class="cdot" style="' + (done ? 'background:var(--ok);color:#fff' : on ? 'background:var(--navy);color:#fff' : 'background:#E2E8F0;color:var(--muted)') + '">' + (done ? '✓' : i + 1) + '</span><span class="s13" style="' + (on ? 'font-weight:600' : done ? '' : 'color:var(--muted-2)') + '">' + (i === 4 && l.done ? '<a href="#/ChenhLech">' + n + '</a>' : n) + '</span></li>';
    }).join('') + '</ol>';
    var file = l.file || sc.file;
    var left = '<section class="card pad" style="flex:3 1 520px;display:flex;flex-direction:column;gap:14px"><div class="row" style="align-items:flex-end"><label class="fld" style="flex:1 1 260px">Tài khoản ngân hàng<select class="sel lg"><option>BANK_TRUST · Vietcombank ****8821</option><option>Techcombank ****1290</option></select></label>' +
      '<div style="flex:1 1 260px;display:flex;align-items:center;gap:10px;border:1px dashed var(--input);border-radius:10px;padding:10px 12px"><span style="flex:1;min-width:0"><b class="s13">' + e(file) + '</b><br><span class="small muted2 mono">SHA-256 ' + sc.hash + '</span></span><label class="btn2 sm" style="cursor:pointer">Chọn file<input type="file" accept=".xlsx,.xls,.csv" data-act-change="file" class="sr"></label></div></div>' +
      '<div><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px"><h2>Xem trước 5 trong 428 dòng</h2><span class="small muted2">Số TK người chuyển chỉ hiện 4 số cuối</span></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Ngày</th><th scope="col">Mã GD ngân hàng</th><th scope="col">Nội dung</th><th scope="col">TK đối ứng</th><th class="num" scope="col">Nợ</th><th class="num" scope="col">Có</th></tr></thead><tbody>' +
      PREVIEW.map(function (p) { return '<tr><td>' + p[0] + '</td><td class="mono">' + p[1] + '</td><td class="mono">' + p[2] + '</td><td class="mono">' + p[3] + '</td><td class="num">' + (p[4] ? U.nf(p[4]) : '') + '</td><td class="num">' + (p[5] ? U.nf(p[5]) : '') + '</td></tr>'; }).join('') + '</tbody></table></div></div></section>';
    var checks = [[!errDup, 'Không trùng file', errDup ? 'Trùng mã băm với lô ngày 01/12 08:05' : 'Mã băm chưa từng nhập'], [!errOpen, 'Số dư đầu kỳ', errOpen ? 'Đầu kỳ 4.812.400.000 ≠ cuối kỳ file trước 4.829.200.000' : 'Bằng số dư cuối file 30/11'], [true, 'Số dư cuối kỳ', 'Đầu + Có − Nợ = Cuối'], [true, 'Không hở ngày', 'Liền ngay sau 30/11/2026']];
    var right = '<aside style="flex:2 1 300px;display:flex;flex-direction:column;gap:16px"><section class="card pad" style="display:flex;flex-direction:column;gap:12px"><h2>Kiểm tra file</h2>' + checks.map(function (c) { return C.checkRow(c[0], c[1], c[2]); }).join('') +
      (blocked ? '<div class="banner bad" role="alert">' + (errOpen ? 'STMT_OPENING_MISMATCH' : 'STMT_DUPLICATE_FILE') + ' · Chặn toàn file, không nhập một phần.</div>' : '') +
      (l.done ? '<div class="banner ok">Đã nhập. 9 lệch phí đã chuyển sang <a href="#/ChenhLech">Chênh lệch sao kê</a>.</div>' : '') +
      '<button type="button" class="btn" data-act="confirm"' + (!can || blocked || l.done ? ' disabled' : '') + '>Xác nhận nhập</button>' + (can ? '' : '<span class="small muted2">Chỉ Đối soát viên nhập sao kê (statement:import).</span>') + '</section>' +
      '<section class="card pad" style="display:flex;flex-direction:column;gap:10px"><h2>Kết quả tự khớp (dự kiến)</h2><div class="kv2"><span>Khớp order / lô</span><span>419</span><span>Lệch phí (FEE_DIFF)</span><span>9</span><span>Chỉ có ở ngân hàng → tiền treo</span><span>0</span></div><span class="small muted2">Sao kê không tự sinh bút toán. Ngoại lệ chuyển sang Chênh lệch sao kê.</span></section></aside>';
    var hist = '<section class="card"><div class="chead"><h2>Lịch sử nhập</h2></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Ngày nhập</th><th scope="col">Tài khoản</th><th scope="col">Khoảng ngày</th><th class="num" scope="col">Số dòng</th><th scope="col">Người nhập</th><th scope="col">Số dư</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
      d.statements.map(function (s) { return '<tr' + (s.mine ? ' class="sel"' : '') + '><td>' + s.at + '</td><td>' + s.acc + '</td><td>' + s.range + '</td><td class="num">' + s.lines + '</td><td>' + e(s.by) + '</td><td>' + C.pill(s.bal) + '</td><td>' + C.pill(s.st, s.tone) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    return '<div class="page">' + C.header('Kế toán & đối soát › Nhập sao kê ngân hàng', 'Nhập sao kê ngân hàng', 'SCR-11 · UC-ST-01 · statement:import', '', seg) + C.toastHtml(ctx.ui.toast) + steps + '<div class="row stretch">' + left + right + '</div>' + hist + '</div>';
  }
  Screens.NhapSaoKe = {
    init: function () { return { sc: 0, done: false, file: '' }; },
    render: renderSaoKe,
    act: {
      sc: function (v) { var l = App.local(); l.sc = +v; l.done = false; l.file = ''; App.render(); },
      confirm: function () { var l = App.local(), res = WF.importStatement(l.sc); if (res.ok) l.done = true; App.result(res); }
    },
    change: { file: function (el) { var f = el.files && el.files[0]; if (f) { var l = App.local(); l.file = f.name; App.toast('Đã chọn ' + f.name + '. Bản demo kiểm tra theo kịch bản đang chọn.', 'info'); App.render(); } } }
  };

  /* ---------- SCR-14 Chốt kỳ ---------- */
  var PST = { DRAFT: ['Nháp', 'Kế toán viên lập'], PENDING: ['Chờ duyệt', 'Kế toán trưởng'], LOCKED: ['Đã khóa', 'Hệ thống khóa'], REOPEN: ['Đề nghị mở lại', 'CFO duyệt'] };
  function renderChotKy(ctx) {
    var d = ctx.d, l = ctx.l, p = d.period, b = WF.blockers(), r = ctx.role, st = p.status, blk = b.count, passed = 6 - blk, n = p.name;
    var order = ['DRAFT', 'PENDING', 'LOCKED', 'REOPEN'], idx = order.indexOf(st);
    var steps = '<ol aria-label="Các bước của kỳ" style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">' + order.map(function (k, i) {
      var done = i < idx, cur = i === idx, opt = k === 'REOPEN' && !cur;
      return '<li' + (cur ? ' aria-current="step"' : '') + ' style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;background:' + (cur ? 'var(--navy)' : done ? 'var(--ok-bg)' : '#F8FAFC') + ';color:' + (cur ? '#fff' : done ? 'var(--ok)' : 'var(--muted-2)') + ';border:1px ' + (opt ? 'dashed var(--input)' : 'solid ' + (cur ? 'var(--navy)' : done ? '#A7F3D0' : 'var(--line)')) + '"><span class="cdot" style="background:' + (cur ? 'var(--teal)' : done ? 'var(--ok)' : '#E2E8F0') + ';color:' + (cur || done ? '#fff' : 'var(--muted)') + '">' + (done ? '✓' : i + 1) + '</span><span><b class="s13">' + PST[k][0] + '</b><br><span class="small" style="opacity:.85">' + (opt ? 'Chỉ khi cần' : PST[k][1]) + '</span></span></li>';
    }).join('') + '</ol>';
    var desc = { DRAFT: 'Kỳ đang mở. Kế toán viên gửi duyệt khi đủ 6 điều kiện; Kế toán trưởng duyệt thì hệ thống khóa kỳ. Bị từ chối thì về Nháp kèm lý do.',
      PENDING: 'Kế toán viên đã gửi duyệt lúc ' + p.at + '. Yêu cầu ' + p.apr + ' đang nằm trong Hàng chờ duyệt của Kế toán trưởng.',
      LOCKED: 'Kỳ ' + n + ' đã khóa, không ghi thêm bút toán. Báo cáo kỳ trở thành bản chính thức.',
      REOPEN: 'Kế toán trưởng đã đề nghị mở lại kỳ. Kỳ vẫn khóa cho đến khi CFO duyệt.' }[st];
    var acts = [], hint = '', hintBad = false, A = function (label, cls, act, dis) { acts.push('<button type="button" class="' + cls + '" data-act="' + act + '"' + (dis ? ' disabled' : '') + '>' + label + '</button>'); };
    if (st === 'DRAFT') {
      if (Auth.can('period:create')) { A('Gửi duyệt kỳ', 'btn', 'submit', blk > 0); hint = blk ? 'Chưa thể gửi duyệt: còn ' + blk + ' điều kiện chặn (' + passed + '/6 đạt).' : 'Đủ 6/6 điều kiện. Gửi duyệt sẽ chuyển kỳ sang Chờ duyệt.'; hintBad = blk > 0; }
      else if (Auth.can('period:approve')) hint = blk ? 'Kế toán viên chưa gửi duyệt vì còn ' + blk + ' điều kiện chặn. Chưa tới bước của bạn.' : 'Đủ điều kiện. Đang chờ Kế toán viên gửi duyệt.';
      else hint = Auth.roleName() + ' chỉ xem kỳ này.';
    } else if (st === 'PENDING') {
      if (Auth.can('period:approve')) { A('Duyệt và khóa kỳ', 'btn', 'approve'); A('Từ chối', 'btn2 red', 'reject'); hint = 'Duyệt sẽ khóa kỳ. Cần xác nhận ở bước tiếp theo.'; }
      else if (Auth.can('period:create')) { A('Rút lại về Nháp', 'btn2', 'withdraw'); hint = 'Đã gửi lúc ' + p.at + '. Đang chờ Kế toán trưởng.'; }
      else hint = 'Đang chờ Kế toán trưởng duyệt.';
    } else if (st === 'LOCKED') {
      if (Auth.can('period:reopen.request')) { A('Đề nghị mở lại kỳ', 'btn2', 'reopen'); hint = 'Cần lý do. CFO sẽ duyệt.'; }
      else hint = 'Kỳ đã khóa. Chỉ Kế toán trưởng được đề nghị mở lại.';
    } else if (st === 'REOPEN') {
      if (Auth.can('period:reopen.approve')) { A('Duyệt mở lại', 'btn', 'reopenOk'); A('Từ chối', 'btn2 red', 'reopenNo'); hint = 'Duyệt sẽ đưa kỳ về Nháp để Kế toán viên ghi bổ sung.'; }
      else hint = 'Đang chờ Giám đốc tài chính duyệt đề nghị mở lại.';
    }
    var stCard = '<section class="card pad" aria-labelledby="st-h" style="flex:3 1 520px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h2 id="st-h">Trạng thái kỳ</h2><span class="small muted">Bạn đang xem với vai trò <b>' + e(Auth.roleName()) + '</b></span></div>' + steps +
      '<p class="s13 muted" style="margin:0">' + e(desc) + '</p><div class="acts">' + acts.join('') + '<span class="s13" style="flex-basis:100%;' + (hintBad ? 'color:var(--bad);font-weight:500' : 'color:var(--muted)') + '">' + e(hint) + '</span></div></section>';
    var c = function (t, ok, href, cta) { return '<div style="display:flex;align-items:center;gap:10px"><span class="cdot ' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓' : '!') + '</span><span class="s13" style="flex:1' + (ok ? '' : ';font-weight:500') + '">' + e(t) + '</span>' + (ok ? C.pill('Đạt', 'ok') : (Auth.canSee(href) ? '<a class="small" href="#/' + href + '">' + cta + ' →</a>' : '')) + '</div>'; };
    var conds = '<section class="card pad" style="flex:2 1 340px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Điều kiện chốt</h2>' + C.pill(passed + '/6 đạt', passed === 6 ? 'ok' : 'bad') + '</div>' +
      c('Đã nhập đủ sao kê mọi ngày trong kỳ', true) + c('Đối soát nhà cung cấp đã duyệt hết', true) + c(b.ledger ? 'Sổ cái cân (Nợ = Có)' : 'Sổ cái không cân', b.ledger, 'SoCai', 'Xem sổ') +
      c(b.trust ? 'Số dư ngân hàng đủ bảo chứng tiền người dùng' : 'Số dư ngân hàng không đủ bảo chứng', b.trust, 'SoCai', 'Xem số dư') +
      c(b.diffs ? 'Còn ' + b.diffs + ' chênh lệch mở' : 'Không còn chênh lệch mở', !b.diffs, 'ChenhLech', 'Xử lý') + c(b.pending ? 'Còn ' + b.pending + ' yêu cầu chờ duyệt' : 'Không còn yêu cầu chờ duyệt', !b.pending, 'HangChoDuyet', 'Mở hàng chờ') + '</section>';
    var AC = d.accounts, sgn = function (n) { return (n >= 0 ? '+' : '−') + U.nf(Math.abs(n)); };
    var bals = '<section class="card" style="flex:3 1 520px"><div class="chead"><h2>Số dư theo tài khoản</h2><span class="small muted2">đơn vị: ₫</span></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Tài khoản</th><th class="num" scope="col">Đầu kỳ</th><th class="num" scope="col">Cuối kỳ</th><th class="num" scope="col">Thay đổi</th></tr></thead><tbody>' +
      ['USER_AVAILABLE', 'SUSPENSE', 'BANK_TRUST', 'FEE_REVENUE'].map(function (k) { return '<tr><td class="mono">' + k + '</td><td class="num">' + U.nf(AC[k][0]) + '</td><td class="num">' + U.nf(AC[k][1]) + '</td><td class="num">' + sgn(AC[k][1] - AC[k][0]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="banner ' + (b.trust ? 'ok' : 'bad') + '" style="margin:0 18px 18px"><b>' + (b.trust ? '✓ Bảo chứng đạt' : '✕ Thiếu bảo chứng') + '</b><span class="mono small">BANK_TRUST ' + U.nf(AC.BANK_TRUST[1]) + (b.trust ? ' ≥ ' : ' < ') + 'USER_AVAILABLE ' + U.nf(AC.USER_AVAILABLE[1]) + ' + SUSPENSE ' + U.nf(AC.SUSPENSE[1]) + '</span></div></section>';
    var who = '<section class="card pad" style="flex:2 1 340px;display:flex;flex-direction:column;gap:12px"><h2>Ai làm gì (tổ chức NVINA)</h2><div class="kvg"><span>Lập, gửi duyệt</span><span>Kế toán viên · period:create</span><span>Duyệt, khóa kỳ</span><span>Kế toán trưởng · period:approve (1 cấp, mẫu)</span><span>Đề nghị mở lại</span><span>Kế toán trưởng, bắt buộc lý do</span><span>Duyệt mở lại</span><span>Giám đốc tài chính</span></div><span class="small muted2">Người lập không tự duyệt kỳ mình lập. Mọi yêu cầu duyệt kỳ cũng hiện trong Hàng chờ duyệt.</span></section>';
    var openDiffs = d.diffs.filter(function (x) { return x.open; }), g = {};
    openDiffs.forEach(function (x) { var k = g[x.src] || (g[x.src] = { n: 0, v: 0, from: x.from, age: 0 }); k.n++; k.v += x.amount; k.age = Math.max(k.age, x.age); });
    var dt = openDiffs.length ? '<section class="card"><div class="chead"><h2>Chênh lệch còn mở</h2>' + (Auth.canSee('ChenhLech') ? '<a class="small" href="#/ChenhLech">Xử lý chênh lệch →</a>' : '') + '</div><div class="scroll"><table class="t"><thead><tr><th scope="col">Nguồn</th><th scope="col">Loại</th><th class="num" scope="col">Số mục</th><th class="num" scope="col">Giá trị (₫)</th><th scope="col">Mở từ</th><th class="num" scope="col">Tuổi</th><th scope="col">Cấp xử lý</th></tr></thead><tbody>' +
      Object.keys(g).map(function (k) { var x = g[k]; return '<tr><td>' + e(k) + '</td><td>' + (/^Sao kê/.test(k) ? 'Sao kê ngân hàng' : 'Đối soát nhà cung cấp') + '</td><td class="num">' + x.n + '</td><td class="num">' + U.nf(x.v) + '</td><td>' + x.from + '</td><td class="num">' + x.age + ' ngày</td><td>' + (x.age > 5 ? C.pill('Quá 5 ngày · CFO', 'bad') : x.age > 2 ? C.pill('Quá 2 ngày · Kế toán trưởng', 'warn') : C.pill('Đang xử lý', 'info')) + '</td></tr>'; }).join('') +
      '<tr class="total"><td colspan="2">Tổng</td><td class="num">' + openDiffs.length + '</td><td class="num">' + U.nf(openDiffs.reduce(function (s, x) { return s + x.amount; }, 0)) + '</td><td colspan="3"></td></tr></tbody></table></div></section>' : '';
    var log = '<section class="card"><div class="chead"><h2>Lịch sử kỳ</h2><span class="small muted2">Chỉ thêm, không sửa, không xóa</span></div><div style="padding:0 18px 14px;display:flex;flex-direction:column;gap:10px">' +
      d.periodLog.map(function (x) { return '<div style="display:flex;gap:14px;font-size:13px;border-top:1px solid var(--line-2);padding-top:10px"><span class="muted2" style="white-space:nowrap">' + x.t + '</span><span><b>' + e(x.who) + '</b>: ' + e(x.what) + (x.m ? '<br><span class="small muted2">' + e(x.m) + '</span>' : '') + '</span></div>'; }).join('') + '</div></section>';
    return '<div class="page">' + C.header('Kế toán & đối soát › Chốt kỳ', 'Chốt kỳ ' + n, 'SCR-14 · period:create · period:approve · period:reopen', 'Khóa sổ khi đủ 6 điều kiện. Kỳ đã khóa không ghi thêm; sai sót sau đó ghi vào kỳ đang mở.') + C.toastHtml(ctx.ui.toast) +
      '<div class="row stretch">' + stCard + conds + '</div><div class="row stretch">' + bals + who + '</div>' + dt + log + '</div>';
  }
  function approveDialog() {
    var d = Store.get(), p = d.period, m = App.ui.modal;
    return '<div class="overlay" data-act="modalBackdrop"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="ap-h"><h2 id="ap-h">Duyệt và khóa kỳ ' + p.name + '</h2>' +
      '<div class="kv2"><span>Người lập</span><span>' + Auth.userName('ktv') + ' · Kế toán viên</span><span>Gửi duyệt lúc</span><span>' + e(p.at) + '</span><span>Điều kiện</span><span>' + (6 - WF.blockers().count) + '/6 đạt</span></div>' +
      '<div class="note warn">Kỳ đã khóa không ghi thêm. Muốn mở lại phải có lý do, Kế toán trưởng đề nghị và CFO duyệt.</div>' +
      '<label class="s13" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="f-confirm" data-model="modal.confirmed" data-live="1"' + (m.confirmed ? ' checked' : '') + '> Tôi đã kiểm tra số dư và xác nhận khóa kỳ ' + p.name + '.</label>' +
      (m.error ? '<div class="banner bad" role="alert">' + e(m.error) + '</div>' : '') +
      '<div class="btns"><button type="button" class="btn2" data-act="modalClose">Hủy</button><button type="button" class="btn" data-act="modalOk"' + (m.confirmed ? '' : ' disabled') + '>Duyệt và khóa kỳ</button></div></div></div>';
  }
  Screens.ChotKy = {
    init: function () { return {}; },
    render: renderChotKy,
    act: {
      submit: function () { App.result(WF.periodSubmit()); },
      withdraw: function () { App.result(WF.periodWithdraw()); },
      approve: function () { App.ui.modal = { html: approveDialog, confirmed: false, onOk: function (r, m) { return WF.periodApprove(m.confirmed); } }; App.render(); },
      reject: function () { App.openModal({ title: 'Từ chối duyệt kỳ ' + Store.get().period.name, warn: 'Kỳ sẽ trở về Nháp kèm lý do để Kế toán viên sửa.', ok: 'Từ chối kỳ', danger: true, onOk: function (r) { return WF.periodReject(r); } }); },
      reopen: function () { App.openModal({ title: 'Đề nghị mở lại kỳ ' + Store.get().period.name, warn: 'CFO sẽ duyệt. Kỳ vẫn khóa trong lúc chờ.', ok: 'Gửi đề nghị', onOk: function (r) { return WF.periodReopenRequest(r); } }); },
      reopenOk: function () { App.result(WF.periodReopenDecide(true)); },
      reopenNo: function () { App.openModal({ title: 'Từ chối mở lại kỳ ' + Store.get().period.name, warn: 'Kỳ giữ nguyên trạng thái Đã khóa.', ok: 'Từ chối', danger: true, onOk: function (r) { return WF.periodReopenDecide(false, r); } }); }
    }
  };
})();
