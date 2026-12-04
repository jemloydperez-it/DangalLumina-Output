import { useEffect, useState } from "react";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import Layout from "./components/Layout.jsx";
import Evaluation from "./pages/Evaluation.jsx";
import Grades from "./pages/Grades.jsx";
import HonorsCriteria from "./pages/HonorsCriteria.jsx";
import Students from "./pages/Students.jsx";
import { api } from "./api.js";

const PAGES = {
  students: Students,
  grades: Grades,
  honors_criteria: HonorsCriteria,
  evaluation: Evaluation,
};

const ROLE_PAGES = {
  registrar: ["students", "grades", "honors_criteria", "evaluation"],
  student: ["grades", "evaluation"],
};

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [showRegistration, setShowRegistration] = useState(false);
  const [authError, setAuthError] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;
    api("auth.php")
      .then(({ user: sessionUser }) => {
        if (!active) return;
        setUser(sessionUser);
        setPage(ROLE_PAGES[sessionUser.role]?.[0] ?? null);
      })
      .catch((error) => {
        if (active && error.status !== 401) setAuthError(error.message);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleLogin(sessionUser) {
    setUser(sessionUser);
    setPage(ROLE_PAGES[sessionUser.role]?.[0] ?? null);
    setAuthError("");
    setActionError("");
  }

  async function logout() {
    setActionError("");
    try {
      await api("auth.php", { method: "DELETE" });
      setUser(null);
      setPage(null);
    } catch (error) {
      setActionError(error.message);
    }
  }

  if (checkingSession) {
    return <main className="loading-screen">Checking your session…</main>;
  }
  if (!user) {
    return showRegistration
      ? <Register onLogin={handleLogin} onBackToLogin={() => setShowRegistration(false)} />
      : <Login onLogin={handleLogin} onRegister={() => setShowRegistration(true)} initialError={authError} />;
  }

  const allowedPages = ROLE_PAGES[user.role] ?? [];
  const currentPage = allowedPages.includes(page) ? page : allowedPages[0];
  const CurrentPage = PAGES[currentPage];

  if (!CurrentPage) {
    return <main className="loading-screen">This account has no assigned dashboard.</main>;
  }

  return (
    <Layout
      user={user}
      page={currentPage}
      allowedPages={allowedPages}
      onNavigate={setPage}
      onLogout={logout}
      error={actionError}
    >
      <CurrentPage user={user} />
    </Layout>
  );
}
