import { Link } from "react-router-dom";
import { Lead } from "../components/PagesShared.jsx";

export default function FaqPage() {
  return (
    <main>
      <Lead
        kicker="Admissions Handbook"
        heading="Frequently asked questions"
        image="real-trinity-library.webp"
        alt="The Long Room oak vaulted historic library lined with two tiers of antique books and marble busts"
        caption="Long Oak Archive · Reference Collections."
      >
        Essential answers covering Hogwarts Express departures, House Sorting, O.W.L. and N.E.W.T. examinations, and Student Portal records.
      </Lead>

      <section className="section-shell faq-accordion-list" aria-label="Frequently asked questions">
        <details open><summary>When does the academic term begin at Hogwarts School?</summary><p>The Hogwarts Express departs King&apos;s Cross Station, Platform 9¾, promptly at 11:00 AM on September 1st each year, arriving at Hogsmeade Station for the Start-of-Term Feast.</p></details>
        <details><summary>Which core subjects are studied by First Year students?</summary><p>First Years study Transfiguration, Charms, Potions, History of Magic, Defence Against the Dark Arts, Astronomy, Herbology and Flying lessons. Explore every faculty on the <Link to="/departments">Curriculum page</Link>.</p></details>
        <details><summary>How does House Sorting work?</summary><p>On arrival in the Great Hall, First Year students are sorted by the Sorting Hat into Gryffindor, Hufflepuff, Ravenclaw or Slytherin based on character, determination, wit or loyalty.</p></details>
        <details><summary>Does the student and admissions portal store live records?</summary><p>Yes, when running locally with <code>npm run dev</code>. Students can register and sign in to view their portal profile, and prospective families can send Owl Post enquiries stored in the admissions SQLite database.</p></details>
        <details><summary>How can Hogwarts staff access the admissions dashboard?</summary><p>Create an administrator account with <code>python Frontend/server.py --create-admin</code> using a password of at least 12 characters, start the server, and sign in via the <Link to="/login">portal login page</Link>.</p></details>
        <details><summary>Where can I view castle grounds and filming landmark photography?</summary><p>Visit the <Link to="/gallery">Castle Gallery</Link> to view Highland lake, steam train, library and stone quadrangle photography.</p></details>
        <details><summary>What careers do graduates pursue after N.E.W.T.s?</summary><p>Graduates advance into the Auror Office, St. Mungo&apos;s Healing, Alchemy research, Magizoology and Wandlore. Review full pathways on the <Link to="/placements">Guild Careers page</Link>.</p></details>
      </section>

      <section className="section-shell callout-band">
        <div>
          <h2>Still Have a Question?</h2>
          <p>Dispatch a direct enquiry through Owl Post or review the Castle Contact desks.</p>
        </div>
        <div className="callout-band__actions">
          <Link className="button button-primary" to="/quick-enquiry">Open Owl Post form</Link>
          <Link className="button button-secondary" to="/contact">Contact desks</Link>
        </div>
      </section>
    </main>
  );
}
