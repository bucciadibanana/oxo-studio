import { useLayoutEffect, useRef } from "react";
import PropTypes from "prop-types";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./restoration-scroll-journey.css";

gsap.registerPlugin(ScrollTrigger);

const chapters = [
  { id: "01", label: "CONOSCERE L'OPERA", title: ["LA MATERIA.", "LA MEMORIA."], copy: "Ogni opera custodisce una storia. Identità, materiali, tecnica e stato conservativo costituiscono il punto di partenza del fascicolo.", evidence: "Anagrafica · fotografie · osservazioni", tone: "amber" },
  { id: "02", label: "RILIEVO TRIDIMENSIONALE", title: ["LA FORMA.", "OGNI DETTAGLIO."], copy: "Rilievi 3D e modelli geometrici documentano la superficie. Il fascicolo collega il rilievo alla campagna, alle zone e alle condizioni di acquisizione.", evidence: "Modello 3D · scala · data · operatore", tone: "blue", asset: "strumento-3d.jpg", alt: "Scanner a luce strutturata DAVID SLS-2", author: "Creative Tools", license: "CC BY 2.0", licensePath: "by/2.0", file: "DAVID_SLS-2_Bild01.jpg" },
  { id: "03", label: "OSSERVAZIONE / UV E IR", title: ["OLTRE", "IL VISIBILE."], copy: "La fluorescenza UV e la riflettografia IR, quando appropriate ai materiali, offrono informazioni complementari. Si documentano le immagini originali e le osservazioni specialistiche.", evidence: "Immagine UV / IR · filtri · parametri", tone: "violet", asset: "lampada-uv.jpg", alt: "Lampada UV portatile, esempio di strumentazione", author: "Hannes Grobe", license: "CC BY-SA 3.0", licensePath: "by-sa/3.0", file: "UV-handlamp_hg.jpg" },
  { id: "04", label: "ANALISI DEI MATERIALI", title: ["LA MATERIA", "LASCIA TRACCE."], copy: "XRF, Raman e FTIR contribuiscono allo studio degli elementi e dei composti rilevabili. Si associano spettri, posizione e condizioni di misura, distinguendo dati e interpretazione.", evidence: "Spettro · punto di misura · relazione", tone: "mint", asset: "analisi-xrf.jpg", alt: "Strumentazione micro-XRF in un laboratorio di conservazione", author: "RichardMcCoy", license: "CC BY-SA 3.0", licensePath: "by-sa/3.0", file: "IMA_Conservation_Science_XRF_2.jpg" },
  { id: "05", label: "TERMOGRAFIA / MONITORAGGIO", title: ["OSSERVARE.", "CONFRONTARE."], copy: "Le indagini termografiche documentano la risposta termica in condizioni controllate. Conservare i parametri e le immagini permette di organizzare confronti tra campagne.", evidence: "Termogramma · emissività · condizioni", tone: "ember", asset: "termocamera.jpg", alt: "Termocamera FLIR E8, fotografia di riferimento", author: "Asurnipal", license: "CC BY-SA 4.0", licensePath: "by-sa/4.0", file: "Flir_E8-Thermal_imaging_camera-Thermographic_camera-03ASD.jpg" },
  { id: "06", label: "FASCICOLO CONSERVATIVO", title: ["CONOSCERE.", "CONSERVARE."], copy: "Documentazione storica, indagini, fotografie e interventi confluiscono in un fascicolo tracciabile. Il professionista conserva la provenienza delle evidenze e ne cura la valutazione.", evidence: "Prima / durante / dopo · controlli · interventi", tone: "indigo" },
];

function Instrument({ chapter }) {
  return <figure className="rj-instrument">
    <div className="rj-photo">
      <img src={"/img/scultoreo/" + chapter.asset} alt={chapter.alt} decoding="async" loading="eager" />
      <span className="rj-photo-corner">0{Number(chapter.id) - 1} / STRUMENTAZIONE</span>
    </div>
    <figcaption>{chapter.alt}<small>Foto di riferimento · {chapter.author} · {chapter.license}</small></figcaption>
  </figure>;
}
Instrument.propTypes = { chapter: PropTypes.object.isRequired };

function Dossier() {
  const entries = [
    ["01", "Identità e stato conservativo", "Anagrafica / osservazioni"],
    ["02", "Campagne e zone di misura", "Data / strumento / parametri"],
    ["03", "Documentazione originale", "Immagini / modelli / spettri"],
    ["04", "Interventi e monitoraggio", "Prima / durante / dopo"],
  ];
  return <div className="rj-dossier">
    <p>FASCICOLO DELL'OPERA / ESEMPIO CONCETTUALE</p>
    <h3>La storia<br />del bene.</h3>
    <ol>{entries.map(([id,label,detail]) => <li key={id}><span>{id}</span><div><b>{label}</b><small>{detail}</small></div></li>)}</ol>
    <div className="rj-dossier-status">PROVENIENZA DELLE EVIDENZE / VALIDAZIONE PROFESSIONALE</div>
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
    let disposed = false;
    let scene;
    let sceneState = { turn: -.18, zoom: 1, scan: 0, intensity: 0 };
    const canvas = q(".rj-cloud");
    const cloud = q(".rj-cloud-visual");
    const draw = () => scene?.update(sceneState);

    media.add("(prefers-reduced-motion: no-preference) and (min-height: 680px)", () => {
      let cancelled = false;
      root.dataset.journeyActive = "true";
      const hero = q(".rj-hero");
      const scenes = all(".rj-chapter");
      const lights = all(".rj-light");
      const progress = q(".rj-progress i");
      const scan = q(".rj-scan");
      const modelCaption = q(".rj-model-caption");
      const modelBounds = q(".rj-model");
      const mobile = () => window.matchMedia("(max-width: 767px)").matches;
      sceneState = { turn: -.18, zoom: 1, scan: 0, intensity: 0 };

      // One renderer, one acquisition asset, no frame loop when the view is idle.
      import("./restorationPointScene.js").then(({ mountRestorationPointScene }) => {
        if (cancelled || disposed) return;
        try {
          scene = mountRestorationPointScene(canvas, {
            onReady: () => { if (!cancelled) cloud.dataset.ready = "true"; },
          });
          draw();
        } catch { /* The locally stored instrument photo is the visual fallback. */ }
      }).catch(() => {});

      gsap.set(scenes, { autoAlpha: 0 });
      gsap.set(scenes.flatMap(s => Array.from(s.querySelectorAll(".rj-word>span"))), { yPercent: -115 });
      gsap.set(lights.slice(1), { opacity: 0 });
      gsap.set([scan, modelCaption], { autoAlpha: 0 });
      gsap.set(modelBounds, { scale: 1 });
      gsap.set(progress, { scaleX: 0 });
      const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
      intro.fromTo(all(".rj-hero h1 [data-oxo-letter]"), { yPercent: -130, rotateX: 82, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.15, stagger: { amount: .27 } }, 0)
        .fromTo(hero.querySelectorAll("[data-rj-enter]"), { y: -25, opacity: 0 }, { y: 0, opacity: 1, duration: .85, stagger: .07 }, .26)
        .fromTo(modelBounds, { opacity: .15, scale: .92 }, { opacity: 1, scale: 1, duration: 1.25, ease: "power3.out" }, .05);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "oxo-restoration-cinematic",
          trigger: root,
          pin: stage,
          start: "top top",
          end: () => "+=" + Math.round(stage.offsetHeight * (mobile() ? 7.3 : 8.5)),
          scrub: .85,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 3,
          onUpdate: st => { if (st.progress > .012 && intro.progress() < 1) intro.progress(1).pause(); },
        },
      });
      tl.to(progress, { scaleX: 1, duration: 1 }, 0)
        .to(hero, { autoAlpha: 0, y: -24, duration: .052, ease: "sine.inOut" }, .025)
        .to(sceneState, { turn: .23, zoom: 1.13, duration: .14, onUpdate: draw, ease: "sine.inOut" }, .03)
        .to(modelCaption, { autoAlpha: 1, duration: .03 }, .08);

      const starts = [.075, .23, .385, .54, .695, .85];
      starts.forEach((start, index) => {
        const chapter = scenes[index];
        const words = chapter.querySelectorAll(".rj-word>span");
        const photo = chapter.querySelector(".rj-figure-slot");
        tl.to(chapter, { autoAlpha: 1, duration: .022 }, start)
          .to(words, { yPercent: 0, duration: .033, stagger: .009, ease: "power3.out" }, start)
          .fromTo(chapter.querySelectorAll("[data-rj-copy]"), { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: .032, stagger: .006, ease: "power2.out" }, start + .012);
        if (photo) tl.fromTo(photo, { scale: .93, y: 25, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: .055, ease: "power3.out" }, start + .015)
          .fromTo(photo.querySelector(".rj-photo") || photo, { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: .06, ease: "power2.inOut" }, start + .015);
        if (index > 0) {
          tl.to(lights[index], { opacity: 1, duration: .075, ease: "sine.inOut" }, start - .04)
            .to(lights[index-1], { opacity: 0, duration: .075 }, start - .04);
        }
        if (index < starts.length - 1) tl.to(chapter, { autoAlpha: 0, y: -17, duration: .038, ease: "sine.inOut" }, starts[index+1] - .04);
      });

      // The same sculpture continues into the acquisition chapter. The
      // luminous sweep represents the acquisition concept, not a real measurement.
      tl.to(modelBounds, { xPercent: () => mobile() ? -23 : -20, scale: () => mobile() ? .74 : .80, duration: .085, ease: "sine.inOut" }, .19)
        .to(sceneState, { turn: .65, zoom: 1.05, intensity: 1, duration: .11, onUpdate: draw, ease: "sine.inOut" }, .20)
        .to(scan, { autoAlpha: .9, duration: .02 }, .235)
        .fromTo(scan, { "--rj-scan-y": "0%" }, { "--rj-scan-y": "100%", duration: .10, ease: "sine.inOut" }, .24)
        .to(sceneState, { scan: 1, duration: .10, onUpdate: draw, ease: "sine.inOut" }, .24)
        .to(scan, { autoAlpha: 0, duration: .027 }, .34)
        .to([modelBounds, modelCaption], { autoAlpha: 0, duration: .045, ease: "sine.inOut" }, .345);

      // Real photographic references are never recolored to simulate UV,
      // IR, XRF or thermal results. Only the environment changes color.
      tl.to(modelBounds, { autoAlpha: 1, xPercent: () => mobile() ? -24 : -25, scale: .78, duration: .065, ease: "sine.inOut" }, .825)
        .to(sceneState, { turn: -.16, zoom: 1.02, intensity: 0, scan: 0, duration: .09, onUpdate: draw, ease: "sine.inOut" }, .83)
        .to(q(".rj-finale-ring"), { opacity: .48, scale: 1, duration: .09, ease: "sine.inOut" }, .86)
        .to(q(".rj-exit"), { opacity: 1, duration: .035, ease: "sine.inOut" }, .965);

      return () => {
        cancelled = true;
        scene?.dispose(); scene = undefined;
        delete cloud.dataset.ready;
        delete root.dataset.journeyActive;
      };
    }, root);

    media.add("(prefers-reduced-motion: no-preference) and (min-height: 680px) and (hover: hover) and (pointer: fine)", () => {
      const lens = q(".rj-lens");
      const move = event => {
        const b = stage.getBoundingClientRect();
        lens.style.setProperty("--lens-x", (event.clientX - b.left) + "px");
        lens.style.setProperty("--lens-y", (event.clientY - b.top) + "px");
      };
      stage.addEventListener("pointermove", move, { passive: true });
      return () => { stage.removeEventListener("pointermove", move); lens.style.removeProperty("--lens-x"); lens.style.removeProperty("--lens-y"); };
    }, root);
    return () => { disposed = true; media.revert(); };
  }, []);

  return <section ref={ref} className="restoration-journey" aria-labelledby="rj-title">
    <div className="rj-stage">
      {chapters.map(ch => <div key={ch.tone} className={"rj-light rj-" + ch.tone} aria-hidden="true" />)}
      <div className="rj-lens" aria-hidden="true" />
      <div className="rj-grain" aria-hidden="true" />
      <div className="rj-finale-ring" aria-hidden="true" />
      <div className="rj-top"><span>OXO STUDIO / RESTAURO</span><span>CONSERVAZIONE / 01—06</span></div>

      <div className="rj-model" aria-hidden="true">
        <div className="rj-cloud-visual">
          <div className="rj-model-fallback">
            <img src="/img/scultoreo/strumento-3d.jpg" alt="" />
            <span>Rilievo 3D · fotografia di riferimento</span>
          </div>
          <canvas className="rj-cloud" />
          <div className="rj-scan"><i /></div>
          <small className="rj-model-credit">DAVID / MODELLO SCAN THE WORLD · CC BY-SA 4.0</small>
        </div>
        <span className="rj-model-caption">RILIEVO GEOMETRICO / VISUALIZZAZIONE ILLUSTRATIVA</span>
      </div>

      <header className="rj-hero">
        <p data-rj-enter className="rj-kicker">KAIROS / DIAGNOSTICA E CONSERVAZIONE</p>
        <h1 id="rj-title" aria-label="Restauro.">{title}</h1>
        <div className="rj-hero-copy">
          <p data-rj-enter className="rj-subtitle">Conoscere la materia.<br />Conservare la memoria.</p>
          <p data-rj-enter className="rj-description">Un ambiente digitale progettato per collegare le indagini, gli interventi e le evidenze alla storia conservativa di ogni opera.</p>
          <a data-rj-enter href="#restauro-software" className="rj-link">Esplora il fascicolo <span aria-hidden="true">↘</span></a>
        </div>
      </header>

      <div className="rj-chapters" aria-hidden="true">
        {chapters.map((chapter,index) => <div className={"rj-chapter rj-chapter-" + chapter.id} key={chapter.id}>
          <div className="rj-editorial">
            <small data-rj-copy><span>{chapter.id}</span> / {chapter.label}</small>
            <h2>{chapter.title.map(word => <span className="rj-word" key={word}><span>{word}</span></span>)}</h2>
            <p data-rj-copy>{chapter.copy}</p>
            <div className="rj-evidence" data-rj-copy><span>DATI NEL FASCICOLO</span><b>{chapter.evidence}</b></div>
          </div>
          {chapter.asset && <div className={"rj-figure-slot" + (index === 1 ? " rj-figure-compact" : "")}><Instrument chapter={chapter}/></div>}
          {index === chapters.length-1 && <div className="rj-figure-slot rj-figure-dossier"><Dossier/></div>}
        </div>)}
      </div>
      <nav className="rj-bottom" aria-label="Sezioni restauro">
        <div className="rj-progress" aria-hidden="true"><i /></div>
        <span className="rj-scroll-label">SCORRI PER ESPLORARE ↓</span>
        <a href="#restoration-destinatari">Per chi <span aria-hidden="true">↓</span></a>
        <a href="#restauro-software">Fascicolo <span aria-hidden="true">↓</span></a>
        <a href="#restauro-tecnologia">Diagnostica <span aria-hidden="true">↓</span></a>
      </nav>
      <div className="rj-exit" aria-hidden="true" />
    </div>

    <div className="rj-static">
      <h2>Dal rilievo alla storia conservativa.</h2>
      <ol>{chapters.map(ch => <li key={ch.id}><small>{ch.id} / {ch.label}</small><h3>{ch.title.join(" ")}</h3><p>{ch.copy}</p><p className="rj-static-evidence">{ch.evidence}</p>{ch.asset && <Instrument chapter={ch}/>}</li>)}</ol>
    </div>
    <aside className="rj-credits" aria-label="Fonti delle immagini e note">
      <p>Visualizzazioni concettuali e fotografie di riferimento: non attestano strumentazioni OXO, risultati diagnostici o interventi eseguiti. Il software proposto organizza le evidenze, non sostituisce le indagini e la valutazione specialistica.</p>
      <p><a href="https://commons.wikimedia.org/wiki/File:David_(Michelangelo).stl" target="_blank" rel="noreferrer">David · modello Scan the World</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> · adattamento in nuvola di punti con illuminazione scenografica. {chapters.filter(ch=>ch.asset).map(ch=><span key={ch.id}> <a href={"https://commons.wikimedia.org/wiki/File:"+ch.file} target="_blank" rel="noreferrer">{ch.alt} — {ch.author}</a> · <a href={"https://creativecommons.org/licenses/"+ch.licensePath+"/"} target="_blank" rel="noreferrer">{ch.license}</a>. </span>)}</p>
    </aside>
  </section>;
}
RestorationScrollJourney.propTypes = { title: PropTypes.node.isRequired };
