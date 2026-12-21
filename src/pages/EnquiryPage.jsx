import { useSearchParams } from "react-router-dom";
import { ApiForm, ApiFormActions, Lead, ValidatedInput } from "../components/PagesShared.jsx";

const VALID_TOPICS = new Set([
  "transfiguration",
  "charms",
  "potions",
  "herbology",
  "astronomy",
  "defense",
  "other",
]);

export default function EnquiryPage() {
  const [searchParams] = useSearchParams();
  const requestedTopic = searchParams.get("topic") || "";
  const defaultTopic = VALID_TOPICS.has(requestedTopic) ? requestedTopic : "";

  return (
    <main>
      <Lead
        kicker="Direct Owl Dispatch"
        heading="Send an Owl Post Enquiry"
        image="real-barn-owl.webp"
        alt="Barn owl perched in quiet night shadows ready for evening flight"
        caption="Evening Owl Post dispatch departing the West Tower."
      >
        Ask the Hogwarts Admissions Office about September term dates, supply lists, House sorting or subject curricula. Submitted letters appear in the staff dashboard for follow-up.
      </Lead>

      <section className="section-shell form-card-shell" aria-labelledby="enquiry-form-heading">
        <h2 id="enquiry-form-heading">Enquiry details</h2>
        <ApiForm type="enquiries" className="enquiry-form" successText={(result) => `${result.message} Owl Reference: ${result.reference}.`} resetOnSuccess>
          <fieldset>
            <legend>Your Owl Post Letter</legend>
            <div className="form-grid-2">
              <p><label htmlFor="enq-name">Full name</label><ValidatedInput id="enq-name" name="name" type="text" required minLength={2} maxLength={100} pattern={"\\s*[\\p{L}\\p{M}]+(?:[ .\\-'][\\p{L}\\p{M}]+)*\\s*"} title="Use letters, spaces, apostrophes, periods, or hyphens." autoComplete="name" errorId="enq-name-error" /></p>
              <p><label htmlFor="enq-email">Email / Owl Return Address</label><ValidatedInput id="enq-email" name="email" type="email" required maxLength={254} pattern={"[^@\\s]{1,64}@[^@\\s]+\\.[^@\\s]{2,}"} title="Enter a valid email address." autoComplete="email" errorId="enq-email-error" /></p>
            </div>
            <p><label htmlFor="enq-topic">Department or Subject of Interest</label>
              <select id="enq-topic" name="topic" required key={defaultTopic} defaultValue={defaultTopic}>
                <option value="">Choose a subject</option>
                <option value="transfiguration">Transfiguration</option>
                <option value="charms">Charms &amp; Spellwork</option>
                <option value="potions">Potions &amp; Alchemy</option>
                <option value="herbology">Herbology</option>
                <option value="astronomy">Astronomy &amp; Arithmancy</option>
                <option value="defense">Defence Against the Dark Arts</option>
                <option value="other">General Admissions &amp; House Life</option>
              </select>
            </p>
            <p><label htmlFor="enq-message">Message</label><textarea id="enq-message" name="message" rows="5" required minLength={10} maxLength={2000} /></p>
            <ApiFormActions submitLabel="Dispatch Owl" resetLabel="Clear form" />
          </fieldset>
        </ApiForm>
        <p className="form-note">Messages are saved securely in the Hogwarts Admissions database when running the local Python server (<code>npm run dev</code>).</p>
      </section>
    </main>
  );
}
