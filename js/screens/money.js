/* UI: SCR-03 Tra cứu giao dịch, SCR-05 Tiền thu từ đối tác, SCR-07 Tiền chi, SCR-08 Tiền treo */
(function () {
  var e = U.esc;
  var ST = ['CREATED', 'PENDING', 'PAID', 'COMPLETED', 'FAILED', 'UNKNOWN'];
  var ST_VI = { CREATED: 'Mới tạo', PENDING: 'Chờ thanh toán', PAID: 'Đã trả, chờ ghi sổ', COMPLETED: 'Hoàn tất', FAILED: 'Thất bại', UNKNOWN: 'Chưa rõ kết quả' };
  function sel(l, id) { return l.sel === id; }

  /* ---------- SCR-03 Tra cứu giao dịch ---------- */
  function txnFilter(d, l) {
    return d.txns.filter(function (t) {
      return (!l.st || t.st === l.st) && (!l.prov || t.prov === l.prov) && (!l.ch || t.ch === l.ch) && U.includes(t.id + ' ' + t.ord, l.q);
    });
  }
  function trace(t) {
    var names = ['Order', 'Nhà cung cấp', 'Sổ cái', 'Settlement', 'Ngân hàng'];
    var subs = [t.ord + ' · ' + t.time, t.prov + ' · ' + ST_VI[t.st], t.lg[0], t.se === '—' ? 'Chưa có đợt' : t.se, t.bk[0]];
    return C.timeline(names.map(function (n, i) {
      var state = i < t.reached ? 'done' : (i === t.reached ? (t.st === 'FAILED' ? 'bad' : (t.st === 'UNKNOWN' ? 'violet' : 'stop')) : 'todo');
      if (i === 2 && t.lg[1] === 'bad') state = 'bad';
      if (i === 4 && t.bk[1] === 'warn') state = 'stop';
      return { name: (i + 1) + '. ' + n, sub: subs[i], state: state };
    }));
  }
  function renderTraCuu(ctx) {
    var d = ctx.d, l = ctx.l, rows = txnFilter(d, l);
    var t = d.txns.filter(function (x) { return x.id === l.sel; })[0];
    var chips = C.chipBtn('Tất cả · ' + d.txnStats.total, !l.st, 'st', '') + ST.map(function (s) { return C.chipBtn(ST_VI[s] + ' · ' + d.txnStats[s], l.st === s, 'st', s, '<span class="dot8" style="background:var(--' + { CREATED: 'muted', PENDING: 'info', PAID: 'warn', COMPLETED: 'ok', FAILED: 'bad', UNKNOWN: 'violet' }[s] + ')"></span>'); }).join('');
    var table = '<section class="card" style="flex:3 1 560px"><div class="chead"><h2>Kết quả</h2><span class="small muted2">' + rows.length + ' / ' + d.txns.length + ' dòng hiển thị · hôm nay ' + U.TODAY + '</span></div><div class="scroll"><table class="t"><thead><tr>' +
      ['Mã giao dịch', 'Order', 'Giờ', 'Số tiền (₫)', 'Trạng thái', 'Nhà cung cấp', 'Kênh', 'Sổ cái', 'Settlement', 'Ngân hàng'].map(function (h, i) { return '<th scope="col"' + (i === 3 ? ' class="num"' : '') + '>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) {
        return '<tr class="click' + (sel(l, x.id) ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td class="mono">' + x.ord + '</td><td>' + x.time + '</td><td class="num">' + U.nf(x.amount) + '</td><td>' + C.stPill(x.st) + '</td><td>' + e(x.prov) + '</td><td>' + x.ch + '</td><td>' + C.pill(x.lg[0], x.lg[1]) + '</td><td>' + e(x.se) + '</td><td>' + C.pill(x.bk[0], x.bk[1]) + '</td></tr>';
      }).join('') : C.emptyRow(10, 'Không có giao dịch khớp bộ lọc. Thử bỏ bớt điều kiện.')) + '</tbody></table></div></section>';
    var aside = t ? '<aside class="card pad" style="flex:1 1 300px;display:flex;flex-direction:column;gap:14px" aria-label="Truy vết giao dịch"><div><span class="small muted2">Truy vết</span><h2 class="mono" style="font-size:15px">' + t.id + '</h2></div>' +
      '<div class="kvg"><span>Order</span><span>' + t.ord + '</span><span>Số tiền</span><span>' + U.vnd(t.amount) + '</span><span>Trạng thái</span><span>' + C.stPill(t.st) + '</span><span>Nhà cung cấp</span><span>' + e(t.prov) + ' · ' + t.ch + '</span></div>' + trace(t) +
      (t.lg[1] === 'bad' ? '<div class="note warn">Nhà cung cấp đã báo thu tiền nhưng sổ cái chưa ghi. Báo Kỹ sư tích hợp kiểm tra hàng đợi ghi sổ.</div>' : '') +
      (t.st === 'UNKNOWN' ? '<div class="note warn">Chưa nhận kết quả từ nhà cung cấp. Hệ thống tự hỏi lại 15 phút một lần; quá 24 giờ chuyển Đối soát.</div>' : '') +
      '<a class="btn2" href="#/ChiTietGD">Mở chi tiết giao dịch</a></aside>' :
      '<aside class="card state" style="flex:1 1 300px"><h2>Chọn một giao dịch</h2><p>Bấm vào một dòng để xem nó đang dừng ở bước nào trong 5 bước.</p></aside>';
    return '<div class="page">' + C.header('Giao dịch & thanh toán', 'Tra cứu giao dịch', 'SCR-03', 'Tìm giao dịch và xem nó đã qua những hệ thống nào.',
      '<button type="button" class="btn2" data-act="export" data-arg="csv">Xuất CSV</button><button type="button" class="btn2" data-act="export" data-arg="xls">Xuất Excel</button>') + C.toastHtml(ctx.ui.toast) +
      '<section class="card"><div class="filters"><label class="fld sm">Mã giao dịch hoặc order' + C.input('q', l.q, { ph: 'TXN-… hoặc ORD-…', live: true }) + '</label>' +
      '<label class="fld sm">Nhà cung cấp' + C.select('prov', [['', 'Tất cả'], 'VNPay', 'MoMo', 'ZaloPay', 'Bank API'], l.prov) + '</label>' +
      '<label class="fld sm">Kênh' + C.select('ch', [['', 'Tất cả'], 'APP', 'WEB', 'ZALO', 'STORE'], l.ch) + '</label>' +
      '<label class="fld sm">Ngày' + C.select('day', [['today', 'Hôm nay ' + U.TODAY]], 'today') + '</label>' +
      '<button type="button" class="btn2" data-act="clear">Xóa bộ lọc</button></div><div class="chead" style="padding-top:0"><div class="chips" role="group" aria-label="Lọc trạng thái">' + chips + '</div></div></section>' +
      '<div class="row stretch">' + table + aside + '</div></div>';
  }
  Screens.TraCuu = {
    init: function () { return { q: '', st: '', prov: '', ch: '', sel: 'TXN-20261202-0417' }; },
    render: renderTraCuu,
    act: {
      st: function (v) { App.local().st = v; App.render(); },
      pick: function (id) { App.local().sel = id; App.render(); },
      clear: function () { var l = App.local(); l.q = ''; l.st = ''; l.prov = ''; l.ch = ''; App.render(); },
      export: function (kind) {
        var rows = txnFilter(Store.get(), App.local());
        if (!rows.length) return App.result({ ok: false, msg: 'Không có dòng nào để xuất.' });
        U.downloadCsv('tra-cuu-giao-dich-' + (kind === 'xls' ? 'excel' : 'csv') + '.csv', ['Mã giao dịch', 'Order', 'Giờ', 'Số tiền', 'Trạng thái', 'Nhà cung cấp', 'Kênh', 'Sổ cái', 'Settlement', 'Ngân hàng'],
          rows.map(function (x) { return [x.id, x.ord, x.time, x.amount, x.st, x.prov, x.ch, x.lg[0], x.se, x.bk[0]]; }));
        App.result({ ok: true, msg: 'Đã xuất ' + rows.length + ' dòng.' });
      }
    }
  };

  /* ---------- SCR-05 Tiền thu từ đối tác ---------- */
  var PROV = [['VNPay', 1204, '#1D4ED8'], ['MoMo', 842, '#BE185D'], ['Bank API', 428, '#0F766E'], ['ZaloPay', 216, '#0369A1']];
  var CH = [['APP', 'Ứng dụng', 1120], ['WEB', 'Web', 640], ['ZALO', 'Zalo mini app', 310], ['STORE', 'Tại cửa hàng', 220], ['TELE', 'Telesale', 80], ['FB', 'Facebook', 50]];
  function renderThuTien(ctx) {
    var d = ctx.d, l = ctx.l, oc = d.orderCounts;
    var rows = d.orders.filter(function (o) { return (l.tab === 'ALL' || o.st === l.tab) && (!l.ch || o.ch === l.ch) && U.includes(o.id + ' ' + o.org, l.q); });
    var o = d.orders.filter(function (x) { return x.id === l.sel; })[0];
    var maxP = Math.max.apply(null, PROV.map(function (p) { return p[1]; }));
    var kpis = '<div class="grid-k">' + C.kpi('Tiền thu hôm nay', U.short(d.txnStats.sum), oc.ALL + ' order', { dark: true }) + C.kpi('Hoàn tất', U.nf(oc.COMPLETED), Math.round(oc.COMPLETED / oc.ALL * 1000) / 10 + '% tổng order', { color: 'var(--ok)' }) +
      C.kpi('Đang chờ', U.nf(oc.PENDING + oc.CREATED + oc.PAID), 'Mới tạo, chờ thanh toán, chờ ghi sổ', { color: 'var(--warn)' }) + C.kpi('Thất bại', U.nf(oc.FAILED), 'Không trừ tiền khách', { color: 'var(--bad)' }) + '</div>';
    var prov = '<section class="card pad" style="flex:1 1 320px;display:flex;flex-direction:column;gap:12px"><h2>Theo nhà cung cấp</h2>' + PROV.map(function (p) {
      return '<div style="display:flex;flex-direction:column;gap:4px"><div style="display:flex;justify-content:space-between" class="s13"><span>' + p[0] + '</span><b>' + U.nf(p[1]) + '</b></div><div class="bar"><div style="width:' + Math.round(p[1] / maxP * 100) + '%;background:' + p[2] + '"></div></div></div>';
    }).join('') + '</section>';
    var chs = '<section class="card pad" style="flex:1 1 320px;display:flex;flex-direction:column;gap:12px"><h2>Theo kênh</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + CH.map(function (c) {
      var on = l.ch === c[0];
      return '<button type="button" class="kpi" style="padding:10px;' + (on ? 'border-color:var(--teal);background:var(--teal-bg)' : '') + '" aria-pressed="' + on + '" data-act="ch" data-arg="' + c[0] + '"><span class="l">' + e(c[1]) + '</span><span class="v" style="font-size:16px">' + U.nf(c[2]) + '</span></button>';
    }).join('') + '</div></section>';
    var tabs = '<div class="tabs" role="tablist">' + [['ALL', 'Tất cả'], ['CREATED', 'Mới tạo'], ['PENDING', 'Chờ thanh toán'], ['PAID', 'Chờ ghi sổ'], ['COMPLETED', 'Hoàn tất'], ['FAILED', 'Thất bại']].map(function (t) {
      return '<button type="button" role="tab" aria-selected="' + (l.tab === t[0]) + '" class="' + (l.tab === t[0] ? 'on' : '') + '" data-act="tab" data-arg="' + t[0] + '">' + t[1] + ' · ' + U.nf(oc[t[0]]) + '</button>';
    }).join('') + '</div>';
    var table = '<section class="card" style="flex:3 1 520px"><div class="chead">' + tabs + C.input('q', l.q, { ph: 'Tìm mã order hoặc đối tác', live: true, label: 'Tìm order', style: 'min-width:240px' }) + '</div>' +
      (l.ch ? '<div class="chead" style="padding-top:0"><span class="small">Đang lọc kênh <b>' + l.ch + '</b></span><button type="button" class="linkbtn small" data-act="ch" data-arg="">Bỏ lọc kênh</button></div>' : '') +
      '<div class="scroll"><table class="t"><thead><tr><th scope="col">Order</th><th scope="col">Đối tác</th><th scope="col">Kênh</th><th scope="col">Nhà cung cấp</th><th class="num" scope="col">Số tiền (₫)</th><th scope="col">Trạng thái</th><th scope="col">Giờ</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) { return '<tr class="click' + (l.sel === x.id ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td>' + e(x.org) + '</td><td>' + x.ch + '</td><td>' + e(x.prov) + '</td><td class="num">' + U.nf(x.amount) + '</td><td>' + C.stPill(x.st) + (d.refunds[x.id] ? ' ' + C.pill('Hoàn: ' + d.refunds[x.id]) : '') + '</td><td>' + x.time + '</td></tr>'; }).join('') : C.emptyRow(7)) +
      '</tbody></table></div><p class="foot">Hiển thị ' + rows.length + ' order mẫu gần nhất. Số đếm trên tab là tổng trong ngày.</p></section>';
    var steps = ['CREATED', 'PENDING', 'PAID', 'COMPLETED'];
    var aside = o ? '<aside class="card pad" style="flex:1 1 300px;display:flex;flex-direction:column;gap:14px"><div><span class="small muted2">Chi tiết order</span><h2 class="mono" style="font-size:15px">' + o.id + '</h2></div>' +
      '<div class="kvg"><span>Đối tác</span><span>' + e(o.org) + '</span><span>Số tiền</span><span>' + U.vnd(o.amount) + '</span><span>Kênh</span><span>' + o.ch + '</span><span>Nhà cung cấp</span><span>' + e(o.prov) + '</span></div>' +
      C.timeline(steps.map(function (s, i) {
        var at = steps.indexOf(o.st), st = o.st === 'FAILED' ? (i === 1 ? 'bad' : (i === 0 ? 'done' : 'todo')) : o.st === 'UNKNOWN' ? (i === 1 ? 'violet' : (i === 0 ? 'done' : 'todo')) : (i < at || o.st === 'COMPLETED' && i === at ? 'done' : (i === at ? 'stop' : 'todo'));
        return { name: ST_VI[s], sub: st === 'done' ? 'Xong' : (st === 'todo' ? 'Chưa tới' : (o.st === 'FAILED' ? 'Thất bại' : (o.st === 'UNKNOWN' ? 'Chưa rõ kết quả' : 'Đang ở bước này'))), state: st };
      })) +
      (o.st === 'COMPLETED' ? (d.refunds[o.id] ? '<div class="note">Yêu cầu hoàn: <b>' + e(d.refunds[o.id]) + '</b></div>' : (Auth.can('refund:create') ? '<button type="button" class="btn2 red" data-act="refund">Yêu cầu hoàn tiền</button>' : '<p class="small muted2" style="margin:0">Chỉ Hỗ trợ cấp 1 tạo yêu cầu hoàn tiền.</p>')) : '') + '</aside>' :
      '<aside class="card state" style="flex:1 1 300px"><h2>Chọn một order</h2><p>Bấm vào một dòng để xem các bước và yêu cầu hoàn tiền.</p></aside>';
    return '<div class="page">' + C.header('Giao dịch & thanh toán', 'Tiền thu từ đối tác', 'SCR-05', 'Order đối tác trả cho Nvina: license, dịch vụ, nạp ví.') + C.toastHtml(ctx.ui.toast) + kpis + '<div class="row stretch">' + prov + chs + '</div><div class="row stretch">' + table + aside + '</div></div>';
  }
  Screens.ThuTien = {
    init: function () { return { tab: 'ALL', q: '', ch: '', sel: 'ORD-88213' }; },
    render: renderThuTien,
    act: {
      tab: function (v) { App.local().tab = v; App.render(); },
      ch: function (v) { var l = App.local(); l.ch = l.ch === v ? '' : v; App.render(); },
      pick: function (id) { App.local().sel = id; App.render(); },
      refund: function () {
        var id = App.local().sel;
        App.openModal({ title: 'Yêu cầu hoàn tiền ' + id, body: '<p class="s13 muted" style="margin:0">Yêu cầu sẽ vào Hàng chờ duyệt cho Kế toán trưởng. Tiền chỉ hoàn sau khi được duyệt.</p>', ok: 'Gửi yêu cầu', onOk: function (r) { return WF.requestRefund(id, r); } });
      }
    }
  };

  /* ---------- SCR-07 Tiền chi ---------- */
  function renderChiTien(ctx) {
    var d = ctx.d, l = ctx.l, f = l.f, can = Auth.can('payout:create');
    var checks = WF.payoutChecks(f), t = WF.tierOf(f.amount || 0), okAll = checks.every(function (c) { return c.ok; });
    var dis = can ? '' : ' disabled';
    var form = '<section class="card pad" style="flex:3 1 480px;display:flex;flex-direction:column;gap:14px"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Lệnh chi ' + d.payoutDraft.id + '</h2>' + C.pill(d.payoutDraft.saved ? 'Nháp đã lưu' : 'Nháp') + '</div>' +
      (can ? '' : '<div class="banner warn">' + e(Auth.roleName()) + ' chỉ xem. Lập lệnh chi là quyền của Thủ quỹ (payout:create).</div>') +
      '<label class="fld">Người nhận' + C.input('f.to', f.to, { cls: 'lg', ph: 'Tên đơn vị nhận' }).replace('<input', '<input' + dis) + '</label>' +
      '<label class="fld">Tài khoản nhận' + C.input('f.account', f.account, { cls: 'lg', ph: 'Ngân hàng · số tài khoản' }).replace('<input', '<input' + dis) + '</label>' +
      '<label class="fld">Số tiền (₫)' + C.input('f.amountText', l.f.amountText, { cls: 'lg', ph: 'Ví dụ 240.000.000' }).replace('<input', '<input inputmode="numeric" data-live="1"' + dis) +
      '<span class="fhelp ' + (t ? 'ok' : 'bad') + '">' + (f.amount ? (t ? t.label + ' (' + t.range + ') · cần ' + t.levels + ' cấp duyệt' : 'Vượt hạn mức mỗi giao dịch ' + U.short(d.balances.perTxnLimit) + ', không gửi duyệt được') : 'Nhập số tiền để xem bậc duyệt') + '</span></label>' +
      '<label class="fld">Nội dung chi' + C.input('f.memo', f.memo, { cls: 'lg', ph: 'Nội dung, số hợp đồng' }).replace('<input', '<input' + dis) + '</label>' +
      '<div class="acts"><button type="button" class="btn" data-act="submit"' + (can && okAll ? '' : ' disabled') + '>Gửi duyệt</button><button type="button" class="btn2" data-act="save"' + dis + '>Lưu nháp</button></div></section>';
    var chk = '<section class="card pad" style="flex:2 1 320px;display:flex;flex-direction:column;gap:12px"><h2>Kiểm tra trước khi gửi</h2>' + checks.map(function (c) { return C.checkRow(c.ok, c.t, c.v); }).join('') +
      '<h2 style="margin-top:6px">Chuỗi duyệt</h2>' + C.timeline([{ name: 'Thủ quỹ lập', sub: Auth.who('tq'), state: 'done' }, { name: 'Cấp 1 · Kế toán trưởng', sub: 'Mọi bậc', state: 'todo' }].concat(t && t.levels === 2 ? [{ name: 'Cấp 2 · CFO', sub: 'Bậc 3 (100–500 triệu)', state: 'todo' }] : [])) +
      '<p class="note">Bậc: ' + WF.TIERS.map(function (x) { return x.label + ' ' + x.range + ' ' + x.levels + ' cấp'; }).join(' · ') + '. Trên ' + U.short(d.balances.perTxnLimit) + ' bị chặn.</p></section>';
    var list = '<section class="card"><div class="chead"><h2>Lệnh chi gần đây</h2></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã lệnh</th><th scope="col">Người nhận</th><th class="num" scope="col">Số tiền (₫)</th><th scope="col">Ngân hàng</th><th scope="col">Người lập</th><th scope="col">Đã duyệt</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
      d.payouts.map(function (p) { return '<tr><td class="mono">' + p.id + '</td><td>' + e(p.to) + '</td><td class="num">' + U.nf(p.amount) + '</td><td>' + e(p.bank) + '</td><td>' + e(p.by) + '</td><td>' + e(p.ap) + '</td><td>' + C.pill(p.status) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    return '<div class="page">' + C.header('Giao dịch & thanh toán', 'Tiền chi', 'SCR-07', 'Lập lệnh chi tiền ra khỏi nền tảng. Người lập không tự duyệt.') + C.toastHtml(ctx.ui.toast) +
      '<div class="grid-k">' + C.kpi('Số dư khả dụng', U.short(d.balances.available), 'BANK_TRUST', { dark: true }) + C.kpi('Hạn mức ngày còn lại', U.short(d.balances.dailyLimitLeft), 'Reset 00:00') + C.kpi('Hạn mức mỗi giao dịch', U.short(d.balances.perTxnLimit), 'Trên mức này bị chặn') + '</div>' +
      '<div class="row stretch">' + form + chk + '</div>' + list + '</div>';
  }
  function draftLocal() { var p = Store.get().payoutDraft; return { f: { to: p.to, account: p.account, amount: p.amount, amountText: p.amount ? U.nf(p.amount) : '', memo: p.memo } }; }
  Screens.ChiTien = {
    init: draftLocal,
    render: function (ctx) { ctx.l.f.amount = U.parseMoney(ctx.l.f.amountText); return renderChiTien(ctx); },
    act: {
      save: function () { var f = App.local().f; App.result(WF.savePayoutDraft({ to: f.to, account: f.account, amount: U.parseMoney(f.amountText), memo: f.memo })); },
      submit: function () {
        var f = App.local().f, res = WF.submitPayout({ to: f.to, account: f.account, amount: U.parseMoney(f.amountText), memo: f.memo });
        if (res.ok) App.ui.local.ChiTien = draftLocal();
        App.result(res);
      }
    }
  };

  /* ---------- SCR-08 Tiền treo ---------- */
  var AGE = [['', 'Tất cả'], ['0-2', '0–2 ngày'], ['3-6', '3–6 ngày'], ['7+', 'Từ 7 ngày']];
  function ageOk(a, k) { return !k || (k === '0-2' ? a <= 2 : k === '3-6' ? a >= 3 && a <= 6 : a >= 7); }
  function renderTienTreo(ctx) {
    var d = ctx.d, l = ctx.l, all = d.suspense.filter(function (s) { return s.status !== 'DONE'; });
    var rows = d.suspense.filter(function (s) { return (l.done || s.status !== 'DONE') && ageOk(s.age, l.age) && (!l.reason || s.reason === l.reason) && U.includes(s.id + ' ' + s.memo + ' ' + s.sug, l.q); });
    var s = d.suspense.filter(function (x) { return x.id === l.sel; })[0];
    var can = Auth.can('suspense:resolve');
    var kpis = '<div class="grid-k">' + C.kpi('Tổng tiền treo', U.short(all.reduce(function (t, x) { return t + x.amount; }, 0)), all.length + ' khoản', { dark: true }) +
      C.kpi('Chờ gán', String(all.filter(function (x) { return x.status === 'OPEN'; }).length), 'Cần đối soát viên xử lý', { color: 'var(--warn)' }) +
      C.kpi('Chờ duyệt gán', String(all.filter(function (x) { return x.status === 'PENDING'; }).length), 'Ở Hàng chờ duyệt', { go: 'HangChoDuyet' }) +
      C.kpi('Từ 7 ngày', String(all.filter(function (x) { return x.age >= 7; }).length), 'Phải xử lý trước khi chốt kỳ', { color: 'var(--bad)' }) + '</div>';
    var filt = '<section class="card"><div class="chead" style="gap:10px"><div class="chips">' + AGE.map(function (a) { return C.chipBtn(a[1], l.age === a[0], 'age', a[0]); }).join('') + '</div><div class="chips">' +
      C.select('reason', [['', 'Mọi lý do'], 'Chưa rõ chủ', 'Sai số tiền', 'Thiếu mã order'], l.reason) + C.input('q', l.q, { ph: 'Tìm mã, nội dung CK, order', live: true, label: 'Tìm tiền treo' }) +
      '<label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-model="done"' + (l.done ? ' checked' : '') + '> Hiện khoản đã gán</label></div></div></section>';
    var table = '<section class="card" style="flex:3 1 560px"><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã</th><th class="num" scope="col">Số tiền (₫)</th><th class="num" scope="col">Tuổi (ngày)</th><th scope="col">Lý do</th><th scope="col">Nội dung CK</th><th scope="col">Gợi ý</th><th scope="col">Phụ trách</th><th scope="col">Trạng thái</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) {
        return '<tr class="click' + (l.sel === x.id ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td class="num">' + U.nf(x.amount) + '</td><td class="num" style="' + (x.age >= 7 ? 'color:var(--bad);font-weight:600' : '') + '">' + x.age + '</td><td>' + e(x.reason) + '</td><td class="mono">' + e(x.memo) + '</td><td>' + (x.sug ? e(x.sug) + ' <span class="small muted2">' + x.conf + '%</span>' : '<span class="muted2">Chưa có</span>') + '</td><td>' + e(x.owner) + '</td><td>' +
          C.pill({ OPEN: 'Chờ gán', PENDING: 'Chờ duyệt gán', DONE: 'Đã gán' }[x.status]) + '</td></tr>';
      }).join('') : C.emptyRow(8, 'Không có khoản treo khớp bộ lọc.')) + '</tbody></table></div></section>';
    var aside = s ? '<aside class="card pad" style="flex:1 1 280px;display:flex;flex-direction:column;gap:12px"><span class="small muted2">Khoản treo</span><h2 class="mono" style="font-size:15px">' + s.id + '</h2>' +
      '<div class="kvg"><span>Số tiền</span><span>' + U.vnd(s.amount) + '</span><span>Nội dung CK</span><span class="mono">' + e(s.memo) + '</span><span>Lý do</span><span>' + e(s.reason) + '</span><span>Gợi ý</span><span>' + (s.sug ? e(s.sug) + ' (độ tin cậy ' + s.conf + '%)' : 'Chưa có') + '</span></div>' +
      (s.status === 'OPEN' ? (can ? '<button type="button" class="btn" data-act="assign"' + (s.sug ? '' : ' disabled') + '>Gán vào ' + e(s.sug || 'order') + '</button>' + (s.sug ? '' : '<p class="small muted2" style="margin:0">Chưa có gợi ý. Liên hệ khách để xác định order.</p>') : '<p class="small muted2" style="margin:0">Chỉ Đối soát viên được gán tiền treo.</p>') :
        '<div class="note">' + (s.status === 'PENDING' ? 'Đã gửi duyệt gán, chờ Kế toán trưởng ở Hàng chờ duyệt.' : 'Đã gán và ghi sổ.') + '</div>') + '</aside>' :
      '<aside class="card state" style="flex:1 1 280px"><h2>Chọn một khoản</h2><p>Bấm vào một dòng để gán vào order gợi ý.</p></aside>';
    return '<div class="page">' + C.header('Giao dịch & thanh toán', 'Tiền treo', 'SCR-08', 'Tiền đã về nhưng chưa gán được vào order (SUSPENSE). Gán cần lý do và được duyệt.') + C.toastHtml(ctx.ui.toast) + kpis + filt + '<div class="row stretch">' + table + aside + '</div></div>';
  }
  Screens.TienTreo = {
    init: function () { return { age: '', reason: '', q: '', done: false, sel: 'SUS-1042' }; },
    render: renderTienTreo,
    act: {
      age: function (v) { App.local().age = v; App.render(); },
      pick: function (id) { App.local().sel = id; App.render(); },
      assign: function () {
        var s = Store.get().suspense.filter(function (x) { return x.id === App.local().sel; })[0];
        App.openModal({ title: 'Gán ' + s.id + ' vào ' + s.sug, body: '<div class="kv2"><span>Số tiền</span><span>' + U.vnd(s.amount) + '</span><span>Độ tin cậy gợi ý</span><span>' + s.conf + '%</span></div>', ph: 'Ví dụ: khách xác nhận qua điện thoại, khớp số tiền', ok: 'Gửi duyệt gán', onOk: function (r) { return WF.assignSuspense(s.id, r); } });
      }
    }
  };
})();
