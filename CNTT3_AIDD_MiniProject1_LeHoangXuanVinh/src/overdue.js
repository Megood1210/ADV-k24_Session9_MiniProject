// Lệnh overdue: liệt kê phiếu chưa trả có hạn trả trước hôm nay theo docs/contract.md.
const { readData } = require('./store');
const { today, daysBetween, formatDate } = require('./dates');

function compareOverdue(a, b) {
  if (a.due_date !== b.due_date) return a.due_date < b.due_date ? -1 : 1;
  if (a.code !== b.code) return a.code < b.code ? -1 : 1;
  return 0;
}

function listOverdue() {
  const loans = readData('loans');
  const currentDate = today();
  const overdueLoans = loans
    .filter(loan => loan.return_date === null && daysBetween(loan.due_date, currentDate) > 0)
    .sort(compareOverdue);

  if (!overdueLoans.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  const lines = overdueLoans.map(loan => {
    const lateDays = daysBetween(loan.due_date, currentDate);
    return `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

module.exports = { listOverdue };
