/* Điều khiển chính: trạng thái, phân quyền, quy trình đầu cuối, vẽ lại giao diện */
(function () {
  var U = UI;
  var state = {
    screen: 'dfin', role: 'CA', cf: '', gm: '', stmt: 'idle', lock: 'free', ovr: false, msg: '',
    proc: '', step: 0, np: 0, pTab: 'ov', cmpF: 'all', glF: 'all', licF: 'all'
  };

  /* Khôi phục vai trò và màn từ địa chỉ (#CA/dfin) để tải lại trang không mất chỗ */
  (function readHash() {
    var p = location.hash.replace('#', '').split('/');
    if (p[0] && D.RN[p[0]]) state.role = p[0];
    if (p[1] && D.NAV.some(function (d) { return d.id === p[1]; })) state.screen = p[1];
  })();

  function setState(patch, opts) {
    var prevScreen = state.screen;
    Object.keys(patch).forEach(function (k) { state[k] = patch[k]; });
    render();
    if ((opts && opts.top) || state.screen !== prevScreen) window.scrollTo(0, 0);
  }

  function permissions(role) {
    var has = function (list) { return list.indexOf(role) >= 0; };
    var can = {
      approve: role === 'CA' || role === 'CFO', payout: role === 'TR', assign: role === 'RC', close: role === 'CA', closeMake: role === 'AC', refund: role === 'S1',
      adjust: role === 'AC' || role === 'RC', edit: has(['CA', 'AC', 'RC']), override: role === 'CA', attrib: has(['CA', 'AC', 'RC', 'PM']),
      chEdit: role === 'PM', chApprove: role === 'RK', chBlock: role === 'RK', cred: role === 'IE', import: role === 'RC', resolve: role === 'RC' || role === 'AC',
      seeFee: role !== 'TR', newp: role === 'AD' || role === 'IE', pkg: role === 'PM', padmin: role === 'AD', pdecide: role === 'RK', pscope: role === 'PT'
    };
    var cannot = {};
    Object.keys(can).forEach(function (k) { cannot[k] = !can[k]; });
    return { can: can, cannot: cannot };
  }

  function visibleNav(role) {
    return D.NAV.filter(function (d) { return d.roles === '*' || d.roles.split(' ').indexOf(role) >= 0; });
  }

  /* ---------- Quy trình đầu cuối ---------- */
  function applyStep(id, i) {
    var s = D.PROC[id].steps[i];
    setState({ proc: id, step: i, role: s.r || state.role, screen: s.s, stmt: s.st || 'idle', np: s.np !== undefined ? s.np : 0, pTab: s.tab || 'ov', cf: '', gm: '', lock: 'free', ovr: false, msg: '' }, { top: true });
  }
  var actions = {
    stepNext: function () {
      var p = D.PROC[state.proc];
      if (!p) return;
      if (state.step < p.steps.length - 1) applyStep(state.proc, state.step + 1);
      else setState({ proc: '' });
    },
    stepPrev: function () { if (D.PROC[state.proc] && state.step > 0) applyStep(state.proc, state.step - 1); },
    stepTo: function (arg) { applyStep(state.proc, Number(arg)); },
    procStart: function (arg) { applyStep(arg, 0); },
    procExit: function () { setState({ proc: '' }); },
    role: function (code) {
      var home = ['AD', 'PT'].indexOf(code) >= 0 ? 'dpart' : (['S1', 'PM', 'IE', 'RK', 'AU', 'SA'].indexOf(code) >= 0 ? 'ops' : 'dfin');
      setState({ proc: '', role: code, screen: home, cf: '', gm: '' }, { top: true });
    },
    cfOk: function () { var x = D.CF[state.cf]; setState({ gm: x ? x[2] : '', cf: '' }); },
    cfNo: function () { setState({ cf: '' }); },
    closeGm: function () { setState({ gm: '' }); }
  };

  /* ---------- Vẽ ---------- */
  function renderSidebar(nav, screen) {
    var last = '', html = '';
    nav.forEach(function (d) {
      if (d.g !== last) { html += '<div class="nav-head">' + d.g + '</div>'; last = d.g; }
      html += '<button class="nav ' + (d.id === screen ? 'on' : '') + '" data-go="' + d.id + '">' + d.label + '</button>';
    });
    return '<div class="brand"><img src="assets/logo.svg" alt="Nvina" width="30" height="30"><div>Nền tảng thanh toán</div></div>' +
      '<div class="mute" style="font-size:12px;padding:0 12px 12px">CMS quản trị · dữ liệu minh họa</div>' + html;
  }

  function renderProc() {
    var procBtns = Object.keys(D.PROC).map(function (id) {
      return '<button class="rb ' + (state.proc === id ? 'on' : '') + '" data-act="procStart" data-arg="' + id + '">' + D.PROC_LABELS[id] + '</button>';
    }).join('');
    var head = '<div class="head-row" style="gap:8px"><div><b>Chạy quy trình đầu cuối</b> <span class="mute" style="font-size:13px">chọn một quy trình, bấm Tiếp để đi từng bước; mỗi bước tự chuyển đúng vai trò và đúng màn. Thanh toán mặc định tự động; người chỉ xử lý ở Khiếu nại</span></div>' +
      '<div class="row g6">' + procBtns + '</div></div>';
    var p = D.PROC[state.proc];
    if (!p) return '<div class="card proc">' + head + '</div>';
    var total = p.steps.length, i = Math.min(state.step, total - 1), s = p.steps[i];
    var chips = p.steps.map(function (_, k) { return '<button class="rb ' + (k === i ? 'on' : '') + '" data-act="stepTo" data-arg="' + k + '">' + (k + 1) + '</button>'; }).join('');
    var who = s.r ? s.w + ' (vai trò ' + D.RN[s.r] + ')' : s.w;
    return '<div class="card proc">' + head + '<div style="margin-top:12px">' +
      '<div class="head-row" style="align-items:baseline;gap:8px"><div style="font-weight:700">' + p.name + '</div><div class="mute" style="font-size:13px">Bước ' + (i + 1) + ' / ' + total + '</div></div>' +
      '<div class="progress"><div style="width:' + Math.round(((i + 1) / total) * 100) + '%"></div></div>' +
      '<div class="row g6" style="margin-bottom:10px">' + chips + '</div>' +
      '<div class="row g12"><div class="pbox" style="flex:1 1 260px;background:#FAFBFC"><div class="lbl">AI LÀM</div><div style="font-weight:600">' + who + '</div>' +
      '<div class="lbl">Ở MÀN</div><div>' + (D.SN[s.s] || '') + '</div><div class="lbl">TRẠNG THÁI ORDER · BƯỚC LUỒNG 12</div><div>' + s.o + ' · ' + s.f + '</div></div>' +
      '<div class="pbox" style="flex:2 1 360px"><div class="lbl">LÀM GÌ</div><div style="line-height:1.6">' + s.a + '</div><div class="lbl">BẤM GÌ Ở MÀN NÀY</div><div style="line-height:1.6">' + s.p + '</div>' +
      '<div class="lbl">KẾT QUẢ</div><div style="line-height:1.6">' + s.x + '</div></div></div>' +
      '<div class="row g8" style="margin-top:10px"><button class="btn2" data-act="stepPrev">Trước</button><button class="btn" data-act="stepNext">' + (i >= total - 1 ? 'Hoàn tất' : 'Tiếp') + '</button><button class="btn2" data-act="procExit">Thoát quy trình</button></div>' +
      '</div></div>';
  }

  function renderRoleBar(roleName) {
    var btns = D.ROLES.map(function (r) { return '<button class="rb ' + (r.code === state.role ? 'on' : '') + '" data-act="role" data-arg="' + r.code + '">' + r.label + '</button>'; }).join('');
    return '<div class="head-row" style="gap:12px;margin-bottom:6px"><div class="mute" style="font-size:13px">Xem với vai trò (mô phỏng phân quyền):</div><div class="row g6">' + btns + '</div></div>' +
      '<div class="mute" style="font-size:13px;margin-bottom:16px">Đang xem: <b style="color:#1B2430">' + roleName + '</b>. ' + D.RD[state.role] + ' Menu và nút bấm thay đổi theo quyền.</div>';
  }

  function renderConfirm() {
    var out = '';
    var x = D.CF[state.cf];
    if (x) {
      out += '<div class="card" style="border:2px solid #E7C37A;background:#FFFBF0;margin-bottom:16px"><h3>' + x[0] + '</h3><div style="font-size:14px;line-height:1.6;margin-bottom:10px">' + x[1] + '</div>' +
        '<div class="row g8" style="align-items:center"><input placeholder="Lý do (bắt buộc)" style="min-width:260px"><button class="btn" data-act="cfOk">Xác nhận thực hiện</button><button class="btn2" data-act="cfNo">Hủy</button></div>' +
        '<div class="mute" style="font-size:12px;margin-top:8px">Thao tác được ghi nhật ký kiểm toán kèm người làm, thời gian và lý do.</div></div>';
    }
    if (state.gm) out += '<div class="bn green" style="margin-bottom:16px"><div>' + U.esc(state.gm) + '</div><button class="btn2 sm" data-act="closeGm">Đóng</button></div>';
    return out;
  }

  function render() {
    var role = state.role;
    var nav = visibleNav(role);
    var screen = state.screen;
    var isExt = D.EXT.indexOf(screen) >= 0;
    if (isExt && !state.proc) screen = nav[0].id;
    else if (!isExt && !nav.some(function (d) { return d.id === screen; })) screen = nav[0].id;
    state.screen = screen;
    isExt = D.EXT.indexOf(screen) >= 0;

    var roleName = D.ROLES.filter(function (r) { return r.code === role; })[0].label;
    var perm = permissions(role);
    var lk = state.lock;
    var ctx = {
      state: state, role: role, roleName: roleName, can: perm.can, cannot: perm.cannot,
      L: { free: lk === 'free', mine: lk === 'mine', other: lk === 'other', expired: lk === 'expired' }
    };

    document.getElementById('sidebar').innerHTML = renderSidebar(nav, screen);
    var fn = S[screen];
    document.getElementById('main').innerHTML = renderProc() + (isExt ? '' : renderRoleBar(roleName)) + renderConfirm() +
      (fn ? fn(ctx) : '<div class="card">Chưa có màn "' + screen + '".</div>');
    var nextHash = '#' + role + '/' + screen;
    if (location.hash !== nextHash) history.replaceState(null, '', nextHash);
  }

  /* ---------- Bắt sự kiện bấm (ủy quyền sự kiện) ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-go],[data-cf],[data-act],[data-set]');
    if (!el) return;
    var patch = {};
    if (el.dataset.set) { try { patch = JSON.parse(el.dataset.set); } catch (err) { patch = {}; } }
    if (el.dataset.go) { patch.screen = el.dataset.go; patch.proc = ''; }
    if (el.dataset.cf) { patch.cf = el.dataset.cf; patch.gm = ''; }
    if (el.dataset.act) {
      if (Object.keys(patch).length) Object.keys(patch).forEach(function (k) { state[k] = patch[k]; });
      var fn = actions[el.dataset.act];
      if (fn) fn(el.dataset.arg);
      return;
    }
    if (Object.keys(patch).length) setState(patch, { top: !!el.dataset.cf });
  });

  render();
})();
