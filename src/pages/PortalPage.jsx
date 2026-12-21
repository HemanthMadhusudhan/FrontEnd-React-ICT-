import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lead, ModuleCard, readApiResponse, SignOutButton } from "../components/PagesShared.jsx";

export default function PortalPage() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/session", { credentials: "same-origin" })
      .then(async (response) => {
        const result = await readApiResponse(response);
        if (response.status === 401) {
          navigate("/login");
          return;
        }
        if (!response.ok) throw new Error(result.error || "Could not load your account.");
        if (result.user.role === "admin") {
          navigate("/admin");
          return;
        }
        if (active) setAccount(result.user);
      })
      .catch((error) => {
        if (active) setMessage(error instanceof Error ? error.message : "Could not load your account.");
      });
    return () => { active = false; };
  }, [navigate]);

  return (
    <main>
      <Lead
        kicker="Student Registry & Common Room"
        heading="Hogwarts Student Portal"
        image="real-stone-hearth.webp"
        alt="Grand historic stone manor hall at Hardwick Hall with tall mullioned windows"
        caption="House Common Room and Residential Wing."
      >
        View your enrolled Hogwarts School account, jump to subject schedules or dispatch an Owl Post request to your Head of House.
      </Lead>

      <section className="section-shell portal-identity-card" aria-labelledby="portal-account-heading">
        <div>
          <h2 id="portal-account-heading">Student Registry Profile</h2>
          <p>Signed in as:</p>
          {account && <p className="portal-account">{account.name} · {account.email}</p>}
          <p className={`form-message${message ? " form-message--error" : ""}`} role="status" aria-live="polite">{message}</p>
        </div>
        <div className="portal-identity-card__actions">
          <SignOutButton />
        </div>
      </section>

      <section className="section-shell" aria-labelledby="portal-links-heading">
        <div className="section-head">
          <h2 id="portal-links-heading">Castle Services</h2>
        </div>
        <div className="cards-grid cards-grid--3">
          <ModuleCard title="Academic Departments" text="Review O.W.L. and N.E.W.T. coursework across all magical disciplines." link="/departments" label="Review subjects" />
          <ModuleCard title="Guild Pathways" text="Prepare for Auror training, St. Mungo's Healing or research careers." link="/placements" label="Explore careers" />
          <ModuleCard title="Owl Post Desk" text="Send a direct admissions or curriculum enquiry to faculty staff." link="/quick-enquiry" label="Dispatch owl" />
        </div>
      </section>
    </main>
  );
}
