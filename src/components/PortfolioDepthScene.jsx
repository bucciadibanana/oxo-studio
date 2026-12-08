import { useEffect, useRef } from "react";
import PropTypes from "prop-types";

export default function PortfolioDepthScene({ theme, mode, replay = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current.dispatchEvent(new CustomEvent("portfolio:mode", { detail: mode }));
  }, [mode, replay]);

  useEffect(() => {
    const canvas = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let visible = false;
    let generation = 0;
    let dispose;

    async function update() {
      const current = ++generation;
      if (!visible || dispose) return;

      try {
        const { mountPortfolioDepth } = await import("./portfolioDepthScene.js");
        if (current === generation && visible) {
          dispose = mountPortfolioDepth(canvas, theme, motion.matches);
        }
      } catch {
        // The illustration and controls remain available if WebGL cannot load.
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(canvas);
    function updateMotion() {
      dispose?.();
      dispose = undefined;
      update();
    }
    motion.addEventListener("change", updateMotion);

    return () => {
      generation += 1;
      observer.disconnect();
      motion.removeEventListener("change", updateMotion);
      dispose?.();
    };
  }, [theme]);

  return <canvas ref={ref} className="portfolio-depth-canvas" data-mode={mode} aria-hidden="true" />;
}

PortfolioDepthScene.propTypes = {
  theme: PropTypes.oneOf(["catalog", "museum", "library"]).isRequired,
  mode: PropTypes.number.isRequired,
  replay: PropTypes.number,
};
