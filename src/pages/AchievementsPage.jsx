import { Link } from "react-router-dom";
import { CharacterCard, Lead, ModuleCard } from "../components/PagesShared.jsx";

const HOUSE_STANDINGS = [
  { house: "Gryffindor", points: "482", captain: "Oliver Wood · Quidditch", note: "House Cup & Quidditch Finalists" },
  { house: "Slytherin", points: "472", captain: "Draco Malfoy · Seeker", note: "Six Consecutive Past Cups" },
  { house: "Ravenclaw", points: "426", captain: "Cho Chang · Seeker", note: "Top N.E.W.T. Theory Distinction" },
  { house: "Hufflepuff", points: "352", captain: "Cedric Diggory · Champion", note: "Triwizard Valor Commendation" },
];

export default function AchievementsPage() {
  return (
    <main>
      <Lead
        kicker="House Cup & Triwizard Heritage"
        heading="House Honors & Distinctions"
        image="char-ron-weasley.webp"
        alt="Ron Weasley seated by a carved wooden Wizard's Chess knight in the Gryffindor common room"
        caption="Strategic mastery & Special Services to the School."
      >
        Explore centuries of magical breakthroughs, Triwizard Tournament valor, House Cup standings and N.E.W.T. distinctions across the four Houses.
      </Lead>

      <section className="section-shell" aria-labelledby="honors-spotlight">
        <div className="section-head">
          <p className="page-kicker">Notable Honours &amp; Champions</p>
          <h2 id="honors-spotlight">Distinguished Hogwarts Scholars</h2>
        </div>
        <div className="achievements-split">
          <CharacterCard
            image="char-cedric-pattinson.webp"
            alt="Portrait of Robert Pattinson who portrayed Triwizard Champion Cedric Diggory"
            name="Cedric Diggory"
            role="Hufflepuff Prefect · Quidditch Captain & Triwizard Champion"
            houseId="hufflepuff"
            summary="Selected by the Goblet of Fire to represent Hogwarts with unwavering fairness, chivalry and Bubble-Head Charm mastery."
          />
          <div className="cards-grid cards-grid--2">
            <ModuleCard title="Harry Potter · Patronus & D.A." text="Produced a full corporeal stag Patronus at age thirteen and coached fellow scholars in practical shielding and defensive spellwork." />
            <ModuleCard title="Neville Longbottom · Herbology" text="Advanced botanical mastery under Professor Sprout and demonstrated courage standing alongside the Gryffindor Sword." />
            <ModuleCard title="Botanical Antidote Restoration" text="Mature Mandrake restorative draught brewed jointly by Greenhouse Three and Potions Dungeon teams." />
            <ModuleCard title="Protective Castle Wards" text="Enduring enchantment architecture safeguarding Hogsmeade Station arrivals, Great Hall ceiling reflections and the Owlery." />
          </div>
        </div>
      </section>

      <section className="section-shell" aria-labelledby="standings-heading">
        <div className="section-head">
          <p className="page-kicker">End-of-Term Ledger</p>
          <h2 id="standings-heading">House Cup Standings</h2>
          <p>Recorded hourglass totals from the Great Hall ceremonial tally.</p>
        </div>
        <div className="cards-grid cards-grid--4">
          {HOUSE_STANDINGS.map((row) => (
            <article key={row.house} className="house-detail-card">
              <div className="house-detail-card__head">
                <div>
                  <h3>{row.house}</h3>
                  <small>{row.note}</small>
                </div>
              </div>
              <p className="standings-points">{row.points} PTS</p>
              <p>{row.captain}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell callout-band">
        <div>
          <h2>Meet the Mentors Behind the Medals</h2>
          <p>Explore the faculty guiding our House champions or browse archival photography from the castle grounds.</p>
        </div>
        <div className="callout-band__actions">
          <Link className="button button-primary" to="/faculty">Meet the faculty</Link>
          <Link className="button button-secondary" to="/placements">Guild careers</Link>
          <Link className="button button-secondary" to="/gallery">Castle gallery</Link>
        </div>
      </section>
    </main>
  );
}
