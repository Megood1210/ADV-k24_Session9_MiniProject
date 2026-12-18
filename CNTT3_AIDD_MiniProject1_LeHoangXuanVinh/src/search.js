// Lệnh search: tìm sách theo tên hoặc tác giả, không phân biệt dấu và hoa thường.
const { readData } = require('./store');
const { availableCopies, formatBookLine, stripVietnamese } = require('./helpers');

function searchBooks(params) {
  const keyword = params.join(' ').trim();
  if (!keyword) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const books = readData('books');
  const loans = readData('loans');
  const needle = stripVietnamese(keyword);

  const matched = books.filter(
    book =>
      stripVietnamese(book.name).includes(needle) ||
      stripVietnamese(book.author).includes(needle),
  );

  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách nào khớp với từ khóa: ${keyword}`] };
  }

  const lines = matched.map(book => {
    const status = availableCopies(book, loans) > 0 ? 'còn sách' : 'hết sách';
    return `${formatBookLine(book, loans)} (${status})`;
  });
  return { code: 0, lines };
}

module.exports = { searchBooks };
