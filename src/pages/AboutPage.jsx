import { Link } from "react-router-dom";
import { Lead, ModuleCard } from "../components/PagesShared.jsx";
import { HOGWARTS_HOUSES } from "../constants.js";

const SCHOOL_PILLARS = [
  { title: "Residential Community", text: "Students live in historic House common rooms tucked across towers and stone dungeons, fostering lifelong kinship and accountability." },
  { title: "Applied Mastery", text: "Theory sits beside practice: spellcasting drills, greenhouse propagation, apothecary brewing and nocturnal star charts." },
  { title: "Guild Recognition", text: "Board-assessed O.W.L. and N.E.W.T. qualifications open doors directly to the Ministry, St. Mungo's and arcane fellowships." },
];

export default function AboutPage() {
  return (
    <main>
      <Lead
        kicker="Founded c. 990 AD · Scottish Highlands"
        heading="About Hogwarts School"
        image="real-loch-shiel.webp"
        alt="Misty Scottish Highland waters and steep mountain ridges along Loch Shiel"
        caption="The Black Lake valley surrounding Hogwarts Castle · Scottish Highlands."
      >
        Founded around 990 AD by Godric Gryffindor, Helga Hufflepuff, Rowena Ravenclaw and Salazar Slytherin, Hogwarts School educates witches and wizards from across Britain and Ireland in a structured seven-year residential curriculum.
      </Lead>

      <section className="section-shell" aria-labelledby="houses-heading">
        <div className="section-head">
          <p className="page-kicker">Collegiate Traditions</p>
          <h2 id="houses-heading">The Four Founding Houses</h2>
          <p>Sorted on the first evening in the Great Hall, students live, study and compete for the House Cup within their historic wing.</p>
        </div>
        <div className="cards-grid cards-grid--2">
          {HOGWARTS_HOUSES.map((house) => (
            <article key={house.id} className="house-detail-card">
              <div className="house-detail-card__head">
                <div>
                  <h3>House {house.name}</h3>
                  <small>{house.element}</small>
                </div>
              </div>
              <p><strong>Founder:</strong> {house.founder}</p>
              <p><strong>Head of House:</strong> {house.head}</p>
              <p>Known for {house.motto.toLowerCase()} across generations of scholars, Aurors, Healers and researchers.</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell" aria-labelledby="timeline-heading">
        <div className="section-head">
          <p className="page-kicker">Academic Progression</p>
          <h2 id="timeline-heading">Seven Years of Mastery</h2>
        </div>
        <div className="cards-grid cards-grid--4">
          <ModuleCard title="Years 1 to 2" text="Core wandwork, Transfiguration fundamentals, Herbology Greenhouses, Astronomy and broomstick flight." />
          <ModuleCard title="Year 3 Electives" text="Add Arithmancy, Ancient Runes, Care of Magical Creatures, Divination or Muggle Studies alongside Hogsmeade weekends." />
          <ModuleCard title="Year 5 · O.W.L.s" text="Ordinary Wizarding Level written and practical boards led by Wizarding Examinations Authority assessors." />
          <ModuleCard title="Year 7 · N.E.W.T.s" text="Nastily Exhausting Wizarding Tests qualifying graduates for Ministry Auror training, St. Mungo's and guild fellowships." />
        </div>
      </section>

      <section className="section-shell" aria-labelledby="pillars-heading">
        <div className="section-head">
          <p className="page-kicker">Castle Ethos</p>
          <h2 id="pillars-heading">Life Inside the Castle</h2>
        </div>
        <div className="cards-grid cards-grid--3">
          {SCHOOL_PILLARS.map((pillar) => (
            <ModuleCard key={pillar.title} title={pillar.title} text={pillar.text} />
          ))}
        </div>
      </section>

      <section className="section-shell callout-band">
        <div>
          <h2>Explore the Academy</h2>
          <p>Walk through our six core departments, meet the senior professors or view photography from the castle grounds.</p>
        </div>
        <div className="callout-band__actions">
          <Link className="button button-primary" to="/departments">Explore curriculum</Link>
          <Link className="button button-secondary" to="/faculty">Meet the faculty</Link>
          <Link className="button button-secondary" to="/gallery">View gallery</Link>
        </div>
      </section>
    </main>
  );
}
