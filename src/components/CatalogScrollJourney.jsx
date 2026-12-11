import { useLayoutEffect, useRef } from "react";
import PropTypes from "prop-types";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./catalog-scroll-journey.css";

gsap.registerPlugin(ScrollTrigger);

const chapters = [
  { id: "01", name: "ACQUISIZIONE", title: ["LA MATERIA.", "LA MEMORIA."], copy: "Il frontespizio viene acquisito e conservato come immagine di riferimento.", panel: "ORIGINALE DIGITALE", rows: [["01", "Acquisizione del frontespizio"], ["02", "Immagine di riferimento"], ["03", "Controllo della leggibilità"]] },
  { id: "02", name: "DIGITALIZZAZIONE", title: ["DALLA CARTA.", "AL TESTO."], copy: "OCR e riconoscimento assistito estraggono titolo, autore e dati editoriali da verificare.", panel: "ESTRAZIONE / OCR", rows: [["TITOLO", "I promessi sposi"], ["AUTORE", "Alessandro Manzoni"], ["ANNO", "1840 · da verificare"]] },
  { id: "03", name: "RISCONTRO", title: ["OGNI DATO.", "UNA FONTE."], copy: "Il confronto bibliografico tramite Z39.50 aiuta a individuare l'edizione pertinente in SBN.", panel: "CONFRONTO BIBLIOGRAFICO", rows: [["FONTE", "SBN"], ["PROTOCOLLO", "Z39.50"], ["VERIFICA", "Autore / titolo / edizione"]] },
  { id: "04", name: "CATALOGAZIONE", title: ["IL DOCUMENTO.", "DIVENTA RECORD."], copy: "I metadati confluiscono in una scheda strutturata, da controllare e approvare professionalmente.", panel: "RECORD / MARC 21", rows: [["100", "Manzoni, Alessandro"], ["245", "I promessi sposi"], ["264", "Milano, 1840 · da verificare"], ["STATO", "Da revisionare"]] },
  { id: "05", name: "ARCHIVIAZIONE", title: ["LA CONOSCENZA.", "RESTA."], copy: "Originale digitale, record bibliografico, inventario e collocazione rimangono riconducibili allo stesso esemplare.", panel: "PATRIMONIO DIGITALE", rows: [["01", "Originale e metadati"], ["02", "Inventario e collocazione"], ["03", "Revisione del catalogatore"]] },
];

function Frontispiece() {
  return (
    <div className="cj-stack">
      <div className="cj-sheet cj-back-sheet" />
      <div className="cj-sheet cj-middle-sheet" />
      <div className="cj-sheet cj-original">
        <div className="cj-paper-border">
          <span className="cj-paper-small">EDIZIONE DIMOSTRATIVA</span>
          <div className="cj-paper-title">I PROMESSI<br />SPOSI</div>
          <div className="cj-paper-rule" />
          <div className="cj-paper-author">ALESSANDRO<br />MANZONI</div>
          <svg className="cj-paper-emblem" viewBox="0 0 90 50" fill="none">
            <path d="M8 42h74M19 39V19l12-9 13 9v20M44 39V15l12-8 15 8v24M27 39V23h8v16M53 39V19h10v20M11 45h68" stroke="currentColor" strokeWidth="1.1" />
            <path d="M10 10q8-10 15 0M65 6q7-7 14 0M14 31l-4 8M77 27l5 12" stroke="currentColor" strokeWidth=".7" />
          </svg>
          <div className="cj-paper-imprint">MILANO<br />1840</div>
          <div className="cj-paper-small">FACSIMILE ILLUSTRATIVO</div>
          <div className="cj-scan-beam" />
          <div className="cj-ocr-box cj-ocr-title" />
          <div className="cj-ocr-box cj-ocr-author" />
          <div className="cj-ocr-box cj-ocr-date" />
        </div>
      </div>
      <div className="cj-sheet cj-data-layer">
        <div>OCR / TEXT LAYER</div>
        <span>I PROMESSI SPOSI</span><i /><i />
        <span>ALESSANDRO MANZONI</span><i /><i />
        <span>MILANO · 1840</span><i />
      </div>
      <div className="cj-sheet cj-record-layer">
        <div>MARC 21 / RECORD</div>
        <span>100 · AUTORE</span><i />
        <span>245 · TITOLO</span><i />
        <span>264 · PUBBLICAZIONE</span><i />
        <span>REVISIONE</span>
      </div>
    </div>
  );
}

function ChapterPanel({ chapter }) {
  return (
    <div className="cj-panel">
      <header><span>{chapter.panel}</span><span>{chapter.id} / 05</span></header>
      <dl>
        {chapter.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <footer>DEMO · VALIDAZIONE PROFESSIONALE</footer>
    </div>
  );
}
ChapterPanel.propTypes = { chapter: PropTypes.object.isRequired };

export default function CatalogScrollJourney({ children }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const root = ref.current;
    const pin = root.querySelector(".catalog-journey__pin");
    const hero = root.querySelector(".catalog-opening");
    const viewport = root.querySelector(".catalog-journey__viewport");
    const model = hero?.querySelector(".architecture-scene--catalog");
    if (!hero || !model || !pin || !viewport) return undefined;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference) and (min-height: 600px)", () => {
      const q = selector => root.querySelector(selector);
      const all = selector => Array.from(root.querySelectorAll(selector));
      const captions = all(".cj-caption");
      const panels = all(".cj-panel-slot");
      const stack = q(".cj-stack");
      const beam = q(".cj-scan-beam");
      const ocrBoxes = all(".cj-ocr-box");
      const dataLayer = q(".cj-data-layer");
      const recordLayer = q(".cj-record-layer");
      const back = q(".cj-back-sheet");
      const middle = q(".cj-middle-sheet");
      const original = q(".cj-original");
      const mobile = () => window.matchMedia("(max-width: 767px)").matches;
      const heroCopy = hero.querySelectorAll(".portfolio-hero-heading,.portfolio-hero-copy,.portfolio-hero-footer,.catalog-record,.catalog-record-controls,.catalog-rescan");
      const heroProgress = hero.querySelector(".portfolio-progress");
      root.dataset.journeyActive = "true";

      gsap.set(viewport, { autoAlpha: 0 });
      gsap.set(captions, { autoAlpha: 0, y: -18 });
      gsap.set(panels, { autoAlpha: 0, y: -14 });
      gsap.set(stack, { xPercent: -50, yPercent: -50, rotateX: 16, rotateY: -24, rotateZ: -5, scale: .88 });
      gsap.set([dataLayer, recordLayer, ...ocrBoxes, beam], { autoAlpha: 0 });
      gsap.set(back, { x: 5, y: 7, z: -13 });
      gsap.set(middle, { x: 2, y: 3, z: -6 });
      gsap.set(dataLayer, { z: 15 });
      gsap.set(recordLayer, { z: 24 });

      // The pinned wrapper retains the natural height of the opening. On a
      // phone, its lower stage is reached through normal scrolling first.
      const modelBounds = () => {
        const r = model.getBoundingClientRect();
        const scale = Number(gsap.getProperty(model, "scaleX")) || 1;
        return {
          x: r.left + r.width / 2 - (Number(gsap.getProperty(model, "x")) || 0),
          y: r.top + r.height / 2 - (Number(gsap.getProperty(model, "y")) || 0),
          w: r.width / scale,
          h: r.height / scale,
        };
      };
      const target = () => {
        const v = viewport.getBoundingClientRect();
        const m = modelBounds();
        return {
          x: v.left + v.width * .5 - m.x,
          y: v.top + v.height * .52 - m.y,
          scale: Math.max(1.05, Math.min(mobile() ? 1.5 : 2.8, v.width * .75 / Math.max(1,m.w), v.height * .68 / Math.max(1,m.h))),
        };
      };
      const state = { progress: 0 };
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "oxo-catalog-journey",
          trigger: root,
          pin,
          start: () => "top+=" + Math.max(0, pin.offsetHeight - viewport.offsetHeight) + " top",
          end: () => "+=" + Math.round(viewport.offsetHeight * (mobile() ? 5.2 : 6.8)),
          scrub: .8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 3,
        },
      });
      timeline.to(state, {
        progress: 1, duration: 1,
        onUpdate: () => {
          hero.dispatchEvent(new CustomEvent("portfolio:travel", { detail: Math.min(1, state.progress / .19) }));
        },
      }, 0);
      if (heroProgress) timeline.to(heroProgress, { scaleX: 1, duration: .18 }, 0);
      timeline.to(q(".cj-progress i"), { scaleX: 1, duration: .82 }, .18);
      timeline.to(heroCopy, { autoAlpha: 0, y: -16, duration: .075, ease: "sine.inOut" }, .025)
        .to(model, { x: () => target().x, y: () => target().y, scale: () => target().scale, duration: .14, ease: "sine.inOut" }, .025)
        .to(viewport, { autoAlpha: 1, duration: .055, ease: "sine.inOut" }, .145)
        .to(hero, { autoAlpha: 0, duration: .045, ease: "sine.inOut" }, .15);

      const entries = [.18, .34, .50, .66, .82];
      entries.forEach((start, index) => {
        timeline.to(captions[index], { autoAlpha: 1, y: 0, duration: .035, ease: "power2.out" }, start)
          .to(panels[index], { autoAlpha: 1, y: 0, duration: .035, ease: "power2.out" }, start + .035);
        if (index < entries.length - 1) {
          timeline.to(captions[index], { autoAlpha: 0, y: -14, duration: .032 }, entries[index+1] - .032)
            .to(panels[index], { autoAlpha: 0, y: -12, duration: .032 }, entries[index+1] - .032);
        }
      });

      // The same facsimile remains in the scene. The image is scanned,
      // flattened, separated into text and record layers, then reunited.
      timeline.to(stack, { rotateX: 4, rotateY: -9, rotateZ: -2, scale: 1, duration: .14, ease: "sine.inOut" }, .18)
        .to(beam, { autoAlpha: 1, duration: .014 }, .225)
        .fromTo(beam, { top: "7%" }, { top: "92%", duration: .092 }, .232)
        .to(beam, { autoAlpha: 0, duration: .015 }, .324)
        .to(ocrBoxes, { autoAlpha: 1, duration: .035, stagger: .009 }, .33)
        .to(stack, { rotateX: 10, rotateY: -23, rotateZ: -3, duration: .12, ease: "sine.inOut" }, .35)
        .to(dataLayer, { autoAlpha: 1, x: () => mobile() ? 24 : 70, y: -14, z: 55, duration: .09, ease: "sine.inOut" }, .375)
        .to(original, { opacity: .76, duration: .08 }, .39)
        .to(ocrBoxes, { autoAlpha: 0, duration: .03 }, .48)
        .to(dataLayer, { x: () => mobile() ? 16 : 52, y: -22, z: 45, duration: .10, ease: "sine.inOut" }, .50)
        .to(recordLayer, { autoAlpha: 1, x: () => mobile() ? 38 : 105, y: -35, z: 85, duration: .11, ease: "sine.inOut" }, .55)
        .to(stack, { rotateX: 8, rotateY: -31, rotateZ: -5, duration: .13, ease: "sine.inOut" }, .53)
        .to([back, middle], { x: -8, y: 10, stagger: .015, duration: .10 }, .67)
        .to(recordLayer, { x: () => mobile() ? 31 : 86, y: -17, z: 105, duration: .13 }, .66)
        .to(dataLayer, { x: () => mobile() ? -14 : -42, y: 13, z: 35, duration: .11 }, .68)
        .to(stack, { rotateX: 0, rotateY: -13, rotateZ: 0, duration: .13, ease: "sine.inOut" }, .82)
        .to([dataLayer, recordLayer], { x: 8, y: -5, z: 9, duration: .13, stagger: .015, ease: "sine.inOut" }, .82)
        .to([dataLayer, recordLayer], { autoAlpha: 0, duration: .05 }, .94)
        .to(original, { opacity: 1, duration: .10 }, .88)
        .to([back, middle], { x: 4, y: 5, duration: .13, stagger: .012 }, .83)
        .to(q(".cj-final-light"), { autoAlpha: 1, duration: .10, ease: "sine.inOut" }, .87);
      return () => {
        hero.dispatchEvent(new CustomEvent("portfolio:travel", { detail: 0 }));
        delete root.dataset.journeyActive;
      };
    }, root);
    return () => media.revert();
  }, []);

  return (
    <section ref={ref} className="catalog-journey" aria-label="Percorso dalla digitalizzazione alla catalogazione">
      <div className="catalog-journey__pin">
        {children}
        <div className="catalog-journey__viewport" aria-hidden="true">
          <div className="cj-grid" />
          <div className="cj-perspective-floor" />
          <div className="cj-final-light" />
          <div className="cj-top"><span>OXO STUDIO / KAIROS ARCHIVE</span><span>DAL FISICO AL DIGITALE / 01—05</span></div>
          <div className="cj-captions">
            {chapters.map(chapter => <div key={chapter.id} className="cj-caption"><small>{chapter.id} / {chapter.name}</small><h2>{chapter.title[0]}<br />{chapter.title[1]}</h2><p>{chapter.copy}</p></div>)}
          </div>
          <div className="cj-visual">
            <div className="cj-optical-axis" />
            <div className="cj-artifact"><Frontispiece /></div>
            <div className="cj-panels">{chapters.map(chapter => <div className="cj-panel-slot" key={chapter.id}><ChapterPanel chapter={chapter} /></div>)}</div>
            <span className="cj-object-label">FACSIMILE / ESEMPIO DI FLUSSO</span>
          </div>
          <div className="cj-bottom"><div className="cj-progress"><i /></div><span>SCORRI / ASSE Z ↓</span><span>ACQUISIZIONE · METADATI · ARCHIVIO</span></div>
        </div>
      </div>
      <div className="cj-static">
        <p className="cj-eyebrow">01—05 / DAL FISICO AL DIGITALE</p>
        <h2>Dal frontespizio al patrimonio digitale.</h2>
        <ol>{chapters.map(chapter => <li key={chapter.id}><small>{chapter.id} / {chapter.name}</small><h3>{chapter.title.join(" ")}</h3><p>{chapter.copy}</p></li>)}</ol>
      </div>
    </section>
  );
}
CatalogScrollJourney.propTypes = { children: PropTypes.node.isRequired };
