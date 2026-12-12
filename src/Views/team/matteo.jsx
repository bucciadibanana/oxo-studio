import SeoMetaTags from "../../components/SeoMetaTags";
import { StudioIdentityJourney, IdentitySection, IdentityRows, IdentityFinal } from "../../components/StudioIdentityJourney.jsx";
import "../../styles/avant-legato.css";

const STACK_LANES = [
  {
    title: "AI / OCR",
    accent: "#35d8ff",
    items: [
      "Tesseract OCR",
      "OpenCV",
      "Pillow",
      "Image preprocessing",
      "Denoise",
      "Contrast",
      "Sharpening",
      "ROI detection",
      "PDF processing",
      "RegEx / heuristics",
      "AI document processing",
      "ML microservices",
    ],
  },
  {
    title: "BACKEND",
    accent: "#8b5cf6",
    items: [
      "Python",
      "FastAPI",
      "Flask",
      "PHP",
      "Laravel",
      "REST API",
      "Pydantic",
      "OOP",
      "SQL",
      "MongoDB",
      "Supabase",
    ],
  },
  {
    title: "FRONTEND",
    accent: "#20f0c7",
    items: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "HTML5",
      "CSS3",
      "WebGL",
      "Zod",
    ],
  },
  {
    title: "DEVOPS / ARCHITECTURE",
    accent: "#ff4fd8",
    items: [
      "Docker",
      "Docker Compose",
      "Nginx",
      "Git",
      "SaaS multi-tenant",
      "Microservices",
      "API Gateway",
      "Production deploy",
      "Environment management",
    ],
  },
];
const BUILD_POINTS = [
  "Estrazione automatica da documenti, frontespizi e copertine",
  "OCR con denoise, contrasto, sharpening e ROI detection",
  "Parsing con euristiche, RegEx e modelli AI",
  "Autocompilazione di form strutturati",
  "Integrazione con servizi bibliografici e Z39.50",
  "Frontend, API backend e servizio ML indipendente",
  "Elaborazione asincrona e gestione controllata dei risultati",
  "Deployment con Docker e Nginx",
];
const SECURITY_POINTS = [
  "Clerk route protection",
  "Organization authorization",
  "Tenant isolation",
  "Zod + Pydantic validation",
  "HMAC-SHA256 service auth",
  "API protection",
  "Upload validation",
  "Environment secrets",
  "Microservice separation",
  "Data sanitization",
  "Firewall / bot protection",
  "Dependency monitoring",
];

const chapters = [
  { title:["LEGGERE.","CAPIRE."], label:"01 / DOCUMENT INTELLIGENCE", copy:"OCR, preprocessing, parsing e modelli AI trasformano immagini e documenti in dati strutturati, pronti per il controllo.", detail:"INPUT / OCR / ESTRAZIONE", shape:1, color:"#35d8ff" },
  { title:["STRUTTURARE.","CONNETTERE."], label:"02 / KAIROS ARCHIVE", copy:"Frontend, servizi API e microservizi ML collaborano per costruire flussi di catalogazione e gestione del patrimonio culturale.", detail:"FRONTEND / API / ML / DATABASE", shape:3, color:"#9271ff" },
  { title:["PROTEGGERE.","VERIFICARE."], label:"03 / SECURITY BY DESIGN", copy:"Autorizzazioni, isolamento dei tenant e validazione degli input sono elementi fondamentali della progettazione di servizi multi-tenant.", detail:"IDENTITÀ / ACCESSI / VALIDAZIONE", shape:4, color:"#69e8c1" },
  { title:["COSTRUIRE.","EVOLVERE."], label:"04 / SOFTWARE ENGINEERING", copy:"Architetture modulari, deployment, testing e sviluppo iterativo per accompagnare l’evoluzione di un prodotto digitale.", detail:"DESIGN / BUILD / TEST / DEPLOY", shape:2, color:"#ff6bbd" },
];

export default function Matteo() {
  return <main className="oi-page oi-matteo">
    <SeoMetaTags title="Matteo Poli | AI, OCR e Software | OXO Studio" description="Matteo Poli: sviluppo software, architetture SaaS, OCR, intelligenza artificiale e sicurezza applicativa per i progetti OXO Studio."/>
    <StudioIdentityJourney variant="profile" title={["MATTEO","POLI."]} eyebrow="OXO STUDIO / PERSON 001" lead="AI, OCR & SaaS Developer." description="Progetto piattaforme SaaS, sistemi OCR avanzati e architetture software sicure per trasformare documenti, immagini e dati in processi utilizzabili." portrait="/img/team/matte2.png" chapters={chapters} primary={{href:"#matteo-kairos",label:"Kairos Archive"}} secondary={{href:"#matteo-stack",label:"Stack tecnologico"}}/>
    <IdentitySection id="matteo-kairos" number="01" label="CURRENT BUILD / KAIROS ARCHIVE" lines={["DOCUMENT","INTELLIGENCE."]} description="Una piattaforma SaaS per automatizzare processi di catalogazione bibliografica attraverso OCR, parsing intelligente, servizi bibliografici e un’architettura distribuita.">
      <div className="oi-architecture" data-identity-reveal aria-label="Schema concettuale del flusso applicativo">
        {["DOCUMENTI","OCR / AI","SERVIZI API","DATI","INTERFACCIA"].map((item,i)=><div key={item}><small>0{i+1}</small><b>{item}</b>{i<4&&<span aria-hidden="true">→</span>}</div>)}
      </div>
      <IdentityRows items={BUILD_POINTS.map(item=>[item,""])}/>
    </IdentitySection>
    <IdentitySection id="matteo-security" number="02" label="SECURITY / ARCHITECTURE" lines={["TRUST","THE SYSTEM."]} description="La sicurezza non è uno strato aggiunto alla fine. È una rete di controlli distribuiti dentro l’architettura.">
      <div className="oi-security-list">{SECURITY_POINTS.map((item,i)=><article key={item} data-identity-reveal><small>{String(i+1).padStart(2,"0")}</small><span>{item}</span></article>)}</div>
    </IdentitySection>
    <IdentitySection id="matteo-stack" number="03" label="TECHNICAL INFRASTRUCTURE" lines={["STACK","IN MOTION."]} description="Linguaggi, framework e strumenti organizzati in livelli applicativi, dal riconoscimento del documento alla distribuzione del servizio.">
      <div className="oi-stack">{STACK_LANES.map((lane,i)=><article data-identity-reveal key={lane.title} style={{"--lane-accent":lane.accent}}><div><small>0{i+1} / STACK</small><h3>{lane.title}</h3></div><p>{lane.items.map(item=><span key={item}>{item}</span>)}</p></article>)}</div>
      <div className="oi-method-strip" data-identity-reveal><small>METODO / FLUSSO DI LAVORO</small><p>Agile · Iterative development · Version control · Code review · Testing · Debugging · Technical documentation</p></div>
    </IdentitySection>
    <IdentityFinal eyebrow="MATTEO POLI / OXO STUDIO" lines={["BUILD.","HARDEN."]} copy="Sistemi affidabili, scalabili e sicuri fin dalla progettazione." links={[["/chisiamo","Torna al team"],["/contatti","Contatti"]]}/>
  </main>;
}
