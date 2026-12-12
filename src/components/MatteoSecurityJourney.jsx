import { useLayoutEffect,useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./matteo-security-journey.css";
gsap.registerPlugin(ScrollTrigger);
const motionQuery="(prefers-reduced-motion: no-preference) and (min-height: 480px)";
function FallbackModel(){
  const folds=["M160 75C120 51 84 80 93 118S63 151 81 181 65 235 99 251 130 285 160 261","M151 99C118 83 105 120 123 143S89 181 112 209 110 247 150 245","M146 124Q98 142 139 175T142 222","M200 75C240 51 276 80 267 118S297 151 279 181 295 235 261 251 230 285 200 261","M209 99C242 83 255 120 237 143S271 181 248 209 250 247 210 245","M214 124Q262 142 221 175T218 222"];
  return <svg viewBox="0 0 360 400" fill="none" aria-hidden="true">
    <g stroke="currentColor">
      <path d="M170 57C134 39 105 49 83 74 42 100 44 138 60 163 35 191 52 229 81 240 86 272 129 295 170 269ZM190 57C226 39 255 49 277 74 318 100 316 138 300 163 325 191 308 229 279 240 274 272 231 295 190 269Z" fill="#35d8ff" fillOpacity=".08" strokeWidth="2"/>
      {folds.map(d=><path key={d} d={d} strokeWidth="1.5" opacity=".8"/>)}
      <path d="M180 63V270M165 270v23q15 17 30 0v-23" opacity=".8"/>
      {Array.from({length:18},(_,i)=><circle key={i} cx={180+94*Math.cos(i*2.399)} cy={170+99*Math.sin(i*2.399)} r={i%3===0?3:1.5} fill="currentColor" opacity=".8"/>)}
    </g>
  </svg>;
}



export default function MatteoSecurityJourney(){
 const ref=useRef(null);
 useLayoutEffect(()=>{
   const root=ref.current,stage=root.querySelector(".msz-stage"),canvas=root.querySelector("canvas");
   const security=root.closest(".matteo-cinema-security"),next=security?.nextElementSibling;
   const heading=next?.querySelectorAll("[data-stack-heading]");
   const label=next?.querySelector("[data-stack-intro]");
   const mm=gsap.matchMedia();let closed=false;
   mm.add(motionQuery,()=>{
     let dead=false,engine,current=0;
     const state={progress:0},cursor={x:0,y:0};
     const update=()=>{
       current=state.progress;
       root.style.setProperty("--msz-black",String(Math.max(0,Math.min(1,(current-.88)/.12))));
       engine?.update(current,cursor);
     };
     root.dataset.active="true";security?.classList.add("matteo-brain-motion");
     import("./matteoSecurityScene.js").then(async ({mountMatteoSecurityScene})=>{
       if(dead||closed)return;
       try{
         const mounted=await mountMatteoSecurityScene(canvas,{onReady:()=>{if(!dead)root.dataset.ready="true";},onUnavailable:()=>{if(!dead)delete root.dataset.ready;}});
         if(dead||closed){mounted.dispose();return;}engine=mounted;engine.update(current,cursor);
       }catch{/* The drawing and subsequent real text remain available. */}
     }).catch(()=>{});
     const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{
       trigger:root,pin:stage,start:"top top",end:()=>"+="+Math.round(stage.offsetHeight*(window.innerWidth<900?2.45:2.8)),
       scrub:.92,anticipatePin:1,invalidateOnRefresh:true,refreshPriority:2
     }});
     tl.to(state,{progress:1,duration:1,onUpdate:update},0);
     // Animate the original DOM heading from the next section. It enters
     // naturally during the final 0.76 viewport of the pinned camera descent.
     if(heading?.length)tl.fromTo(heading,{yPercent:-105,opacity:0},{yPercent:0,opacity:1,duration:.19,stagger:.045,ease:"power2.out"},.755);
     if(label)tl.fromTo(label,{y:-12,opacity:0},{y:0,opacity:1,duration:.15,ease:"power2.out"},.745);
     const px=gsap.quickTo(cursor,"x",{duration:.6,ease:"power2.out",onUpdate:update});
     const py=gsap.quickTo(cursor,"y",{duration:.6,ease:"power2.out",onUpdate:update});
     const move=e=>{if(e.pointerType==="touch")return;const b=stage.getBoundingClientRect();px((e.clientX-b.left)/Math.max(1,b.width)-.5);py((e.clientY-b.top)/Math.max(1,b.height)-.5);};
     const leave=()=>{px(0);py(0);};
     if(matchMedia("(hover:hover) and (pointer:fine)").matches){stage.addEventListener("pointermove",move,{passive:true});stage.addEventListener("pointerleave",leave);}
     const frame=requestAnimationFrame(()=>{ScrollTrigger.sort();ScrollTrigger.refresh();});
     return()=>{
       dead=true;cancelAnimationFrame(frame);engine?.dispose();
       stage.removeEventListener("pointermove",move);stage.removeEventListener("pointerleave",leave);
       px.tween.kill();py.tween.kill();
       delete root.dataset.ready;delete root.dataset.active;root.style.removeProperty("--msz-black");
       security?.classList.remove("matteo-brain-motion");
     };
   },root);
   return()=>{closed=true;mm.revert();};
 },[]);
 return <div ref={ref} className="msz-journey msz-brain-only" role="region" aria-label="Cervello 3D e transizione verso l'infrastruttura tecnica">
   <div className="msz-stage">
     <div className="msz-visual" aria-hidden="true">
       <div className="msz-fallback"><FallbackModel/></div>
       <canvas/>
       <div className="msz-vignette"/>
     </div>
     <div className="msz-blackout" aria-hidden="true"/>
     <a className="msz-access-skip" href="#matteo-technical-infrastructure">Vai all'infrastruttura tecnica</a>
   </div>
 </div>;
}
