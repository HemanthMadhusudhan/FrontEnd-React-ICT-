import { Link } from "react-router-dom";
import { Lead, ModuleCard } from "../components/PagesShared.jsx";

export default function PlacementsPage() {
  return (
    <main>
      <Lead
        kicker="Post-N.E.W.T. Careers & Guilds"
        heading="Careers & Wizarding Guilds"
        image="real-leadenhall-market.webp"
        alt="Leadenhall Market Victorian painted cast-iron arcade and historic shopfronts in London"
        caption="Leadenhall Arcade in London, doorway to Diagon Alley craft guilds and Ministry offices."
      >
        Fifth Year students meet privately with their Heads of House during Spring Term to align O.W.L. and N.E.W.T. examinations with Ministry, Healing or research careers.
      </Lead>

      <section className="section-shell" aria-labelledby="pathways-heading">
        <div className="section-head">
          <p className="page-kicker">Graduate Tracks</p>
          <h2 id="pathways-heading">Ministry, Healing &amp; Specialist Vocations</h2>
        </div>
        <div className="cards-grid cards-grid--2">
          <ModuleCard title="Auror Office & Magical Law" text="Requires five N.E.W.T.s at Exceeds Expectations or above across Defence Against the Dark Arts, Transfiguration, Charms and Potions." link="/departments#defense" label="View Defence track" />
          <ModuleCard title="St. Mungo's Hospital Healer" text="Clinical residency preparing graduates through Potions, Herbology, Transfiguration and Charm healing diagnostics." link="/departments#potions" label="View Potions track" />
          <ModuleCard title="Department of Mysteries & Alchemy" text="Independent spell-research fellowships drawing on Arithmancy, Ancient Runes and Celestial mechanics." link="/departments#astronomy" label="View Astronomy track" />
          <ModuleCard title="Magizoology & Wandlore" text="Expedition tracks in Care of Magical Creatures, Ollivander craft apprenticeships and Gringotts ward recovery." link="/departments#herbology" label="View Herbology track" />
        </div>
      </section>

      <section className="section-shell" aria-labelledby="advising-heading">
        <div className="section-head">
          <p className="page-kicker">Advising Cadence</p>
          <h2 id="advising-heading">From O.W.L.s to Placement</h2>
        </div>
        <div className="cards-grid cards-grid--3">
          <ModuleCard title="Year 5 · Consultation" text="Individual career reviews with your Head of House before locking in final O.W.L. revision schedules." />
          <ModuleCard title="Year 6 · N.E.W.T. Selection" text="Narrow into specialist double-period laboratories aligned with Ministry or guild entry thresholds." />
          <ModuleCard title="Year 7 · Fellowships" text="Submit N.E.W.T. portfolios, letters of recommendation and practical demonstration records to recruiters." />
        </div>
      </section>

      <section className="section-shell callout-band">
        <div>
          <h2>Head of House Consultation</h2>
          <p>Prospective families or graduates can request curriculum guidance through Admissions Owl Post.</p>
        </div>
        <div className="callout-band__actions">
          <Link className="button button-primary" to="/quick-enquiry">Request consultation</Link>
          <Link className="button button-secondary" to="/departments">Explore curriculum</Link>
        </div>
      </section>
    </main>
  );
}
