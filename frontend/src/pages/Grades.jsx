import { useEffect, useState } from "react";
import { api } from "../api.js";

const EMPTY = { subject: "", units: "", grade: "" };

export default function Grades({ user }) {
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [grades, setGrades] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  async function loadGrades(id, updateSelection = true) {
    const targetId = user.role === "student" ? user.student_id : Number(id);
    if (updateSelection) setStudentId(String(targetId || ""));
    setGrades([]);
    if (!targetId) return;
    try {
      setError("");
      const data = await api(`grades.php?student_id=${targetId}`);
      setGrades(data.grades);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (user.role === "registrar") {
      api("students.php")
        .then((data) => setStudents(data.students.filter((student) => student.is_active)))
        .catch((err) => setError(err.message));
    } else {
      loadGrades(user.student_id);
    }
  }, [user.role, user.student_id]);

  async function save(e) {
    e.preventDefault();
    try {
      setError("");
      const body = {
        subject: form.subject,
        units: Number(form.units),
        grade: Number(form.grade),
        student_id: Number(studentId),
      };
      if (editingId) {
        await api(`grades.php?id=${editingId}`, { method: "PUT", body });
      } else {
        await api("grades.php", { method: "POST", body });
      }
      setForm(EMPTY);
      setEditingId(null);
      loadGrades(studentId, false);
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(grade) {
    setEditingId(grade.grade_id);
    setForm({
      subject: grade.subject,
      units: String(grade.units),
      grade: String(grade.grade),
    });
  }

  async function remove(grade) {
    if (!window.confirm(`Delete the grade for ${grade.subject}?`)) return;
    try {
      setError("");
      await api(`grades.php?id=${grade.grade_id}`, { method: "DELETE" });
      loadGrades(studentId, false);
    } catch (err) {
      setError(err.message);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const isRegistrar = user.role === "registrar";

  return (
    <>
      <div className="topbar">
        <h1>{isRegistrar ? "Manage grades" : "My grades"}</h1>
      </div>

      {error && <div className="error">{error}</div>}

      {isRegistrar && (
        <div className="card">
          <label className="muted" htmlFor="grade-student">Select student</label>
          <select id="grade-student" value={studentId} onChange={(e) => loadGrades(e.target.value)} style={{ marginTop: 6 }}>
            <option value="">-- Choose a student --</option>
            {students.map((student) => (
              <option key={student.student_id} value={student.student_id}>
                {student.student_number} · {student.first_name} {student.last_name}
              </option>
            ))}
          </select>
        </div>
      )}

      {isRegistrar && studentId && (
        <>
          <form className="card form-row" onSubmit={save}>
            <input className="input" placeholder="Subject" value={form.subject} onChange={set("subject")} required />
            <input className="input" type="number" min="1" step="1" placeholder="Units" value={form.units} onChange={set("units")} required />
            <input className="input" type="number" min="1" max="5" step="0.01" placeholder="Grade (1.00–5.00)" value={form.grade} onChange={set("grade")} required />
            <button className="btn" type="submit">{editingId ? "Save grade" : "Add grade"}</button>
            {editingId && <button className="btn btn-outline" type="button" onClick={cancelEdit}>Cancel</button>}
          </form>
        </>
      )}

      {studentId && (
        <div className="card table-wrap">
            <table>
              <thead>
                <tr><th>Subject</th><th>Units</th><th>Grade</th>{isRegistrar && <th>Actions</th>}</tr>
              </thead>
              <tbody>
                {grades.map((grade) => (
                  <tr key={grade.grade_id}>
                    <td>{grade.subject}</td>
                    <td>{grade.units}</td>
                    <td><span className={`badge ${Number(grade.grade) <= 3 ? "success" : "danger"}`}>{Number(grade.grade).toFixed(2)}</span></td>
                    {isRegistrar && (
                      <td className="table-actions">
                        <button className="btn btn-outline" type="button" onClick={() => edit(grade)}>Edit</button>
                        <button className="btn btn-danger" type="button" onClick={() => remove(grade)}>Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
                {grades.length === 0 && <tr><td colSpan={isRegistrar ? 4 : 3} className="muted">No grades recorded yet.</td></tr>}
              </tbody>
            </table>
        </div>
      )}
    </>
  );
}