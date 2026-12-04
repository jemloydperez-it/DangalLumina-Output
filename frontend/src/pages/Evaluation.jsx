import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Evaluation({ user }) {
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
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

  useEffect(() => {
    if (user.role === "registrar") {
      api("students.php")
        .then((data) => setStudents(data.students.filter((student) => student.is_active)))
        .catch((err) => setError(err.message));
    } else {
      evaluate(user.student_id);
    }
  }, [user.role, user.student_id]);

  const evaluation = result?.evaluation;
  const isRegistrar = user.role === "registrar";

  return (
    <>
      <div className="topbar">
        <h1>{isRegistrar ? "Student honors evaluation" : "My honors evaluation"}</h1>
      </div>

      {error && <div className="error">{error}</div>}

      {isRegistrar && (
        <div className="card">
          <label className="muted" htmlFor="evaluation-student">Select student</label>
          <select id="evaluation-student" value={studentId} onChange={(e) => evaluate(e.target.value)} style={{ marginTop: 6 }}>
            <option value="">-- Choose a student --</option>
            {students.map((student) => (
              <option key={student.student_id} value={student.student_id}>
                {student.student_number} · {student.first_name} {student.last_name}
              </option>
            ))}
          </select>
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
              <div className="value">{Number(evaluation.gwa).toFixed(2)}</div>
            </div>
            <div className="card stat">
              <div className="label">Honors</div>
              <div className="value">{evaluation.honor ?? "None"}</div>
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
