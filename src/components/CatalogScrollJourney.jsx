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

const acts = [
  { n: "01", label: "LA MATERIA", lines: ["OGNI PAGINA.", "UNA STORIA."], copy: "Il patrimonio nasce dalla materia. Carta, inchiostro, incisioni: ogni esemplare racconta una storia unica." },
  { n: "02", label: "DIGITALIZZAZIONE", lines: ["LA LUCE", "RIVELA."], copy: "L'acquisizione digitale conserva l'immagine del documento. OCR e riconoscimento assistito aiutano a estrarre le informazioni." },
  { n: "03", label: "CATALOGAZIONE", lines: ["IL TESTO", "DIVENTA DATO."], copy: "Autore, titolo ed edizione diventano metadati. I riscontri SBN tramite Z39.50 accompagnano il controllo del catalogatore." },
  { n: "04", label: "CONSERVAZIONE", lines: ["LA MEMORIA", "CONTINUA."], copy: "Record bibliografico e originale digitale restano collegati all'identità dell'esemplare. La conoscenza diventa ricercabile." },
];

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
      root.dataset.journeyActive = "true";

      gsap.set(chapters, { autoAlpha: 0 });
      gsap.set(chapters.flatMap(ch => Array.from(ch.querySelectorAll(".cj-line>span"))), { yPercent: -105 });
      gsap.set([scan, trace, metadata], { autoAlpha: 0 });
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
          end: () => "+=" + Math.round(stage.offsetHeight * (mobile() ? 4.6 : 5.9)),
          scrub: .95,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 3,
          onUpdate: self => {
            if (self.progress > .015 && intro.progress() < 1) intro.progress(1).pause();
          },
        },
      });

      // The same photographed print remains in the frame. Only the camera,
      // light, surface and editorial overlays change, in both scroll directions.
      timeline.to(q(".cj-progress i"), { scaleX: 1, duration: 1 }, 0)
        .to(hero, { autoAlpha: 0, y: -25, duration: .07, ease: "sine.inOut" }, .045)
        .to(camera, { xPercent: () => mobile() ? 0 : -7, scale: () => mobile() ? 1.06 : 1.22, duration: .18, ease: "sine.inOut" }, .02)
        .to(book, { rotateX: 2, rotateY: -8, rotateZ: -3, duration: .16, ease: "sine.inOut" }, .03)
        .to(artwork, { scale: 1.08, duration: .15, ease: "sine.inOut" }, .05)
        .to(q(".cj-ambient-photo"), { opacity: .10, scale: 1.17, duration: .34 }, .03);

      const entrances = [.105, .29, .51, .77];
      entrances.forEach((start, index) => {
        const act = chapters[index];
        const words = act.querySelectorAll(".cj-line>span");
        timeline.to(act, { autoAlpha: 1, duration: .018 }, start)
          .to(words, { yPercent: 0, duration: .047, stagger: .009, ease: "power3.out" }, start)
          .fromTo(act.querySelectorAll("small,p"), { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: .04, stagger: .006, ease: "power2.out" }, start + .015);
        if (index < entrances.length - 1) {
          timeline.to(act, { autoAlpha: 0, y: -18, duration: .045, ease: "sine.inOut" }, entrances[index + 1] - .05);
        }
      });

      // Warm engraving -> blue optical acquisition -> violet metadata ->
      // emerald preservation. Cross-fade light instead of flashing backgrounds.
      timeline.to(layers[1], { opacity: 1, duration: .13, ease: "sine.inOut" }, .235)
        .to(layers[0], { opacity: .15, duration: .13 }, .235)
        .to(camera, { scale: () => mobile() ? 1.08 : 1.32, xPercent: () => mobile() ? 0 : -5, duration: .13, ease: "sine.inOut" }, .25)
        .to(book, { rotateY: 0, rotateX: 0, rotateZ: 0, duration: .13, ease: "sine.inOut" }, .25)
        .to(artwork, { scale: 1.02, duration: .13, ease: "sine.inOut" }, .25)
        .to(scan, { autoAlpha: 1, duration: .025 }, .31)
        .fromTo(scan, { "--scan-y": "0%" }, { "--scan-y": "100%", duration: .15, ease: "sine.inOut" }, .32)
        .to(trace, { autoAlpha: 1, duration: .065 }, .37)
        .to(scan, { autoAlpha: 0, duration: .035 }, .46)
        .to(layers[2], { opacity: 1, duration: .13, ease: "sine.inOut" }, .465)
        .to(layers[1], { opacity: .12, duration: .13 }, .465)
        .to(camera, { xPercent: () => mobile() ? -22 : -24, scale: () => mobile() ? .82 : .88, duration: .16, ease: "sine.inOut" }, .48)
        .to(book, { rotateX: 8, rotateY: 20, rotateZ: -5, duration: .15, ease: "sine.inOut" }, .48)
        .to(trace, { autoAlpha: 0, duration: .065 }, .54)
        .to(metadata, { autoAlpha: 1, duration: .045 }, .56)
        .to(metadataRows, { y: 0, opacity: 1, duration: .055, stagger: .018, ease: "power3.out" }, .57)
        .to(layers[3], { opacity: 1, duration: .15, ease: "sine.inOut" }, .72)
        .to(layers[2], { opacity: .12, duration: .15 }, .72)
        .to(metadata, { autoAlpha: 0, duration: .06, ease: "sine.inOut" }, .755)
        .to(camera, { xPercent: () => mobile() ? 0 : -3, scale: () => mobile() ? 1.03 : 1.15, duration: .17, ease: "sine.inOut" }, .74)
        .to(book, { rotateX: 5, rotateY: -13, rotateZ: -3, duration: .16, ease: "sine.inOut" }, .74)
        .to(q(".cj-final-orbit"), { opacity: .7, scale: 1, duration: .14, ease: "sine.inOut" }, .79)
        .to(q(".cj-exit"), { opacity: 1, duration: .055, ease: "sine.inOut" }, .945)
        .to([chapters[3], source, stageFooter], { autoAlpha: 0, duration: .055, ease: "sine.inOut" }, .945);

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
        <div className="cj-lens" aria-hidden="true" />
        <div className="cj-grain" aria-hidden="true" />
        <div className="cj-final-orbit" aria-hidden="true" />
        <div className="cj-top"><span>OXO STUDIO / KAIROS ARCHIVE</span><span>HERITAGE IN MOTION / 01—04</span></div>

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
            <p data-cj-enter className="cj-description">Catalogazione bibliografica e digitalizzazione. Una nuova prospettiva sulla conoscenza.</p>
            <a data-cj-enter className="cj-link" href="#kairos-pannello">Esplora la dashboard <span aria-hidden="true">↘</span></a>
          </div>
        </div>

        <div className="cj-acts" aria-hidden="true">{acts.map(act => <EditorialAct key={act.n} act={act} />)}</div>
        <div className="cj-metadata" aria-hidden="true">
          <p>RECORD DIMOSTRATIVO / MARC 21</p>
          <ol>
            <li><span>100</span><b>Manzoni,<br />Alessandro</b></li>
            <li><span>245</span><b>I promessi sposi</b></li>
            <li><span>264</span><b>Milano, 1840</b></li>
          </ol>
          <div className="cj-record-state">SBN / Z39.50<br /><small>Edizione da verificare · Revisione professionale</small></div>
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
