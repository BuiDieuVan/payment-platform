/* Khung ứng dụng: điều hướng (#/Route), thanh demo, menu bên, sự kiện, modal, toast.
   Mỗi màn đăng ký Screens[route] = { init(): trạng thái cục bộ, render(ctx): html, act: { tên: fn(arg, el) } } */
var Screens = {};
var App = (function () {
  var e = U.esc;
  var ui = { route: '', local: {}, modal: null, toast: null, toggled: {}, q: '', qOpen: false, view: 'ok' };

  function route() { var r = (location.hash || '').replace(/^#\/?/, '').split('?')[0]; return r || ''; }
  function local(r) {
    r = r || ui.route;
    if (!ui.local[r]) ui.local[r] = Screens[r] && Screens[r].init ? Screens[r].init() : {};
    return ui.local[r];
  }
  function go(r, keep) { ui.keepToast = !!keep; if (location.hash === '#/' + r) render(); else location.hash = '#/' + r; }
  function toast(msg, kind) { ui.toast = msg ? { msg: msg, kind: kind || 'ok' } : null; }
  /* Hiện kết quả của service: ok → toast xanh, lỗi → toast đỏ */
  function result(res) { if (res && res.msg) toast(res.msg, res.ok ? 'ok' : 'bad'); render(); return res; }

  /* m: { title, body, warn, label, ok, danger, min, onOk(reason) → {ok,msg} } */
  function openModal(m) { m.reason = ''; m.error = ''; ui.modal = m; render(); setTimeout(function () { var t = document.getElementById('f-modal-reason'); if (t) t.focus(); }, 0); }

  /* ---------- Menu bên ---------- */
  function badgeCount(key) {
    var d = Store.get();
    if (key === 'suspense') return d.suspense.filter(function (s) { return s.status !== 'DONE'; }).length;
    if (key === 'diffs') return d.diffs.filter(function (x) { return x.open; }).length;
    if (key === 'close') return WF.blockers().count;
    if (key === 'queue') return d.approvals.filter(function (a) { return a.status === 'PENDING' && WF.nextRole(a) === Auth.role(); }).length;
    if (key === 'mis') return 3;
    if (App.badgeFns && App.badgeFns[key]) return App.badgeFns[key](d);
    return 0;
  }
  function sidebar() {
    var cur = ui.route, groups = Auth.groups();
    var html = groups.map(function (g) {
      var hasActive = g.items.some(function (i) { return i[2] === cur; });
      var t = ui.toggled[g.id], open = t === undefined ? hasActive : t;
      var sum = g.items.reduce(function (s, i) { return s + (i[3] ? badgeCount(i[3]) : 0); }, 0);
      return '<div><button type="button" class="ghead' + (open ? ' open' : '') + '" data-act="sideToggle" data-arg="' + g.id + '" data-open="' + (open ? 1 : 0) + '" aria-expanded="' + open + '">' +
        C.icon(g.icon, 16, '#7FB8AE') + '<span style="flex:1">' + e(g.label) + '</span>' + (!open && sum ? '<span class="sbadge">' + sum + '</span>' : '') +
        '<span class="chev">' + C.icon(C.I.arrow, 14, '#93A4BD') + '</span></button>' +
        (open ? '<div class="gitems">' + g.items.map(function (i) {
          var n = i[3] ? badgeCount(i[3]) : 0;
          return '<a class="gitem' + (i[2] === cur ? ' on' : '') + '" href="#/' + i[2] + '"' + (i[2] === cur ? ' aria-current="page"' : '') + '><span style="flex:1">' + e(i[1]) + '</span>' + (n ? '<span class="ibadge">' + n + '</span>' : '') + '</a>';
        }).join('') + '</div>' : '') + '</div>';
    }).join('');
    var p = Store.get().period, locked = p.status === 'LOCKED' || p.status === 'REOPEN';
    var initials = Auth.userName().split(' ').slice(-2).map(function (w) { return w[0]; }).join('');
    return '<nav class="side" aria-label="Menu chính">' +
      '<div class="brand"><div class="logo">' + C.icon(C.I.card, 18, '#fff') + '</div><div><b>Nvina Pay</b><small>CMS Nền tảng thanh toán</small></div></div>' +
      '<div class="qsearch">' + C.icon(C.I.search, 16) + '<input type="search" id="f-q" data-model="q" data-live="1" data-global="1" placeholder="Tìm mã TXN, ORD, màn…" aria-label="Tìm nhanh" value="' + e(ui.q) + '">' + quickResults() + '</div>' +
      '<div class="groups">' + html + '</div>' +
      '<div class="sfoot"><div class="period"><i class="' + (locked ? 'locked' : '') + '"></i><span>Kỳ ' + p.name + ' · ' + (locked ? 'đã khóa' : 'đang mở') + '</span></div>' +
      '<div class="me"><div class="avatar">' + e(initials) + '</div><div style="min-width:0"><b>' + e(Auth.userName()) + '</b><small>' + e(Auth.roleName()) + '</small></div>' +
      '<button type="button" aria-label="Đổi vai trò" title="Đổi vai trò ở thanh Demo" data-act="focusRole">' + C.icon(C.I.swap, 16) + '</button></div>' +
      '<button type="button" class="logout" data-act="logout">Đăng xuất</button></div></nav>';
  }
  function quickResults() {
    var q = ui.q.trim();
    if (!q) return '';
    var out = [];
    if (/^(txn|ord|po|sus|apr)/i.test(q)) {
      var up = q.toUpperCase();
      if (/^(TXN|ORD)/.test(up) && Auth.canSee('TraCuu')) out.push(['TraCuu', 'Tìm "' + q + '" trong Tra cứu giao dịch', 'txn']);
      if (/^ORD/.test(up) && Auth.canSee('ThuTien')) out.push(['ThuTien', 'Tìm "' + q + '" trong Tiền thu từ đối tác', 'ord']);
      if (/^PO/.test(up) && Auth.canSee('ChiTien')) out.push(['ChiTien', 'Mở Tiền chi', '']);
      if (/^SUS/.test(up) && Auth.canSee('TienTreo')) out.push(['TienTreo', 'Mở Tiền treo', '']);
      if (/^APR/.test(up) && Auth.canSee('HangChoDuyet')) out.push(['HangChoDuyet', 'Tìm "' + q + '" trong Hàng chờ duyệt', 'apr']);
    }
    Auth.groups().forEach(function (g) { g.items.forEach(function (i) { if (U.includes(i[1] + ' ' + i[0], q)) out.push([i[2], i[0] + ' · ' + i[1], '']); }); });
    if (!out.length) return '<div class="qresults"><a>Không tìm thấy màn hoặc mã phù hợp</a></div>';
    return '<div class="qresults">' + out.slice(0, 8).map(function (o) { return '<a href="#/' + o[0] + '" data-act="quickGo" data-arg="' + e(o[0] + '|' + o[2]) + '">' + e(o[1]) + '</a>'; }).join('') + '</div>';
  }

  /* ---------- Thanh demo ---------- */
  function demoBar() {
    var d = Store.get(), r = Auth.role();
    var opts = Object.keys(Auth.ROLES).map(function (k) { return '<option value="' + k + '"' + (k === r ? ' selected' : '') + '>' + e(Auth.ROLES[k][0]) + '</option>'; }).join('');
    var viewSel = ui.route === 'Main' ? '<label>Dữ liệu <select data-act-change="setView">' + [['ok', 'Bình thường'], ['load', 'Đang tải'], ['empty', 'Rỗng'], ['err', 'Lỗi tải']].map(function (o) { return '<option value="' + o[0] + '"' + (ui.view === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' : '';
    var hint = ui.route === 'ChotKy' ? '<span class="hint">Thử: Kế toán viên gửi duyệt → Kế toán trưởng duyệt → Kế toán trưởng đề nghị mở lại → CFO duyệt</span>' : '';
    return '<div class="demo" aria-label="Chế độ demo"><span class="tag">Demo</span><label>Vai trò <select id="f-role" data-act-change="setRole">' + opts + '</select></label>' +
      '<label>Menu <select id="f-menu" data-act-change="setMenu"><option value="all"' + (Auth.menuMode() === 'all' ? ' selected' : '') + '>Đủ 8 nhóm (như thiết kế)</option><option value="role"' + (Auth.menuMode() === 'role' ? ' selected' : '') + '>Theo vai trò</option></select></label>' + viewSel +
      '<button type="button" data-act="demoResolve">' + (d.demo.backup ? 'Khôi phục ' + Object.keys(d.demo.backup.diffs).length + ' chênh lệch, ' + Object.keys(d.demo.backup.apr).length + ' yêu cầu' : 'Giả lập: xử lý hết mục đang chặn') + '</button>' +
      '<button type="button" data-act="demoReset" style="color:#C9D4E5">Làm lại từ đầu</button>' + hint + '</div>';
  }

  function noAccess() {
    return '<div class="page"><section class="card state" role="alert"><h2>Vai trò ' + e(Auth.roleName()) + ' không có quyền mở màn này</h2><p>Màn không nằm trong menu của vai trò đang chọn. Đổi vai trò ở thanh Demo hoặc quay về trang chính.</p><a class="btn" href="#/' + Auth.homeRoute() + '">Về trang chính</a></section></div>';
  }

  /* ---------- Vẽ ---------- */
  function render() {
    var r = route();
    if (!r || !Screens[r]) { location.replace('#/' + Auth.homeRoute()); return; }
    if (r !== ui.route) { ui.route = r; if (!ui.keepToast) ui.toast = null; ui.keepToast = false; ui.modal = null; ui.qOpen = false; }
    var focus = document.activeElement, fid = focus && focus.id, s0 = focus && focus.selectionStart, s1 = focus && focus.selectionEnd;
    var scr = Screens[r];
    var auth = Store.get().session.auth;
    if (auth && auth.loggedIn === false && !scr.bare) { location.replace('#/DangNhap'); return; }
    var ctx = { d: Store.get(), l: local(r), ui: ui, role: Auth.role() };
    /* Màn đứng riêng, không có menu (ví dụ Đăng nhập) */
    if (scr.bare) {
      document.getElementById('app').innerHTML = scr.render(ctx) + (ui.modal ? (ui.modal.html ? ui.modal.html() : C.reasonDialog(ui.modal)) : '');
      document.title = (scr.title || '') + ' · CMS Nền tảng thanh toán';
      if (fid) { var b = document.getElementById(fid); if (b) { b.focus(); try { if (s0 != null) b.setSelectionRange(s0, s1); } catch (x) { /* */ } } }
      return;
    }
    var body = Auth.canSee(r) ? scr.render(ctx) : noAccess();
    document.getElementById('app').innerHTML = '<div class="shell">' + demoBar() + '<div class="body"><div class="side-wrap">' + sidebar() + '</div><main id="main">' + body + '</main></div>' + (ui.modal ? (ui.modal.html ? ui.modal.html() : C.reasonDialog(ui.modal)) : '') + '</div>';
    document.title = (Auth.findItem(r) ? Auth.findItem(r).it[1] + ' · ' : '') + 'CMS Nền tảng thanh toán';
    if (fid) { var el = document.getElementById(fid); if (el) { el.focus(); try { if (s0 != null) el.setSelectionRange(s0, s1); } catch (x) { /* select, number */ } } }
  }

  /* ---------- Sự kiện ---------- */
  var GLOBAL = {
    toastClose: function () { ui.toast = null; render(); },
    sideToggle: function (id, el) { ui.toggled[id] = el.getAttribute('data-open') !== '1'; render(); },
    logout: function () { if (window.WF2) { WF2.logout(); ui.local = {}; go('DangNhap'); } },
    focusRole: function () { var s = document.getElementById('f-role'); if (s) s.focus(); },
    quickGo: function (arg) { var p = arg.split('|'); if (p[1]) { local(p[0]).q = ui.q.trim(); } ui.q = ''; },
    demoResolve: function () { WF.demoResolve(); var bk = Store.get().demo.backup; toast(bk ? 'Đã giả lập xử lý hết ' + Object.keys(bk.diffs).length + ' chênh lệch và ' + Object.keys(bk.apr).length + ' lệnh chi chờ duyệt.' : 'Đã khôi phục dữ liệu chặn.', 'info'); render(); },
    demoReset: function () { Store.reset(); ui.local = {}; ui.modal = null; toast('Đã đưa dữ liệu demo về ban đầu.', 'info'); render(); },
    modalClose: function () { ui.modal = null; render(); },
    modalBackdrop: function (a, el, ev) { if (ev.target === el) { ui.modal = null; render(); } },
    modalOk: function () {
      var m = ui.modal; if (!m) return;
      var res = m.onOk(m.reason || '', m);
      if (res && !res.ok) { m.error = res.msg; render(); return; }
      ui.modal = null; result(res);
    }
  };
  function setModel(path, val) {
    if (path === 'q') { ui.q = val; return; }
    if (path.indexOf('modal.') === 0) { if (ui.modal) ui.modal[path.slice(6)] = val; return; }
    var parts = path.split('.'), o = local();
    for (var i = 0; i < parts.length - 1; i++) o = o[parts[i]] || (o[parts[i]] = {});
    o[parts[parts.length - 1]] = val;
  }
  function onClick(ev) {
    var el = ev.target.closest('[data-act]');
    if (!el || el.disabled) return;
    var name = el.getAttribute('data-act'), arg = el.getAttribute('data-arg');
    var scr = Screens[ui.route];
    var fn = (scr && scr.act && scr.act[name]) || GLOBAL[name];
    if (!fn) return;
    if (el.tagName === 'BUTTON' || el.getAttribute('href') === '#') ev.preventDefault();
    fn(arg, el, ev);
  }
  function onInput(ev) {
    var el = ev.target, m = el.getAttribute && el.getAttribute('data-model');
    if (!m) return;
    setModel(m, el.type === 'checkbox' ? el.checked : el.value);
    if (el.getAttribute('data-live')) render();
  }
  function onChange(ev) {
    var el = ev.target, a = el.getAttribute && el.getAttribute('data-act-change');
    if (a === 'setRole') {
      Store.commit(function (d) { d.session.role = el.value; });
      ui.local = {}; ui.modal = null; toast('Đang xem với vai trò ' + Auth.roleName() + '.', 'info');
      if (!Auth.canSee(ui.route)) { go(Auth.homeRoute()); return; }
      render(); return;
    }
    if (a === 'setMenu') {
      Store.commit(function (d) { d.session.menu = el.value; });
      toast(el.value === 'all' ? 'Menu hiện đủ 8 nhóm như thiết kế. Nút thao tác vẫn theo quyền của vai trò.' : 'Menu chỉ hiện nhóm mà ' + Auth.roleName() + ' được thấy.', 'info');
      if (!Auth.canSee(ui.route)) { go(Auth.homeRoute()); return; }
      render(); return;
    }
    if (a === 'setView') { ui.view = el.value; render(); return; }
    var scr = Screens[ui.route];
    if (a && scr && scr.change && scr.change[a]) { scr.change[a](el); return; }
    var m = el.getAttribute && el.getAttribute('data-model');
    if (m && (el.tagName === 'SELECT' || el.type === 'checkbox')) { setModel(m, el.type === 'checkbox' ? el.checked : el.value); render(); }
  }
  function onKey(ev) {
    if (ev.key === 'Escape' && ui.modal) { ui.modal = null; render(); }
    if (ev.key === 'Enter' && ev.target.id === 'f-q') { var a = document.querySelector('.qresults a[href]'); if (a) { a.click(); } }
  }

  function start() {
    document.addEventListener('click', onClick);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });
    Store.subscribe(function () { /* màn vẽ lại sau mỗi thao tác qua result()/render() */ });
    render();
  }
  return { start: start, render: render, go: go, toast: toast, result: result, openModal: openModal, local: local, ui: ui };
})();
