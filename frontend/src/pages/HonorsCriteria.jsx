import { useEffect, useState } from "react";
import { api } from "../api.js";

const EMPTY = {
  honor_name: "",
  minimum_gwa: "",
  maximum_gwa: "",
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
      minimum_gwa: Number(item.minimum_gwa).toFixed(1),
      maximum_gwa: Number(item.maximum_gwa).toFixed(1),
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
      <p className="muted">A subject grade above 2.0 disqualifies a student from all Latin honors.</p>

      {editingId && (
        <form className="card form-row" onSubmit={save}>
          <input className="input" placeholder="Honor name" value={form.honor_name} onChange={set("honor_name")} required />
          <input className="input" type="number" min="1" max="5" step="0.1" placeholder="Best GWA" value={form.minimum_gwa} onChange={set("minimum_gwa")} required />
          <input className="input" type="number" min="1" max="5" step="0.1" placeholder="Maximum GWA" value={form.maximum_gwa} onChange={set("maximum_gwa")} required />
          <button className="btn" type="submit">Save criteria</button>
          <button className="btn btn-outline" type="button" onClick={cancelEdit}>Cancel</button>
        </form>
      )}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Honor</th><th>GWA range</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {criteria.map((item) => (
              <tr key={item.criteria_id}> 
                <td>{item.honor_name}</td>
                <td>{Number(item.minimum_gwa).toFixed(1)} – {Number(item.maximum_gwa).toFixed(1)}</td>
                <td className="table-actions">
                  <button className="btn btn-outline" type="button" onClick={() => edit(item)}>Edit</button>
                  <button className="btn btn-danger" type="button" onClick={() => remove(item)}>Delete</button>
                </td>
              </tr>
            ))}
            {criteria.length === 0 && <tr><td colSpan="3" className="muted">No honors criteria are configured.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}