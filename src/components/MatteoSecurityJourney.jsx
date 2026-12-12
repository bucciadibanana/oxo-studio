import { useLayoutEffect,useRef,useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./matteo-security-journey.css";
gsap.registerPlugin(ScrollTrigger);
const chapters=[
 {title:["INTELLIGENZA.","PROTETTA."],label:"AI / SECURITY ARCHITECTURE",copy:"La sicurezza è una rete di controlli distribuiti dentro l’architettura.",ids:[],color:"#86d2e6"},
 {title:["IDENTITÀ.","CONFINI."],label:"IDENTITY / ISOLATION",copy:"Autenticazione, permessi dell’organizzazione e separazione dei dati.",ids:[0,1,2],color:"#8ab9dd"},
 {title:["DATI.","VERIFICATI."],label:"INPUT / VALIDATION",copy:"Controlli sui file, sui dati e sulla struttura delle informazioni.",ids:[3,6,9],color:"#83cfc0"},
 {title:["SERVIZI.","AUTENTICATI."],label:"API / SERVICE AUTH",copy:"Controllo degli accessi alle API e autenticazione dei messaggi tramite HMAC-SHA256.",ids:[4,5],color:"#c1a7de"},
 {title:["ARCHITETTURA.","DISTRIBUITA."],label:"INFRASTRUCTURE / DEFENSE",copy:"Separazione dei servizi, gestione dei segreti, protezione del perimetro e monitoraggio.",ids:[7,8,10,11],color:"#91b2e9"},
 {title:["TRUST.","THE SYSTEM."],label:"DEFENSE IN DEPTH",copy:"Dodici controlli. Un’architettura a più livelli.",ids:[],color:"#9bd6df"}
];
const last=chapters.length-1,travel=.82;
const motionQuery="(prefers-reduced-motion: no-preference) and (min-width: 900px) and (min-height: 660px), (prefers-reduced-motion: no-preference) and (max-width: 899px) and (min-height: 680px)";
const num=n=>String(n).padStart(2,"0");
function FallbackModel(){
  const folds=["M160 75C120 51 84 80 93 118S63 151 81 181 65 235 99 251 130 285 160 261","M151 99C118 83 105 120 123 143S89 181 112 209 110 247 150 245","M146 124Q98 142 139 175T142 222","M200 75C240 51 276 80 267 118S297 151 279 181 295 235 261 251 230 285 200 261","M209 99C242 83 255 120 237 143S271 181 248 209 250 247 210 245","M214 124Q262 142 221 175T218 222"];
  return <svg viewBox="0 0 360 400" fill="none" aria-hidden="true">
    <g stroke="currentColor">
      <ellipse cx="180" cy="320" rx="145" ry="36" opacity=".34"/><ellipse cx="180" cy="320" rx="115" ry="27" opacity=".55"/>
      <ellipse cx="180" cy="173" rx="157" ry="102" transform="rotate(-25 180 173)" opacity=".34"/>
      <ellipse cx="180" cy="173" rx="153" ry="96" transform="rotate(32 180 173)" opacity=".45"/>
      <path d="M170 57C134 39 105 49 83 74 42 100 44 138 60 163 35 191 52 229 81 240 86 272 129 295 170 269ZM190 57C226 39 255 49 277 74 318 100 316 138 300 163 325 191 308 229 279 240 274 272 231 295 190 269Z" fill="#35d8ff" fillOpacity=".08" strokeWidth="2"/>
      {folds.map(d=><path key={d} d={d} strokeWidth="1.5" opacity=".8"/>)}
      <path d="M180 63V270M165 270v23q15 17 30 0v-23" opacity=".8"/>
      {Array.from({length:18},(_,i)=><circle key={i} cx={180+94*Math.cos(i*2.399)} cy={170+99*Math.sin(i*2.399)} r={i%3===0?3:1.5} fill="currentColor" opacity=".8"/>)}
    </g>
  </svg>;
}


export default function MatteoSecurityJourney({controls}){
 const ref=useRef(null),triggerRef=useRef(null);
 const [active,setActive]=useState(0),[source,setSource]=useState("loading");
 const chapter=chapters[active];
 useLayoutEffect(()=>{
   const root=ref.current,stage=root.querySelector(".msz-stage"),canvas=root.querySelector("canvas");
   const mm=gsap.matchMedia();let closed=false;
   mm.add(motionQuery,()=>{
     let dead=false,engine,current=0,previous=-1;
     const state={progress:0},cursor={x:0,y:0};
     const update=()=>{
       current=state.progress;
       const index=Math.min(last,Math.round(Math.min(1,current/travel)*last));
       if(index!==previous){previous=index;setActive(index);}
       const drop=Math.max(0,Math.min(1,(current-travel)/(1-travel)));
       root.style.setProperty("--msz-descent",String(drop));
       root.style.setProperty("--msz-ui-alpha",String(1-Math.min(1,drop*3.4)));
       root.style.setProperty("--msz-black",String(Math.max(0,(drop-.78)/.22)));
       root.dataset.descending=drop>.24?"true":"false";
       engine?.update(current,cursor);
     };
     root.dataset.active="true";
     import("./matteoSecurityScene.js").then(async ({mountMatteoSecurityScene})=>{
       if(dead||closed)return;
       try{
         const mounted=await mountMatteoSecurityScene(canvas,{palette:chapters.map(c=>c.color),onReady:()=>{if(!dead)root.dataset.ready="true";},onUnavailable:()=>{if(!dead)delete root.dataset.ready;},onModel:value=>{if(!dead)setSource(value);}});
         if(dead||closed){mounted.dispose();return;}engine=mounted;engine.update(current,cursor);
       }catch{/* The accessible editorial version remains available. */}
     }).catch(()=>{});
     const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{
       trigger:root,pin:stage,start:"top top",end:()=>"+="+Math.round(stage.offsetHeight*(window.innerWidth<900?6.6:8.0)),
       scrub:1.05,anticipatePin:1,invalidateOnRefresh:true,refreshPriority:2
     }});
     triggerRef.current=tl.scrollTrigger;
     tl.fromTo(root.querySelector(".msz-visual"),{clipPath:"inset(5% 8% 7% 8%)",scale:.96},{clipPath:"inset(0% 0% 0% 0%)",scale:1,duration:.06,ease:"sine.inOut"},0)
       .to(state,{progress:1,duration:.94,onUpdate:update},.06)
       .fromTo(root.querySelector(".msz-progress i"),{scaleX:0},{scaleX:1,duration:1},0);
     const px=gsap.quickTo(cursor,"x",{duration:.6,ease:"power2.out",onUpdate:update});
     const py=gsap.quickTo(cursor,"y",{duration:.6,ease:"power2.out",onUpdate:update});
     const move=e=>{if(e.pointerType==="touch")return;const b=stage.getBoundingClientRect();px((e.clientX-b.left)/Math.max(1,b.width)-.5);py((e.clientY-b.top)/Math.max(1,b.height)-.5);};
     const leave=()=>{px(0);py(0);};
     if(matchMedia("(hover:hover) and (pointer:fine)").matches){stage.addEventListener("pointermove",move,{passive:true});stage.addEventListener("pointerleave",leave);}
     const frame=requestAnimationFrame(()=>ScrollTrigger.refresh());
     return()=>{
       dead=true;cancelAnimationFrame(frame);engine?.dispose();
       stage.removeEventListener("pointermove",move);stage.removeEventListener("pointerleave",leave);
       px.tween.kill();py.tween.kill();triggerRef.current=null;
       delete root.dataset.ready;delete root.dataset.active;delete root.dataset.descending;
       ["--msz-descent","--msz-ui-alpha","--msz-black"].forEach(k=>root.style.removeProperty(k));
       if(!closed)setActive(0);
     };
   },root);
   return()=>{closed=true;mm.revert();};
 },[]);
 const jump=i=>{
   const t=triggerRef.current;
   if(t){window.scrollTo({top:t.start+(t.end-t.start)*(.06+.94*travel*i/last),behavior:"smooth"});}
   else{setActive(i);ref.current?.querySelector('[data-msz-static="'+i+'"]')?.scrollIntoView({block:"start"});}
 };
 const finish=()=>{
   const t=triggerRef.current;
   if(t)window.scrollTo({top:t.start+(t.end-t.start)*(.06+.94*.995),behavior:"smooth"});
   else document.getElementById("matteo-technical-infrastructure")?.scrollIntoView();
 };
 return <div ref={ref} className="msz-journey msz-neural msz-immersive msz-cinema msz-industrial" data-scene={active} style={{"--msz-accent":chapter.color}} aria-label="Percorso illustrativo di sicurezza applicativa">
   <div className="msz-stage">
     <div className="msz-visual" aria-hidden="true">
       <div className="msz-fallback"><FallbackModel/></div>
       <canvas/>
       <div className="msz-vignette"/>
     </div>
     <div className="msz-blackout" aria-hidden="true"/>
     <header className="msz-minimal-top"><span>OXO STUDIO / SECURITY ARCHITECTURE</span><span>{num(active+1)} / {num(chapters.length)}</span></header>
     <div className="msz-immersive-copy">
       <article className="msz-caption msz-caption-current" key={active}>
         <small>{chapter.label}</small>
         <h3>{chapter.title.map((line,i)=><span className="msz-title-line" key={line}><span style={{"--msz-delay":i*55+"ms"}}>{line}</span></span>)}</h3>
         <p>{chapter.copy}</p>
         {chapter.ids.length>0&&<p className="msz-control-names">{chapter.ids.map(i=>controls[i]).join(" / ")}</p>}
       </article>
     </div>
     <nav className="msz-minimal-nav" aria-label="Capitoli della sicurezza">
       <button type="button" onClick={()=>jump(Math.max(0,active-1))} disabled={active===0}>Indietro</button>
       <div className="msz-minimal-dots">{chapters.map((c,i)=><button type="button" key={c.label} aria-label={c.label} aria-current={i===active?"step":undefined} onClick={()=>jump(i)}/>)}</div>
       <button type="button" onClick={()=>active===last?finish():jump(active+1)}>{active===last?"Continua":"Avanti"}</button>
       <button type="button" className="msz-skip" onClick={()=>document.getElementById("matteo-technical-infrastructure")?.scrollIntoView({behavior:"smooth"})}>Salta</button>
     </nav>
     <div className="msz-progress" aria-hidden="true"><i/></div>
     <p className="msz-attribution">Rappresentazione illustrativa{source==="mri"&&<> · <a href="/models/brain-license.md" target="_blank" rel="noreferrer">MRI: Nevit Dilmen, CC BY-SA 3.0</a></>}</p>
   </div>
   <div className="msz-static">
     {chapters.map((c,i)=><article key={c.label} data-msz-static={i}><small>{c.label}</small><h3>{c.title.join(" ")}</h3><p>{c.copy}</p>{c.ids.length>0&&<ul>{c.ids.map(id=><li key={id}>{controls[id]}</li>)}</ul>}</article>)}
     <p>Modello anatomico: <a href="https://commons.wikimedia.org/wiki/File:3DPX-003765_3DModel_of_Brain_Nevit_Dilmen.stl">Nevit Dilmen</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> · <a href="/models/nevit-brain.stl" download>STL originale</a>. Visualizzazione concettuale.</p>
   </div>
 </div>;
}
