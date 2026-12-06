import { useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { StudioCurtains, StudioPortals, StudioProgress } from "./StudioHeroScene.jsx";
import "./portfolio-openings.css";

gsap.registerPlugin(ScrollTrigger);

function revealLetters(title, scrollTrigger) {
  gsap.fromTo(
    title.querySelectorAll("[data-oxo-letter]"),
    { yPercent: -145, rotateX: 88, opacity: 0, transformOrigin: "50% 0%" },
    { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.22, stagger: 0.018, ease: "power4.out", scrollTrigger }
  );
}

function TitleLetters({ text }) {
  return (
    <span className="oxo-title-line" aria-hidden="true">
      {Array.from(text).map((letter, index) => (
        <span key={index} data-oxo-letter>{letter === " " ? "\u00a0" : letter}</span>
      ))}
    </span>
  );
}

TitleLetters.propTypes = { text: PropTypes.string.isRequired };

export function PortfolioSectionTitle({ lines }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const title = ref.current;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      revealLetters(title, { trigger: title, start: "top 84%", once: true });
    });
    return () => media.revert();
  }, []);

  return (
    <h2 ref={ref} className="portfolio-editorial-title ombra2" aria-label={lines.join(" ")}>
      {lines.map(line => <TitleLetters text={line} key={line} />)}
    </h2>
  );
}

PortfolioSectionTitle.propTypes = { lines: PropTypes.arrayOf(PropTypes.string).isRequired };

export function PortfolioSectionField() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const field = ref.current;
    const section = field.closest("section");
    const media = gsap.matchMedia();
    const isOpening = section.classList.contains("portfolio-opening");

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: section, start: "top 95%", end: isOpening ? "top 12%" : "center 32%", scrub: 0.65 },
      });
      timeline.fromTo(field, { "--field-travel": 0 }, { "--field-travel": 1 }, 0);
      const paths = field.querySelectorAll("path");
      if (isOpening) {
        gsap.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, stagger: 0.12, delay: 0.42, ease: "power3.inOut" });
      } else {
        timeline.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.15 }, 0);
        timeline.fromTo(field.querySelectorAll(".oxo-section-edge i"), { scaleX: 0 }, { scaleX: 1, duration: 0.45, stagger: 0.08 }, 0);
      }
    });

    return () => media.revert();
  }, []);

  return (
    <div ref={ref} className="oxo-section-field" aria-hidden="true">
      <div className="oxo-section-grid" />
      <div className="oxo-section-geometry">
        {[0, 1, 2, 3].map(index => <i key={index} style={{ "--plane": index }} />)}
      </div>
      <div className="oxo-section-edge"><i /><i /><i /></div>
      <svg viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice" focusable="false">
        <path pathLength="1" d="M-80 610 C170 510 260 770 490 590 C720 410 820 690 1040 500 C1240 330 1370 470 1690 290" />
        <path pathLength="1" d="M-120 250 C190 380 330 120 610 280 C880 435 1030 170 1690 180" />
      </svg>
      <i className="oxo-section-sweep" />
    </div>
  );
}

function useOpeningMotion() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const opening = ref.current;
    const media = gsap.matchMedia();

    media.add({
      wide: "(min-width: 1024px) and (min-height: 760px)",
      motion: "(prefers-reduced-motion: no-preference)",
    }, ({ conditions }) => {
      if (!conditions.motion) return;
      const curtains = opening.querySelectorAll(".portfolio-curtain");
      const slices = opening.querySelectorAll(".portfolio-title-slice");
      const depth = opening.querySelector(".portfolio-hero-depth");
      const progress = opening.querySelector(".portfolio-progress");
      const panels = opening.querySelectorAll(".portfolio-portals i");
      const pin = conditions.wide && !window.location.hash;
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });

      intro.fromTo(curtains, { scaleY: 1 }, { scaleY: 0, duration: 0.85, stagger: 0.055 }, 0);
      gsap.set(slices, { yPercent: -105 });
      // Set the scene before paint. A delayed from() can show the final image first.
      gsap.set(depth, { rotateY: -24, rotateX: 9, scale: 0.86, opacity: 0 });
      intro.to(slices, { yPercent: 0, duration: 1.25, stagger: 0.09 }, 0.12);
      intro.to(depth, { rotateY: 0, rotateX: 0, scale: 1, opacity: 1, duration: 1.2 }, 0.22);
      intro.fromTo(opening, { "--ignition": 0 }, { "--ignition": 1, duration: 1.05, ease: "power3.out" }, 0.17);

      const journey = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: opening,
          start: pin ? () => `top+=${Math.max(0, opening.offsetHeight - window.innerHeight)} top` : "top top",
          end: pin ? () => `+=${Math.round(window.innerHeight * 0.76)}` : "bottom top",
          pin,
          scrub: 0.7,
          anticipatePin: 1,
          refreshPriority: pin ? 3 : 0,
          invalidateOnRefresh: true,
          onUpdate: self => {
            if (self.progress > 0.02 && intro.progress() < 1) intro.progress(1).pause();
          },
        },
      });
      journey.to(opening, { "--travel": 1, duration: 1 }, 0)
        .to(opening, { "--scene-motion": 1, duration: 0.81, ease: "power1.inOut" }, 0.07)
        .to(opening, { "--handoff": 1, duration: 0.30 }, 0.70)
        .fromTo(progress, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
        .to(panels, {
          xPercent: index => (index - 2) * (pin ? 12 : 5),
          z: index => (2 - index) * 55,
          rotateZ: index => (index - 2) * 6,
          duration: 1,
        }, 0);
    });

    media.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const target = opening.querySelector("[data-opening-pointer]");
      const link = opening.querySelector(".portfolio-hero-copy .opening-link");
      const arrow = link.querySelector("span");
      const shiftX = gsap.quickTo(arrow, "x", { duration: 0.4 });
      const shiftY = gsap.quickTo(arrow, "y", { duration: 0.4 });
      const move = (event) => {
        const bounds = target.getBoundingClientRect();
        target.style.setProperty("--pointer-x", gsap.utils.clamp(0, 1, (event.clientX - bounds.left) / bounds.width));
        target.style.setProperty("--pointer-y", gsap.utils.clamp(0, 1, (event.clientY - bounds.top) / bounds.height));
      };
      const reset = () => {
        target.style.removeProperty("--pointer-x");
        target.style.removeProperty("--pointer-y");
      };

      const moveArrow = event => {
        const bounds = link.getBoundingClientRect();
        shiftX(gsap.utils.clamp(-9, 9, (event.clientX - bounds.left - bounds.width / 2) * 0.12));
        shiftY(gsap.utils.clamp(-5, 5, (event.clientY - bounds.top - bounds.height / 2) * 0.18));
      };
      const resetArrow = () => { shiftX(0); shiftY(0); };

      link.addEventListener("pointermove", moveArrow);
      link.addEventListener("pointerleave", resetArrow);
      target.addEventListener("pointermove", move);
      target.addEventListener("pointerleave", reset);
      return () => {
        link.removeEventListener("pointermove", moveArrow);
        link.removeEventListener("pointerleave", resetArrow);
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerleave", reset);
        reset();
      };
    });

    return () => media.revert();
  }, []);

  return ref;
}

function PortfolioHero({ theme, title, label, subtitle, description, href, linkLabel, thirdLink, children }) {
  const ref = useOpeningMotion();
  const titleId = `${theme}-opening-title`;

  return (
    <section ref={ref} className={`portfolio-opening ${theme}-opening`} aria-labelledby={titleId}>
      <PortfolioSectionField />
      <div className="portfolio-handoff" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map(index => <i key={index} style={{ "--beam": index }} />)}
      </div>
      <StudioCurtains prefix="portfolio" />
      <div className="portfolio-hero-copy">
        <Link to="/" className="opening-brand" aria-label="OXO Studio, torna alla homepage">OXO STUDIO<sup>®</sup></Link>
        <p className="opening-label">{label}</p>
        <h1 id={titleId} className="ombra2" aria-label={title}>
          <span className="portfolio-title-word" aria-hidden="true">
            <span className="portfolio-title-outline">{title}</span>
            {[0, 1, 2].map(index => (
              <span className="portfolio-title-slice" key={index} style={{ clipPath: `inset(${index * 33.333}% 0 ${(2 - index) * 33.333}% 0)` }}>{title}</span>
            ))}
          </span>
          <span className="portfolio-title-subtitle" aria-hidden="true">{subtitle}</span>
        </h1>
        <p className="opening-description">{description}</p>
        <a className="opening-link" href={href}>{linkLabel} <span aria-hidden="true" /></a>
      </div>
      <div className="portfolio-hero-scene">
        <div className="portfolio-hero-depth">
          <StudioPortals prefix="portfolio" />
          {children}
        </div>
      </div>
      <nav className="portfolio-hero-footer" aria-label="Sezioni della pagina">
        <StudioProgress prefix="portfolio" />
        <a href={`#${theme}-destinatari`}>Per chi <span aria-hidden="true">↓</span></a>
        <a href={href}>Dashboard <span aria-hidden="true">↓</span></a>
        <a href={thirdLink.href}>{thirdLink.label} <span aria-hidden="true">↓</span></a>
      </nav>
    </section>
  );
}

PortfolioHero.propTypes = {
  theme: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  href: PropTypes.string.isRequired,
  linkLabel: PropTypes.string.isRequired,
  thirdLink: PropTypes.shape({ href: PropTypes.string.isRequired, label: PropTypes.string.isRequired }).isRequired,
  children: PropTypes.node.isRequired,
};

const catalogSteps = [
  {
    label: "Acquisizione",
    title: "Dal frontespizio",
    fields: [["Titolo", "I promessi sposi"], ["Autore", "Alessandro Manzoni"], ["Fonte", "Frontespizio"]],
  },
  {
    label: "Riscontro",
    title: "Confronto bibliografico",
    fields: [["Catalogo", "SBN"], ["Protocollo", "Z39.50"], ["Controllo", "Autore, titolo ed edizione"]],
  },
  {
    label: "Scheda",
    title: "Record da revisionare",
    fields: [["100", "Manzoni, Alessandro"], ["245", "I promessi sposi"], ["Stato", "Da verificare"]],
  },
];

export function CatalogOpening() {
  const [step, setStep] = useState(0);
  const record = catalogSteps[step];

  return (
    <PortfolioHero theme="catalog" title="Catalogazione." label="Kairos Archive / Metadati bibliografici"
      subtitle="Dal frontespizio alla scheda."
      description="Acquisisci i dati, confronta i riscontri bibliografici e organizza inventari e collocazioni."
      href="#kairos-pannello" linkLabel="Esplora la dashboard" thirdLink={{ href: "#catalog-tecnologia", label: "Tecnologia" }}>
      <div className="catalog-lab" data-step={step} data-opening-pointer>
        <div className="catalog-source" aria-hidden="true">
          <div className="catalog-source-grid" />
          <div className="catalog-paper">
            <span className="catalog-paper-author">Alessandro Manzoni</span>
            <strong>I promessi<br />sposi</strong>
            <span className="catalog-paper-rule" />
            <span>Storia milanese</span>
          </div>
          <div className="catalog-scan" key={step} />
          <div className="catalog-scroll-beam" />
          <span className="catalog-source-label">Frontespizio</span>
        </div>
        <div className="catalog-signal" aria-hidden="true"><i /><i /><i /></div>
        <div className="catalog-record">
          <div className="catalog-record-header">
            <span>Esempio di catalogazione</span>
            <span aria-hidden="true">0{step + 1} / 03</span>
          </div>
          <div className="catalog-record-content" role="status" aria-atomic="true">
            <div key={step}>
              <h2>{record.title}</h2>
              <dl>
                {record.fields.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="catalog-record-controls" role="group" aria-label="Fasi della catalogazione">
            {catalogSteps.map(({ label }, index) => (
              <button type="button" key={label} aria-pressed={step === index} onClick={() => setStep(index)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </PortfolioHero>
  );
}

export function MuseumOpening() {
  const [detail, setDetail] = useState(false);

  return (
    <PortfolioHero theme="museum" title="Musei." label="Kairos Archive / Collezioni ecclesiastiche e statali"
      subtitle="L’opera e il suo contesto."
      description="Una scheda collega l’opera alla sede, ai prestiti, alla documentazione e alla sua storia conservativa."
      href="#musei-pannello" linkLabel="Esplora il pannello museale" thirdLink={{ href: "#rete-museale", label: "Rete museale" }}>
      <figure className="museum-opening-work" data-detail={detail}>
        <div className="museum-frame" data-opening-pointer>
          <div className="museum-exhibit">
            <img src="/img/portfolio/ritratto-romano.webp" width="719" height="893" fetchPriority="high" alt="Testa in marmo di un nobile romano con capelli ricci e barba" />
          </div>
          <div className="museum-spotlight" aria-hidden="true" />
          <div className="museum-aperture" aria-hidden="true"><i /><i /><i /></div>
        </div>
        <figcaption>
          <div>
            <span>Ritratto romano in marmo · 175–200 d.C.</span>
            <a href="https://www.clevelandart.org/art/1952.260" target="_blank" rel="noreferrer">The Cleveland Museum of Art</a>
          </div>
          <button type="button" className="museum-detail" aria-pressed={detail} onClick={() => setDetail(!detail)}>
            <span aria-hidden="true">{detail ? '−' : '+'}</span> Dettaglio opera
          </button>
        </figcaption>
      </figure>
    </PortfolioHero>
  );
}

const libraryPages = [
  {
    label: "Per le biblioteche",
    title: "Dallo scaffale al catalogo.",
    description: "Organizza le raccolte, gestisci i prestiti e tieni traccia delle collocazioni.",
    link: "Esplora il gestionale",
    href: "#musei-pannello",
  },
  {
    label: "Per chi legge",
    title: "Dal catalogo alle persone.",
    description: "Cerca un libro, scopri nuove letture e consulta le scadenze dei tuoi prestiti.",
    link: "Esplora il portale lettori",
    href: "#kairos-library-lettori",
  },
];

export function LibraryOpening() {
  const [activePage, setActivePage] = useState(0);
  const content = libraryPages[activePage];

  return (
    <PortfolioHero theme="library" title="Biblioteche" label="Kairos Archive / Kairos Library"
      subtitle="Raccolte, catalogo e lettori."
      description="Organizza le raccolte, gestisci i prestiti e metti il catalogo a disposizione di chi legge."
      href="#musei-pannello" linkLabel="Scopri il gestionale" thirdLink={{ href: "#kairos-library-lettori", label: "Portale lettori" }}>
      <div className="library-opening-spread" data-opening-pointer>
        <div className="library-opening-copy">
          <div className="library-page-content">
            <div className="library-page-leaf" key={activePage}>
              <h2 className="library-opening-subtitle">{content.title}</h2>
              <p className="opening-description">{content.description}</p>
            </div>
            <a className="opening-link" href={content.href}>{content.link} <span aria-hidden="true" /></a>
          </div>
          <div className="library-opening-links" role="group" aria-label="Interfacce per biblioteche">
            {libraryPages.map(({ label }, index) => (
              <button type="button" key={label} aria-pressed={activePage === index} onClick={() => setActivePage(index)}>{label}</button>
            ))}
          </div>
        </div>
        <figure className="library-opening-photo">
          <img src="/img/portfolio/biblioteca-venezia.webp" width="867" height="1300" fetchPriority="high" alt="Scaffali di libri in una biblioteca a Venezia" />
          <div className="library-scroll-leaves" aria-hidden="true"><i /><i /><i /></div>
          <figcaption><a href="https://www.pexels.com/photo/books-on-shelves-in-corner-in-library-4124868/" target="_blank" rel="noreferrer">Foto di Christian Naccarato</a></figcaption>
        </figure>
      </div>
    </PortfolioHero>
  );
}
