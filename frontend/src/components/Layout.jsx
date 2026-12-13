const LABELS = {
  students: "Students",
  grades: "Grades",
  honors_criteria: "Honors criteria",
  evaluation: "Honors evaluation",
};

export default function Layout({
  user,
  page,
  allowedPages,
  onNavigate,
  onLogout,
  error,
  children,
}) {
  const displayName = [user.first_name, user.last_name].filter(Boolean).join(" ");

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">Dangal Lumina</div>

        {allowedPages.map((key) => (
          <button
            key={key}
            className={`nav-btn ${page === key ? "active" : ""}`}
            onClick={() => onNavigate(key)}
            aria-current={page === key ? "page" : undefined}
          >
            {user.role === "student" && key === "grades" ? "My Grades" : LABELS[key]}
          </button>
        ))}

        <div style={{ marginTop: "auto", fontSize: 14 }}>
          <div style={{ opacity: 0.85, padding: "0 12px 6px" }}>
            {displayName || user.email}
            <div className="role-label">{user.role}</div>
          </div>
          <button className="nav-btn" onClick={onLogout} type="button">
            Log out
          </button>
        </div>
      </aside>

      <main className="main">
        {error && <div className="error" role="alert">{error}</div>}
        {children}
      </main>
    </div>
  );
}