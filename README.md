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

## Bổ sung theo thiết kế bản mới (file riêng, không sửa logic cũ)

| File | Nội dung |
|---|---|
| `js/data/seed2.js` | Dữ liệu Hoàn tiền, Khiếu nại, cặp tách quyền, quyền tạm thời, 16 tham số, khóa sửa giao dịch, quyền mới |
| `js/services/auth-ext.js` | 4 mục menu mới (SCR-06, CMP, SOD, CFG); quyền tạm thời còn hạn được tính như quyền thật |
| `js/services/workflow2.js` | Nghiệp vụ mới; bọc `WF.decide` để đồng bộ sau khi duyệt |
| `js/screens/extra.js` | Đăng nhập + xác thực hai lớp, Chi tiết giao dịch (khóa sửa), Hoàn tiền, Khiếu nại, Tách quyền & quyền tạm thời, Tham số & ngưỡng; xuất Nhật ký cần mã 6 số |

Luồng mới:
- **Khiếu nại → Hoàn tiền → Hàng chờ duyệt → Sổ cái + Tiền chi:** số hoàn không vượt số đã thu; duyệt xong ghi bút toán Hoàn, tạo lệnh chi, khiếu nại tự đóng.
- **Thu tiền → Hoàn tiền:** yêu cầu hoàn tạo ở Thu tiền cũng hiện ở màn Hoàn tiền.
- **Tách quyền → Hàng chờ duyệt → mọi màn:** cấp quyền tạm thời bị chặn nếu trùng cặp tách quyền; duyệt xong có hiệu lực ngay (ví dụ lock:override ở Chi tiết giao dịch).
- **Chi tiết giao dịch:** xin khóa, lưu hồ sơ xử lý (tăng phiên bản), nhả khóa, mất khóa, mở khóa có lý do; lập yêu cầu điều chỉnh đưa vào Hàng chờ duyệt.
- **Tham số → Hàng chờ duyệt:** duyệt thì giá trị mới được ghi, tham số chuyển "Đã chốt".
- **Đăng nhập:** email của người dùng mẫu quyết định vai trò; sai nhiều lần bị tạm khóa; tài khoản "Tạm khóa" không vào được; nút Đăng xuất ở cuối menu.

## Bổ sung đợt 3 (thiết kế cập nhật 02/12)

| File | Nội dung |
|---|---|
| `js/data/seed3.js` | Thông tin tài khoản (xác thực hai lớp, phiên, lịch sử), hóa đơn đầu ra, lịch sử xuất file, quyền invoice:create / invoice:sign |
| `js/services/workflow3.js` | Gán vai trò và tạo tài khoản qua duyệt (kiểm tra tách quyền), khóa/mở khóa, đặt lại 2FA, buộc đăng xuất; vòng đời hóa đơn; ghi lịch sử xuất |
| `js/screens/extra2.js` | Nút "Xuất Excel" + hộp xuất (định dạng, phạm vi, 2FA cho Nhật ký) ở 7 màn và mọi bảng của Màn danh sách; Báo cáo kế toán bản mới; Xuất hóa đơn điện tử; Người dùng & phân quyền bản mới |

Luồng mới:
- **Người dùng → Hàng chờ duyệt → Đăng nhập:** tài khoản mới ở "Chờ duyệt" không đăng nhập được; duyệt xong thì đăng nhập lần đầu phải đăng ký xác thực hai lớp. Tài khoản bị khóa không đăng nhập được.
- **Gán vai trò:** chặn nếu vai trò mới trùng cặp tách quyền với vai trò hiện có (ví dụ Thủ quỹ + Kế toán trưởng).
- **Xác thực hai lớp → Xuất Nhật ký:** người chưa bật 2FA (Vũ Nam, Mai Anh) không xuất được.
- **Xuất hóa đơn:** Kế toán viên lập nháp từ phí tháng 11 → gửi ký số → Kế toán trưởng ký và phát hành (người lập không ký) → gửi email, in PDF, lập hóa đơn điều chỉnh.
- **Xuất file → Báo cáo kế toán:** mỗi lần xuất được ghi vào "Lịch sử xuất" và Nhật ký kiểm toán. Báo cáo chuyển "Chính thức" khi kỳ đã khóa.

Excel được xuất ở dạng bảng tính XML (.xls) mà Excel mở được; bản demo không tạo file .xlsx.

## Bổ sung đợt 4 (thiết kế "OneTouch · Admin Portal" cập nhật 03/12)

Vòng này đổi tông màu sang giao diện tối và bổ sung góc nhìn đa ngành. Theo đúng yêu cầu "không ghi đè code cũ", các bổ sung nằm ở file mới; `app.js` chỉ đổi 1 dòng tên thương hiệu trong sidebar ("Nvina Pay" → "OneTouch / Admin Portal") theo đúng thiết kế mới.

| File | Nội dung |
|---|---|
| `css/theme-dark.css` | Bảng màu tối theo thiết kế mới (nền `#070A18`, chữ `#E9ECF8`, tím `#6D5BE3`…), nạp sau `app.css` nên áp dụng cho toàn bộ ứng dụng, kể cả các màn có từ trước. |
| `js/data/seed4.js` | Dữ liệu minh họa đa ngành: danh mục 12 ngành, số liệu Tổng quan (KPI, chuỗi doanh thu theo ngày/tuần/tháng, giao dịch gần đây, cảnh báo, tác vụ nhanh), số liệu Dòng tiền vào ra (số dư 3 tài khoản sổ cái, tiền vào/ra, theo ngành, đối soát cổng thanh toán, việc cần làm). |
| `js/services/auth-ext2.js` | Chèn thêm 3 mục menu: "Tổng quan đa ngành" (nhóm Tổng quan), "Dòng tiền vào ra" (nhóm Giao dịch & thanh toán), "Yêu cầu rút tiền của tiệm" (nhóm Tổ chức, phí, duyệt), "Duyệt xác minh eKYC" (nhóm Đối tác kết nối) — không sửa `auth.js`/`auth-ext.js`. Seed badge tự tái tạo qua `Store.subscribe` để không mất khi bấm "Làm lại từ đầu". |
| `js/screens/extra3.js` | 4 màn mới: `TongQuan` (tổng quan đa ngành — KPI, biểu đồ đường SVG, biểu đồ tròn theo ngành, giao dịch gần đây, cảnh báo, tác vụ nhanh), `DongTien` (dòng tiền vào ra — số dư, tiền vào/ra, theo ngành, đối soát, xuất Excel), `RutTien` (yêu cầu rút tiền của tiệm — nút "Duyệt và tạo lệnh chi" điều hướng sang màn Tiền chi có sẵn, không tạo luồng duyệt riêng), `DuyetEkyc` (duyệt/từ chối hồ sơ eKYC). |

Luồng mới:
- **Tổng quan đa ngành:** số liệu minh họa gộp trên toàn nền tảng; liên kết trực tiếp tới các màn đã có (Rút tiền, Tiền treo, Đối soát, Duyệt eKYC, Hàng chờ duyệt, Xuất hóa đơn).
- **Dòng tiền vào ra:** đối chiếu 3 tài khoản sổ cái (BANK_TRUST, USER_AVAILABLE, SUSPENSE) và tính "chênh lệch bao phủ" = BANK_TRUST − USER_AVAILABLE − SUSPENSE.
- **Yêu cầu rút tiền của tiệm → Tiền chi:** bấm duyệt sẽ chuyển trạng thái yêu cầu và điều hướng sang Tiền chi để lập lệnh chi theo đúng luồng duyệt bậc tiền đã có, thay vì tạo nghiệp vụ duyệt rút tiền riêng (xem X19).
- **Duyệt xác minh eKYC:** duyệt/từ chối trực tiếp và ghi Nhật ký kiểm toán; chưa qua Hàng chờ duyệt (xem X19).

Những màn được thiết kế mới nêu ra nhưng **chưa làm** trong vòng này (ngoài phạm vi các board đang xem: Tổng quan, Main, Tra cứu, Sidebar): `CauHinhNganh` (cấu hình ngành), `VaiTro` (tách vai trò khỏi Phân quyền — xem X20), `ChiTietDoiTac` bản mở rộng (tab API/Kênh/Webhook), `EkycApp`/`XacThucApp` (ứng dụng di động cho tiệm), và các mục `NganhNghe`/`MoNganh`/`BaoCaoNganh` trong Màn danh sách.

## Bổ sung đợt 5 (thiết kế Tổng quan mới nhất "n-one", 03/12)

Vòng này CHỈ cập nhật riêng màn Tổng quan (artboard `TongQuan.dc.html` duy nhất được xem ở vòng này). Thiết kế đổi hướng mạnh: thương hiệu "n-one", giao diện sáng tông xanh dương, mô hình Merchant – Store. Theo đúng "không ghi đè code cũ": file mới ghi đè CON TRỎ `Screens.TongQuan` (gán lại trong object), không xóa hàm `renderTongQuan` cũ trong `extra3.js`.

| File | Nội dung |
|---|---|
| `js/data/seed5.js` | Dữ liệu mô hình Merchant – Store: 4 KPI chính, 4 chỉ số biểu đồ theo tháng (giá trị GD, số lượng GD, dòng tiền thu, dòng tiền chi), cơ cấu theo ngành (donut 8 ngành), phạm vi hoạt động (63 tỉnh thành), hiệu quả theo ngành (8 thẻ), giao dịch gần đây (6 dòng, có thêm cột Merchant/Store), thao tác nhanh (8 mục), cảnh báo (3 mục). |
| `js/screens/extra4.js` | Vẽ lại `Screens.TongQuan` theo đúng màu/bố cục thiết kế mới: KPI, biểu đồ đường có vùng tô + tooltip, donut, bản đồ Việt Nam (ảnh `img/map-vietnam.webp`) kèm 3 ô số liệu phạm vi, lưới ngành nghề, thao tác nhanh, bảng giao dịch, cảnh báo. Tự đóng khung kiểu sáng cho riêng màn này (lớp `.n1-card`) để không phá giao diện tối đã áp cho toàn bộ ứng dụng ở đợt 4. |
| `img/map-vietnam.webp` | Ảnh bản đồ Việt Nam (kèm Hoàng Sa, Trường Sa) lấy từ thiết kế, tách ra file ảnh thật thay vì nhúng base64 khổng lồ trong mã nguồn. |

Xử lý an toàn: nút "Cấu hình ngành nghề", "Xem chi tiết" (ngành), "Báo cáo" trỏ tới các route (`NganhNghe`, `BaoCaoNganh`) chưa có trong Màn danh sách — bấm vào hiện thông báo "chưa có trong prototype" thay vì chuyển hướng im lặng về trang chủ.

## Bổ sung đợt 6 (đối chiếu lại Sidebar/ListPage/CauHinhNganh mới nhất, 03/12)

Vòng này KIỂM TRA lại 4 artboard Tổng quan/Main/Sidebar/Màn danh sách theo yêu cầu, phát hiện và sửa: vòng 4 đã đặt sai nhóm menu cho "Dòng tiền vào ra"/"Yêu cầu rút tiền của tiệm"/"Duyệt xác minh eKYC", và còn thiếu 4 mục menu "Ngành nghề"/"Cấu hình ngành"/"Mở ngành mới"/"Báo cáo theo ngành" so với Sidebar thật. Đồng thời lấy lại đúng số liệu CauHinhNganh.dc.html/ListPage.dc.html để sửa dữ liệu minh họa (tự suy ở đợt 4) cho RutTien/DuyetEkyc. Xem X22 trong `docs/feature-coverage.md` để biết chi tiết từng chỗ sai.

| File | Nội dung |
|---|---|
| `js/services/auth-ext2.js` | Sửa lại đúng nhóm/vị trí 3 mục menu đã cắm sai; thêm 4 mục menu còn thiếu; nối hàm đếm badge `refund`/`cmp` (trước đó có khóa nhưng chưa có số). |
| `js/data/seed6.js` | Số liệu xác nhận lại đúng theo thiết kế: 12 ngành đầy đủ trường (dòng tiền A/B/C, nghiệp vụ, chu kỳ chi trả, phí, hạn mức, loại hóa đơn), danh mục ngành + nghiệp vụ dùng chung, 4 giai đoạn "Mở ngành mới", báo cáo theo ngành, và số liệu đúng cột cho RutTien/DuyetEkyc. |
| `js/screens/extra5.js` | Màn mới: Ngành nghề (`NganhNghe`), Mở ngành mới (`MoNganh`), Báo cáo theo ngành (`BaoCaoNganh`). Ghi đè lại `Screens.RutTien`/`Screens.DuyetEkyc` đã có ở `extra3.js` cho đúng cột/số liệu, giữ nguyên hành vi duyệt đã xác nhận trước đó (không đổi nghiệp vụ, chỉ sửa hiển thị). |
| `js/screens/extra6.js` | Màn mới `CauHinhNganh`: chọn ngành ở danh sách bên trái, 4 tab (Dòng tiền & nghiệp vụ, Phí & hạn mức, Sổ cái & hóa đơn, Hồ sơ & duyệt), bật/tắt dòng tiền A/B/C và nghiệp vụ đặc thù theo đúng luật thiết kế (tài khoản sổ cái, hóa đơn, hồ sơ KYB tính lại theo lựa chọn). Nút "Gửi duyệt thay đổi" chỉ hiện thông báo đã gửi Hàng chờ duyệt và xóa nháp — không ghi đè dữ liệu ngành thật, đúng như hành vi của bản thiết kế gốc (nghiệp vụ duyệt thật chưa được xác nhận). |

Sau đợt này, 3 liên kết "Cấu hình ngành nghề"/"Báo cáo"/"Mở ngành mới" nêu ở X21 đã có màn thật, không còn báo "chưa có trong prototype" nữa.

## Cần PO xác nhận

Xem `docs/feature-coverage.md`, mục X10–X22. Đáng chú ý nhất vẫn là **X21**: thiết kế mới nhất mâu thuẫn trực tiếp về tông màu (sáng "n-one" và mô hình Merchant–Store) với giao diện tối "OneTouch" đã làm ở đợt 4 cho toàn bộ ứng dụng — cần PO chốt hướng nào là chuẩn trước khi làm tiếp các màn còn lại. **X22** (đợt này): 3 mục menu đặt sai nhóm đã được sửa theo đúng Sidebar.dc.html — cần PO xác nhận lại đây đúng là ý định thiết kế (không phải lỗi gõ trong canvas).

