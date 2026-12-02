# Nền tảng thanh toán – CMS quản trị (HTML thuần)

Giao diện web dựng bằng HTML, CSS và JavaScript thuần (không framework, không cần build), theo tài liệu mockup "Nền tảng thanh toán: Mockup CMS". Dữ liệu là dữ liệu minh họa.

## Chạy

Mở trực tiếp `index.html` bằng trình duyệt. Hoặc chạy một máy chủ tĩnh:

```bash
python3 -m http.server 8080
# mở http://localhost:8080
```

## Tính năng

- **Menu theo vai trò**: 13 vai trò (Kế toán trưởng, CFO, Kế toán viên, Thủ quỹ, Đối soát, Hỗ trợ cấp 1, Rủi ro, Kiểm toán, Quản lý ngành, Kỹ sư tích hợp, Admin nền tảng, Admin partner, Quản trị khẩn cấp). Đổi vai ở thanh "Xem với vai trò" thì menu, dashboard và nút bấm đổi theo quyền.
- **43 màn CMS (SCR-01 đến SCR-43)**, chia nhóm: Tổng quan, Giao dịch và thanh toán, Kế toán và đối soát, Hồ sơ thuế (NĐ 181), Tổ chức/phí/duyệt, Partner cắm vào, Nhà cung cấp, Quản trị hệ thống.
- **8 màn app/web tiệm (SCR-00, APP-01 đến APP-07)**: đăng nhập, chọn gói, chi tiết đơn, QR, kết quả, nạp ví, tài khoản định danh, yêu cầu hỗ trợ.
- **Chạy quy trình đầu cuối**: 8 quy trình (đăng nhập, mua license, nạp ví, khiếu nại, cắm partner mới, đối soát và chốt kỳ, quản lý partner, giao quyền lợi lỗi). Mỗi bước tự chuyển đúng vai trò và đúng màn.
- **Tương tác mô phỏng**: hộp xác nhận có lý do cho thao tác nhạy cảm, mô phỏng khóa sửa giao dịch (SCR-04), nhập sao kê với các ca lỗi (SCR-11), wizard đăng ký partner (SCR-30), tab chi tiết partner (SCR-31), bộ lọc ma trận tuân thủ, thuật ngữ, license.
- Địa chỉ trang lưu vai trò và màn (`#CA/dfin`), tải lại không mất chỗ.

## Cấu trúc

```
index.html            Khung trang
css/styles.css        Giao diện
assets/logo.svg       Logo
js/data.js            Menu, vai trò, quyền, quy trình, hộp xác nhận, ma trận, thuật ngữ, license
js/ui.js              Hàm dựng HTML dùng chung (bảng, thẻ KPI, bộ lọc, nút...)
js/screens-1.js       Màn: tổng quan, giao dịch, kế toán và đối soát
js/screens-2.js       Màn: hồ sơ thuế, tổ chức, partner, nhà cung cấp, quản trị
js/screens-app.js     Màn app/web tiệm (ngoài CMS)
js/app.js             Trạng thái, phân quyền, quy trình, vẽ lại, bắt sự kiện
```

## Thêm một màn mới

1. Thêm mục vào `D.NAV` trong `js/data.js` (id, nhãn, nhóm, danh sách vai trò).
2. Viết hàm `S.<id> = function (c) { return '...html...'; }` trong một file `screens-*.js`. Tham số `c` có `c.role`, `c.can`, `c.cannot`, `c.state`.
3. Nút bấm dùng thuộc tính dữ liệu: `data-go="<màn>"` để chuyển màn, `data-cf="<mã>"` để mở hộp xác nhận trong `D.CF`, `data-set='{"khóa":"giá trị"}'` để đổi trạng thái.
