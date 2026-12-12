import { useLayoutEffect,useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./matteo-security-journey.css";
gsap.registerPlugin(ScrollTrigger);
const motionQuery="(prefers-reduced-motion: no-preference) and (min-height: 480px)";
const unit=x=>Math.max(0,Math.min(1,x));
// Scroll-normalized editorial beats. Camera framing in the renderer uses
// the same windows, leaving the brain in its own portion of the image.
const BRAIN_STORIES=[
 {label:"01 / DOCUMENT INTELLIGENCE",lines:["AI.","CONOSCENZA."],copy:"Dalle immagini alle informazioni strutturate. OCR, intelligenza artificiale e normalizzazione.",side:"left",enter:.16,exit:.35},
 {label:"02 / SECURITY BY DESIGN",lines:["DATI.","PROTETTI."],copy:"Identità, autorizzazioni e isolamento delle organizzazioni.",side:"right",enter:.43,exit:.62},
 {label:"03 / SOFTWARE ARCHITECTURE",lines:["SERVIZI.","CONNESSI."],copy:"Microservizi distinti e comunicazioni autenticate. Un'architettura costruita per livelli.",side:"left",enter:.72,exit:.91}
];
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




export default function MatteoSecurityJourney({children}){
 const ref=useRef(null);
 useLayoutEffect(()=>{
   const root=ref.current,stage=root.querySelector(".msz-stage"),canvas=root.querySelector("canvas");
   const stack=root.querySelector("#matteo-technical-infrastructure");
   const header=stack?.querySelector("[data-stack-header]");
   const heading=stack?.querySelectorAll("[data-stack-heading]");
   const label=stack?.querySelector("[data-stack-intro]");
   const mm=gsap.matchMedia();let closed=false;
   mm.add(motionQuery,()=>{
     let dead=false,engine,current=0,st,introTween=null,entered=false,renderReady=false,introStarted=false;
     let headerOffset=0;
     const state={fraction:0},cursor={x:0,y:0},intro={progress:0};
     const stories=Array.from(root.querySelectorAll(".msz-brain-story"));
     const captions=gsap.timeline({paused:true});
     captions.to({clock:0},{clock:1,duration:1,ease:"none"},0);
     gsap.set(stories,{autoAlpha:0,y:0,yPercent:0});
     stories.forEach((card,i)=>{
       const beat=BRAIN_STORIES[i],lines=card.querySelectorAll(".msz-story-line>span"),meta=card.querySelectorAll("[data-brain-copy]");
       const side=beat.side==="left"?-1:1;
       captions.fromTo(card,{autoAlpha:0,rotateY:side*21,rotateX:9,z:-155,transformPerspective:1050,transformOrigin:beat.side==="left"?"left center":"right center"},{autoAlpha:1,rotateY:0,rotateX:0,z:0,duration:.055,ease:"power2.out"},beat.enter)
         .fromTo(lines,{yPercent:-115,rotateX:76,transformOrigin:"top center",transformPerspective:850},{yPercent:0,rotateX:0,duration:.085,stagger:.018,ease:"power4.out"},beat.enter+.006)
         .fromTo(meta,{y:-18,opacity:0},{y:0,opacity:1,duration:.065,stagger:.009,ease:"power2.out"},beat.enter+.028)
         .to(card,{autoAlpha:0,rotateY:side*-13,z:95,y:-18,duration:.052,ease:"sine.inOut"},beat.exit);
     });
     const measure=()=>{
       headerOffset=header?header.getBoundingClientRect().top-root.getBoundingClientRect().top:stage.offsetHeight*3.4;
     };
     const update=()=>{
       const vh=stage.offsetHeight||window.innerHeight;
       const distance=state.fraction*Math.max(1,(st?.end||vh)-(st?.start||0));
       const total=Math.max(vh*2.1,(st?.end||vh)-(st?.start||0));
       // Extend the isolated brain sequence, then derive the handoff from
       // the actual header's position, not a hard-coded screen breakpoint.
       const startDescent=Math.min(total-vh*.35,Math.max(vh*1.55,(headerOffset||vh*3.4)-vh*1.18));
       const prelude=Math.max(1,startDescent*.77);
       const firstDepth=Math.min(total-1,Math.max(startDescent+vh*.40,(headerOffset||vh*3.4)-vh*.62));
       if(distance<=prelude)current=.22*unit(distance/prelude);
       else if(distance<=startDescent)current=.22+.33*unit((distance-prelude)/Math.max(1,startDescent-prelude));
       else if(distance<firstDepth)current=.55+.20*unit((distance-startDescent)/Math.max(1,firstDepth-startDescent));
       else current=.75+.25*unit((distance-firstDepth)/Math.max(1,total-firstDepth));
       captions.progress(unit(current/.22));
       root.style.setProperty("--msz-text-shade",String(unit((current-.56)/.15)));
       root.style.setProperty("--msz-black",String(unit((state.fraction-.92)/.08)));
       root.style.setProperty("--msz-fallback-alpha",String(1-unit((current-.22)/.30)));
       // Scrolling can advance the intro but never locks the page.
       if(current>=.028&&intro.progress<1){introTween?.kill();introTween=null;intro.progress=1;introStarted=true;}
       engine?.update(current,cursor,Math.max(intro.progress,unit(current/.028)));
     };
     const startIntro=()=>{
       if(dead||introStarted||!entered||!renderReady)return;
       introStarted=true;
       introTween=gsap.to(intro,{progress:1,duration:2.35,ease:"none",onUpdate:update,onComplete:()=>{introTween=null;}});
     };
     const introObserver=new IntersectionObserver(([entry])=>{
       entered=entry.isIntersecting&&entry.intersectionRatio>=.38;
       startIntro();
     },{threshold:[0,.38]});
     introObserver.observe(stage);
     root.dataset.active="true";
     import("./matteoSecurityScene.js").then(async ({mountMatteoSecurityScene})=>{
       if(dead||closed)return;
       try{
         const mounted=await mountMatteoSecurityScene(canvas,{onReady:()=>{
           if(!dead){root.dataset.ready="true";delete root.dataset.modelFailed;renderReady=true;startIntro();}
         },onUnavailable:()=>{
           if(!dead){delete root.dataset.ready;root.dataset.modelFailed="true";renderReady=false;}
         }});
         if(dead||closed){mounted.dispose();return;}engine=mounted;update();
       }catch{if(!dead)root.dataset.modelFailed="true";}
     }).catch(()=>{if(!dead)root.dataset.modelFailed="true";});
     const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{
       trigger:root,pin:stage,pinSpacing:false,start:"top top",end:"bottom bottom",
       scrub:.86,anticipatePin:1,invalidateOnRefresh:true,refreshPriority:2,onRefresh:self=>{st=self;measure();update();}
     }});
     st=tl.scrollTrigger;measure();
     tl.to(state,{fraction:1,duration:1,onUpdate:update},0);
     if(header){
       const reveal=gsap.timeline({scrollTrigger:{trigger:header,start:"top 98%",end:"top 35%",scrub:.55,invalidateOnRefresh:true}});
       if(label)reveal.fromTo(label,{y:-16,opacity:0},{y:0,opacity:1,duration:.32},0);
       if(heading?.length)reveal.fromTo(heading,{yPercent:-110,opacity:0,rotateX:55,transformOrigin:"top center",transformPerspective:650},{yPercent:0,opacity:1,rotateX:0,duration:.75,stagger:.10,ease:"power3.out"},.03);
     }
     stack?.querySelectorAll("[data-stack-lane]").forEach(lane=>{
       const words=lane.querySelectorAll("h3,p"),items=lane.querySelectorAll(".matteo-pill");
       const text=gsap.timeline({scrollTrigger:{trigger:lane,start:"top 96%",end:"top 36%",scrub:.5,invalidateOnRefresh:true}});
       if(words.length)text.fromTo(words,{y:-32,opacity:0,rotateX:24,transformPerspective:600,transformOrigin:"top center"},{y:0,opacity:1,rotateX:0,duration:.64,stagger:.07,ease:"power2.out"},0);
       if(items.length)text.fromTo(items,{y:-18,opacity:0,scale:.96},{y:0,opacity:1,scale:1,duration:.56,stagger:{amount:.28},ease:"power2.out"},.15);
     });
     const px=gsap.quickTo(cursor,"x",{duration:.6,ease:"power2.out",onUpdate:update});
     const py=gsap.quickTo(cursor,"y",{duration:.6,ease:"power2.out",onUpdate:update});
     const move=e=>{if(e.pointerType==="touch")return;const b=stage.getBoundingClientRect();px(unit((e.clientX-b.left)/Math.max(1,b.width))-.5);py(unit((e.clientY-b.top)/Math.max(1,b.height))-.5);};
     const leave=()=>{px(0);py(0);};
     if(matchMedia("(hover:hover) and (pointer:fine)").matches){root.addEventListener("pointermove",move,{passive:true});root.addEventListener("pointerleave",leave);}
     const frame=requestAnimationFrame(()=>{ScrollTrigger.sort();ScrollTrigger.refresh();update();});
     return()=>{
       dead=true;cancelAnimationFrame(frame);introObserver.disconnect();introTween?.kill();engine?.dispose();
       root.removeEventListener("pointermove",move);root.removeEventListener("pointerleave",leave);
       px.tween.kill();py.tween.kill();captions.kill();
       delete root.dataset.ready;delete root.dataset.active;delete root.dataset.modelFailed;
       ["--msz-text-shade","--msz-black","--msz-fallback-alpha"].forEach(k=>root.style.removeProperty(k));
     };
   },root);
   return()=>{closed=true;mm.revert();};
 },[]);
 return <div ref={ref} className="msz-journey msz-brain-only" role="region" aria-label="Cervello 3D, tunnel e infrastruttura tecnica">
   <div className="msz-stage">
     <div className="msz-visual" aria-hidden="true">
       <div className="msz-fallback"><FallbackModel/></div>
       <canvas/>
       <div className="msz-vignette"/>
     </div>
     <div className="msz-brain-stories" aria-hidden="true">
       {BRAIN_STORIES.map(beat=><article className={"msz-brain-story msz-story-"+beat.side} key={beat.label}>
         <p className="msz-story-label" data-brain-copy>{beat.label}</p>
         <h3 className="avant-legato-font">{beat.lines.map(line=><span className="msz-story-line" key={line}><span>{line}</span></span>)}</h3>
         <p className="msz-story-copy" data-brain-copy>{beat.copy}</p>
         <div className="msz-story-progress" aria-hidden="true" data-brain-copy>{BRAIN_STORIES.map((item,i)=><i key={item.label} data-current={item===beat?"true":"false"}/>)}</div>
       </article>)}
     </div>
     <div className="msz-reading-shade" aria-hidden="true"/>
     <div className="msz-blackout" aria-hidden="true"/>
     <a className="msz-access-skip" href="#matteo-technical-infrastructure">Vai all'infrastruttura tecnica</a>
   </div>
   <div className="msz-reading-track">{children}</div>
 </div>;
}
