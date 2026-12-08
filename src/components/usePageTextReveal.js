import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

function headingLabel(heading) {
  const copy = heading.cloneNode(true);
  copy.querySelectorAll("br").forEach((lineBreak) => lineBreak.replaceWith(" "));
  return heading.getAttribute("aria-label") || copy.textContent.replace(/\s+/g, " ").trim();
}

export default function usePageTextReveal(pageRef, routeKey, showSplash) {
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page || showSplash) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      page.querySelectorAll("[data-text-reveal]").forEach((element) => {
        const mode = element.dataset.textReveal;
        const isCopy = mode === "lines";
        const label = isCopy ? null : headingLabel(element);

        SplitText.create(element, {
          type: isCopy ? "lines" : "words,chars",
          tag: "span",
          aria: isCopy ? "none" : "auto",
          autoSplit: true,
          onSplit(split) {
            if (label) element.setAttribute("aria-label", label);

            const targets = isCopy ? split.lines : split.chars;
            const gaps = Math.max(0, targets.length - 1);
            const stagger = isCopy ? Math.min(0.2, gaps * 0.055) : Math.min(0.44, gaps * 0.022);

            return gsap.fromTo(targets, {
              opacity: 0,
              yPercent: isCopy ? 42 : -72,
            }, {
              opacity: 1,
              yPercent: 0,
              duration: isCopy ? 0.62 : 0.76,
              ease: isCopy ? "power3.out" : "power4.out",
              stagger: { amount: stagger },
              delay: mode === "intro" ? 0.15 : 0,
              scrollTrigger: mode === "intro" ? undefined : {
                trigger: element,
                start: "top 90%",
                once: true,
              },
              onComplete: () => split.revert(),
            });
          },
        });
      });
    });

    return () => media.revert();
  }, [pageRef, routeKey, showSplash]);
}
