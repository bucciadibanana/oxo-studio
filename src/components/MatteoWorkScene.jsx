import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
const modes=[
  ["01 / INPUT","DOCUMENTO","Acquisizione dell'immagine"],
  ["02 / OCR","ESTRAZIONE","Lettura e normalizzazione"],
  ["03 / RECORD","STRUTTURA","Metadati verificabili"],
  ["04 / API","ARCHITETTURA","Integrazione dei servizi"]
];
const lines=[
  ["Titolo","I promessi sposi"],
  ["Autore","Alessandro Manzoni"],
  ["Anno","1840"],
  ["Fonte","Frontespizio"]
];
export default function MatteoWorkScene(){
  const ref=useRef(null);
  useLayoutEffect(()=>{
    const root=ref.current,mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)",()=>{
      const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
      const layers=all(".mp-work-layer"),captions=all(".mp-work-caption"),bands=all(".mp-ocr-line");
      const color=all(".mp-work-light"),packets=all(".mp-api-packet"),model=q(".mp-work-model");
      root.dataset.motion="true";
      gsap.set(layers.slice(1),{autoAlpha:0});
      gsap.set(captions.slice(1),{autoAlpha:0,y:-8});
      gsap.set(color.slice(1),{opacity:0});
      gsap.set(bands,{scaleX:0,transformOrigin:"left center"});
      gsap.set(packets,{opacity:0});
      const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{
        trigger:root.closest("section"),start:"top 65%",end:"bottom 45%",scrub:1.05,invalidateOnRefresh:true
      }});
      tl.to(q(".mp-work-progress i"),{scaleX:1,duration:1},0)
        .fromTo(model,{rotateY:-13,rotateX:8},{rotateY:5,rotateX:0,duration:.26,ease:"sine.inOut"},0)
        .to(q(".mp-doc"),{z:55,rotateZ:-4,scale:.91,duration:.2,ease:"sine.inOut"},.13)
        .to(layers[1],{autoAlpha:1,duration:.085},.15)
        .to(q(".mp-scan-beam"),{"--beam-y":"100%",duration:.25,ease:"sine.inOut"},.16)
        .to(bands,{scaleX:1,duration:.11,stagger:.022,ease:"power2.out"},.18)
        .to(layers[0],{autoAlpha:0,z:-45,scale:.9,duration:.12},.36)
        .to(layers[1],{autoAlpha:0,z:-65,scale:.94,duration:.12},.38)
        .fromTo(layers[2],{autoAlpha:0,z:100,rotateY:15,scale:.88},{autoAlpha:1,z:0,rotateY:0,scale:1,duration:.15,ease:"sine.inOut"},.36)
        .fromTo(all(".mp-record-row"),{opacity:0,y:-12},{opacity:1,y:0,duration:.08,stagger:.018,ease:"power2.out"},.45)
        .to(model,{rotateY:-8,rotateX:3,duration:.22,ease:"sine.inOut"},.4)
        .to(layers[2],{autoAlpha:0,z:-80,rotateY:-13,scale:.88,duration:.13},.64)
        .fromTo(layers[3],{autoAlpha:0,z:110,scale:.92},{autoAlpha:1,z:0,scale:1,duration:.15,ease:"sine.inOut"},.63)
        .to(packets,{opacity:1,duration:.08,stagger:.035},.73)
        .fromTo(q(".mp-api-flow"),{"--flow":"0%"},{"--flow":"100%",duration:.24,ease:"sine.inOut"},.73)
        .to(model,{rotateY:8,rotateX:-3,duration:.29,ease:"sine.inOut"},.69);
      [.16,.38,.65].forEach((time,i)=>{
        tl.to(captions[i],{autoAlpha:0,y:-8,duration:.035},time)
          .to(captions[i+1],{autoAlpha:1,y:0,duration:.055},time+.025)
          .to(color[i],{opacity:0,duration:.14},time-.035)
          .to(color[i+1],{opacity:1,duration:.14},time-.035);
      });
      return()=>{delete root.dataset.motion;};
    },root);
    return()=>mm.revert();
  },[]);
  return <div className="mp-work" ref={ref} aria-label="Esempio illustrativo del flusso di elaborazione documentale">
    {["#35d8ff","#956bff","#ff78be","#57e3b8"].map((c,i)=><div key={c} className={"mp-work-light"+(i===0?" mp-first":"")} style={{"--mp-tint":c}} aria-hidden="true"/>)}
    <div className="mp-work-grid" aria-hidden="true"/>
    <div className="mp-work-top"><span>KAIROS / DOCUMENT INTELLIGENCE</span><span>CONCEPT / 01—04</span></div>
    <div className="mp-work-view" aria-hidden="true">
      <div className="mp-work-model">
        <div className="mp-work-layer mp-doc">
          <div className="mp-sheet mp-sheet-back"/><div className="mp-sheet mp-sheet-mid"/>
          <div className="mp-sheet mp-sheet-front">
            <small>FRONTESPIZIO / ESEMPIO</small>
            <div className="mp-doc-body"><span>ALESSANDRO MANZONI</span><b>I PROMESSI<br/>SPOSI</b><i/><span>STORIA MILANESE<br/>DEL SECOLO XVII</span><small>MILANO · 1840</small></div>
            <div className="mp-doc-corners"><i/><i/><i/><i/></div>
          </div>
        </div>
        <div className="mp-work-layer mp-ocr">
          <div className="mp-scan-beam"><i/></div>
          <div className="mp-ocr-line"><span>TITOLO</span></div>
          <div className="mp-ocr-line"><span>AUTORE</span></div>
          <div className="mp-ocr-line"><span>ANNO</span></div>
          <div className="mp-ocr-line"><span>FONTESPIZIO</span></div>
        </div>
        <div className="mp-work-layer mp-record">
          <div className="mp-record-title"><small>STRUCTURED RECORD / DEMO</small><span>{"{ }"}</span></div>
          {lines.map(([field,value])=><div key={field} className="mp-record-row"><small>{field}</small><b>{value}</b></div>)}
          <div className="mp-record-footer">REVISIONE UMANA / DATI DA VERIFICARE</div>
        </div>
        <div className="mp-work-layer mp-api-flow">
          <div className="mp-api-node mp-api-input"><small>01 / INPUT</small><b>FRONTEND</b></div>
          <div className="mp-api-node mp-api-gateway"><small>02 / CONTROL</small><b>API / AUTH</b></div>
          <div className="mp-api-services"><div className="mp-api-node"><small>03 / SERVICE</small><b>OCR / ML</b></div><div className="mp-api-node"><small>04 / SERVICE</small><b>CATALOGO</b></div></div>
          <div className="mp-api-node mp-api-store"><small>05 / DATA</small><b>DATABASE</b></div>
          <div className="mp-api-packet mp-api-packet-a"/><div className="mp-api-packet mp-api-packet-b"/>
        </div>
      </div>
    </div>
    <div className="mp-work-captions">
      {modes.map(([n,title,copy])=><div key={n} className="mp-work-caption"><small>{n}</small><strong>{title}</strong><p>{copy}</p></div>)}
    </div>
    <div className="mp-work-footer"><div className="mp-work-progress"><i/></div><span>ILLUSTRAZIONE / NON DATI LIVE</span><span>INPUT → MODEL → SERVICE</span></div>
    <div className="mp-work-sr">Esempio: acquisizione del frontespizio, OCR, metadati strutturati, integrazione con servizi API e database. Le informazioni sono dimostrative.</div>
  </div>;
}
