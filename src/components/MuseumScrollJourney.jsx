import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./museum-scroll-journey.css";

gsap.registerPlugin(ScrollTrigger);

const documents = [
  ["01", "Scheda catalografica", "Identità / materiali / cronologia"],
  ["02", "Documentazione fotografica", "Immagini / dettagli / acquisizioni"],
  ["03", "Relazione conservativa", "Condizioni / osservazioni / controlli"],
  ["04", "Interventi di restauro", "Cronologia / relazioni / allegati"],
  ["05", "Documentazione storica", "Fonti / inventari / riferimenti"],
  ["06", "Prestiti e movimentazioni", "Provenienza / sedi / tracciabilità"],
];

export default function MuseumScrollJourney() {
  const root = useRef(null);
  useLayoutEffect(() => {
    const section = root.current;
    const viewport = section.querySelector(".museum-z-viewport");
    const world = section.querySelector(".museum-z-world");
    const stages = Array.from(section.querySelectorAll(".museum-z-stage"));
    const progress = section.querySelector(".museum-z-progress i");
    const cards = section.querySelectorAll(".museum-z-doc");
    const media = gsap.matchMedia();
    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      section.dataset.journeyActive = "true";
      gsap.set(stages, {autoAlpha:0, y:18});
      gsap.set(stages[0], {autoAlpha:1,y:0});
      gsap.set(cards, {opacity:0.25, y:30});
      const tl = gsap.timeline({
        defaults:{ease:"none"},
        scrollTrigger:{
          trigger:section,
          start:"top top",
          end:()=>"+="+Math.round(window.innerHeight*3.8),
          pin:viewport,
          scrub:0.85,
          anticipatePin:1,
          invalidateOnRefresh:true,
        },
      });
      tl.fromTo(world,{z:0},{z:1450,duration:1},0)
        .to(progress,{scaleX:1,duration:1},0)
        .to(stages[0],{autoAlpha:0,y:-16,duration:.09},.18)
        .to(stages[1],{autoAlpha:1,y:0,duration:.10},.29)
        .to(stages[1],{autoAlpha:0,y:-16,duration:.09},.55)
        .to(stages[2],{autoAlpha:1,y:0,duration:.10},.67)
        .to(cards,{opacity:1,y:0,duration:.14,stagger:.025},.72);
      return ()=>{delete section.dataset.journeyActive;};
    });
    return ()=>media.revert();
  },[]);

  return <section ref={root} id="museum-journey" className="museum-z-journey" aria-label="Percorso museale e fascicolo digitale">
    <div className="museum-z-viewport">
      <div className="museum-z-scene" aria-hidden="true">
        <div className="museum-z-world">
          <div className="museum-z-floor"/>
          <div className="museum-z-ceiling"/>
          <div className="museum-z-wall museum-z-wall-left"/>
          <div className="museum-z-wall museum-z-wall-right"/>
          {[0,1,2,3].map((n)=><div className="museum-z-portal" key={n} style={{"--depth":-250-n*285+"px"}}><i/><i/><i/></div>)}
          <div className="museum-z-art">
            <div className="museum-z-art-frame"><img src="/img/portfolio/ritratto-romano.webp" alt="" width="719" height="893" loading="eager" decoding="async"/></div>
            <div className="museum-z-pedestal"/>
            <span>01 / OPERA</span>
          </div>
          <div className="museum-z-dossier">
            <div className="museum-z-dossier-head"><span>KAIROS ARCHIVE / FASCICOLO DIGITALE</span><span>DEMO</span></div>
            <div className="museum-z-doc-grid">{documents.map(([id,title,copy])=><div className="museum-z-doc" key={id}><span>{id} / PDF · RECORD</span><b>{title}</b><div className="museum-z-doc-lines"><i/><i/><i/></div><small>{copy}</small></div>)}</div>
          </div>
        </div>
      </div>
      <div className="museum-z-overlay">
        <div className="museum-z-top"><span>OXO STUDIO / KAIROS ARCHIVE</span><span>VIRTUAL MUSEUM / 01—03</span></div>
        <div className="museum-z-captions">
          <div className="museum-z-stage"><small>01 / INGRESSO</small><h2>ENTRA<br/>NEL MUSEO.</h2><p>Un percorso nello spazio, dalla collezione alla singola opera.</p></div>
          <div className="museum-z-stage"><small>02 / OPERA</small><h2>OGNI OPERA.<br/>UNA STORIA.</h2><p>Ritratto romano in marmo, 175–200 d.C. — esempio illustrativo.</p></div>
          <div className="museum-z-stage"><small>03 / FASCICOLO</small><h2>OGNI DATO.<br/>COLLEGATO.</h2><p>Schede, fotografie e relazioni rimangono riconducibili al bene.</p></div>
        </div>
        <div className="museum-z-bottom"><span>SCORRI / ASSE Z ↓</span><div className="museum-z-progress"><i/></div><span>OPERA / DOCUMENTI</span></div>
      </div>
    </div>
    <div className="museum-z-static">
      <p className="museum-z-kicker">01—03 / PERCORSO MUSEALE</p>
      <h2>DAL MUSEO<br/>AL FASCICOLO.</h2>
      <figure><img src="/img/portfolio/ritratto-romano.webp" alt="Ritratto romano in marmo con capelli ricci e barba" width="719" height="893" loading="lazy"/><figcaption>Ritratto romano, 175–200 d.C. / esempio illustrativo</figcaption></figure>
      <div className="museum-z-static-docs">{documents.map(([id,title,copy])=><article key={id}><small>{id}</small><h3>{title}</h3><p>{copy}</p></article>)}</div>
    </div>
    <p className="museum-z-credit">Opera di riferimento: <a href="https://www.clevelandart.org/art/1952.260" target="_blank" rel="noreferrer">The Cleveland Museum of Art</a>. Fascicolo e allegati illustrativi, non documenti originali dell’opera.</p>
  </section>;
}
