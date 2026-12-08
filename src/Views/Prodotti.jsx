import { useLayoutEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import SeoMetaTags from "../components/SeoMetaTags";
import "../styles/avant-legato.css";

gsap.registerPlugin(ScrollTrigger);

const PRODUCTS = [
  {
    "id": "01",
    "code": "CATALOGAZIONE_1",
    "title": "KAIROSARCHIVE",
    "eyebrow": "BIBLIOTECHE / CATALOGHI / METADATI",
    "copy": "Catalogazione bibliografica, acquisizione da frontespizi e schede, verifica dei riscontri, inventari e collocazioni. L’intelligenza artificiale affianca il catalogatore, senza sostituire la verifica professionale.",
    "link": "/portfolio/kairosarchive",
    "accent": "#35d8ff",
    "soft": "#35d8ff29",
    "tags": [
      "BIBLIOTECHE",
      "CATALOGHI",
      "METADATI"
    ],
    "background": "radial-gradient(circle at 78% 22%, #35d8ff29, transparent 40%), linear-gradient(145deg,#07141c,#050507)",
    "category": "BIBLIOTECHE / CATALOGHI / METADATI",
    "statement": "CONOSCERE E ORGANIZZARE.",
    "description": "Catalogazione bibliografica, acquisizione da frontespizi e schede, verifica dei riscontri, inventari e collocazioni. L’intelligenza artificiale affianca il catalogatore, senza sostituire la verifica professionale.",
    "meta": "BIBLIOTECHE / CATALOGHI / METADATI",
    "video": null,
    "accentSoft": "#35d8ff29",
    "objectPosition": "center center",
    "fallback": "radial-gradient(circle at 78% 22%, #35d8ff29, transparent 40%), linear-gradient(145deg,#07141c,#050507)",
    "specs": [
      [
        "AMBITO",
        "CATALOGAZIONE"
      ],
      [
        "ATTIVITÀ",
        "BIBLIOTECHE / CATALOGHI / METADATI"
      ],
      [
        "OBIETTIVO",
        "DOCUMENTAZIONE VERIFICABILE"
      ]
    ]
  },
  {
    "id": "02",
    "code": "MUSEI_2",
    "title": "MUSEI",
    "eyebrow": "ECCLESIASTICI / STATALI / COLLEZIONI",
    "copy": "Gestione di opere, inventari, immagini, sedi, depositi, prestiti e movimentazioni. Percorsi distinti per il patrimonio ecclesiastico e statale, con riferimenti a CEI/BeWeB e MiC/ICCD.",
    "link": "/portfolio/musei",
    "accent": "#20f0c7",
    "soft": "#20f0c729",
    "tags": [
      "ECCLESIASTICI",
      "STATALI",
      "COLLEZIONI"
    ],
    "background": "radial-gradient(circle at 78% 22%, #20f0c729, transparent 40%), linear-gradient(145deg,#07141c,#050507)",
    "category": "ECCLESIASTICI / STATALI / COLLEZIONI",
    "statement": "GESTIRE LE COLLEZIONI.",
    "description": "Gestione di opere, inventari, immagini, sedi, depositi, prestiti e movimentazioni. Percorsi distinti per il patrimonio ecclesiastico e statale, con riferimenti a CEI/BeWeB e MiC/ICCD.",
    "meta": "ECCLESIASTICI / STATALI / COLLEZIONI",
    "video": null,
    "accentSoft": "#20f0c729",
    "objectPosition": "center center",
    "fallback": "radial-gradient(circle at 78% 22%, #20f0c729, transparent 40%), linear-gradient(145deg,#07141c,#050507)",
    "specs": [
      [
        "AMBITO",
        "MUSEI"
      ],
      [
        "ATTIVITÀ",
        "ECCLESIASTICI / STATALI / COLLEZIONI"
      ],
      [
        "OBIETTIVO",
        "DOCUMENTAZIONE VERIFICABILE"
      ]
    ]
  },
  {
    "id": "03",
    "code": "BIBLIOTECHE_3",
    "title": "BIBLIOTECHE",
    "eyebrow": "CATALOGO / PRESTITI / LETTORI",
    "copy": "Gestione bibliografica, inventario, utenti, prestiti e prenotazioni. Kairos Library connette i lettori al catalogo e ai servizi della biblioteca.",
    "link": "/portfolio/biblioteche",
    "accent": "#8b5cf6",
    "soft": "#8b5cf629",
    "tags": [
      "CATALOGO",
      "PRESTITI",
      "LETTORI"
    ],
    "background": "radial-gradient(circle at 78% 22%, #8b5cf629, transparent 40%), linear-gradient(145deg,#07141c,#050507)",
    "category": "CATALOGO / PRESTITI / LETTORI",
    "statement": "DAL CATALOGO AI LETTORI.",
    "description": "Gestione bibliografica, inventario, utenti, prestiti e prenotazioni. Kairos Library connette i lettori al catalogo e ai servizi della biblioteca.",
    "meta": "CATALOGO / PRESTITI / LETTORI",
    "video": null,
    "accentSoft": "#8b5cf629",
    "objectPosition": "center center",
    "fallback": "radial-gradient(circle at 78% 22%, #8b5cf629, transparent 40%), linear-gradient(145deg,#07141c,#050507)",
    "specs": [
      [
        "AMBITO",
        "BIBLIOTECHE"
      ],
      [
        "ATTIVITÀ",
        "CATALOGO / PRESTITI / LETTORI"
      ],
      [
        "OBIETTIVO",
        "DOCUMENTAZIONE VERIFICABILE"
      ]
    ]
  },
  {
    "id": "04",
    "code": "ARTE_4",
    "title": "ARTE",
    "eyebrow": "SCULTURE / RILIEVI / CONSERVAZIONE",
    "copy": "Documentazione e studio delle opere d’arte: sculture, dipinti, rilievi e scansioni 3D, analisi diagnostiche non invasive delle superfici pittoriche e organizzazione della storia conservativa. Schede, fotografie, modelli tridimensionali, dati diagnostici e relazioni per la conoscenza, la conservazione e il monitoraggio nel tempo.",
    "link": "/portfolio/arte",
    "accent": "#ff4fd8",
    "soft": "#ff4fd829",
    "tags": [
      "SCULTURE",
      "RILIEVI",
      "CONSERVAZIONE"
    ],
    "background": "radial-gradient(circle at 78% 22%, #ff4fd829, transparent 40%), linear-gradient(145deg,#07141c,#050507)",
    "category": "SCULTURE / RILIEVI / CONSERVAZIONE",
    "statement": "LA FORMA NEL TEMPO.",
    "description": "Documentazione e studio delle opere d’arte: sculture, dipinti, rilievi e scansioni 3D, analisi diagnostiche non invasive delle superfici pittoriche e organizzazione della storia conservativa. Schede, fotografie, modelli tridimensionali, dati diagnostici e relazioni per la conoscenza, la conservazione e il monitoraggio nel tempo.",
    "meta": "SCULTURE / RILIEVI / CONSERVAZIONE",
    "video": null,
    "accentSoft": "#ff4fd829",
    "objectPosition": "center center",
    "fallback": "radial-gradient(circle at 78% 22%, #ff4fd829, transparent 40%), linear-gradient(145deg,#07141c,#050507)",
    "specs": [
      [
        "AMBITO",
        "ARTE"
      ],
      [
        "ATTIVITÀ",
        "SCULTURE / RILIEVI / CONSERVAZIONE"
      ],
      [
        "OBIETTIVO",
        "DOCUMENTAZIONE VERIFICABILE"
      ]
    ]
  }
];

const CAPABILITIES = [
  {
    "id": "01",
    "code": "CATALOGAZIONE_1",
    "title": "CATALOGAZIONE",
    "eyebrow": "BIBLIOTECHE / CATALOGHI / METADATI",
    "copy": "Catalogazione bibliografica, acquisizione da frontespizi e schede, verifica dei riscontri, inventari e collocazioni. L’intelligenza artificiale affianca il catalogatore, senza sostituire la verifica professionale.",
    "link": "/portfolio/kairosarchive",
    "accent": "#35d8ff",
    "soft": "#35d8ff29",
    "tags": [
      "BIBLIOTECHE",
      "CATALOGHI",
      "METADATI"
    ],
    "background": "radial-gradient(circle at 78% 22%, #35d8ff29, transparent 40%), linear-gradient(145deg,#07141c,#050507)"
  },
  {
    "id": "02",
    "code": "MUSEI_2",
    "title": "MUSEI",
    "eyebrow": "ECCLESIASTICI / STATALI / COLLEZIONI",
    "copy": "Gestione di opere, inventari, immagini, sedi, depositi, prestiti e movimentazioni. Percorsi distinti per il patrimonio ecclesiastico e statale, con riferimenti a CEI/BeWeB e MiC/ICCD.",
    "link": "/portfolio/musei",
    "accent": "#20f0c7",
    "soft": "#20f0c729",
    "tags": [
      "ECCLESIASTICI",
      "STATALI",
      "COLLEZIONI"
    ],
    "background": "radial-gradient(circle at 78% 22%, #20f0c729, transparent 40%), linear-gradient(145deg,#07141c,#050507)"
  },
  {
    "id": "03",
    "code": "BIBLIOTECHE_3",
    "title": "BIBLIOTECHE",
    "eyebrow": "CATALOGO / PRESTITI / LETTORI",
    "copy": "Gestione bibliografica, inventario, utenti, prestiti e prenotazioni. Kairos Library connette i lettori al catalogo e ai servizi della biblioteca.",
    "link": "/portfolio/biblioteche",
    "accent": "#8b5cf6",
    "soft": "#8b5cf629",
    "tags": [
      "CATALOGO",
      "PRESTITI",
      "LETTORI"
    ],
    "background": "radial-gradient(circle at 78% 22%, #8b5cf629, transparent 40%), linear-gradient(145deg,#07141c,#050507)"
  },
  {
    "id": "04",
    "code": "ARTE_4",
    "title": "ARTE",
    "eyebrow": "SCULTURE / RILIEVI / CONSERVAZIONE",
    "copy": "Documentazione e studio delle opere d’arte: sculture, dipinti, rilievi e scansioni 3D, analisi diagnostiche non invasive delle superfici pittoriche e organizzazione della storia conservativa. Schede, fotografie, modelli tridimensionali, dati diagnostici e relazioni per la conoscenza, la conservazione e il monitoraggio nel tempo.",
    "link": "/portfolio/arte",
    "accent": "#ff4fd8",
    "soft": "#ff4fd829",
    "tags": [
      "SCULTURE",
      "RILIEVI",
      "CONSERVAZIONE"
    ],
    "background": "radial-gradient(circle at 78% 22%, #ff4fd829, transparent 40%), linear-gradient(145deg,#07141c,#050507)"
  }
];

const PRINCIPLES = [
  {
    id: "01",
    code: "VERIFY",
    title: "IL DATO PRIMA DELL’EFFETTO",
    copy:
      "Un sistema per catalogazione deve produrre record affidabili. Ogni automazione viene progettata per estrarre, confrontare e verificare prima di compilare.",
    accent: "#35d8ff",
  },
  {
    id: "02",
    code: "SYSTEM",
    title: "UN FLUSSO, NON STRUMENTI SPARSI",
    copy:
      "Acquisizione, catalogazione, ricerca, software e interfaccia vengono progettati come parti dello stesso processo operativo.",
    accent: "#8b5cf6",
  },
  {
    id: "03",
    code: "EVOLUTION",
    title: "PROGETTATO PER CRESCERE",
    copy:
      "Cataloghi, archivi e software cambiano nel tempo. L’architettura deve poter evolvere senza perdere dati, coerenza e controllo.",
    accent: "#20f0c7",
  },
];

const FULL_CLIP = "inset(0% 0% 0% 0%)";
const CLOSED_CLIP = "inset(13% 17% 13% 17%)";
const SHUTTERS = Array.from({ length: 7 }, (_, index) => index);

function SplitLetters({ text, attribute = "data-products-letter" }) {
  return text.split("").map((char, index) => (
    <span
      key={`${char}-${index}`}
      {...{ [attribute]: "" }}
      className="inline-block whitespace-pre"
    >
      {char === " " ? "\u00A0" : char}
    </span>
  ));
}

function SplitWords({ text }) {
  return text.split(" ").map((word, index) => (
    <span
      key={`${word}-${index}`}
      data-principles-word
      className="inline-block overflow-hidden align-top"
    >
      <span className="inline-block">{word}&nbsp;</span>
    </span>
  ));
}

export default function Prodotti() {
  const location = useLocation();
  const navigate = useNavigate();

  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const showcaseRef = useRef(null);
  const capabilitiesRef = useRef(null);
  const principlesRef = useRef(null);
  const finalRef = useRef(null);
  const productHoverTimerRef = useRef(null);
  const productHoverCardRef = useRef(null);
  const productScrollTimerRef = useRef(null);


  /*
   * RESET DELLO SCROLL
   */
  useLayoutEffect(() => {
    if (typeof window === "undefined") return undefined;

    const root = document.documentElement;
    const previous = root.style.scrollBehavior;

    root.style.scrollBehavior = "auto";

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    ScrollTrigger.clearScrollMemory("manual");
    window.scrollTo(0, 0);

    let frame2 = 0;

    const frame1 = requestAnimationFrame(() => {
      window.scrollTo(0, 0);

      frame2 = requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh(true);
        root.style.scrollBehavior = previous;
      });
    });

    const timer1 = setTimeout(() => {
      ScrollTrigger.refresh(true);
    }, 350);

    const timer2 = setTimeout(() => {
      ScrollTrigger.refresh(true);
    }, 1000);

    return () => {
      cancelAnimationFrame(frame1);
      if (frame2) cancelAnimationFrame(frame2);

      clearTimeout(timer1);
      clearTimeout(timer2);

      root.style.scrollBehavior = previous;
    };
  }, [location.key]);

  /*
   * ANIMAZIONI PRINCIPALI
   */
  useLayoutEffect(() => {
    const page = pageRef.current;
    const hero = heroRef.current;
    const showcase = showcaseRef.current;
    const capabilities = capabilitiesRef.current;
    const principles = principlesRef.current;
    const finalSection = finalRef.current;

    if (
      !page ||
      !hero ||
      !showcase ||
      !capabilities ||
      !principles ||
      !finalSection
    ) {
      return undefined;
    }

    const mm = gsap.matchMedia();

    let productVideos = [];

    const ctx = gsap.context(() => {
      /*
       * =========================
       * HERO
       * =========================
       */

      const heroLetters = gsap.utils.toArray(
        hero.querySelectorAll("[data-products-letter]")
      );

      const heroMeta = gsap.utils.toArray(
        hero.querySelectorAll("[data-products-meta]")
      );

      const heroTitle = hero.querySelector("[data-products-hero-title]");
      const heroGhost = hero.querySelector("[data-products-hero-ghost]");
      const heroRing = hero.querySelector("[data-products-hero-ring]");
      const heroBeam = hero.querySelector("[data-products-hero-beam]");
      const heroCoords = gsap.utils.toArray(
        hero.querySelectorAll("[data-products-coordinate]")
      );

      gsap.fromTo(
        heroLetters,
        {
          yPercent: 145,
          rotateX: -90,
          rotateZ: -3,
          opacity: 0,
          transformOrigin: "50% 100%",
        },
        {
          yPercent: 0,
          rotateX: 0,
          rotateZ: 0,
          opacity: 1,
          duration: 1.45,
          stagger: 0.035,
          ease: "expo.out",
          delay: 0.1,
        }
      );

      gsap.fromTo(
        heroMeta,
        {
          y: 35,
          opacity: 0,
          filter: "blur(8px)",
        },
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 0.9,
          stagger: 0.09,
          ease: "power3.out",
          delay: 0.62,
        }
      );

      if (heroGhost) {
        gsap.fromTo(
          heroGhost,
          {
            xPercent: 18,
            scaleX: 1.12,
            opacity: 0,
          },
          {
            xPercent: 0,
            scaleX: 1,
            opacity: 1,
            duration: 1.6,
            ease: "expo.out",
            delay: 0.3,
          }
        );

        gsap.to(heroGhost, {
          xPercent: -12,
          yPercent: 10,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      }

      if (heroTitle) {
        gsap.to(heroTitle, {
          yPercent: 25,
          scale: 0.89,
          opacity: 0.3,
          filter: "blur(3px)",
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      }

      if (heroRing) {
        gsap.to(heroRing, {
          rotate: 155,
          scale: 1.25,
          xPercent: -18,
          yPercent: 13,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1.25,
          },
        });
      }

      if (heroBeam) {
        gsap.fromTo(
          heroBeam,
          {
            scaleX: 0,
            transformOrigin: "left center",
            opacity: 0,
          },
          {
            scaleX: 1,
            opacity: 1,
            duration: 1.1,
            delay: 0.45,
            ease: "expo.out",
          }
        );

        gsap.to(heroBeam, {
          xPercent: 35,
          rotate: 4,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      }

      gsap.fromTo(
        heroCoords,
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 0.5,
          y: 0,
          stagger: 0.12,
          duration: 0.8,
          delay: 0.8,
        }
      );

      heroCoords.forEach((coord, index) => {
        gsap.to(coord, {
          x: index % 2 === 0 ? 45 : -45,
          y: index % 2 === 0 ? -25 : 25,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1.15,
          },
        });
      });

      /*
       * =========================
       * MAGNETIC + TILT
       * =========================
       * Il custom cursor luminoso è stato rimosso.
       * Restano soltanto le micro-interazioni sui componenti.
       */

      mm.add(
        "(pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const magnetic = gsap.utils.toArray(
            page.querySelectorAll("[data-magnetic]")
          );

          const tiltCards = gsap.utils.toArray(
            page.querySelectorAll("[data-tilt]")
          );

          const cleanup = [];

          magnetic.forEach((element) => {
            const move = (event) => {
              const rect = element.getBoundingClientRect();

              const x =
                event.clientX - rect.left - rect.width / 2;

              const y =
                event.clientY - rect.top - rect.height / 2;

              gsap.to(element, {
                x: x * 0.14,
                y: y * 0.18,
                duration: 0.4,
                ease: "power3.out",
                overwrite: true,
              });
            };

            const leave = () => {
              gsap.to(element, {
                x: 0,
                y: 0,
                duration: 0.8,
                ease: "elastic.out(1, .4)",
                overwrite: true,
              });
            };

            element.addEventListener("pointermove", move);
            element.addEventListener("pointerleave", leave);

            cleanup.push(() => {
              element.removeEventListener("pointermove", move);
              element.removeEventListener("pointerleave", leave);
            });
          });

          tiltCards.forEach((card) => {
            const inner =
              card.querySelector("[data-capability-inner]") || card;

            const move = (event) => {
              const rect = card.getBoundingClientRect();

              const px =
                (event.clientX - rect.left) / rect.width - 0.5;

              const py =
                (event.clientY - rect.top) / rect.height - 0.5;

              gsap.to(inner, {
                rotateY: px * 7,
                rotateX: py * -5,
                x: px * 10,
                y: py * 8,
                scale: 1.015,
                transformPerspective: 1400,
                transformOrigin: "center center",
                duration: 0.42,
                ease: "power3.out",
                overwrite: true,
              });
            };

            const leave = () => {
              gsap.to(inner, {
                rotateY: 0,
                rotateX: 0,
                x: 0,
                y: 0,
                scale: 1,
                duration: 0.8,
                ease: "power3.out",
                overwrite: true,
              });
            };

            card.addEventListener("pointermove", move);
            card.addEventListener("pointerleave", leave);

            cleanup.push(() => {
              card.removeEventListener("pointermove", move);
              card.removeEventListener("pointerleave", leave);
            });
          });

          return () => {
            cleanup.forEach((fn) => fn());
          };
        }
      );

      /*
       * =========================
       * PRODUCT SHOWCASE
       * =========================
       */

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          tablet: "(min-width: 768px) and (max-width: 1023px)",
          mobile: "(max-width: 767px)",
          coarse: "(pointer: coarse)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },

        (mediaContext) => {
          const {
            desktop,
            tablet,
            mobile,
            coarse,
            reduceMotion,
          } = mediaContext.conditions;

          /*
           * RESPONSIVE MOTION PROFILE
           * Desktop resta identico.
           * Tablet/mobile mantengono le stesse animazioni,
           * con distanze, scale e scrub calibrati sulla viewport.
           */
          const motion = {
            contentStartY: desktop ? 90 : tablet ? 64 : 42,
            specsStartX: desktop ? 80 : tablet ? 52 : 28,

            /*
             * IMPORTANT:
             * su mobile serve abbastanza corsa di scroll per vedere
             * chiaramente TUTTI e 4 i prodotti.
             */
            distanceFactor: desktop ? 1.35 : tablet ? 1.45 : 1.55,
            minDistance: desktop ? 4400 : tablet ? 4300 : 3900,

            scrub: desktop ? 1 : tablet ? 0.82 : 0.68,
            labelGap: desktop ? 0.3 : tablet ? 0.24 : 0.2,

            frameStartScale: desktop ? 0.74 : tablet ? 0.82 : 0.9,
            frameStartX: desktop ? 14 : tablet ? 9 : 4,
            frameRotateY: desktop ? 8 : tablet ? 4 : 0,
            videoStartScale: desktop ? 1.23 : tablet ? 1.18 : 1.13,
            previousFrameScale: desktop ? 0.72 : tablet ? 0.8 : 0.88,
            previousFrameX: desktop ? 13 : tablet ? 9 : 5,
            previousFrameRotateY: desktop ? 7 : tablet ? 4 : 0,
            previousContentY: desktop ? -65 : tablet ? -48 : -34,
            previousSpecsX: desktop ? 50 : tablet ? 34 : 22,
            contentEnterY: desktop ? 95 : tablet ? 68 : 44,
            specsEnterX: desktop ? 80 : tablet ? 54 : 30,

            /*
             * pausa visiva tra una slide e l'altra.
             * Su mobile NON deve essere troppo corta.
             */
            hold: desktop ? 0.45 : tablet ? 0.42 : 0.4,
          };

          const panels = gsap.utils.toArray(
            showcase.querySelectorAll("[data-product-panel]")
          );

          const contents = panels
            .map((panel) =>
              panel.querySelector("[data-product-content]")
            )
            .filter(Boolean);

          const specs = panels
            .map((panel) =>
              panel.querySelector("[data-product-specs]")
            )
            .filter(Boolean);

          const frames = panels
            .map((panel) =>
              panel.querySelector("[data-product-frame]")
            )
            .filter(Boolean);

          const ghosts = panels
            .map((panel) =>
              panel.querySelector("[data-product-ghost]")
            )
            .filter(Boolean);

          const railItems = gsap.utils.toArray(
            showcase.querySelectorAll("[data-product-rail-item]")
          );

          const progress = showcase.querySelector(
            "[data-product-progress]"
          );

          const counter = showcase.querySelector(
            "[data-product-counter]"
          );

          productVideos = panels
            .map((panel) => panel.querySelector("video"))
            .filter(Boolean);

          if (!panels.length) return undefined;

          let timeline;
          let activePanel = 0;
          let activeVideo = -1;

          const setRail = (index) => {
            railItems.forEach((item, itemIndex) => {
              const active = itemIndex === index;

              const line = item.querySelector(
                "[data-product-rail-line]"
              );

              const label = item.querySelector(
                "[data-product-rail-label]"
              );

              const accent =
                PRODUCTS[itemIndex]?.accent || "#ffffff";

              gsap.to(item, {
                opacity: active ? 1 : 0.24,
                x: active ? 0 : 7,
                duration: 0.3,
                overwrite: true,
              });

              if (line) {
                gsap.to(line, {
                  scaleX: active ? 1 : 0.2,
                  backgroundColor: active
                    ? accent
                    : "rgba(255,255,255,.25)",
                  duration: 0.3,
                });
              }

              if (label) {
                gsap.to(label, {
                  color: active
                    ? accent
                    : "rgba(255,255,255,.45)",
                  duration: 0.3,
                });
              }
            });

            if (counter) {
              counter.textContent = String(index + 1).padStart(
                2,
                "0"
              );
            }
          };

          const pauseAll = () => {
            productVideos.forEach((video) => video.pause());
            activeVideo = -1;
          };

          const playVideo = (index) => {
            if (activeVideo === index) return;

            activeVideo = index;

            productVideos.forEach((video, videoIndex) => {
              if (videoIndex !== index) {
                video.pause();
                return;
              }

              const result = video.play();

              if (
                result &&
                typeof result.catch === "function"
              ) {
                result.catch(() => {});
              }
            });
          };

          if (reduceMotion) {
            gsap.set(showcase, {
              height: "auto",
              overflow: "visible",
            });

            gsap.set(panels, {
              position: "relative",
              autoAlpha: 1,
              minHeight: "100svh",
            });

            gsap.set(contents, {
              autoAlpha: 1,
              y: 0,
            });

            gsap.set(specs, {
              autoAlpha: 1,
              x: 0,
            });

            gsap.set(frames, {
              scale: 1,
              clipPath: FULL_CLIP,
            });

            return () => pauseAll();
          }

          gsap.set(panels, {
            autoAlpha: 0,
          });

          gsap.set(contents, {
            autoAlpha: 0,
            y: motion.contentStartY,
          });

          gsap.set(specs, {
            autoAlpha: 0,
            x: motion.specsStartX,
          });

          gsap.set(frames, {
            scale: 0.86,
            clipPath: CLOSED_CLIP,
            transformPerspective: 1500,
          });

          gsap.set(ghosts, {
            xPercent: 10,
            opacity: 0,
          });

          gsap.set(productVideos, {
            scale: 1.18,
          });

          panels.forEach((panel, index) => {
            gsap.set(panel, {
              zIndex: index + 1,
            });
          });

          const firstShutters =
            panels[0].querySelectorAll(
              "[data-product-shutter]"
            );

          gsap.set(panels[0], {
            autoAlpha: 1,
          });

          gsap.set(contents[0], {
            autoAlpha: 1,
            y: 0,
          });

          gsap.set(specs[0], {
            autoAlpha: 1,
            x: 0,
          });

          gsap.set(frames[0], {
            scale: 1,
            clipPath: FULL_CLIP,
            rotateY: 0,
          });

          gsap.set(ghosts[0], {
            opacity: 1,
            xPercent: 0,
          });

          gsap.set(firstShutters, {
            scaleY: 0,
          });

          if (productVideos[0]) {
            gsap.set(productVideos[0], {
              scale: 1,
            });
          }

          gsap.set(progress, {
            scaleX: 0,
            transformOrigin: "left center",
          });

          setRail(0);

          timeline = gsap.timeline({
            defaults: {
              ease: "none",
            },

            scrollTrigger: {
              trigger: showcase,
              start: "top top",

              end: () => {
                /*
                 * clientHeight è più stabile di visualViewport durante
                 * lo scroll mobile e impedisce che la timeline "salti".
                 */
                const viewportHeight =
                  document.documentElement.clientHeight ||
                  window.innerHeight;

                const distance =
                  viewportHeight *
                  panels.length *
                  motion.distanceFactor;

                return `+=${Math.max(
                  distance,
                  motion.minDistance
                )}`;
              },

              pin: true,
              pinSpacing: true,
              scrub: motion.scrub,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              fastScrollEnd: false,

              onEnter: () => playVideo(0),

              onEnterBack: () =>
                playVideo(activePanel),

              onLeave: pauseAll,
              onLeaveBack: pauseAll,

              onUpdate: (self) => {
                if (progress) {
                  gsap.set(progress, {
                    scaleX: self.progress,
                  });
                }

                if (!timeline) return;

                /*
                 * Selezione pannello robusta anche su touch/mobile:
                 * dividiamo lo scroll totale in 4 fasce.
                 */
                const nextPanel = Math.min(
                  panels.length - 1,
                  Math.floor(self.progress * panels.length)
                );

                if (nextPanel !== activePanel) {
                  activePanel = nextPanel;
                  setRail(activePanel);
                  playVideo(activePanel);
                }
              },
            },
          });

          if (productVideos[0]) {
            timeline.to(productVideos[0], {
              scale: 1.055,
              duration: 0.9,
            });
          }

          panels.forEach((panel, index) => {
            if (index === 0) return;

            const previous = panels[index - 1];

            const currentFrame =
              panel.querySelector(
                "[data-product-frame]"
              );

            const previousFrame =
              previous.querySelector(
                "[data-product-frame]"
              );

            const currentContent =
              panel.querySelector(
                "[data-product-content]"
              );

            const previousContent =
              previous.querySelector(
                "[data-product-content]"
              );

            const currentSpecs =
              panel.querySelector(
                "[data-product-specs]"
              );

            const previousSpecs =
              previous.querySelector(
                "[data-product-specs]"
              );

            const currentGhost =
              panel.querySelector(
                "[data-product-ghost]"
              );

            const previousGhost =
              previous.querySelector(
                "[data-product-ghost]"
              );

            const currentVideo =
              panel.querySelector("video");

            const previousVideo =
              previous.querySelector("video");

            const shutters = gsap.utils.toArray(
              panel.querySelectorAll(
                "[data-product-shutter]"
              )
            );

            const title =
              panel.querySelector(
                "[data-product-title]"
              );

            const specRows =
              gsap.utils.toArray(
                panel.querySelectorAll(
                  "[data-product-spec-row]"
                )
              );

            const chromatic =
              panel.querySelector(
                "[data-product-chromatic]"
              );

            const direction =
              index % 2 === 0 ? -1 : 1;

            const label = `product-${index}`;

            timeline.addLabel(
              label,
              `+=${motion.labelGap}`
            );

            timeline.set(
              panel,
              {
                autoAlpha: 1,
              },
              label
            );

            timeline.set(
              shutters,
              {
                scaleY: 1,
              },
              label
            );

            if (chromatic) {
              timeline.fromTo(
                chromatic,
                {
                  opacity: 0,
                },
                {
                  opacity: 0.42,
                  duration: 0.07,
                  repeat: 3,
                  yoyo: true,
                },
                label
              );
            }

            if (currentFrame) {
              timeline.fromTo(
                currentFrame,
                {
                  scale: motion.frameStartScale,
                  xPercent:
                    direction *
                    motion.frameStartX,
                  rotateY:
                    direction *
                    motion.frameRotateY,
                  clipPath: CLOSED_CLIP,
                },
                {
                  scale: 1,
                  xPercent: 0,
                  rotateY: 0,
                  clipPath: FULL_CLIP,
                  duration: 1.15,
                  ease: "power3.inOut",
                },
                label
              );
            }

            if (currentVideo) {
              timeline.fromTo(
                currentVideo,
                {
                  scale:
                    motion.videoStartScale,
                },
                {
                  scale: 1,
                  duration: 1.15,
                  ease: "power3.out",
                },
                label
              );
            }

            timeline.to(
              shutters,
              {
                scaleY: 0,
                duration: 0.75,

                stagger: {
                  each: 0.045,
                  from:
                    direction > 0
                      ? "start"
                      : "end",
                },

                ease: "power4.inOut",
              },
              label
            );

            if (previousFrame) {
              timeline.to(
                previousFrame,
                {
                  scale:
                    motion.previousFrameScale,

                  xPercent:
                    direction * -motion.previousFrameX,

                  rotateY:
                    direction * -motion.previousFrameRotateY,

                  clipPath: CLOSED_CLIP,

                  duration: 0.95,

                  ease: "power3.inOut",
                },
                label
              );
            }

            if (previousVideo) {
              timeline.to(
                previousVideo,
                {
                  scale: 1.15,

                  filter:
                    "brightness(.25) saturate(.65) blur(2px)",

                  duration: 0.9,
                },
                label
              );
            }

            if (previousContent) {
              timeline.to(
                previousContent,
                {
                  autoAlpha: 0,
                  y: motion.previousContentY,
                  filter: "blur(10px)",
                  duration: 0.4,
                },
                label
              );
            }

            if (previousSpecs) {
              timeline.to(
                previousSpecs,
                {
                  autoAlpha: 0,
                  x:
                    direction * -motion.previousSpecsX,

                  duration: 0.35,
                },
                label
              );
            }

            if (previousGhost) {
              timeline.to(
                previousGhost,
                {
                  xPercent:
                    direction * -10,

                  opacity: 0,

                  duration: 0.5,
                },
                label
              );
            }

            if (currentContent) {
              timeline.fromTo(
                currentContent,
                {
                  autoAlpha: 0,
                  y: motion.contentEnterY,
                  filter: "blur(12px)",
                },
                {
                  autoAlpha: 1,
                  y: 0,
                  filter: "blur(0px)",
                  duration: 0.75,
                  ease: "power3.out",
                },
                `${label}+=.3`
              );
            }

            if (title) {
              timeline.fromTo(
                title,
                {
                  scaleX: 1.1,
                  letterSpacing: "0em",
                  filter: "blur(8px)",
                },
                {
                  scaleX: 1,
                  letterSpacing: "-0.06em",
                  filter: "blur(0px)",
                  duration: 0.75,
                  ease: "expo.out",
                },
                `${label}+=.3`
              );
            }

            if (currentSpecs) {
              timeline.fromTo(
                currentSpecs,
                {
                  autoAlpha: 0,
                  x:
                    direction * motion.specsEnterX,
                },
                {
                  autoAlpha: 1,
                  x: 0,

                  duration: 0.7,

                  ease: "power3.out",
                },
                `${label}+=.38`
              );
            }

            if (specRows.length) {
              timeline.fromTo(
                specRows,
                {
                  y: 25,
                  opacity: 0,
                  clipPath:
                    "inset(0 0 100% 0)",
                },
                {
                  y: 0,
                  opacity: 1,
                  clipPath:
                    "inset(0 0 0% 0)",

                  stagger: 0.07,

                  duration: 0.5,

                  ease: "power3.out",
                },
                `${label}+=.45`
              );
            }

            if (currentGhost) {
              timeline.fromTo(
                currentGhost,
                {
                  xPercent:
                    direction * 12,

                  opacity: 0,
                },
                {
                  xPercent: 0,
                  opacity: 1,

                  duration: 0.85,

                  ease: "power3.out",
                },
                `${label}+=.18`
              );
            }

            timeline.set(
              previous,
              {
                autoAlpha: 0,
              },
              `${label}+=1.04`
            );

            timeline.to(
              {},
              {
                /*
                 * segmento vuoto intenzionale:
                 * dà tempo alla slide corrente di restare visibile
                 * prima della transizione successiva.
                 */
                duration: motion.hold,
              }
            );
          });

          return () => {
            pauseAll();

            timeline?.scrollTrigger?.kill();
            timeline?.kill();
          };
        }
      );

      /*
       * =========================
       * CAPABILITIES HORIZONTAL
       * =========================
       */

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          tablet: "(min-width: 768px) and (max-width: 1023px)",
          mobile: "(max-width: 767px)",
          coarse: "(pointer: coarse)",
          reduceMotion:
            "(prefers-reduced-motion: reduce)",
        },

        (mediaContext) => {
          const {
            desktop,
            tablet,
            mobile,
            coarse,
            reduceMotion,
          } = mediaContext.conditions;

          const track =
            capabilities.querySelector(
              "[data-capabilities-track]"
            );

          if (!track) return undefined;

          const cards =
            gsap.utils.toArray(
              track.querySelectorAll(
                "[data-capability-card]"
              )
            );

          if (!desktop || reduceMotion) {
            cards.forEach((card, index) => {
              const inner =
                card.querySelector(
                  "[data-capability-inner]"
                );

              if (!inner) return;

              gsap.fromTo(
                inner,
                {
                  y: tablet ? 48 : 34,
                  opacity: 0,

                  rotateZ:
                    index % 2 === 0
                      ? (tablet ? -1.2 : -0.9)
                      : (tablet ? 1.2 : 0.9),
                },
                {
                  y: 0,
                  opacity: 1,
                  rotateZ: 0,

                  duration: 0.9,

                  ease: "power3.out",

                  scrollTrigger: {
                    trigger: card,
                    start: "top 82%",
                    toggleActions:
                      "play none none reverse",
                  },
                }
              );
            });

            return undefined;
          }

          const getDistance = () =>
            Math.max(
              0,
              track.scrollWidth -
                window.innerWidth
            );

          const horizontalTween =
            gsap.to(track, {
              x: () => -getDistance(),

              ease: "none",

              scrollTrigger: {
                trigger: capabilities,

                start: "top top",

                end: () =>
                  `+=${
                    getDistance() +
                    window.innerHeight * 1.05
                  }`,

                pin: true,
                scrub: 1,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });

          cards.forEach((card, index) => {
            const inner =
              card.querySelector(
                "[data-capability-inner]"
              );

            const ghost =
              card.querySelector(
                ".oxo-capability-ghost"
              );

            const detail =
              card.querySelector(
                "[data-capability-detail]"
              );

            if (inner) {
              gsap.fromTo(
                inner,
                {
                  rotateZ:
                    index % 2 === 0
                      ? -2.5
                      : 2.5,

                  scale: 0.91,
                },
                {
                  rotateZ: 0,
                  scale: 1,

                  ease: "none",

                  scrollTrigger: {
                    trigger: card,

                    containerAnimation:
                      horizontalTween,

                    start: "left 90%",
                    end: "center center",

                    scrub: true,
                  },
                }
              );
            }

            if (ghost) {
              gsap.fromTo(
                ghost,
                {
                  xPercent: 18,
                  rotate:
                    index % 2 === 0
                      ? -5
                      : 5,
                },
                {
                  xPercent: -15,

                  rotate:
                    index % 2 === 0
                      ? 6
                      : -6,

                  ease: "none",

                  scrollTrigger: {
                    trigger: card,

                    containerAnimation:
                      horizontalTween,

                    start: "left right",
                    end: "right left",

                    scrub: true,
                  },
                }
              );
            }

            if (detail) {
              gsap.fromTo(
                detail,
                {
                  y: 45,
                  opacity: 0,
                  filter: "blur(8px)",
                },
                {
                  y: 0,
                  opacity: 1,
                  filter: "blur(0px)",

                  ease: "none",

                  scrollTrigger: {
                    trigger: card,

                    containerAnimation:
                      horizontalTween,

                    start: "left 78%",
                    end: "center 55%",

                    scrub: true,
                  },
                }
              );
            }
          });

          return () => {
            horizontalTween.scrollTrigger?.kill();
            horizontalTween.kill();
          };
        }
      );

      /*
       * =========================
       * STATIC TEXT REVEALS
       * =========================
       */

      const staticRevealNodes = gsap.utils.toArray(
        page.querySelectorAll("[data-static-reveal]")
      );

      staticRevealNodes.forEach((node, index) => {
        const direction = index % 2 === 0 ? -1 : 1;

        gsap.fromTo(
          node,
          {
            y:
              window.innerWidth >= 1024
                ? 34
                : window.innerWidth >= 768
                  ? 28
                  : 22,
            x:
              direction *
              (window.innerWidth >= 1024
                ? 12
                : window.innerWidth >= 768
                  ? 9
                  : 6),
            opacity: 0,
            filter: "blur(8px)",
            clipPath: "inset(0 0 38% 0)",
          },
          {
            y: 0,
            x: 0,
            opacity: 1,
            filter: "blur(0px)",
            clipPath: "inset(0 0 0% 0)",
            duration: 0.82,
            ease: "power3.out",
            scrollTrigger: {
              trigger: node,
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      const staticSlideNodes = gsap.utils.toArray(
        page.querySelectorAll("[data-static-slide]")
      );

      staticSlideNodes.forEach((node, index) => {
        gsap.fromTo(
          node,
          {
            xPercent:
              index % 2 === 0
                ? (window.innerWidth >= 1024 ? -8 : window.innerWidth >= 768 ? -6 : -4)
                : (window.innerWidth >= 1024 ? 8 : window.innerWidth >= 768 ? 6 : 4),
            opacity: 0,
          },
          {
            xPercent: 0,
            opacity: 1,
            duration: 0.72,
            ease: "expo.out",
            scrollTrigger: {
              trigger: node,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      /*
       * =========================
       * PRINCIPLES
       * =========================
       */

      const principleWords =
        gsap.utils.toArray(
          principles.querySelectorAll(
            "[data-principles-word] > span"
          )
        );

      gsap.fromTo(
        principleWords,
        {
          yPercent: 125,
          rotateX: -65,
          opacity: 0,
        },
        {
          yPercent: 0,
          rotateX: 0,
          opacity: 1,

          duration: 0.95,

          stagger: 0.045,

          ease: "power4.out",

          scrollTrigger: {
            trigger: principles,
            start: "top 68%",
            toggleActions:
              "play none none reverse",
          },
        }
      );

      const principleCards =
        gsap.utils.toArray(
          principles.querySelectorAll(
            "[data-principle-card]"
          )
        );

      principleCards.forEach(
        (card, index) => {
          const line =
            card.querySelector(
              "[data-principle-line]"
            );

          const content =
            card.querySelector(
              "[data-principle-content]"
            );

          gsap.fromTo(
            card,
            {
              clipPath:
                index % 2 === 0
                  ? "inset(0 100% 0 0)"
                  : "inset(0 0 0 100%)",
            },
            {
              clipPath: FULL_CLIP,

              duration: 1.1,

              ease: "power4.inOut",

              scrollTrigger: {
                trigger: card,
                start: "top 82%",
                toggleActions:
                  "play none none reverse",
              },
            }
          );

          if (line) {
            gsap.fromTo(
              line,
              {
                scaleX: 0,
              },
              {
                scaleX: 1,

                duration: 0.8,

                ease: "expo.out",

                scrollTrigger: {
                  trigger: card,
                  start: "top 79%",
                  toggleActions:
                    "play none none reverse",
                },
              }
            );
          }

          if (content) {
            gsap.fromTo(
              content,
              {
                y: 55,
                opacity: 0,
                filter: "blur(7px)",
              },
              {
                y: 0,
                opacity: 1,
                filter: "blur(0px)",

                duration: 0.9,

                delay: 0.1,

                ease: "power3.out",

                scrollTrigger: {
                  trigger: card,
                  start: "top 78%",
                  toggleActions:
                    "play none none reverse",
                },
              }
            );
          }
        }
      );

      /*
       * =========================
       * FINAL
       * =========================
       */

      const finalLetters =
        gsap.utils.toArray(
          finalSection.querySelectorAll(
            "[data-final-letter]"
          )
        );

      const finalBeam =
        finalSection.querySelector(
          "[data-final-beam]"
        );

      const finalOrb =
        finalSection.querySelector(
          "[data-final-orb]"
        );

      const finalMeta =
        gsap.utils.toArray(
          finalSection.querySelectorAll(
            "[data-final-meta]"
          )
        );

      gsap.fromTo(
        finalLetters,
        {
          yPercent: 135,
          rotateX: -85,
          rotateZ: -2,
          opacity: 0,
        },
        {
          yPercent: 0,
          rotateX: 0,
          rotateZ: 0,
          opacity: 1,

          duration: 1.2,

          stagger: 0.03,

          ease: "expo.out",

          scrollTrigger: {
            trigger: finalSection,
            start: "top 68%",
            toggleActions:
              "play none none reverse",
          },
        }
      );

      if (finalBeam) {
        gsap.fromTo(
          finalBeam,
          {
            scaleX: 0,
            opacity: 0,
            transformOrigin: "left center",
          },
          {
            scaleX: 1,
            opacity: 1,

            duration: 1.2,

            ease: "expo.out",

            scrollTrigger: {
              trigger: finalSection,
              start: "top 74%",
              toggleActions:
                "play none none reverse",
            },
          }
        );

        gsap.to(finalBeam, {
          xPercent:
            window.innerWidth >= 1024
              ? 30
              : window.innerWidth >= 768
                ? 22
                : 16,
          rotate:
            window.innerWidth >= 1024
              ? 5
              : window.innerWidth >= 768
                ? 3.5
                : 2.5,

          ease: "none",

          scrollTrigger: {
            trigger: finalSection,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      }

      if (finalOrb) {
        gsap.to(finalOrb, {
          xPercent:
            window.innerWidth >= 1024
              ? -20
              : window.innerWidth >= 768
                ? -14
                : -9,
          yPercent:
            window.innerWidth >= 1024
              ? -16
              : window.innerWidth >= 768
                ? -11
                : -7,
          rotate:
            window.innerWidth >= 1024
              ? 85
              : window.innerWidth >= 768
                ? 58
                : 36,
          scale:
            window.innerWidth >= 1024
              ? 1.2
              : window.innerWidth >= 768
                ? 1.14
                : 1.08,

          ease: "none",

          scrollTrigger: {
            trigger: finalSection,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      }

      gsap.fromTo(
        finalMeta,
        {
          y: 30,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,

          stagger: 0.1,

          duration: 0.8,

          scrollTrigger: {
            trigger: finalSection,
            start: "top 75%",
          },
        }
      );
    }, page);

    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh(true);
    };

    const timer = setTimeout(
      refresh,
      250
    );

    window.addEventListener(
      "load",
      refresh
    );

    return () => {
      clearTimeout(timer);

      window.removeEventListener(
        "load",
        refresh
      );

      productVideos.forEach(
        (video) => video.pause()
      );

      mm.revert();
      ctx.revert();
    };
  }, [location.key]);

  /*
   * PRODUCT HOVER INTENT
   *
   * Il reveal NON parte solo perché durante lo scroll la card passa
   * sotto al cursore. Parte soltanto dopo una breve permanenza reale
   * del mouse sulla card. Durante lo scroll viene spento subito.
   */
  useLayoutEffect(() => {
    if (typeof window === "undefined") return undefined;

    const page = pageRef.current;
    if (!page) return undefined;

    const cards = Array.from(
      page.querySelectorAll(".oxo-product-card")
    );

    if (!cards.length) return undefined;

    const clearHoverTimer = () => {
      if (productHoverTimerRef.current) {
        window.clearTimeout(productHoverTimerRef.current);
        productHoverTimerRef.current = null;
      }
    };

    const deactivateCard = (card) => {
      if (!card) return;
      card.classList.remove("is-product-intent");
    };

    const deactivateAll = () => {
      clearHoverTimer();

      cards.forEach((card) => {
        card.classList.remove("is-product-intent");
      });

      productHoverCardRef.current = null;
    };

    const activateWithIntent = (card) => {
      clearHoverTimer();

      productHoverCardRef.current = card;

      productHoverTimerRef.current = window.setTimeout(() => {
        if (productHoverCardRef.current !== card) return;

        cards.forEach((item) => {
          if (item !== card) {
            item.classList.remove("is-product-intent");
          }
        });

        card.classList.add("is-product-intent");
        productHoverTimerRef.current = null;
      }, 420);
    };

    const cleanup = [];

    cards.forEach((card) => {
      const onPointerEnter = (event) => {
        if (event.pointerType === "touch") return;
        activateWithIntent(card);
      };

      const onPointerMove = (event) => {
        if (event.pointerType === "touch") return;

        const rect = card.getBoundingClientRect();
        const mx = ((event.clientX - rect.left) / rect.width) * 100;
        const my = ((event.clientY - rect.top) / rect.height) * 100;

        card.style.setProperty("--product-mx", `${mx}%`);
        card.style.setProperty("--product-my", `${my}%`);

        /*
         * Se la card è entrata sotto al cursore durante lo scroll,
         * il reveal rimane fermo finché l'utente non muove davvero
         * il puntatore dentro la card.
         */
        if (
          productHoverCardRef.current !== card &&
          !card.classList.contains("is-product-intent")
        ) {
          activateWithIntent(card);
        }
      };

      const onPointerLeave = () => {
        clearHoverTimer();

        if (productHoverCardRef.current === card) {
          productHoverCardRef.current = null;
        }

        deactivateCard(card);
      };

      const onFocus = () => {
        card.classList.add("is-product-intent");
      };

      const onBlur = () => {
        card.classList.remove("is-product-intent");
      };

      card.addEventListener("pointerenter", onPointerEnter);
      card.addEventListener("pointermove", onPointerMove, { passive: true });
      card.addEventListener("pointerleave", onPointerLeave);
      card.addEventListener("focus", onFocus);
      card.addEventListener("blur", onBlur);

      cleanup.push(() => {
        card.removeEventListener("pointerenter", onPointerEnter);
        card.removeEventListener("pointermove", onPointerMove);
        card.removeEventListener("pointerleave", onPointerLeave);
        card.removeEventListener("focus", onFocus);
        card.removeEventListener("blur", onBlur);
      });
    });

    const onScroll = () => {
      deactivateAll();

      if (productScrollTimerRef.current) {
        window.clearTimeout(productScrollTimerRef.current);
      }

      /*
       * Dopo che lo scroll si è fermato non attiviamo nulla da soli.
       * Serve un nuovo movimento/permanenza del mouse sulla card.
       */
      productScrollTimerRef.current = window.setTimeout(() => {
        productScrollTimerRef.current = null;
      }, 180);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onScroll, { passive: true });
    window.addEventListener("touchmove", onScroll, { passive: true });

    return () => {
      deactivateAll();

      if (productScrollTimerRef.current) {
        window.clearTimeout(productScrollTimerRef.current);
        productScrollTimerRef.current = null;
      }

      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onScroll);
      window.removeEventListener("touchmove", onScroll);

      cleanup.forEach((fn) => fn());
    };
  }, [location.key]);

  /*
   * RESPONSIVE REFRESH SICURO
   *
   * Su mobile la barra del browser cambia continuamente l'altezza
   * della viewport durante lo scroll. NON facciamo refresh per quei
   * cambi di sola altezza, altrimenti il pin delle 4 slide viene
   * continuamente ricalcolato.
   */
  useLayoutEffect(() => {
    if (typeof window === "undefined") return undefined;

    let resizeTimer = 0;
    let lastWidth = window.innerWidth;

    const refreshResponsiveAnimations = (force = false) => {
      const currentWidth = window.innerWidth;
      const widthChanged = Math.abs(currentWidth - lastWidth) > 2;

      if (!force && !widthChanged) {
        return;
      }

      lastWidth = currentWidth;
      window.clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh(true);
        ScrollTrigger.update();
      }, 180);
    };

    const onResize = () => {
      refreshResponsiveAnimations(false);
    };

    const onOrientationChange = () => {
      window.setTimeout(() => {
        refreshResponsiveAnimations(true);
      }, 250);
    };

    window.addEventListener("resize", onResize, {
      passive: true,
    });

    window.addEventListener(
      "orientationchange",
      onOrientationChange,
      { passive: true }
    );

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      window.removeEventListener(
        "orientationchange",
        onOrientationChange
      );
    };
  }, [location.key]);

  return (
    <>
      <SeoMetaTags title="OXO Studio | Catalogazione, musei, biblioteche e arte" description="Catalogazione bibliografica, gestione museale ecclesiastica e statale, gestione delle biblioteche e documentazione del patrimonio artistico e progetti di scansione 3D." />

      <main
        key={location.key}
        ref={pageRef}
        className="oxo-products-avant relative overflow-x-hidden bg-[#030303] text-white"
      >
<style>{`
          /* AVANT LEGATO SAFE:
             solo famiglia tipografica, nessuna trasformazione globale */
          .oxo-products-avant,
          .oxo-products-avant * {
            font-family:
              "Eurostile",
              "Microgramma",
              "Bank Gothic",
              "Orbitron",
              "Michroma",
              "Arial Narrow",
              sans-serif;
          }

          .avant-legato-font {
            font-family:
              "Eurostile",
              "Microgramma",
              "Bank Gothic",
              "Orbitron",
              "Michroma",
              "Arial Narrow",
              sans-serif !important;

            font-style: normal;
            font-weight: 400;
            font-stretch: normal;
            display: revert;
            transform: none;
            text-transform: inherit;
          }

          h1.avant-legato-font,
          h2.avant-legato-font,
          h3.avant-legato-font {
            font-stretch: expanded;
            transform: scaleX(.96);
            transform-origin: left center;
          }

          @keyframes oxoProductsScan {
            0% {
              transform: translate3d(-15vw,0,0);
              opacity: 0;
            }

            12% {
              opacity: .9;
            }

            70% {
              opacity: .45;
            }

            100% {
              transform: translate3d(115vw,0,0);
              opacity: 0;
            }
          }

          @keyframes oxoProductsOrbit {
            0%,100% {
              transform: rotate(0deg) scale(1);
            }

            50% {
              transform: rotate(10deg) scale(1.045);
            }
          }

          @keyframes oxoProductsBlink {
            0%, 84%, 100% {
              opacity: .14;
            }

            86%, 91% {
              opacity: 1;
            }
          }

          .oxo-products-grid {
            background-image:
              linear-gradient(
                rgba(255,255,255,.035) 1px,
                transparent 1px
              ),
              linear-gradient(
                90deg,
                rgba(255,255,255,.035) 1px,
                transparent 1px
              );

            background-size: 68px 68px;

            mask-image:
              linear-gradient(
                to bottom,
                transparent,
                black 12%,
                black 88%,
                transparent
              );
          }

          .oxo-products-noise::after {
            content: "";

            position: absolute;
            inset: 0;

            z-index: 80;

            pointer-events: none;

            opacity: .05;

            background-image:
              url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.8'/%3E%3C/svg%3E");

            mix-blend-mode: soft-light;
          }

          /*
           * HERO SCAN
           */

          .oxo-hero-beam {
            height: 1px;

            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(53,216,255,.9),
                white,
                rgba(255,79,216,.75),
                transparent
              );

            box-shadow:
              0 0 25px rgba(53,216,255,.5),
              0 0 55px rgba(139,92,246,.25);
          }

          /*
           * PRODUCT FRAME
           */

          .oxo-product-frame {
            transform-style: preserve-3d;
          }

          .oxo-product-frame::before {
            content: "";

            position: absolute;
            inset: 0;

            z-index: 31;

            pointer-events: none;

            opacity: .23;

            background:
              linear-gradient(
                110deg,
                transparent 15%,
                rgba(255,255,255,.14) 32%,
                transparent 49%
              );

            transform:
              translate3d(-125%,0,0);

            transition:
              transform 1.2s
              cubic-bezier(.16,1,.3,1);

            mix-blend-mode: screen;
          }

          [data-product-panel]:hover
          .oxo-product-frame::before {
            transform:
              translate3d(125%,0,0);
          }

          .oxo-product-chromatic {
            position: absolute;

            inset: 0;

            z-index: 29;

            pointer-events: none;

            opacity: 0;

            background:
              linear-gradient(
                90deg,
                rgba(53,216,255,.09),
                transparent 32%,
                transparent 68%,
                rgba(255,79,216,.07)
              );

            mix-blend-mode: screen;
          }

          .oxo-product-shutter {
            box-shadow:
              inset -1px 0
              rgba(255,255,255,.06);

            will-change: transform;
          }

          /* PRODUCT CARD / EDITORIAL FLUID AWWWARDS REVEAL */
          .oxo-product-card {
            isolation: isolate;
            --product-mx: 50%;
            --product-my: 50%;
          }

          .oxo-product-card:focus-visible {
            box-shadow: inset 0 0 0 1px var(--product-accent);
          }

          .oxo-product-card [data-product-frame] video {
            transition:
              transform 1.15s cubic-bezier(.16,1,.3,1),
              filter .75s ease;
            transform-origin: var(--product-mx) var(--product-my);
          }

          .oxo-product-card.is-product-intent [data-product-frame] video,
          .oxo-product-card:focus-visible [data-product-frame] video {
            transform: scale(1.095) !important;
            filter: brightness(.50) saturate(.82) contrast(1.12) !important;
          }

          .oxo-product-reveal {
            opacity: 0;
            transition: opacity .25s ease;
          }

          .oxo-product-card.is-product-intent .oxo-product-reveal,
          .oxo-product-card:focus-visible .oxo-product-reveal {
            opacity: 1;
          }

          .oxo-product-dim {
            opacity: 0;
            background:
              linear-gradient(
                to top,
                rgba(0,0,0,.88) 0%,
                rgba(0,0,0,.58) 37%,
                rgba(0,0,0,.10) 72%,
                transparent 100%
              );
            transition: opacity .55s ease;
          }

          .oxo-product-card.is-product-intent .oxo-product-dim,
          .oxo-product-card:focus-visible .oxo-product-dim {
            opacity: 1;
          }

          .oxo-product-lens {
            left: var(--product-mx);
            top: var(--product-my);
            width: clamp(160px, 17vw, 280px);
            aspect-ratio: 1;
            border-radius: 999px;
            border: 1px solid rgba(255,255,255,.28);
            background:
              radial-gradient(
                circle,
                color-mix(in srgb, var(--product-accent) 14%, transparent) 0%,
                rgba(0,0,0,.20) 36%,
                rgba(0,0,0,.46) 72%,
                rgba(0,0,0,.66) 100%
              );
            backdrop-filter: blur(8px);
            box-shadow:
              inset 0 0 0 1px rgba(255,255,255,.035),
              0 18px 70px rgba(0,0,0,.32);
            opacity: 0;
            transform: translate(-50%, -50%) scale(.38) rotate(-14deg);
            filter: blur(12px);
            transition:
              left .18s ease-out,
              top .18s ease-out,
              opacity .32s ease,
              transform .8s cubic-bezier(.16,1,.3,1),
              filter .48s ease;
          }

          .oxo-product-card.is-product-intent .oxo-product-lens,
          .oxo-product-card:focus-visible .oxo-product-lens {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1) rotate(0deg);
            filter: blur(0);
          }

          .oxo-product-lens::before,
          .oxo-product-lens::after {
            content: "";
            position: absolute;
            left: 50%;
            top: 50%;
            pointer-events: none;
          }

          .oxo-product-lens::before {
            width: 124%;
            height: 1px;
            transform: translate(-50%, -50%);
            background:
              linear-gradient(
                90deg,
                transparent,
                rgba(255,255,255,.22),
                transparent
              );
          }

          .oxo-product-lens::after {
            width: 1px;
            height: 124%;
            transform: translate(-50%, -50%);
            background:
              linear-gradient(
                to bottom,
                transparent,
                rgba(255,255,255,.22),
                transparent
              );
          }

          .oxo-product-lens-inner {
            box-shadow:
              inset 0 0 36px
              color-mix(in srgb, var(--product-accent) 12%, transparent);
          }

          .oxo-product-editorial {
            opacity: 0;
            filter: blur(14px);
            transition:
              opacity .35s ease .08s,
              filter .55s ease;
          }

          .oxo-product-card.is-product-intent .oxo-product-editorial,
          .oxo-product-card:focus-visible .oxo-product-editorial {
            opacity: 1;
            filter: blur(0);
          }

          .oxo-product-view-word {
            transform: translateY(115%);
            transition:
              transform .85s cubic-bezier(.16,1,.3,1) .05s;
          }

          .oxo-product-name-word {
            transform: translateY(120%) skewX(-7deg);
            transition:
              transform 1s cubic-bezier(.16,1,.3,1) .11s;
          }

          .oxo-product-card.is-product-intent .oxo-product-view-word,
          .oxo-product-card:focus-visible .oxo-product-view-word {
            transform: translateY(0);
          }

          .oxo-product-card.is-product-intent .oxo-product-name-word,
          .oxo-product-card:focus-visible .oxo-product-name-word {
            transform: translateY(0) skewX(0deg);
          }

          .oxo-product-big-index {
            opacity: 0;
            transform: translate3d(4vw,-2vh,0) scale(.92);
            transition:
              opacity .45s ease .1s,
              transform 1s cubic-bezier(.16,1,.3,1);
          }

          .oxo-product-card.is-product-intent .oxo-product-big-index,
          .oxo-product-card:focus-visible .oxo-product-big-index {
            opacity: 1;
            transform: translate3d(0,0,0) scale(1);
          }

          .oxo-product-edge {
            transform: scaleX(0);
            transition:
              transform .95s cubic-bezier(.16,1,.3,1) .12s;
          }

          .oxo-product-card.is-product-intent .oxo-product-edge,
          .oxo-product-card:focus-visible .oxo-product-edge {
            transform: scaleX(1);
          }

          .oxo-product-card.is-product-intent [data-product-content],
          .oxo-product-card:focus-visible [data-product-content] {
            opacity: 0 !important;
            transform: translateY(-32px) scale(.985) !important;
            filter: blur(8px) !important;
          }

          .oxo-product-card.is-product-intent [data-product-specs],
          .oxo-product-card:focus-visible [data-product-specs] {
            opacity: 0 !important;
            transform: translateY(26px) !important;
            filter: blur(7px) !important;
          }

          .oxo-product-tap-hint {
            z-index: 5;
          }

          @media (max-width: 767px) {
            .oxo-product-lens,
            .oxo-product-editorial,
            .oxo-product-big-index,
            .oxo-product-edge {
              display: none;
            }

            .oxo-product-reveal {
              opacity: 1;
            }

            .oxo-product-dim {
              opacity: 0;
            }
          }

          /*
           * CAPABILITIES
           */

          .oxo-capability-card {
            perspective: 1400px;
          }

          [data-capability-inner] {
            transform-style: preserve-3d;
            will-change: transform;
          }

          .oxo-capability-card::after {
            content: "";

            position: absolute;

            inset: 7%;

            border:
              1px solid
              rgba(255,255,255,.06);

            pointer-events: none;

            opacity: 0;

            transform:
              scale(.96);

            transition:
              opacity .5s ease,
              transform .6s
              cubic-bezier(.16,1,.3,1);
          }

          .oxo-capability-card:hover::after {
            opacity: 1;

            transform:
              scale(1);
          }

          .oxo-capability-card:hover
          .oxo-capability-arrow {
            transform:
              translate3d(.8rem,-.8rem,0)
              rotate(8deg);
          }

          .oxo-capability-card:hover
          .oxo-capability-ghost {
            opacity: .13;
          }

          /*
           * PRINCIPLES / MANIFESTO SYSTEM
           */

          .oxo-principle-card {
            isolation: isolate;
            transition:
              transform .7s cubic-bezier(.16,1,.3,1),
              border-color .45s ease,
              background-color .45s ease;
          }

          .oxo-principle-card::before {
            content: "";
            position: absolute;
            inset: 0;
            z-index: 0;
            pointer-events: none;
            opacity: .24;
            background:
              linear-gradient(
                100deg,
                var(--principle-accent-soft),
                transparent 34%
              );
            transform: scaleX(.7);
            transform-origin: left center;
            transition:
              transform .8s cubic-bezier(.16,1,.3,1),
              opacity .5s ease;
          }

          .oxo-principle-card::after {
            content: "";
            position: absolute;
            right: -8%;
            top: 50%;
            width: 34%;
            aspect-ratio: 1;
            border: 1px solid rgba(255,255,255,.05);
            transform: translateY(-50%) rotate(18deg);
            pointer-events: none;
            opacity: .55;
            transition:
              transform .85s cubic-bezier(.16,1,.3,1),
              border-color .45s ease;
          }

          .oxo-principle-card:hover {
            transform: translateX(-1.3vw);
            border-color: rgba(255,255,255,.34);
          }

          .oxo-principle-card:hover::before {
            opacity: .5;
            transform: scaleX(1);
          }

          .oxo-principle-card:hover::after {
            transform: translateY(-50%) rotate(45deg) scale(1.08);
            border-color: var(--principle-accent);
          }

          .oxo-principle-title {
            transition:
              transform .7s cubic-bezier(.16,1,.3,1),
              letter-spacing .7s cubic-bezier(.16,1,.3,1);
          }

          .oxo-principle-card:hover .oxo-principle-title {
            transform: translateX(.8vw);
            letter-spacing: -.055em;
          }

          .oxo-principle-index {
            transition:
              transform .7s cubic-bezier(.16,1,.3,1),
              opacity .45s ease;
          }

          .oxo-principle-card:hover .oxo-principle-index {
            transform: translateY(-10px) scale(1.08);
            opacity: .16;
          }

          .oxo-principle-code {
            transition:
              letter-spacing .55s cubic-bezier(.16,1,.3,1),
              color .35s ease;
          }

          .oxo-principle-card:hover .oxo-principle-code {
            letter-spacing: .48em;
            color: #fff;
          }

          /*
           * LINKS
           */

          .oxo-products-link::after {
            content: "";

            position: absolute;

            left: 0;
            bottom: 0;

            width: 100%;
            height: 1px;

            background:
              currentColor;

            transform:
              scaleX(0);

            transform-origin:
              right center;

            transition:
              transform .45s
              cubic-bezier(.16,1,.3,1);
          }

          .oxo-products-link:hover::after {
            transform:
              scaleX(1);

            transform-origin:
              left center;
          }


          .oxo-final-cta {
            visibility: visible !important;
            opacity: 1 !important;
            color: #fff !important;
            transition:
              background-color .35s ease,
              border-color .35s ease,
              transform .45s cubic-bezier(.16,1,.3,1);
          }

          .oxo-final-cta::before {
            content: "";
            position: absolute;
            inset: 0;
            z-index: -1;
            background:
              linear-gradient(
                90deg,
                rgba(53,216,255,.10),
                rgba(139,92,246,.08),
                rgba(255,79,216,.08)
              );
            opacity: 0;
            transition: opacity .35s ease;
          }

          .oxo-final-cta:hover {
            border-color: rgba(255,255,255,.7);
          }

          .oxo-final-cta:hover::before {
            opacity: 1;
          }


          /* ==========================================
             RESPONSIVE ANIMATION SAFETY
             Nessun redesign: solo stabilità viewport/GPU.
             ========================================== */

          @media (max-width: 1023px) {
            .oxo-products-avant {
              overflow-x: clip;
            }

            .oxo-products-grid {
              background-size: 54px 54px;
            }

            .oxo-product-frame,
            [data-product-panel],
            [data-product-content],
            [data-capability-inner],
            [data-principle-card],
            [data-principle-content],
            [data-final-letter] {
              backface-visibility: hidden;
            }

            .oxo-product-chromatic {
              mix-blend-mode: normal;
            }
          }

          @media (max-width: 1023px) {
            /*
             * Le slide restano assolute e pinnate anche su mobile/tablet.
             * Nessuna conversione in lista verticale.
             */
            [data-product-panel] {
              position: absolute !important;
              inset: 0 !important;
              height: 100% !important;
            }

            [data-product-frame] {
              position: absolute !important;
              inset: 0 !important;
            }
          }

          @media (max-width: 767px) {
            .oxo-products-grid {
              background-size: 44px 44px;
            }

            .oxo-hero-beam {
              box-shadow:
                0 0 14px rgba(53,216,255,.34),
                0 0 28px rgba(139,92,246,.16);
            }

            .oxo-product-frame::before {
              opacity: .14;
            }

            .oxo-product-chromatic {
              opacity: 0 !important;
            }

            [data-product-panel] {
              min-height: 100svh;
            }

            [data-product-content] {
              max-width: 100%;
            }

            [data-capability-inner] {
              transform-style: preserve-3d;
            }

            .oxo-final-cta {
              max-width: 100%;
              white-space: normal;
            }
          }

          @media (max-width: 479px) {
            .oxo-products-grid {
              background-size: 38px 38px;
            }

            [data-product-panel] {
              min-height: max(620px, 100svh);
            }
          }

          @media (hover: none) and (pointer: coarse) {
            [data-product-panel]:hover
            .oxo-product-frame::before {
              transform: translate3d(-125%,0,0);
            }

            .oxo-capability-card:hover::after {
              opacity: 0;
              transform: scale(.96);
            }

            .oxo-capability-card:hover
            .oxo-capability-arrow {
              transform: none;
            }

            .oxo-capability-card:hover
            .oxo-capability-ghost {
              opacity: inherit;
            }

            .oxo-principle-card:hover::before {
              opacity: 0;
              transform: translateX(-8%);
            }

            .oxo-principle-card:hover
            .oxo-principle-title {
              transform: none;
              letter-spacing: inherit;
            }
          }


        `}</style>

        {/* ================= HERO ================= */}

        <section
          ref={heroRef}
          className="oxo-products-noise relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden px-6 pb-8 pt-7 md:px-10 md:pb-10 md:pt-9 lg:px-[4vw] lg:pb-[4vh] lg:pt-[3.5vh]"
        >
          <div className="oxo-products-grid pointer-events-none absolute inset-0" />

          {/* vertical slices */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-6"
          >
            {SHUTTERS.slice(0, 6).map(
              (index) => (
                <div
                  key={index}
                  className="border-r border-white/[0.035]"
                />
              )
            )}
          </div>

          {/* ring */}

          <div
            data-products-hero-ring
            aria-hidden="true"
            className="pointer-events-none absolute -right-[13vw] top-[4vh] h-[58vw] w-[58vw] rounded-full border border-cyan-300/15"
            style={{
              animation:
                "oxoProductsOrbit 12s ease-in-out infinite",
            }}
          >
            <div className="absolute inset-[13%] rounded-full border border-violet-400/15" />

            <div className="absolute inset-[29%] rounded-full border border-fuchsia-400/15" />

            <div className="absolute left-1/2 top-[-1px] h-2 w-2 -translate-x-1/2 rounded-full bg-cyan-300 shadow-[0_0_24px_rgba(53,216,255,.9)]" />
          </div>

          {/* moving vertical scan */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-[18%] z-[2] h-[64%] w-[1px] bg-gradient-to-b from-transparent via-cyan-300 to-transparent shadow-[0_0_28px_rgba(53,216,255,.65)]"
            style={{
              animation:
                "oxoProductsScan 7s linear infinite",
            }}
          />

          {/* cinematic horizontal scan */}

          <div
            data-products-hero-beam
            aria-hidden="true"
            className="oxo-hero-beam pointer-events-none absolute left-[4vw] right-[4vw] top-[32%] z-[5]"
          />

          {/* coords */}

          <span
            data-products-coordinate
            className="avant-legato-font pointer-events-none absolute left-[4vw] top-[15vh] z-[4] text-[9px] tracking-[0.3em] text-white/35"
          >
            X / 046.118
          </span>

          <span
            data-products-coordinate
            className="avant-legato-font pointer-events-none absolute bottom-[16vh] right-[4vw] z-[4] text-[9px] tracking-[0.3em] text-white/35"
          >
            Y / 009.823
          </span>

          {/* ghost */}

          <p
            data-products-hero-ghost
            aria-hidden="true"
            className="avant-legato-font pointer-events-none absolute -left-[2vw] top-[18vh] whitespace-nowrap text-[14vw] uppercase leading-none tracking-[-0.075em] text-white/[0.025]"
          >
            ARCHIVI DEL PATRIMONIO
          </p>

          {/* top */}

          <div className="relative z-10 flex items-start justify-between gap-6 text-[9px] uppercase tracking-[0.3em] text-gray-400 md:text-[11px]">
            <p data-products-meta data-static-slide>
              OXO STUDIO® / ARCHIVE + SOFTWARE LAB
            </p>

         
          </div>

          {/* title */}

          <div
            data-products-hero-title
            className="relative z-10 my-auto py-14"
          >
            <p
              data-products-meta
              className="avant-legato-font mb-4 text-[10px] uppercase tracking-[0.36em] text-cyan-300 md:text-xs"
            >
              Cataloging systems / software / web
            </p>

            <h1 className="avant-legato-font ombra2 overflow-hidden text-[13.2vw] uppercase leading-[0.7] tracking-[-0.075em] md:text-[9.6vw] lg:text-[8.6vw]">
              <SplitLetters text="PATRIMONIO" />
            </h1>
          </div>

          {/* bottom */}

          <div className="relative z-10 flex flex-col gap-7 border-t border-white/20 pt-6 md:flex-row md:items-end md:justify-between">
            <p
              data-products-meta
              className="avant-legato-font max-w-[920px] text-xl leading-snug text-gray-200 md:text-3xl lg:text-[2.35rem]"
            >
              Kairos Archive, intelligenza artificiale,
              software custom e piattaforme web progettati
              per trasformare documenti e dati complessi
              in sistemi verificabili e utilizzabili.
            </p>

            <p
              data-products-meta
              className="avant-legato-font shrink-0 text-[10px] uppercase tracking-[0.3em] text-gray-500 md:text-xs"
            >
              Enter the archive systems ↓
            </p>
          </div>
        </section>

        {/* ================= PRODUCTS ================= */}

        <section
          ref={showcaseRef}
          className="relative h-[100svh] min-h-[650px] w-full overflow-hidden bg-black"
        >
          {PRODUCTS.map(
            (product, productIndex) => (
              <article
                key={product.id}
                data-product-panel
                role="link"
                tabIndex={0}
                aria-label={`Apri ${product.title}`}
                onClick={() => navigate(product.link)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate(product.link);
                  }
                }}
                className="oxo-product-card oxo-products-noise group absolute inset-0 cursor-pointer overflow-hidden outline-none"
                style={{
                  opacity:
                    productIndex === 0 ? 1 : 0,

                  visibility:
                    productIndex === 0
                      ? "visible"
                      : "hidden",

                  zIndex:
                    productIndex + 1,
                  "--product-accent": product.accent,
                }}
              >
                {/* media */}

                <div
                  data-product-frame
                  className="oxo-product-frame absolute inset-0 overflow-hidden"
                  style={{
                    clipPath:
                      productIndex === 0
                        ? FULL_CLIP
                        : CLOSED_CLIP,

                    background:
                      product.fallback,

                    willChange:
                      "clip-path, transform",
                  }}
                >
                  <div className="oxo-products-grid pointer-events-none absolute inset-0 opacity-65" />

                  <video
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{
                      objectPosition:
                        product.objectPosition,
                    }}
                    src={product.video}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    autoPlay={
                      productIndex === 0
                    }
                    onLoadedMetadata={() =>
                      ScrollTrigger.refresh()
                    }
                    onError={(event) => {
                      event.currentTarget.style.display =
                        "none";

                      ScrollTrigger.refresh();
                    }}
                  />

                  <div className="pointer-events-none absolute inset-0 bg-black/24" />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/5 to-black/70" />

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/82 via-black/10 to-black/34" />

                  <div
                    data-product-chromatic
                    className="oxo-product-chromatic"
                  />

                  <div className="pointer-events-none absolute inset-[14px] z-10 border border-white/28 md:inset-[26px] lg:inset-[2.2vw]" />

                  {/* shutters */}

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-40 grid grid-cols-7"
                  >
                    {SHUTTERS.map(
                      (shutterIndex) => (
                        <div
                          key={shutterIndex}
                          data-product-shutter
                          className="oxo-product-shutter h-full bg-[#020202]"
                          style={{
                            transform:
                              productIndex === 0
                                ? "scaleY(0)"
                                : "scaleY(1)",

                            transformOrigin:
                              shutterIndex % 2 === 0
                                ? "top center"
                                : "bottom center",
                          }}
                        />
                      )
                    )}
                  </div>
                </div>

                {/* ghost statement */}

                <p
                  data-product-ghost
                  aria-hidden="true"
                  className="avant-legato-font pointer-events-none absolute left-[2vw] top-[12vh] z-[3] whitespace-nowrap text-[13vw] uppercase leading-none tracking-[-0.07em] text-white/[0.045]"
                  style={{
                    opacity:
                      productIndex === 0 ? 1 : 0,
                  }}
                >
                  {product.statement}
                </p>

                {/* PRODUCT REVEAL / EDITORIAL FLUID AWWWARDS */}
                <div
                  aria-hidden="true"
                  className="oxo-product-reveal pointer-events-none absolute inset-0 z-[58] overflow-hidden"
                >
                  <div className="oxo-product-dim absolute inset-0" />

                  {/* lente fluida che segue il mouse */}
                  <div
                    className="oxo-product-lens absolute"
                    style={{ "--product-accent": product.accent }}
                  >
                    <div className="oxo-product-lens-inner absolute inset-[10%] rounded-full border border-white/25" />

                    <span
                      className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        backgroundColor: product.accent,
                        boxShadow: `0 0 24px ${product.accent}`,
                      }}
                    />

                    <span className="avant-legato-font absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[8px] uppercase tracking-[0.38em] text-white/75 md:text-[9px]">
                      VIEW PRODUCT
                    </span>
                  </div>

                  {/* composizione editoriale */}
                  <div className="oxo-product-editorial absolute bottom-[7vh] left-0 z-[4] w-full overflow-hidden px-[5vw]">
                    <p
                      className="avant-legato-font mb-4 text-[8px] uppercase tracking-[0.46em] md:text-[10px]"
                      style={{ color: product.accent }}
                    >
                      SELECTED PRODUCT / {product.id}
                    </p>

                    <div className="overflow-hidden">
                      <p className="oxo-product-view-word avant-legato-font ombra2 whitespace-nowrap text-[13.5vw] uppercase leading-[0.63] tracking-[-0.095em] text-white md:text-[8.2vw] lg:text-[6.3vw]">
                        SCOPRI
                      </p>
                    </div>

                    <div className="overflow-hidden">
                      <p
                        className="oxo-product-name-word avant-legato-font ombra2 whitespace-nowrap text-[13.5vw] uppercase leading-[0.63] tracking-[-0.095em] md:text-[8.2vw] lg:text-[6.3vw]"
                        style={{
                          color: "transparent",
                          WebkitTextStroke: `1px ${product.accent}aa`,
                        }}
                      >
                        {product.title === "KAIROSARCHIVE" ? "KAIROS" : product.title}
                      </p>
                    </div>
                  </div>

                  {/* indice grande */}
                  <span className="oxo-product-big-index avant-legato-font absolute right-[2vw] top-[1vh] z-[2] text-[24vw] leading-none tracking-[-0.11em] text-white/[0.035]">
                    {product.id}
                  </span>

                  {/* linea cinetica */}
                  <span
                    className="oxo-product-edge absolute bottom-[3.2vh] left-[5vw] z-[5] h-px w-[90vw] origin-left"
                    style={{
                      background: `linear-gradient(90deg, ${product.accent}, ${product.accent}55, transparent)`,
                      boxShadow: `0 0 18px ${product.accent}44`,
                    }}
                  />

                  {/* mobile */}
                  <div className="oxo-product-tap-hint absolute bottom-5 right-5 z-[5] border border-white/20 bg-black/55 px-3 py-2 backdrop-blur-md md:hidden">
                    <span
                      className="avant-legato-font text-[8px] uppercase tracking-[0.3em]"
                      style={{ color: product.accent }}
                    >
                      TOCCA / SCOPRI
                    </span>
                  </div>
                </div>

                {/* top left */}

                <div data-static-slide className="avant-legato-font absolute left-7 top-7 z-50 flex items-center gap-3 text-[10px] uppercase tracking-[0.3em] md:left-12 md:top-12 md:text-xs lg:left-[4.4vw] lg:top-[4.4vw]">
                  <span>{product.id}</span>

                  <span
                    className="h-px w-10 md:w-16"
                    style={{
                      backgroundColor:
                        product.accent,
                    }}
                  />

                  <span className="text-gray-300">
                    {product.category}
                  </span>
                </div>

                {/* meta */}

                <p data-static-slide className="avant-legato-font absolute right-7 top-7 z-50 max-w-[48vw] text-right text-[9px] uppercase tracking-[0.23em] text-gray-300 md:right-12 md:top-12 md:text-[11px] lg:right-[4.4vw] lg:top-[4.4vw]">
                  {product.meta}
                </p>

                {/* main content */}

                <div
                  data-product-content
                  className="absolute bottom-10 left-5 z-50 max-w-[900px] pr-5 transition-all duration-300 ease-out sm:bottom-12 sm:left-7 sm:pr-7 md:bottom-16 md:left-12 md:pr-12 lg:bottom-[7vh] lg:left-[5vw]"
                  style={{
                    opacity:
                      productIndex === 0 ? 1 : 0,

                    visibility:
                      productIndex === 0
                        ? "visible"
                        : "hidden",
                  }}
                >
                  <p
                    className="avant-legato-font mb-3 text-[10px] uppercase tracking-[0.34em] md:text-xs"
                    style={{
                      color:
                        product.accent,
                    }}
                  >
                    Selected OXO system
                  </p>

                  <h2
                    data-product-title
                    className="avant-legato-font ombra2 max-w-[1200px] text-[clamp(2.6rem,5.8vw,6rem)] uppercase leading-[0.76] tracking-[-0.06em]"
                  >
                    {product.title === "KAIROSARCHIVE" ? (
                      <>
                        <span className="md:hidden">KAIROS</span>
                        <span className="hidden md:inline">KAIROSARCHIVE</span>
                      </>
                    ) : (
                      product.title
                    )}
                  </h2>

                  <p className="avant-legato-font mt-6 max-w-[710px] text-lg leading-snug text-gray-200 md:text-2xl lg:text-3xl">
                    {product.description}
                  </p>

                  <div className="mt-7 flex flex-wrap gap-2 md:mt-9">
                    {product.tags.map(
                      (tag) => (
                        <span
                          key={tag}
                          className="avant-legato-font border px-3 py-2 text-[9px] uppercase tracking-[0.24em] text-gray-200 md:text-[10px]"
                          style={{
                            borderColor:
                              `${product.accent}66`,

                            backgroundColor:
                              product.accentSoft,
                          }}
                        >
                          {tag}
                        </span>
                      )
                    )}
                  </div>

                  <Link
                    to={product.link}
                    onClick={(event) => event.stopPropagation()}
                    data-magnetic
                    className="oxo-products-link avant-legato-font relative mt-8 inline-flex items-center gap-5 pb-2 text-xs uppercase tracking-[0.28em] md:mt-10 md:text-sm"
                    style={{
                      color:
                        product.accent,
                    }}
                  >
                    <span>
                      Apri il sistema
                    </span>

                    <span className="text-lg">
                      ↗
                    </span>
                  </Link>
                </div>

                {/* specs */}

                <div
                  data-product-specs
                  className="absolute bottom-12 right-7 z-50 hidden w-[300px] border-t border-white/25 transition-all duration-300 ease-out md:bottom-16 md:right-12 lg:block lg:bottom-[7vh] lg:right-[5vw] lg:w-[340px]"
                  style={{
                    opacity:
                      productIndex === 0 ? 1 : 0,

                    visibility:
                      productIndex === 0
                        ? "visible"
                        : "hidden",
                  }}
                >
                  {product.specs.map(
                    ([label, value]) => (
                      <div
                        key={label}
                        data-product-spec-row
                        className="grid grid-cols-[76px_1fr] gap-5 border-b border-white/18 py-4"
                      >
                        <span className="avant-legato-font text-[9px] uppercase tracking-[0.26em] text-gray-500">
                          {label}
                        </span>

                        <span className="avant-legato-font text-right text-[10px] uppercase tracking-[0.22em] text-gray-200">
                          {value}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </article>
            )
          )}

          {/* rail */}

          <aside className="pointer-events-none absolute right-7 top-1/2 z-[70] hidden -translate-y-1/2 flex-col gap-5 md:flex lg:right-[3vw]">
            {PRODUCTS.map(
              (product, index) => (
                <div
                  key={product.id}
                  data-product-rail-item
                  className="flex items-center justify-end gap-3 opacity-30"
                >
                  <span
                    data-product-rail-label
                    className="avant-legato-font text-[9px] uppercase tracking-[0.24em] text-white/50"
                  >
                    {product.id}
                  </span>

                  <span
                    data-product-rail-line
                    className="h-px w-10 origin-right bg-white/30"
                    style={{
                      transform:
                        index === 0
                          ? "scaleX(1)"
                          : "scaleX(.2)",
                    }}
                  />
                </div>
              )
            )}
          </aside>

          {/* counter */}

          <div className="pointer-events-none absolute bottom-8 right-8 z-[70] flex items-end gap-2 md:bottom-12 md:right-12 lg:bottom-[4.5vh] lg:right-[3vw]">
            <span
              data-product-counter
              className="avant-legato-font text-5xl leading-none tracking-[-0.06em] md:text-7xl"
            >
              01
            </span>

            <span className="avant-legato-font mb-1 text-[10px] uppercase tracking-[0.26em] text-gray-500 md:mb-2">
              /{" "}
              {String(
                PRODUCTS.length
              ).padStart(2, "0")}
            </span>
          </div>

          {/* progress */}

          <div className="pointer-events-none absolute bottom-0 left-0 z-[80] h-px w-full bg-white/20">
            <div
              data-product-progress
              className="h-full w-full origin-left bg-gradient-to-r from-cyan-300 via-violet-500 to-fuchsia-400"
            />
          </div>
        </section>

        {/* ================= CAPABILITIES ================= */}

        <section
          ref={capabilitiesRef}
          className="oxo-products-noise relative min-h-[100svh] overflow-hidden border-y border-white/15 bg-[#050505]"
        >
          <div className="oxo-products-grid pointer-events-none absolute inset-0 opacity-60" />

          <div
            data-capabilities-track
            className="relative z-10 flex min-h-[100svh] w-full flex-col items-stretch lg:w-max lg:flex-row"
          >
            {/* intro */}

            <header className="flex min-h-[100svh] w-full shrink-0 flex-col justify-between px-6 py-8 md:px-10 md:py-10 lg:w-[72vw] lg:px-[5vw] lg:py-[5vh]">
              <div className="flex items-start justify-between border-b border-white/20 pb-5 text-[9px] uppercase tracking-[0.3em] text-gray-500 md:text-[11px]">
                <span data-static-slide>
                  IL PATRIMONIO CULTURALE
                </span>

                <span data-static-slide>
                  04 AMBITI
                </span>
              </div>

              <div>
                <p data-static-reveal className="avant-legato-font mb-5 text-[10px] uppercase tracking-[0.35em] text-cyan-300 md:text-xs">
                  Dietro ogni sistema
                </p>

                <h2 data-text-reveal="letters" className="avant-legato-font ombra2 text-[12.2vw] uppercase leading-[0.72] tracking-[-0.07em] md:text-[9vw] lg:text-[8vw]">
                  COME
                  <br />
                  DIVENTA
                  <br />
                  SISTEMA
                </h2>
              </div>

              <p data-text-reveal="lines" className="avant-legato-font max-w-[690px] border-t border-white/20 pt-6 text-xl leading-snug text-gray-300 md:text-3xl">
                Quattro ambiti collegati: catalogazione bibliografica, gestione museale, biblioteche e patrimonio artistico.
              </p>
            </header>

            {/* cards */}

            {CAPABILITIES.map(
              (capability) => (
                <article
                  key={capability.id}
                  data-capability-card
      role="link"
      tabIndex={0}
      aria-label={`Scopri ${capability.title}`}
      onClick={() => navigate(capability.link)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigate(capability.link);
        }
      }}
                  data-tilt
                  className="oxo-capability-card relative flex min-h-[78svh] w-full shrink-0 items-center border-t border-white/15 px-5 py-10 sm:px-7 sm:py-12 md:min-h-[82svh] md:px-10 md:py-14 lg:min-h-[100svh] lg:w-[56vw] lg:border-l lg:border-t-0 lg:px-[3vw] lg:py-0"
                >
                  <div
                    data-capability-inner
                    className="relative min-h-[620px] w-full overflow-hidden border border-white/20 p-6 sm:min-h-[650px] sm:p-8 md:min-h-[680px] md:p-9 lg:h-[82svh] lg:min-h-0 lg:p-[2.5vw]"
                    style={{
                      background:
                        capability.background,
                    }}
                  >
                    <div className="oxo-products-grid pointer-events-none absolute inset-0 opacity-65" />

                    <p
                      aria-hidden="true"
                      className="oxo-capability-ghost avant-legato-font pointer-events-none absolute -right-[1vw] -top-[4vw] text-[23vw] leading-none tracking-[-0.09em] text-white/[0.055]"
                    >
                      {capability.id}
                    </p>

                    <div className="relative z-10 flex h-full flex-col justify-between">
                      <div className="flex items-center justify-between border-b border-white/20 pb-5">
                        <div className="flex items-center gap-3">
                          <span className="avant-legato-font text-[10px] tracking-[0.28em]">
                            {
                              capability.id
                            }
                          </span>

                          <span
                            className="h-px w-12"
                            style={{
                              backgroundColor:
                                capability.accent,
                            }}
                          />
                        </div>

                        <span className="oxo-capability-arrow avant-legato-font text-2xl transition-transform duration-500 ease-out md:text-4xl">
                          ↗
                        </span>
                      </div>

                      <div data-capability-detail>
                        <p
                          data-static-reveal className="avant-legato-font mb-4 text-[10px] uppercase tracking-[0.32em] md:text-xs"
                          style={{
                            color:
                              capability.accent,
                          }}
                        >
                          {
                            capability.eyebrow
                          }
                        </p>

                        <h3 data-static-reveal className="avant-legato-font ombra2 break-words text-[10vw] uppercase leading-[0.78] tracking-[-0.065em] sm:text-[8.4vw] md:text-[6.1vw] lg:text-[4.4vw]">
                          {
                            capability.title
                          }
                        </h3>

                        <p data-static-reveal className="avant-legato-font mt-6 max-w-[660px] text-lg leading-snug text-gray-200 md:text-2xl">
                          {
                            capability.copy
                          }
                        </p>

                        <div data-static-reveal className="mt-8 flex flex-wrap gap-2">
                          {capability.tags.map(
                            (tag) => (
                              <span
                                key={tag}
                                className="avant-legato-font border border-white/20 px-3 py-2 text-[9px] uppercase tracking-[0.23em] text-gray-300"
                              >
                                {tag}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              )
            )}

            {/* ending panel */}

            <div className="flex min-h-[72svh] w-full shrink-0 items-center justify-center border-t border-white/15 px-6 py-20 md:px-10 lg:min-h-[100svh] lg:w-[58vw] lg:border-l lg:border-t-0 lg:px-[6vw] lg:py-0">
              <div className="max-w-[620px]">
                <p data-static-reveal className="avant-legato-font mb-5 text-[10px] uppercase tracking-[0.34em] text-fuchsia-400 md:text-xs">
                  Un patrimonio / più ambiti
                </p>

                <p data-static-reveal className="avant-legato-font text-[clamp(2.2rem,4.5vw,4.7rem)] leading-[0.96] tracking-[-0.04em]">
                  La qualità nasce dal confronto tra competenze bibliografiche, archeologiche e storico-artistiche, fonti documentate e dati verificabili.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= PRINCIPLES ================= */}

        <section
          ref={principlesRef}
          className="relative overflow-hidden bg-[#030303] px-6 py-24 md:px-10 md:py-32 lg:px-[5vw] lg:py-[15vh]"
        >
          <div className="oxo-products-grid pointer-events-none absolute inset-0 opacity-55" />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-[16vw] top-[12%] h-[46vw] w-[46vw] rounded-full blur-[100px]"
            style={{
              background:
                "radial-gradient(circle, rgba(139,92,246,.14), rgba(53,216,255,.07) 40%, transparent 72%)",
            }}
          />

          <div className="relative z-10">
            <div className="mb-16 grid gap-8 border-b border-white/20 pb-10 md:mb-24 lg:grid-cols-[.9fr_1.1fr] lg:items-end">
              <div>
                <p
                  data-static-reveal
                  className="avant-legato-font mb-5 text-[10px] uppercase tracking-[0.38em] text-violet-400 md:text-xs"
                >
                  Archive principles / 03
                </p>

                <h2 className="avant-legato-font ombra2 text-[12.2vw] uppercase leading-[0.72] tracking-[-0.075em] md:text-[9vw] lg:text-[8vw]">
                  <span className="block overflow-hidden">
                    <SplitWords text="NON SOLO" />
                  </span>
                  <span className="block overflow-hidden">
                    <SplitWords text="DIGITALE." />
                  </span>
                  <span className="block overflow-hidden text-white/35">
                    <SplitWords text="VERIFICABILE." />
                  </span>
                </h2>
              </div>

              <div className="lg:justify-self-end lg:pb-2">
                <p
                  data-static-reveal
                  className="avant-legato-font max-w-[650px] text-xl leading-snug text-gray-300 md:text-3xl"
                >
                  Non partiamo dall'interfaccia. Partiamo dal dato,
                  dal record, dalle regole di catalogazione e dal processo
                  che il sistema deve realmente sostenere.
                </p>

                <div
                  data-static-reveal
                  className="mt-8 flex items-center gap-4 text-[9px] uppercase tracking-[0.34em] text-white/35 md:text-[11px]"
                >
                  <span className="h-2 w-2 border border-cyan-300" />
                  <span>VERIFY → SYSTEM → EVOLUTION</span>
                </div>
              </div>
            </div>

            <div className="relative border-t border-white/20">
              {PRINCIPLES.map((principle, index) => (
                <article
                  key={principle.id}
                  data-principle-card
                  className={`oxo-principle-card relative overflow-hidden border-b border-white/20 ${
                    index === 1 ? "lg:ml-[4vw]" : index === 2 ? "lg:ml-[8vw]" : ""
                  }`}
                  style={{
                    "--principle-accent": principle.accent,
                    "--principle-accent-soft": `${principle.accent}18`,
                    clipPath: FULL_CLIP,
                  }}
                >
                  <span
                    data-principle-line
                    className="absolute left-0 top-0 z-10 h-px w-full origin-left"
                    style={{
                      background: `linear-gradient(90deg, ${principle.accent}, ${principle.accent}55, transparent 78%)`,
                      boxShadow: `0 0 20px ${principle.accent}33`,
                    }}
                  />

                  <span
                    aria-hidden="true"
                    className="oxo-principle-index avant-legato-font pointer-events-none absolute -right-[1vw] top-1/2 z-[1] -translate-y-1/2 text-[30vw] leading-none tracking-[-0.11em] text-white/[0.035] md:text-[22vw] lg:text-[15vw]"
                  >
                    {principle.id}
                  </span>

                  <div
                    data-principle-content
                    className="relative z-10 grid min-h-[290px] items-center gap-8 py-10 md:min-h-[350px] md:grid-cols-[90px_1fr] md:gap-8 md:py-14 lg:min-h-[390px] lg:grid-cols-[110px_minmax(0,1fr)_260px] lg:gap-[3vw]"
                  >
                    <div className="flex items-start md:h-full md:flex-col md:justify-between">
                      <span className="avant-legato-font text-[10px] tracking-[0.3em] text-white/35 md:text-xs">
                        {principle.id}
                      </span>

                      <span
                        className="hidden h-16 w-px md:block"
                        style={{
                          background: `linear-gradient(to bottom, ${principle.accent}, transparent)`,
                        }}
                      />
                    </div>

                    <div>
                      <p
                        className="oxo-principle-code avant-legato-font mb-5 text-[9px] uppercase tracking-[0.36em] md:text-[10px]"
                        style={{ color: principle.accent }}
                      >
                        {principle.code}
                      </p>

                      <h3 className="oxo-principle-title avant-legato-font ombra2 max-w-[980px] text-[9.2vw] uppercase leading-[0.78] tracking-[-0.065em] md:text-[5.4vw] lg:text-[4.2vw]">
                        {principle.title}
                      </h3>

                      <p className="avant-legato-font mt-6 max-w-[780px] text-[16px] leading-[1.45] text-gray-300 md:text-xl lg:text-2xl">
                        {principle.copy}
                      </p>
                    </div>

                    <div className="hidden lg:flex lg:h-full lg:flex-col lg:items-end lg:justify-between">
                      <span
                        className="h-3 w-3 border"
                        style={{ borderColor: principle.accent }}
                      />

                      <p className="avant-legato-font max-w-[220px] text-right text-[9px] uppercase leading-[1.7] tracking-[0.28em] text-white/28">
                        OXO / PRODUCT SYSTEM
                        <br />
                        PRINCIPLE {principle.id}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-white/20 pt-5 text-[9px] uppercase tracking-[0.3em] text-white/30 md:text-[11px]">
              <span>NO AUTOMATION WITHOUT CONTROL</span>
              <span>OXO / ARCHIVE LOGIC</span>
            </div>
          </div>
        </section>

        {/* ================= FINAL ================= */}

        <section
          ref={finalRef}
          className="oxo-products-noise relative flex min-h-[94svh] items-end overflow-hidden border-t border-white/15 bg-black px-6 pb-10 pt-28 md:px-10 md:pb-14 lg:px-[4vw] lg:pb-[5vh]"
        >
          <div className="oxo-products-grid pointer-events-none absolute inset-0 opacity-65" />

          <div
            data-final-orb
            aria-hidden="true"
            className="pointer-events-none absolute -right-[30vw] bottom-[-8vw] h-[50vw] w-[100vw] rounded-full blur-[90px]"
            style={{
              background:
                "radial-gradient(circle, rgba(53,216,255,.20), rgba(139,92,246,.13) 38%, rgba(255,79,216,.08) 56%, transparent 74%)",
            }}
          />

          <div
            data-final-beam
            aria-hidden="true"
            className="pointer-events-none absolute left-[-10%] top-[36%] h-px w-[120%] -rotate-[7deg] bg-gradient-to-r from-transparent via-cyan-300/65 to-fuchsia-400/20"
            style={{
              animation:
                "oxoProductsBlink 4.2s linear infinite",
            }}
          />

          <div className="relative z-10 w-full">
            <div className="mb-8 flex items-center justify-between border-b border-white/20 pb-5 text-[9px] uppercase tracking-[0.3em] text-gray-500 md:text-[11px]">
              <span data-final-meta>
                START AN ARCHIVE SYSTEM
              </span>

              <span data-final-meta>
                OXO STUDIO / ARCHIVE + SOFTWARE LAB
              </span>
            </div>

           <h2 className="avant-legato-font ombra2 overflow-hidden whitespace-nowrap text-[9.4vw] uppercase leading-[0.72] tracking-[-0.075em] md:text-[9vw] lg:text-[8vw]">
              <SplitLetters text="STRUTTURIAMOLO" attribute="data-final-letter" />
           </h2>

            <div className="mt-8 flex flex-col gap-7 border-t border-white/20 pt-6 md:flex-row md:items-end md:justify-between">
              <p data-static-reveal className="avant-legato-font max-w-[820px] text-xl leading-snug text-gray-300 md:text-3xl">
                Hai un catalogo, un archivio, dati da
                normalizzare o un processo ancora
                manuale da trasformare in software?
              </p>

              <Link
                to="/contatti"
                data-magnetic
                className="oxo-final-cta avant-legato-font relative z-20 inline-flex w-fit items-center gap-5 border border-white/35 bg-white/[0.035] px-5 py-4 text-sm uppercase tracking-[0.28em] text-white opacity-100 md:px-6 md:py-4 md:text-base"
              >
                <span>
                  Trasformiamolo in sistema
                </span>

                <span className="text-xl transition-transform duration-300 group-hover:translate-x-1">
                  ↗
                </span>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
