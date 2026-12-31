USE advanced_crud_lab;
-- Part 4: index on email
CREATE INDEX idx_email ON students(email);
-- Assessment Task 1: composite index on (name, email)
CREATE INDEX idx_name_email ON students(name, email);
SHOW INDEX FROM students;
EXPLAIN SELECT * FROM students WHERE email = 'test@example.com';
EXPLAIN SELECT * FROM students WHERE name = 'Sara Khan' AND email = 'sara@gmail.com';
