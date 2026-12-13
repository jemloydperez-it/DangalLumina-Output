import { useState } from "react";
import { api } from "../api.js";

const DEMO_ACCOUNTS = [
  {
    role: "Administrator",
    icon: "★",
    accounts: [
      { identifier: "registrar@lcc.edu", password: "password123" },
    ],
  },
  {
    role: "Student",
    icon: "✎",
    accounts: [
      { identifier: "student1@example.com", password: "password123" },
      { identifier: "student2@example.com", password: "password123" },
      { identifier: "student3@example.com", password: "password123" },
    ],
  },
];

export default function Login({ onLogin, initialError = "" }) {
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
        body: { identifier, password },
      });
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function autofillAccount(account) {
    setIdentifier(account.identifier);
    setPassword(account.password);
    setError("");
  }

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={submit}>
        <h2>Dangal Lumina</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Academic Honors Evaluator · LCC Registrar
        </p>

        {(error || initialError) && (
          <div className="error" role="alert">{error || initialError}</div>
        )}

        <label className="muted" htmlFor="login-identifier">
          Email
        </label>
        <input
          id="login-identifier"
          className="input"
          style={{ marginBottom: 14, marginTop: 4 }}
          type="email"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="name@example.com"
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

        <section className="demo-accounts" aria-label="Demo accounts">
          <div className="demo-accounts-heading">
            <h3>DEMO ACCOUNTS</h3>
            <span>Click to autofill for demonstration purposes</span>
          </div>
          {DEMO_ACCOUNTS.map(({ role, icon, accounts }) => (
            <div className="demo-account-group" key={role}>
              <h4 className="demo-account-role">
                <span className="demo-account-icon" aria-hidden="true">{icon}</span>
                {role}
              </h4>
              <div className="demo-account-list">
                {accounts.map((account) => (
                  <button
                    className="demo-account"
                    key={account.identifier}
                    type="button"
                    onClick={() => autofillAccount(account)}
                    aria-label={`Autofill ${role.toLowerCase()} account ${account.identifier}`}
                  >
                    <strong>{account.identifier}</strong>
                    <span>{account.password}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>
      </form>
    </div>
  );
}