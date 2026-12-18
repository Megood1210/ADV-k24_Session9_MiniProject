// Hàm dùng chung cho chuẩn hóa mã nhập và tính số bản sách còn lại.
const { daysBetween } = require('./dates');

function trimInput(value) {
  return String(value ?? '').trim();
}

function normalizeCode(value) {
  return trimInput(value).toUpperCase();
}

function countActiveLoansForBook(loans, bookCode) {
  return loans.filter(loan => loan.book === bookCode && loan.return_date === null).length;
}

function availableCopies(book, loans) {
  return book.copies - countActiveLoansForBook(loans, book.code);
}

function formatBookLine(book, loans) {
  const remaining = availableCopies(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${remaining}/${book.copies}`;
}

function nextLoanCode(loans) {
  let max = 0;
  for (const loan of loans) {
    const num = Number.parseInt(String(loan.code || '').replace(/^PM/i, ''), 10);
    if (!Number.isNaN(num) && num > max) max = num;
  }
  return 'PM' + String(max + 1).padStart(3, '0');
}

function hasOverdueLoan(loans, readerCode, currentDate) {
  return loans.some(
    loan =>
      loan.reader === readerCode &&
      loan.return_date === null &&
      daysBetween(loan.due_date, currentDate) > 0,
  );
}

function countActiveLoansForReader(loans, readerCode) {
  return loans.filter(loan => loan.reader === readerCode && loan.return_date === null).length;
}

function stripVietnamese(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

module.exports = {
  trimInput,
  normalizeCode,
  countActiveLoansForBook,
  availableCopies,
  formatBookLine,
  nextLoanCode,
  hasOverdueLoan,
  countActiveLoansForReader,
  stripVietnamese,
};
