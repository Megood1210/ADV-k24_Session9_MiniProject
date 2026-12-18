# Đặc tả ứng dụng quản lý thư viện sách (`library`)

Người duyệt: Sinh viên · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn dùng một chương trình dòng lệnh để xem sách, ghi nhận mượn/trả theo đúng quy định, theo dõi phiếu quá hạn và tìm nhanh sách theo tên hoặc tác giả kèm tình trạng còn hay hết bản, để thay thế sổ tay và trả lời ngay khi các bạn nhắn hỏi.

## Các cách đã cân nhắc

- Cách 1 (đã chọn): Giữ nguyên 4 lệnh hợp đồng trong `docs/contract.md` và bổ sung lệnh `search <từ khóa>` tìm không phân biệt hoa thường, không phân biệt dấu tiếng Việt (kể cả đ/Đ) trên tên sách và tên tác giả, in theo thứ tự `books.json` kèm trạng thái `(còn sách)` hoặc `(hết sách)`; tách mã gọn theo từng lệnh trong `src/`.
- Cách 2 (không chọn): Thêm cờ lọc `--author` hoặc `--topic` vào lệnh `books` — làm phức tạp cách gõ khi chị Ngọc chỉ cần gõ một từ khóa là ra ngay và có rủi ro đụng hợp đồng lệnh `books`.
- Cách 3 (không chọn): Gom toàn bộ xử lý mọi lệnh vào một tệp `src/app.js` duy nhất — khó chia nhỏ theo từng task độc lập và khó kiểm diff từng bước.

## Tiêu chí chấp nhận

### Lệnh hợp đồng (`books`, `borrow`, `return`, `overdue`)

1. Xem danh sách sách: chạy `node scripts/try.js books` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` theo đúng thứ tự dữ liệu → mã thoát 0.
2. Mượn sách hợp lệ (kể cả khi bạn đọc BD05 có phiếu PM008 hạn trả đúng hôm nay 18/12/2026 nên chưa quá hạn): chạy `node scripts/try.js borrow S03 BD05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách ghi lại dữ liệu làm giảm số bản còn: chạy `node scripts/try.js borrow S03 BD05 + books` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Mượn sách với mã viết thường vẫn hợp lệ và in mã viết hoa theo dữ liệu: chạy `node scripts/try.js borrow s03 bd05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
5. Mượn sách thiếu tham số: chạy `node scripts/try.js borrow S01` → in lỗi `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
6. Mượn sách không tồn tại (in lại đúng chữ người gõ đã bỏ khoảng trắng hai đầu): chạy `node scripts/try.js borrow s99 BD01` → in lỗi `Không có sách s99` → mã thoát 1.
7. Mượn sách với bạn đọc không tồn tại: chạy `node scripts/try.js borrow S01 BD09` → in lỗi `Không có bạn đọc BD09` → mã thoát 1.
8. Mượn sách khi bạn đọc đang có phiếu quá hạn: chạy `node scripts/try.js borrow S05 BD04` → in lỗi `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
9. Mượn sách khi bạn đọc đang giữ đủ 3 cuốn chưa trả: chạy `node scripts/try.js borrow S03 BD03` → in lỗi `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
10. Mượn sách khi sách đã hết bản: chạy `node scripts/try.js borrow S02 BD05` → in lỗi `Sách S02 đã hết bản` → mã thoát 1.
11. Thứ tự kiểm lỗi khi mượn (ưu tiên lỗi bạn đọc quá hạn trước lỗi sách hết bản): chạy `node scripts/try.js borrow S02 BD04` → in lỗi `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
12. Thứ tự kiểm lỗi khi mượn (ưu tiên lỗi mượn đủ 3 cuốn trước lỗi sách hết bản): chạy `node scripts/try.js borrow S02 BD03` → in lỗi `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
13. Mượn sách báo lỗi thì dữ liệu giữ nguyên: chạy `node scripts/try.js borrow S02 BD05 + books` → in `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
14. Trả sách trước hạn: chạy `node scripts/try.js return PM004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
15. Trả sách đúng ngày hạn (18/12/2026, không tính trễ) và tăng số bản còn: chạy `node scripts/try.js return PM008 + books` → in `Đã trả phiếu PM008: S01 của BD05` và `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 2/2` → mã thoát 0.
16. Trả sách trễ hạn với mã viết thường (in mã viết hoa và số ngày trễ): chạy `node scripts/try.js return pm003` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
17. Trả sách thiếu mã phiếu: chạy `node scripts/try.js return` → in lỗi `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
18. Trả phiếu không tồn tại (giữ nguyên chữ người gõ): chạy `node scripts/try.js return pm999` → in lỗi `Không có phiếu pm999` → mã thoát 1.
19. Trả phiếu đã trả trước đó: chạy `node scripts/try.js return PM001` → in lỗi `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
20. Liệt kê phiếu quá hạn theo hạn sớm trước (không gồm phiếu đến hạn đúng hôm nay PM008): chạy `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
21. Không còn phiếu quá hạn sau khi trả hết: chạy `node scripts/try.js return PM003 + return PM009 + overdue` → in `Không có phiếu quá hạn` → mã thoát 0.
22. Gõ lệnh không tồn tại thì in khối cách dùng: chạy `node scripts/try.js delete-all` → in lỗi `Cách dùng:` → mã thoát 1.

### Lệnh mới của phần mở (`search`)

23. Tìm sách theo chủ đề trong tên sách bằng chữ thường không dấu: chạy `node scripts/try.js search mang` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn sách)` → mã thoát 0.
24. Tìm sách theo tên tác giả bằng chữ thường không dấu: chạy `node scripts/try.js search hung` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 (còn sách)` → mã thoát 0.
25. Tìm từ khóa nhiều chữ không dấu khớp nhiều đầu sách (gồm cả sách hết bản và còn bản, giữ đúng thứ tự dữ liệu): chạy `node scripts/try.js search du lieu` → in `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 (hết sách)` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 (còn sách)` → mã thoát 0.
26. Tìm bằng từ khóa tiếng Việt có dấu và chữ Đ hoa: chạy `node scripts/try.js search Đỗ` → in `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 (còn sách)` → mã thoát 0.
27. Tìm từ khóa không khớp cuốn sách nào: chạy `node scripts/try.js search python` → in `Không tìm thấy sách nào khớp với từ khóa: python` → mã thoát 0.
28. Chạy lệnh tìm kiếm khi thiếu từ khóa: chạy `node scripts/try.js search` → in lỗi `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm, sửa hoặc xóa sách và bạn đọc (chị Ngọc tự chỉnh tệp JSON khi có đầu sách mới).
- Không phân trang, không sắp xếp tùy chọn theo nhiều tiêu chí và không lọc riêng theo từng trường cho lệnh `search` (thư viện chỉ có vài chục đầu sách).
- Không tính tiền phạt trễ hạn, không gửi thông báo nhắc hạn tự động và không xây dựng giao diện web hay lưu cơ sở dữ liệu ngoài thư mục `data/`.
- Không thay đổi cấu trúc tệp JSON hay hợp đồng 4 lệnh cố định trong `docs/contract.md`.
