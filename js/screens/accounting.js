/* UI: SCR-09 Sổ cái, SCR-10 Đối soát nhà cung cấp, SCR-11 Nhập sao kê, SCR-14 Chốt kỳ */
(function () {
  var e = U.esc;

  /* ---------- SCR-09 Sổ cái ---------- */
  var ACC = ['PROVIDER_CLEARING', 'USER_AVAILABLE', 'FEE_REVENUE', 'BANK_TRUST', 'SUSPENSE'];
  function ledgerRows(d, l) {
    return d.ledger.filter(function (x) { return (!l.acc || x.acc === l.acc) && (!l.type || x.type === l.type) && U.includes(x.id + ' ' + x.src, l.q); });
  }
  function renderSoCai(ctx) {
    var d = ctx.d, l = ctx.l, rows = ledgerRows(d, l);
    var dr = d.ledger.reduce(function (s, x) { return s + x.dr; }, 0), cr = d.ledger.reduce(function (s, x) { return s + x.cr; }, 0);
    var head = C.header('Kế toán & đối soát', 'Sổ cái', 'SCR-09', 'Bút toán kép do Core ghi. Không sửa tay; điều chỉnh phải qua duyệt.', '<button type="button" class="btn2" data-act="export">Xuất CSV</button>');
    var banner = '<div class="banner ' + (dr === cr ? 'ok' : 'bad') + '">' + (dr === cr ? 'Tổng Nợ = Tổng Có = ' + U.vnd(dr) + '. Sổ cân.' : 'Sổ lệch: Nợ ' + U.vnd(dr) + ', Có ' + U.vnd(cr) + '.') + '</div>';
    var filt = '<section class="card"><div class="filters"><label class="fld sm">Tài khoản' + C.select('acc', [['', 'Tất cả']].concat(ACC), l.acc) + '</label><label class="fld sm">Loại' + C.select('type', [['', 'Tất cả'], 'Thu', 'Chi', 'Hoàn', 'Điều chỉnh'], l.type) + '</label>' +
      '<label class="fld sm">Mã bút toán hoặc nguồn' + C.input('q', l.q, { ph: 'LDG-… / TXN-… / PO-…', live: true }) + '</label></div></section>';
    var table = '<section class="card"><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã bút toán</th><th scope="col">Giờ</th><th scope="col">Loại</th><th scope="col">Tài khoản</th><th class="num" scope="col">Nợ (₫)</th><th class="num" scope="col">Có (₫)</th><th class="num" scope="col">Số dư trước</th><th class="num" scope="col">Số dư sau</th><th scope="col">Nguồn</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) { return '<tr' + (x.g ? ' style="background:#FAFBFD"' : '') + '><td class="mono">' + x.id + '</td><td>' + x.time + '</td><td>' + C.pill(x.type, x.type === 'Chi' || x.type === 'Hoàn' ? 'warn' : (x.type === 'Thu' ? 'ok' : 'info')) + '</td><td class="mono">' + x.acc + '</td><td class="num">' + (x.dr ? U.nf(x.dr) : '—') + '</td><td class="num">' + (x.cr ? U.nf(x.cr) : '—') + '</td><td class="num">' + U.nf(x.b0) + '</td><td class="num">' + U.nf(x.b1) + '</td><td class="mono">' + e(x.src) + '</td></tr>'; }).join('') : C.emptyRow(9, 'Không có bút toán khớp bộ lọc.')) +
      '</tbody></table></div><p class="foot">Mỗi nhóm dòng là một bút toán kép. Bút toán mới xuất hiện ở đây khi yêu cầu chi, hoàn, gán tiền treo hoặc điều chỉnh được duyệt đủ cấp.</p></section>';
    return '<div class="page">' + head + C.toastHtml(ctx.ui.toast) + banner + filt + table + '</div>';
  }
  Screens.SoCai = {
    init: function () { return { acc: '', type: '', q: '' }; },
    render: renderSoCai,
    act: { export: function () {
      var rows = ledgerRows(Store.get(), App.local());
      U.downloadCsv('so-cai.csv', ['Mã', 'Giờ', 'Loại', 'Tài khoản', 'Nợ', 'Có', 'Số dư trước', 'Số dư sau', 'Nguồn'], rows.map(function (x) { return [x.id, x.time, x.type, x.acc, x.dr, x.cr, x.b0, x.b1, x.src]; }));
      App.result({ ok: true, msg: 'Đã xuất ' + rows.length + ' bút toán.' });
    } }
  };

  /* ---------- SCR-10 Đối soát nhà cung cấp ---------- */
  function renderDoiSoat(ctx) {
    var d = ctx.d, l = ctx.l;
    var t = d.recon.reduce(function (a, x) { a.t += x.t; a.ok += x.ok; a.open += x.diff + x.miss + x.extra + x.unk; return a; }, { t: 0, ok: 0, open: 0 });
    var kpis = '<div class="grid-k">' + C.kpi('Tổng dòng', U.nf(t.t), 'Ngày 01/12/2026', { dark: true }) + C.kpi('Tự khớp', U.nf(t.ok), Math.round(t.ok / t.t * 1000) / 10 + '%', { color: 'var(--ok)' }) +
      C.kpi('Mục mở', String(t.open), 'Lệch, thiếu, thừa, chưa rõ', { color: 'var(--bad)' }) + C.kpi('Chênh lệch sao kê', String(WF.blockers().diffs), 'Mở ở SCR-12', { go: 'ChenhLech' }) + '</div>';
    var canAp = Auth.can('recon:approve');
    var day = '<section class="card"><div class="chead"><h2>Kết quả theo nhà cung cấp</h2></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Nhà cung cấp</th><th class="num" scope="col">Tổng</th><th class="num" scope="col">Khớp</th><th class="num" scope="col">Lệch</th><th class="num" scope="col">Thiếu</th><th class="num" scope="col">Thừa</th><th class="num" scope="col">Chưa rõ</th><th scope="col">Trạng thái</th><th scope="col"><span class="sr">Thao tác</span></th></tr></thead><tbody>' +
      d.recon.map(function (x) {
        var btn = x.st === 'Chờ duyệt' ? (canAp ? '<button type="button" class="btn xs" data-act="approve" data-arg="' + e(x.p) + '"' + (x.importedBy === ctx.role ? ' disabled title="Không duyệt lô do mình nhập"' : '') + '>Duyệt kết quả</button>' : '<span class="small muted2">Chờ Kế toán trưởng</span>') : '';
        return '<tr class="click' + (l.p === x.p ? ' sel' : '') + '" data-act="pick" data-arg="' + e(x.p) + '"><td>' + e(x.p) + '</td><td class="num">' + U.nf(x.t) + '</td><td class="num">' + U.nf(x.ok) + '</td><td class="num">' + (x.diff || '—') + '</td><td class="num">' + (x.miss || '—') + '</td><td class="num">' + (x.extra || '—') + '</td><td class="num">' + (x.unk || '—') + '</td><td>' + C.pill(x.st, x.tone) + '</td><td>' + btn + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
    var items = d.reconItems.filter(function (i) { return !l.p || (l.p === 'MoMo' ? /^MOMO/.test(i.ref) : l.p.indexOf('Bank') === 0 ? /^VCB/.test(i.ref) : false); });
    var it = '<section class="card"><div class="chead"><h2>Mục cần xử lý' + (l.p ? ' · ' + e(l.p) : '') + '</h2><div class="acts">' + (l.p ? '<button type="button" class="btn2 sm" data-act="pick" data-arg="">Xem tất cả</button>' : '') + '<a class="btn sm" href="#/ChenhLech">Xử lý chênh lệch</a></div></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã tham chiếu</th><th scope="col">Loại</th><th class="num" scope="col">Sổ cái (₫)</th><th class="num" scope="col">Nhà cung cấp (₫)</th><th scope="col">Hướng xử lý</th></tr></thead><tbody>' +
      (items.length ? items.map(function (i) { return '<tr><td class="mono">' + i.ref + '</td><td>' + C.pill(i.type, i.tone) + '</td><td class="num">' + U.nf(i.l) + '</td><td class="num">' + (i.p == null ? 'Không có' : U.nf(i.p)) + '</td><td>' + e(i.hint) + '</td></tr>'; }).join('') : C.emptyRow(5, 'Nhà cung cấp này không có mục cần xử lý.')) + '</tbody></table></div></section>';
    return '<div class="page">' + C.header('Kế toán & đối soát', 'Đối soát nhà cung cấp', 'SCR-10', 'So khớp giao dịch trên sổ cái với file đối soát của nhà cung cấp. Người nhập lô không duyệt lô đó.') + C.toastHtml(ctx.ui.toast) + kpis + day + it + '</div>';
  }
  Screens.DoiSoat = {
    init: function () { return { p: '' }; },
    render: renderDoiSoat,
    act: { pick: function (p) { var l = App.local(); l.p = l.p === p ? '' : p; App.render(); }, approve: function (p) { App.result(WF.approveRecon(p)); } }
  };

  /* ---------- SCR-11 Nhập sao kê ---------- */
  var PREVIEW = [['01/12 08:02', 'FT26335A01', 'ORD88190 THANH TOAN', 650000, 'Khớp ORD-88190'], ['01/12 08:15', 'FT26335A12', 'ORD88204', 12755000, 'Lệch phí 45.000'], ['01/12 08:31', 'FT26335A19', 'CHUYEN TIEN', 4200000, 'Tiền treo SUS-1066'], ['01/12 09:02', 'FT26335A27', 'ORD88210', 1200000, 'Khớp ORD-88210'], ['01/12 09:40', 'FT26335A40', 'ORD88216', 8358000, 'Lệch phí 42.000']];
  function renderSaoKe(ctx) {
    var d = ctx.d, l = ctx.l, sc = WF.SCEN[l.sc], can = Auth.can('statement:import');
    var errOpen = sc.error === 'STMT_OPENING_MISMATCH', errDup = sc.error === 'STMT_DUPLICATE_FILE' || (!sc.error && d.importedFiles.indexOf(sc.hash) > -1);
    var seg = '<div class="seg" role="group" aria-label="Kịch bản demo">' + ['File hợp lệ', 'Số dư đầu kỳ lệch', 'File trùng'].map(function (n, i) { return '<button type="button" class="' + (l.sc === i ? 'on' : '') + '" aria-pressed="' + (l.sc === i) + '" data-act="sc" data-arg="' + i + '">' + n + '</button>'; }).join('') + '</div>';
    var steps = C.timeline([{ name: '1. Chọn file', sub: sc.file, state: 'done' }, { name: '2. Kiểm tra định dạng', sub: 'Excel VCB, 428 dòng', state: 'done' },
      { name: '3. Kiểm tra trùng file', sub: errDup ? 'SHA-256 ' + sc.hash + ' đã nhập' : 'SHA-256 ' + sc.hash + ' mới', state: errDup ? 'bad' : 'done' },
      { name: '4. Đối chiếu số dư đầu kỳ', sub: errOpen ? 'Sao kê 4.829.200.000 ≠ sổ cái 4.812.000.000' : 'Khớp 4.812.000.000 ₫', state: errDup ? 'todo' : (errOpen ? 'bad' : 'done') },
      { name: '5. Xác nhận nhập', sub: l.done ? 'Đã nhập' : 'Chờ xác nhận', state: l.done ? 'done' : (errDup || errOpen ? 'todo' : 'stop') }]);
    var checks = [[!errDup, 'Không trùng file đã nhập', errDup ? 'STMT_DUPLICATE_FILE' : ''], [!errOpen, 'Số dư đầu kỳ khớp sổ cái', errOpen ? 'STMT_OPENING_MISMATCH' : ''], [true, 'Đúng tài khoản VCB ****8821', ''], [true, 'Khoảng ngày liên tục', '01/12/2026']];
    var blocked = errDup || errOpen;
    var left = '<section class="card pad" style="flex:1 1 300px;display:flex;flex-direction:column;gap:14px"><h2>Các bước</h2>' + steps + '</section>';
    var right = '<section class="card pad" style="flex:2 1 480px;display:flex;flex-direction:column;gap:14px"><h2>Xem trước 5 dòng đầu</h2><div class="scroll"><table class="t"><thead><tr><th scope="col">Thời điểm</th><th scope="col">Mã GD ngân hàng</th><th scope="col">Nội dung</th><th class="num" scope="col">Số tiền (₫)</th><th scope="col">Dự kiến</th></tr></thead><tbody>' +
      PREVIEW.map(function (p) { return '<tr><td>' + p[0] + '</td><td class="mono">' + p[1] + '</td><td class="mono">' + p[2] + '</td><td class="num">' + U.nf(p[3]) + '</td><td>' + C.pill(p[4]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      checks.map(function (c) { return C.checkRow(c[0], c[1], c[2]); }).join('') +
      (blocked ? '<div class="banner bad" role="alert">' + (errDup ? 'STMT_DUPLICATE_FILE: file này đã được nhập. ' : 'STMT_OPENING_MISMATCH: số dư đầu kỳ không khớp sổ cái. ') + 'Chặn toàn file, không nhập một phần.</div>' : '') +
      (l.done ? '<div class="banner ok">Đã nhập. 419 dòng khớp, 9 dòng lệch phí chuyển sang Chênh lệch sao kê, chờ Kế toán trưởng duyệt kết quả.</div>' : '') +
      '<div class="acts"><button type="button" class="btn" data-act="confirm"' + (!can || blocked || l.done ? ' disabled' : '') + '>Xác nhận nhập 428 dòng</button>' + (can ? '' : '<span class="small muted2">Chỉ Đối soát viên nhập sao kê.</span>') + '</div></section>';
    var hist = '<section class="card"><div class="chead"><h2>Lịch sử nhập</h2></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Nhập lúc</th><th scope="col">Tài khoản</th><th scope="col">Ngày sao kê</th><th class="num" scope="col">Số dòng</th><th scope="col">Người nhập</th><th scope="col">Số dư</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
      d.statements.map(function (s) { return '<tr' + (s.mine ? ' class="sel"' : '') + '><td>' + s.at + '</td><td>' + s.acc + '</td><td>' + s.range + '</td><td class="num">' + s.lines + '</td><td>' + e(s.by) + '</td><td>' + C.pill(s.bal) + '</td><td>' + C.pill(s.st, s.tone) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    return '<div class="page">' + C.header('Kế toán & đối soát', 'Nhập sao kê ngân hàng', 'SCR-11', 'Nhập file sao kê, hệ thống tự kiểm tra trùng và số dư đầu kỳ trước khi khớp.', seg) + C.toastHtml(ctx.ui.toast) + '<div class="row stretch">' + left + right + '</div>' + hist + '</div>';
  }
  Screens.NhapSaoKe = {
    init: function () { return { sc: 0, done: false }; },
    render: renderSaoKe,
    act: {
      sc: function (v) { var l = App.local(); l.sc = +v; l.done = false; App.render(); },
      confirm: function () { var l = App.local(), res = WF.importStatement(l.sc); if (res.ok) l.done = true; App.result(res); }
    }
  };

  /* ---------- SCR-14 Chốt kỳ ---------- */
  var PST = { DRAFT: ['Nháp', 'mute'], PENDING: ['Chờ duyệt', 'info'], LOCKED: ['Đã khóa', 'ok'], REOPEN: ['Đề nghị mở lại', 'warn'] };
  function renderChotKy(ctx) {
    var d = ctx.d, l = ctx.l, p = d.period, b = WF.blockers(), r = ctx.role;
    var order = ['DRAFT', 'PENDING', 'LOCKED'], at = p.status === 'REOPEN' ? 2 : order.indexOf(p.status);
    var stepper = '<section class="card pad"><div style="display:flex;gap:8px;flex-wrap:wrap">' + [['Nháp', 'Kế toán viên lập'], ['Chờ duyệt', 'Kế toán trưởng duyệt'], ['Đã khóa', 'Không sửa bút toán']].map(function (s, i) {
      var st = i < at ? 'ok' : (i === at ? 'cur' : 'todo');
      return '<div style="flex:1 1 160px;display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:10px;background:' + (st === 'cur' ? 'var(--teal-bg)' : '#F8FAFC') + ';border:1px solid ' + (st === 'cur' ? '#99F6E4' : 'var(--line)') + '"><span class="cdot ' + (st === 'ok' ? 'ok' : '') + '" style="' + (st === 'cur' ? 'background:var(--teal);color:#fff' : st === 'todo' ? 'background:#E2E8F0;color:var(--muted)' : '') + '">' + (st === 'ok' ? '✓' : i + 1) + '</span><span><b class="s13">' + s[0] + '</b><br><span class="small muted2">' + s[1] + '</span></span></div>';
    }).join('') + '</div>' + (p.status === 'REOPEN' ? '<div class="banner warn" style="margin-top:12px">Đang có đề nghị mở lại kỳ, chờ Giám đốc tài chính duyệt.</div>' : '') + '</section>';
    var conds = [['Đối soát nhà cung cấp hoàn tất', true, '', 'DoiSoat'], ['Sao kê ngân hàng đã nhập đủ', true, '', 'NhapSaoKe'], ['Không còn giao dịch chưa rõ kết quả', true, '', 'TraCuu'], ['Tiền treo đã gán hoặc ghi nhận', true, '', 'TienTreo'],
      ['Không còn chênh lệch sao kê mở', !b.diffs, b.diffs + ' mục còn mở', 'ChenhLech'], ['Không còn lệnh chi chờ duyệt', !b.pending, b.pending + ' yêu cầu chờ duyệt', 'HangChoDuyet']];
    var passed = conds.filter(function (c) { return c[1]; }).length;
    var condCard = '<section class="card pad" style="flex:2 1 420px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Điều kiện chốt kỳ</h2>' + C.pill(passed + '/6 đạt', passed === 6 ? 'ok' : 'bad') + '</div>' +
      conds.map(function (c, i) { return '<div style="display:flex;align-items:center;gap:10px">' + C.checkRow(c[1], (i + 1) + '. ' + c[0], c[2]) + (c[1] ? '' : '<a class="btn2 sm" href="#/' + c[3] + '">Xử lý</a>') + '</div>'; }).join('') + '</section>';
    var bal = '<section class="card pad" style="flex:1 1 300px;display:flex;flex-direction:column;gap:12px"><h2>Số dư cuối kỳ</h2><div class="kv2"><span>Bảo chứng (BANK_TRUST)</span><span>38.418.450.000</span><span>Ví người dùng</span><span>' + U.nf(18422723000) + '</span><span>Doanh thu phí</span><span>' + U.nf(48912000) + '</span><span>Tiền treo</span><span>' + U.nf(d.suspense.filter(function (s) { return s.status !== 'DONE'; }).reduce(function (t, x) { return t + x.amount; }, 0)) + '</span></div><p class="note">Số dư bảo chứng phải đủ trang trải số dư ví người dùng.</p></section>';
    var who = '<section class="darkcard"><h2>Ai làm gì</h2><span>Kế toán viên: lập và gửi duyệt, rút lại khi đang chờ.</span><span>Kế toán trưởng: duyệt và khóa kỳ, đề nghị mở lại kỳ đã khóa.</span><span>Giám đốc tài chính: duyệt hoặc từ chối mở lại.</span><span style="color:#7FD8C5">Bạn đang là ' + e(Auth.roleName()) + '.</span></section>';

    var acts = '';
    if (p.status === 'DRAFT') acts = Auth.can('period:create') ? '<button type="button" class="btn" data-act="submit"' + (b.count ? ' disabled' : '') + '>Gửi duyệt kỳ ' + p.name + '</button>' + (b.count ? '<span class="small" style="color:var(--bad)">Còn ' + b.count + ' điều kiện chặn</span>' : '') : '<span class="small muted2">Chờ Kế toán viên lập và gửi duyệt.</span>';
    if (p.status === 'PENDING') acts = (Auth.can('period:approve') ? '<label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-model="confirm"' + (l.confirm ? ' checked' : '') + '> Tôi đã kiểm tra số dư cuối kỳ</label><button type="button" class="btn" data-act="approve"' + (l.confirm ? '' : ' disabled') + '>Duyệt và khóa kỳ</button><button type="button" class="btn2 red" data-act="reject">Từ chối</button>' : '') +
      (Auth.can('period:create') ? '<button type="button" class="btn2" data-act="withdraw">Rút lại</button>' : '') + (!Auth.can('period:approve') && !Auth.can('period:create') ? '<span class="small muted2">Đang chờ Kế toán trưởng duyệt.</span>' : '');
    if (p.status === 'LOCKED') acts = Auth.can('period:reopen.request') ? '<button type="button" class="btn2" data-act="reopen">Đề nghị mở lại kỳ</button>' : '<span class="small muted2">Kỳ đã khóa. Chỉ Kế toán trưởng được đề nghị mở lại.</span>';
    if (p.status === 'REOPEN') acts = Auth.can('period:reopen.approve') ? '<button type="button" class="btn" data-act="reopenOk">Duyệt mở lại</button><button type="button" class="btn2 red" data-act="reopenNo">Từ chối</button>' : '<span class="small muted2">Chờ Giám đốc tài chính duyệt mở lại.</span>';

    var diffs = d.diffs.filter(function (x) { return x.open; });
    var dt = '<section class="card"><div class="chead"><h2>Chênh lệch còn mở</h2><a class="small" href="#/ChenhLech">Mở Chênh lệch sao kê</a></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã</th><th scope="col">Nguồn</th><th scope="col">Loại</th><th class="num" scope="col">Giá trị (₫)</th><th class="num" scope="col">Tuổi</th></tr></thead><tbody>' +
      (diffs.length ? diffs.map(function (x) { return '<tr><td class="mono">' + x.id + '</td><td>' + e(x.src) + '</td><td>' + e(x.type) + '</td><td class="num">' + U.nf(x.amount) + '</td><td class="num">' + x.age + '</td></tr>'; }).join('') : C.emptyRow(5, 'Không còn chênh lệch mở.')) + '</tbody></table></div></section>';
    var log = '<section class="card"><div class="chead"><h2>Lịch sử kỳ ' + p.name + '</h2></div><div class="scroll"><table class="t wrap"><thead><tr><th scope="col">Thời gian</th><th scope="col">Người</th><th scope="col">Hành động</th><th scope="col">Chi tiết</th></tr></thead><tbody>' +
      d.periodLog.map(function (x) { return '<tr><td style="white-space:nowrap">' + x.t + '</td><td>' + e(x.who) + '</td><td>' + e(x.what) + '</td><td class="small muted2">' + e(x.m) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    return '<div class="page">' + C.header('Kế toán & đối soát', 'Chốt kỳ ' + p.name, 'SCR-14', 'Khóa sổ cuối kỳ. Đủ 6/6 điều kiện mới gửi duyệt được.', C.pill(PST[p.status][0], PST[p.status][1])) + C.toastHtml(ctx.ui.toast) +
      stepper + '<div class="card pad acts" style="justify-content:flex-start">' + acts + '</div><div class="row stretch">' + condCard + '<div style="flex:1 1 300px;display:flex;flex-direction:column;gap:16px">' + bal + who + '</div></div>' + dt + log + '</div>';
  }
  Screens.ChotKy = {
    init: function () { return { confirm: false }; },
    render: renderChotKy,
    act: {
      submit: function () { App.result(WF.periodSubmit()); },
      withdraw: function () { App.result(WF.periodWithdraw()); },
      approve: function () { var res = WF.periodApprove(App.local().confirm); App.local().confirm = false; App.result(res); },
      reject: function () { App.openModal({ title: 'Từ chối duyệt kỳ ' + Store.get().period.name, ok: 'Từ chối', danger: true, onOk: function (r) { return WF.periodReject(r); } }); },
      reopen: function () { App.openModal({ title: 'Đề nghị mở lại kỳ ' + Store.get().period.name, warn: 'Mở lại kỳ cho phép sửa bút toán đã khóa. Đề nghị cần Giám đốc tài chính duyệt.', ok: 'Gửi đề nghị', onOk: function (r) { return WF.periodReopenRequest(r); } }); },
      reopenOk: function () { App.result(WF.periodReopenDecide(true)); },
      reopenNo: function () { App.openModal({ title: 'Từ chối mở lại kỳ', ok: 'Từ chối', danger: true, onOk: function (r) { return WF.periodReopenDecide(false, r); } }); }
    }
  };
})();
