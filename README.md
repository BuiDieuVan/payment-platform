# CMS Nền tảng thanh toán – prototype

Prototype chạy được, dựng theo thiết kế "CMS Nền tảng thanh toán" (Be Vietnam Pro, navy + teal).
HTML, CSS và JavaScript thuần, không cần build. Mở `index.html` trực tiếp hoặc deploy tĩnh (Vercel, GitHub Pages).

## Chạy thử

- Mở `index.html`, hoặc `npx serve .` rồi vào `http://localhost:3000`.
- Thanh **Demo** trên cùng: đổi vai trò (13 vai trò), đổi trạng thái dữ liệu của Dashboard (bình thường, đang tải, rỗng, lỗi),
  "Giả lập: xử lý hết mục đang chặn" và "Làm lại từ đầu".
- Dữ liệu lưu trong localStorage của trình duyệt; "Làm lại từ đầu" đưa về dữ liệu mẫu.

## Cấu trúc (tách UI, Business Logic, Data Layer)

```
index.html
css/app.css                 hệ thiết kế
js/core/util.js             định dạng tiền, ngày, xuất CSV
js/core/store.js            Data layer: kho dữ liệu chung, localStorage, nhật ký có chuỗi băm
js/data/seed.js             dữ liệu mẫu dùng chung cho mọi module
js/data/listspecs.js        đặc tả các màn dạng danh sách
js/services/auth.js         vai trò, menu theo vai trò, quyền, tách quyền (SoD)
js/services/workflow.js     Business logic: duyệt nhiều cấp, chi tiền, tiền treo, chốt kỳ, sao kê, đối soát, phân quyền…
js/ui/components.js         thành phần giao diện dùng chung
js/app.js                   điều hướng #/Route, menu bên, thanh demo, modal, toast
js/screens/*.js             các màn
legacy/                     bản prototype trước (giữ nguyên, không xóa)
```

## Màn có nghiệp vụ đầy đủ

| Màn | Mã | Làm được |
|---|---|---|
| Dashboard tài chính | SCR-02 | Việc theo vai trò, cảnh báo, 5 KPI (ẩn doanh thu phí khi thiếu `fee:view`), đối soát theo nguồn, tiến độ chốt kỳ, 4 trạng thái dữ liệu |
| Tra cứu giao dịch | SCR-03 | Lọc trạng thái/nhà cung cấp/kênh, tìm mã, truy vết 5 bước, xuất CSV |
| Tiền thu từ đối tác | SCR-05 | KPI, theo nhà cung cấp và kênh, tab trạng thái, chi tiết order, yêu cầu hoàn tiền |
| Tiền chi | SCR-07 | Lập lệnh, 6 kiểm tra, bậc duyệt theo số tiền, lưu nháp, gửi duyệt |
| Tiền treo | SCR-08 | Lọc tuổi/lý do, gán vào order gợi ý (bắt buộc lý do, qua duyệt) |
| Sổ cái | SCR-09 | Kiểm Nợ = Có, lọc, xuất CSV; bút toán sinh khi yêu cầu được duyệt |
| Đối soát nhà cung cấp | SCR-10 | Kết quả theo ngày, duyệt kết quả (người nhập không tự duyệt) |
| Nhập sao kê | SCR-11 | 3 kịch bản: hợp lệ, lệch số dư đầu kỳ, file trùng |
| Chênh lệch sao kê | SCR-12 | Chọn nhiều, đóng có lý do; số mở khớp Dashboard và Chốt kỳ |
| Chốt kỳ | SCR-14 | 6 điều kiện, Nháp → Chờ duyệt → Đã khóa → Đề nghị mở lại → CFO duyệt |
| Hàng chờ duyệt | SCR-20 | Tab, lọc, duyệt nhiều cấp, từ chối bắt buộc lý do, cảnh báo quá 4 giờ |
| Người dùng & phân quyền | SCR-25 | Sửa quyền theo vai trò, chặn cặp tách quyền, gửi duyệt rồi mới áp dụng |
| Đăng ký đối tác mới | PTN | Kiểm tên, MST 10/13 số, email, trùng MST |
| Nhật ký kiểm toán | SCR-26 | Chỉ thêm, kiểm chuỗi băm |

Các màn còn lại dùng chung "Màn danh sách": KPI, lọc, tìm kiếm, phân trang; thao tác chưa có nghiệp vụ
được xác nhận chỉ ghi nhận vào nhật ký, không đổi dữ liệu.

## Luồng nối giữa các màn

- **Chi tiền → Hàng chờ duyệt → Sổ cái → Dashboard/Chốt kỳ:** lệnh chi tạo yêu cầu theo bậc; duyệt đủ cấp thì lệnh chuyển "Đã chi", sinh bút toán và cập nhật số dư tài khoản.
- **Tiền treo → Hàng chờ duyệt → Sổ cái:** chỉ gán được khoản chưa có người xử lý hoặc do mình phụ trách; lịch sử xử lý ghi từng bước.
- **Nhập sao kê → Chênh lệch sao kê → Dashboard/Chốt kỳ:** file hợp lệ đưa 9 lệch phí sang Chênh lệch sao kê, làm tăng số mục chặn chốt kỳ.
- **Đối soát → Hàng chờ duyệt:** duyệt APR-0320 (điều chỉnh phí MoMo) đóng dòng chênh lệch tương ứng ở Đối soát.
- **Thu tiền → Tra cứu → Chi tiết giao dịch → Sổ cái:** nút "Truy vết giao dịch", "Mở chi tiết giao dịch", "Xem bút toán sổ cái" mở đúng bản ghi.
- **Chốt kỳ ↔ Hàng chờ duyệt:** gửi duyệt kỳ tạo yêu cầu; duyệt ở màn nào cũng khóa kỳ. Điều kiện 3 (sổ cân) và 4 (bảo chứng) tính từ số dư thật.
- **Phân quyền → mọi màn:** quyền được duyệt áp dụng ngay cho nút và việc trên Dashboard.

## Cần PO xác nhận

Xem `docs/feature-coverage.md`, mục X10–X14.
