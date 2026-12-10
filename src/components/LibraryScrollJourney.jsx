import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./museum-scroll-journey.css";
import "./library-scroll-journey.css";

gsap.registerPlugin(ScrollTrigger);
const documents=[
 ["01","Inventario","Numero di ingresso / consistenza"],
 ["02","Collocazione","Sala / scaffale / posizione"],
 ["03","Catalogo","Titolo / autore / edizione"],
 ["04","Localizzazione","Riscontro bibliografico / SBN"],
 ["05","Prestiti","Scadenze / restituzioni"],
 ["06","Lettori","Ricerca / disponibilità"]
];
const phases=[
 ["01 / INGRESSO","ENTRA","IN BIBLIOTECA.","Un viaggio attraverso il patrimonio e la sua identità digitale."],
 ["02 / CATALOGO","DAL LIBRO","ALLA SCHEDA.","Acquisizione del frontespizio, metadati bibliografici e riscontro SBN tramite Z39.50."],
 ["03 / INVENTARIO","OGNI VOLUME.","AL SUO POSTO.","Collocazioni, inventario e consistenza delle raccolte, sempre riconducibili al catalogo."],
 ["04 / CIRCOLAZIONE","LA CULTURA","IN MOVIMENTO.","Prestiti, restituzioni e servizi digitali per i lettori con Kairos Library."],
 ["05 / CONOSCENZA","LA MEMORIA.","SI APRE.","La conoscenza attraversa il tempo."]
];
function Panels(){
 return <>
  <div className="museum-z-panel"><header>CATALOGO BIBLIOGRAFICO <span>DEMO / MARC 21</span></header><dl>{[["100","Manzoni, Alessandro"],["245","I promessi sposi"],["264","Milano : Guglielmini e Redaelli, 1840"],["300","Descrizione fisica da verificare"],["Riscontro","SBN / Z39.50"],["Stato","Da revisionare"]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><footer>ESEMPIO ILLUSTRATIVO / CONTROLLO DEL CATALOGATORE</footer></div>
  <div className="museum-z-panel"><header>GESTIONE DELLE RACCOLTE <span>06 MODULI</span></header><div className="museum-z-doc-grid">{documents.map(([id,title,copy])=><div className="museum-z-doc" key={id}><span>{id} / KAIROS</span><b>{title}</b><div className="museum-z-doc-lines"><i/><i/><i/></div><small>{copy}</small></div>)}</div></div>
  <div className="museum-z-panel"><header>KAIROS LIBRARY <span>CIRCOLAZIONE / DEMO</span></header><div className="museum-z-extract-grid"><div><small>01 / BIBLIOTECARIO</small><p>Prestito registrato</p><p>Scadenza e calendario restituzioni</p><span className="museum-z-review">GESTIONE DELLE RACCOLTE</span></div><div><small>02 / LETTORE</small><p>Esplora il catalogo</p><p>Consulta disponibilità e prestiti personali.</p><i className="museum-z-scanline"/></div></div><footer>INTERFACCE DIMOSTRATIVE</footer></div>
 </>;
}
export default function LibraryScrollJourney({children}){
 const root=useRef(null);
 useLayoutEffect(()=>{
  const section=root.current, viewport=section.querySelector(".museum-z-viewport"), canvas=viewport.querySelector("canvas");
  const hero=section.querySelector(".library-opening");
  if(!hero)return;
  const heroText=hero.querySelectorAll(".portfolio-hero-heading,.portfolio-hero-copy,.portfolio-hero-footer,.library-opening-copy");
  const heroScene=hero.querySelector(".portfolio-hero-scene");
  const heroModel=hero.querySelector(".architecture-scene--library");
  const heroCanvas=heroModel.querySelector("canvas");
  const stages=Array.from(section.querySelectorAll(".museum-z-stage")), panels=Array.from(section.querySelectorAll(".museum-z-viewport .museum-z-panel"));
  const progress=section.querySelector(".museum-z-progress i"), cards=section.querySelectorAll(".museum-z-viewport .museum-z-doc"), scan=section.querySelector(".museum-z-viewport .museum-z-scanline");
  const media=gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)",()=>{
   let disposed=false, scene, current=0, tl;
   const mobile=()=>window.matchMedia("(max-width: 767px)").matches;
   section.dataset.journeyActive="true";

   gsap.set(viewport,{autoAlpha:0});
   gsap.set(stages,{autoAlpha:0,y:18});gsap.set(stages[0],{autoAlpha:0,y:18});
   gsap.set(panels,{autoAlpha:0,z:-100,y:22,scale:.97});gsap.set(cards,{opacity:.2,y:12});
   import("./libraryJourneyScene.js").then(({mountLibraryJourney})=>{
    if(disposed)return;
    try{scene=mountLibraryJourney(canvas);scene.update(current);section.dataset.sceneReady="true";}
    catch{section.dataset.sceneReady="false";}
   }).catch(()=>{if(!disposed)section.dataset.sceneReady="false";});
   const state={progress:0};
   tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:section,start:"top top",end:()=>"+="+Math.round(section.querySelector(".museum-z-pinned").offsetHeight*(mobile()?9.5:11)),pin:section.querySelector(".museum-z-pinned"),scrub:0.85,anticipatePin:1,invalidateOnRefresh:true}});
   tl.to(state,{progress:1,duration:1,onUpdate:()=>{current=state.progress;section.dataset.phase=current>=.85?"statue":current>=.30?"records":"entrance";section.style.setProperty("--museum-finale",String(gsap.utils.clamp(0,1,(current-.81)/.14)));heroCanvas?.dispatchEvent(new CustomEvent("library:handoff",{detail:current}));scene?.update(current);}},0).to(progress,{scaleX:1,duration:1},0);
   // First move the existing header model to the centre and enlarge it.
   // Only after this zoom hand the architecture over to the split scene.
   const modelRect=()=>{const r=heroModel.getBoundingClientRect();const scale=Number(gsap.getProperty(heroModel,"scaleX"))||1;return {left:r.left-Number(gsap.getProperty(heroModel,"x")||0)+(r.width-r.width/scale)/2,top:r.top-Number(gsap.getProperty(heroModel,"y")||0)+(r.height-r.height/scale)/2,width:r.width/scale,height:r.height/scale};};
   const centreX=()=>{const r=modelRect(),v=viewport.getBoundingClientRect();return v.left+v.width/2-r.left-r.width/2;};
   const centreY=()=>{const r=modelRect(),v=viewport.getBoundingClientRect();return v.top+v.height/2-r.top-r.height/2;};
   tl.to(heroText,{autoAlpha:0,y:-18,duration:.045,ease:"sine.inOut"},0)
     .to(heroModel,{x:centreX,y:centreY,scale:()=>mobile()?1.3:1.85,transformOrigin:"50% 50%",duration:.065,ease:"sine.inOut"},0)
     .set(viewport,{autoAlpha:1},.21)
     .set(hero,{autoAlpha:0},.21)
     .to(stages[0],{autoAlpha:1,y:0,duration:.045,ease:"power3.out"},.23);
   [.30,.48,.66,.85].forEach((at,i)=>{tl.to(stages[i],{autoAlpha:0,y:-12,duration:.075,ease:"sine.inOut"},at-.035).to(stages[i+1],{autoAlpha:1,y:0,duration:.075,ease:"sine.inOut"},at);});
   // Editorial chapters: the camera discovers each bay before its information.
   panels.forEach((panel,i)=>{
    const start=[.245,.425,.605][i];
    const side=i===1?-1:1;
    panel.classList.add("library-record-projection");
    gsap.set(panel,{autoAlpha:0,z:0,y:24,x:mobile()?0:side*32,scale:1,clipPath:"inset(0 0 0 0)"});
    tl.to(panel,{autoAlpha:1,y:0,x:0,duration:.032,ease:"power3.out"},start+.060)
      .to(panel,{autoAlpha:0,y:-16,duration:.028,ease:"sine.inOut"},start+.145);
    const entries=panel.querySelectorAll("dl>div,.museum-z-doc,.museum-z-extract-grid>div");
    gsap.set(entries,{opacity:0,y:12});
    tl.to(entries,{opacity:1,y:0,duration:.022,stagger:{amount:.018},ease:"power2.out"},start+.075);
   });
   tl.fromTo(scan,{top:"8%"},{top:"88%",duration:.055},.695);
   // Preserve the approved dissolve in the original pinned timeline.
   // Bring the real recipients section upward over the outgoing viewport
   // at the same time. Its layout position is preserved after the handoff.
   const next=section.nextElementSibling;
   tl.to(section.querySelector(".museum-z-exit-veil"),{opacity:1,duration:.075,ease:"sine.inOut"},.925)
     .to([stages[4],section.querySelector(".museum-z-bottom"),section.querySelector(".museum-z-top")],{autoAlpha:0,y:-16,duration:.06,ease:"sine.inOut"},.935);
   if(next?.id==="library-destinatari"){
    const letters=next.querySelectorAll("h2 [data-oxo-letter]");
    const copy=next.querySelector("[data-library-handoff-copy]");
    const label=next.querySelector(".portfolio-editorial-label");
    gsap.set(letters,{yPercent:-145,rotateX:88,opacity:0,transformOrigin:"50% 0%"});
    gsap.set([copy,label].filter(Boolean),{y:20,opacity:0});
    tl.to(letters,{yPercent:0,rotateX:0,opacity:1,duration:.032,stagger:{amount:.024},ease:"power4.out"},.944)
      .to([copy,label].filter(Boolean),{y:0,opacity:1,duration:.035,ease:"power3.out"},.955);
    // The overlap is reserved in CSS from the outset. Native scrolling
    // brings the next section into the pinned frame; trigger positions stay fixed.

   }
   return()=>{heroCanvas?.dispatchEvent(new CustomEvent("library:handoff",{detail:0}));section.style.removeProperty("--museum-finale");disposed=true;scene?.dispose();delete section.dataset.journeyActive;delete section.dataset.sceneReady;delete section.dataset.phase;};
  });
  return()=>media.revert();
 },[]);
 return <section ref={root} id="library-journey" className="museum-z-journey library-z-journey" aria-label="Percorso immersivo nella biblioteca">
  <div className="museum-z-pinned">{children}
  <div className="museum-z-viewport">
   <div className="museum-z-scene" aria-hidden="true"><canvas className="museum-z-canvas"/><div className="museum-z-fallback"><svg viewBox="0 0 300 400"><path d="M25 350H275M50 350V140H250V350M35 140L150 55L265 140Z M85 140V350M125 140V350M175 140V350M215 140V350" fill="none" stroke="#718a9f"/></svg></div></div>
   <div className="museum-z-overlay"><div className="museum-z-top"><span>OXO STUDIO / KAIROS ARCHIVE</span><span>VIRTUAL LIBRARY / 01—05</span></div><div className="museum-z-captions">{phases.map(([label,a,b,copy])=><div key={label} className="museum-z-stage"><small>{label}</small><h2>{a}<br/>{b}</h2><p>{copy}</p></div>)}</div><div className="museum-z-bottom"><span>SCORRI / ASSE Z ↓</span><div className="museum-z-progress"><i/></div><span>CATALOGO / INVENTARIO / LETTORI</span></div></div>
   <div className="museum-z-panels library-accessible-panels"><Panels/></div>
   <div className="museum-z-exit-veil" aria-hidden="true"/>
  </div>
  </div>
  <div className="museum-z-static"><p className="museum-z-kicker">01—05 / PERCORSO BIBLIOTECARIO</p><h2>DAL LIBRO<br/>AL LETTORE.</h2><p>Catalogazione, inventario, circolazione e servizi per i lettori.</p><Panels/></div>

 </section>;
}
