import { Link } from "react-router-dom";
import SeoMetaTags from "../components/SeoMetaTags";
import { StudioIdentityJourney, IdentitySection, IdentityRows, IdentityFinal } from "../components/StudioIdentityJourney.jsx";
import "../styles/avant-legato.css";

const TEAM = [
  {
    id: "01",
    name: "POLI MATTEO",
    role: "SOFTWARE / AI / PRODUCT",
    image: "/img/team/matte2.png",
    accent: "#35d8ff",
    link: "/team/matteo",
    description:
      "Software, AI e architetture digitali costruite intorno a dati e processi reali.",
    fallback:
      "radial-gradient(circle at 70% 25%, rgba(53,216,255,.32), transparent 12%), linear-gradient(145deg, #06141d, #05060b 55%, #010101)",
  },
  {
    id: "02",
    name: "CHIERICI GABRIELE",
    role: "CATALOGAZIONE / SBN / Z39.50",
    link: "/team/gab",
    image: "/img/team/gab2.png",
    accent: "#8b5cf6",
    description:
      "Catalogazione bibliografica, SBN, Z39.50, MARC 21 e normalizzazione dei record.",
    fallback:
      "radial-gradient(circle at 28% 30%, rgba(139,92,246,.34), transparent 12%), linear-gradient(145deg, #150720, #07070d 56%, #010101)",
  },
  {
    id: "03",
    name: "ELENA ZAMPERINI",
    role: "STORICA DELL’ARTE",
    image: "/img/team/elena.jpeg",
    link: "/team/elena",
    accent: "#ff4fd8",
    description:
      "Analisi, studio e valorizzazione del patrimonio storico-artistico.",
    fallback:
      "radial-gradient(circle at 30% 28%, rgba(255,79,216,.28), transparent 34%), linear-gradient(145deg, #190515, #08060b 56%, #010101)",
  },
  {
    id: "04",
    name: "FRANCESCO D'ANTONI",
    role: "ARCHEOLOGO",
    image: "/img/team/francesco.jpeg",
    link: "/team/francesco",
    accent: "#35d8ff",
    description:
      "Ricerca, studio e documentazione del patrimonio archeologico.",
    fallback:
      "radial-gradient(circle at 70% 25%, rgba(53,216,255,.32), transparent 12%), linear-gradient(145deg, #06141d, #05060b 55%, #010101)",
  },
  {
    id: "05",
    name: "ANDREA MORUZZO",
    role: "TEAM OXO",
    image: "/img/team/andrea.jpeg",
    link: "/team/andrea",
    accent: "#8b5cf6",
    description:"Rapporti con i musei e raccordo tra le esigenze del settore museale e i progetti OXO.",
    fallback:
      "radial-gradient(circle at 28% 30%, rgba(139,92,246,.34), transparent 12%), linear-gradient(145deg, #150720, #07070d 56%, #010101)",
  },
  {
    id: "06",
    name: "LUCA ALBANI",
    role: "PHOTOGRAPHER / VISUAL",
    image: "/img/team/luca.jpg",
    link: "/team/luca",
    accent: "#ff4fd8",
    description:
      "Fotografia, video e visual storytelling per l’identità visiva OXO.",
    fallback:
      "radial-gradient(circle at 30% 28%, rgba(255,79,216,.28), transparent 34%), linear-gradient(145deg, #190515, #08060b 56%, #010101)",
  },
];
const PROCESS = [
  {
    id: "01",
    title: "ANALIZZARE",
    copy:
      "Capire documenti, record, standard e flussi prima di progettare qualsiasi automazione.",
  },
  {
    id: "02",
    title: "NORMALIZZARE",
    copy:
      "Trasformare dati frammentati in metadati coerenti, confrontabili e verificabili.",
  },
  {
    id: "03",
    title: "COSTRUIRE",
    copy:
      "Unire catalogazione, software, database e interfaccia in un unico sistema operativo.",
  },
  {
    id: "04",
    title: "EVOLVERE",
    copy:
      "Far crescere cataloghi, workflow e piattaforme senza perdere controllo, qualità e tracciabilità.",
  },
];

const chapters = [
  { title:["OGNI DATO.","UNA STORIA."], label:"01 / DOCUMENTI", copy:"Partiamo da libri, archivi, documenti e dati reali. Identifichiamo la struttura e il contesto prima di digitalizzare.", detail:"ACQUISIZIONE / DOCUMENTAZIONE", shape:1, color:"#35d8ff" },
  { title:["DAI DOCUMENTI","AI METADATI."], label:"02 / CONOSCENZA", copy:"Estraiamo, confrontiamo e normalizziamo le informazioni attraverso SBN, MARC 21, UNIMARC, Z39.50, BID e ISBN.", detail:"ESTRAZIONE / CONFRONTO / REVISIONE", shape:2, color:"#9271ff" },
  { title:["UN SISTEMA.","NON UN ELENCO."], label:"03 / SOFTWARE", copy:"Kairos Archive, software su misura e piattaforme web collegano i dati ai flussi di lavoro di biblioteche, musei e istituzioni.", detail:"ARCHITETTURA / INTEROPERABILITÀ", shape:3, color:"#ff6bbd" },
  { title:["COMPETENZE.","CONNESSIONI."], label:"04 / IL TEAM", copy:"Biblioteconomia, storia dell’arte, archeologia, musei, software e comunicazione visiva: prospettive diverse per un progetto comune.", detail:"CULTURA / TECNOLOGIA / PERSONE", shape:4, color:"#69e8c1" },
];

export default function ChiSiamo() {
  return <main className="oi-page oi-about">
    <SeoMetaTags title="Chi siamo | Catalogazione, Kairos Archive, Software e Web | OXO Studio" description="OXO Studio unisce catalogazione bibliografica, metadatazione, SBN, MARC 21, Z39.50, Kairos Archive, sviluppo software custom e piattaforme web."/>
    <StudioIdentityJourney variant="about" title={["CHI","SIAMO."]} eyebrow="OXO STUDIO / CULTURA E TECNOLOGIA" lead="Dai dati alla conoscenza." description="Progettiamo sistemi digitali per il patrimonio culturale, unendo catalogazione, software e competenze specialistiche." chapters={chapters} primary={{href:"#oxo-team",label:"Incontra il team"}} secondary={{href:"#oxo-metodo",label:"Il nostro metodo"}}/>
    <IdentitySection id="oxo-team" number="01" label="LE PERSONE" lines={["IL TEAM.","OXO."]} description="Competenze diverse, una sola direzione: trasformare dati, documenti e processi complessi in sistemi digitali affidabili, consultabili e riconoscibili.">
      <div className="oi-team-list">
        {TEAM.map((person,index)=><Link key={person.id} to={person.link} className="oi-person" data-identity-reveal style={{"--person-color":person.accent,"--person-fallback":person.fallback}}>
          <span className="oi-person-index">{person.id} / 06</span>
          <div className="oi-person-photo"><img src={person.image} alt={person.name} loading="lazy" decoding="async" style={{objectPosition:person.imagePosition||"center"}} onError={e=>{e.currentTarget.style.visibility="hidden";}}/><i aria-hidden="true"/></div>
          <div className="oi-person-copy"><p>{person.role}</p><h3>{person.name}</h3><span>{person.description}</span></div>
          <span className="oi-person-arrow" aria-hidden="true">↗</span>
        </Link>)}
      </div>
    </IdentitySection>
    <IdentitySection id="oxo-metodo" number="02" label="IL NOSTRO METODO" lines={["COME","LAVORIAMO."]} description="Un percorso che parte dalle evidenze, organizza i dati e costruisce strumenti utilizzabili nel lavoro quotidiano.">
      <IdentityRows items={PROCESS.map(item=>[item.title,item.copy])}/>
    </IdentitySection>
    <IdentityFinal eyebrow="OXO STUDIO / CONOSCENZA IN MOVIMENTO" lines={["DAI DATI.","ALLE IDEE."]} copy="Hai un catalogo, un archivio o un flusso documentale da rendere più veloce, verificabile e realmente digitale?" links={[["/contatti","Parliamone"],["/prodotti","Esplora i progetti"]]}/>
  </main>;
}
