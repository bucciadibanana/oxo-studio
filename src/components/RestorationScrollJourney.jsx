import { useLayoutEffect, useRef } from "react";
import PropTypes from "prop-types";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./restoration-scroll-journey.css";

gsap.registerPlugin(ScrollTrigger);

const PORTRAIT = "/img/portfolio/ritratto-romano.webp";
const BEFORE_AFTER = "https://upload.wikimedia.org/wikipedia/commons/e/eb/Art_Restoration%2C_Painting_and_Frame_Restoration%2C_before_and_after%2C_Oliver_Brothers_Art_Restoration%2C_Boston.jpg";
const COMPARISON_SOURCE = "https://commons.wikimedia.org/wiki/File:Art_Restoration,_Painting_and_Frame_Restoration,_before_and_after,_Oliver_Brothers_Art_Restoration,_Boston.jpg";
const instruments = {
  scanner: { file: "strumento-3d.jpg", label: "Rilievo a luce strutturata", credit: "Creative Tools", license: "CC BY 2.0", lic: "by/2.0", source: "DAVID_SLS-2_Bild01.jpg" },
  uv: { file: "lampada-uv.jpg", label: "Lampada UV", credit: "Hannes Grobe", license: "CC BY-SA 3.0", lic: "by-sa/3.0", source: "UV-handlamp_hg.jpg" },
  thermal: { file: "termocamera.jpg", label: "Termocamera", credit: "Asurnipal", license: "CC BY-SA 4.0", lic: "by-sa/4.0", source: "Flir_E8-Thermal_imaging_camera-Thermographic_camera-03ASD.jpg" },
  xrf: { file: "analisi-xrf.jpg", label: "Micro-XRF in laboratorio", credit: "RichardMcCoy", license: "CC BY-SA 3.0", lic: "by-sa/3.0", source: "IMA_Conservation_Science_XRF_2.jpg" },
};

const acts = [
  { id: "01", name: "CONOSCERE L'OPERA", title: ["IL TEMPO", "LASCIA TRACCIA."], text: "Ogni superficie racconta una storia. Documentare materiali, tecnica e stato conservativo significa preservare il punto di partenza di ogni intervento.", data: "Identità del bene / fotografie / osservazioni", tone: "amber" },
  { id: "02", name: "RILIEVO TRIDIMENSIONALE", title: ["LA FORMA.", "OGNI DETTAGLIO."], text: "Il rilievo 3D documenta geometria e superfici. Il fascicolo collega il modello alle zone osservate, alla campagna di acquisizione e alle condizioni di misura.", data: "Modello 3D / scala / campagna", tone: "cyan" },
  { id: "03", name: "UV / IR / TERMOGRAFIA", title: ["LA LUCE", "RIVELA."], text: "Fluorescenza UV, riflettografia IR e termografia offrono informazioni complementari, quando appropriate al bene. Le immagini originali e i parametri accompagnano la lettura del professionista.", data: "Immagini / condizioni / parametri", tone: "violet" },
  { id: "04", name: "XRF / RAMAN / FTIR", title: ["DENTRO", "LA MATERIA."], text: "Le indagini sui materiali aiutano a studiare elementi e composti rilevabili. Spettri, posizione e condizioni di misura vengono collegati al bene, senza confondere il dato con la sua interpretazione.", data: "Spettri / posizione / relazione", tone: "rose" },
  { id: "05", name: "DOCUMENTAZIONE DEGLI INTERVENTI", title: ["OGNI GESTO.", "UNA MEMORIA."], text: "Fotografie prima, durante e dopo, osservazioni e schede di intervento raccontano le trasformazioni dell'opera. I confronti richiedono condizioni documentate e la valutazione del restauratore.", data: "Cronologia / interventi / immagini", tone: "copper" },
  { id: "06", name: "FASCICOLO CONSERVATIVO", title: ["CONOSCERE.", "CONSERVARE."], text: "L'opera, le campagne diagnostiche, i documenti originali e la storia degli interventi confluiscono in un fascicolo digitale progettato per mantenere la provenienza delle evidenze.", data: "Fascicolo / tracciabilità / monitoraggio", tone: "emerald" },
];

function Instrument({ name, className = "" }) {
  const item = instruments[name];
  return <figure className={"rj-instrument " + className}>
    <img src={"/img/scultoreo/" + item.file} alt={item.label} decoding="async" />
    <figcaption>{item.label}<small>Foto di riferimento · {item.credit} · {item.license}</small></figcaption>
  </figure>;
}
Instrument.propTypes = { name: PropTypes.oneOf(Object.keys(instruments)).isRequired, className: PropTypes.string };

function Dossier() {
  const fields = [
    ["01", "Identità dell'opera", "Materiali / tecnica / stato conservativo"],
    ["02", "Campagne diagnostiche", "Zona / data / strumento / parametri"],
    ["03", "Evidenze originali", "Fotografie / modelli / spettri"],
    ["04", "Storia degli interventi", "Prima / durante / dopo / controlli"],
  ];
  return <div className="rj-dossier">
    <p>FASCICOLO CONSERVATIVO / CONCEPT</p>
    <h3>La storia<br />del bene.</h3>
    <ol>{fields.map(([id,label,value]) => <li key={id}><span>{id}</span><div><b>{label}</b><small>{value}</small></div></li>)}</ol>
    <footer>DOCUMENTAZIONE / VALIDAZIONE PROFESSIONALE</footer>
  </div>;
}

function Comparison() {
  return <figure className="rj-comparison">
    <div className="rj-comparison-picture">
      <img src={BEFORE_AFTER} alt="Due fotografie del ritratto di Abbott Lawrence, prima e dopo il restauro documentato da Oliver Brothers." width="875" height="1029" decoding="async" referrerPolicy="no-referrer" onError={e => {e.currentTarget.parentElement.dataset.failed = "true";}} />
      <div className="rj-comparison-fallback">Documentazione storica prima / dopo non disponibile.<br />Consultare la fonte indicata nei crediti.</div>
    </div>
    <figcaption>G. P. A. Healy · Abbott Lawrence<small>Confronto fotografico storico, Oliver Brothers (2009). Intervento non OXO.</small></figcaption>
  </figure>;
}

export default function RestorationScrollJourney({ title }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const root = ref.current;
    const stage = root.querySelector(".rj-stage");
    const q = s => root.querySelector(s);
    const all = s => Array.from(root.querySelectorAll(s));
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference) and (min-height: 660px)", () => {
      const mobile = () => window.matchMedia("(max-width: 767px)").matches;
      const hero = q(".rj-hero");
      const portrait = q(".rj-portrait");
      const art = q(".rj-portrait-img");
      const ambient = q(".rj-ambient");
      const lights = all(".rj-light");
      const captions = all(".rj-act");
      const artifacts = all(".rj-artifact");
      const scanner = q(".rj-scanner");
      const lightStudies = q(".rj-light-studies");
      const materials = q(".rj-materials");
      const comparison = q(".rj-comparison-scene");
      const dossier = q(".rj-dossier-scene");
      const sweep = q(".rj-sweep");
      const detail = q(".rj-detail");
      const artCredit = q(".rj-portrait-credit");
      const index = q(".rj-index");
      root.dataset.journeyActive = "true";

      gsap.set(captions, { autoAlpha: 0 });
      gsap.set(captions.flatMap(el => Array.from(el.querySelectorAll(".rj-line>span"))), { yPercent: -112 });
      gsap.set(artifacts, { autoAlpha: 0, y: 20 });
      gsap.set(lights.slice(1), { opacity: 0 });
      gsap.set([sweep, detail], { autoAlpha: 0 });
      gsap.set(art, { scale: 1.04 });
      gsap.set(portrait, { rotateY: -10, rotateX: 3, rotateZ: -2, transformPerspective: 1600 });
      gsap.set(q(".rj-progress i"), { scaleX: 0 });

      const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
      intro.fromTo(all(".rj-hero h1 [data-oxo-letter]"), { yPercent: -125, rotateX: 75, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.12, stagger: { amount: .3 } }, 0)
        .fromTo(hero.querySelectorAll("[data-rj-enter]"), { y: -25, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .08 }, .25)
        .fromTo(portrait, { opacity: 0, scale: .94 }, { opacity: 1, scale: 1, duration: 1.3, ease: "power3.out" }, .08);

      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: {
        id: "oxo-restoration-editorial-v2", trigger: root, pin: stage, start: "top top",
        end: () => "+=" + Math.round(stage.offsetHeight * (mobile() ? 6.8 : 7.6)),
        scrub: .85, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 3,
        onUpdate: st => { if (st.progress > .012 && intro.progress() < 1) intro.progress(1).pause(); },
      }});
      tl.to(q(".rj-progress i"), { scaleX: 1, duration: 1 }, 0)
        .to(hero, { autoAlpha: 0, y: -22, duration: .055, ease: "sine.inOut" }, .025)
        .to(portrait, { rotateY: -2, rotateX: 0, rotateZ: 0, scale: 1.08, duration: .13, ease: "sine.inOut" }, .025)
        .to(art, { scale: 1.34, xPercent: -2, yPercent: 5, duration: .14, ease: "sine.inOut" }, .035)
        .to(ambient, { scale: 1.18, opacity: .24, duration: .17, ease: "sine.inOut" }, .035);

      const starts = [.075, .23, .385, .54, .695, .85];
      starts.forEach((start, i) => {
        const act = captions[i];
        tl.to(act, { autoAlpha: 1, duration: .018 }, start)
          .to(act.querySelectorAll(".rj-line>span"), { yPercent: 0, duration: .035, stagger: .008, ease: "power3.out" }, start)
          .fromTo(act.querySelectorAll("[data-rj-copy]"), { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: .038, stagger: .005, ease: "power2.out" }, start + .012);
        if(i > 0) {
          tl.to(lights[i], { opacity: 1, duration: .085, ease: "sine.inOut" }, start - .04)
            .to(lights[i-1], { opacity: .08, duration: .085 }, start - .04);
        }
        if(i < starts.length - 1) tl.to(act, { autoAlpha: 0, y: -18, duration: .033, ease: "sine.inOut" }, starts[i+1] - .034);
      });

      // The photograph, not a wireframe, remains the visual subject.
      tl.to(art, { scale: 1.03, xPercent: 0, yPercent: 0, duration: .095, ease: "sine.inOut" }, .175)
        .to(portrait, { scale: () => mobile() ? .85 : .90, xPercent: () => mobile() ? -22 : -19, rotateY: 7, duration: .095, ease: "sine.inOut" }, .18)
        .to(scanner, { autoAlpha: 1, y: 0, duration: .05, ease: "power3.out" }, .245)
        .to(sweep, { autoAlpha: 1, duration: .02 }, .25)
        .fromTo(sweep, { "--rj-sweep-y": "0%" }, { "--rj-sweep-y": "100%", duration: .085, ease: "sine.inOut" }, .26)
        .to(sweep, { autoAlpha: 0, duration: .03 }, .345)
        .to(scanner, { autoAlpha: 0, y: -15, duration: .04 }, .35)
        .to(portrait, { xPercent: () => mobile() ? -26 : -23, scale: .96, rotateY: -6, duration: .09, ease: "sine.inOut" }, .355)
        .to(art, { scale: 1.19, yPercent: 2, duration: .095, ease: "sine.inOut" }, .36)
        .to(lightStudies, { autoAlpha: 1, y: 0, duration: .05, ease: "power3.out" }, .405)
        .fromTo(lightStudies.querySelectorAll("figure"), { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: .06, stagger: .012, ease: "power3.out" }, .405)
        .to(detail, { autoAlpha: 1, duration: .055 }, .43)
        .to([lightStudies, detail], { autoAlpha: 0, y: -12, duration: .04 }, .505)
        .to(portrait, { autoAlpha: .30, scale: 1.10, xPercent: 7, duration: .08, ease: "sine.inOut" }, .52)
        .to(artCredit, { autoAlpha: 0, duration: .035 }, .52)
        .to(materials, { autoAlpha: 1, y: 0, duration: .055, ease: "power3.out" }, .55)
        .fromTo(materials.querySelector("img"), { scale: 1.18, clipPath: "inset(0 100% 0 0)" }, { scale: 1, clipPath: "inset(0 0% 0 0)", duration: .085, ease: "power2.out" }, .55)
        .to(materials, { autoAlpha: 0, y: -20, duration: .04, ease: "sine.inOut" }, .655)
        .to(portrait, { autoAlpha: 0, duration: .05 }, .66)
        .to(comparison, { autoAlpha: 1, y: 0, duration: .055, ease: "power3.out" }, .705)
        .fromTo(comparison.querySelector(".rj-comparison-picture"), { clipPath: "inset(0 100% 0 0)", scale: .95 }, { clipPath: "inset(0 0% 0 0)", scale: 1, duration: .075, ease: "power3.out" }, .705)
        .to(comparison, { autoAlpha: 0, y: -16, duration: .045, ease: "sine.inOut" }, .81)
        .to(portrait, { autoAlpha: 1, xPercent: () => mobile() ? -25 : -28, scale: () => mobile() ? .82 : .87, rotateY: -9, duration: .08, ease: "sine.inOut" }, .825)
        .to(art, { scale: 1.02, yPercent: 0, duration: .08, ease: "sine.inOut" }, .825)
        .to(dossier, { autoAlpha: 1, y: 0, duration: .05 }, .86)
        .fromTo(dossier.querySelectorAll("li"), { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: .04, stagger: .009, ease: "power3.out" }, .875)
        .to(artCredit, { autoAlpha: 1, duration: .04 }, .87)
        .to(q(".rj-final-wash"), { opacity: .75, duration: .08, ease: "sine.inOut" }, .91);
      // The footer remains usable, and the final act stays visible as the
      // native page resumes scrolling. No blank pinned fade-out.
      tl.to(index, { opacity: .65, duration: .1 }, .9);

      return () => { delete root.dataset.journeyActive; };
    }, root);

    media.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const lens = q(".rj-lens");
      const move = event => {
        const b = stage.getBoundingClientRect();
        lens.style.setProperty("--lens-x", (event.clientX - b.left) + "px");
        lens.style.setProperty("--lens-y", (event.clientY - b.top) + "px");
      };
      stage.addEventListener("pointermove", move, { passive: true });
      return () => { stage.removeEventListener("pointermove", move); lens.style.removeProperty("--lens-x"); lens.style.removeProperty("--lens-y"); };
    }, root);
    return () => media.revert();
  }, []);

  return <section ref={ref} className="restoration-journey" aria-labelledby="rj-title">
    <div className="rj-stage">
      <div className="rj-ambient" aria-hidden="true"/>
      {acts.map(act => <div key={act.tone} className={"rj-light rj-" + act.tone} aria-hidden="true"/>)}
      <div className="rj-lens" aria-hidden="true"/>
      <div className="rj-grain" aria-hidden="true"/>
      <div className="rj-final-wash" aria-hidden="true"/>
      <div className="rj-top"><span>OXO STUDIO / RESTAURO</span><span className="rj-index">HERITAGE IN MOTION / 01—06</span></div>

      <div className="rj-portrait" aria-hidden="true">
        <div className="rj-portrait-matte">
          <img className="rj-portrait-img" src={PORTRAIT} width="719" height="893" fetchPriority="high" alt="Testa in marmo di un nobile o funzionario romano, 175–200 d.C."/>
          <div className="rj-sweep"><i/><span>ACQUISIZIONE / EFFETTO ILLUSTRATIVO</span></div>
          <div className="rj-detail"><i/><span>DETTAGLIO / IMMAGINE NEL VISIBILE</span></div>
        </div>
      </div>

      <header className="rj-hero">
        <p data-rj-enter className="rj-kicker">KAIROS / DIAGNOSTICA E CONSERVAZIONE</p>
        <h1 id="rj-title" aria-label="Restauro.">{title}</h1>
        <div className="rj-hero-copy">
          <p data-rj-enter className="rj-subtitle">Leggere la materia.<br/>Custodire il tempo.</p>
          <p data-rj-enter className="rj-description">Documentazione del restauro, indagini diagnostiche e storia conservativa. Un progetto digitale al servizio del patrimonio.</p>
          <a data-rj-enter href="#restauro-software" className="rj-link">Esplora il fascicolo <span aria-hidden="true">↘</span></a>
        </div>
      </header>

      <div className="rj-acts" aria-hidden="true">
        {acts.map(act => <div className="rj-act" key={act.id}>
          <small data-rj-copy><span>{act.id}</span> / {act.name}</small>
          <h2>{act.title.map(line => <span className="rj-line" key={line}><span>{line}</span></span>)}</h2>
          <p data-rj-copy>{act.text}</p>
          <div className="rj-data" data-rj-copy>{act.data}</div>
        </div>)}
      </div>

      <div className="rj-artifact rj-scanner" aria-hidden="true"><Instrument name="scanner"/></div>
      <div className="rj-artifact rj-light-studies" aria-hidden="true"><Instrument name="uv"/><Instrument name="thermal"/></div>
      <div className="rj-artifact rj-materials" aria-hidden="true"><Instrument name="xrf"/><span className="rj-material-label">ELEMENTI / COMPOSTI / EVIDENZE ORIGINALI</span></div>
      <div className="rj-artifact rj-comparison-scene" aria-hidden="true"><Comparison/></div>
      <div className="rj-artifact rj-dossier-scene" aria-hidden="true"><Dossier/></div>

      <a className="rj-portrait-credit" href="https://www.clevelandart.org/art/1952.260" target="_blank" rel="noreferrer">Ritratto romano · 175–200 d.C. · Cleveland Museum of Art / Open Access ↗</a>
      <nav className="rj-bottom" aria-label="Sezioni restauro">
        <div className="rj-progress" aria-hidden="true"><i/></div>
        <span className="rj-scroll-label">SCORRI PER ESPLORARE ↓</span>
        <a href="#restoration-destinatari">Per chi <span aria-hidden="true">↓</span></a>
        <a href="#restauro-software">Fascicolo <span aria-hidden="true">↓</span></a>
        <a href="#restauro-tecnologia">Diagnostica <span aria-hidden="true">↓</span></a>
      </nav>
    </div>

    <div className="rj-static">
      <h2>Dal patrimonio alla storia conservativa.</h2>
      <ol>{acts.map((act,i) => <li key={act.id}><small>{act.id} / {act.name}</small><h3>{act.title.join(" ")}</h3><p>{act.text}</p><p className="rj-static-data">{act.data}</p>
        {i===1 && <Instrument name="scanner"/>}{i===2 && <div className="rj-static-pair"><Instrument name="uv"/><Instrument name="thermal"/></div>}{i===3 && <Instrument name="xrf"/>}{i===4 && <Comparison/>}
      </li>)}</ol>
    </div>
    <aside className="rj-credits" aria-label="Fonti e limiti delle visualizzazioni">
      <p>Immagini di riferimento e illuminazione scenografica, non risultati diagnostici. Gli interventi raffigurati non sono attribuiti a OXO. Le funzionalità del fascicolo rappresentano un progetto software, non un servizio diagnostico operativo.</p>
      <p><a href="https://www.clevelandart.org/art/1952.260" target="_blank" rel="noreferrer">Portrait Head of a Noble or Official, Cleveland Museum of Art, 1952.260 · Open Access</a>. <a href={COMPARISON_SOURCE} target="_blank" rel="noreferrer">Abbott Lawrence, G.P.A. Healy, confronto prima/dopo · Oliver Brothers, 2009, via Wikimedia Commons (Public Domain Mark)</a>. {Object.values(instruments).map(item=><span key={item.file}> <a href={"https://commons.wikimedia.org/wiki/File:"+item.source} target="_blank" rel="noreferrer">{item.label} — {item.credit}</a> · <a href={"https://creativecommons.org/licenses/"+item.lic+"/"} target="_blank" rel="noreferrer">{item.license}</a>. </span>)}</p>
    </aside>
  </section>;
}
RestorationScrollJourney.propTypes = { title: PropTypes.node.isRequired };
