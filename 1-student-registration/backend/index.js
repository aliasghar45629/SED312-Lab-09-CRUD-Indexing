const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: process.env.DB_PASSWORD || "root", // your MySQL root password
  database: "student_db",
  allowPublicKeyRetrieval: true, // needed by MySQL 8.4 on a local connection without SSL
});

db.connect((err) => {
  if (err) throw err;
  console.log("MySQL Connected!");
});

app.get("/students", (req, res) => {
  db.query("SELECT * FROM students", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post("/students", (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ error: "Name and email are required" });
  db.query("INSERT INTO students (name, email) VALUES (?, ?)", [name, email], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ message: "Student added", id: result.insertId });
  });
});

app.listen(3001, () => {
  console.log("Server running on port 3001");
});
