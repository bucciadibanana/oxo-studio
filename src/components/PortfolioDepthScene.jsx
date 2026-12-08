import { useEffect, useRef } from "react";
import PropTypes from "prop-types";

export default function PortfolioDepthScene({ theme, mode }) {
  const ref = useRef(null);

  useEffect(() => {
    ref.current.dispatchEvent(new CustomEvent("portfolio:mode", { detail: mode }));
  }, [mode]);

  useEffect(() => {
    const canvas = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let visible = false;
    let generation = 0;
    let dispose;

    async function update() {
      const current = ++generation;
      if (!motion.matches) {
        dispose?.();
        dispose = undefined;
        return;
      }
      if (!visible || dispose) return;

      try {
        const { mountPortfolioDepth } = await import("./portfolioDepthScene.js");
        if (current === generation && motion.matches && visible) {
          dispose = mountPortfolioDepth(canvas, theme);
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
    motion.addEventListener("change", update);

    return () => {
      generation += 1;
      observer.disconnect();
      motion.removeEventListener("change", update);
      dispose?.();
    };
  }, [theme]);

  return <canvas ref={ref} className="portfolio-depth-canvas" data-mode={mode} aria-hidden="true" />;
}

PortfolioDepthScene.propTypes = {
  theme: PropTypes.oneOf(["catalog", "museum", "library"]).isRequired,
  mode: PropTypes.number.isRequired,
};
