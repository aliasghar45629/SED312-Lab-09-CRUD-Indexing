import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:3001/students";

function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: "", email: "" });

  const fetchStudents = async () => {
    const res = await axios.get(API);
    setStudents(res.data);
  };

  useEffect(() => {
    fetchStudents().catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post(API, form);
    setForm({ name: "", email: "" });
    fetchStudents();
  };

  return (
    <div className="card">
      <h1>Student Registration</h1>
      <form onSubmit={handleSubmit} className="row">
        <input value={form.name} required placeholder="Name"
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input value={form.email} required type="email" placeholder="Email"
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <button type="submit">Add Student</button>
      </form>
      <ul className="list">
        {students.map((s) => <li key={s.id}><span>{s.name} - {s.email}</span></li>)}
      </ul>
    </div>
  );
}

export default App;
