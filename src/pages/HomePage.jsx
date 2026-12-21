import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HalftoneLens from "../components/HalftoneLens.jsx";
import { CastleClockBadge } from "../components/SiteLayout.jsx";

gsap.registerPlugin(ScrollTrigger);

const TICKER_ITEMS = [
  "GRYFFINDOR",
  "SLYTHERIN",
  "RAVENCLAW",
  "HUFFLEPUFF",
  "TRANSFIGURATION",
  "CHARMS",
  "POTIONS",
  "HERBOLOGY",
  "ASTRONOMY",
  "DEFENCE",
];

const MANIFESTO_WORDS = [
  { text: "IN" },
  { text: "THE" },
  { text: "SCOTTISH" },
  { text: "HIGHLANDS" },
  { text: "MAGIC" },
  { text: "IS" },
  { text: "NOT" },
  { text: "A" },
  { text: "SUBJECT." },
  { text: "IT" },
  { text: "IS" },
  { text: "A" },
  { text: "WAY" },
  { text: "OF" },
  { text: "LIFE." },
  { text: "WE" },
  { text: "KEEP" },
  { text: "ITS" },
  { text: "FLAME.", accent: true },
];

const REEL_SLIDES = [
  {
    num: "01",
    title: "ALBUS\nDUMBLEDORE",
    org: "HEADMASTER",
    role: "ORDER OF MERLIN",
    image: "char-dumbledore.webp",
    alt: "Headmaster Albus Dumbledore seated in an arched stone study with brass astrolabes",
  },
  {
    num: "02",
    title: "THE GREAT\nHALL",
    org: "HOGWARTS",
    role: "SORTING & FEASTS",
    image: "hogwarts-greathall.webp",
    alt: "The Hogwarts Great Hall with tall stone Gothic windows and banquet oak tables",
  },
  {
    num: "03",
    title: "HERMIONE\nGRANGER",
    org: "GRYFFINDOR",
    role: "PREFECT & SCHOLAR",
    image: "char-hermione-granger.webp",
    alt: "Hermione Granger holding bound spellbooks near a Gothic library window",
  },
  {
    num: "04",
    title: "HOGWARTS\nEXPRESS",
    org: "PLATFORM 9¾",
    role: "ENGINE 5972",
    image: "real-hogwarts-express.webp",
    alt: "GWR 4900 Class 5972 Olton Hall crimson steam locomotive",
  },
  {
    num: "05",
    title: "LUNA\nLOVEGOOD",
    org: "RAVENCLAW",
    role: "MAGICAL CREATURES",
    image: "char-luna-lovegood.webp",
    alt: "Luna Lovegood standing beside misty Scottish Highland trees in Ravenclaw robes",
  },
];

const FIXTURES = [
  { num: "01", client: "TRANSFIGURATION", project: "Animagus Theory & Molecular Alteration", disc: "CORE", to: "/departments#transfiguration" },
  { num: "02", client: "CHARMS", project: "Non-verbal Casting & Protean Enchantments", disc: "CORE", to: "/departments#charms" },
  { num: "03", client: "POTIONS", project: "Golpalott's Third Law & Antidote Brewing", disc: "ALCHEMY", to: "/departments#potions" },
  { num: "04", client: "HERBOLOGY", project: "Mandrakes & Greenhouse Vault Stewardship", disc: "BOTANY", to: "/departments#herbology" },
  { num: "05", client: "ASTRONOMY", project: "Orbital Geometry & Planetary Transits", disc: "TOWER", to: "/departments#astronomy" },
  { num: "06", client: "DEFENCE", project: "Expecto Patronum & Tactical Shielding", disc: "PRACTICAL", to: "/departments#defense" },
  { num: "07", client: "FACULTY", project: "Heads of House & Senior Scholars", disc: "LEADERSHIP", to: "/faculty" },
  { num: "08", client: "HONORS", project: "Triwizard Tournament & House Cup Records", disc: "HERITAGE", to: "/achievements" },
  { num: "09", client: "CAREERS", project: "Auror Office, St. Mungo's & Guild Tracks", disc: "PATHWAYS", to: "/placements" },
  { num: "10", client: "GALLERY", project: "Highland Castles, Cloisters & Railway", disc: "ARCHIVE", to: "/gallery" },
];

const LENS_ITEMS = [
  {
    num: "01",
    label: "CASTLE",
    caption: "Stirling Highland Keep",
    src: "/assets/campus-photos/real-stirling-castle.webp",
    alt: "Ancient Scottish stone battlements of Stirling Castle atop craggy hills",
  },
  {
    num: "02",
    label: "POTIONS",
    caption: "Dungeon Apothecary",
    src: "/assets/campus-photos/hogwarts-potions.webp",
    alt: "Stone potions laboratory lined with glass apothecary flasks and copper cauldrons",
  },
  {
    num: "03",
    label: "LIBRARY",
    caption: "Restricted Archive",
    src: "/assets/campus-photos/hogwarts-library.webp",
    alt: "Vaulted Gothic library with oak reading desks and warm brass lamps",
  },
  {
    num: "04",
    label: "GROUNDS",
    caption: "Loch Shiel · Black Lake",
    src: "/assets/campus-photos/real-loch-shiel.webp",
    alt: "Misty waters of Loch Shiel nestled inside Scottish Highland glens",
  },
];

const LINEUP_ITEMS = [
  {
    num: "01",
    role: "GRYFFINDOR",
    nodeLabel: "TRANSFIG.",
    title: "TRANSFIGURATION",
    text: "Led by Deputy Headmistress Minerva McGonagall — mastering molecular alteration, vanishing charms, and strict wand discipline.",
    x: 200,
    y: 78,
  },
  {
    num: "02",
    role: "RAVENCLAW",
    nodeLabel: "CHARMS",
    title: "CHARMS & SPELLS",
    text: "Directed by Professor Filius Flitwick — precision vocal and non-verbal charm architecture from Wingardium Leviosa onward.",
    x: 108,
    y: 162,
  },
  {
    num: "03",
    role: "SLYTHERIN",
    nodeLabel: "POTIONS",
    title: "POTIONS & ALCHEMY",
    text: "Brewed deep within the Black Lake dungeons — exact cauldron thermal timing, antidotes, and restorative draughts.",
    x: 292,
    y: 162,
  },
  {
    num: "04",
    role: "HUFFLEPUFF",
    nodeLabel: "HERBOLOGY",
    title: "HERBOLOGY",
    text: "Cultivated by Professor Pomona Sprout across Greenhouses One to Three — Mandrakes, Dittany, and rare Highland flora.",
    x: 200,
    y: 238,
  },
  {
    num: "05",
    role: "OBSERVATORY",
    nodeLabel: "ASTRONOMY",
    title: "ASTRONOMY",
    text: "Midnight planetary charts, lunar cycles, and numerical Arithmancy recorded from the highest stone turret.",
    x: 112,
    y: 332,
  },
  {
    num: "06",
    role: "PRACTICAL",
    nodeLabel: "DEFENCE",
    title: "DEFENCE ARTS",
    text: "Counter-curses, Boggart resolution, shielding charmwork, and corporeal Patronus coaching for every year.",
    x: 288,
    y: 332,
  },
];

const GUILD_WORDS = [
  "GRYFFINDOR",
  "MINISTRY",
  "SLYTHERIN",
  "ST. MUNGO'S",
  "RAVENCLAW",
  "GRINGOTTS",
  "HUFFLEPUFF",
  "OLLIVANDERS",
  "HOGSMEADE",
];

function DraggableCard({ initialStyle, children, className = "" }) {
  const cardRef = useRef(null);
  const dragRef = useRef({ active: false, sx: 0, sy: 0, ox: 0, oy: 0 });

  const onDown = (e) => {
    dragRef.current.active = true;
    dragRef.current.sx = e.clientX - dragRef.current.ox;
    dragRef.current.sy = e.clientY - dragRef.current.oy;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e) => {
    if (!dragRef.current.active || !cardRef.current) return;
    const nx = e.clientX - dragRef.current.sx;
    const ny = e.clientY - dragRef.current.sy;
    dragRef.current.ox = nx;
    dragRef.current.oy = ny;
    cardRef.current.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
  };

  const onUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      ref={cardRef}
      style={initialStyle}
      className={`bk-wall__card ${className}`.trim()}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {children}
    </div>
  );
}

export default function HomePage() {
  const pageRef = useRef(null);
  const reelTrackRef = useRef(null);
  const reelProgressRef = useRef(null);
  const [reelIndex, setReelIndex] = useState(0);
  const [activeLens, setActiveLens] = useState(0);
  const [activeLineup, setActiveLineup] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      // 00 · Hero image subtle parallax depth on scroll
      gsap.to(".bk-hero__media img", {
        yPercent: 12,
        scale: 1.09,
        ease: "none",
        scrollTrigger: {
          trigger: ".bk-hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // 01 · Word-by-word manifesto scroll opacity scrub
      gsap.to(".bk-manifesto__statement .bk-word", {
        opacity: 1,
        stagger: 0.08,
        ease: "none",
        scrollTrigger: {
          trigger: ".bk-manifesto__statement",
          start: "top 80%",
          end: "bottom 42%",
          scrub: true,
        },
      });

      // Parallax depth plates inside Manifesto & Proof Wall
      gsap.utils.toArray("[data-parallax]").forEach((el) => {
        const speed = Number(el.getAttribute("data-parallax")) || -10;
        gsap.to(el, {
          yPercent: speed,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // 02 · Pinned horizontal scroll Highlights reel
      const reelSection = pageRef.current?.querySelector(".bk-reel");
      const track = reelTrackRef.current;
      if (reelSection && track) {
        const totalSlides = REEL_SLIDES.length;
        gsap.to(track, {
          xPercent: -((totalSlides - 1) * 100) / totalSlides,
          ease: "none",
          scrollTrigger: {
            trigger: reelSection,
            pin: true,
            scrub: 0.9,
            anticipatePin: 1,
            end: () => `+=${window.innerWidth * (totalSlides - 1) * 0.72}`,
            onUpdate: (self) => {
              const idx = Math.min(totalSlides - 1, Math.round(self.progress * (totalSlides - 1)));
              setReelIndex(idx);
              if (reelProgressRef.current) {
                reelProgressRef.current.style.transform = `scaleX(${Math.max(0.2, self.progress)})`;
              }
            },
          },
        });
      }

      // 04 · Sticky pitch map highlights node matching scrolled department
      gsap.utils.toArray(".bk-lineup-item").forEach((item, idx) => {
        ScrollTrigger.create({
          trigger: item,
          start: "top 58%",
          end: "bottom 42%",
          onEnter: () => setActiveLineup(idx),
          onEnterBack: () => setActiveLineup(idx),
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const currentLens = LENS_ITEMS[activeLens] || LENS_ITEMS[0];

  return (
    <main ref={pageRef}>
      {/* ==================== 00 · FULL-VIEWPORT HERO ==================== */}
      <section className="bk-hero" id="top" aria-labelledby="hero-title">
        <div className="bk-hero__media">
          <img
            src="/assets/campus-photos/hogwarts-castle.webp"
            alt="Hogwarts Castle spires overlooking the misty Highland loch at dusk"
            width="1280"
            height="720"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <div className="bk-hero__scrim" aria-hidden="true" />

        <div className="bk-hero__content">
          <div>
            <p className="bk-hero__eyebrow">
              <span className="bk-nav__dot" aria-hidden="true" /> NOW SHOWING
            </p>
            <p className="bk-hero__sub">HOGWARTS SCHOOL · EST. 990 AD</p>
            <h1 className="bk-hero__title" id="hero-title">
              WHERE MAGIC LIVES &rarr;
            </h1>
            <div className="bk-hero__bar" aria-hidden="true">
              <span />
            </div>
          </div>

          <Link to="/departments" className="bk-hero__cta">
            EXPLORE CURRICULUM &rarr;
          </Link>
        </div>

        <div className="bk-ticker" aria-label="Hogwarts Houses and Departments ticker">
          <div className="bk-ticker__live">
            <i aria-hidden="true" /> LIVE
          </div>
          <div className="bk-ticker__track-wrap">
            <div className="bk-ticker__track">
              {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
                <span key={`${item}-${i}`} style={{ display: "inline-flex", alignItems: "center", gap: 28 }}>
                  <span>{item}</span>
                  <span className="bk-ticker__peak" aria-hidden="true" />
                </span>
              ))}
            </div>
          </div>
          <CastleClockBadge />
        </div>
      </section>

      {/* ==================== 01 · THE BELIEF ==================== */}
      <section className="bk-manifesto" id="about" aria-label="The Belief">
        <div className="bk-section-top">
          <span>(01) THE BELIEF</span>
          <span>HOGWARTS.</span>
        </div>

        <h2 className="bk-manifesto__statement">
          {MANIFESTO_WORDS.map((word, idx) => (
            <span
              key={idx}
              className={`bk-word${word.accent ? " bk-word--accent" : ""}`}
            >
              {word.text}
            </span>
          ))}
        </h2>

        <div className="bk-manifesto__grid">
          <div className="bk-parallax-img bk-manifesto__photo-lg">
            <img
              data-parallax="-10"
              src="/assets/campus-photos/real-christ-church.webp"
              alt="Christ Church quadrangle and historic sandstone towers in Oxford"
              width="1000"
              height="748"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="bk-manifesto__side">
            <div className="bk-manifesto__copy">
              <p>
                The Great Hall, the greenhouses, the dungeons, the astronomy tower. In the Highlands they belong to one living castle — and every scholar finds their house there.
              </p>
              <p>
                From seven years of O.W.L. and N.E.W.T. mastery to Quidditch heritage, guild fellowships and the Owl Post admissions registry, Hogwarts unites discipline with wonder.
              </p>
            </div>
            <div className="bk-parallax-img bk-manifesto__photo-sm">
              <img
                data-parallax="-14"
                src="/assets/campus-photos/real-alnwick-castle.webp"
                alt="Alnwick Castle medieval stone walls and green grassy outer courtyard"
                width="1000"
                height="800"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 02 · PINNED HORIZONTAL REEL ==================== */}
      <section className="bk-reel" id="highlights" aria-label="Highlights">
        <div className="bk-reel__bar">
          <div className="bk-reel__meta">
            <span>(02) HIGHLIGHTS</span>
            <span>{String(reelIndex + 1).padStart(2, "0")} / 0{REEL_SLIDES.length}</span>
          </div>
          <div className="bk-reel__progress">
            <span ref={reelProgressRef} />
          </div>
        </div>

        <div className="bk-reel__track" ref={reelTrackRef}>
          {REEL_SLIDES.map((slide) => (
            <article className="bk-slide" key={slide.num}>
              <img
                src={`/assets/campus-photos/${slide.image}`}
                alt={slide.alt}
                width="1400"
                height="933"
                loading="lazy"
                decoding="async"
              />
              <div className="bk-slide__scrim" aria-hidden="true" />
              <div className="bk-slide__content">
                <div className="bk-slide__left">
                  <span className="bk-slide__num" aria-hidden="true">{slide.num}</span>
                  <h2 className="bk-slide__title" style={{ whiteSpace: "pre-line" }}>
                    {slide.title}
                  </h2>
                </div>
                <div className="bk-slide__tag">
                  <strong>{slide.org}</strong>
                  <span>{slide.role}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ==================== THE FIXTURES ==================== */}
      <section className="bk-fixtures" id="work" aria-labelledby="fixtures-heading">
        <div className="bk-fixtures__head">
          <h2 id="fixtures-heading">
            THE
            <br />
            FIXTURES
          </h2>
          <p>
            Every faculty, hall and archive across the castle. Ten chapters spanning magical study, leadership, careers and Highland heritage.
          </p>
        </div>

        <div className="bk-fixtures__table">
          <div className="bk-fixture-header">
            <span>NO.</span>
            <span>CHAPTER</span>
            <span>DETAIL</span>
            <span>DISCIPLINE</span>
            <span />
          </div>
          {FIXTURES.map((row) => (
            <Link key={row.num} to={row.to} className="bk-fixture-row">
              <span className="bk-fixture-num">{row.num}</span>
              <span className="bk-fixture-client">{row.client}</span>
              <span className="bk-fixture-project">{row.project}</span>
              <span className="bk-fixture-disc">{row.disc}</span>
              <span className="bk-fixture-arrow" aria-hidden="true">&rarr;</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ==================== 03 · THE LENS (HALFTONE SPOTLIGHT) ==================== */}
      <section className="bk-playbook" id="playbook" aria-label="The Lens">
        <div className="bk-playbook__left">
          <div>
            <p className="bk-kicker bk-kicker--light">(03) THE LENS</p>
            <h2>
              LOOK
              <br />
              CLOSER AT
              <br />
              <span className="bk-italic-gold">THE CRAFT.</span>
            </h2>
          </div>

          <div className="bk-lens-list" role="group" aria-label="Choose print to inspect">
            {LENS_ITEMS.map((item, idx) => (
              <button
                key={item.num}
                type="button"
                className="bk-lens-btn"
                aria-pressed={activeLens === idx}
                onClick={() => setActiveLens(idx)}
              >
                <span>{item.num}</span>
                <strong>{item.label}</strong>
                <small>{item.caption}</small>
              </button>
            ))}
          </div>
        </div>

        <HalftoneLens src={currentLens.src} alt={currentLens.alt} />
      </section>

      {/* ==================== 04 · THE LINE-UP (STICKY COURTYARD MAP) ==================== */}
      <section className="bk-lineup" id="lineup" aria-labelledby="lineup-heading">
        <div className="bk-lineup__head">
          <div>
            <p className="bk-kicker bk-kicker--gold" style={{ marginBottom: 14 }}>(04) CURRICULUM</p>
            <h2 id="lineup-heading">THE LINE-UP</h2>
          </div>
          <p>
            Six core faculties, one castle. Scroll through the curriculum to trace every wing across the grounds.
          </p>
        </div>

        <div className="bk-lineup__grid">
          <div className="bk-pitch-sticky" aria-hidden="true">
            <svg viewBox="0 0 400 420" className="bk-pitch-svg">
              <rect x="20" y="20" width="360" height="380" fill="none" stroke="rgba(255,254,226,0.22)" strokeWidth="1.5" />
              <line x1="20" y1="210" x2="380" y2="210" stroke="rgba(255,254,226,0.18)" strokeWidth="1.2" />
              <circle cx="200" cy="210" r="54" fill="none" stroke="rgba(255,254,226,0.18)" strokeWidth="1.2" />
              <rect x="120" y="20" width="160" height="72" fill="none" stroke="rgba(255,254,226,0.16)" strokeWidth="1.2" />
              <rect x="120" y="328" width="160" height="72" fill="none" stroke="rgba(255,254,226,0.16)" strokeWidth="1.2" />
              {LINEUP_ITEMS.map((item, idx) => (
                <g
                  key={item.num}
                  className={`bk-pitch-node${activeLineup === idx ? " is-active" : ""}`}
                >
                  <circle cx={item.x} cy={item.y} r="24" />
                  <text className="num" x={item.x} y={item.y}>{item.num}</text>
                  <text className="lbl" x={item.x} y={item.y + 39}>{item.nodeLabel}</text>
                </g>
              ))}
            </svg>
          </div>

          <div className="bk-lineup__list">
            {LINEUP_ITEMS.map((item, idx) => (
              <article
                key={item.num}
                className={`bk-lineup-item${activeLineup === idx ? " is-active" : ""}`}
                onMouseEnter={() => setActiveLineup(idx)}
              >
                <span className="bk-lineup-item__num">{item.num}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
                <span className="bk-lineup-item__role">{item.role}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 05 · AFFILIATED GUILDS MARQUEE ==================== */}
      <section className="bk-clients" aria-label="Houses and affiliated guilds">
        <div className="bk-clients__top">
          <span>(05) HOUSES &amp; GUILDS</span>
          <span>990 AD — NOW</span>
        </div>

        <div className="bk-marquee">
          {[0, 1].map((dup) => (
            <div className="bk-marquee__group" key={dup} aria-hidden={dup === 1}>
              {GUILD_WORDS.map((word, idx) => (
                <span
                  key={`${dup}-${word}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: 36 }}
                >
                  <span className={`bk-marquee__word${idx % 2 === 1 ? " bk-marquee__word--outline" : ""}`}>
                    {word}
                  </span>
                  <span className="bk-marquee__peak" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ==================== 06 · THE WALL (DRAG TO EXPLORE) ==================== */}
      <section className="bk-wall" id="wall" aria-label="The Wall">
        <div className="bk-wall__canvas">
          <DraggableCard
            initialStyle={{ left: "5%", top: "12%", width: "clamp(160px, 19vw, 270px)", aspectRatio: "4 / 5" }}
          >
            <img
              data-parallax="-12"
              src="/assets/campus-photos/real-glenfinnan-viaduct.webp"
              alt="Historic steam train crossing Glenfinnan Viaduct through misty Scottish Highland hills"
              loading="lazy"
              decoding="async"
            />
          </DraggableCard>

          <DraggableCard
            initialStyle={{ right: "6%", bottom: "10%", width: "clamp(170px, 21vw, 300px)", aspectRatio: "4 / 3" }}
          >
            <img
              data-parallax="-8"
              src="/assets/campus-photos/real-duke-humfrey.webp"
              alt="Vaulted medieval oak shelves inside Duke Humfrey's Library"
              loading="lazy"
              decoding="async"
            />
          </DraggableCard>

          <DraggableCard
            className="bk-wall__card--poster"
            initialStyle={{ right: "8%", top: "12%", width: "clamp(170px, 18vw, 240px)", height: "180px", background: "#740001" }}
          >
            <span>HOUSE I</span>
            <strong>GRYFFINDOR</strong>
          </DraggableCard>

          <DraggableCard
            className="bk-wall__card--poster"
            initialStyle={{ left: "14%", bottom: "12%", width: "clamp(170px, 18vw, 240px)", height: "170px", background: "#1a472a" }}
          >
            <span>HOUSE II</span>
            <strong>SLYTHERIN</strong>
          </DraggableCard>
        </div>

        <div className="bk-wall__title">
          <p>(06) THE WALL — DRAG TO EXPLORE</p>
          <h2>
            PROOF IS
            <br />
            IN THE MAGIC.
          </h2>
        </div>
      </section>
    </main>
  );
}
