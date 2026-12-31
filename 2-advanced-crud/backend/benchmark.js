// Compares query time with and without the composite index (name, email).
// Uses its own table (students_bench), so the app's data is not touched.
const mysql = require('mysql2/promise');

const ROWS = 200000;
const RUNS = 20;
const SQL = 'SELECT * FROM students_bench WHERE name = ? AND email = ?';
const PARAMS = ['Student 150000', 'student150000@example.com'];

async function measure(db, label) {
  await db.query(SQL, PARAMS); // warm-up so both cases read from memory
  const start = process.hrtime.bigint();
  for (let i = 0; i < RUNS; i++) await db.query(SQL, PARAMS);
  const ms = Number(process.hrtime.bigint() - start) / 1e6 / RUNS;
  const [[plan]] = await db.query('EXPLAIN ' + SQL, PARAMS);
  return { case: label, 'avg ms': Number(ms.toFixed(3)), type: plan.type, key: plan.key, 'rows examined': plan.rows };
}

(async () => {
  const db = await mysql.createConnection({
    host: 'localhost', user: 'root', password: process.env.DB_PASSWORD || 'root',
    database: 'advanced_crud_lab', allowPublicKeyRetrieval: true,
  });
  await db.query('DROP TABLE IF EXISTS students_bench');
  await db.query('CREATE TABLE students_bench (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100), email VARCHAR(100))');
  for (let i = 0; i < ROWS; i += 10000) {
    const rows = Array.from({ length: 10000 }, (_, k) => [`Student ${i + k + 1}`, `student${i + k + 1}@example.com`]);
    await db.query('INSERT INTO students_bench (name, email) VALUES ?', [rows]);
  }
  await db.query('ANALYZE TABLE students_bench');
  console.log(`${ROWS} rows, average of ${RUNS} runs`);

  const without = await measure(db, 'without index');
  await db.query('CREATE INDEX idx_name_email ON students_bench(name, email)');
  await db.query('ANALYZE TABLE students_bench');
  const withIndex = await measure(db, 'with idx_name_email');

  console.table([without, withIndex]);
  console.log(`Speed-up: about ${Math.round(without['avg ms'] / withIndex['avg ms'])}x`);
  await db.query('DROP TABLE students_bench');
  await db.end();
})();
