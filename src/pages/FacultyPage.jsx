import { Link } from "react-router-dom";
import { CharacterCard, Lead } from "../components/PagesShared.jsx";

const FEATURED_PROFESSORS = [
  {
    image: "char-mcgonagall.webp",
    alt: "Professor Minerva McGonagall in deep green tartan velvet robes and pointed black hat",
    name: "Professor Minerva McGonagall",
    role: "Deputy Headmistress · Head of Gryffindor & Transfiguration",
    houseId: "gryffindor",
    summary: "Registered Animagus and unwavering guardian of fair scholarship, order and Quidditch sportsmanship.",
  },
  {
    image: "char-snape-rickman.webp",
    alt: "Portrait of Alan Rickman who portrayed Professor Severus Snape in dark collared attire",
    name: "Professor Severus Snape",
    role: "Head of Slytherin · Master of Potions & Occlumency",
    houseId: "slytherin",
    summary: "Author of lifelong potion annotations and master of delicate counter-curse brewing in the dungeon cellar.",
  },
  {
    image: "char-lupin-thewlis.webp",
    alt: "Portrait of David Thewlis who portrayed Professor Remus Lupin in dark tailored coat",
    name: "Professor Remus Lupin",
    role: "Defence Against the Dark Arts · Order Scholar",
    houseId: "gryffindor",
    summary: "Renowned for practical Boggart, Grindylow and Expecto Patronum defence tutelage tailored to every student.",
  },
  {
    image: "char-hagrid-coltrane.webp",
    alt: "Outdoor portrait of Robbie Coltrane who portrayed Keeper Rubeus Hagrid in dark overcoat",
    name: "Rubeus Hagrid",
    role: "Keeper of Keys and Grounds · Magical Creatures",
    houseId: "gryffindor",
    summary: "Escorts incoming First Years across the Black Lake and tends Buckbeak, Hippogriffs and the Forbidden Forest border.",
  },
];

const SENIOR_CHAIRS = [
  {
    name: "Professor Filius Flitwick",
    title: "Head of Ravenclaw · Charms Master",
    bio: "Former dueling champion coaching students from basic Wingardium Leviosa to complex charm architecture.",
  },
  {
    name: "Professor Pomona Sprout",
    title: "Head of Hufflepuff · Chair of Herbology",
    bio: "Oversees castle Greenhouses and supplies St. Mungo's restoration draughts including Mature Mandrake harvests.",
  },
  {
    name: "Professor Horace Slughorn",
    title: "Advanced Potions Chair · Slug Club Mentor",
    bio: "Mentors Felix Felicis brewing and connects senior Seventh Years with Ministry and Guild leaders.",
  },
  {
    name: "Professor Aurora Sinistra",
    title: "Observatory Director · Astronomy Chair",
    bio: "Directs midnight planetary mapping and seasonal calibration of the Astronomy Tower observatory.",
  },
];

export default function FacultyPage() {
  return (
    <main>
      <Lead
        kicker="Academic Leadership"
        heading="Faculty & Heads of House"
        image="real-bodleian-library.webp"
        alt="Golden stone Gothic pinnacles of the Bodleian Schools Quadrangle"
        caption="Schools Quadrangle · Senior Common Room Archive."
      >
        Meet the professors, Heads of House and groundkeepers guiding academic rigor, pastoral care and wizarding discipline.
      </Lead>

      <section className="section-shell" aria-labelledby="faculty-portraits">
        <div className="section-head">
          <p className="page-kicker">Featured Professors</p>
          <h2 id="faculty-portraits">Senior Castle Leadership</h2>
        </div>
        <div className="cards-grid cards-grid--2">
          {FEATURED_PROFESSORS.map((prof) => (
            <CharacterCard key={prof.name} {...prof} />
          ))}
        </div>
      </section>

      <section className="section-shell" aria-labelledby="faculty-directory">
        <div className="section-head">
          <p className="page-kicker">Department Chairs</p>
          <h2 id="faculty-directory">Heads of Study &amp; Advisors</h2>
        </div>
        <div className="cards-grid cards-grid--2">
          {SENIOR_CHAIRS.map((chair) => (
            <article key={chair.name} className="house-detail-card">
              <div className="house-detail-card__head">
                <div>
                  <h3>{chair.name}</h3>
                  <small>{chair.title}</small>
                </div>
              </div>
              <p>{chair.bio}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell callout-band">
        <div>
          <h2>Student &amp; Tutor Support</h2>
          <p>Enrolled students may access records via the Student Portal or dispatch an admissions owl directly.</p>
        </div>
        <div className="callout-band__actions">
          <Link className="button button-primary" to="/quick-enquiry">Send Owl Post</Link>
          <Link className="button button-secondary" to="/departments">Explore curriculum</Link>
          <Link className="button button-secondary" to="/achievements">House honors</Link>
          <Link className="button button-secondary" to="/login">Student portal</Link>
        </div>
      </section>
    </main>
  );
}
