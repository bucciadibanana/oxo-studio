import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./museum-scroll-journey.css";

gsap.registerPlugin(ScrollTrigger);
const documents = [
  ["01","Documentazione storica","Fonti / inventari / manoscritti"],
  ["02","Documentazione fotografica","Immagini / dettagli / acquisizioni"],
  ["03","Rapporti conservativi","Condizioni / osservazioni / fatture"],
  ["04","Restauri","Cronologia / interventi / relazioni"],
  ["05","Manutenzione","Controlli / attività programmate"],
  ["06","Assicurazione","Polizze / documenti collegati"],
];
const phases=[
  ["01 / INGRESSO","ENTRA","NEL MUSEO.","Attraversa il portico e percorri il corridoio fino alla sala espositiva."],
  ["02 / CEI","IDENTITÀ.","CONTESTO.","La scheda CEI collega identificazione, descrizione, materiali, cronologia e collocazione."],
  ["03 / ALLEGATI","OGNI FONTE.","COLLEGATA.","Il fascicolo raccoglie la documentazione relativa alla stessa opera."],
  ["04 / ESTRAZIONE","DAL DOCUMENTO","AL DATO.","OCR e HTR supportano la trascrizione, con confronto dell’originale e revisione del professionista."],
  ["05 / OPERA","LA MATERIA.","LA MEMORIA.","Una scultura rinascimentale in nuvola di punti conclude il percorso."],
];
function Panels(){
 return <>
  <div className="museum-z-panel museum-z-cei"><header>CEI / SCHEDA DIMOSTRATIVA <span>01</span></header><dl>{[["Oggetto","Statua"],["Materia e tecnica","Marmo / scultura"],["Soggetto","Figura umana"],["Cronologia","Da verificare"],["Collocazione","Sala espositiva"],["Inventario","DEMO-001"]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><footer>DATI DI ESEMPIO / VALIDAZIONE PROFESSIONALE</footer></div>
  <div className="museum-z-panel museum-z-files"><header>FASCICOLO DELL’OPERA <span>06 ALLEGATI</span></header><div className="museum-z-doc-grid">{documents.map(([id,title,copy])=><div className="museum-z-doc" key={id}><span>{id} / PDF · RECORD</span><b>{title}</b><div className="museum-z-doc-lines"><i/><i/><i/></div><small>{copy}</small></div>)}</div></div>
  <div className="museum-z-panel museum-z-extract"><header>DOCUMENTAZIONE STORICA <span>OCR / HTR</span></header><div className="museum-z-extract-grid"><div><small>01 / TRASCRIZIONE</small><p className="museum-z-extracted-text">Si registra la presenza di una statua in marmo nella sala espositiva. Si richiede un controllo dello stato conservativo.</p><span className="museum-z-review">DA REVISIONARE</span></div><div className="museum-z-paper"><small>02 / DOCUMENTO ORIGINALE</small><p>Registro delle opere</p><p>Si registra la presenza di una statua in marmo nella sala espositiva.</p><p>Si richiede un controllo dello stato conservativo.</p><i className="museum-z-scanline"/></div></div><footer>SIMULAZIONE / TESTO MODIFICABILE NEL SOFTWARE</footer></div>
 </>;
}
export default function MuseumScrollJourney({children}){
 const root=useRef(null);
 useLayoutEffect(()=>{
  const section=root.current, viewport=section.querySelector(".museum-z-viewport"), canvas=viewport.querySelector("canvas");
  const hero=section.querySelector(".museum-opening");
  if(!hero)return;
  const heroText=hero.querySelectorAll(".portfolio-hero-heading,.portfolio-hero-copy,.portfolio-hero-footer");
  const heroScene=hero.querySelector(".portfolio-hero-scene");
  const stages=Array.from(section.querySelectorAll(".museum-z-stage")), panels=Array.from(section.querySelectorAll(".museum-z-viewport .museum-z-panel"));
  const progress=section.querySelector(".museum-z-progress i"), cards=section.querySelectorAll(".museum-z-viewport .museum-z-doc"), scan=section.querySelector(".museum-z-viewport .museum-z-scanline");
  const media=gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)",()=>{
   let disposed=false, scene, current=0, tl;
   let refreshFrame=0;
   let lastOverlap=-1;
   let finalRefreshDone=false;
   const scheduleRefresh=()=>{
    if(refreshFrame||disposed)return;
    refreshFrame=requestAnimationFrame(()=>{refreshFrame=0;if(!disposed)ScrollTrigger.refresh();});
   };
   const mobile=()=>window.matchMedia("(max-width: 767px)").matches;
   section.dataset.journeyActive="true";

   gsap.set(viewport,{autoAlpha:0});
   gsap.set(stages,{autoAlpha:0,y:18});gsap.set(stages[0],{autoAlpha:1,y:0});
   gsap.set(panels,{autoAlpha:0,z:-100,y:22,scale:.97});gsap.set(cards,{opacity:.2,y:12});
   import("./museumJourneyScene.js").then(({mountMuseumJourney})=>{
    if(disposed)return;
    try{scene=mountMuseumJourney(canvas);scene.update(current);section.dataset.sceneReady="true";}
    catch{section.dataset.sceneReady="false";}
   }).catch(()=>{if(!disposed)section.dataset.sceneReady="false";});
   const state={progress:0};
   tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:section,start:"top top",end:()=>"+="+Math.round(window.innerHeight*(mobile()?9.5:11)),pin:section.querySelector(".museum-z-pinned"),scrub:1.15,anticipatePin:1,invalidateOnRefresh:true}});
   tl.to(state,{progress:1,duration:1,onUpdate:()=>{current=state.progress;section.dataset.phase=current>=.85?"statue":current>=.30?"records":"entrance";section.style.setProperty("--museum-finale",String(gsap.utils.clamp(0,1,(current-.81)/.14)));scene?.update(current);}},0).to(progress,{scaleX:1,duration:1},0);
   tl.to(heroText,{autoAlpha:0,y:-18,duration:.115,ease:"sine.inOut"},.005).to(heroScene,{scale:()=>mobile()?1.85:2.4,xPercent:()=>mobile()?0:-18,duration:.20,ease:"sine.inOut"},0).to(viewport,{autoAlpha:1,duration:.12,ease:"sine.inOut"},.075).to(hero,{autoAlpha:0,duration:.07,ease:"sine.inOut"},.18);
   [.30,.48,.66,.85].forEach((at,i)=>{tl.to(stages[i],{autoAlpha:0,y:-12,duration:.075,ease:"sine.inOut"},at-.035).to(stages[i+1],{autoAlpha:1,y:0,duration:.075,ease:"sine.inOut"},at);});
   tl.to(panels[0],{autoAlpha:1,z:0,y:0,scale:1,duration:.08,ease:"sine.inOut"},.30).to(panels[0],{autoAlpha:0,z:70,y:-12,scale:1.025,duration:.055,ease:"sine.inOut"},.445)
     .to(panels[1],{autoAlpha:1,z:0,y:0,scale:1,duration:.08,ease:"sine.inOut"},.48).to(cards,{opacity:1,y:0,duration:.05,stagger:.009},.50)
     .to(panels[1],{autoAlpha:0,z:70,y:-12,scale:1.025,duration:.055,ease:"sine.inOut"},.625).to(panels[2],{autoAlpha:1,z:0,y:0,scale:1,duration:.08,ease:"sine.inOut"},.66)
     .fromTo(scan,{top:"8%"},{top:"88%",duration:.10},.70)
     .to(panels[2],{autoAlpha:0,z:70,y:-12,scale:1.025,duration:.07,ease:"sine.inOut"},.795);
   // Preserve the approved dissolve in the original pinned timeline.
   // Bring the real recipients section upward over the outgoing viewport
   // at the same time. Its layout position is preserved after the handoff.
   const next=section.nextElementSibling;
   tl.to(section.querySelector(".museum-z-exit-veil"),{opacity:1,duration:.075,ease:"sine.inOut"},.925)
     .to([stages[4],section.querySelector(".museum-z-bottom"),section.querySelector(".museum-z-top")],{autoAlpha:0,y:-16,duration:.06,ease:"sine.inOut"},.935);
   if(next?.id==="museum-destinatari"){
    const letters=next.querySelectorAll("h2 [data-oxo-letter]");
    const copy=next.querySelector("[data-museum-handoff-copy]");
    const label=next.querySelector(".portfolio-editorial-label");
    gsap.set(letters,{yPercent:-145,rotateX:88,opacity:0,transformOrigin:"50% 0%"});
    gsap.set([copy,label].filter(Boolean),{y:20,opacity:0});
    tl.to(letters,{yPercent:0,rotateX:0,opacity:1,duration:.032,stagger:{amount:.024},ease:"power4.out"},.944)
      .to([copy,label].filter(Boolean),{y:0,opacity:1,duration:.035,ease:"power3.out"},.955);
    const lift={value:0};
    const applyLift=()=>{
     section.style.setProperty("--museum-overlap",lift.value+"px");
     // During the handoff the actual document positions move by almost a viewport.
     // Correct cached start/end positions of all downstream scroll triggers without
     // refreshing the pinned timeline on every animation frame.
     const delta=lastOverlap<0?lift.value:lift.value-lastOverlap;
     lastOverlap=lift.value;
     if(Math.abs(delta)>.001){
      ScrollTrigger.getAll().forEach(st=>{
       const target=st.trigger;
       if(st===tl.scrollTrigger||!target||!(target===next||next.contains(target)||(next.compareDocumentPosition(target)&Node.DOCUMENT_POSITION_FOLLOWING)))return;
       if(st.isActive||st.progress>=1)return;
       st.setPositions(st.start-delta,st.end-delta);
      });
     }
     if(current>=.999&&!finalRefreshDone){finalRefreshDone=true;scheduleRefresh();}
     else if(current<.925){finalRefreshDone=false;}
    };
    tl.to(lift,{value:()=>section.querySelector(".museum-z-pinned").offsetHeight*.96,duration:.075,ease:"none",onUpdate:applyLift},.925);
   }
   return()=>{cancelAnimationFrame(refreshFrame);section.style.removeProperty("--museum-finale");section.style.removeProperty("--museum-overlap");disposed=true;scene?.dispose();delete section.dataset.journeyActive;delete section.dataset.sceneReady;delete section.dataset.phase;};
  });
  return()=>media.revert();
 },[]);
 return <section ref={root} id="museum-journey" className="museum-z-journey" aria-label="Percorso museale e fascicolo digitale">
  <div className="museum-z-pinned">{children}
  <div className="museum-z-viewport">
   <div className="museum-z-scene" aria-hidden="true"><canvas className="museum-z-canvas"/><div className="museum-z-fallback"><svg viewBox="0 0 300 400"><path d="M25 350H275M50 350V140H250V350M35 140L150 55L265 140Z M85 140V350M125 140V350M175 140V350M215 140V350" fill="none" stroke="#718a9f"/></svg></div></div>
   <div className="museum-z-overlay"><div className="museum-z-top"><span>OXO STUDIO / KAIROS ARCHIVE</span><span>VIRTUAL MUSEUM / 01—05</span></div><div className="museum-z-captions">{phases.map(([label,a,b,copy])=><div key={label} className="museum-z-stage"><small>{label}</small><h2>{a}<br/>{b}</h2><p>{copy}</p></div>)}</div><div className="museum-z-bottom"><span>SCORRI / ASSE Z ↓</span><div className="museum-z-progress"><i/></div><span>CEI / DOCUMENTI / ESTRAZIONE</span></div></div>
   <div className="museum-z-panels"><Panels/></div>
   <div className="museum-z-exit-veil" aria-hidden="true"/>
  </div>
  </div>
  <div className="museum-z-static"><p className="museum-z-kicker">01—05 / PERCORSO MUSEALE</p><h2>DAL MUSEO<br/>AL FASCICOLO.</h2><p>Identificazione dell’opera, scheda CEI, documentazione e trascrizione.</p><Panels/></div>

 </section>;
}
