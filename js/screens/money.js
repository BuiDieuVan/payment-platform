/* UI: SCR-03 Tra cứu giao dịch, SCR-04 Chi tiết giao dịch, SCR-05 Thu tiền, SCR-07 Chi tiền, SCR-08 Tiền treo */
(function () {
  var e = U.esc;
  var ST = ['CREATED', 'PENDING', 'PAID', 'COMPLETED', 'FAILED', 'UNKNOWN'];
  var ST_COL = { CREATED: 'muted', PENDING: 'info', PAID: 'warn', COMPLETED: 'ok', FAILED: 'bad', UNKNOWN: 'violet' };
  var FEE_RATE = 0.02;
  function fee(o) { return o.st === 'COMPLETED' || o.st === 'PAID' ? Math.round(o.amount * FEE_RATE) : 0; }
  /* Điều hướng sang màn khác kèm lựa chọn (liên kết giữa các màn) */
  function goWith(route, patch) { var l = App.local(route); Object.keys(patch).forEach(function (k) { l[k] = patch[k]; }); App.go(route); }
  function txnByOrder(d, ord) { return d.txns.filter(function (t) { return t.ord === ord; })[0]; }

  /* ---------- SCR-03 Tra cứu giao dịch ---------- */
  function txnFilter(d, l) {
    return d.txns.filter(function (t) {
      return (!l.st || t.st === l.st) && (!l.prov || t.prov === l.prov) && (!l.ch || t.ch === l.ch) && U.includes(t.id + ' ' + t.ord + ' ' + t.prov, l.q);
    });
  }
  function traceSteps(t) {
    var names = ['Order', 'Nhà cung cấp', 'Sổ cái', 'Settlement', 'Ngân hàng'];
    var subsDone = [t.st + ' · Payment Engine', 'Webhook đã nhận · ' + t.prov, 'LDG-' + t.id.slice(-4) + ' · Core xác nhận', 'Lô ' + t.se, 'Sao kê: ' + t.bk[0]];
    var stopTone = t.st === 'FAILED' || t.lg[1] === 'bad' ? 'bad' : 'stop';
    return names.map(function (n, k) {
      var done = k < t.reached, stop = k === t.reached;
      return { name: n, state: done ? 'done' : (stop ? stopTone : 'todo'),
        sub: done ? subsDone[k] : (stop ? (t.st === 'PAID' ? 'PAID chưa ghi sổ quá 10 phút · cảnh báo' : (t.st === 'UNKNOWN' ? 'Dừng ở nhà cung cấp · cần tra soát' : (t.st === 'FAILED' ? 'Thất bại, không ghi sổ' : 'Đang chờ bước này'))) : 'Chưa tới') };
    });
  }
  function renderTraCuu(ctx) {
    var d = ctx.d, l = ctx.l, rows = txnFilter(d, l);
    var t = d.txns.filter(function (x) { return x.id === l.sel; })[0] || rows[0];
    var chips = '<div class="chips" role="group" aria-label="Lọc nhanh theo trạng thái">' + C.chipBtn('Tất cả · ' + d.txnStats.total, !l.st, 'st', '') + ST.map(function (s) {
      return C.chipBtn(s + ' · ' + d.txnStats[s], l.st === s, 'st', s, '<span class="dot8" style="background:var(--' + ST_COL[s] + ')"></span>');
    }).join('') + '</div>';
    var filt = '<section class="card"><div class="filters"><label class="fld sm">Mã giao dịch, order hoặc mã nhà cung cấp' + C.input('q', l.q, { ph: 'TXN-… / ORD-…', live: true }) + '</label>' +
      '<label class="fld sm">Khoảng ngày' + C.select('day', [['d', '01/12 – 02/12/2026']], 'd') + '</label>' +
      '<label class="fld sm">Nhà cung cấp' + C.select('prov', [['', 'Tất cả'], 'VNPay', 'MoMo', 'Bank API', 'ZaloPay'], l.prov) + '</label>' +
      '<label class="fld sm">Kênh' + C.select('ch', [['', 'Tất cả'], 'APP', 'WEB', 'ZALO', 'STORE'], l.ch) + '</label>' +
      '<button type="button" class="btn2" data-act="clear">Xóa lọc</button></div></section>';
    var total = rows.reduce(function (s, x) { return s + x.amount; }, 0);
    var table = '<section class="card" style="flex:3 1 600px"><div class="scroll"><table class="t"><thead><tr>' +
      ['Mã giao dịch', 'Order', 'Thời gian', 'Số tiền', 'Trạng thái', 'Nhà cung cấp', 'Sổ cái', 'Settlement', 'Ngân hàng'].map(function (h, i) { return '<th scope="col"' + (i === 3 ? ' class="num"' : '') + '>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) {
        return '<tr class="click' + (t && t.id === x.id ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td class="mono">' + x.ord + '</td><td>' + x.time + '</td><td class="num">' + U.vnd(x.amount) + '</td><td>' + C.stPill(x.st) + '</td><td>' + e(x.prov) + '</td><td>' + C.pill(x.lg[0], x.lg[1]) + '</td><td>' + e(x.se) + '</td><td>' + C.pill(x.bk[0], x.bk[1]) + '</td></tr>';
      }).join('') + '<tr class="total"><td colspan="3">Tổng ' + rows.length + ' giao dịch (trang 1/1)</td><td class="num">' + U.vnd(total) + '</td><td colspan="5"></td></tr>' : C.emptyRow(9, 'Không có giao dịch khớp bộ lọc. Thử bỏ bớt điều kiện.')) + '</tbody></table></div>' +
      '<nav class="chead" aria-label="Phân trang" style="border-top:1px solid var(--line-2)"><span class="small muted2">20 dòng mỗi trang · ' + d.txns.length + ' giao dịch mẫu trong ' + d.txnStats.total + ' giao dịch hôm nay</span><div class="chips"><button type="button" class="btn2 sm" disabled aria-label="Trang trước">‹</button><button type="button" class="btn2 sm" aria-current="page" style="border-color:var(--teal)">1</button><button type="button" class="btn2 sm" disabled aria-label="Trang sau">›</button></div></nav></section>';
    var aside = t ? '<aside class="card pad" style="flex:1 1 300px;display:flex;flex-direction:column;gap:14px" aria-label="Truy vết giao dịch"><div><span class="small muted2">Truy vết 5 bước</span><h2 class="mono" style="font-size:15px">' + t.id + '</h2><span class="small muted">' + t.ord + ' · ' + U.vnd(t.amount) + ' · ' + e(t.prov) + '</span></div>' +
      C.timeline(traceSteps(t)) +
      '<div class="acts"><button type="button" class="btn2 sm" data-act="detail">Mở chi tiết giao dịch</button>' + (t.lg[1] === 'ok' ? '<button type="button" class="btn2 sm" data-act="ledger">Xem bút toán sổ cái</button>' : '') + '</div></aside>' :
      '<aside class="card state" style="flex:1 1 300px"><h2>Chọn một giao dịch</h2><p>Bấm vào một dòng để xem nó đang dừng ở bước nào.</p></aside>';
    return '<div class="page">' + C.header('Giao dịch & thanh toán › Tra cứu giao dịch', 'Tra cứu giao dịch', 'SCR-03 · UC-TX-01 · txn:view', '',
      '<button type="button" class="btn2" data-act="export" data-arg="csv">Xuất CSV</button><button type="button" class="btn2" data-act="export" data-arg="xls">Xuất Excel</button>') + C.toastHtml(ctx.ui.toast) +
      chips + filt + '<div class="row stretch">' + table + aside + '</div></div>';
  }
  Screens.TraCuu = {
    init: function () { return { q: '', st: '', prov: '', ch: '', sel: 'TXN-20261202-0417' }; },
    render: renderTraCuu,
    act: {
      st: function (v) { App.local().st = v; App.render(); },
      pick: function (id) { App.local().sel = id; App.render(); },
      clear: function () { var l = App.local(); l.q = ''; l.st = ''; l.prov = ''; l.ch = ''; App.render(); },
      detail: function () { goWith('ChiTietGD', { sel: App.local().sel }); },
      ledger: function () { goWith('SoCai', { q: App.local().sel, acc: '', type: '' }); },
      export: function (kind) {
        var rows = txnFilter(Store.get(), App.local());
        if (!rows.length) return App.result({ ok: false, msg: 'Không có dòng nào để xuất.' });
        U.downloadCsv('tra-cuu-giao-dich-' + (kind === 'xls' ? 'excel' : 'csv') + '.csv', ['Mã giao dịch', 'Order', 'Thời gian', 'Số tiền', 'Trạng thái', 'Nhà cung cấp', 'Kênh', 'Sổ cái', 'Settlement', 'Ngân hàng'],
          rows.map(function (x) { return [x.id, x.ord, x.time, x.amount, x.st, x.prov, x.ch, x.lg[0], x.se, x.bk[0]]; }));
        App.result({ ok: true, msg: 'Đã xuất ' + rows.length + ' dòng.' });
      }
    }
  };

  /* ---------- SCR-04 Chi tiết giao dịch (lấy giao dịch đang chọn ở Tra cứu hoặc Thu tiền) ---------- */
  Screens.ChiTietGD = {
    init: function () { return { sel: 'TXN-20261202-0417' }; },
    render: function (ctx) {
      var d = ctx.d, t = d.txns.filter(function (x) { return x.id === ctx.l.sel; })[0] || d.txns[0];
      var o = d.orders.filter(function (x) { return x.id === t.ord; })[0];
      var ldg = d.ledger.filter(function (x) { return x.src === t.id; });
      var steps = traceSteps(t);
      var refs = [t.ord, t.prov.toUpperCase().replace(' ', '') + '-' + t.id.slice(-4), ldg.length ? ldg[0].id.replace(/-\d$/, '') : '—', t.se === '—' ? '—' : 'ST-' + t.id.slice(-4), t.bk[0] === 'Khớp' ? 'FT26336' + t.id.slice(-3) : 'Chưa có dòng sao kê'];
      var sys = ['Nền tảng', t.prov, 'Ledger', t.se === '—' ? 'Chưa có đợt' : 'Đợt ' + t.se.split(' ')[0], 'VCB'];
      return '<div class="page">' + C.header('Giao dịch & thanh toán › Chi tiết giao dịch', 'Chi tiết giao dịch', 'SCR-04', 'Truy vết một giao dịch qua từng hệ thống để biết đang dừng ở đâu.',
        '<a class="btn2" href="#/TraCuu">Về Tra cứu giao dịch</a>') +
        '<section class="card pad"><div class="kvg"><span>Mã giao dịch</span><span class="mono">' + t.id + '</span><span>Order</span><span class="mono">' + t.ord + '</span><span>Tổ chức</span><span>' + e(o ? o.org : '—') + '</span><span>Số tiền</span><span>' + U.vnd(t.amount) + '</span><span>Nhà cung cấp · Kênh</span><span>' + e(t.prov) + ' · ' + t.ch + '</span><span>Trạng thái</span><span>' + C.stPill(t.st) + '</span></div></section>' +
        '<section class="card"><div class="chead"><h2>Chuỗi truy vết</h2></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Bước</th><th scope="col">Hệ thống</th><th scope="col">Mã tham chiếu</th><th scope="col">Kết quả</th></tr></thead><tbody>' +
        steps.map(function (s, i) { return '<tr><td>' + (i + 1) + '. ' + s.name + '</td><td>' + e(sys[i]) + '</td><td class="mono">' + e(s.state === 'done' ? refs[i] : '—') + '</td><td>' + C.pill(s.sub, s.state === 'done' ? 'ok' : (s.state === 'todo' ? 'mute' : (s.state === 'bad' ? 'bad' : 'warn'))) + '</td></tr>'; }).join('') +
        '</tbody></table></div></section>' +
        '<section class="card"><div class="chead"><h2>Bút toán sổ cái</h2>' + (ldg.length ? '<button type="button" class="btn2 sm" data-act="ledger">Mở Sổ cái</button>' : '') + '</div><div class="scroll"><table class="t"><thead><tr><th scope="col">Bút toán</th><th scope="col">Tài khoản</th><th class="num" scope="col">Nợ</th><th class="num" scope="col">Có</th></tr></thead><tbody>' +
        (ldg.length ? ldg.map(function (x) { return '<tr><td class="mono">' + x.id + '</td><td class="mono">' + x.acc + '</td><td class="num">' + (x.dr ? U.nf(x.dr) : '—') + '</td><td class="num">' + (x.cr ? U.nf(x.cr) : '—') + '</td></tr>'; }).join('') : C.emptyRow(4, 'Chưa có bút toán. Giao dịch chưa tới bước Sổ cái.')) + '</tbody></table></div></section></div>';
    },
    act: { ledger: function () { goWith('SoCai', { q: App.local().sel, acc: '', type: '' }); } }
  };

  /* ---------- SCR-05 Thu tiền ---------- */
  var PROV = [['VNPay', 1012400000, '98,9%'], ['Bank API', 764300000, '99,5%'], ['MoMo', 486900000, '95,2%'], ['ZaloPay', 182080000, '96,8%']];
  var CH = [['APP', '1,18 tỷ ₫', '1.102 order'], ['WEB', '524 tr ₫', '488 order'], ['STORE', '362 tr ₫', '301 order'], ['ZALO', '214 tr ₫', '246 order'], ['TELE · FB', '119 tr ₫', '138 order'], ['OTHER', '46 tr ₫', '43 order · cần gán kênh']];
  function orderSteps(o) {
    var reached = { CREATED: 0, PENDING: 0, FAILED: 0, UNKNOWN: 1, PAID: 2, COMPLETED: 4 }[o.st];
    var def = [['Tạo order', 'Ứng dụng ngành gọi Gateway, đã kiểm hạn mức'], ['Khách trả tiền', 'QR / link từ ' + o.prov], ['Nhà cung cấp báo đã thu', 'Webhook có chữ ký, khớp số tiền'], ['Core ghi sổ', 'Bút toán kép, tính phí 2%'], ['Báo ứng dụng ngành', 'Webhook payment.completed']];
    return def.map(function (s, k) {
      var done = o.st === 'COMPLETED' || k <= reached, stop = !done && k === reached + 1;
      var sub = s[1], state = done ? 'done' : (stop ? 'stop' : 'todo');
      if (stop && o.st === 'PAID') { sub = 'Chưa ghi sổ 14 phút · đang thử lại cùng requestId'; state = 'bad'; }
      else if (stop && o.st === 'FAILED') { sub = 'Khách không hoàn tất, order hết hạn'; state = 'bad'; }
      else if (stop && o.st === 'UNKNOWN') { sub = 'Chưa rõ kết quả, cần tra soát với nhà cung cấp'; state = 'violet'; }
      else if (stop) sub = 'Đang chờ';
      else if (!done) sub = 'Chưa tới';
      return { name: s[0], sub: sub, state: state };
    });
  }
  function renderThuTien(ctx) {
    var d = ctx.d, l = ctx.l, oc = d.orderCounts;
    var rows = d.orders.filter(function (o) { return (l.tab === 'ALL' || o.st === l.tab) && U.includes(o.id + ' ' + o.org, l.q); });
    var o = d.orders.filter(function (x) { return x.id === l.sel; })[0];
    var kpis = '<section aria-label="Chỉ số thu tiền" class="grid-k">' + C.kpi('Đã thu và ghi sổ', '2.445.680.000 ₫', U.nf(oc.COMPLETED) + ' order · ▲ 6,1% so với hôm qua', { dark: true }) +
      C.kpi('Đang chờ khách trả', '86.200.000 ₫', oc.PENDING + ' order PENDING', { act: 'tab', arg: 'PENDING' }) +
      C.kpi('Đã thu, chưa ghi sổ', '9.150.000 ₫', oc.PAID + ' order PAID · quá 10 phút', { act: 'tab', arg: 'PAID', color: 'var(--bad)' }) +
      C.kpi('Tỷ lệ thành công', '97,6%', oc.FAILED + ' thất bại · ' + d.txnStats.UNKNOWN + ' chưa rõ', {}) + '</section>';
    var maxP = PROV[0][1];
    var prov = '<section class="card pad" style="flex:1 1 360px;display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px"><h2>Thu theo nhà cung cấp</h2><span class="small muted2">Đã ghi sổ · trước phí nhà cung cấp</span></div>' + PROV.map(function (p) {
      return '<div style="display:grid;grid-template-columns:80px 1fr auto 52px;gap:10px;align-items:center" class="s13"><span>' + p[0] + '</span><div class="bar"><div style="width:' + Math.round(p[1] / maxP * 100) + '%"></div></div><b class="num">' + U.vnd(p[1]) + '</b><span class="small muted2" style="text-align:right">' + p[2] + '</span></div>';
    }).join('') + '</section>';
    var chs = '<section class="card pad" style="flex:1 1 360px;display:flex;flex-direction:column;gap:12px"><h2>Thu theo kênh nguồn</h2><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + CH.map(function (c) {
      return '<div style="background:#F8FAFC;border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:2px"><span class="small muted2" style="font-weight:600">' + e(c[0]) + '</span><b>' + e(c[1]) + '</b><span class="small" style="color:' + (c[0] === 'OTHER' ? 'var(--warn)' : 'var(--muted-2)') + '">' + e(c[2]) + '</span></div>';
    }).join('') + '</div></section>';
    var tabs = '<div class="chips" role="group" aria-label="Lọc trạng thái">' + [['ALL', 'Tất cả'], ['CREATED', 'Mới tạo'], ['PENDING', 'Chờ trả'], ['PAID', 'Đã trả, chưa ghi sổ'], ['COMPLETED', 'Hoàn tất'], ['FAILED', 'Thất bại']].map(function (t) {
      return C.chipBtn(t[1] + ' · ' + U.nf(oc[t[0]]), l.tab === t[0], 'tab', t[0]);
    }).join('') + '</div>';
    var table = '<section class="card" style="flex:3 1 560px"><div class="chead">' + tabs + C.input('q', l.q, { ph: 'Tìm ORD, tổ chức…', live: true, label: 'Tìm order', style: 'min-width:220px' }) + '</div>' +
      '<div class="scroll"><table class="t"><thead><tr><th scope="col">Order</th><th scope="col">Tổ chức</th><th scope="col">Kênh</th><th scope="col">Nhà cung cấp</th><th class="num" scope="col">Số tiền</th><th class="num" scope="col">Phí</th><th scope="col">Trạng thái</th><th scope="col">Lúc tạo</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) { var f = fee(x); return '<tr class="click' + (l.sel === x.id ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td>' + e(x.org) + '</td><td>' + x.ch + '</td><td>' + e(x.prov) + '</td><td class="num">' + U.vnd(x.amount) + '</td><td class="num">' + (f ? U.vnd(f) : '—') + '</td><td>' + C.stPill(x.st) + (d.refunds[x.id] ? ' ' + C.pill('Hoàn: ' + d.refunds[x.id]) : '') + '</td><td>' + x.time + '</td></tr>'; }).join('') : C.emptyRow(8, 'Không có order ở trạng thái này')) +
      '</tbody></table></div><p class="foot">' + rows.length + ' order mẫu gần nhất. Số trên nút lọc là tổng trong ngày.</p></section>';
    var aside = '';
    if (o) {
      var f = fee(o), tx = txnByOrder(d, o.id);
      aside = '<aside class="card pad" style="flex:1 1 300px;display:flex;flex-direction:column;gap:14px" aria-label="Chi tiết order"><div><div style="display:flex;justify-content:space-between"><span class="small muted2">Chi tiết order</span>' + C.stPill(o.st) + '</div><h2 class="mono" style="font-size:15px">' + o.id + '</h2><span style="font-size:20px;font-weight:700">' + U.vnd(o.amount) + '</span></div>' +
        '<div class="kvg"><span>Tổ chức</span><span>' + e(o.org) + '</span><span>Kênh · Nhà cung cấp</span><span>' + o.ch + ' · ' + e(o.prov) + '</span><span>Phí</span><span>' + (f ? U.vnd(f) : '—') + '</span><span>Thực nhận vào ví</span><span>' + (f ? U.vnd(o.amount - f) : '—') + '</span><span>requestId</span><span class="mono">req_' + o.id.slice(4) + '_a91f</span></div>' +
        C.timeline(orderSteps(o)) +
        '<div class="acts">' + (tx && Auth.canSee('TraCuu') ? '<button type="button" class="btn2 sm" data-act="trace">Truy vết giao dịch</button>' : '') +
        (o.st === 'COMPLETED' ? (d.refunds[o.id] ? '<span class="small">Yêu cầu hoàn: <b>' + e(d.refunds[o.id]) + '</b></span>' : (Auth.can('refund:create') ? '<button type="button" class="btn2 sm red" data-act="refund">Yêu cầu hoàn tiền</button>' : '')) : '') + '</div></aside>';
    } else aside = '<aside class="card state" style="flex:1 1 300px"><h2>Chọn một order</h2><p>Bấm vào một dòng để xem tiến trình thu tiền.</p></aside>';
    return '<div class="page">' + C.header('Giao dịch & thanh toán › Thu tiền', 'Thu tiền', 'SCR-05 · UC-PM-01 · payment:view', 'Các order thu tiền do ứng dụng ngành tạo. Tiền chỉ được tính khi Core đã ghi sổ (COMPLETED).',
      '<button type="button" class="btn2">Hôm nay, ' + U.TODAY + '</button><button type="button" class="btn2" data-act="export">Xuất CSV</button>') + C.toastHtml(ctx.ui.toast) + kpis + '<div class="row stretch">' + prov + chs + '</div><div class="row stretch">' + table + aside + '</div></div>';
  }
  Screens.ThuTien = {
    init: function () { return { tab: 'ALL', q: '', sel: 'ORD-88213' }; },
    render: renderThuTien,
    act: {
      tab: function (v) { App.local().tab = v; App.render(); },
      pick: function (id) { App.local().sel = id; App.render(); },
      trace: function () { var tx = txnByOrder(Store.get(), App.local().sel); goWith('TraCuu', { sel: tx.id, q: '', st: '', prov: '', ch: '' }); },
      export: function () {
        var d = Store.get(), l = App.local(), rows = d.orders.filter(function (o) { return (l.tab === 'ALL' || o.st === l.tab) && U.includes(o.id + ' ' + o.org, l.q); });
        U.downloadCsv('thu-tien.csv', ['Order', 'Tổ chức', 'Kênh', 'Nhà cung cấp', 'Số tiền', 'Phí', 'Trạng thái', 'Lúc tạo'], rows.map(function (o) { return [o.id, o.org, o.ch, o.prov, o.amount, fee(o), o.st, o.time]; }));
        App.result({ ok: true, msg: 'Đã xuất ' + rows.length + ' order.' });
      },
      refund: function () {
        var id = App.local().sel;
        App.openModal({ title: 'Yêu cầu hoàn tiền ' + id, body: '<p class="s13 muted" style="margin:0">Yêu cầu vào Hàng chờ duyệt cho Kế toán trưởng. Tiền chỉ hoàn sau khi được duyệt; khi duyệt, Core ghi bút toán hoàn ở Sổ cái.</p>', ok: 'Gửi yêu cầu', onOk: function (r) { return WF.requestRefund(id, r); } });
      }
    }
  };

  /* ---------- SCR-07 Chi tiền ---------- */
  function renderChiTien(ctx) {
    var d = ctx.d, l = ctx.l, f = l.f, can = Auth.can('payout:create');
    var checks = WF.payoutChecks(f), t = WF.tierOf(f.amount || 0), okN = checks.filter(function (c) { return c.ok; }).length;
    var dis = can ? '' : ' disabled';
    var inp = function (k, ph, extra) { return C.input('f.' + k, f[k], { cls: 'lg', ph: ph }).replace('<input', '<input' + dis + (extra || '')); };
    var toOk = String(f.to || '').trim(), accOk = String(f.account || '').trim();
    var form = '<section class="card pad" style="flex:3 1 480px;display:flex;flex-direction:column;gap:14px" aria-labelledby="new-po"><div style="display:flex;justify-content:space-between;align-items:center"><h2 id="new-po">Lệnh chi mới</h2>' + C.pill((d.payoutDraft.saved ? 'Nháp đã lưu' : 'Nháp') + ' · ' + d.payoutDraft.id, 'mute') + '</div>' +
      (can ? '' : '<div class="banner warn">' + e(Auth.roleName()) + ' chỉ xem. Lập lệnh chi là quyền của Thủ quỹ (payout:create).</div>') +
      '<label class="fld">Tài khoản nguồn<select class="sel lg"' + dis + '><option>BANK_TRUST · VCB ****8821</option></select></label>' +
      '<div class="kv2"><span>Số dư khả dụng</span><span>' + U.vnd(d.balances.available) + '</span><span>Hạn mức ngày còn lại</span><span>' + U.vnd(d.balances.dailyLimitLeft) + '</span></div>' +
      '<label class="fld">Người nhận' + inp('to', 'Tên đơn vị nhận') + '<span class="fhelp ' + (toOk ? 'ok' : 'warn') + '">' + (toOk ? '✓ Đã xác minh tên với ngân hàng nhận' : 'Chưa nhập người nhận') + '</span></label>' +
      '<label class="fld">Tài khoản nhận' + inp('account', 'Ngân hàng · số tài khoản') + '<span class="fhelp ' + (accOk ? 'ok' : 'warn') + '">' + (accOk ? '✓ Ngân hàng nhận sẵn sàng' : 'Chưa nhập tài khoản nhận') + '</span></label>' +
      '<label class="fld">Số tiền (₫)' + inp('amountText', 'Ví dụ 240.000.000', ' inputmode="numeric" data-live="1"') +
      '<span class="fhelp ' + (t ? 'ok' : 'bad') + '">' + (f.amount ? (t ? t.label + ' (' + t.range + ') · cần duyệt ' + t.levels + ' cấp' : 'Vượt hạn mức mỗi giao dịch ' + U.short(d.balances.perTxnLimit) + ', không gửi duyệt được') : 'Nhập số tiền để xem bậc duyệt') + '</span></label>' +
      '<label class="fld">Nội dung chi' + inp('memo', 'Nội dung, số hợp đồng') + '</label>' +
      '<div class="acts"><button type="button" class="btn2" data-act="save"' + dis + '>Lưu nháp</button><button type="button" class="btn" data-act="submit"' + (can && okN === 6 ? '' : ' disabled') + '>Gửi duyệt lệnh chi</button></div></section>';
    var two = t && t.levels === 2;
    var chain = [{ name: 'Tạo · Thủ quỹ (TR)', sub: Auth.userName('tq') + ' · ' + (can ? 'đang lập' : 'người lập'), state: 'done' }, { name: '1 · Kế toán trưởng (CA)', sub: Auth.userName('ktt') + ' · chờ', state: 'todo' }];
    if (two) chain.push({ name: '2 · CFO', sub: 'Chưa phân công · chờ cấp 1', state: 'todo' });
    var side = '<div style="flex:2 1 320px;display:flex;flex-direction:column;gap:16px"><section class="card pad" style="display:flex;flex-direction:column;gap:12px"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Kiểm tra</h2>' + C.pill(okN + '/6 đạt', okN === 6 ? 'ok' : 'bad') + '</div>' + checks.map(function (c) { return C.checkRow(c.ok, c.t, c.v); }).join('') + '</section>' +
      '<section class="card pad" style="display:flex;flex-direction:column;gap:12px"><h2>Chuỗi duyệt ' + (two ? '2' : '1') + ' cấp</h2>' + C.timeline(chain) + '<p class="note" style="margin:0">Bậc: ' + WF.TIERS.map(function (x) { return x.label + ' ' + x.range + ' (' + x.levels + ' cấp)'; }).join(' · ') + '. Trên ' + U.short(d.balances.perTxnLimit) + ' bị chặn.</p></section></div>';
    var list = '<section class="card"><div class="chead"><h2>Lệnh chi gần đây</h2></div><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã lệnh</th><th scope="col">Người nhận</th><th class="num" scope="col">Số tiền</th><th scope="col">Ngân hàng nhận</th><th scope="col">Trạng thái</th><th scope="col">Người tạo</th><th scope="col">Duyệt</th></tr></thead><tbody>' +
      d.payouts.map(function (p) { return '<tr><td class="mono">' + p.id + '</td><td>' + e(p.to) + '</td><td class="num">' + U.vnd(p.amount) + '</td><td>' + e(p.bank) + '</td><td>' + C.pill(p.status, p.status === 'Chờ cấp 2' ? 'info' : null) + '</td><td>' + e(p.by) + '</td><td>' + e(p.ap) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    return '<div class="page">' + C.header('Giao dịch & thanh toán › Chi tiền', 'Chi tiền', 'SCR-07 · UC-PO-01 · payout:create', 'Tiền chỉ rời tài khoản sau khi đủ cấp duyệt. Người tạo, người duyệt cấp 1 và cấp 2 phải khác nhau.') + C.toastHtml(ctx.ui.toast) +
      '<div class="row stretch">' + form + side + '</div>' + list + '</div>';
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
  var AGE = [['', 'Tất cả'], ['lt3', 'Dưới 3 ngày'], ['3-7', '3–7 ngày'], ['gt7', 'Trên 7 ngày']];
  function ageOk(a, k) { return !k || (k === 'lt3' ? a < 3 : k === '3-7' ? a >= 3 && a <= 7 : a > 7); }
  function ageTone(a) { return a > 7 ? 'bad' : (a > 3 ? 'warn' : 'ok'); }
  function susLog(s) {
    return [{ t: 'Vào tiền treo từ sao kê VCB (BANK_ONLY)', w: 'Hệ thống · ' + (s.age === 0 ? 'hôm nay' : s.age + ' ngày trước') }]
      .concat(s.owner !== 'Chưa gán' ? [{ t: 'Phân công phụ trách', w: 'Nguyễn Thu Hà (CA) · 1 ngày sau' }] : [])
      .concat(s.age > 7 ? [{ t: 'Quá 7 ngày, đã leo thang Kế toán trưởng', w: s.owner }] : (s.owner !== 'Chưa gán' ? [{ t: 'Đã liên hệ tổ chức để xác nhận', w: s.owner }] : []))
      .concat(s.log || []);
  }
  function renderTienTreo(ctx) {
    var d = ctx.d, l = ctx.l, all = d.suspense.filter(function (s) { return s.status !== 'DONE'; });
    var rows = d.suspense.filter(function (s) { return (l.done || s.status !== 'DONE') && ageOk(s.age, l.age) && (!l.reason || s.reason === l.reason); });
    var s = d.suspense.filter(function (x) { return x.id === l.sel; })[0] || rows[0];
    var sum = function (a) { return a.reduce(function (t, x) { return t + x.amount; }, 0); };
    var o3 = all.filter(function (x) { return x.age > 3; }), o7 = all.filter(function (x) { return x.age > 7; }), sug = all.filter(function (x) { return x.conf >= 80; });
    var kpis = '<section aria-label="Chỉ số tiền treo" class="grid-k">' + C.kpi('Tổng tiền treo', U.vnd(sum(all)), all.length + ' khoản', { dark: true }) +
      C.kpi('Quá 3 ngày', o3.length + ' khoản', U.vnd(sum(o3)), { color: 'var(--warn)' }) + C.kpi('Quá 7 ngày · đã leo thang', o7.length + ' khoản', U.vnd(sum(o7)), { color: 'var(--bad)' }) +
      C.kpi('Đã có gợi ý khớp', sug.length + ' khoản', 'Độ tin cậy từ 80%', {}) + '</section>';
    var filt = '<div class="chips"><span class="small muted2">Tuổi:</span>' + AGE.map(function (a) { return C.chipBtn(a[1], l.age === a[0], 'age', a[0]); }).join('') +
      '<span style="width:12px"></span><span class="small muted2">Lý do:</span>' + C.select('reason', [['', 'Tất cả'], 'Thiếu mã order', 'Sai số tiền', 'Chưa rõ chủ'], l.reason) +
      '<label class="small" style="display:flex;gap:6px;align-items:center;margin-left:8px"><input type="checkbox" data-model="done"' + (l.done ? ' checked' : '') + '> Hiện khoản đã gán</label></div>';
    var table = '<section class="card" style="flex:3 1 600px"><div class="scroll"><table class="t"><thead><tr><th scope="col">Mã khoản</th><th class="num" scope="col">Số tiền</th><th scope="col">Tuổi</th><th scope="col">Lý do</th><th scope="col">Gợi ý khớp</th><th scope="col">Người phụ trách</th><th scope="col">Thao tác</th></tr></thead><tbody>' +
      (rows.length ? rows.map(function (x) {
        var act = x.status === 'PENDING' ? C.pill('Chờ duyệt gán', 'info') : x.status === 'DONE' ? C.pill('Đã gán', 'ok') :
          (WF.canAssign(x) ? '<button type="button" class="btn xs" data-act="assign" data-arg="' + x.id + '">Gán và ghi sổ</button>' : '<span class="small muted2">' + (Auth.can('suspense:resolve') ? (x.sug ? 'Người khác phụ trách' : 'Chưa có gợi ý') : '—') + '</span>');
        return '<tr class="click' + (s && s.id === x.id ? ' sel' : '') + '" data-act="pick" data-arg="' + x.id + '"><td><button type="button" class="linkbtn mono" data-act="pick" data-arg="' + x.id + '">' + x.id + '</button></td><td class="num">' + U.vnd(x.amount) + '</td><td>' + C.pill(x.age + ' ngày', ageTone(x.age)) + '</td><td>' + e(x.reason) + '</td><td>' + (x.sug ? '<span class="mono">' + e(x.sug) + '</span> <span class="small muted2">Tin cậy ' + x.conf + '%</span>' : '<span class="muted2">— Chưa có gợi ý</span>') + '</td><td>' + e(x.owner) + '</td><td>' + act + '</td></tr>';
      }).join('') : C.emptyRow(7, 'Không có khoản treo khớp bộ lọc.')) + '</tbody></table></div></section>';
    var aside = s ? '<aside class="card pad" style="flex:1 1 300px;display:flex;flex-direction:column;gap:14px" aria-label="Lịch sử xử lý"><div><span class="small muted2">Lịch sử xử lý</span><h2 style="font-size:15px">' + s.id + ' · ' + U.vnd(s.amount) + '</h2><span class="small muted">Nội dung CK: “' + e(s.memo) + '”</span></div>' +
      '<div class="note"><b>Gợi ý khớp tốt nhất</b><br>' + (s.sug ? e(s.sug) + ' · ' + (s.org || 'Cầm đồ Hà Nội') + '<br>Độ tin cậy ' + s.conf + '% · khớp số tiền và nội dung' : 'Chưa có gợi ý') + '</div>' +
      C.timeline(susLog(s).map(function (x, i, a) { return { name: x.t, sub: x.w, state: i === a.length - 1 && s.status !== 'DONE' ? 'stop' : 'done' }; })) +
      '<p class="note" style="margin:0">Gán tay sinh bút toán Nợ SUSPENSE, Có USER_AVAILABLE sau khi Kế toán trưởng duyệt. Người gán không duyệt được đề xuất của mình.</p></aside>' :
      '<aside class="card state" style="flex:1 1 300px"><h2>Chọn một khoản</h2></aside>';
    return '<div class="page">' + C.header('Giao dịch & thanh toán › Tiền treo', 'Tiền treo (SUSPENSE)', 'SCR-08 · UC-SU-01 · suspense:resolve', 'Tiền đã về tài khoản nhưng chưa biết thuộc order nào. Mỗi khoản cần người phụ trách và hạn xử lý.') + C.toastHtml(ctx.ui.toast) + kpis + filt + '<div class="row stretch">' + table + aside + '</div></div>';
  }
  Screens.TienTreo = {
    init: function () { return { age: '', reason: '', done: false, sel: 'SUS-1042' }; },
    render: renderTienTreo,
    act: {
      age: function (v) { App.local().age = v; App.render(); },
      pick: function (id) { App.local().sel = id; App.render(); },
      assign: function (id) {
        var s = Store.get().suspense.filter(function (x) { return x.id === id; })[0], t = WF.tierOf(s.amount);
        App.local().sel = id;
        App.openModal({ title: 'Gán ' + s.id + ' vào ' + s.sug + '?', body: '<div class="kv2"><span>Số tiền</span><span>' + U.vnd(s.amount) + '</span><span>Bút toán sau duyệt</span><span>Nợ SUSPENSE / Có USER_AVAILABLE</span><span>Người duyệt</span><span>Kế toán trưởng · ' + (t ? t.label.toLowerCase() : '') + '</span></div>',
          label: 'Lý do gán (bắt buộc)', ph: 'VD: Khách xác nhận qua hotline, nội dung CK thiếu mã order', ok: 'Gửi duyệt', onOk: function (r) { return WF.assignSuspense(s.id, r); } });
      }
    }
  };
})();
