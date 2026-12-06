import { useState } from "react";
import "./portfolio-openings.css";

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
    <section className="portfolio-opening catalog-opening" aria-labelledby="catalog-opening-title">
      <div className="catalog-opening-copy portfolio-opening-reveal">
        <p className="opening-label">Kairos Archive / Metadati bibliografici</p>
        <h1 id="catalog-opening-title">Catalogazione<span>.</span></h1>
        <p className="opening-description">
          Dal frontespizio alla scheda verificata. Acquisisci i dati, confronta i riscontri bibliografici e organizza inventari e collocazioni.
        </p>
        <a className="opening-link" href="#kairos-pannello">Esplora la dashboard <span aria-hidden="true" /></a>
      </div>
      <div className="catalog-record portfolio-opening-reveal">
        <div className="catalog-record-header">
          <span>Esempio di catalogazione</span>
          <span aria-hidden="true">[ 0{step + 1} / 03 ]</span>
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
    </section>
  );
}

export function MuseumOpening() {
  return (
    <section className="portfolio-opening museum-opening" aria-labelledby="museum-opening-title">
      <figure className="museum-opening-work">
        <img src="/img/portfolio/ritratto-romano.webp" width="719" height="893" fetchPriority="high" alt="Testa in marmo di un nobile romano con capelli ricci e barba" />
        <figcaption>
          <span>Ritratto romano in marmo · 175–200 d.C.</span>
          <a href="https://www.clevelandart.org/art/1952.260" target="_blank" rel="noreferrer">The Cleveland Museum of Art</a>
        </figcaption>
      </figure>
      <div className="museum-opening-copy portfolio-opening-reveal">
        <p className="opening-label">Collezioni ecclesiastiche e statali</p>
        <h1 id="museum-opening-title">Musei<span>.</span></h1>
        <p className="opening-description">
          Una scheda racconta l’opera. Kairos Archive la collega alla sede, ai prestiti, alla documentazione e alla sua storia conservativa.
        </p>
        <a className="opening-link" href="#musei-pannello">Esplora il pannello museale <span aria-hidden="true" /></a>
      </div>
    </section>
  );
}

export function LibraryOpening() {
  return (
    <section className="portfolio-opening library-opening" aria-labelledby="library-opening-title">
      <div className="library-opening-spread">
        <div className="library-opening-copy portfolio-opening-reveal">
          <p className="opening-label">Kairos Archive / Kairos Library</p>
          <h1 id="library-opening-title">Biblioteche</h1>
          <p className="library-opening-subtitle">Dallo scaffale<br />alle persone.</p>
          <p className="opening-description">
            Organizza le raccolte, gestisci i prestiti e metti il catalogo a disposizione di chi legge.
          </p>
          <nav className="library-opening-links" aria-label="Interfacce per biblioteche">
            <a className="opening-link" href="#musei-pannello">Gestionale <span aria-hidden="true" /></a>
            <a className="opening-link" href="#kairos-library-lettori">Portale lettori <span aria-hidden="true" /></a>
          </nav>
        </div>
        <figure className="library-opening-photo">
          <img src="/img/portfolio/biblioteca-venezia.webp" width="867" height="1300" fetchPriority="high" alt="Scaffali di libri in una biblioteca a Venezia" />
          <figcaption><a href="https://www.pexels.com/photo/books-on-shelves-in-corner-in-library-4124868/" target="_blank" rel="noreferrer">Foto di Christian Naccarato</a></figcaption>
        </figure>
      </div>
    </section>
  );
}
