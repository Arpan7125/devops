import { useEffect, useState } from "react";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "/api";

export default function App() {
  const [status, setStatus] = useState("Loading");
  const [version, setVersion] = useState("unknown");

  useEffect(() => {
    async function loadStatus() {
      try {
        const response = await fetch(`${apiBaseUrl}/health`);
        const data = await response.json();
        setStatus(data.status);
        setVersion(data.version ?? "unknown");
      } catch (error) {
        setStatus("API unavailable");
      }
    }

    loadStatus();
  }, []);

  return (
    <main className="page-shell">
      <section className="hero-card">
        <p className="eyebrow">Full CI/CD Pipeline Demo</p>
        <h1>Deploy a web app like a real DevOps project.</h1>
        <p className="lead">
          This starter includes a React frontend, Express API, PostgreSQL,
          Docker, Nginx, and GitHub Actions.
        </p>

        <div className="status-grid">
          <article>
            <span>Frontend</span>
            <strong>React + Vite</strong>
          </article>
          <article>
            <span>Backend</span>
            <strong>Node + Express</strong>
          </article>
          <article>
            <span>Database</span>
            <strong>PostgreSQL</strong>
          </article>
          <article>
            <span>API Status</span>
            <strong>{status}</strong>
          </article>
        </div>

        <p className="footer-copy">Backend version: {version}</p>
      </section>
    </main>
  );
}

