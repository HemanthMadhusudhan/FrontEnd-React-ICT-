import { Link } from "react-router-dom";
import { Lead } from "../components/PagesShared.jsx";

export default function PrivacyPage() {
  return (
    <main>
      <Lead
        kicker="Data & Castle Registry"
        heading="Privacy notice"
        image="real-wax-seal.webp"
        alt="Carved historic iron castle matrix seal with medieval battlements"
        caption="Castle Registry Seal · Hogwarts Archive."
      >
        Hogwarts School stores student account and Owl Post enquiry records inside the local SQLite ledger on the host server.
      </Lead>

      <section className="section-shell policy-panel" aria-labelledby="privacy-details">
        <h2 id="privacy-details">Information stored locally</h2>
        <ul>
          <li>Account records store your full name, email address, salted scrypt password hash and enrollment timestamp. Plain-text passwords are never stored.</li>
          <li>Owl Post enquiries store your name, return email, chosen subject, message, status and timestamp for Hogwarts School staff review.</li>
          <li>A secure HttpOnly session cookie preserves your portal session for up to seven days.</li>
          <li>Records remain in <code>storage/hogwarts.sqlite3</code> until cleared by the server administrator.</li>
          <li>Do not submit sensitive personal or financial information through portal demonstration forms.</li>
        </ul>
        <div className="hero-actions">
          <Link className="button button-primary" to="/terms">Read castle charter</Link>
          <Link className="button button-secondary" to="/contact">Contact admissions</Link>
        </div>
      </section>
    </main>
  );
}
