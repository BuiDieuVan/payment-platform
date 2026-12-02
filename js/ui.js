/* Hàm dựng HTML dùng chung */
var UI = (function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* Thuộc tính hành động cho nút:
     go: chuyển màn; cf: mở hộp xác nhận; set: gộp vào state; act: gọi hàm trong app */
  function attrs(a) {
    if (!a) return '';
    var out = '';
    if (a.go) out += ' data-go="' + a.go + '"';
    if (a.cf) out += ' data-cf="' + a.cf + '"';
    if (a.act) out += ' data-act="' + a.act + '"';
    if (a.arg !== undefined) out += ' data-arg="' + esc(a.arg) + '"';
    if (a.set) out += " data-set='" + JSON.stringify(a.set).replace(/'/g, '&#39;') + "'";
    if (a.style) out += ' style="' + a.style + '"';
    return out;
  }
  function btn(label, a, cls) { return '<button class="' + (cls || 'btn') + '"' + attrs(a) + '>' + label + '</button>'; }
  function btn2(label, a) { return btn(label, a, 'btn2'); }
  function tg(cls, text) { return '<span class="tg ' + cls + '">' + text + '</span>'; }
  function scr(text) { return '<div class="scr">' + text + '</div>'; }
  function lead(text) { return '<div class="lead">' + text + '</div>'; }
  function lock(text, style) { return '<div class="lock"' + (style ? ' style="' + style + '"' : '') + '>' + text + '</div>'; }
  function mute(text, size) { return '<span class="mute" style="font-size:' + (size || 13) + 'px">' + text + '</span>'; }
  function card(inner, style) { return '<div class="card"' + (style ? ' style="' + style + '"' : '') + '>' + inner + '</div>'; }
  function col(inner) { return '<div class="col">' + inner + '</div>'; }
  function row(inner, cls) { return '<div class="row ' + (cls || '') + '">' + inner + '</div>'; }
  function dot(color, html) { return '<div class="step"><span class="dot" style="background:' + color + '"></span><div>' + html + '</div></div>'; }
  function kpi(label, value, note, color) {
    return '<div class="kpi"><div class="mute" style="font-size:13px">' + label + '</div><div class="v"' + (color ? ' style="color:' + color + '"' : '') + '>' + value + '</div><div class="mute" style="font-size:12px">' + (note || '') + '</div></div>';
  }
  /* rows: mảng các mảng ô; một dòng có thể là { total: true, cells: [...] } */
  function table(heads, rows, opt) {
    opt = opt || {};
    var h = heads ? '<thead><tr>' + heads.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead>' : '';
    var b = rows.map(function (r) {
      var cells = Array.isArray(r) ? r : r.cells;
      var cls = Array.isArray(r) ? '' : (r.total ? ' class="total"' : '');
      return '<tr' + cls + '>' + cells.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
    }).join('');
    return '<table class="t"' + (opt.minWidth ? ' style="min-width:' + opt.minWidth + 'px"' : '') + '>' + h + '<tbody>' + b + '</tbody></table>';
  }
  function flush(inner, title) {
    return '<div class="card flush">' + (title ? '<div style="padding:14px 18px 0"><h3>' + title + '</h3></div>' : '') + inner + '</div>';
  }
  function kvTable(pairs) { return table(null, pairs.map(function (p) { return ['<span class="mute">' + p[0] + '</span>', p[1]]; })); }
  function filter(inputs, selects) {
    var s = (inputs || []).map(function (p) { return '<input placeholder="' + p + '">'; }).join('');
    s += (selects || []).map(function (opts) { return '<select>' + opts.map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select>'; }).join('');
    return '<div class="card filter">' + s + '<button class="btn">Lọc</button><button class="btn2">Xóa lọc</button><span style="flex:1"></span><button class="btn2">Xuất CSV</button><button class="btn2">Xuất Excel</button></div>';
  }
  function pager(text) {
    return '<div class="pager"><div>' + text + '</div><div><button class="rb on">1</button> <button class="rb">2</button> <button class="rb">3</button> <button class="rb">Sau ›</button></div></div>';
  }
  function chips(list) {
    return '<div class="row g6">' + list.map(function (c) { return '<button class="rb ' + (c.on ? 'on' : '') + '"' + attrs(c.a) + '>' + c.label + '</button>'; }).join('') + '</div>';
  }
  function rules(items) { return card('<h3>Quy tắc kiểm tra</h3><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7">' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'); }
  function banner(cls, html, right) { return '<div class="bn ' + cls + '"><div>' + html + '</div>' + (right ? '<div>' + right + '</div>' : '') + '</div>'; }
  function iff(cond, a, b) { return cond ? a : (b || ''); }
  var STATUS_LEGEND = '<div class="mute" style="font-size:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">Trạng thái: ' +
    tg('in', 'CREATED') + ' Mới tạo' + tg('wr', 'PENDING') + ' Chờ nhà cung cấp' + tg('ok', 'PAID') + ' Đã thu tiền' + tg('ok', 'COMPLETED') + ' Đã ghi sổ xong' +
    tg('er', 'FAILED') + ' Thất bại' + tg('er', 'UNKNOWN') + ' Chưa rõ, cần tra soát' + tg('wr', 'DISPUTED') + ' Tranh chấp thẻ (chargeback), chờ kết quả</div>';
  return { esc: esc, attrs: attrs, btn: btn, btn2: btn2, tg: tg, scr: scr, lead: lead, lock: lock, mute: mute, card: card, col: col, row: row, dot: dot, kpi: kpi, table: table, flush: flush, kvTable: kvTable, filter: filter, pager: pager, chips: chips, rules: rules, banner: banner, iff: iff, STATUS_LEGEND: STATUS_LEGEND };
})();
