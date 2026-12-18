# Kế hoạch triển khai ứng dụng thư viện sách (`library`)

**Spec:** `docs/specs/library.md`

Kế hoạch chia thành 6 task nhỏ độc lập, tuân thủ `AGENTS.md` và `docs/contract.md`. Mọi thao tác đọc/ghi dữ liệu đi qua `readData`, `writeData` của `src/store.js`; tính ngày qua `src/dates.js`; không sửa `data/`, `scripts/`, `package.json`, `test/contract.test.js`, `docs/contract.md`, `docs/specs/library.md`; không tự `git commit`.

### Task 1: Chuẩn hóa mã và lệnh danh sách sách (`books`)

**Files:**
- Create: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- **Consumes:** `readData` từ `src/store.js`; `USAGE`, `run` từ `src/app.js`.
- **Produces:** `trimInput(value)`, `normalizeCode(value)`, `countActiveLoansForBook(loans, bookCode)`, `availableCopies(book, loans)`, `formatBookLine(book, loans)` từ `src/helpers.js`; nhánh lệnh `books` trong `run(params)` của `src/app.js`.

**Các bước:**
1. Tạo `src/helpers.js` xuất các hàm:
   - `trimInput(value)`: trả chuỗi đã bỏ khoảng trắng hai đầu (`String(value ?? '').trim()`).
   - `normalizeCode(value)`: trả `trimInput(value).toUpperCase()`.
   - `countActiveLoansForBook(loans, bookCode)`: đếm số phiếu có `return_date === null` và `book === bookCode`.
   - `availableCopies(book, loans)`: trả `book.copies - countActiveLoansForBook(loans, book.code)`.
   - `formatBookLine(book, loans)`: trả `` `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}` ``.
2. Cập nhật `src/app.js`: đọc `books` và `loans` bằng `readData`; nếu `params[0] === 'books'` trả `{ code: 0, lines: books.map(b => formatBookLine(b, loans)) }`; lệnh rỗng hoặc không hợp lệ trả `{ code: 1, errors: USAGE }`.
3. Chạy các lệnh kiểm bên dưới (phủ tiêu chí 1 và 22 của spec):
   - Run: `node scripts/try.js books`
     Expected: có 8 dòng, gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, mã thoát 0.
   - Run: `node scripts/try.js delete-all`
     Expected: in dòng đầu `Cách dùng:`, mã thoát 1.
4. Dừng lại để người duyệt kiểm tra `git status --short` và `git diff`.

### Task 2: Tạo phiếu mượn hợp lệ và kiểm tồn tại sách, bạn đọc (`borrow`)

**Files:**
- Modify: `src/helpers.js`
- Create: `src/borrow.js`
- Modify: `src/app.js`

**Interfaces:**
- **Consumes:** `trimInput`, `normalizeCode` từ Task 1 (`src/helpers.js`); `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`.
- **Produces:** `nextLoanCode(loans)` từ `src/helpers.js`; `borrowBook(params)` từ `src/borrow.js`.

**Các bước:**
1. Bổ sung `nextLoanCode(loans)` vào `src/helpers.js`: tìm số lớn nhất từ phần số của mã phiếu (mặc định 0 nếu mảng rỗng), cộng 1, trả `'PM' + String(max + 1).padStart(3, '0')`.
2. Tạo `src/borrow.js` xuất `borrowBook(params)`:
   - Kiểm tra bước 1 (thiếu tham số sau `trimInput`): trả lỗi `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát 1.
   - Đọc `books`, `readers`, `loans` bằng `readData`.
   - Kiểm tra bước 2 (tìm sách theo `normalizeCode`): không thấy trả `Không có sách <rawBook>` (giữ nguyên chữ người dùng gõ đã bỏ khoảng trắng hai đầu), mã thoát 1.
   - Kiểm tra bước 3 (tìm bạn đọc theo `normalizeCode`): không thấy trả `Không có bạn đọc <rawReader>`, mã thoát 1.
   - Tạo phiếu mới `{ code, book: book.code, reader: reader.code, borrow_date: currentDate, due_date: addDays(currentDate, 14), return_date: null }`, ghi qua `writeData('loans', loans)`, trả `Đã tạo phiếu <code>: <book.code> cho <reader.code>, hạn trả <dd/mm/yyyy>`, mã thoát 0.
3. Nối nhánh `borrow` trong `src/app.js` gọi `borrowBook(params.slice(1))`.
4. Chạy các lệnh kiểm bên dưới (phủ tiêu chí 2, 3, 4, 5, 6, 7 của spec):
   - Run: `node scripts/try.js borrow S03 BD05`
     Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0.
   - Run: `node scripts/try.js borrow S03 BD05 + books`
     Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát 0.
   - Run: `node scripts/try.js borrow s03 bd05`
     Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0.
   - Run: `node scripts/try.js borrow S01`
     Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát 1.
   - Run: `node scripts/try.js borrow s99 BD01`
     Expected: `Không có sách s99`, mã thoát 1.
   - Run: `node scripts/try.js borrow S01 BD09`
     Expected: `Không có bạn đọc BD09`, mã thoát 1.
5. Dừng lại để người duyệt kiểm tra `git status --short` và `git diff`.

### Task 3: Ba quy định kiểm điều kiện khi mượn sách (`borrow`)

**Files:**
- Modify: `src/helpers.js`
- Modify: `src/borrow.js`

**Interfaces:**
- **Consumes:** `availableCopies` từ Task 1 (`src/helpers.js`); `borrowBook` từ Task 2 (`src/borrow.js`); `daysBetween`, `today` từ `src/dates.js`.
- **Produces:** `hasOverdueLoan(loans, readerCode, currentDate)`, `countActiveLoansForReader(loans, readerCode)` từ `src/helpers.js`.

**Các bước:**
1. Bổ sung vào `src/helpers.js`:
   - `hasOverdueLoan(loans, readerCode, currentDate)`: trả `true` nếu có phiếu `reader === readerCode`, `return_date === null` và `daysBetween(loan.due_date, currentDate) > 0` (đến hạn đúng hôm nay trả `false`).
   - `countActiveLoansForReader(loans, readerCode)`: đếm số phiếu `reader === readerCode` và `return_date === null`.
2. Cập nhật `borrowBook` trong `src/borrow.js`, kiểm tra đúng thứ tự trước khi tạo và ghi phiếu:
   - Bước 4 (quá hạn): nếu `hasOverdueLoan(loans, reader.code, currentDate)` → lỗi `${reader.code} có sách quá hạn, cần trả trước khi mượn`, mã thoát 1.
   - Bước 5 (giữ đủ 3 cuốn): nếu `countActiveLoansForReader(loans, reader.code) >= 3` → lỗi `${reader.code} đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1.
   - Bước 6 (hết bản): nếu `availableCopies(book, loans) <= 0` → lỗi `Sách ${book.code} đã hết bản`, mã thoát 1.
3. Chạy các lệnh kiểm bên dưới (phủ tiêu chí 8, 9, 10, 11, 12, 13 của spec):
   - Run: `node scripts/try.js borrow S05 BD04`
     Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1.
   - Run: `node scripts/try.js borrow S03 BD03`
     Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1.
   - Run: `node scripts/try.js borrow S02 BD05`
     Expected: `Sách S02 đã hết bản`, mã thoát 1.
   - Run: `node scripts/try.js borrow S02 BD04`
     Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1.
   - Run: `node scripts/try.js borrow S02 BD03`
     Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1.
   - Run: `node scripts/try.js borrow S02 BD05 + books`
     Expected: `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, mã thoát 0.
4. Dừng lại để người duyệt kiểm tra `git status --short` và `git diff`.

### Task 4: Lệnh trả sách đúng hạn và trễ hạn (`return`)

**Files:**
- Create: `src/return.js`
- Modify: `src/app.js`

**Interfaces:**
- **Consumes:** `trimInput`, `normalizeCode` từ Task 1 (`src/helpers.js`); `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`.
- **Produces:** `returnBook(params)` từ `src/return.js`.

**Các bước:**
1. Tạo `src/return.js` xuất `returnBook(params)`:
   - Kiểm tra bước 1 (thiếu mã phiếu sau `trimInput`): trả lỗi `Cách dùng: node src/app.js return <mã phiếu>`, mã thoát 1.
   - Đọc `loans` qua `readData('loans')` và tìm phiếu theo `normalizeCode`.
   - Kiểm tra bước 2 (không có phiếu): trả lỗi `Không có phiếu <rawLoan>` (giữ đúng chữ người gõ đã bỏ khoảng trắng), mã thoát 1.
   - Kiểm tra bước 3 (`loan.return_date !== null`): trả lỗi `Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`, mã thoát 1.
   - Ghi `loan.return_date = today()`, lưu bằng `writeData('loans', loans)`. Tính `lateDays = daysBetween(loan.due_date, currentDate)`; nếu `lateDays > 0` in `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader} (trễ ${lateDays} ngày)`, ngược lại in `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`, mã thoát 0.
2. Nối nhánh `return` trong `src/app.js` gọi `returnBook(params.slice(1))`.
3. Chạy các lệnh kiểm bên dưới (phủ tiêu chí 14, 15, 16, 17, 18, 19 của spec):
   - Run: `node scripts/try.js return PM004`
     Expected: `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0.
   - Run: `node scripts/try.js return PM008 + books`
     Expected: `Đã trả phiếu PM008: S01 của BD05` và `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 2/2`, mã thoát 0.
   - Run: `node scripts/try.js return pm003`
     Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát 0.
   - Run: `node scripts/try.js return`
     Expected: `Cách dùng: node src/app.js return <mã phiếu>`, mã thoát 1.
   - Run: `node scripts/try.js return pm999`
     Expected: `Không có phiếu pm999`, mã thoát 1.
   - Run: `node scripts/try.js return PM001`
     Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát 1.
4. Dừng lại để người duyệt kiểm tra `git status --short` và `git diff`.

### Task 5: Lệnh liệt kê phiếu quá hạn (`overdue`)

**Files:**
- Create: `src/overdue.js`
- Modify: `src/app.js`

**Interfaces:**
- **Consumes:** `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`.
- **Produces:** `listOverdue()` từ `src/overdue.js`.

**Các bước:**
1. Tạo `src/overdue.js` xuất `listOverdue()`:
   - Đọc `loans` qua `readData('loans')`, lấy `currentDate = today()`.
   - Lọc các phiếu `return_date === null && daysBetween(loan.due_date, currentDate) > 0`.
   - Nếu không có phiếu nào, trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Sắp xếp tăng dần theo `due_date`, cùng hạn tăng dần theo `code`.
   - Định dạng mỗi dòng `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, currentDate)} ngày`, trả mã thoát 0.
2. Nối nhánh `overdue` trong `src/app.js` gọi `listOverdue()`.
3. Chạy các lệnh kiểm bên dưới (phủ tiêu chí 20, 21 của spec và toàn bộ test hợp đồng):
   - Run: `node scripts/try.js overdue`
     Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát 0.
   - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
     Expected: `Không có phiếu quá hạn`, mã thoát 0.
   - Run: `npm test`
     Expected: `pass 18`, `fail 0` (18/18 ca test hợp đồng qua).
4. Dừng lại để người duyệt kiểm tra `git status --short` và `git diff`.

### Task 6: Lệnh tìm sách theo tên hoặc tác giả (`search`) và cập nhật quy ước

**Files:**
- Modify: `src/helpers.js`
- Create: `src/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`
- Test: `test/search.test.js`

**Interfaces:**
- **Consumes:** `availableCopies`, `formatBookLine` từ Task 1 (`src/helpers.js`); `readData` từ `src/store.js`; `USAGE`, `run` từ `src/app.js`.
- **Produces:** `stripVietnamese(text)` từ `src/helpers.js`; `searchBooks(params)` từ `src/search.js`.

**Các bước:**
1. Bổ sung `stripVietnamese(text)` vào `src/helpers.js`: chuẩn hóa NFD, bỏ dấu tổ hợp `[\u0300-\u036f]`, chuyển `đ`/`Đ` sang `d`, chuyển về chữ thường.
2. Tạo `src/search.js` xuất `searchBooks(params)`:
   - Ghép `keyword = params.join(' ').trim()`. Nếu rỗng trả lỗi `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.
   - Đọc `books`, `loans` bằng `readData`. Chuẩn hóa `needle = stripVietnamese(keyword)`.
   - Lọc các sách trong `books` theo đúng thứ tự có `stripVietnamese(book.name).includes(needle)` hoặc `stripVietnamese(book.author).includes(needle)`.
   - Nếu không có kết quả, trả `{ code: 0, lines: ['Không tìm thấy sách nào khớp với từ khóa: ' + keyword] }`.
   - Nếu có kết quả, mỗi dòng in `${formatBookLine(book, loans)} (${availableCopies(book, loans) > 0 ? 'còn sách' : 'hết sách'})`, mã thoát 0.
3. Cập nhật `src/app.js`: thêm dòng `  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả` vào `USAGE` và nối nhánh `search` gọi `searchBooks(params.slice(1))`.
4. Thêm lệnh chạy thử `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md` (giữ tổng số dòng có chữ không quá 60).
5. Viết bộ test cho lệnh mới trong `test/search.test.js` chạy bằng `npm test` trên bản sao dữ liệu (`APP_DATA`).
6. Chạy các lệnh kiểm bên dưới (phủ tiêu chí 23, 24, 25, 26, 27, 28 của spec):
   - Run: `node scripts/try.js search mang`
     Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn sách)`, mã thoát 0.
   - Run: `node scripts/try.js search hung`
     Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 (còn sách)`, mã thoát 0.
   - Run: `node scripts/try.js search du lieu`
     Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 (hết sách)` và `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 (còn sách)`, mã thoát 0.
   - Run: `node scripts/try.js search Đỗ`
     Expected: `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 (còn sách)`, mã thoát 0.
   - Run: `node scripts/try.js search python`
     Expected: `Không tìm thấy sách nào khớp với từ khóa: python`, mã thoát 0.
   - Run: `node scripts/try.js search`
     Expected: `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.
   - Run: `npm test`
     Expected: `fail 0` (toàn bộ 18 ca hợp đồng và các ca test của lệnh `search` đều pass).
7. Dừng lại để người duyệt kiểm tra `git status --short` và `git diff`.
