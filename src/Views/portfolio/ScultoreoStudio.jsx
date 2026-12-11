import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { RestorationOpening, PortfolioSectionField, PortfolioSectionTitle } from "../../components/PortfolioOpenings.jsx";
import SeoMetaTags from "../../components/SeoMetaTags";
import "../../styles/avant-legato.css";

const methods = [
  ["Fluorescenza UV", "Immagine UV", "Documentazione delle disomogeneità superficiali e dei possibili ritocchi."],
  ["Riflettografia IR", "Riflettogramma", "Osservazione di elementi sottostanti quando materiali e tecnica lo consentono."],
  ["XRF", "Spettro XRF", "Informazioni sugli elementi chimici rilevabili nei punti esaminati."],
  ["Termografia", "Termogramma", "Documentazione della risposta termica in condizioni controllate."],
  ["Raman / FTIR", "Spettro", "Studio dei materiali con modalità non invasive quando appropriate."],
  ["Rilievo 3D", "Modello geometrico", "Documentazione della forma, della superficie e delle variazioni confrontabili."]
];

function Section({id, number, label, lines, description, children}) {
  return <section id={id} className="restoration-section portfolio-editorial-section restoration-editorial portfolio-panel-anchor">
    <PortfolioSectionField />
    <header className="restoration-section-head">
      <div><p className="portfolio-editorial-label">{number} / {label}</p><PortfolioSectionTitle lines={lines}/></div>
      <p>{description}</p>
    </header>
    {children}
  </section>;
}

function Rows({items}) {
  return <div className="restoration-rows">{items.map(([title,copy],i)=><article className="restoration-row" key={title}><span>0{i+1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>;
}

function DiagnosticModel({active}) {
  const box=useRef(null),canvas=useRef(null),engine=useRef(null);
  const [ready,setReady]=useState(false);
  const current=useRef(active);
  current.current=active;
  const states=[
    {uv:1,phase:.405},
    {ir:1,phase:.527},
    {xrf:1,phase:.643},
    {heat:1,phase:.764},
    {xrf:1,phase:.643},
    {points:.65,wire:.72,scan:.65,beam:1,phase:.25},
  ];
  const update = (model,index) => model.update({angle:-.18,tilt:.02,zoom:1,...states[index]});
  useEffect(()=>{
    let disposed=false,started=false;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting||started)return;
      started=true;
      observer.disconnect();
      import("../../components/restorationPointScene.js").then(({mountRestorationPointScene})=>{
        if(disposed)return;
        try{
          engine.current=mountRestorationPointScene(canvas.current,{onReady:()=>{if(!disposed)setReady(true);}});
          update(engine.current,current.current);
        }catch{/* Same-geometry poster remains as fallback. */}
      }).catch(()=>{});
    },{rootMargin:"120px"});
    observer.observe(box.current);
    return()=>{disposed=true;observer.disconnect();engine.current?.dispose();engine.current=null;};
  },[]);
  useEffect(()=>{if(engine.current)update(engine.current,active);},[active]);
  return <div ref={box} className="restoration-real-map" data-ready={ready?"true":"false"}>
    <img className="restoration-model-poster" src="/models/artec-head-poster.png" width="640" height="800" alt="Anteprima del modello Artec" loading="lazy" onError={e=>{e.currentTarget.hidden=true;}}/>
    <canvas ref={canvas} aria-label="Modello 3D con rappresentazione diagnostica illustrativa"/>
  </div>;
}

function DiagnosticDashboard() {
  const [active,setActive]=useState(0);
  const method=methods[active];
  return <div className="restoration-dashboard" data-interface-stage>
    <div className="restoration-dashboard-bar"><span>KAIROS / FASCICOLO CONSERVATIVO</span><span>DEMO CONCETTUALE</span></div>
    <div className="restoration-dashboard-grid" data-ui-frame>
      <div role="group" aria-label="Tecniche diagnostiche">{methods.map(([name],i)=><button type="button" key={name} aria-pressed={i===active} onClick={()=>setActive(i)}><span>0{i+1} / {name}</span><span aria-hidden="true">↗</span></button>)}</div>
      <div className="restoration-map-panel">
        <DiagnosticModel active={active}/>
        <small>MODELLO ARTEC / VISUALIZZAZIONE ILLUSTRATIVA</small>
      </div>
      <div className="restoration-record" aria-live="polite">
        <h3>{method[0]}</h3>
        <dl>{[["Opera","Bene dimostrativo"],["Campagna","Diagnostica iniziale"],["Zona","0"+(active+1)],["Dato originale",method[1]],["Metadati","Data, operatore, strumento, parametri"],["Validazione","Interpretazione del professionista"]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </div>
    </div>
  </div>;
}

export default function ScultoreoStudio() {
  return <main className="restoration-page">
    <SeoMetaTags title="Restauro | Software per restauratori | OXO Studio" description="Kairos per il restauro: progetto di fascicolo conservativo, rilievi 3D, documentazione UV e IR, XRF, Raman, FTIR, termografia e storia degli interventi."/>
    <RestorationOpening/>
    <Section id="restoration-destinatari" number="01" label="DESTINATARI" lines={["PER CHI","È PENSATO."]} description="Un ambiente digitale progettato per chi studia, conserva e documenta il patrimonio.">
      <Rows items={[["Restauratori","Documentazione degli interventi, stato conservativo e confronti nel tempo."],["Laboratori diagnostici","Provenienza delle misure, dati originali e relazioni specialistiche."],["Musei ed enti conservatori","Fascicoli dell’opera e collaborazione con i professionisti."],["Enti di tutela","Documentazione organizzata a supporto delle procedure di competenza."]]}/>
    </Section>
    <Section id="restauro-software" number="02" label="INTERFACCIA" lines={["IL TUO","FASCICOLO."]} description="Collegare ogni misura al bene, alla campagna diagnostica e alla zona esaminata.">
      <DiagnosticDashboard/>
      <p className="restoration-note">Interfaccia illustrativa delle funzionalità proposte, non una piattaforma diagnostica operativa. Le zone, i colori e le mappe sono sintetici, non misure eseguite sull’opera. Modello Head Sculpture, Artec 3D, CC BY 4.0.</p>
    </Section>
    <Section id="restauro-tecnologia" number="03" label="TECNOLOGIA" lines={["LEGGERE","LA MATERIA."]} description="Tecniche complementari per documentare il bene. Le condizioni di misura e i limiti interpretativi rimangono parte integrante del fascicolo.">
      <Rows items={methods.map(([name,,copy])=>[name,copy])}/>
      <p className="restoration-note">Il software organizza le evidenze e non sostituisce le analisi strumentali o la valutazione del restauratore. Raman e FTIR sono non invasivi solo nelle modalità appropriate; eventuali contatti, prelievi e sollecitazioni richiedono valutazione specialistica.</p>
    </Section>
    <Section id="restauro-tracciabilita" number="04" label="STORIA CONSERVATIVA" lines={["OGNI DATO.","UNA STORIA."]} description="Dall’acquisizione alla documentazione degli interventi, senza perdere la provenienza delle evidenze.">
      <Rows items={[["Identità del bene","Anagrafica, tecnica, materiali, ubicazione e documenti storici."],["Campagne diagnostiche","Data, operatore, strumento, parametri, area di misura e file originali."],["Interventi","Osservazioni, ipotesi distinte dai risultati e fotografie prima, durante e dopo."],["Monitoraggio","Confronti tra campagne, controlli successivi e manutenzione programmata."]]}/>
    </Section>
    <Section id="restauro-contatti" number="05" label="OXO STUDIO / RESTAURO" lines={["CONOSCERE.","CONSERVARE."]} description="Progettiamo strumenti digitali intorno alle esigenze dei professionisti del restauro.">
      <Link className="restoration-cta" to="/contatti">Richiedi una presentazione <span aria-hidden="true">↗</span></Link>
    </Section>
  </main>;
}
