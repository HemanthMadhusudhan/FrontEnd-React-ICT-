import { Link } from "react-router-dom";
import { Lead } from "../components/PagesShared.jsx";

export default function TermsPage() {
  return (
    <main>
      <Lead
        kicker="Educational Decrees & Governance"
        heading="Terms & Castle Charter"
        image="real-illuminated-manuscript.webp"
        alt="Illuminated medieval parchment manuscript leaf written in calligraphic ink"
        caption="Original Vellum Castle Charter · Hogwarts Archives."
      >
        Hogwarts School of Witchcraft and Wizardry publishes curriculum guides, House notices and Owl Post services under the Castle Charter.
      </Lead>

      <section className="section-shell policy-panel" aria-labelledby="terms-sections">
        <h2 id="terms-sections">Portal usage guidelines</h2>
        <ul>
          <li>Course descriptions, House cup notices and examination schedules are provided for informational planning within the Hogwarts School portal.</li>
          <li>Accounts and Owl Post dispatches are stored locally by the server installation and reviewed only by authorized Hogwarts faculty and staff.</li>
          <li>All students must abide by the Castle Code of Conduct, Restricted Section pass rules and curfew hours.</li>
          <li>Do not submit sensitive personal, banking or Gringotts vault credentials through website forms.</li>
        </ul>
        <div className="hero-actions">
          <Link className="button button-primary" to="/privacy">Read privacy notice</Link>
          <Link className="button button-secondary" to="/contact">Contact admissions</Link>
        </div>
      </section>
    </main>
  );
}
