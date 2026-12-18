# Quy ước dự án Thư viện sách (`library`)

## Lệnh

- Chạy toàn bộ bộ test hợp đồng: `npm test`
- Chạy thử danh sách sách trên bản sao dữ liệu (hôm nay 18/12/2026): `node scripts/try.js books`
- Chạy thử phiếu quá hạn trên bản sao dữ liệu: `node scripts/try.js overdue`
- Chạy thử tìm sách theo tên hoặc tác giả trên bản sao dữ liệu: `node scripts/try.js search mang`
- Chạy thử chuỗi lệnh nối bằng `+` không làm đổi dữ liệu thật: `node scripts/try.js borrow S03 BD05 + books`
- Cú pháp chạy trực tiếp chương trình CLI: `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục

- `src/app.js`: điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }` và khối `USAGE`.
- `src/store.js`: `readData(name)` và `writeData(name, data)` đọc/ghi JSON theo `APP_DATA` hoặc `data/`.
- `src/dates.js`: `today()`, `isDate()`, `addDays()`, `daysBetween()`, `formatDate()`, `weekday()` theo UTC.
- `data/`: dữ liệu thật của thư viện gồm `data/books.json`, `data/readers.json`, `data/loans.json`.
- `docs/contract.md`: hợp đồng cố định 4 lệnh (`books`, `borrow`, `return`, `overdue`), câu lỗi và mã thoát.
- `scripts/try.js`: chạy thử lệnh trên bản sao tạm của `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js`: 18 ca test hợp đồng gốc, chạy qua `npm test` (`package.json`).

## Quy ước code

- Dùng JavaScript thuần chạy trên Node 18+, chuẩn CommonJS (`require`/`module.exports`), không phụ thuộc thư viện ngoài.
- Mọi thao tác đọc/ghi dữ liệu bắt buộc đi qua `readData` và `writeData` trong `src/store.js` để tôn trọng `APP_DATA`.
- Mọi tính toán ngày bắt buộc dùng `today()`, `addDays()`, `daysBetween()`, `formatDate()` trong `src/dates.js`.
- Mã sách, mã bạn đọc, mã phiếu nhập vào bỏ khoảng trắng hai đầu, không phân biệt hoa thường; đầu ra dùng mã viết hoa theo dữ liệu, riêng lỗi "Không có ..." in đúng chữ người dùng gõ đã bỏ khoảng trắng hai đầu.
- Thành công in qua `console.log` với mã thoát 0; lỗi người dùng in đúng một dòng qua `console.error`, không in `console.log`, mã thoát 1 và giữ nguyên dữ liệu.
- Tách hàm nghiệp vụ gọn theo lệnh trong `src/`, mọi câu in ra và thứ tự kiểm lỗi khớp từng chữ với `docs/contract.md`.

## Không được làm

- Không sửa tay tệp trong `data/`; luôn thử lệnh thay đổi dữ liệu bằng `node scripts/try.js`.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json` và tệp spec đã duyệt.
- Không cài gói npm (`npm install`) hay thêm phụ thuộc ngoài Node chuẩn.
- Không tự chạy `git add`, `git commit` hay thay đổi lịch sử git; luôn dừng để người duyệt kiểm tra `git diff`.
