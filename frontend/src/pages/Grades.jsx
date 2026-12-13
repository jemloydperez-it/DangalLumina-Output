import { useEffect, useState } from "react";
import { api } from "../api.js";

const EMPTY = { subject: "", units: "", grade: "" };

export default function Grades({ user }) {
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [search, setSearch] = useState("");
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
        .then((data) => setStudents(data.students))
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
      grade: Number(grade.grade).toFixed(1),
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

  function searchStudents(value) {
    setSearch(value);
    if (studentId) {
      setStudentId("");
      setGrades([]);
      setEditingId(null);
      setForm(EMPTY);
    }
  }

  function backToStudentList() {
    setStudentId("");
    setGrades([]);
    setEditingId(null);
    setForm(EMPTY);
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const isRegistrar = user.role === "registrar";
  const normalizedSearch = search.trim().toLowerCase();
  const filteredStudents = students.filter((student) =>
    `${student.first_name} ${student.last_name}`.toLowerCase().includes(normalizedSearch)
  );
  const displayedStudents = studentId
    ? students.filter((student) => String(student.student_id) === studentId)
    : filteredStudents;

  return (
    <>
      <div className="topbar">
        <h1>{isRegistrar ? "Manage Grades" : "My Grades"}</h1>
      </div>

      {error && <div className="error">{error}</div>}

      {isRegistrar && (
        <div className="card">
          <input
            className="input"
            type="search"
            placeholder="Search students..."
            aria-label="Search students"
            value={search}
            onChange={(e) => searchStudents(e.target.value)}
          />
        </div>
      )}

      {isRegistrar && (
        <div className="card">
          <div className="student-search-results" aria-label="Students">
            {displayedStudents.map((student) => (
              <button
                className={`student-search-option${studentId === String(student.student_id) ? " selected" : ""}`}
                key={student.student_id}
                type="button"
                aria-pressed={studentId === String(student.student_id)}
                onClick={() => loadGrades(student.student_id)}
              >
                {student.first_name} {student.last_name}
              </button>
            ))}
            {displayedStudents.length === 0 && <p className="muted">No students found.</p>}
            {studentId && (
              <button className="btn btn-outline" type="button" onClick={backToStudentList}>
                Back to student list
              </button>
            )}
          </div>
        </div>
      )}

      {isRegistrar && studentId && (
        <>
          <form className="card form-row" onSubmit={save}>
            <input className="input" placeholder="Subject" value={form.subject} onChange={set("subject")} required />
            <input className="input" type="number" min="1" step="1" placeholder="Units" value={form.units} onChange={set("units")} required />
            <input className="input" type="number" min="1" max="5" step="0.1" placeholder="Grade (1.0–5.0)" value={form.grade} onChange={set("grade")} required />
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
                    <td><span className={`badge ${Number(grade.grade) <= 3 ? "success" : "danger"}`}>{Number(grade.grade).toFixed(1)}</span></td>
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