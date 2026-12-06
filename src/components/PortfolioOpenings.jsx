import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./portfolio-openings.css";

gsap.registerPlugin(ScrollTrigger);

function useOpeningMotion() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const opening = ref.current;
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(opening, {
        "--travel": 1,
        ease: "none",
        scrollTrigger: { trigger: opening, start: "top top", end: "bottom top", scrub: 0.65 },
      });
    });

    media.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const target = opening.querySelector("[data-opening-pointer]");
      const move = (event) => {
        const bounds = target.getBoundingClientRect();
        target.style.setProperty("--pointer-x", gsap.utils.clamp(0, 1, (event.clientX - bounds.left) / bounds.width));
        target.style.setProperty("--pointer-y", gsap.utils.clamp(0, 1, (event.clientY - bounds.top) / bounds.height));
      };
      const reset = () => {
        target.style.removeProperty("--pointer-x");
        target.style.removeProperty("--pointer-y");
      };

      target.addEventListener("pointermove", move);
      target.addEventListener("pointerleave", reset);
      return () => {
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerleave", reset);
        reset();
      };
    });

    return () => media.revert();
  }, []);

  return ref;
}

function OpeningBrand() {
  return <Link to="/" className="opening-brand" aria-label="OXO Studio, torna alla homepage">OXO STUDIO<sup>®</sup></Link>;
}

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
  const ref = useOpeningMotion();
  const [step, setStep] = useState(0);
  const record = catalogSteps[step];

  return (
    <section ref={ref} className="portfolio-opening catalog-opening" aria-labelledby="catalog-opening-title">
      <OpeningBrand />
      <div className="catalog-opening-copy portfolio-opening-reveal">
        <p className="opening-label">Kairos Archive / Metadati bibliografici</p>
        <h1 id="catalog-opening-title">Catalogazione<span>.</span></h1>
        <p className="opening-description">
          Dal frontespizio alla scheda verificata. Acquisisci i dati, confronta i riscontri bibliografici e organizza inventari e collocazioni.
        </p>
        <a className="opening-link" href="#kairos-pannello">Esplora la dashboard <span aria-hidden="true" /></a>
      </div>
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
          <span className="catalog-source-label">Frontespizio</span>
        </div>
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
    </section>
  );
}

export function MuseumOpening() {
  const ref = useOpeningMotion();
  const [detail, setDetail] = useState(false);

  return (
    <section ref={ref} className="portfolio-opening museum-opening" aria-labelledby="museum-opening-title">
      <OpeningBrand />
      <div className="museum-opening-copy portfolio-opening-reveal">
        <p className="opening-label">Collezioni ecclesiastiche e statali</p>
        <h1 id="museum-opening-title">Musei<span>.</span></h1>
        <p className="opening-description">
          Una scheda racconta l’opera. Kairos Archive la collega alla sede, ai prestiti, alla documentazione e alla sua storia conservativa.
        </p>
        <a className="opening-link" href="#musei-pannello">Esplora il pannello museale <span aria-hidden="true" /></a>
      </div>
      <figure className="museum-opening-work" data-detail={detail}>
        <div className="museum-frame" data-opening-pointer>
          <div className="museum-exhibit">
            <img src="/img/portfolio/ritratto-romano.webp" width="719" height="893" fetchPriority="high" alt="Testa in marmo di un nobile romano con capelli ricci e barba" />
          </div>
          <div className="museum-spotlight" aria-hidden="true" />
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
    </section>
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
  const ref = useOpeningMotion();
  const [activePage, setActivePage] = useState(0);
  const content = libraryPages[activePage];

  return (
    <section ref={ref} className="portfolio-opening library-opening" aria-labelledby="library-opening-title">
      <OpeningBrand />
      <div className="library-opening-heading portfolio-opening-reveal">
        <p className="opening-label">Kairos Archive / Kairos Library</p>
        <h1 id="library-opening-title">Biblioteche</h1>
      </div>
      <div className="library-opening-spread" data-opening-pointer>
        <div className="library-opening-copy">
          <div className="library-page-content" key={activePage}>
            <h2 className="library-opening-subtitle">{content.title}</h2>
            <p className="opening-description">{content.description}</p>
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
          <figcaption><a href="https://www.pexels.com/photo/books-on-shelves-in-corner-in-library-4124868/" target="_blank" rel="noreferrer">Foto di Christian Naccarato</a></figcaption>
        </figure>
      </div>
    </section>
  );
}
