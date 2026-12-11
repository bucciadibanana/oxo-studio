import { useLayoutEffect, useRef } from "react";
import PropTypes from "prop-types";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./restoration-scroll-journey.css";

gsap.registerPlugin(ScrollTrigger);

const PORTRAIT = "/img/portfolio/ritratto-romano.webp";
const ARTEC_SOURCE = "https://www.artec3d.com/3d-models/head-sculpture";
const instruments = {
  scanner: { file: "strumento-3d.jpg", label: "Scanner a luce strutturata", credit: "Creative Tools", license: "CC BY 2.0", lic: "by/2.0", source: "DAVID_SLS-2_Bild01.jpg" },
  uv: { file: "lampada-uv.jpg", label: "Lampada UV", credit: "Hannes Grobe", license: "CC BY-SA 3.0", lic: "by-sa/3.0", source: "UV-handlamp_hg.jpg" },
  thermal: { file: "termocamera.jpg", label: "Termocamera", credit: "Asurnipal", license: "CC BY-SA 4.0", lic: "by-sa/4.0", source: "Flir_E8-Thermal_imaging_camera-Thermographic_camera-03ASD.jpg" },
  xrf: { file: "analisi-xrf.jpg", label: "Micro-XRF in laboratorio", credit: "RichardMcCoy", license: "CC BY-SA 3.0", lic: "by-sa/3.0", source: "IMA_Conservation_Science_XRF_2.jpg" },
};
const acts = [
  { id: "01", name: "CONOSCERE L'OPERA", title: ["LA MATERIA", "PRENDE FORMA."], text: "La superficie dell'opera racconta la sua storia. Fotografie, materiali, tecnica e stato conservativo documentano il punto di partenza.", data: "Identità / superficie / stato conservativo", tone: "amber", mode: "SUPERFICIE / RILIEVO 3D" },
  { id: "02", name: "RILIEVO 3D / ARTEC", title: ["OGNI PUNTO.", "OGNI DETTAGLIO."], text: "Dalla scansione a luce strutturata alla geometria digitale. Modello, nuvola di punti e mesh permettono di documentare la forma e collegarla al fascicolo.", data: "Geometria / acquisizione / condizioni", tone: "cyan", mode: "ACQUISIZIONE / PUNTI E MESH", photo: "scanner" },
  { id: "03", name: "FLUORESCENZA ULTRAVIOLETTA", title: ["OLTRE", "IL VISIBILE."], text: "La fluorescenza UV può evidenziare disomogeneità superficiali e possibili interventi precedenti, da interpretare in relazione ai materiali. Si conservano immagini e parametri originali.", data: "Immagine UV / filtri / osservazioni", tone: "violet", mode: "UV / VISUALIZZAZIONE CROMATICA ILLUSTRATIVA", photo: "uv" },
  { id: "04", name: "RIFLETTOGRAFIA INFRAROSSA", title: ["LA LUCE", "RIVELA."], text: "La riflettografia IR, quando adatta ai materiali e alla tecnica dell'opera, permette di osservare alcuni elementi sottostanti. Le evidenze reali sono distinte dalle ipotesi.", data: "Riflettogramma / banda spettrale / interpretazione", tone: "infra", mode: "IR / FALSI COLORI ILLUSTRATIVI" },
  { id: "05", name: "XRF / RAMAN / FTIR", title: ["DENTRO", "LA MATERIA."], text: "Indagini complementari per studiare gli elementi e i composti rilevabili. Il progetto collega spettri, posizione e condizioni di misura alla relazione specialistica.", data: "Spettri / zona / strumento / relazione", tone: "mint", mode: "MAPPATURA CONCETTUALE / PUNTI FITTIZI", photo: "xrf" },
  { id: "06", name: "TERMOGRAFIA", title: ["OSSERVARE.", "CONFRONTARE."], text: "La risposta termica, acquisita in condizioni controllate, può contribuire alla documentazione del bene. Il fascicolo conserva termogrammi, emissività e condizioni.", data: "Termogramma / emissività / condizioni", tone: "thermal", mode: "TERMOGRAFIA / MAPPA SINTETICA SENZA MISURE", photo: "thermal" },
  { id: "07", name: "FASCICOLO CONSERVATIVO", title: ["OGNI DATO.", "UNA STORIA."], text: "Identità dell'opera, campagne, immagini, documenti storici, interventi e monitoraggio confluiscono in un fascicolo tracciabile, con revisione del professionista.", data: "Prima / durante / dopo / documenti", tone: "indigo", mode: "EVIDENZE / FASCICOLO DIGITALE" },
  { id: "08", name: "CONSERVAZIONE", title: ["CONOSCERE.", "CONSERVARE."], text: "La tecnologia sostiene il lavoro del restauratore: mantenere la provenienza delle evidenze, confrontare le campagne e documentare le scelte per il futuro.", data: "Conoscenza / tracciabilità / memoria", tone: "ivory", mode: "SUPERFICIE / CONSERVAZIONE" },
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

export default function RestorationScrollJourney({ title }) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const root = ref.current;
    const stage = root.querySelector(".rj-stage");
    const q = s => root.querySelector(s);
    const all = s => Array.from(root.querySelectorAll(s));
    const media = gsap.matchMedia();
    let alive = true;
    const visual = q(".rj-scan-model");
    const canvas = q(".rj-model-canvas");

    media.add("(prefers-reduced-motion: no-preference) and (min-height: 640px)", () => {
      let cancelled = false;
      let engine;
      const mobile = () => window.matchMedia("(max-width: 767px)").matches;
      const state = { angle: -.28, tilt: .02, zoom: 1, points: 0, wire: 0, scan: 0, beam: 0, uv: 0, ir: 0, xrf: 0, heat: 0 };
      const pointer = { x: 0, y: 0 };
      const draw = () => engine?.update({ ...state, angle: state.angle + pointer.x, tilt: state.tilt + pointer.y });
      // Keep optical parallax gentle even when the pointer moves abruptly.
      const pointerX = gsap.quickTo(pointer, "x", { duration: .42, ease: "power2.out", onUpdate: draw });
      const pointerY = gsap.quickTo(pointer, "y", { duration: .42, ease: "power2.out", onUpdate: draw });
      // Start the model request while the renderer chunk is loading.
      const preload = document.createElement("link");
      preload.rel = "preload"; preload.as = "fetch"; preload.crossOrigin = "anonymous";
      preload.href = "/models/artec-head.stl";
      if (!document.querySelector('link[rel="preload"][href="/models/artec-head.stl"]')) document.head.appendChild(preload);
      import("./restorationPointScene.js").then(({ mountRestorationPointScene }) => {
        if (cancelled || !alive) return;
        try {
          engine = mountRestorationPointScene(canvas, { onReady: kind => {
            if (!cancelled) { visual.dataset.ready = "true"; visual.dataset.model = kind; }
          }});
          draw();
        } catch { /* Local photograph remains visible with explicit fallback label. */ }
      }).catch(() => {});

      root.dataset.journeyActive = "true";
      const hero = q(".rj-hero");
      const lights = all(".rj-light");
      const captions = all(".rj-act");
      const labels = all(".rj-model-mode");
      const photos = all(".rj-photo-slot");
      const dossier = q(".rj-dossier-scene");
      const orbit = q(".rj-orbits");
      const scanOverlay = q(".rj-scan-overlay");
      const markers = q(".rj-marker-layer");
      const photoDetail = q(".rj-photo-detail");
      const finalWash = q(".rj-final-wash");

      gsap.set(captions, { autoAlpha: 0, y: -8 });
      gsap.set(captions.flatMap(el => Array.from(el.querySelectorAll(".rj-line>span"))), { yPercent: -112 });
      gsap.set(labels.slice(1), { autoAlpha: 0 });
      gsap.set(lights.slice(1), { opacity: 0 });
      gsap.set([...photos, dossier, photoDetail, markers, scanOverlay], { autoAlpha: 0, y: 14 });
      gsap.set(orbit, { opacity: .14, scale: .88 });
      gsap.set(q(".rj-progress i"), { scaleX: 0 });

      const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
      intro.fromTo(all(".rj-hero h1 [data-oxo-letter]"), { yPercent: -125, rotateX: 75, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.12, stagger: { amount: .3 } }, 0)
        .fromTo(hero.querySelectorAll("[data-rj-enter]"), { y: -25, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .08 }, .25);
      // The sculpture is already present at scroll zero; animate the title only.
      gsap.set(visual, { opacity: 1, scale: 1, xPercent: 0 });

      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: {
        id: "oxo-restoration-artec-v3", trigger: root, pin: stage, start: "top top",
        end: () => "+=" + Math.round(stage.offsetHeight * (mobile() ? 8.7 : 10.1)),
        scrub: 1.05, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 3,
        onUpdate: st => { if (st.progress > .012 && intro.progress() < 1) intro.progress(1).pause(); },
      }});
      const morph = (values, time, duration) => tl.to(state, { ...values, duration, onUpdate: draw, ease: "sine.inOut" }, time);
      tl.to(q(".rj-progress i"), { scaleX: 1, duration: 1 }, 0)
        .to(hero, { autoAlpha: 0, y: -23, duration: .04, ease: "sine.inOut" }, .024)
        .to(visual, { scale: 1.03, duration: .10, ease: "sine.inOut" }, .025)
        .to(orbit, { rotation: 28, opacity: .22, scale: 1, duration: .16, ease: "sine.inOut" }, .02);
      morph({ angle: .24, zoom: 1.06 }, .02, .12);
      const starts = [.065, .18, .31, .43, .55, .67, .79, .91];
      starts.forEach((start, i) => {
        const act = captions[i];
        tl.to(act, { autoAlpha: 1, y: 0, duration: .017 }, start)
          .to(act.querySelectorAll(".rj-line>span"), { yPercent: 0, duration: .026, stagger: .006, ease: "power3.out" }, start)
          .fromTo(act.querySelectorAll("[data-rj-copy]"), { y: -11, opacity: 0 }, { y: 0, opacity: 1, duration: .026, stagger: .004, ease: "power2.out" }, start + .008);
        if (i > 0) {
          tl.to(lights[i], { opacity: 1, duration: .065, ease: "sine.inOut" }, start - .027)
            .to(lights[i-1], { opacity: .03, duration: .065 }, start - .027)
            .to(labels[i-1], { autoAlpha: 0, duration: .015 }, start - .012)
            .to(labels[i], { autoAlpha: 1, duration: .025 }, start + .006);
        }
        if (i < starts.length - 1) tl.to(act, { autoAlpha: 0, y: -15, duration: .027 }, starts[i+1] - .028);
        const photo = photos.find(p => p.dataset.act === acts[i].id);
        if (photo) {
          tl.to(photo, { autoAlpha: 1, y: 0, duration: .035, ease: "power3.out" }, start+.024)
            .fromTo(photo.querySelector("img"), { clipPath: "inset(100% 0 0 0)", scale: 1.08 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: .048, ease: "power3.out" }, start+.024)
            .to(photo, { autoAlpha: 0, y: -14, duration: .025 }, starts[i+1]-.027);
        }
      });

      // The exact same STL surface becomes wireframe, sampled surface points,
      // and solid again; no geometric substitution is used in the Artec path.
      tl.to(photoDetail, { autoAlpha: .9, y: 0, duration: .04 }, .085)
        .to(photoDetail, { autoAlpha: 0, y: -12, duration: .026 }, .153)
        .to(visual, { xPercent: () => mobile() ? -14 : -11, scale: .92, duration: .065, ease: "sine.inOut" }, .154)
        .to(scanOverlay, { autoAlpha: 1, y: 0, duration: .025 }, .185)
        .fromTo(scanOverlay, { "--rj-sweep-y": "0%" }, { "--rj-sweep-y": "100%", duration: .091, ease: "sine.inOut" }, .193)
        .to(scanOverlay, { autoAlpha: 0, duration: .025 }, .282)
        .to(orbit, { rotation: 105, opacity: .65, scale: 1.03, duration: .15, ease: "sine.inOut" }, .15);
      morph({ angle: .80, zoom: 1.07, wire: .85, beam: 1, points: .12 }, .155, .05);
      morph({ points: 1, wire: .4, scan: .55, angle: 1.03 }, .205, .045);
      morph({ points: .08, wire: .12, scan: 1, angle: .46 }, .25, .048);

      // Each modality changes the actual rendered surface and surrounding
      // light. The fields are deliberately synthetic, never calibrated data.
      morph({ uv: 1, beam: 0, points: 0, wire: 0, angle: -.35, zoom: 1.12 }, .285, .065);
      morph({ uv: 0, ir: 1, angle: -.67, zoom: 1.18 }, .406, .066);
      tl.to(visual, { xPercent: 0, scale: 1.03, duration: .055, ease: "sine.inOut" }, .405);
      morph({ ir: 0, xrf: 1, angle: .32, zoom: 1.08, wire: .19 }, .526, .068);
      tl.to(visual, { xPercent: () => mobile() ? -14 : -11, scale: .94, duration: .055, ease: "sine.inOut" }, .525)
        .to(markers, { autoAlpha: 1, y: 0, duration: .035 }, .565)
        .to(markers, { autoAlpha: 0, duration: .025 }, .642);
      morph({ xrf: 0, heat: 1, wire: 0, angle: -.12, zoom: 1.09 }, .645, .067);
      tl.to(orbit, { rotation: 235, opacity: .22, duration: .18, ease: "sine.inOut" }, .48);
      morph({ heat: 0, angle: -.35, zoom: .96 }, .765, .068);
      tl.to(visual, { xPercent: () => mobile() ? -19 : -21, scale: .83, duration: .058, ease: "sine.inOut" }, .765)
        .to(dossier, { autoAlpha: 1, y: 0, duration: .035 }, .801)
        .fromTo(dossier.querySelectorAll("li"), { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: .028, stagger: .007, ease: "power3.out" }, .814)
        .to(dossier, { autoAlpha: 0, y: -14, duration: .027 }, .885)
        .to(visual, { xPercent: 0, scale: 1.07, duration: .075, ease: "sine.inOut" }, .889)
        .to(orbit, { rotation: 300, opacity: .18, scale: 1.1, duration: .09 }, .89)
        .to(finalWash, { opacity: .85, duration: .09, ease: "sine.inOut" }, .91);
      morph({ angle: .08, tilt: -.04, zoom: 1.05 }, .89, .09);

      const move = event => {
        if(event.pointerType === "touch") return;
        const b = stage.getBoundingClientRect();
        pointerX(((event.clientX-b.left)/Math.max(1,b.width)-.5)*.18);
        pointerY(((event.clientY-b.top)/Math.max(1,b.height)-.5)*.10);
        const lens = q(".rj-lens");
        lens.style.setProperty("--lens-x", (event.clientX-b.left)+"px");
        lens.style.setProperty("--lens-y", (event.clientY-b.top)+"px");
        draw();
      };
      const leave = () => { pointerX(0); pointerY(0); };
      if(window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        stage.addEventListener("pointermove",move,{passive:true}); stage.addEventListener("pointerleave",leave);
      }
      return () => {
        cancelled = true;
        stage.removeEventListener("pointermove",move); stage.removeEventListener("pointerleave",leave);
        pointerX.tween.kill(); pointerY.tween.kill();
        preload.remove();
        engine?.dispose();
        delete visual.dataset.ready; delete visual.dataset.model; delete root.dataset.journeyActive;
      };
    }, root);
    return () => { alive = false; media.revert(); };
  }, []);

  return <section ref={ref} className="restoration-journey rj-artec" aria-labelledby="rj-title">
    <div className="rj-stage">
      <div className="rj-ambient" aria-hidden="true"/>
      {acts.map(act => <div key={act.tone} className={"rj-light rj-" + act.tone} aria-hidden="true"/>)}
      <div className="rj-lens" aria-hidden="true"/>
      <div className="rj-grain" aria-hidden="true"/>
      <div className="rj-final-wash" aria-hidden="true"/>
      <div className="rj-top"><span>OXO STUDIO / RESTAURO</span><span>HERITAGE IN MOTION / 01—08</span></div>

      <div className="rj-scan-model" aria-hidden="true">
        <div className="rj-orbits"><i/><i/><i/></div>
        <div className="rj-fallback">
          <img src="/models/artec-head-poster.png" width="640" height="800" fetchPriority="high" loading="eager" alt="Anteprima renderizzata della stessa scultura Artec" onError={event => {
            const img = event.currentTarget;
            if (img.dataset.fallback) return;
            img.dataset.fallback = "true"; img.alt = "Ritratto romano, fotografia di riferimento";
            img.closest(".rj-scan-model").dataset.posterFallback = "true"; img.src = PORTRAIT;
          }}/>
        </div>
        <canvas className="rj-model-canvas"/>
        <div className="rj-scan-overlay"><i/><span>ACQUISIZIONE / VISUALIZZAZIONE ILLUSTRATIVA</span></div>
        <div className="rj-marker-layer"><i/><i/><i/><span>ZONE FITTIZIE / NON MISURATE</span></div>
        <div className="rj-model-id">
          <span className="rj-artec-id">HEAD SCULPTURE · ARTEC EVA LITE / CC BY 4.0</span>
          <span className="rj-david-id">DAVID · SCAN THE WORLD / CC BY-SA 4.0 · MODELLO DI RISERVA</span>
          <span className="rj-poster-id">HEAD SCULPTURE · ARTEC EVA LITE / ANTEPRIMA DEL MODELLO</span>
          <span className="rj-fallback-id">FOTOGRAFIA DI RIFERIMENTO · CLEVELAND MUSEUM OF ART</span>
        </div>
      </div>
      <div className="rj-model-modes" aria-hidden="true">{acts.map(act=><span className="rj-model-mode" key={act.id}>{act.mode}</span>)}</div>

      <header className="rj-hero">
        <p data-rj-enter className="rj-kicker">KAIROS / DIAGNOSTICA E CONSERVAZIONE</p>
        <h1 id="rj-title" aria-label="Restauro.">{title}</h1>
        <div className="rj-hero-copy">
          <p data-rj-enter className="rj-subtitle">La materia<br/>prende forma.</p>
          <p data-rj-enter className="rj-description">Rilievo 3D, analisi non invasive e documentazione conservativa. Un progetto digitale al servizio del patrimonio.</p>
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
      <figure className="rj-photo-detail" aria-hidden="true"><img src={PORTRAIT} alt="Dettaglio di un diverso ritratto romano" width="719" height="893"/><figcaption>DETTAGLIO FOTOGRAFICO / ALTRO ESEMPLARE</figcaption></figure>
      {acts.filter(act=>act.photo).map(act=><div key={act.id} className="rj-photo-slot" data-act={act.id} aria-hidden="true"><Instrument name={act.photo}/></div>)}
      <div className="rj-artifact rj-dossier-scene" aria-hidden="true"><Dossier/></div>
      <nav className="rj-bottom" aria-label="Sezioni restauro">
        <div className="rj-progress" aria-hidden="true"><i/></div>
        <span className="rj-scroll-label">SCORRI PER ESPLORARE ↓</span>
        <a href="#restoration-destinatari">Per chi <span aria-hidden="true">↓</span></a>
        <a href="#restauro-software">Fascicolo <span aria-hidden="true">↓</span></a>
        <a href="#restauro-tecnologia">Diagnostica <span aria-hidden="true">↓</span></a>
      </nav>
    </div>

    <div className="rj-static">
      <h2>Dal rilievo alla storia conservativa.</h2>
      <ol>{acts.map(act => <li key={act.id}><small>{act.id} / {act.name}</small><h3>{act.title.join(" ")}</h3><p>{act.text}</p><p className="rj-static-data">{act.data}</p>{act.photo && <Instrument name={act.photo}/>}</li>)}</ol>
    </div>
    <aside className="rj-credits" aria-label="Fonti e limiti delle visualizzazioni">
      <p>Visualizzazioni concettuali: la scansione animata, i colori UV e IR, le zone di misura e la mappa termica sono sintetici e non derivano da analisi del modello. Le foto sono riferimenti, non attestazioni di strumentazione OXO. Il fascicolo rappresenta un progetto software.</p>
      <p><a href={ARTEC_SOURCE} target="_blank" rel="noreferrer">Head sculpture by Artec 3D</a>, modello di Patrick Thorn acquisito con Eva Lite · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> · normalizzazione, campionamento e colori scenografici. <a href="https://commons.wikimedia.org/wiki/File:David_(Michelangelo).stl" target="_blank" rel="noreferrer">David / Scan the World</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> (nuvola di punti di riserva). <a href="https://www.clevelandart.org/art/1952.260" target="_blank" rel="noreferrer">Ritratto romano / Cleveland Museum of Art</a> · Open Access. {Object.values(instruments).map(item=><span key={item.file}> <a href={"https://commons.wikimedia.org/wiki/File:"+item.source} target="_blank" rel="noreferrer">{item.label} — {item.credit}</a> · <a href={"https://creativecommons.org/licenses/"+item.lic+"/"} target="_blank" rel="noreferrer">{item.license}</a>. </span>)}</p>
    </aside>
  </section>;
}
RestorationScrollJourney.propTypes = { title: PropTypes.node.isRequired };
