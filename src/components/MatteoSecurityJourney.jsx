import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./matteo-security-journey.css";

gsap.registerPlugin(ScrollTrigger);
const chapters=[
  {label:"AI / SYSTEM CORE",title:["INTELLIGENZA.","PROTETTA."],copy:"L’intelligenza artificiale è parte di un’architettura applicativa. Dodici controlli contribuiscono a proteggere dati, accessi e servizi.",color:"#6ae9ff",model:"NEURAL CORE",id:-1},
  {label:"CLERK / IDENTITY",title:["IDENTITÀ.","VERIFICATA."],copy:"Protezione delle route tramite autenticazione. L’identità è il primo controllo prima di raggiungere una risorsa riservata.",color:"#65e9ff",model:"IDENTITY GATE",id:0},
  {label:"ORGANIZATION / ACCESS",title:["ACCESSI.","AUTORIZZATI."],copy:"L’autorizzazione dell’organizzazione verifica il contesto e i permessi dell’utente per l’operazione richiesta.",color:"#8ab9ff",model:"ACCESS MATRIX",id:1},
  {label:"TENANT / ISOLATION",title:["DATI.","SEPARATI."],copy:"Isolamento logico delle risorse e dei dati appartenenti a organizzazioni differenti.",color:"#ad8bff",model:"ISOLATED VAULTS",id:2},
  {label:"ZOD / PYDANTIC",title:["SCHEMI.","VALIDATI."],copy:"Validazione dei tipi, dei campi e delle strutture dei dati ai confini dei servizi.",color:"#69e8c1",model:"SCHEMA VALIDATOR",id:3},
  {label:"HMAC / SHA-256",title:["MESSAGGI.","AUTENTICATI."],copy:"Autenticazione dei messaggi tramite HMAC-SHA256. Il controllo riguarda autenticità e integrità, non la cifratura del contenuto.",color:"#f48cdd",model:"MESSAGE AUTHENTICATOR",id:4},
  {label:"API / ACCESS CONTROL",title:["ENDPOINT.","PROTETTI."],copy:"Controlli applicativi sulle richieste API e sull’accesso alle operazioni esposte.",color:"#79caff",model:"API GATEWAY",id:5},
  {label:"UPLOAD / VALIDATION",title:["FILE.","CONTROLLATI."],copy:"Verifica dei file ricevuti prima di ammetterli alla pipeline di elaborazione.",color:"#85f2cf",model:"UPLOAD SCANNER",id:6},
  {label:"ENVIRONMENT / SECRETS",title:["SEGRETI.","RISERVATI."],copy:"Gestione delle configurazioni e delle credenziali fuori dal codice pubblico e dalle interfacce utente.",color:"#d5a5ff",model:"SECRET VAULT",id:7},
  {label:"MICROSERVICES / BOUNDARIES",title:["SERVIZI.","DISTINTI."],copy:"Separazione dei componenti applicativi e dei loro confini di responsabilità.",color:"#80aaff",model:"SERVICE FABRIC",id:8},
  {label:"DATA / SANITIZATION",title:["INPUT.","NORMALIZZATI."],copy:"Trattamento dei dati in ingresso in funzione del contesto, in aggiunta alle verifiche di struttura e autorizzazione.",color:"#8de8b0",model:"DATA FILTER",id:9},
  {label:"FIREWALL / BOT PROTECTION",title:["PERIMETRO.","DIFESO."],copy:"Controlli sul traffico e sulle richieste automatizzate a supporto della protezione del perimetro applicativo.",color:"#f6a0ad",model:"PERIMETER SHIELD",id:10},
  {label:"DEPENDENCY / MONITORING",title:["DIPENDENZE.","MONITORATE."],copy:"Controllo delle librerie e delle dipendenze per individuare problemi noti e orientare gli aggiornamenti.",color:"#a1cfff",model:"DEPENDENCY GRAPH",id:11},
  {label:"DEFENSE IN DEPTH",title:["TRUST.","THE SYSTEM."],copy:"I controlli lavorano su più livelli. La sicurezza dipende dalla progettazione, dall’implementazione e dalla verifica continua dell’intero sistema.",color:"#72e7f2",model:"PROTECTED AI CORE",id:-1}
];
const last=chapters.length-1;
const num=n=>String(n).padStart(2,"0");
const motionQuery="(prefers-reduced-motion: no-preference) and (min-width: 900px) and (min-height: 660px), (prefers-reduced-motion: no-preference) and (max-width: 899px) and (min-height: 680px)";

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
  const rootRef=useRef(null),triggerRef=useRef(null);
  const [active,setActive]=useState(0),[interactive,setInteractive]=useState(false),[modelSource,setModelSource]=useState("loading");
  const chapter=chapters[active];
  const environments=["NEURAL OBSERVATORY","IDENTITY PORTAL","ACCESS MATRIX","ISOLATED VAULTS","VALIDATION LAB","SIGNATURE CHAMBER","API TRANSIT","UPLOAD SCANNER","SECRET VAULT","SERVER FABRIC","DATA FILTRATION","PERIMETER FIELD","DEPENDENCY CONSTELLATION","NEURAL CITADEL"];
  useLayoutEffect(()=>{
    const root=rootRef.current,stage=root.querySelector(".msz-stage"),canvas=root.querySelector("canvas");
    const mm=gsap.matchMedia();let closed=false;
    const hotspots=Array.from(root.querySelectorAll(".msz-hotspot"));
    mm.add(motionQuery,()=>{
      let dead=false,engine,current=0,previous=-1;
      const state={progress:0},cursor={x:0,y:0};
      const update=()=>{
        current=state.progress;
        const index=Math.max(0,Math.min(last,Math.round(current*last)));
        if(index!==previous){previous=index;setActive(index);}
        engine?.update(current,cursor);
      };
      root.dataset.active="true";setInteractive(true);
      import("./matteoSecurityScene.js").then(async ({mountMatteoSecurityScene})=>{
        if(dead||closed)return;
        try{
          const mounted=await mountMatteoSecurityScene(canvas,{palette:chapters.map(c=>c.color),onReady:()=>{if(!dead)root.dataset.ready="true";},onUnavailable:()=>{if(!dead)delete root.dataset.ready;},onModel:source=>{if(!dead)setModelSource(source);},onProject:points=>{if(dead)return;points.forEach((point,i)=>{const el=hotspots[i];if(!el)return;el.style.left=point.x+"%";el.style.top=point.y+"%";el.dataset.visible=point.visible?"true":"false";});}});
          if(dead||closed){mounted.dispose();return;}engine=mounted;engine.update(current,cursor);
        }catch{/* The vector diagram and all explanations remain available. */}
      }).catch(()=>{});
      const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{
        trigger:root,pin:stage,start:"top top",
        end:()=>"+="+Math.round(stage.offsetHeight*(window.innerWidth<900?10.6:13.6)),
        scrub:1.12,anticipatePin:1,invalidateOnRefresh:true,refreshPriority:2
      }});
      triggerRef.current=tl.scrollTrigger;
      tl.fromTo(root.querySelector(".msz-visual"),{clipPath:"inset(5% 10% 8% 10%)",scale:.94},{clipPath:"inset(0% 0% 0% 0%)",scale:1,duration:.055,ease:"sine.inOut"},0)
        .to(state,{progress:1,duration:.945,onUpdate:update},.055)
        .fromTo(root.querySelector(".msz-progress i"),{scaleX:0},{scaleX:1,duration:1},0);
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
  const leaveJourney=()=>{const t=triggerRef.current;if(t)window.scrollTo({top:t.end+24,behavior:"smooth"});else rootRef.current?.nextElementSibling?.scrollIntoView();};
  const jump=i=>{
    const t=triggerRef.current;
    if(t){window.scrollTo({top:t.start+(t.end-t.start)*(.055+.945*i/last),behavior:"smooth"});}
    else {setActive(i);rootRef.current?.querySelector('[data-msz-static="'+i+'"]')?.scrollIntoView({block:"start"});}
  };
  return <div ref={rootRef} className="msz-journey msz-neural msz-immersive msz-cinema" data-scene={active} style={{"--msz-accent":chapter.color}} aria-label="Percorso illustrativo di sicurezza applicativa">
    <div className="msz-stage">
      <div className="msz-light msz-light-first" style={{"--msz-light":chapter.color}} aria-hidden="true"/>
      <div className="msz-top"><span>OXO / AI &amp; SECURITY ARCHITECTURE</span><span>{num(active+1)} / {num(chapters.length)} · DEFENSE IN DEPTH</span><button type="button" className="msz-exit" onClick={leaveJourney}>ESCI ↘</button></div>
      <div className="msz-visual" aria-hidden="true">
        <div className="msz-fallback"><FallbackModel/></div>
        <canvas/>
        <div className="msz-vignette"/><div className="msz-frame"><i/><i/><i/><i/></div>
        <div className="msz-hud"><span>{environments[active]}</span><small>{active===0||active===last?(modelSource==="mri"?"MRI GEOMETRY / AI CONCEPT":"AI / CONCEPT MODEL"):"SECURITY ARCHITECTURE / 3D"}</small><div className="msz-hud-signal">{Array.from({length:12},(_,i)=><i key={i} data-lit={i<active?"true":"false"}/>)}</div></div>
        <div className="msz-visual-meta"><span>{num(active+1)} / {chapter.model}</span><span>{active===last?"12 / 12 LIVELLI":"ASSE Z / 3D"}</span></div>
      </div>
      <div className="msz-hotspots" data-overview={active===0||active===last?"true":"false"} aria-label="Esplora i dodici livelli di sicurezza">
        {controls.map((item,i)=><button type="button" key={item} className="msz-hotspot" data-current={i===chapter.id?"true":"false"} data-passed={active>i+1?"true":"false"} aria-label={item} aria-pressed={i===chapter.id} style={{"--hot-x":(50+27*Math.cos(i*Math.PI/6))+"%","--hot-y":(45+27*Math.sin(i*Math.PI/6))+"%"}} onClick={()=>jump(i+1)}><span>{num(i+1)}</span><strong>{item}</strong></button>)}
      </div>
      <div className="msz-immersive-copy">
        <article className="msz-caption msz-caption-current" key={active}>
          <span className="msz-scene-number" aria-hidden="true">{num(active+1)}</span>
          <small>{num(active+1)} / {chapter.label}</small>
          <h3>{chapter.title.map((line,i)=><span className="msz-title-line" key={line}><span style={{"--msz-delay":i*55+"ms"}}>{line}</span></span>)}</h3>
          <p>{chapter.copy}</p>
        </article>
      </div>
      <div className="msz-nav-select"><label htmlFor="msz-chapter">ESPLORA</label><select id="msz-chapter" value={active} onChange={e=>jump(Number(e.target.value))}>{chapters.map((c,i)=><option key={i} value={i}>{c.id<0?c.model:num(c.id+1)+" / "+controls[c.id]}</option>)}</select></div>
      <div className="msz-bottom">
        <div className="msz-progress" aria-hidden="true"><i/></div>
        <button className="msz-jump msz-prev" type="button" disabled={active===0} onClick={()=>jump(Math.max(0,active-1))}>← PRECEDENTE</button>
        <span className="msz-scroll-label">{interactive?"SCORRI / ASSE Z ↓":"ARCHITETTURA / CONCEPT"}</span>
        <div className="msz-chapter-dots" aria-label="Capitoli">{chapters.map((c,i)=><button type="button" key={c.label} aria-label={c.label} aria-current={i===active?"step":undefined} onClick={()=>jump(i)}/>)}</div>
        <button className="msz-jump msz-next" type="button" onClick={()=>active===last?leaveJourney():jump(active+1)}>{active===last?"ESCI DALLA SCENA":"SUCCESSIVO"} →</button>
        <span className="msz-note">SCHEMA ILLUSTRATIVO</span>
      </div>
    </div>
    <div className="msz-credit">Modello anatomico MRI: <a href="https://commons.wikimedia.org/wiki/File:3DPX-003765_3DModel_of_Brain_Nevit_Dilmen.stl" target="_blank" rel="noreferrer">© Nevit Dilmen</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>. Geometria originale, orientata e visualizzata con colori, particelle e animazioni illustrative. <a href="/models/nevit-brain.stl" download>STL originale</a>.</div>
    <div className="msz-static">
      {chapters.map((c,i)=><article key={c.label} data-msz-static={i}><small>{num(i+1)} / {c.label}</small><h3>{c.title.join(" ")}</h3><p>{c.copy}</p>{c.id>=0&&<p>{controls[c.id]}</p>}</article>)}
    </div>
  </div>;
}
