import { Link } from "react-router-dom";
import gsap from "gsap";
import StudiogustoText from "./StudiogustoText";
import "../styles/studio-page-ui.css";

export function animateStudioIntro(letters, meta) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    gsap.set([...letters, ...meta], { opacity: 1, yPercent: 0, y: 0, rotateX: 0 });
    return;
  }
  gsap.fromTo(letters, { yPercent: 145, rotateX: -88, opacity: 0, transformOrigin: "50% 100%" },
    { yPercent: 0, rotateX: 0, opacity: 1, duration: 1.22, stagger: 0.018, ease: "power4.out", delay: 0.06 });
  gsap.fromTo(meta, { y: 30, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.82, stagger: 0.09, ease: "power3.out", delay: 0.48 });
}

export function StudioAction({ to, href, type, children, onClick, variant = "primary", className = "" }) {
  const classes = "studio-action group " + (variant === "primary" ? "studio-action-primary" : "studio-action-inline") + " " + className;
  const content = <><span className="studio-action-label">{children}</span><span className="studio-action-arrow" aria-hidden="true">↗</span><span className="studio-action-shine" aria-hidden="true"/></>;
  if (to) return <Link to={to} onClick={onClick} className={classes}>{content}</Link>;
  if (href) return <a href={href} onClick={onClick} className={classes}>{content}</a>;
  return <button type={type || "button"} onClick={onClick} className={classes}>{content}</button>;
}

export function StudioFinalTitle({ text }) {
  return <h2 className="studio-final-title avant-legato-font ombra2"><StudiogustoText text={text} radius={0.92} strength={1} chromatic={1}/></h2>;
}
