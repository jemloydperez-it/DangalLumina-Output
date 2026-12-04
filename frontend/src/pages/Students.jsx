import { useEffect, useState } from "react";
import { api } from "../api.js";

const EMPTY = {
  student_number: "",
  first_name: "",
  last_name: "",
  email: "",
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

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

  async function add(e) {
    e.preventDefault();
    try {
      setError("");
      await api("students.php", { method: "POST", body: form });
      setForm(EMPTY);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function setStudentStatus(student, isActive) {
    setError("");
    setUpdatingId(student.student_id);
    try {
      await api(`students.php?id=${student.student_id}`, {
        method: "PATCH",
        body: { is_active: isActive },
      });
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <>
      <div className="topbar">
        <h1>Students</h1>
        <span className="badge">{students.length} total</span>
      </div>

      {error && <div className="error">{error}</div>}

      <form className="card form-row" onSubmit={add}>
        <input className="input" placeholder="Student number" value={form.student_number} onChange={set("student_number")} required />
        <input className="input" placeholder="First name" value={form.first_name} onChange={set("first_name")} required />
        <input className="input" placeholder="Last name" value={form.last_name} onChange={set("last_name")} required />
        <input className="input" type="email" placeholder="Student email" value={form.email} onChange={set("email")} required />
        <button className="btn" type="submit">Add student</button>
      </form>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Student number</th><th>Name</th><th>Email</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.student_id}>
                <td>{student.student_number}</td>
                <td>{student.first_name} {student.last_name}</td>
                <td>{student.email}</td>
                <td>
                  <span className={`badge ${student.is_active ? "success" : "danger"}`}>
                    {student.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="table-actions">
                  <button
                    className="btn btn-outline"
                    type="button"
                    disabled={Boolean(student.is_active) || updatingId === student.student_id}
                    onClick={() => setStudentStatus(student, true)}
                  >
                    Active
                  </button>
                  <button
                    className="btn btn-danger"
                    type="button"
                    disabled={!student.is_active || updatingId === student.student_id}
                    onClick={() => setStudentStatus(student, false)}
                  >
                    Inactive
                  </button>
                </td>
              </tr>
            ))}
            {students.length === 0 && <tr><td colSpan="5" className="muted">No students recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
