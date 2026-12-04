import { useState } from "react";
import { api } from "../api.js";

const EMPTY = {
  student_number: "",
  first_name: "",
  last_name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function Register({ onLogin, onBackToLogin }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((current) => ({ ...current, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { user } = await api("register.php", {
        method: "POST",
        body: {
          student_number: form.student_number,
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          password: form.password,
        },
      });
      onLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={submit}>
        <h2>Create student account</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Set your own password. If the Registrar already added your record, enter the same student number, name, and email.
        </p>

        {error && <div className="error" role="alert">{error}</div>}

        <label className="muted" htmlFor="register-number">Student number</label>
        <input
          id="register-number"
          className="input"
          style={{ marginBottom: 12, marginTop: 4 }}
          value={form.student_number}
          onChange={set("student_number")}
          autoComplete="off"
          required
        />

        <label className="muted" htmlFor="register-first-name">First name</label>
        <input
          id="register-first-name"
          className="input"
          style={{ marginBottom: 12, marginTop: 4 }}
          value={form.first_name}
          onChange={set("first_name")}
          autoComplete="given-name"
          required
        />

        <label className="muted" htmlFor="register-last-name">Last name</label>
        <input
          id="register-last-name"
          className="input"
          style={{ marginBottom: 12, marginTop: 4 }}
          value={form.last_name}
          onChange={set("last_name")}
          autoComplete="family-name"
          required
        />

        <label className="muted" htmlFor="register-email">Student email</label>
        <input
          id="register-email"
          className="input"
          style={{ marginBottom: 12, marginTop: 4 }}
          type="email"
          value={form.email}
          onChange={set("email")}
          autoComplete="email"
          required
        />

        <label className="muted" htmlFor="register-password">Choose a password</label>
        <input
          id="register-password"
          className="input"
          style={{ marginBottom: 12, marginTop: 4 }}
          type="password"
          minLength={8}
          value={form.password}
          onChange={set("password")}
          autoComplete="new-password"
          required
        />

        <label className="muted" htmlFor="register-confirm-password">Confirm password</label>
        <input
          id="register-confirm-password"
          className="input"
          style={{ marginBottom: 20, marginTop: 4 }}
          type="password"
          minLength={8}
          value={form.confirmPassword}
          onChange={set("confirmPassword")}
          autoComplete="new-password"
          required
        />

        <button className="btn" type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? "Creating account..." : "Create account"}
        </button>
        <button
          className="btn btn-outline"
          type="button"
          onClick={onBackToLogin}
          style={{ width: "100%", marginTop: 12 }}
        >
          Back to log in
        </button>
      </form>
    </div>
  );
}
