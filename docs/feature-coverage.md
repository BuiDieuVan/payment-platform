# Feature Coverage Matrix – Nvina Payment CMS

Phiên bản: 02/12/2026 · Nguồn đối chiếu: mockup "Nền tảng thanh toán: Mockup CMS" · Code: commit `b7bbf4c`

## Cách đánh giá

| Trạng thái | Nghĩa |
|---|---|
| DONE | Giao diện đúng thiết kế, thao tác chạy, BR đúng, dữ liệu cập nhật, quyền kiểm soát, kiểm thử được |
| PARTIAL | Giao diện đúng thiết kế, nhưng thao tác chỉ mô phỏng (thông báo cố định), dữ liệu không đổi, hoặc thiếu trạng thái/validation |
| MISSING | Chưa có màn hoặc chưa có chức năng |

Kết luận chung: **43/43 màn CMS và 8/8 màn app đã có giao diện đúng mockup**, nhưng theo điều kiện DONE thì phần lớn ở mức PARTIAL, vì code hiện là mockup tương tác: dữ liệu viết cứng trong từng màn, nút xác nhận chỉ hiện thông báo, không ghi lại dữ liệu và nhật ký.

## Thiếu sót chung (áp dụng cho mọi module)

| # | Hạng mục | Hiện trạng | Cần làm |
|---|---|---|---|
| G1 | Tách UI / Business Logic / Data Layer | Dữ liệu bảng viết cứng trong `screens-*.js` | Data layer (`js/data/`, store trong bộ nhớ, lưu localStorage), service nghiệp vụ (`js/services/`), màn chỉ đọc từ store |
| G2 | Dữ liệu thống nhất giữa module | KPI và bảng lệch nhau (xem mục Xung đột) | Mọi số KPI tính từ cùng một store |
| G3 | Tìm kiếm, lọc, phân trang | Thanh lọc và phân trang chỉ là hình, bấm không có tác dụng | Lọc thật, phân trang thật, Xóa lọc |
| G4 | Xuất CSV / Excel | Nút không có tác dụng | Xuất CSV thật (Excel: CSV mở bằng Excel), ghi nhật ký xuất |
| G5 | Popup xác nhận | Ô "Lý do (bắt buộc)" không bắt buộc; xác nhận không đổi dữ liệu | Validation lý do, thực hiện nghiệp vụ, cập nhật trạng thái |
| G6 | Drawer chi tiết dòng | Chưa có | Bấm dòng mở drawer chi tiết ở các bảng danh sách |
| G7 | Trạng thái loading / success / error / empty | Chỉ có success cố định | Thêm cả 4 trạng thái |
| G8 | Audit log | SCR-26 là bảng tĩnh | Mọi thao tác ghi vào nhật ký, có chuỗi mã băm; SCR-26 đọc từ đó |
| G9 | Kiểm soát quyền | Ẩn/hiện nút theo vai trò | Kiểm thêm ở service (chặn cả khi gọi thẳng), maker–checker (người tạo không tự duyệt) |

## Ma trận theo module

### M1. Tổng quan

| Mã | Màn | Trạng thái | Đã có | Còn thiếu |
|---|---|---|---|---|
| SCR-43 | Giám sát luồng tự động | PARTIAL | KPI, bảng ngoại lệ | Số tính từ store; cột "Việc tiếp theo" chưa dẫn sang màn |
| SCR-01 | Dashboard vận hành | PARTIAL | Thẻ theo vai trò, KPI, sức khỏe NCC, cảnh báo | Số tính từ store; cảnh báo bấm sang màn liên quan |
| SCR-02 | Dashboard tài chính | PARTIAL | Thẻ theo vai trò, ẩn doanh thu phí với Thủ quỹ | Số tính từ store (đang lệch, xem X3, X4) |
| SCR-29 | Dashboard partner | PARTIAL | KPI, bảng partner, điều hướng | Số tính từ store; PT chỉ thấy partner của mình (BR menu) |

### M2. Giao dịch và thanh toán

| Mã | Màn | Trạng thái | Đã có | Còn thiếu |
|---|---|---|---|---|
| SCR-03 | Tra cứu giao dịch | PARTIAL | Bảng, chú giải trạng thái, truy vết 5 bước của 1 dòng | Lọc theo mã/ngày/trạng thái/NCC/kênh, phân trang, xuất; truy vết cho mọi dòng; mở chi tiết đúng dòng |
| SCR-04 | Chi tiết giao dịch | PARTIAL | Mô phỏng 4 trạng thái khóa, giật khóa, form sửa, phí/VAT, hoàn tiền, chuyển thiếu | Lưu thật (tăng phiên bản), validation lý do giật khóa, đếm giờ khóa, lịch sử khóa ghi thật, yêu cầu hoàn tạo bản ghi ở SCR-20 |
| SCR-05 | Thanh toán | PARTIAL | Bảng order | Lọc, phân trang, xuất, lọc theo partner (theo mô tả màn) |
| SCR-42 | License và gói dịch vụ | PARTIAL | Lọc theo trạng thái, nút Gửi lại chỉ cho IE | Gửi lại đổi trạng thái FULFILL_FAILED → FULFILLED, ghi nhật ký |
| SCR-07 | Chi tiền | PARTIAL | Lệnh chi mẫu, chuỗi duyệt 2 cấp, bút toán mẫu, danh sách | Form lập lệnh (người nhận, số tiền, chứng từ), kiểm số dư/hạn mức, tính bậc duyệt, tạo yêu cầu ở SCR-20, lọc/phân trang |
| SCR-08 | Tiền treo | PARTIAL | KPI, bảng, lịch sử 1 khoản | Gán tạo yêu cầu duyệt thật, nhận xử lý (khoản "Chờ nhận"), lịch sử mọi khoản, lọc |

### M3. Kế toán và đối soát

| Mã | Màn | Trạng thái | Đã có | Còn thiếu |
|---|---|---|---|---|
| SCR-09 | Sổ cái | PARTIAL | Bảng bút toán, kiểm cân, link về giao dịch | Lọc, phân trang, xuất (quyền ledger:export), số dư đúng (X2) |
| SCR-10 | Đối soát nhà cung cấp | PARTIAL | KPI, bảng theo ngày, dòng chênh lệch | Duyệt kết quả đổi trạng thái; lọc; số liệu thống nhất (X5) |
| SCR-11 | Nhập sao kê | PARTIAL | Luồng chọn file, kiểm tra, lỗi số dư, trùng file, kết quả | Tải file thật (CSV), kiểm tra thật, thêm dòng vào lịch sử, sinh mục chênh lệch ở SCR-12 |
| SCR-12 | Chênh lệch sao kê | PARTIAL | Bảng mục, điều hướng | Gán, đề xuất điều chỉnh tạo yêu cầu ở SCR-20; đóng mục; leo thang theo tuổi |
| SCR-13 | Tiền thực về | PARTIAL | Bảng so sánh | Chưa có thao tác trong thiết kế ngoài "Nhập sao kê" |
| SCR-14 | Chốt kỳ | PARTIAL | Điều kiện, chính sách, chặn khi chưa đủ | Điều kiện tính từ store; luồng DRAFT → Chờ duyệt → Đã duyệt → Đã khóa; mở lại kỳ qua SCR-20 |
| SCR-15 | Báo cáo kế toán | PARTIAL | Bảng báo cáo | Tải file thật, ghi nhật ký xuất, lọc |

### M4. Hồ sơ thuế (NĐ 181)

| Mã | Màn | Trạng thái | Đã có | Còn thiếu |
|---|---|---|---|---|
| SCR-35 | Hóa đơn mua vào | PARTIAL | Bảng, quy tắc | Form nhập hóa đơn, validation BR (trùng số+ký hiệu, tổng = chưa VAT + VAT), gắn giao dịch |
| SCR-36 | Chứng từ thanh toán | PARTIAL | Bảng, quy tắc | Form tải chứng từ, liên kết, khớp số tiền (BR-181-04), phiên bản |
| SCR-37 | Lịch thanh toán | PARTIAL | Bảng, quy tắc | Gắn chứng từ cho kỳ, cờ quá hạn tính theo ngày |
| SCR-38 | Bù trừ công nợ | PARTIAL | Bảng, quy tắc | Form lập hồ sơ, chặn khi thiếu hợp đồng (BR-181-08), gửi duyệt |
| SCR-39 | Thanh toán bên thứ ba | PARTIAL | Bảng, quy tắc | Form, kiểm ủy quyền (BR-181-07), chặn gửi duyệt |
| SCR-40 | Cảnh báo thiếu chứng từ | PARTIAL | KPI bấm sang màn | Số tính từ SCR-35 đến SCR-39 |

### M5. Tổ chức, phí, duyệt

| Mã | Màn | Trạng thái | Đã có | Còn thiếu |
|---|---|---|---|---|
| SCR-16 | Tổ chức | PARTIAL | Thông tin tiệm, tài khoản, thành viên, hạn mức | Danh sách tổ chức, kích hoạt sau KYB (AD), phong tỏa (RK), thêm tiệm (PT) |
| SCR-17 | Tài khoản / Ví | PARTIAL | Bảng | Lọc, phân trang, số dư lấy từ sổ cái |
| SCR-18 | Cấu hình phí | PARTIAL | Biểu phí, VAT theo Fee Code, thời hạn chờ | Form đề xuất (PM), gửi duyệt CFO qua SCR-20, phiên bản hiệu lực |
| SCR-19 | Hạn mức | PARTIAL | Bảng | Sửa hạn mức qua duyệt; định nghĩa bậc đang xung đột (X1) |
| SCR-20 | Hàng chờ duyệt | PARTIAL | Bảng, nút duyệt/từ chối theo vai | Chọn dòng, duyệt theo bậc (cấp 1 → cấp 2), chặn tự duyệt, từ chối có lý do, cập nhật màn nguồn |

### M6. Partner cắm vào

| Mã | Màn | Trạng thái | Đã có | Còn thiếu |
|---|---|---|---|---|
| SCR-32 | Quản lý partner | PARTIAL | Bảng, nút theo vai, đề nghị chờ RK | Trạng thái partner đổi thật theo vòng đời, đề nghị → duyệt → hiệu lực |
| SCR-31 | Chi tiết partner | PARTIAL | 4 tab, đổi khóa, gửi thử webhook, bật môi trường thật | Điều kiện bật thật kiểm thật; trạng thái đổi |
| SCR-30 | Đăng ký partner mới | PARTIAL | Wizard 6 bước | Validation từng bước, chặn MST trùng, tạo bản ghi partner Nháp |
| SCR-28 | Danh mục gói | PARTIAL | Bảng, nút thêm (PM) | Form gói, gửi duyệt CA |
| SCR-22 | Kênh và ứng dụng | PARTIAL | Bảng, duyệt (RK), đổi khóa (IE) | Đề xuất kênh mới (PM), trạng thái đổi sau duyệt |
| SCR-23 | Chưa gán kênh | PARTIAL | Bảng | Form gán kênh, giữ kênh gốc, ghi nhật ký |
| SCR-24 | Webhook ra | PARTIAL | Bảng, gửi lại (IE, CA) | Đổi trạng thái sau gửi lại, số lần gửi |

### M7. Nhà cung cấp

| Mã | Màn | Trạng thái | Đã có | Còn thiếu |
|---|---|---|---|---|
| SCR-21 | Nhà cung cấp | PARTIAL | Bảng sức khỏe | Bật/tắt (provider:toggle, chỉ RK) – SCR-43 có nhắc nhưng màn chưa có nút |

### M8. Quản trị hệ thống

| Mã | Màn | Trạng thái | Đã có | Còn thiếu |
|---|---|---|---|---|
| SCR-25 | Người dùng và phân quyền | PARTIAL | Vai trò, kiểm cấm gộp quyền (minh họa) | Danh sách người dùng, form gán vai trò, kiểm cặp cấm gộp thật |
| SCR-33 | Ma trận role | DONE | Ma trận bước, ma trận menu | – |
| SCR-34 | Ma trận tuân thủ | DONE | 27 dòng, lọc theo trạng thái, bảng phương thức | – |
| SCR-26 | Nhật ký kiểm toán | PARTIAL | Bảng tĩnh | Đọc từ audit log thật, lọc, kiểm chuỗi mã băm |
| SCR-27 | Cảnh báo hệ thống | PARTIAL | Bảng | Lọc, nhận cảnh báo (đổi trạng thái) |
| SCR-41 | Thuật ngữ | DONE | 68 thuật ngữ, lọc theo nhóm, bảng VAT theo luồng | – |

### M9. App/web tiệm (ngoài CMS)

| Mã | Màn | Trạng thái | Ghi chú |
|---|---|---|---|
| SCR-00 | Đăng nhập | PARTIAL | Chưa validation, chưa khóa sau 5 lần sai |
| APP-01 → APP-07 | Chọn gói, đơn, QR, kết quả, nạp ví, TK định danh, hỗ trợ | PARTIAL | Chạy được trong quy trình; chưa tạo order thật vào store, chưa đếm ngược QR, chưa tạo ticket |

Quy trình đầu cuối 0–8: chạy được từng bước (DONE ở mức điều hướng), nhưng chưa làm đổi dữ liệu giữa các bước.

## Xung đột nghiệp vụ cần PO xác nhận

X10–X18 là xung đột với thiết kế mới (prototype ở thư mục gốc; bản cũ ở `legacy/`).

Các điểm này **dừng triển khai phần liên quan** cho đến khi PO chốt.

| # | Xung đột | Vị trí | Câu hỏi cho PO |
|---|---|---|---|
| X1 | Định nghĩa bậc duyệt khác nhau: SCR-19 ghi "T1 dưới 1 triệu · T2 đến 100 triệu · T3 đến 500 triệu"; SCR-20 và SCR-04 ghi "T0 dưới 5 triệu · T1 5 đến dưới 100 triệu · T2 100 triệu đến dưới 1 tỷ" | SCR-19, SCR-20, SCR-04, SCR-07 | Dùng bảng bậc nào? |
| X2 | Bút toán LDG-55030 ghi Nợ USER_AVAILABLE 120.000.000 nhưng số dư đi từ 38.401.000 xuống 38.281.000 (chỉ giảm 120.000); nguồn PO-1118-07 ở SCR-07 là "Hoàn tiền 2.000.000" | SCR-09, SCR-07 | Số đúng của PO-1118-07 là bao nhiêu? |
| X3 | KPI "Lệnh chi chờ duyệt 2, tổng 245 triệu" nhưng SCR-20 có 3 lệnh chi chờ (thêm AP-2213 tiệm rút 20 triệu), "Tổng chờ 265.000.000" | SCR-02, SCR-20, thẻ CA | Lệnh chi của tiệm có tính vào KPI không? |
| X4 | Tiền treo "7 khoản, 18.450.000đ" nhưng 4 dòng trang 1 đã cộng đúng 18.450.000 | SCR-02, SCR-08 | Tổng 7 khoản là bao nhiêu? |
| X5 | Đối soát: KPI "Khớp 6.912, Lệch 12" nhưng bảng 4 dòng ra "Khớp 8.852, Lệch 3" | SCR-10, SCR-02 | KPI tính theo kỳ nào? |
| X6 | SCR-34 (CM-18) ghi "Hệ thống không có chức năng hoàn tiền", nhưng SCR-04 có "Tạo yêu cầu hoàn" và ma trận role có B20 "Hoàn tiền chuyển khoản (F5.1)" | SCR-04, SCR-33, SCR-34 | Có triển khai hoàn tiền không? |
| X7 | SCR-04 ghi "Giật khóa: chỉ Kế toán trưởng và Admin nền tảng", nhưng quyền hiện chỉ cho CA; ma trận lại ghi AD không có quyền nghiệp vụ tiền | SCR-04 | AD có được giật khóa không? |
| X8 | Hạn mức tiệm "mỗi giao dịch 50.000.000đ", nhưng ví dụ tiệm rút 120.000.000đ ở SCR-07 | SCR-16, SCR-07 | Ví dụ sai hay hạn mức rút khác hạn mức giao dịch? |
| X9 | Phân rã 9 chênh lệch: SCR-12 là 6 BANK_ONLY + 1 LEDGER_ONLY + 2 AMOUNT_DIFF (đều từ sao kê VCB), SCR-14 là "VCB 6 + VNPay 3" | SCR-12, SCR-14 | Chênh lệch đối soát NCC có tính vào điều kiện chốt kỳ không? |
| X10 | Thiết kế mới "CMS Nền tảng thanh toán" dùng bậc duyệt Bậc 1 dưới 1tr, Bậc 2 1–100tr (1 cấp), Bậc 3 100–500tr (2 cấp), trên 500tr chặn; khác quyết định X1 (T0–T3 theo SCR-20/SCR-04) | SCR-07, SCR-20 | Prototype mới làm theo thiết kế mới, cấu hình ở `WF.TIERS` trong `js/services/workflow.js`. PO chọn lại bảng nào là chuẩn. |
| X11 | Số "yêu cầu chờ duyệt" chặn chốt kỳ: Dashboard và Chốt kỳ ghi 2, Hàng chờ duyệt có 7 | SCR-02, SCR-14, SCR-20 | Prototype tính điều kiện 6 = lệnh chi tiền đang chờ duyệt (khớp số 2). Cần xác nhận loại yêu cầu nào chặn chốt kỳ. |
| X12 | Ghi chú ma trận vai trò: mockup cho Thủ quỹ duyệt cấp 1 ở Hàng chờ duyệt, trái quy tắc tách quyền | RM, SCR-20 | Prototype không cho Thủ quỹ duyệt (người lập không duyệt). Cần chốt. |
| X13 | Thiết kế mới dùng 3 bộ số khác nhau cho cùng tài khoản: Dashboard/Chốt kỳ (USER_AVAILABLE 38,4 tỷ, SUSPENSE 18,45 tr, BANK_TRUST 38.418.450.000), Tiền treo (312,75 tr / 12 khoản, bảng 7 khoản = 57,8 tr), Sổ cái mẫu (USER_AVAILABLE 18,4 tỷ, BANK_TRUST 4,81 tỷ) | SCR-02, SCR-08, SCR-09, SCR-14 | Prototype giữ USER_AVAILABLE 38,4 tỷ, tính SUSPENSE từ bảng tiền treo (57,8 tr) và BANK_TRUST = tổng hai số để mọi màn khớp nhau. Cần chốt bộ số mẫu. |
| X14 | Thiết kế ghi "Chờ tôi duyệt · 7" cho Kế toán trưởng, gồm cả APR-0311 đang chờ CFO; Phân quyền ghi "Cặp tách quyền · 12" nhưng chỉ định nghĩa 5 cặp; "Người dùng · 42" | SCR-20, SCR-25 | Prototype: "Chờ tôi duyệt" chỉ gồm yêu cầu tới bước của người xem (6); số cặp và số người dùng đếm từ dữ liệu. |
| X15 | Thiết kế bản mới: Chi tiết giao dịch dùng mã "TX-20261202-00417", phí 1% và bút toán JE-…; các màn khác dùng "TXN-20261202-0417", phí 2%, LDG-… Quyền tạm thời mẫu "ds.01 lock:override hết hạn 02/12 12:00" | SCR-04, SOD | Prototype dùng mã TXN, phí 2% và bút toán LDG như các màn khác; quyền tạm thời tính hết hạn theo ngày. Cần chốt. |
| X16 | Tham số & ngưỡng mới ghi nhận đề xuất và duyệt; giá trị chốt chưa đổi cách tính (ví dụ ngưỡng 4 giờ ở Hàng chờ duyệt vẫn cố định) | CFG | Chờ PO chốt giá trị trước khi nối vào logic. |
| X17 | Xuất hóa đơn: thuế suất GTGT 10% và việc tách người lập / người ký số là giá trị mẫu (câu hỏi mở số 7 trong SRS); màn chưa có mã SCR | EINV | Prototype làm theo mẫu: Kế toán viên lập, Kế toán trưởng ký. Cần Kế toán chốt. |
| X18 | Thiết kế ghi file "Excel (.xlsx)"; Lê Hoa ở trạng thái Khóa (trước đó vẫn phụ trách tiền treo SUS-1063, 1066, 1077) | Xuất file, SCR-25, SCR-08 | Prototype xuất .xls (bảng tính XML) và giữ Lê Hoa là người phụ trách các khoản cũ. Cần chốt có chuyển giao khoản của người bị khóa không. |

## Thứ tự đề xuất

1. **Nền tảng chung (G1, G8, G9)**: store, audit log, kiểm quyền ở service. Làm cùng module đầu tiên, vì mọi module cần.
2. **M5 – SCR-20 Hàng chờ duyệt**: trục maker–checker; chi tiền, gán tiền treo, mở lại kỳ, phí, gói đều đổ về đây. Cần chốt X1.
3. M2 Giao dịch và thanh toán → M3 Kế toán và đối soát → M6 Partner → M4 Hồ sơ thuế → M8, M7, M1 (dashboard làm cuối vì chỉ đọc số từ các module khác).
| X19 | Thiết kế mới (OneTouch · Admin Portal, 03/12) đưa ra 2 màn/nghiệp vụ chưa khớp luồng duyệt hiện có: (1) "Yêu cầu rút tiền của tiệm" (RutTien) có nút "Duyệt và tạo lệnh chi" nhưng không nói rõ có cần qua Hàng chờ duyệt theo bậc tiền như Tiền chi hay là một luồng duyệt riêng 1 cấp; (2) "Duyệt xác minh eKYC" (DuyetEkyc) duyệt/từ chối trực tiếp, không rõ ai có quyền (role mới nào) và có cần ghi vào Hàng chờ duyệt không | WDR, EKYC, SCR-07, SCR-20 | Prototype cho RutTien chuyển trạng thái yêu cầu rồi điều hướng sang Tiền chi để người dùng tự lập lệnh chi qua đúng luồng duyệt bậc tiền sẵn có (không tạo nghiệp vụ duyệt rút tiền riêng); DuyetEkyc duyệt/từ chối ngay (không qua Hàng chờ duyệt), ghi Nhật ký kiểm toán, chưa gắn quyền theo vai trò cụ thể. Cần PO chốt luồng duyệt chính thức cho cả hai. |
| X20 | VaiTro.dc.html (Vai trò & quyền) dùng mô hình quyền theo chữ cái trên từng hàng chức năng (`v/c/a/e` = xem/tạo sửa/duyệt/xuất Excel) và bảng xung đột riêng (`CONFLICT`: tq↔ktt/cfo, ktt↔tq/ktv/ds, cfo↔tq, ktv↔ktt, ds↔ktt); khác với `Auth.SOD` hiện có (cặp theo mã quyền như `payout:create`/`payout:approve.l1`) và với mô hình "Thêm người dùng" kiểu mời-qua-email (trạng thái "Chờ kích hoạt") thay vì tạo tài khoản rồi chờ duyệt như `workflow3.js` | ROLE, SCR-25, SOD | Chưa triển khai trong vòng này (ngoài phạm vi 4 màn đang xem: Tổng quan, Main, Tra cứu, Sidebar). Cần PO chốt: (a) giữ `Auth.SOD` theo cặp mã quyền hay chuyển sang bảng xung đột theo vai trò của VaiTro.dc.html; (b) giữ "Tạo tài khoản" (duyệt trước khi dùng được) hay đổi sang "Thêm người dùng" (mời qua email, tự kích hoạt khi đăng nhập lần đầu) — hai mô hình không tương thích nhau. |
| X21 | Thiết kế mới nhất của Tổng quan (TongQuan.dc.html, 03/12) đổi hẳn hướng: thương hiệu "n-one" (trước là "OneTouch"/"Nvina Pay"), giao diện SÁNG với tông xanh dương (#1F6BFF), và mô hình dữ liệu Merchant – Store (28.430 Merchant, 500.274 Store) thay cho mô hình chỉ-theo-ngành (industry-only) của vòng trước; mâu thuẫn trực tiếp với theme tối "OneTouch · Admin Portal" đã làm ở vòng trước cho toàn bộ ứng dụng (menu bên, Main, Tra cứu…) | TongQuan, toàn bộ giao diện | Prototype: chỉ vẽ lại riêng nội dung màn Tổng quan (`js/screens/extra4.js` ghi đè `Screens.TongQuan` đã đăng ký ở `extra3.js`, không xóa code cũ) theo đúng màu/nội dung mới, tự đóng khung kiểu sáng (lớp `.n1-card`) cho riêng màn này; menu bên và các màn khác vẫn giữ nguyên giao diện tối vòng trước vì chưa có artboard nào khác xác nhận đổi theo. Cần PO chốt: (a) toàn bộ ứng dụng chuyển hẳn sang giao diện sáng "n-one" hay giữ tối "OneTouch"; (b) mô hình Merchant–Store có thay thế mô hình ngành (industry) ở CauHinhNganh/DongTien/TongQuan cũ hay tồn tại song song (1 Merchant có nhiều Store, mỗi Store thuộc 1 ngành?). Các liên kết "Cấu hình ngành nghề", "Báo cáo", "Phân quyền" dùng route NganhNghe/BaoCaoNganh đã có trong Màn danh sách nhưng CHƯA được cấp mã route (`ROUTES` trong `listpage.js`); bấm vào hiện thông báo "chưa có trong prototype" thay vì vỡ trang. |
| X22 | Đối chiếu lại Sidebar.dc.html/ListPage.dc.html/CauHinhNganh.dc.html bản mới nhất (03/12) với code: phát hiện vòng trước (`auth-ext2.js`) đặt sai nhóm menu cho 3 mục — "Dòng tiền vào ra" (FLOW) phải ở nhóm "Tổng quan" (đặt nhầm ở "Giao dịch & thanh toán"), "Yêu cầu rút tiền của tiệm" (WDR) phải ở "Giao dịch & thanh toán" (đặt nhầm ở "Tổ chức, phí, duyệt"), "Duyệt xác minh eKYC" (EKYC) phải ở "Tổ chức, phí, duyệt" (đặt nhầm ở "Ngành & đối tác"); đồng thời thiếu hẳn 4 mục menu theo đúng Sidebar: "Ngành nghề" (IND), "Cấu hình ngành" (INDCFG), "Mở ngành mới" (NEWIND) ở nhóm "Ngành & đối tác", "Báo cáo theo ngành" (REPIND) ở "Kế toán & đối soát"; badge "Hoàn tiền"/"Khiếu nại" có khóa `refund`/`cmp` từ vòng trước nhưng chưa từng nối hàm đếm (luôn hiện 0); dữ liệu RutTien/DuyetEkyc dựng ở `extra3.js` (vòng trước) là số liệu minh họa tự suy, khác cột và số liệu thật của `ListPage.dc.html` (ví dụ RutTien thiếu cột "Tài khoản nhận", "Xác thực 2 bước", "eKYC") | Sidebar, WDR, EKYC, IND, INDCFG, NEWIND, REPIND | Sửa trong `auth-ext2.js`: chuyển đúng 3 mục về đúng nhóm, thêm 4 mục menu còn thiếu, nối badge `refund` (đếm `d.refunds` trạng thái "Chờ duyệt") và `cmp` (đếm `d.complaints` chưa đóng). Thêm `js/data/seed6.js` (số liệu xác nhận lại đúng theo CauHinhNganh.dc.html/ListPage.dc.html mới nhất — 12 ngành với đủ trường dòng tiền/nghiệp vụ/phí/hạn mức/hóa đơn), `js/screens/extra5.js` (NganhNghe, MoNganh, BaoCaoNganh; ghi đè lại RutTien/DuyetEkyc ở `extra3.js` cho khớp đúng cột, giữ nguyên hành vi duyệt đã xác nhận — RutTien điều hướng sang Tiền chi theo X19, DuyetEkyc duyệt/từ chối trực tiếp theo role chưa chốt) và `js/screens/extra6.js` (CauHinhNganh — màn cấu hình đầy đủ 4 tab Dòng tiền/Phí/Sổ cái/Hồ sơ, bật tắt dòng tiền A/B/C và nghiệp vụ theo đúng logic thiết kế; nút "Gửi duyệt thay đổi" chỉ hiện thông báo và xóa nháp, không ghi đè dữ liệu ngành thật — đúng hành vi của bản thiết kế gốc, chưa có nghiệp vụ duyệt thật). Không sửa/xóa `extra3.js`, `extra4.js`, `auth.js`, `auth-ext.js`, `listspecs.js`. Nhờ vậy 3 liên kết "Cấu hình ngành nghề", "Báo cáo", việc mở ngành mới nêu ở X21 nay đã có màn thật (hết còn báo "chưa có trong prototype"); phần xung đột sáng/tối và mô hình Merchant–Store ở X21 vẫn chưa được chốt, giữ nguyên hiện trạng như đã ghi. |
