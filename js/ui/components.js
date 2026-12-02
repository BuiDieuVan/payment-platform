/* UI: thành phần dùng chung (menu bên, thanh demo, tiêu đề màn, pill, bảng, modal, toast) */
var C = (function () {
  var e = U.esc;

  /* Màu trạng thái theo chữ – giống Component: Màn danh sách */
  function starts(v, a) { return a.some(function (x) { return v.indexOf(x) === 0; }); }
  function toneOf(v) {
    v = String(v);
    if (v === '—') return 'mute';
    if (starts(v, ['Lỗi một phần', 'Bị chặn'])) return v.indexOf('Bị') === 0 ? 'bad' : 'warn';
    if (starts(v, ['Thất bại', 'Lỗi', 'Từ chối', 'Quá', 'Thiếu', 'Khóa', 'Hết hạn', 'Nghiêm trọng', 'Chặn', 'Vượt'])) return 'bad';
    if (starts(v, ['Chờ', 'Sắp', 'Còn mở', 'Nháp', 'Treo', 'Cần', 'Cảnh báo', 'Thử lại', 'Tạm', 'Đang kết nối', 'Đang xử lý'])) return 'warn';
    if (starts(v, ['Hoạt động', 'Đạt', 'Đã', 'Khớp', 'Hoàn tất', 'Đủ', 'Thành công', 'Đang áp dụng', 'Có', 'Thêm'])) return 'ok';
    return 'info';
  }
  var ST_TONE = { CREATED: 'mute', PENDING: 'info', PAID: 'warn', COMPLETED: 'ok', FAILED: 'bad', UNKNOWN: 'violet' };
  function pill(text, tone) { return '<span class="pill t-' + (tone || toneOf(text)) + '">' + e(text) + '</span>'; }
  function stPill(st) { return pill(st, ST_TONE[st]); }
  function icon(d, size, color) { return '<svg width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"></path></svg>'; }
  var I = {
    warn: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
    arrow: 'm9 6 6 6-6 6', file: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6',
    scale: 'M12 3v18M5 7h14M3 13l2-6 2 6a2.5 2.5 0 0 1-4 0zM17 13l2-6 2 6a2.5 2.5 0 0 1-4 0z',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5', swap: 'M7 7h11l-3-3M17 17H6l3 3', card: 'M2 6h20v13H2zM2 10h20M6 15h4'
  };

  function header(crumb, title, code, sub, right) {
    return '<header class="hdr"><div class="l"><span class="crumb">' + e(crumb) + '</span><div class="tt"><h1>' + e(title) + '</h1>' +
      (code ? '<span class="code">' + e(code) + '</span>' : '<span class="code none">Chưa có mã SCR</span>') + '</div>' +
      (sub ? '<span class="sub">' + e(sub) + '</span>' : '') + '</div>' + (right ? '<div class="acts">' + right + '</div>' : '') + '</header>';
  }
  function kpi(label, value, note, opt) {
    opt = opt || {};
    var tag = opt.go ? 'a href="#/' + opt.go + '"' : (opt.act ? 'button type="button" data-act="' + opt.act + '"' + (opt.arg ? ' data-arg="' + e(opt.arg) + '"' : '') : 'div');
    var end = opt.go ? 'a' : (opt.act ? 'button' : 'div');
    return '<' + tag + ' class="kpi' + (opt.dark ? ' dark' : '') + '"' + (opt.title ? ' title="' + e(opt.title) + '"' : '') + '><span class="l">' + (opt.dot ? '<span class="dot8" style="background:' + opt.dot + '"></span>' : '') + e(label) + '</span>' +
      '<span class="v"' + (opt.color ? ' style="color:' + opt.color + '"' : '') + '>' + e(value) + '</span>' +
      (note ? '<span class="n"' + (opt.noteColor ? ' style="color:' + opt.noteColor + '"' : '') + '>' + e(note) + '</span>' : '') +
      (opt.trend ? '<span class="n" style="color:' + (opt.trendColor || 'var(--muted)') + ';font-weight:500">' + e(opt.trend) + '</span>' : '') + '</' + end + '>';
  }
  function toastHtml(t) {
    if (!t) return '';
    return '<div class="toast ' + (t.kind || 'ok') + '" role="status"><span>' + e(t.msg) + '</span><button type="button" data-act="toastClose" aria-label="Đóng thông báo">×</button></div>';
  }
  function checkRow(ok, title, sub) {
    return '<div style="display:flex;align-items:flex-start;gap:10px;font-size:13px"><span class="cdot ' + (ok ? 'ok' : 'bad') + '" style="width:20px;height:20px;font-size:11px">' + (ok ? '✓' : '✕') + '</span>' +
      '<span style="display:flex;flex-direction:column;gap:1px;flex:1"><span style="font-weight:500">' + e(title) + '</span>' + (sub ? '<span class="small" style="' + (ok ? 'color:var(--muted-2)' : 'color:var(--bad);font-weight:500') + '">' + e(sub) + '</span>' : '') + '</span></div>';
  }
  /* Dòng thời gian dọc: steps [{name, sub, state: done|stop|bad|todo, tone}] */
  function timeline(steps) {
    var col = { done: ['var(--ok-bg)', 'var(--ok)'], stop: ['var(--warn-bg)', 'var(--warn)'], bad: ['var(--bad-bg)', 'var(--bad)'], info: ['var(--info-bg)', 'var(--info)'], violet: ['var(--violet-bg)', 'var(--violet)'], todo: ['var(--mute-bg)', 'var(--muted)'] };
    return '<ol class="tl">' + steps.map(function (s, i) {
      var c = col[s.state] || col.todo;
      return '<li><div class="rail"><span class="sd" style="background:' + c[0] + ';color:' + c[1] + ';border-color:' + c[1] + '">' + (s.state === 'done' ? '✓' : (i + 1)) + '</span>' + (i < steps.length - 1 ? '<i></i>' : '') + '</div>' +
        '<div class="txt"><b>' + e(s.name) + '</b><span style="' + (s.state !== 'done' && s.state !== 'todo' ? 'color:' + c[1] + ';font-weight:500' : '') + '">' + e(s.sub) + '</span></div></li>';
    }).join('') + '</ol>';
  }
  function emptyRow(span, text) { return '<tr><td colspan="' + span + '" class="empty">' + e(text || 'Không có dòng nào khớp bộ lọc.') + '</td></tr>'; }
  function chipBtn(label, on, act, arg, extra) {
    return '<button type="button" class="chip' + (on ? ' on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-act="' + act + '" data-arg="' + e(arg) + '">' + (extra || '') + e(label) + '</button>';
  }
  function select(model, opts, val, cls, live) {
    return '<select class="sel ' + (cls || '') + '" data-model="' + model + '"' + (live ? ' data-live="1"' : '') + '>' + opts.map(function (o) {
      var v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o;
      return '<option value="' + e(v) + '"' + (String(v) === String(val) ? ' selected' : '') + '>' + e(l) + '</option>';
    }).join('') + '</select>';
  }
  function input(model, val, opt) {
    opt = opt || {};
    return '<input class="inp ' + (opt.cls || '') + (opt.err ? ' err' : '') + '" id="f-' + model.replace(/\./g, '-') + '" data-model="' + model + '"' + (opt.live ? ' data-live="1"' : '') + ' type="' + (opt.type || 'text') + '" value="' + e(val) + '"' + (opt.ph ? ' placeholder="' + e(opt.ph) + '"' : '') + (opt.style ? ' style="' + opt.style + '"' : '') + (opt.label ? ' aria-label="' + e(opt.label) + '"' : '') + '>';
  }

  /* Hộp thoại xác nhận có lý do (dùng chung) */
  function reasonDialog(m) {
    var len = String(m.reason || '').trim().length, min = m.min || 10, okBtn = len >= min;
    return '<div class="overlay" data-act="modalBackdrop"><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-h">' +
      '<h2 id="dlg-h">' + e(m.title) + '</h2>' + (m.body || '') +
      (m.warn ? '<div class="note warn">' + e(m.warn) + '</div>' : '') +
      '<label class="fld">' + e(m.label || 'Lý do (tối thiểu ' + min + ' ký tự)') + '<textarea class="inp" id="f-modal-reason" rows="3" data-model="modal.reason" data-live="1" placeholder="' + e(m.ph || '') + '">' + e(m.reason || '') + '</textarea></label>' +
      '<span class="small muted2">Đã nhập ' + len + ' ký tự</span>' +
      (m.error ? '<div class="banner bad" role="alert">' + e(m.error) + '</div>' : '') +
      '<div class="btns"><button type="button" class="btn2" data-act="modalClose">Hủy</button><button type="button" class="btn ' + (m.danger ? 'danger' : '') + '" data-act="modalOk"' + (okBtn ? '' : ' disabled') + '>' + e(m.ok || 'Xác nhận') + '</button></div></div></div>';
  }

  return { toneOf: toneOf, pill: pill, stPill: stPill, ST_TONE: ST_TONE, icon: icon, I: I, header: header, kpi: kpi, toastHtml: toastHtml, checkRow: checkRow, timeline: timeline, emptyRow: emptyRow, chipBtn: chipBtn, select: select, input: input, reasonDialog: reasonDialog };
})();
