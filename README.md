# Lab 9 - MySQL with a full-stack app (CRUD and indexing)

| Folder | What it does |
|---|---|
| `1-student-registration` | Add and list students |
| `2-advanced-crud` | Create, read, update, delete, search by email, success/error messages, indexes |

1. Load the tables: `docker exec -i awe-mysql mysql -uroot -proot < 2-advanced-crud/schema.sql` (use Command Prompt)
2. Backend: `npm install`, then `node index.js` (port 3001). Set `DB_PASSWORD` if your root password is not `root`.
3. Frontend: `npm install`, then `npm start` (port 3000)
4. Indexes: load `2-advanced-crud/indexes.sql`, then run `node backend/benchmark.js` to compare query time.
