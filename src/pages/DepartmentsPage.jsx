import { Link } from "react-router-dom";
import { Lead } from "../components/PagesShared.jsx";

const DEPARTMENTS = [
  {
    id: "transfiguration",
    topic: "transfiguration",
    image: "real-durham-cathedral.webp",
    alt: "Historic stone towers and wooded hillside surrounding Durham Cathedral",
    title: "Department of Transfiguration",
    chair: "Chair: Professor Minerva McGonagall",
    text: "Precision alteration of molecular form, vanishing charmwork, Animagus discipline and Gamp's Five Principal Exceptions.",
  },
  {
    id: "charms",
    topic: "charms",
    image: "real-gloucester-cathedral.webp",
    alt: "Gothic limestone nave and fan-vaulted stone corridors of Gloucester Cathedral",
    title: "Department of Charms & Spellwork",
    chair: "Chair: Professor Filius Flitwick",
    text: "Refines non-verbal casting, shielding charms, Protean communication objects and musical enchantments.",
  },
  {
    id: "potions",
    topic: "potions",
    image: "hogwarts-potions.webp",
    alt: "Stone potions laboratory lined with glass apothecary flasks and copper cauldrons",
    title: "Department of Potions & Alchemy",
    chair: "Chair: Professor Severus Snape",
    text: "Master cauldron thermal control, Golpalott's Third Law, restorative antidotes and advanced elixir brewing beneath the lake.",
  },
  {
    id: "herbology",
    topic: "herbology",
    image: "real-kew-palmhouse.webp",
    alt: "Curved Victorian iron and glass conservatory dome surrounded by gardens at Kew",
    title: "Department of Herbology",
    chair: "Chair: Professor Pomona Sprout",
    text: "Cultivates Mandrakes, Mimbulus mimbletonia, Dittany and Venomous Tentacula across Greenhouses One to Three.",
  },
  {
    id: "astronomy",
    topic: "astronomy",
    image: "real-observatory.webp",
    alt: "Octagonal brick and stone observatory tower topped with brass time-ball",
    title: "Astronomy & Arithmancy",
    chair: "Chair: Professor Aurora Sinistra",
    text: "Maps planetary transits from the highest castle tower alongside numerical rune prophecy and orbital geometry.",
  },
  {
    id: "defense",
    topic: "defense",
    image: "real-divinity-school.webp",
    alt: "Ornate fan-vaulted medieval chamber inside the Divinity School at Oxford",
    title: "Defence Against the Dark Arts",
    chair: "Chair: Professor Remus Lupin",
    text: "Equips every scholar with Patronus protection, counter-curses, creature defense and calm tactical judgement.",
  },
];

export default function DepartmentsPage() {
  return (
    <main>
      <Lead
        kicker="O.W.L. & N.E.W.T. Curriculum"
        heading="Departments & Subjects"
        image="real-lacock-abbey.webp"
        alt="Medieval stone cloister arches and gables at Lacock Abbey"
        caption="Lacock Abbey cloisters, site of Potions and Defence Against the Dark Arts instruction."
      >
        Explore six core academic faculties spanning dungeons, glasshouses, observatories and cloistered stone lecture halls.
      </Lead>

      <section className="section-shell" aria-labelledby="school-profiles">
        <div className="section-head">
          <p className="page-kicker">Academic Faculties</p>
          <h2 id="school-profiles">Core &amp; Elective Departments</h2>
        </div>
        <div className="cards-grid cards-grid--3">
          {DEPARTMENTS.map((dept) => (
            <article key={dept.id} id={dept.id} className="landmark-card anchor-target">
              <div className="landmark-card__media">
                <img
                  src={`/assets/campus-photos/${dept.image}`}
                  alt={dept.alt}
                  width="1200"
                  height="800"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="landmark-card__body">
                <h3>{dept.title}</h3>
                <p className="dept-chair">{dept.chair}</p>
                <p>{dept.text}</p>
                <p className="landmark-card__action">
                  <Link to={`/quick-enquiry?topic=${dept.topic}`}>Enquire about subject <span aria-hidden="true">&rarr;</span></Link>
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell callout-band">
        <div>
          <h2>Explore Grounds &amp; Faculty</h2>
          <p>Review individual faculty profiles, graduate career pathways or walk through authentic Highland locations in the castle gallery.</p>
        </div>
        <div className="callout-band__actions">
          <Link className="button button-primary" to="/faculty">Meet the professors</Link>
          <Link className="button button-secondary" to="/placements">Guild careers</Link>
          <Link className="button button-secondary" to="/gallery">Castle gallery</Link>
        </div>
      </section>
    </main>
  );
}
