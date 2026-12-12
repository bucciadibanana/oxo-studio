import { useLayoutEffect,useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./gabriele-bibliographic-journey.css";
gsap.registerPlugin(ScrollTrigger);
const chapters=[
 {label:"03 / CATALOGUED BY DESIGN",lines:["DAL LIBRO.","AL RECORD."],copy:"Catalogare significa trasformare un documento in un record preciso, interrogabile e interoperabile: descrizione, standard e accesso diventano un unico sistema.",side:"left"},
 {label:"02 / CONTROLLO BIBLIOGRAFICO",lines:["NOMI.","RELAZIONI."],copy:"Descrizione, punti di accesso e controllo di autorità. MARC 21 e UNIMARC organizzano i dati per lo scambio bibliografico.",side:"right"},
 {label:"03 / INTEROPERABILITÀ",lines:["CATALOGHI.","CONNESSI."],copy:"Il BID identifica la notizia bibliografica in SBN. L’OPAC ne consente la consultazione; Z39.50 permette di cercare e recuperare record da cataloghi compatibili.",side:"left"}
];
const unit=x=>Math.max(0,Math.min(1,x));
function Fallback(){
 return <svg viewBox="0 0 640 440" fill="none" aria-hidden="true">
   <path d="M320 99Q215 35 64 77v278q155-36 256 26 101-62 256-26V77q-151-42-256 22Z" fill="#15232f" stroke="#7197aa" strokeWidth="2"/>
   <path d="M320 110v259M80 89q126-29 226 27v242q-105-47-226-21Zm480 0q-126-29-226 27v242q105-47 226-21Z" stroke="#a2c4d6" strokeWidth="2"/>
   {Array.from({length:9},(_,i)=><g key={i} stroke="#9ab4c7" strokeOpacity=".6"><path d={"M104 "+(132+i*22)+"q96-17 179 16"}/><path d={"M357 "+(148+i*22)+"q84-33 179-16"}/></g>)}
   <path d="M64 355l-12 12q164-23 268 27 104-50 268-27l-12-12" stroke="#91cfff" strokeWidth="2"/>
 </svg>;
}
export default function GabrieleBibliographicJourney({children}){
 const ref=useRef(null);
 useLayoutEffect(()=>{
   const root=ref.current,stage=root.querySelector(".gbj-stage"),canvas=stage.querySelector("canvas");
   const track=root.querySelector(".gbj-track"),beats=Array.from(track.querySelectorAll(".gbj-chapter")),header=track.querySelector("[data-gab-records-header]");
   const mm=gsap.matchMedia();
   mm.add("(prefers-reduced-motion: no-preference) and (min-height: 480px)",()=>{
     let dead=false,engine,st,refreshFrame=0;
     const state={fraction:0},cursor={x:0,y:0};
     let knots=[[0,0],[1,1]];
     const measure=()=>{
       const vh=stage.offsetHeight||window.innerHeight,total=Math.max(1,(st?.end||vh)-(st?.start||0));
       const rootTop=root.getBoundingClientRect().top;
       const center=el=>el.getBoundingClientRect().top-rootTop+el.offsetHeight*.5-vh*.5;
       let previous=0;
       knots=[[0,0],...beats.map((el,i)=>{
         const at=Math.min(total*.76,Math.max(previous+1,center(el)));previous=at;return [at,[.12,.235,.337][i]];
       }),[Math.min(total-1,Math.max(previous+1,header?center(header):previous+vh)),.55],[total,1]];
       knots.sort((a,b)=>a[0]-b[0]);
     };
     const update=()=>{
       const total=Math.max(1,(st?.end||1)-(st?.start||0)),d=state.fraction*total;
       let i=0;while(i<knots.length-2&&d>knots[i+1][0])i++;
       const a=knots[i],b=knots[i+1],p=a[1]+(b[1]-a[1])*unit((d-a[0])/Math.max(1,b[0]-a[0]));
       root.style.setProperty("--gbj-shade",String(unit((p-.43)/.16)));
       root.style.setProperty("--gbj-exit",String(unit((state.fraction-.94)/.06)));
       engine?.update(p,{x:cursor.x,y:cursor.y});
     };
     root.dataset.active="true";
     const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{trigger:root,pin:stage,pinSpacing:false,start:"top top",end:"bottom bottom",scrub:.90,anticipatePin:1,invalidateOnRefresh:true,refreshPriority:2,onRefresh:()=>{measure();update();}}});
     st=tl.scrollTrigger;measure();tl.to(state,{fraction:1,duration:1,onUpdate:update});
     for(const el of beats){
       const lines=el.querySelectorAll(".gbj-title-line>span"),meta=el.querySelectorAll("[data-gbj-meta]");
       const animation=gsap.timeline({scrollTrigger:{trigger:el,start:"top 90%",end:"top 26%",scrub:.5,invalidateOnRefresh:true}});
       animation.fromTo(lines,{yPercent:-115,rotateX:68,transformPerspective:900,transformOrigin:"top center"},{yPercent:0,rotateX:0,duration:.72,stagger:.10,ease:"power3.out"},0);
       animation.fromTo(meta,{y:-18,opacity:0},{y:0,opacity:1,duration:.48,stagger:.12,ease:"power2.out"},.12);
     }
     if(header){
       const t=gsap.timeline({scrollTrigger:{trigger:header,start:"top 94%",end:"top 35%",scrub:.5,invalidateOnRefresh:true}});
       t.fromTo(header.querySelectorAll("[data-gab-records-line]"),{yPercent:-110,rotateX:65,transformPerspective:900,transformOrigin:"top center"},{yPercent:0,rotateX:0,duration:.75,stagger:.10,ease:"power3.out"});
     }
     track.querySelectorAll("[data-stack-lane]").forEach(lane=>{
       gsap.fromTo(lane.querySelectorAll("h3,p,.gab-pill"),{y:-25,opacity:0},{y:0,opacity:1,stagger:.04,ease:"power2.out",scrollTrigger:{trigger:lane,start:"top 91%",end:"top 38%",scrub:.55}});
     });
     const px=gsap.quickTo(cursor,"x",{duration:.60,ease:"power2.out",onUpdate:update}),py=gsap.quickTo(cursor,"y",{duration:.60,ease:"power2.out",onUpdate:update});
     const move=e=>{if(e.pointerType==="touch")return;const r=stage.getBoundingClientRect();px(unit((e.clientX-r.left)/Math.max(1,r.width))-.5);py(unit((e.clientY-r.top)/Math.max(1,r.height))-.5);};
     const leave=()=>{px(0);py(0);};
     if(matchMedia("(hover:hover) and (pointer:fine)").matches){root.addEventListener("pointermove",move,{passive:true});root.addEventListener("pointerleave",leave);}
     const fail=()=>{if(!dead){delete root.dataset.ready;root.dataset.failed="true";}};
     import("./gabrieleBibliographicScene.js").then(({mountGabrieleBibliographicScene})=>{
       if(dead)return;
       try{
         engine=mountGabrieleBibliographicScene(canvas,{onReady:()=>{if(!dead){root.dataset.ready="true";delete root.dataset.failed;}},onUnavailable:fail});
         update();
       }catch(e){console.warn("OXO bibliography scene:",e.message);fail();}
     }).catch(fail);
     refreshFrame=requestAnimationFrame(()=>{ScrollTrigger.sort();ScrollTrigger.refresh();measure();update();});
     return ()=>{
       dead=true;cancelAnimationFrame(refreshFrame);engine?.dispose();
       root.removeEventListener("pointermove",move);root.removeEventListener("pointerleave",leave);px.tween.kill();py.tween.kill();
       delete root.dataset.ready;delete root.dataset.active;delete root.dataset.failed;
       root.style.removeProperty("--gbj-shade");root.style.removeProperty("--gbj-exit");
     };
   },root);
   return()=>mm.revert();
 },[]);
 return <div ref={ref} className="gbj" role="region" aria-label="Percorso tridimensionale di biblioteconomia">
   <div className="gbj-stage">
     <div className="gbj-fallback"><Fallback/></div>
     <canvas aria-hidden="true"/>
     <div className="gbj-vignette" aria-hidden="true"/>
     <div className="gbj-shade" aria-hidden="true"/>
     <div className="gbj-blackout" aria-hidden="true"/>
     <a className="gbj-skip" href="#gab-bibliographic-systems">Vai ai sistemi bibliografici</a>
   </div>
   <div className="gbj-track">
     {chapters.map((chapter,i)=><article className={"gbj-chapter gbj-"+chapter.side} key={chapter.label}>
       <div className="gbj-copy">
         <p className="gbj-label" data-gbj-meta>{chapter.label}</p>
         <h2 className="avant-legato-font">{chapter.lines.map(line=><span className="gbj-title-line" key={line}><span>{line}</span></span>)}</h2>
         <p className="gbj-description" data-gbj-meta>{chapter.copy}</p>
         <div className="gbj-progress" aria-hidden="true" data-gbj-meta>{chapters.map((_,j)=><i key={j} data-current={i===j?"true":"false"}/>)}</div>
       </div>
     </article>)}
     {children}
   </div>
 </div>;
}
