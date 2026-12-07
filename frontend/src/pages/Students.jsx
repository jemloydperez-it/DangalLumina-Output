import { useEffect, useState } from "react";
import { api } from "../api.js";

const EMPTY = {
  student_number: "",
  first_name: "",
  last_name: "",
  email: "",
  password: "",
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  async function load() {
    try {
      setError("");
      const data = await api("students.php");
      setStudents(data.students);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();
    try {
      setError("");
      const body = { ...form };
      if (!body.password) delete body.password;
      await api(editingId ? `students.php?id=${editingId}` : "students.php", {
        method: editingId ? "PUT" : "POST",
        body,
      });
      setForm(EMPTY);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(student) {
    setEditingId(student.student_id);
    setForm({
      student_number: student.student_number,
      first_name: student.first_name,
      last_name: student.last_name,
      email: student.email,
      password: "",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  async function remove(student) {
    if (!window.confirm(`Delete ${student.first_name} ${student.last_name}? This also removes their grades and login account.`)) return;
    try {
      setError("");
      await api(`students.php?id=${student.student_id}`, { method: "DELETE" });
      if (editingId === student.student_id) cancelEdit();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));
  const normalizedSearch = search.trim().toLowerCase();
  const filtered = students.filter((student) =>
    [student.student_number, student.first_name, student.last_name, student.email]
      .some((value) => String(value).toLowerCase().includes(normalizedSearch))
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setPage(1);
  }, [search]);

  return (
    <>
      <div className="topbar">
        <h1>Students</h1>
        <span className="badge">{students.length} total</span>
      </div>

      {error && <div className="error" role="alert">{error}</div>}

      <form className="card form-row" onSubmit={save}>
        <input className="input" placeholder="Student number" value={form.student_number} onChange={set("student_number")} required />
        <input className="input" placeholder="First name" value={form.first_name} onChange={set("first_name")} required />
        <input className="input" placeholder="Last name" value={form.last_name} onChange={set("last_name")} required />
        <input className="input" type="email" placeholder="Student email" value={form.email} onChange={set("email")} required />
        <input className="input" type="password" minLength="6" placeholder={editingId ? "New password (optional)" : "Password (default: password123)"} value={form.password} onChange={set("password")} />
        <button className="btn" type="submit">{editingId ? "Save student" : "Add student"}</button>
        {editingId && <button className="btn btn-outline" type="button" onClick={cancelEdit}>Cancel</button>}
      </form>

      <div className="card">
        <input
          className="input"
          type="search"
          placeholder="Search students..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Student number</th><th>Name</th><th>Email</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {visible.map((student) => (
              <tr key={student.student_id}>
                <td>{student.student_number}</td>
                <td>{student.first_name} {student.last_name}</td>
                <td>{student.email}</td>
                <td className="table-actions">
                  <button className="btn btn-outline" type="button" onClick={() => edit(student)}>Edit</button>
                  <button className="btn btn-danger" type="button" onClick={() => remove(student)}>Delete</button>
                </td>
              </tr>
            ))}
            {visible.length === 0 && <tr><td colSpan="4" className="muted">No students found.</td></tr>}
          </tbody>
        </table>
      </div>

      {filtered.length > pageSize && (
        <div className="pagination">
          <button className="btn btn-outline" type="button" disabled={currentPage === 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
          <span className="muted">Page {currentPage} of {totalPages}</span>
          <button className="btn btn-outline" type="button" disabled={currentPage === totalPages} onClick={() => setPage((value) => value + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
