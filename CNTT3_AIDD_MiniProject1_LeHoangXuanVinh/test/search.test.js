// Bộ test cho lệnh mở search (chạy trên bản sao dữ liệu qua APP_DATA, dữ liệu thật không đổi).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function runSearch(args) {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'search-test-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const env = { ...process.env, APP_DATA: clone, TODAY: '2026-12-18' };
  try {
    const r = spawnSync(process.execPath, [APP, ...args], { encoding: 'utf8', env, timeout: 20000 });
    const out = String(r.stdout || '').replace(/\r\n/g, '\n').trim();
    const err = String(r.stderr || '').replace(/\r\n/g, '\n').trim();
    return { code: r.status, out: out ? out.split('\n') : [], err: err ? err.split('\n') : [] };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('search: tìm theo chủ đề trong tên sách không dấu', () => {
  const r = runSearch(['search', 'mang']);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.out, ['S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3 (còn sách)']);
});

test('search: tìm theo tên tác giả không dấu', () => {
  const r = runSearch(['search', 'hung']);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.out, ['S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2 (còn sách)']);
});

test('search: từ khóa nhiều từ gồm chữ đ, phân biệt còn sách và hết sách', () => {
  const r = runSearch(['search', 'du', 'lieu']);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.out, [
    'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1 (hết sách)',
    'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2 (còn sách)',
  ]);
});

test('search: từ khóa có dấu và chữ Đ hoa', () => {
  const r = runSearch(['search', 'Đỗ']);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.out, ['S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1 (còn sách)']);
});

test('search: không tìm thấy sách phù hợp', () => {
  const r = runSearch(['search', 'python']);
  assert.strictEqual(r.code, 0);
  assert.deepStrictEqual(r.out, ['Không tìm thấy sách nào khớp với từ khóa: python']);
});

test('search: thiếu từ khóa báo cách dùng và mã thoát 1', () => {
  const r = runSearch(['search']);
  assert.strictEqual(r.code, 1);
  assert.deepStrictEqual(r.out, []);
  assert.deepStrictEqual(r.err, ['Cách dùng: node src/app.js search <từ khóa>']);
});
