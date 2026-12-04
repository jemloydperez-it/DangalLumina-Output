import { useEffect, useState } from "react";
import { api } from "../api.js";

const EMPTY = {
  honor_name: "",
  minimum_gwa: "",
  maximum_gwa: "",
  lowest_grade_allowed: "",
};

export default function HonorsCriteria() {
  const [criteria, setCriteria] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    try {
      setError("");
      const data = await api("honors_criteria.php");
      setCriteria(data.honors_criteria);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();
    setError("");
    const body = {
      honor_name: form.honor_name,
      minimum_gwa: Number(form.minimum_gwa),
      maximum_gwa: Number(form.maximum_gwa),
      lowest_grade_allowed: Number(form.lowest_grade_allowed),
    };

    try {
      await api(`honors_criteria.php?id=${editingId}`, { method: "PUT", body });
      setForm(EMPTY);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function edit(item) {
    setEditingId(item.criteria_id);
    setForm({
      honor_name: item.honor_name,
      minimum_gwa: String(item.minimum_gwa),
      maximum_gwa: String(item.maximum_gwa),
      lowest_grade_allowed: String(item.lowest_grade_allowed),
    });
  }

  async function remove(item) {
    if (!window.confirm(`Delete ${item.honor_name} criteria?`)) return;
    try {
      setError("");
      await api(`honors_criteria.php?id=${item.criteria_id}`, { method: "DELETE" });
      if (editingId === item.criteria_id) {
        setEditingId(null);
        setForm(EMPTY);
      }
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY);
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <>
      <div className="topbar"><h1>Honors criteria</h1></div>
      {error && <div className="error" role="alert">{error}</div>}

      {editingId && (
        <form className="card form-row" onSubmit={save}>
          <input className="input" placeholder="Honor name" value={form.honor_name} onChange={set("honor_name")} required />
          <input className="input" type="number" min="1" max="5" step="0.01" placeholder="Best GWA" value={form.minimum_gwa} onChange={set("minimum_gwa")} required />
          <input className="input" type="number" min="1" max="5" step="0.01" placeholder="Maximum GWA" value={form.maximum_gwa} onChange={set("maximum_gwa")} required />
          <input className="input" type="number" min="1" max="5" step="0.01" placeholder="Lowest grade allowed" value={form.lowest_grade_allowed} onChange={set("lowest_grade_allowed")} required />
          <button className="btn" type="submit">Save criteria</button>
          <button className="btn btn-outline" type="button" onClick={cancelEdit}>Cancel</button>
        </form>
      )}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Honor</th><th>GWA range</th><th>Lowest grade allowed</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {criteria.map((item) => (
              <tr key={item.criteria_id}> 
                <td>{item.honor_name}</td>
                <td>{Number(item.minimum_gwa).toFixed(2)} – {Number(item.maximum_gwa).toFixed(2)}</td>
                <td>{Number(item.lowest_grade_allowed).toFixed(2)}</td>
                <td className="table-actions">
                  <button className="btn btn-outline" type="button" onClick={() => edit(item)}>Edit</button>
                  <button className="btn btn-danger" type="button" onClick={() => remove(item)}>Delete</button>
                </td>
              </tr>
            ))}
            {criteria.length === 0 && <tr><td colSpan="4" className="muted">No honors criteria are configured.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}