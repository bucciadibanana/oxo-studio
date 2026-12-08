import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function usePortfolioDashboardMotion(pageRef) {
  useLayoutEffect(() => {
    const stages = pageRef.current.querySelectorAll("[data-interface-stage]");
    const media = gsap.matchMedia();

    media.add({
      desktop: "(min-width: 1024px)",
      tablet: "(min-width: 768px) and (max-width: 1023px)",
      mobile: "(max-width: 767px)",
      reduce: "(prefers-reduced-motion: reduce)",
    }, ({ conditions: { desktop, tablet, reduce } }) => {
      if (reduce) return;

      stages.forEach((stage) => {
        const frame = stage.querySelector("[data-ui-frame]");
        if (!frame) return;

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * (desktop ? 1.15 : tablet ? 0.92 : 0.62)}`,
            pin: true,
            pinSpacing: true,
            scrub: desktop ? 0.55 : tablet ? 0.45 : 0.3,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        timeline.fromTo(stage, { "--interface-light": 0 }, {
          "--interface-light": 1,
          duration: 1,
          ease: "none",
        }, 0);

        const brightness = desktop ? 0.82 : tablet ? 0.88 : 0.94;
        const saturation = desktop ? 0.88 : tablet ? 0.92 : 0.96;

        timeline.fromTo(frame, {
          scale: desktop ? 0.955 : tablet ? 0.975 : 0.993,
          rotateX: desktop ? 3.8 : tablet ? 2.4 : 0.9,
          rotateY: desktop ? -3.2 : tablet ? -1.7 : -0.55,
          filter: `brightness(${brightness}) saturate(${saturation})`,
          transformPerspective: desktop ? 1600 : tablet ? 1300 : 1050,
          transformOrigin: "50% 52%",
        }, {
          scale: tablet ? 0.995 : 1,
          rotateX: 0,
          rotateY: 0,
          filter: "brightness(1) saturate(1)",
          duration: 1,
          ease: "power2.inOut",
        }, 0);

        // Keep the frame transition and the final reveal in sync on denser dashboards.
        const rows = stage.querySelectorAll("[data-ui-row]");
        const rowStagger = Math.min(0.045, 0.56 / Math.max(1, rows.length - 1));
        rows.forEach((row, index) => {
          timeline.fromTo(row, { xPercent: desktop ? 2.5 : 1.2, opacity: 0.42 }, {
            xPercent: 0,
            opacity: 1,
            duration: 0.28,
            ease: "power2.out",
          }, 0.16 + index * rowStagger);
        });

        const panels = stage.querySelectorAll("[data-ui-panel]");
        const panelStagger = Math.min(0.07, 0.42 / Math.max(1, panels.length - 1));
        panels.forEach((panel, index) => {
          timeline.fromTo(panel, {
            y: desktop ? 12 : 7,
            opacity: 0.28,
            filter: desktop ? "blur(3px)" : "blur(1.5px)",
          }, {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.38,
            ease: "power2.out",
          }, 0.2 + index * panelStagger);
        });
      });
    });

    return () => media.revert();
  }, [pageRef]);
}
