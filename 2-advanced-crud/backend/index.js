const express = require('express');
const cors = require('cors');
const mysql = require('mysql2'); // 'mysql' cannot log in to MySQL 8.4 (caching_sha2_password)

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: 'advanced_crud_lab',
  allowPublicKeyRetrieval: true, // needed by MySQL 8.4 on a local connection without SSL
}).promise();

const validate = (req, res, next) => {
  const name = req.body?.name?.trim();
  const email = req.body?.email?.trim();
  if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });
  req.student = { name, email };
  next();
};

// Read all students, or search with /students?email=gmail
app.get('/students', async (req, res) => {
  const search = req.query.email;
  const [rows] = search
    ? await db.query('SELECT * FROM students WHERE email LIKE ? ORDER BY id', [`%${search}%`])
    : await db.query('SELECT * FROM students ORDER BY id');
  res.json(rows);
});

// Create
app.post('/students', validate, async (req, res) => {
  const { name, email } = req.student;
  const [result] = await db.query('INSERT INTO students (name, email) VALUES (?, ?)', [name, email]);
  res.status(201).json({ message: 'Student added successfully', id: result.insertId });
});

// Update
app.put('/students/:id', validate, async (req, res) => {
  const { name, email } = req.student;
  const [result] = await db.query('UPDATE students SET name = ?, email = ? WHERE id = ?', [name, email, req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Student not found' });
  res.json({ message: 'Student updated successfully' });
});

// Delete
app.delete('/students/:id', async (req, res) => {
  const [result] = await db.query('DELETE FROM students WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Student not found' });
  res.json({ message: 'Student deleted successfully' });
});

// Express 5 forwards rejected promises here
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Database error' });
});

app.listen(3001, () => console.log('Server running on port 3001'));
