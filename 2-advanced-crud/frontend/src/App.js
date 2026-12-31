import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const API = 'http://localhost:3001/students';
const EMPTY = { name: '', email: '', id: null };

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState(null); // success / error message

  const showError = (err) =>
    setNotice({ type: 'error', text: err.response?.data?.error || 'Cannot reach the server' });

  // Search by email runs on the server (WHERE email LIKE ...)
  const fetchStudents = useCallback(async () => {
    try {
      const res = await axios.get(API, { params: search ? { email: search } : {} });
      setStudents(res.data);
    } catch (err) {
      showError(err);
    }
  }, [search]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Runs a write request, shows its message, then reloads the list
  const run = async (request) => {
    try {
      const res = await request();
      setNotice({ type: 'success', text: res.data.message });
      await fetchStudents();
      return true;
    } catch (err) {
      showError(err);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await run(() =>
      form.id === null ? axios.post(API, form) : axios.put(`${API}/${form.id}`, form)
    );
    if (ok) setForm(EMPTY);
  };

  const handleDelete = async (id) => {
    await run(() => axios.delete(`${API}/${id}`));
    if (form.id === id) setForm(EMPTY); // was being edited
  };

  return (
    <div className="card">
      <h2>Student CRUD</h2>
      <form onSubmit={handleSubmit} className="row">
        <input placeholder="Name" value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Email" value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <button type="submit">{form.id === null ? 'Add' : 'Update'}</button>
        {form.id !== null && (
          <button type="button" className="secondary" onClick={() => setForm(EMPTY)}>Cancel</button>
        )}
      </form>

      {notice && <p className={notice.type}>{notice.text}</p>}

      <input className="search" placeholder="Search by email..." value={search}
        onChange={(e) => setSearch(e.target.value)} />

      <ul className="list">
        {students.map((s) => (
          <li key={s.id}>
            <span>{s.name} - {s.email}</span>
            <button className="secondary" onClick={() => setForm(s)}>Edit</button>
            <button className="danger" onClick={() => handleDelete(s.id)}>Delete</button>
          </li>
        ))}
      </ul>
      {students.length === 0 && <p>No students found.</p>}
    </div>
  );
}

export default App;
