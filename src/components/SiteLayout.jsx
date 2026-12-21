import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { institution } from "../constants.js";
import { readApiResponse, SignOutButton } from "./PagesShared.jsx";

const NAV_ITEMS = [
  ["HOME", "/"],
  ["ABOUT", "/about"],
  ["CURRICULUM", "/departments"],
  ["FACULTY", "/faculty"],
  ["HONORS", "/achievements"],
  ["GALLERY", "/gallery"],
  ["CONTACT", "/contact"],
];

const TOPIC_CHIPS = [
  ["transfiguration", "TRANSFIGURATION"],
  ["charms", "CHARMS"],
  ["potions", "POTIONS"],
  ["herbology", "HERBOLOGY"],
  ["astronomy", "ASTRONOMY"],
  ["defense", "DEFENCE"],
];

function useCastleClock() {
  const [clock, setClock] = useState("");
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/London",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      setClock(fmt.format(now));
    };
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);
  return clock;
}

export function Header({ path, isOffice }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  const isActive = (href) => {
    if (path === href) return true;
    if (href === "/login" && (path === "/signup" || path === "/portal" || path === "/student-portal")) return true;
    if (href === "/about" && path === "/about-us") return true;
    if (href === "/departments" && path === "/curriculum") return true;
    if (href === "/achievements" && path === "/honors") return true;
    if (href === "/contact" && (path === "/contact-us" || path === "/quick-enquiry" || path === "/owl-post")) return true;
    return false;
  };

  return (
    <header className={`bk-nav${menuOpen ? " is-open" : ""}`} id="nav">
      <Link to="/" className="bk-nav__logo" aria-label={`${institution} home`}>
        HOGWARTS.
      </Link>

      <nav className="bk-nav__links" aria-label="Primary Navigation">
        {isOffice ? (
          <>
            <Link to="/">CASTLE</Link>
            <Link to="/admin" aria-current="page">OFFICE</Link>
            <Link to="/portal">PORTAL</Link>
            <SignOutButton />
          </>
        ) : (
          NAV_ITEMS.map(([label, href]) => (
            <Link
              key={href}
              to={href}
              aria-current={isActive(href) ? "page" : undefined}
            >
              {label}
            </Link>
          ))
        )}
      </nav>

      <div className="bk-nav__right">
        <Link
          to={path === "/portal" ? "/portal" : "/login"}
          className="bk-nav__status"
          aria-current={isActive("/login") || path === "/portal" ? "page" : undefined}
        >
          <span className="bk-nav__dot" aria-hidden="true" />
          <span>{path === "/portal" ? "PORTAL" : "LOGIN"}</span>
        </Link>
        <button
          type="button"
          className="bk-nav__burger"
          aria-expanded={menuOpen}
          aria-controls="bk-mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? "CLOSE" : "MENU"}
        </button>
      </div>

      {menuOpen && (
        <div id="bk-mobile-menu" className="bk-mobile-drawer" role="dialog" aria-label="Site navigation">
          {NAV_ITEMS.map(([label, href]) => (
            <Link key={href} to={href} onClick={() => setMenuOpen(false)}>
              {label}
            </Link>
          ))}
          <Link to="/quick-enquiry" onClick={() => setMenuOpen(false)}>OWL POST</Link>
          <Link to="/login" onClick={() => setMenuOpen(false)}>PORTAL LOGIN</Link>
        </div>
      )}
    </header>
  );
}

export function Footer({ isOffice }) {
  const castleTime = useCastleClock();
  const [topic, setTopic] = useState("transfiguration");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState({ text: "", error: false });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus({ text: "", error: false });
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ name, email, topic, message }),
      });
      const result = await readApiResponse(res);
      if (!res.ok) throw new Error(result.error || "Could not dispatch owl.");
      setStatus({ text: `Letter dispatched. Owl Reference #${result.reference}.`, error: false });
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setStatus({ text: err instanceof Error ? err.message : "Could not reach admissions desk.", error: true });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bk-foot-wrap">
      {/* Jagged Highland Mountain Ridge Divider matching Bushkoppies silhouette */}
      <div className="bk-ridge" aria-hidden="true">
        <svg viewBox="0 0 1440 110" preserveAspectRatio="none">
          <path
            fill="#161615"
            d="M0,110 L0,82 L90,28 L165,72 L255,14 L345,78 L420,42 L515,86 L615,10 L710,74 L790,34 L885,84 L995,20 L1095,70 L1180,36 L1275,78 L1355,24 L1440,68 L1440,110 Z"
          />
        </svg>
      </div>

      <footer className="bk-foot" id="contact">
        {!isOffice && (
          <div className="bk-foot__top">
            <div className="bk-foot__cta">
              <p className="bk-kicker bk-kicker--gold">OWL POST</p>
              <h2>
                LET&apos;S
                <br />
                MAKE
                <br />
                <span className="bk-italic-gold">MAGIC.</span>
              </h2>
            </div>

            <form className="bk-foot__form" onSubmit={handleSubmit}>
              <p className="bk-foot__form-title">START AN ENQUIRY</p>
              <div className="bk-topic-chips" role="group" aria-label="Subject of enquiry">
                {TOPIC_CHIPS.map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={topic === id}
                    onClick={() => setTopic(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="bk-foot__row">
                <label>
                  <span>NAME</span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                  />
                </label>
                <label>
                  <span>EMAIL</span>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owl@hogwarts.edu"
                  />
                </label>
              </div>
              <label>
                <span>TELL US ABOUT YOUR ENQUIRY</span>
                <textarea
                  rows={2}
                  required
                  minLength={10}
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="First-year admission, term schedule, or subject guidance…"
                />
              </label>
              <div className="bk-foot__submit-row">
                <button type="submit" className="bk-pill-btn" disabled={sending}>
                  {sending ? "SENDING…" : "SEND LETTER"} <span aria-hidden="true">&rarr;</span>
                </button>
                {status.text && (
                  <span className={`bk-form-status${status.error ? " is-err" : ""}`} role="status">
                    {status.text}
                  </span>
                )}
              </div>
            </form>
          </div>
        )}

        <div className="bk-foot__meta">
          <div>
            <h4>MENU</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/departments">Curriculum</Link></li>
              <li><Link to="/faculty">Faculty</Link></li>
              <li><Link to="/gallery">Gallery</Link></li>
            </ul>
          </div>
          <div>
            <h4>ACADEMY</h4>
            <ul>
              <li><Link to="/achievements">House Honors</Link></li>
              <li><Link to="/placements">Guild Careers</Link></li>
              <li><Link to="/faq">FAQs</Link></li>
              <li><Link to="/quick-enquiry">Owl Post Form</Link></li>
              <li><Link to="/login">Student Portal</Link></li>
            </ul>
          </div>
          <div>
            <h4>BASED IN</h4>
            <p>Scottish Highlands</p>
            <p>Founded c. 990 AD</p>
            <p className="bk-foot__legal">
              <Link to="/terms">Castle Charter</Link> · <Link to="/privacy">Privacy</Link>
            </p>
          </div>
          <div>
            <h4>CASTLE TIME · GMT</h4>
            <p className="bk-foot__clock">{castleTime || "12:00"}</p>
          </div>
        </div>

        <div className="bk-foot__wordmark" aria-hidden="true">
          HOGWARTS.
        </div>
      </footer>
    </div>
  );
}

export function PageEffects() {
  return null;
}

export function CastleClockBadge() {
  const clock = useCastleClock();
  return <span className="bk-ticker__clock"><small>GMT</small> {clock || "12:00"}</span>;
}
