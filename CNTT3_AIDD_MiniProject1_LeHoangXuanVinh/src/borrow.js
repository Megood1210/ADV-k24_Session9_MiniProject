// Lệnh borrow: tạo phiếu mượn sách theo quy định trong docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, formatDate } = require('./dates');
const {
  trimInput,
  normalizeCode,
  availableCopies,
  nextLoanCode,
  hasOverdueLoan,
  countActiveLoansForReader,
} = require('./helpers');

function borrowBook(params) {
  const rawBook = trimInput(params[0]);
  const rawReader = trimInput(params[1]);
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const bookCode = normalizeCode(rawBook);
  const book = books.find(item => item.code.toUpperCase() === bookCode);
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const readerCode = normalizeCode(rawReader);
  const reader = readers.find(item => item.code.toUpperCase() === readerCode);
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const currentDate = today();
  if (hasOverdueLoan(loans, reader.code, currentDate)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (countActiveLoansForReader(loans, reader.code) >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const dueDate = addDays(currentDate, 14);
  const code = nextLoanCode(loans);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDate,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

module.exports = { borrowBook };
