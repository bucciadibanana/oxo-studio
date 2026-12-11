import { useLayoutEffect, useRef } from "react";
import PropTypes from "prop-types";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./catalog-scroll-journey.css";

gsap.registerPlugin(ScrollTrigger);

const ARTWORK = {
  url: "https://upload.wikimedia.org/wikipedia/commons/c/cc/I_promessi_sposi-008.jpg",
  source: "https://commons.wikimedia.org/wiki/File:I_promessi_sposi-008.jpg",
  credit: "Francesco Gonin · I promessi sposi, 1840 · Antiporta illustrata · Pubblico dominio",
};

const VINYL = {
  cover: "https://upload.wikimedia.org/wikipedia/commons/4/46/Idioblast_-_John_Fekner_City_Squad.jpg",
  coverSource: "https://commons.wikimedia.org/wiki/File:Idioblast_-_John_Fekner_City_Squad.jpg",
  sleeve: "https://upload.wikimedia.org/wikipedia/commons/d/d4/LP_Sleeve.jpg",
  sleeveSource: "https://commons.wikimedia.org/wiki/File:LP_Sleeve.jpg",
  license: "https://creativecommons.org/licenses/by-sa/3.0/",
};

const acts = [
  { n: "01", label: "IL PATRIMONIO", lines: ["OGNI PAGINA.", "UNA STORIA."], copy: "Libri, documenti, registri e collezioni musicali: trasformiamo il patrimonio fisico in informazioni digitali strutturate." },
  { n: "02", label: "DIGITALIZZAZIONE / FRONTESPIZI", lines: ["LA LUCE", "RIVELA."], copy: "Acquisizione delle immagini, lettura del frontespizio e OCR assistito: titolo, autore, editore e anno emergono dal documento, pronti per il controllo." },
  { n: "03", label: "SCHEDE BIBLIOGRAFICHE", lines: ["IL TESTO", "DIVENTA DATO."], copy: "Generazione e normalizzazione delle schede, confronto SBN via Z39.50, verifica dell'edizione e revisione del catalogatore. I dati mancanti restano da verificare." },
  { n: "04", label: "INVENTARI / TOPOGRAFIA", lines: ["OGNI LIBRO.", "AL SUO POSTO."], copy: "Da registri ed elenchi topografici a schede ricercabili: collocazione, numero d'ingresso, consistenza e riscontro bibliografico, con verifica delle corrispondenze." },
  { n: "05", label: "MEDIATECA / VINILI", lines: ["IL SUONO", "HA UNA STORIA."], copy: "Dalle immagini della copertina, del retro e delle etichette: artista, titolo, etichetta discografica, numero di catalogo, formato e anno. Il confronto Discogs supporta l'identificazione della specifica edizione." },
  { n: "06", label: "REVISIONE / ARCHIVIO", lines: ["LA MEMORIA", "CONTINUA."], copy: "Schede, immagini e inventari organizzati per la ricerca. Il professionista verifica i dati, approva le schede e gestisce i riscontri e le localizzazioni." },
];

function BibliographicRecord() {
  const fields = [
    ["100", "Autore", "Manzoni, Alessandro"],
    ["245", "Titolo", "I promessi sposi : storia milanese del secolo XVII"],
    ["264", "Pubblicazione", "Milano : Tip. Guglielmini e Redaelli, 1840"],
    ["300", "Descrizione fisica", "Da verificare sull'esemplare"],
  ];
  return <div className="cj-metadata" aria-hidden="true">
    <p>SCHEDA BIBLIOGRAFICA / ESEMPIO MARC 21</p>
    <ol>{fields.map(([code,label,value]) => <li key={code}><span>{code}</span><div><small>{label}</small><b>{value}</b></div></li>)}</ol>
    <div className="cj-record-state">SBN / Z39.50<br /><small>Riscontro da verificare · Revisione professionale</small></div>
  </div>;
}

function TopographicVisual() {
  const rows = [
    ["A.01.01", "I promessi sposi", "Manzoni, A."],
    ["A.01.02", "I Malavoglia", "Verga, G."],
    ["A.01.03", "Le avventure di Pinocchio", "Collodi, C."],
    ["A.01.04", "Cuore", "De Amicis, E."],
  ];
  return <div className="cj-topography cj-object-scene" aria-hidden="true">
    <div className="cj-register-shadow" />
    <div className="cj-register">
      <div className="cj-register-head"><span>REGISTRO TOPOGRAFICO</span><small>SIMULAZIONE / 01</small></div>
      <div className="cj-register-columns"><span>COLLOCAZIONE</span><span>TITOLO</span><span>AUTORE</span></div>
      {rows.map(([loc,t,a]) => <div key={loc} className="cj-register-row"><b>{loc}</b><span>{t}</span><span>{a}</span></div>)}
      <div className="cj-register-foot">ESEMPIO DI ELENCO · COLLOCAZIONI FITTIZIE</div>
      <i className="cj-register-beam" />
    </div>
    <div className="cj-topography-output"><small>ELABORAZIONE / ESEMPIO</small><span>Inventario</span><strong>A.01.01</strong><p>Collocazione normalizzata<br/>Riscontro da verificare</p></div>
  </div>;
}

function VinylVisual() {
  return <div className="cj-vinyl-scene cj-object-scene" aria-hidden="true">
    <div className="cj-vinyl-object">
      <div className="cj-vinyl-disc"><div className="cj-vinyl-reflection"/><div className="cj-vinyl-centre"><span>OXO</span><small>DEMO</small><i /></div></div>
      <figure className="cj-vinyl-cover">
        <img src={VINYL.cover} width="1121" height="980" loading="eager" alt="" referrerPolicy="no-referrer" onError={e => {e.currentTarget.parentElement.dataset.asset="unavailable";}} />
        <span className="cj-vinyl-cover-fallback">COPERTINA / IDIOBLAST<br/><small>Immagine non disponibile</small></span>
        <i className="cj-vinyl-scan" />
      </figure>
      <figure className="cj-vinyl-sleeve">
        <img src={VINYL.sleeve} width="1118" height="1000" loading="eager" alt="" referrerPolicy="no-referrer" onError={e => {e.currentTarget.parentElement.dataset.asset="unavailable";}} />
        <span>ETICHETTA / ALTRO ESEMPLARE</span>
      </figure>
    </div>
    <div className="cj-vinyl-output">
      <p>RECORD MUSICALE / ESEMPIO</p>
      <dl>
        <div><dt>Artista</dt><dd>John Fekner City Squad</dd></div>
        <div><dt>Titolo</dt><dd>Idioblast</dd></div>
        <div><dt>Etichetta</dt><dd>Gridlock Records</dd></div>
        <div><dt>Catalogo</dt><dd>VG 10541/42</dd></div>
        <div><dt>Formato / anno</dt><dd>33⅓ giri / 1984</dd></div>
      </dl>
      <small>DISCOGS / RISCONTRO DA VERIFICARE</small>
    </div>
  </div>;
}

function EditorialAct({ act }) {
  return (
    <div className="cj-act">
      <small><span>{act.n}</span> / {act.label}</small>
      <h2>{act.lines.map(line => <span className="cj-line" key={line}><span>{line}</span></span>)}</h2>
      <p>{act.copy}</p>
    </div>
  );
}
EditorialAct.propTypes = { act: PropTypes.object.isRequired };

export default function CatalogScrollJourney({ title }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const root = ref.current;
    const stage = root.querySelector(".cj-stage");
    const q = selector => root.querySelector(selector);
    const all = selector => Array.from(root.querySelectorAll(selector));
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference) and (min-height: 620px)", () => {
      const mobile = () => window.matchMedia("(max-width: 767px)").matches;
      const book = q(".cj-book");
      const artwork = q(".cj-artwork");
      const camera = q(".cj-camera");
      const scan = q(".cj-scan");
      const trace = q(".cj-trace");
      const layers = all(".cj-light");
      const chapters = all(".cj-act");
      const hero = q(".cj-hero");
      const letters = all(".cj-hero h1 [data-oxo-letter]");
      const metadata = q(".cj-metadata");
      const metadataRows = all(".cj-metadata li");
      const source = q(".cj-source");
      const stageFooter = q(".cj-bottom");
      const topography = q(".cj-topography");
      const vinyl = q(".cj-vinyl-scene");
      const vinylDisc = q(".cj-vinyl-disc");
      const vinylSleeve = q(".cj-vinyl-sleeve");
      const vinylOutput = q(".cj-vinyl-output");
      const vinylRows = all(".cj-vinyl-output dl>div");
      const registerRows = all(".cj-register-row");
      const topoOutput = q(".cj-topography-output");
      const vinylCredits = q(".cj-vinyl-credits");
      const vinylCover = q(".cj-vinyl-cover");
      const vinylScan = q(".cj-vinyl-scan");
      root.dataset.journeyActive = "true";

      gsap.set(chapters, { autoAlpha: 0 });
      gsap.set(chapters.flatMap(ch => Array.from(ch.querySelectorAll(".cj-line>span"))), { yPercent: -105 });
      gsap.set([scan, trace, metadata, topography, vinyl, vinylSleeve, vinylOutput, vinylCredits, topoOutput, vinylScan], { autoAlpha: 0 });
      gsap.set(vinylDisc, { xPercent: -34, rotate: -22 });
      gsap.set(vinylCover, { rotateY: -18, rotateZ: -7 });
      gsap.set(vinylRows, { y: -10, opacity: 0 });
      gsap.set(registerRows, { opacity: .48 });
      gsap.set(metadataRows, { y: -16, opacity: 0 });
      gsap.set(layers.slice(1), { opacity: 0 });
      gsap.set(book, { rotateX: 12, rotateY: -24, rotateZ: -8, scale: .96 });
      gsap.set(camera, { xPercent: 0, yPercent: 0, scale: 1 });
      gsap.set(artwork, { scale: 1.02 });
      gsap.set(q(".cj-progress i"), { scaleX: 0 });

      const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
      intro.fromTo(letters, { yPercent: -125, rotateX: 75, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.15, stagger: { amount: .32 } }, 0)
        .fromTo(hero.querySelectorAll("[data-cj-enter]"), { y: -28, opacity: 0 }, { y: 0, opacity: 1, duration: .85, stagger: .09 }, .28)
        .fromTo(q(".cj-book-light"), { opacity: 0 }, { opacity: 1, duration: 1.45 }, .1);

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "oxo-catalog-editorial",
          trigger: root,
          pin: stage,
          start: "top top",
          end: () => "+=" + Math.round(stage.offsetHeight * (mobile() ? 7.1 : 8.6)),
          scrub: .95,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 3,
          onUpdate: self => {
            if (self.progress > .015 && intro.progress() < 1) intro.progress(1).pause();
          },
        },
      });

      // One scroll timeline. The original book stays visible for the first
      // three chapters, then the register and the vinyl take over its depth plane.
      timeline.to(q(".cj-progress i"), { scaleX: 1, duration: 1 }, 0)
        .to(hero, { autoAlpha: 0, y: -25, duration: .055, ease: "sine.inOut" }, .025)
        .to(camera, { xPercent: () => mobile() ? 0 : -5, scale: () => mobile() ? 1.04 : 1.18, duration: .12, ease: "sine.inOut" }, .02)
        .to(book, { rotateX: 2, rotateY: -8, rotateZ: -3, duration: .12, ease: "sine.inOut" }, .025)
        .to(artwork, { scale: 1.08, duration: .11, ease: "sine.inOut" }, .04)
        .to(q(".cj-ambient-photo"), { opacity: .10, scale: 1.17, duration: .24 }, .03);

      const entrances = [.075, .205, .35, .50, .65, .845];
      entrances.forEach((start, index) => {
        const act = chapters[index];
        const words = act.querySelectorAll(".cj-line>span");
        timeline.to(act, { autoAlpha: 1, duration: .018 }, start)
          .to(words, { yPercent: 0, duration: .032, stagger: .009, ease: "power3.out" }, start)
          .fromTo(act.querySelectorAll("small,p"), { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: .03, stagger: .005, ease: "power2.out" }, start + .01);
        if (index < entrances.length - 1) {
          timeline.to(act, { autoAlpha: 0, y: -16, duration: .032, ease: "sine.inOut" }, entrances[index + 1] - .033);
        }
      });

      // Frontispiece and OCR.
      timeline.to(layers[1], { opacity: 1, duration: .085, ease: "sine.inOut" }, .175)
        .to(layers[0], { opacity: .15, duration: .085 }, .175)
        .to(camera, { scale: () => mobile() ? 1.07 : 1.24, xPercent: () => mobile() ? 0 : -5, duration: .085, ease: "sine.inOut" }, .18)
        .to(book, { rotateY: 0, rotateX: 0, rotateZ: 0, duration: .085, ease: "sine.inOut" }, .18)
        .to(artwork, { scale: 1.02, duration: .085, ease: "sine.inOut" }, .18)
        .to(scan, { autoAlpha: 1, duration: .018 }, .215)
        .fromTo(scan, { "--scan-y": "0%" }, { "--scan-y": "100%", duration: .095, ease: "sine.inOut" }, .23)
        .to(trace, { autoAlpha: 1, duration: .04 }, .27)
        .to(scan, { autoAlpha: 0, duration: .025 }, .325)
        .to(layers[2], { opacity: 1, duration: .085, ease: "sine.inOut" }, .325)
        .to(layers[1], { opacity: .12, duration: .085 }, .325)
        .to(camera, { xPercent: () => mobile() ? -22 : -25, scale: () => mobile() ? .76 : .86, duration: .10, ease: "sine.inOut" }, .33)
        .to(book, { rotateX: 8, rotateY: 20, rotateZ: -5, duration: .095, ease: "sine.inOut" }, .33)
        .to(trace, { autoAlpha: 0, duration: .04 }, .36)
        .to(metadata, { autoAlpha: 1, duration: .028 }, .38)
        .to(metadataRows, { y: 0, opacity: 1, duration: .045, stagger: .012, ease: "power3.out" }, .39);

      // Register / structured topography. The paper slides into the foreground
      // and the selected row separates visually from the source register.
      timeline.to([metadata, camera, source], { autoAlpha: 0, duration: .05, ease: "sine.inOut" }, .47)
        .to(layers[4], { opacity: 1, duration: .10, ease: "sine.inOut" }, .47)
        .to(layers[2], { opacity: .08, duration: .10 }, .47)
        .fromTo(topography, { autoAlpha: 0, y: 36, scale: .88, rotateY: -12 }, { autoAlpha: 1, y: 0, scale: 1, rotateY: 0, duration: .075, ease: "power2.out" }, .49)
        .fromTo(q(".cj-register-beam"), { top: "17%", opacity: .9 }, { top: "85%", opacity: .9, duration: .095 }, .51)
        .to(registerRows, { opacity: 1, duration: .035, stagger: .008 }, .52)
        .to(q(".cj-register-beam"), { opacity: 0, duration: .022 }, .605)
        .to(topoOutput, { autoAlpha: 1, duration: .04 }, .56)
        .to(topography, { autoAlpha: 0, y: -28, scale: .90, duration: .05, ease: "sine.inOut" }, .625);

      // Vinyl. An actual album cover, a clearly demonstrative disc, and a
      // separate photographed sleeve/label. Metadata is an illustrative record.
      timeline.to(layers[5], { opacity: 1, duration: .105, ease: "sine.inOut" }, .625)
        .to(layers[4], { opacity: .08, duration: .105 }, .625)
        .fromTo(vinyl, { autoAlpha: 0, y: 28, scale: .88 }, { autoAlpha: 1, y: 0, scale: 1, duration: .065, ease: "power3.out" }, .64)
        .to(vinylCredits, { autoAlpha: 1, duration: .025 }, .66)
        .to(vinylCover, { rotateY: 6, rotateZ: -5, duration: .11, ease: "sine.inOut" }, .65)
        .to(vinylDisc, { xPercent: 26, rotate: 95, duration: .12, ease: "sine.inOut" }, .67)
        .to(vinylScan, { autoAlpha: 1, duration: .016 }, .68)
        .fromTo(vinylScan, { top: "0%" }, { top: "100%", duration: .09 }, .69)
        .to(vinylScan, { autoAlpha: 0, duration: .02 }, .78)
        .fromTo(vinylSleeve, { y: 14, scale: .82 }, { autoAlpha: 1, y: 0, scale: 1, duration: .045, ease: "power2.out" }, .715)
        .to(vinylOutput, { autoAlpha: 1, duration: .035 }, .695)
        .to(vinylRows, { y: 0, opacity: 1, duration: .04, stagger: .011, ease: "power2.out" }, .71)
        .to([vinyl, vinylCredits], { autoAlpha: 0, duration: .06, ease: "sine.inOut" }, .82);

      // A restrained green finale, back to the original paper.
      timeline.to(layers[3], { opacity: 1, duration: .11, ease: "sine.inOut" }, .815)
        .to(layers[5], { opacity: .10, duration: .11 }, .815)
        .to(camera, { autoAlpha: 1, xPercent: 0, scale: () => mobile() ? 1 : 1.12, duration: .085, ease: "sine.inOut" }, .83)
        .to(book, { rotateX: 5, rotateY: -13, rotateZ: -3, duration: .11, ease: "sine.inOut" }, .83)
        .to(source, { autoAlpha: 1, duration: .04 }, .85)
        .to(q(".cj-final-orbit"), { opacity: .7, scale: 1, duration: .095, ease: "sine.inOut" }, .85)
        .to(q(".cj-exit"), { opacity: 1, duration: .035, ease: "sine.inOut" }, .965)
        .to([chapters[5], source, stageFooter], { autoAlpha: 0, duration: .035, ease: "sine.inOut" }, .965);

      return () => { delete root.dataset.journeyActive; };
    }, root);

    media.add("(prefers-reduced-motion: no-preference) and (min-height: 620px) and (hover: hover) and (pointer: fine)", () => {
      const lens = q(".cj-lens");
      const move = event => {
        const b = stage.getBoundingClientRect();
        lens.style.setProperty("--lens-x", (event.clientX - b.left) + "px");
        lens.style.setProperty("--lens-y", (event.clientY - b.top) + "px");
      };
      stage.addEventListener("pointermove", move, { passive: true });
      return () => {
        stage.removeEventListener("pointermove", move);
        lens.style.removeProperty("--lens-x");
        lens.style.removeProperty("--lens-y");
      };
    }, root);

    return () => media.revert();
  }, []);

  function imageError(event) {
    event.currentTarget.closest(".cj-book").dataset.asset = "unavailable";
  }
  function imageLoaded(event) {
    event.currentTarget.closest(".cj-book").dataset.asset = "ready";
  }

  return (
    <section ref={ref} className="catalog-journey" aria-labelledby="catalog-opening-title">
      <div className="cj-stage">
        <div className="cj-ambient-photo" aria-hidden="true" />
        <div className="cj-light cj-amber" aria-hidden="true" />
        <div className="cj-light cj-blue" aria-hidden="true" />
        <div className="cj-light cj-violet" aria-hidden="true" />
        <div className="cj-light cj-green" aria-hidden="true" />
        <div className="cj-light cj-register-tone" aria-hidden="true" />
        <div className="cj-light cj-vinyl-tone" aria-hidden="true" />
        <div className="cj-lens" aria-hidden="true" />
        <div className="cj-grain" aria-hidden="true" />
        <div className="cj-final-orbit" aria-hidden="true" />
        <div className="cj-top"><span>OXO STUDIO / KAIROS ARCHIVE</span><span>HERITAGE IN MOTION / 01—06</span></div>

        <div className="cj-camera">
          <div className="cj-book" data-asset="loading">
            <div className="cj-book-edge" aria-hidden="true" />
            <div className="cj-book-surface">
              <img className="cj-artwork" src={ARTWORK.url} width="1237" height="1618" alt="Antiporta illustrata di I promessi sposi, Francesco Gonin, edizione del 1840." referrerPolicy="no-referrer" onError={imageError} onLoad={imageLoaded} />
              <span className="cj-unavailable">Riproduzione storica non disponibile</span>
              <div className="cj-book-light" aria-hidden="true" />
              <div className="cj-scan" aria-hidden="true"><div className="cj-scan-rule" /></div>
              <div className="cj-trace" aria-hidden="true"><span>245 / TITOLO</span></div>
            </div>
          </div>
        </div>

        <div className="cj-hero">
          <p data-cj-enter className="cj-kicker">KAIROS ARCHIVE / PATRIMONIO BIBLIOGRAFICO</p>
          <h1 id="catalog-opening-title" aria-label="Catalogazione.">{title}</h1>
          <div className="cj-hero-copy">
            <p data-cj-enter className="cj-subtitle">Dalla materia<br />alla memoria.</p>
            <p data-cj-enter className="cj-description">Catalogazione e digitalizzazione di libri, schede bibliografiche, inventari e collezioni musicali. Dal documento alla conoscenza ricercabile.</p>
            <a data-cj-enter className="cj-link" href="#kairos-pannello">Esplora la dashboard <span aria-hidden="true">↘</span></a>
          </div>
        </div>

        <div className="cj-acts" aria-hidden="true">{acts.map(act => <EditorialAct key={act.n} act={act} />)}</div>
        <BibliographicRecord />
        <TopographicVisual />
        <VinylVisual />
        <div className="cj-vinyl-credits">
          <a href={VINYL.coverSource} target="_blank" rel="noreferrer">John Fekner · Idioblast (1984)</a>
          <span> / </span>
          <a href={VINYL.sleeveSource} target="_blank" rel="noreferrer">J.P.Lon · LP Sleeve (altro esemplare)</a>
          <span> / </span>
          <a href={VINYL.license} target="_blank" rel="noreferrer">CC BY-SA 3.0</a>
          <span> · Disco 3D dimostrativo</span>
        </div>
        <a className="cj-source" href={ARTWORK.source} target="_blank" rel="noreferrer">{ARTWORK.credit} ↗</a>
        <nav className="cj-bottom" aria-label="Sezioni catalogazione">
          <div className="cj-progress" aria-hidden="true"><i /></div>
          <span className="cj-scroll-label">SCORRI PER ESPLORARE ↓</span>
          <a href="#catalog-destinatari">Per chi <span aria-hidden="true">↓</span></a>
          <a href="#kairos-pannello">Dashboard <span aria-hidden="true">↓</span></a>
          <a href="#catalog-tecnologia">Tecnologia <span aria-hidden="true">↓</span></a>
        </nav>
        <div className="cj-exit" aria-hidden="true" />
      </div>
      <div className="cj-static">
        <h2>Dal patrimonio fisico a quello digitale.</h2>
        <ol>{acts.map(act => <li key={act.n}><small>{act.n} / {act.label}</small><h3>{act.lines.join(" ")}</h3><p>{act.copy}</p></li>)}</ol>
      </div>
    </section>
  );
}
CatalogScrollJourney.propTypes = { title: PropTypes.node.isRequired };
