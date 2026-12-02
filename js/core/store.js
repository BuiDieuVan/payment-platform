/* Data layer: một kho dữ liệu dùng chung cho mọi module, lưu localStorage.
   Màn hình chỉ đọc từ Store; mọi thay đổi đi qua services rồi gọi Store.commit(). */
var Store = (function () {
  var KEY = 'nvina-cms-v2';
  var data = null;
  var listeners = [];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fresh() {
    var d = clone(SEED);
    /* tạo chuỗi mã băm cho nhật ký mẫu, từ dòng cũ nhất lên */
    var prev = '00000000';
    for (var i = d.audit.length - 1; i >= 0; i--) {
      var e = d.audit[i]; e.p = prev; e.h = hash(prev + e.t + e.who + e.what + e.m); prev = e.h;
    }
    return d;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var d = JSON.parse(raw); if (d && d.v === SEED.v) { data = d; return; } }
    } catch (e) { /* bộ nhớ trình duyệt không dùng được: chạy trong bộ nhớ */ }
    data = fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* bỏ qua */ } }
  function get() { if (!data) load(); return data; }
  /* fn nhận bản dữ liệu để sửa trực tiếp; sau đó lưu và báo cho giao diện vẽ lại */
  function commit(fn) { fn(get()); save(); listeners.forEach(function (l) { l(); }); }
  function reset() { data = fresh(); save(); listeners.forEach(function (l) { l(); }); }
  function subscribe(fn) { listeners.push(fn); }

  /* Nhật ký kiểm toán: chỉ thêm, có chuỗi mã băm (băm đơn giản cho prototype) */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ('0000000' + (h >>> 0).toString(16)).slice(-8); }
  function audit(d, who, what, detail, ref) {
    var prev = d.audit.length ? d.audit[0].h : '00000000';
    var e = { t: U.now(), who: who, what: what, m: detail || '', ref: ref || '' };
    e.h = hash(prev + e.t + e.who + e.what + e.m);
    e.p = prev;
    d.audit.unshift(e);
    return e;
  }
  function verifyChain(list) {
    for (var i = 0; i < list.length - 1; i++) { if (list[i].p !== list[i + 1].h) return false; }
    return true;
  }
  return { get: get, commit: commit, reset: reset, subscribe: subscribe, audit: audit, verifyChain: verifyChain };
})();
