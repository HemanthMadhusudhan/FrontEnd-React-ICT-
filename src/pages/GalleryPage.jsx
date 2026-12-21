import { Link } from "react-router-dom";
import { GallerySection } from "../components/PagesShared.jsx";

export default function GalleryPage() {
  return (
    <main>
      <section className="section-shell gallery-intro">
        <p className="page-kicker">Curated Location Exhibition</p>
        <h1>Castle Grounds &amp; Landmarks</h1>
        <p>Every plate showcases an authentic Highland fortress, Victorian railway station, Oxford cloister, grand archive or ancient pine forest across the world of Hogwarts.</p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/departments">Explore curriculum</Link>
          <Link className="button button-secondary" to="/">Back to homepage</Link>
        </div>
      </section>

      <GallerySection
        heading="Fortresses, Cloisters & Wilds"
        id="campus-photos-heading"
        photos={[
          ["real-eilean-donan.webp", "Stone castle perched on a rocky Scottish tidal island reflected in golden loch waters", "Highland Island Sanctuary"],
          ["real-new-college.webp", "Stone cloister quadrangle and great oak tree at New College Oxford", "Triwizard Courtyard Cloisters"],
          ["real-goathland-station.webp", "Steam locomotive pulling beneath the crimson iron footbridge at Goathland Station", "Hogsmeade Station · Goathland"],
          ["real-forbidden-forest.webp", "Misty ancient Scots pine trees inside the Caledonian Forest", "Caledonian Pines · Forbidden Forest"],
          ["real-stirling-castle.webp", "Ancient Scottish stone battlements of Stirling Castle atop craggy hills", "Stirling Highland Keep"],
          ["real-glenfinnan-viaduct.webp", "Historic steam train crossing Glenfinnan Viaduct through misty Scottish Highland hills", "Glenfinnan Viaduct · Highland Line"],
        ]}
      />

      <GallerySection
        heading="Great Halls, Libraries & Archives"
        id="archive-photos-heading"
        photos={[
          ["hogwarts-greathall.webp", "The Hogwarts Great Hall with tall stone Gothic windows and banquet oak tables", "The Great Hall · Banquet & Sorting"],
          ["hogwarts-library.webp", "Tall arched medieval bookshelves inside the Hogwarts Library", "Restricted Section Archive"],
          ["real-duke-humfrey.webp", "Vaulted medieval oak shelves inside Duke Humfrey's Library", "Duke Humfrey's Oak Stacks"],
          ["real-radcliffe-camera.webp", "Historic domed Radcliffe Camera archive library at Oxford", "Radcliffe Camera · Scholar's Dome"],
        ]}
      />

      <section className="section-shell callout-band">
        <div>
          <h2>Plan Your Term at Hogwarts</h2>
          <p>Read about the four founding Houses, inspect the faculty directory or send an Owl Post letter to Admissions.</p>
        </div>
        <div className="callout-band__actions">
          <Link className="button button-primary" to="/about">About Hogwarts</Link>
          <Link className="button button-secondary" to="/faculty">Faculty directory</Link>
          <Link className="button button-secondary" to="/quick-enquiry">Send Owl Post</Link>
        </div>
      </section>
    </main>
  );
}
