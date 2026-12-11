import { useLayoutEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { StudioProgress } from "./StudioHeroScene.jsx";
import PortfolioDepthScene from "./PortfolioDepthScene.jsx";
import CatalogScrollJourney from "./CatalogScrollJourney.jsx";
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

export function PortfolioSectionTitle({ lines, className = "portfolio-editorial-title ombra2" }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const title = ref.current;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      if (title.closest("[data-museum-handoff], [data-library-handoff]")) return;
      revealLetters(title, { trigger: title, start: "top 84%", once: true });
    });
    return () => media.revert();
  }, []);

  return (
    <h2 ref={ref} className={className} aria-label={lines.join(" ")}>
      {lines.map(line => <TitleLetters text={line} key={line} />)}
    </h2>
  );
}

PortfolioSectionTitle.propTypes = { lines: PropTypes.arrayOf(PropTypes.string).isRequired, className: PropTypes.string };

export function PortfolioSectionField() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const field = ref.current;
    const section = field.closest("section");
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: section, start: "top 95%", end: "center 32%", scrub: 0.65 },
      });
      timeline.fromTo(field, { "--field-travel": 0 }, { "--field-travel": 1 }, 0);
      const paths = field.querySelectorAll("path");
      timeline.fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.15 }, 0);
      timeline.fromTo(field.querySelectorAll(".oxo-section-edge i"), { scaleX: 0 }, { scaleX: 1, duration: 0.45, stagger: 0.08 }, 0);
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
      const letters = opening.querySelectorAll("h1 [data-oxo-letter]");
      const copy = opening.querySelectorAll("[data-opening-copy]");
      const depth = opening.querySelector(".portfolio-hero-depth");
      const progress = opening.querySelector(".portfolio-progress");
      const pin = conditions.wide && !window.location.hash;
      const intro = gsap.timeline({ defaults: { ease: "power4.out" } });

      intro.fromTo(letters, { yPercent: -112, rotateX: 62, opacity: 0 }, {
        yPercent: 0, rotateX: 0, opacity: 1, duration: 0.98, stagger: { amount: 0.29 },
      }, 0);
      intro.fromTo(depth, { y: 28, opacity: 0, scale: 0.965 }, {
        y: 0, opacity: 1, scale: 1, duration: 1.04, clearProps: "transform,opacity",
      }, 0.13);
      intro.fromTo(copy, { y: 14, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.72, stagger: 0.075, clearProps: "transform,opacity",
      }, 0.26);

      if (opening.closest(".museum-z-pinned") && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
      if (opening.closest(".catalog-journey__pin") && window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 600px)").matches) {
        const finishIntro = event => {
          if (event.detail > 0.02 && intro.progress() < 1) intro.progress(1).pause();
        };
        opening.addEventListener("portfolio:travel", finishIntro);
        return () => opening.removeEventListener("portfolio:travel", finishIntro);
      }
      const journey = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate() {
          opening.dispatchEvent(new CustomEvent("portfolio:travel", { detail: this.progress() }));
        },
        scrollTrigger: {
          trigger: opening,
          start: pin ? () => `top+=${Math.max(0, opening.offsetHeight - window.innerHeight)} top` : "top top",
          end: pin ? () => `+=${Math.round(window.innerHeight * 0.48)}` : "bottom top",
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
        .to(opening, { "--scene-motion": 1, duration: 0.9, ease: "power1.inOut" }, 0.06)
        .to(progress, { scaleX: 1, duration: 1 }, 0);
    });

    media.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const target = opening.querySelector("[data-opening-pointer]");
      const link = opening.querySelector(".portfolio-hero-copy .opening-link, .library-page-content .opening-link");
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
      <header className="portfolio-hero-heading">
        <p className="opening-label" data-opening-copy>{label}</p>
        <h1 id={titleId} aria-label={title}><TitleLetters text={title} /></h1>
      </header>
      <div className="portfolio-hero-copy">
        <p className="portfolio-title-subtitle" data-opening-copy>{subtitle}</p>
        <p className="opening-description" data-opening-copy>{description}</p>
        {linkLabel && <a className="opening-link" data-opening-copy href={href}>{linkLabel} <span aria-hidden="true" /></a>}
      </div>
      <div className="portfolio-hero-scene">
        <div className="portfolio-hero-depth">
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
  linkLabel: PropTypes.string,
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
  const [scan, setScan] = useState(0);
  const record = catalogSteps[step];

  function repeatScan() {
    setStep(0);
    setScan((count) => count + 1);
  }

  return (
    <CatalogScrollJourney>
    <PortfolioHero theme="catalog" title="Catalogazione." label="Kairos Archive / Metadati bibliografici"
      subtitle="Dal frontespizio alla scheda."
      description="Acquisisci i dati, confronta i riscontri bibliografici e organizza inventari e collocazioni."
      href="#kairos-pannello" linkLabel="Esplora la dashboard" thirdLink={{ href: "#catalog-tecnologia", label: "Tecnologia" }}>
      <div className="catalog-lab" data-catalog-step={step}>
        <div className="catalog-stage">
          <ArchitectureScene theme="catalog" mode={step / 2} replay={scan} />
          <button type="button" className="catalog-rescan" onClick={repeatScan}>
            <span aria-hidden="true">↻</span> Ripeti scansione
          </button>
        </div>
        <div className="catalog-record">
          <div className="catalog-record-header">Esempio di catalogazione</div>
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
        </div>
        <div className="catalog-record-controls" role="group" aria-label="Fasi della catalogazione">
          {catalogSteps.map(({ label }, index) => (
            <button type="button" key={label} aria-pressed={step === index} onClick={() => setStep(index)}>
              <span aria-hidden="true">0{index + 1}</span> {label}
            </button>
          ))}
        </div>
      </div>
    </PortfolioHero>
    </CatalogScrollJourney>
  );
}

function ArchitectureScene({ theme, mode = 0, replay = 0 }) {
  return (
    <div className={`architecture-scene architecture-scene--${theme}`} data-opening-pointer aria-hidden="true">
      <PortfolioDepthScene theme={theme} mode={mode} replay={replay} />
      <div className="architecture-static"><i /><i /><i /><i /></div>
    </div>
  );
}

ArchitectureScene.propTypes = {
  theme: PropTypes.oneOf(["catalog", "museum", "library"]).isRequired,
  mode: PropTypes.number,
  replay: PropTypes.number,
};

export function MuseumOpening() {
  return (
    <PortfolioHero theme="museum" title="Musei." label="Kairos Archive / Collezioni ecclesiastiche e statali"
      subtitle="L’opera e il suo contesto."
      description="Una scheda collega l’opera alla sede, ai prestiti, alla documentazione e alla sua storia conservativa."
      href="#musei-pannello" linkLabel="Esplora il pannello museale" thirdLink={{ href: "#rete-museale", label: "Rete museale" }}>
      <ArchitectureScene theme="museum" />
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
      description="Un catalogo condiviso tra chi gestisce le raccolte e chi le consulta."
      href="#musei-pannello" thirdLink={{ href: "#kairos-library-lettori", label: "Portale lettori" }}>
      <div className="library-opening-spread">
        <div className="library-opening-copy">
          <div className="library-page-content">
            <div aria-live="polite" aria-atomic="true">
              <div className="library-page-leaf" key={activePage}>
                <h2 className="library-opening-subtitle">{content.title}</h2>
                <p className="opening-description">{content.description}</p>
              </div>
            </div>
            <a className="opening-link" href={content.href}>{content.link} <span aria-hidden="true" /></a>
          </div>
          <div className="library-opening-links" role="group" aria-label="Interfacce per biblioteche">
            {libraryPages.map(({ label }, index) => (
              <button type="button" key={label} aria-pressed={activePage === index} onClick={() => setActivePage(index)}>{label}</button>
            ))}
          </div>
        </div>
        <ArchitectureScene theme="library" mode={activePage} />
      </div>
    </PortfolioHero>
  );
}

export function RestorationOpening() {
  const [mode, setMode] = useState(0);
  const methods = ["UV", "IR", "XRF", "TERMOGRAFIA"];
  return (
    <PortfolioHero theme="restoration" title="Restauro." label="Kairos / Diagnostica e conservazione"
      subtitle="Ogni analisi, una provenienza."
      description="Un ambiente digitale progettato per collegare le evidenze diagnostiche all’opera, alle zone di misura e alla storia conservativa."
      href="#restauro-software" linkLabel="Esplora la dashboard" thirdLink={{ href: "#restauro-tecnologia", label: "Diagnostica" }}>
      <div className="restoration-stage" data-opening-pointer>
        <div className="restoration-object" aria-hidden="true">
          {[0,1,2,3].map(n => <div key={n} className="restoration-layer" style={{"--layer":n}}>
            <svg viewBox="0 0 300 230" fill="none">
              <path d="M56 202V28H244V202Z M66 192V38H234V192Z M82 176Q150 128 218 176M100 166V94Q150 40 200 94V166M150 68V174" stroke="currentColor"/>
              <path d="M83 51H217M83 184H217M75 48V182M225 48V182" stroke="currentColor" strokeDasharray="2 6" opacity=".5"/>
              {[0,1,2,3].map(i=><g key={i}><circle cx={105+i*30} cy={95+(i%2)*45} r={i===mode?11:4} stroke={i===mode?"#35d8ff":"currentColor"}/><path d={`M${100+i*30} ${95+(i%2)*45}h10`} stroke="currentColor"/></g>)}
            </svg>
          </div>)}
          <div className="restoration-scan" style={{"--mode":mode}}/>
        </div>
        <div className="restoration-stage-label"><span>FASCICOLO / MODELLO DIMOSTRATIVO</span><span> ZONA 0{mode+1}</span></div>
        <div className="restoration-controls" role="group" aria-label="Modalità diagnostica illustrativa">
          {methods.map((method,i)=><button type="button" key={method} aria-pressed={mode===i} onClick={()=>setMode(i)}>{method}</button>)}
        </div>
      </div>
    </PortfolioHero>
  );
}
