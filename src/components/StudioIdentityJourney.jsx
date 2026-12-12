import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./studio-identity-journey.css";

gsap.registerPlugin(ScrollTrigger);
const motionQuery="(prefers-reduced-motion: no-preference) and (min-height: 680px) and (min-width: 768px), (prefers-reduced-motion: no-preference) and (min-height: 740px) and (max-width: 767px)";
const colors={about:"#62d9ed",profile:"#94b8f5"};

function Letters({lines,tag:Tag="h2",className=""}) {
  return <Tag className={"oi-letters "+className} aria-label={lines.join(" ")}>{lines.map((line,i)=><span className="oi-letter-line" key={i} aria-hidden="true">{Array.from(line).map((letter,j)=><span data-identity-letter key={j}>{letter===" "?"\u00a0":letter}</span>)}</span>)}</Tag>;
}

function StaticCore(){
  return <div className="oi-core-fallback" aria-hidden="true"><div className="oi-core-stack">{Array.from({length:7},(_,i)=><i key={i} style={{"--layer":i}}/>)}</div><div className="oi-core-ring"/><div className="oi-core-ring oi-core-ring-two"/></div>;
}

export function StudioIdentityJourney({variant,title,eyebrow,lead,description,portrait,chapters,primary,secondary}) {
  const ref=useRef(null);
  useLayoutEffect(()=>{
    const root=ref.current,stage=root.querySelector(".oi-stage");
    const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
    const mm=gsap.matchMedia();
    mm.add(motionQuery,()=>{
      let engine,closed=false;
      const visual=q(".oi-visual"),canvas=q("canvas"),hero=q(".oi-hero-copy"),photo=q(".oi-portrait"),plates=all(".oi-chapter"),lights=all(".oi-light"),labels=all(".oi-visual-label");
      const state={shape:0,turn:-.16,tilt:.06,zoom:1,phase:0},cursor={x:0,y:0};
      const draw=()=>engine?.update({...state,turn:state.turn+cursor.x,tilt:state.tilt+cursor.y});
      root.dataset.active="true";
      import("./studioIdentityScene.js").then(({mountStudioIdentityScene})=>{
        if(closed)return;
        try{
          engine=mountStudioIdentityScene(canvas,{variant,palette:[colors[variant],...chapters.map(c=>c.color)],shapeOrder:[0,...chapters.map(c=>c.shape)],onReady:()=>{if(!closed)visual.dataset.ready="true";}});
          draw();
        }catch{/* CSS core remains available if WebGL is not supported. */}
      }).catch(()=>{});
      gsap.set(plates,{autoAlpha:0});
      gsap.set(plates.flatMap(p=>Array.from(p.querySelectorAll(".oi-chapter-line>span"))),{yPercent:-115});
      gsap.set(lights.slice(1),{opacity:0});
      gsap.set(labels.slice(1),{autoAlpha:0});
      gsap.set(q(".oi-progress i"),{scaleX:0});
      if(photo)gsap.set(photo,{opacity:1,scale:1,clipPath:"inset(0% 0% 0% 0%)"});
      const intro=gsap.timeline({defaults:{ease:"power4.out"}});
      intro.fromTo(hero.querySelectorAll("[data-identity-letter]"),{yPercent:-125,rotateX:65,opacity:0},{yPercent:0,rotateX:0,opacity:1,duration:1.04,stagger:{amount:.26}},0)
        .fromTo(hero.querySelectorAll("[data-identity-intro]"),{y:-18,opacity:0},{y:0,opacity:1,duration:.72,stagger:.08},.23);
      const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{
        trigger:root,pin:stage,start:"top top",end:()=>"+="+Math.round(stage.offsetHeight*(window.innerWidth<768?5.7:6.4)),scrub:1.08,anticipatePin:1,invalidateOnRefresh:true,refreshPriority:3,
        onUpdate:s=>{if(s.progress>.012&&intro.progress()<1)intro.progress(1).pause();}
      }});
      tl.to(state,{phase:1,duration:1,onUpdate:draw},0)
        .to(q(".oi-progress i"),{scaleX:1,duration:1},0)
        .to(hero,{autoAlpha:0,y:-16,duration:.065,ease:"sine.inOut"},.045)
        .to(state,{turn:.18,zoom:1.04,duration:.13,onUpdate:draw,ease:"sine.inOut"},.02);
      if(photo){
        tl.to(photo,{opacity:0,scale:1.08,clipPath:"inset(0% 0% 100% 0%)",duration:.14,ease:"sine.inOut"},.045);
      }
      const starts=[.14,.35,.56,.77];
      chapters.forEach((chapter,i)=>{
        const start=starts[i],plate=plates[i];
        tl.to(state,{shape:i+1,turn:[.24,-.20,.32,-.12][i],tilt:[.12,.02,.1,.04][i],zoom:[1.08,1.02,1.07,1.01][i],duration:.13,ease:"sine.inOut",onUpdate:draw},start-.075)
          .to(lights[i+1],{opacity:1,duration:.13,ease:"sine.inOut"},start-.075)
          .to(lights[i],{opacity:0,duration:.13},start-.075)
          .to(labels[i],{autoAlpha:0,duration:.035},start-.02)
          .to(labels[i+1],{autoAlpha:1,duration:.045},start+.01)
          .to(plate,{autoAlpha:1,duration:.028},start)
          .to(plate.querySelectorAll(".oi-chapter-line>span"),{yPercent:0,duration:.05,stagger:.01,ease:"power3.out"},start)
          .fromTo(plate.querySelectorAll("[data-identity-copy]"),{y:-12,opacity:0},{y:0,opacity:1,duration:.055,stagger:.008,ease:"power2.out"},start+.012);
        if(i<chapters.length-1)tl.to(plate,{autoAlpha:0,y:-14,duration:.035},starts[i+1]-.035);
      });
      tl.to(state,{turn:.06,tilt:.02,zoom:1.05,duration:.10,ease:"sine.inOut",onUpdate:draw},.9);
      const px=gsap.quickTo(cursor,"x",{duration:.4,ease:"power2.out",onUpdate:draw});
      const py=gsap.quickTo(cursor,"y",{duration:.4,ease:"power2.out",onUpdate:draw});
      const move=e=>{if(e.pointerType==="touch")return;const b=stage.getBoundingClientRect();px(((e.clientX-b.left)/Math.max(1,b.width)-.5)*.16);py(((e.clientY-b.top)/Math.max(1,b.height)-.5)*.10);};
      const leave=()=>{px(0);py(0);};
      if(matchMedia("(hover:hover) and (pointer:fine)").matches){stage.addEventListener("pointermove",move,{passive:true});stage.addEventListener("pointerleave",leave);}
      return ()=>{
        closed=true;stage.removeEventListener("pointermove",move);stage.removeEventListener("pointerleave",leave);
        px.tween.kill();py.tween.kill();engine?.dispose();
        delete visual.dataset.ready;delete root.dataset.active;
      };
    },root);
    return ()=>mm.revert();
  },[variant,chapters,portrait]);
  return <section className={"oi-journey oi-"+variant} ref={ref} aria-labelledby="oi-hero-title">
    <div className="oi-stage">
      <div className="oi-light oi-light-base" style={{"--light":colors[variant]}} aria-hidden="true"/>
      {chapters.map(c=><div key={c.label} className="oi-light" style={{"--light":c.color}} aria-hidden="true"/>)}
      <div className="oi-grid" aria-hidden="true"/>
      <div className="oi-top"><span>OXO STUDIO® / {variant==="about"?"IDENTITÀ":"PERSON 001"}</span><span>{variant==="about"?"CULTURA / DATI / SOFTWARE":"AI / OCR / SOFTWARE"}</span></div>
      <div className="oi-hero-copy">
        <p className="oi-kicker" data-identity-intro>{eyebrow}</p>
        <Letters lines={title} tag="h1" className="oi-hero-title"/>
        <span className="oi-sr" id="oi-hero-title">{title.join(" ")}</span>
        <p data-identity-intro className="oi-lead">{lead}</p>
        <p data-identity-intro className="oi-description">{description}</p>
        <a data-identity-intro className="oi-inline-link" href={primary.href}>{primary.label}<span aria-hidden="true">↘</span></a>
      </div>
      <div className="oi-visual" aria-hidden="true">
        <StaticCore/>
        <canvas/>
        {portrait&&<figure className="oi-portrait"><img src={portrait} alt="" decoding="async" fetchPriority="high"/><div className="oi-portrait-rules"/><figcaption>OXO / MATTEO POLI</figcaption></figure>}
        <div className="oi-visual-frame"><i/><i/><i/><i/></div>
      </div>
      <div className="oi-chapters" aria-hidden="true">
        {chapters.map(c=><article className="oi-chapter" key={c.label}><small data-identity-copy>{c.label}</small><h2>{c.title.map(line=><span className="oi-chapter-line" key={line}><span>{line}</span></span>)}</h2><p data-identity-copy>{c.copy}</p><div className="oi-chapter-detail" data-identity-copy>{c.detail}</div></article>)}
      </div>
      <div className="oi-visual-labels" aria-hidden="true">
        <span className="oi-visual-label">{variant==="about"?"OXO / DATA STRUCTURE":"OXO / IDENTITÀ"}</span>
        {chapters.map(c=><span className="oi-visual-label" key={c.label}>{c.detail} / CONCEPT</span>)}
      </div>
      <nav className="oi-bottom" aria-label="Esplora la pagina"><div className="oi-progress" aria-hidden="true"><i/></div><span className="oi-scroll">SCORRI PER ESPLORARE ↓</span><a href={primary.href}>{primary.label} ↓</a><a href={secondary.href}>{secondary.label} ↓</a></nav>
    </div>
    <div className="oi-static"><h2>Un percorso, quattro passaggi.</h2>{chapters.map(c=><article key={c.label}><small>{c.label}</small><h3>{c.title.join(" ")}</h3><p>{c.copy}</p><small>{c.detail}</small></article>)}</div>
  </section>;
}

export function IdentitySection({id,number,label,lines,description,children}){
  const ref=useRef(null);
  useLayoutEffect(()=>{
    const root=ref.current,mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)",()=>{
      const title=root.querySelector(".oi-section-title");
      gsap.fromTo(title.querySelectorAll("[data-identity-letter]"),{yPercent:-120,opacity:0},{yPercent:0,opacity:1,duration:.95,stagger:{amount:.24},ease:"power4.out",scrollTrigger:{trigger:title,start:"top 87%",once:true}});
      const nodes=Array.from(root.querySelectorAll("[data-identity-reveal]"));
      nodes.forEach(node=>gsap.fromTo(node,{y:-18,opacity:.2},{y:0,opacity:1,duration:.7,ease:"power3.out",scrollTrigger:{trigger:node,start:"top 93%",once:true}}));
    },root);
    return ()=>mm.revert();
  },[]);
  return <section className="oi-section" id={id} ref={ref}>
    <div className="oi-section-field" aria-hidden="true"/>
    <header className="oi-section-head"><div><p className="oi-kicker">{number} / {label}</p><Letters lines={lines} className="oi-section-title"/></div><p>{description}</p></header>
    {children}
  </section>;
}
export function IdentityRows({items}){
  return <div className="oi-rows">{items.map(([label,copy],i)=><article className={copy?"oi-row":"oi-row oi-row-single"} key={label} data-identity-reveal><small>{String(i+1).padStart(2,"0")}</small><h3>{label}</h3>{copy&&<p>{copy}</p>}</article>)}</div>;
}
export function IdentityFinal({eyebrow,lines,copy,links}){
  return <IdentitySection id="oxo-identity-final" number="∞" label={eyebrow} lines={lines} description={copy}><div className="oi-final-links">{links.map(([to,label])=><Link className="oi-inline-link" key={to} to={to}>{label}<span aria-hidden="true">↗</span></Link>)}</div></IdentitySection>;
}
