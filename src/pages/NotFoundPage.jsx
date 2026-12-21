import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="not-found-main">
      <section className="section-shell not-found-shell">
        <p className="page-kicker">404 · Shifted Staircase</p>
        <h1>Corridor not found</h1>
        <p>The moving staircase shifted or the requested page could not be found in the Castle Directory.</p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/">Return to Hogwarts School</Link>
          <Link className="button button-secondary" to="/departments">Explore curriculum</Link>
          <Link className="button button-secondary" to="/contact">Contact admissions</Link>
        </div>
      </section>
    </main>
  );
}
