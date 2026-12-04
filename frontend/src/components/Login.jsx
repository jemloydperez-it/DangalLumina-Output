import { useState } from "react";
import { api } from "../api.js";

export default function Login({ onLogin, onRegister, initialError = "" }) {
  const [accountType, setAccountType] = useState("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("auth.php", {
        method: "POST",
        body: { identifier, password, role: accountType },
      });
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={submit}>
        <h2>DangalLumina</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Academic Honors Evaluator · LCC Registrar
        </p>

        {(error || initialError) && (
          <div className="error" role="alert">{error || initialError}</div>
        )}

        <label className="muted" htmlFor="login-account-type">Account type</label>
        <select
          id="login-account-type"
          style={{ marginBottom: 14, marginTop: 4 }}
          value={accountType}
          onChange={(e) => {
            setAccountType(e.target.value);
            setError("");
          }}
        >
          <option value="student">Student / User</option>
          <option value="admin">Admin / Registrar</option>
        </select>

        <label className="muted" htmlFor="login-identifier">
          {accountType === "admin" ? "Admin email" : "Student email"}
        </label>
        <input
          id="login-identifier"
          className="input"
          style={{ marginBottom: 14, marginTop: 4 }}
          type="email"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder={accountType === "admin" ? "registrar@gmail.com" : "student@example.com"}
          autoComplete="username"
          required
        />

        <label className="muted" htmlFor="login-password">Password</label>
        <input
          id="login-password"
          className="input"
          type="password"
          style={{ marginBottom: 20, marginTop: 4 }}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />

        <button className="btn" type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? "Signing in..." : "Log in"}
        </button>
        <button
          className="btn btn-outline"
          type="button"
          onClick={onRegister}
          style={{ width: "100%", marginTop: 12 }}
        >
          Create student account
        </button>
      </form>
    </div>
  );
}