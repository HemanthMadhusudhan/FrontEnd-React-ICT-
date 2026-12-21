import { Link } from "react-router-dom";
import { Lead, ModuleCard } from "../components/PagesShared.jsx";

export default function ContactPage() {
  return (
    <main>
      <Lead
        kicker="Headmaster's Office & Owlery"
        heading="Owl Post & Castle Contact"
        image="real-snowy-owl.webp"
        alt="Snowy owl perched alertly looking toward the camera"
        caption="The Hogwarts West Tower Owlery · Northern Scottish Highlands."
      >
        Reach the Hogwarts School Admissions Office, Heads of House or Castle Registry via Owl Post. Verified staff track every letter in the office dashboard.
      </Lead>

      <section className="section-shell" aria-labelledby="desks-heading">
        <div className="section-head">
          <p className="page-kicker">Direct Desks</p>
          <h2 id="desks-heading">Where to Send Your Letter</h2>
        </div>
        <div className="cards-grid cards-grid--3">
          <ModuleCard title="Admissions Office" text="First-year acceptance letters, supply lists, House sorting questions and transfer enquiries." link="/quick-enquiry?topic=other" label="Write to Admissions" />
          <ModuleCard title="Heads of House" text="Academic guidance, O.W.L. and N.E.W.T. advising, pastoral care and guild recommendations." link="/faculty" label="View Heads of House" />
          <ModuleCard title="Student Portal" text="Enrolled students and faculty staff sign in to manage portal records and Owl Post dispatches." link="/login" label="Open portal login" />
        </div>
      </section>

      <section className="section-shell callout-band" aria-labelledby="project-contact">
        <div>
          <h2 id="project-contact">Dispatch an Admissions Letter</h2>
          <p>Submit enquiries covering First-Year supply lists, O.W.L. or N.E.W.T. coursework, House dormitories, or Platform 9¾ Hogwarts Express schedules.</p>
          <address className="castle-address">
            Headmaster&apos;s Office &amp; Owlery · Hogwarts Castle · Hogsmeade Valley · Scottish Highlands
          </address>
        </div>
        <div className="callout-band__actions">
          <Link className="button button-primary" to="/quick-enquiry">Open Owl Post form</Link>
          <Link className="button button-secondary" to="/faq">Read the FAQs</Link>
        </div>
      </section>
    </main>
  );
}
