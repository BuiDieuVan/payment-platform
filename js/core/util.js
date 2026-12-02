/* Tiện ích chung: định dạng, escape, xuất CSV */
var U = (function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function nf(n) { return (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function vnd(n) { return nf(n) + ' ₫'; }
  function parseMoney(s) { var d = String(s || '').replace(/[^\d]/g, ''); return d ? parseInt(d, 10) : 0; }
  function z(n) { return (n < 10 ? '0' : '') + n; }
  /* Giờ thật của máy, ngày cố định theo dữ liệu minh họa */
  var TODAY = '02/12/2026';
  function now() { var d = new Date(); return TODAY + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  function hm() { var d = new Date(); return z(d.getHours()) + ':' + z(d.getMinutes()); }
  function short(n) {
    if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + ' tỷ';
    if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '').replace('.', ',') + ' tr';
    return nf(n);
  }
  function downloadCsv(name, heads, rows) {
    var q = function (v) { v = String(v == null ? '' : v); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var body = [heads].concat(rows).map(function (r) { return r.map(q).join(','); }).join('\n');
    var blob = new Blob(['﻿' + body], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }
  function includes(hay, q) { return !q || String(hay).toLowerCase().indexOf(String(q).toLowerCase().trim()) > -1; }
  return { esc: esc, nf: nf, vnd: vnd, parseMoney: parseMoney, now: now, hm: hm, short: short, downloadCsv: downloadCsv, includes: includes, TODAY: TODAY };
})();
