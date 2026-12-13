import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Evaluation({ user }) {
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [search, setSearch] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function evaluate(id) {
    const targetId = user.role === "student" ? user.student_id : Number(id);
    setStudentId(String(targetId || ""));
    setResult(null);
    setError("");
    if (!targetId) return;
    setLoading(true);
    try {
      setResult(await api(`evaluation.php?student_id=${targetId}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function searchStudents(value) {
    setSearch(value);
    if (studentId) {
      setStudentId("");
      setResult(null);
    }
  }

  function backToStudentList() {
    setStudentId("");
    setResult(null);
  }

  useEffect(() => {
    if (user.role === "registrar") {
      api("students.php")
        .then((data) => setStudents(data.students))
        .catch((err) => setError(err.message));
    } else {
      evaluate(user.student_id);
    }
  }, [user.role, user.student_id]);

  const evaluation = result?.evaluation;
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
        <h1>{isRegistrar ? "Student Honors Evaluation" : "My Honors Evaluation"}</h1>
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
                onClick={() => evaluate(student.student_id)}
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

      {loading && <p className="muted">Calculating evaluation…</p>}
      {result && evaluation && (
        <>
          <p className="muted">
            {result.student.first_name} {result.student.last_name} · {result.student.student_number}
          </p>
          <div className="stat-grid">
            <div className="card stat">
              <div className="label">General Weighted Average</div>
              <div className="value">{Number(evaluation.gwa).toFixed(1)}</div>
            </div>
            <div className="card stat">
              <div className="label">Honors</div>
              <div className="value">{evaluation.honor ?? "Not Earned"}</div>
            </div>
            <div className="card stat">
              <div className="label">Eligibility</div>
              <span className={`badge ${evaluation.eligible ? "success" : "danger"}`}>
                {evaluation.eligible ? "Eligible" : "Not eligible"}
              </span>
            </div>
          </div>

          {evaluation.reasons?.length > 0 && (
            <div className="card">
              <h3>Why you do not qualify</h3>
              <ul className="reason-list">
                {evaluation.reasons.map((reason, index) => <li key={index}>{reason}</li>)}
              </ul>
            </div>
          )}
        </>
      )}
    </>
  );
}
