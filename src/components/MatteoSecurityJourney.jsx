import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./matteo-security-journey.css";

gsap.registerPlugin(ScrollTrigger);
const chapters=[
  {label:"IDENTITY / ACCESS",title:["IDENTITÀ.","PRIMA DI TUTTO."],copy:"L’identità dell’utente e l’autorizzazione dell’organizzazione precedono l’accesso alle risorse.",ids:[0,1],color:"#65e9ff",model:"ACCESS GATE"},
  {label:"MULTI-TENANT / ISOLATION",title:["OGNI TENANT.","IL SUO SPAZIO."],copy:"Separare gli ambiti di accesso significa mantenere i dati e i permessi nel corretto contesto organizzativo.",ids:[2],color:"#ad8bff",model:"ISOLATED DATA VAULTS"},
  {label:"INPUT / VALIDATION",title:["NESSUN DATO.","SENZA CONTROLLO."],copy:"Validazione degli schemi, dei caricamenti e dei dati prima che entrino nel flusso applicativo.",ids:[3,6,9],color:"#69e8c1",model:"INPUT SCANNER"},
  {label:"API / SERVICE AUTH",title:["SERVIZI.","AUTENTICATI."],copy:"Le comunicazioni tra servizi richiedono controlli di accesso e autenticazione. HMAC-SHA256 è un meccanismo di autenticazione del messaggio.",ids:[4,5],color:"#f48cdd",model:"SIGNED SERVICE CHANNEL"},
  {label:"INFRASTRUCTURE / SECRETS",title:["MODULI.","SEPARATI."],copy:"Configurazioni riservate e confini tra microservizi contribuiscono a limitare le conseguenze di un guasto o di una compromissione.",ids:[7,8],color:"#80aaff",model:"DISTRIBUTED SERVICES"},
  {label:"DEFENSE IN DEPTH",title:["TRUST.","THE SYSTEM."],copy:"Protezione del perimetro e monitoraggio delle dipendenze completano una strategia di sicurezza a più livelli.",ids:[10,11],color:"#74e7f2",model:"SECURITY CORE"}
];
const positions=chapters.map((_,i)=>i/(chapters.length-1));
const stageForControl=id=>chapters.findIndex(c=>c.ids.includes(id));
const motionQuery="(prefers-reduced-motion: no-preference) and (min-width: 900px) and (min-height: 660px), (prefers-reduced-motion: no-preference) and (max-width: 899px) and (min-height: 680px)";

function FallbackModel(){
  return <svg viewBox="0 0 360 400" fill="none" aria-hidden="true">
    <g stroke="currentColor">
      <ellipse cx="180" cy="317" rx="136" ry="38" opacity=".28"/>
      <ellipse cx="180" cy="317" rx="104" ry="27" opacity=".6"/>
      <ellipse cx="180" cy="86" rx="126" ry="28" opacity=".35"/>
      <path d="M180 64 286 110V203Q280 274 180 317Q80 274 74 203V110Z" fill="#35d8ff" fillOpacity=".06" strokeWidth="2"/>
      <path d="M180 82 266 122V201Q261 260 180 297Q99 260 94 201V122Z" opacity=".6"/>
      <path d="M180 86V310M74 110l212 93M286 110 74 203M105 255 247 128M247 255 105 128" opacity=".25"/>
      <rect x="151" y="169" width="58" height="48" rx="6" strokeWidth="2"/>
      <path d="M163 169v-13a17 17 0 0 1 34 0v13M180 189v12" strokeWidth="2"/>
      {[0,1,2,3,4,5,6,7].map(i=><circle key={i} cx={180+94*Math.cos(i*Math.PI/4)} cy={191+72*Math.sin(i*Math.PI/4)} r="3" fill="currentColor"/>)}
    </g>
  </svg>;
}
export default function MatteoSecurityJourney({controls}){
  const rootRef=useRef(null),triggerRef=useRef(null);
  const [active,setActive]=useState(0);
  const [interactive,setInteractive]=useState(false);
  useLayoutEffect(()=>{
    const root=rootRef.current,stage=root.querySelector(".msz-stage"),canvas=root.querySelector("canvas");
    const mm=gsap.matchMedia();
    let closed=false;
    const init=()=>import("./matteoSecurityScene.js");
    mm.add(motionQuery,()=>{
      let dead=false,engine,current=0,last=-1,tl;
      const state={progress:0},cursor={x:0,y:0};
      const titles=Array.from(root.querySelectorAll(".msz-caption"));
      const lights=Array.from(root.querySelectorAll(".msz-light"));
      const progress=root.querySelector(".msz-progress i");
      const update=()=>{
        current=state.progress;
        const index=Math.max(0,Math.min(chapters.length-1,Math.round(current*(chapters.length-1))));
        if(index!==last){last=index;setActive(index);}
        engine?.update(current,cursor);
      };
      init().then(({mountMatteoSecurityScene})=>{
        if(dead||closed)return;
        try{
          engine=mountMatteoSecurityScene(canvas,{onReady:()=>{if(!dead)root.dataset.ready="true";}});
          engine.update(current,cursor);
        }catch{/* Accessible content and diagram remain available without WebGL. */}
      }).catch(()=>{});
      root.dataset.active="true";setInteractive(true);
      gsap.set(titles.slice(1),{autoAlpha:0,y:-16});
      gsap.set(lights.slice(1),{opacity:0});
      gsap.set(progress,{scaleX:0});
      tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{
        trigger:root,pin:stage,start:"top top",
        end:()=>"+="+Math.round(stage.offsetHeight*(window.innerWidth<900?6.6:7.6)),
        scrub:1.04,anticipatePin:1,invalidateOnRefresh:true,refreshPriority:2
      }});
      triggerRef.current=tl.scrollTrigger;
      tl.to(state,{progress:1,duration:1,onUpdate:update},0)
        .to(progress,{scaleX:1,duration:1},0);
      chapters.slice(1).forEach((_,i)=>{
        const at=(i+.5)/(chapters.length-1);
        tl.to(titles[i],{autoAlpha:0,y:-15,duration:.035,ease:"sine.inOut"},at-.025)
          .to(titles[i+1],{autoAlpha:1,y:0,duration:.048,ease:"sine.inOut"},at+.008)
          .fromTo(titles[i+1].querySelectorAll(".msz-title-line span"),{yPercent:-115},{yPercent:0,duration:.048,stagger:.008,ease:"power3.out"},at+.009)
          .to(lights[i],{opacity:0,duration:.12,ease:"sine.inOut"},at-.055)
          .to(lights[i+1],{opacity:1,duration:.12,ease:"sine.inOut"},at-.055);
      });
      const px=gsap.quickTo(cursor,"x",{duration:.6,ease:"power2.out",onUpdate:update});
      const py=gsap.quickTo(cursor,"y",{duration:.6,ease:"power2.out",onUpdate:update});
      const move=e=>{if(e.pointerType==="touch")return;const b=stage.getBoundingClientRect();px((e.clientX-b.left)/Math.max(1,b.width)-.5);py((e.clientY-b.top)/Math.max(1,b.height)-.5);};
      const leave=()=>{px(0);py(0);};
      if(window.matchMedia("(hover:hover) and (pointer:fine)").matches){stage.addEventListener("pointermove",move,{passive:true});stage.addEventListener("pointerleave",leave);}
      const frame=requestAnimationFrame(()=>ScrollTrigger.refresh());
      return()=>{
        dead=true;cancelAnimationFrame(frame);engine?.dispose();
        stage.removeEventListener("pointermove",move);stage.removeEventListener("pointerleave",leave);
        px.tween.kill();py.tween.kill();triggerRef.current=null;
        delete root.dataset.ready;delete root.dataset.active;
        if(!closed){setInteractive(false);setActive(0);}
      };
    },root);
    return()=>{closed=true;mm.revert();};
  },[]);
  const jump=i=>{
    const t=triggerRef.current;
    if(t){window.scrollTo({top:t.start+(t.end-t.start)*positions[i],behavior:"smooth"});}
    else setActive(i);
  };
  return <div ref={rootRef} className="msz-journey" style={{"--msz-accent":chapters[active].color}} aria-label="Percorso illustrativo di sicurezza applicativa">
    <div className="msz-stage">
      {chapters.map((c,i)=><div key={c.label} className={"msz-light"+(!i?" msz-light-first":"")} style={{"--msz-light":c.color}} aria-hidden="true"/>)}
      <div className="msz-top"><span>OXO / SECURITY ARCHITECTURE</span><span>DEFENSE IN DEPTH / 0{active+1}—06</span></div>
      <div className="msz-visual" aria-hidden="true">
        <div className="msz-fallback"><FallbackModel/></div>
        <canvas/>
        <div className="msz-frame"><i/><i/><i/><i/></div>
        <div className="msz-visual-meta"><span>0{active+1} / {chapters[active].model}</span><span>3D / CONCEPT</span></div>
      </div>
      <div className="msz-panel">
        <div className="msz-captions">
          {chapters.map((c,i)=><article className="msz-caption" key={c.label} aria-hidden={i!==active}>
            <small>0{i+1} / {c.label}</small>
            <h3>{c.title.map(line=><span className="msz-title-line" key={line}><span>{line}</span></span>)}</h3>
            <p>{c.copy}</p>
          </article>)}
        </div>
        <div className="msz-controls" aria-label="Livelli di protezione">
          {controls.map((item,i)=><button type="button" className="msz-control" data-current={stageForControl(i)===active?"true":"false"} key={item} onClick={()=>jump(stageForControl(i))} aria-pressed={stageForControl(i)===active}>
            <span>{String(i+1).padStart(2,"0")}</span><i aria-hidden="true"/><b>{item}</b><em aria-hidden="true">↗</em>
          </button>)}
        </div>
      </div>
      <div className="msz-bottom">
        <div className="msz-progress" aria-hidden="true"><i/></div>
        <span className="msz-scroll-label">{interactive?"SCORRI / ASSE Z ↓":"ARCHITETTURA / CONCEPT"}</span>
        <nav className="msz-steps" aria-label="Capitoli della sicurezza">{chapters.map((c,i)=><button key={c.label} type="button" onClick={()=>jump(i)} aria-label={c.label} aria-current={active===i?"step":undefined}>{String(i+1).padStart(2,"0")}</button>)}</nav>
        <span className="msz-note">SCHEMA ILLUSTRATIVO</span>
      </div>
    </div>
    <div className="msz-static">
      {chapters.map((c,i)=><article key={c.label}><small>0{i+1} / {c.label}</small><h3>{c.title.join(" ")}</h3><p>{c.copy}</p><ul>{c.ids.map(id=><li key={id}>{controls[id]}</li>)}</ul></article>)}
    </div>
  </div>;
}
