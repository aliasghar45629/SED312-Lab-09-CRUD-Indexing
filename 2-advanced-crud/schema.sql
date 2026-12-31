CREATE DATABASE IF NOT EXISTS advanced_crud_lab;
USE advanced_crud_lab;
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100)
);
INSERT INTO students (name, email) VALUES
('Test User', 'test@example.com'),
('Ali Raza', 'ali@example.com'),
('Sara Khan', 'sara@gmail.com');
SELECT * FROM students;
