"use client";

// Smooth scrolling (Lenis) and the scroll-driven reveals for the story pages (landing, Method).
//   [data-reveal]          fades and lifts in once, slightly blurred before it arrives
//   [data-reveal="stagger"] the same for each direct child, one after another
//   [data-parallax]        drifts against the scroll inside its parent (images, video)
//   [data-draw]            SVG paths inside draw themselves as the element scrolls in
// Nothing is hidden without JS, and reduced motion gets the plain page.

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const enter = { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.15, ease: "power3.out" };
      const from = { y: 46, opacity: 0, filter: "blur(10px)" };
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const targets = el.dataset.reveal === "stagger" ? Array.from(el.children) : [el];
        gsap.fromTo(targets, from, { ...enter, stagger: 0.12, scrollTrigger: { trigger: el, start: "top 86%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amt = Number(el.dataset.parallax || 10);
        gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-draw]").forEach((el) => {
        el.querySelectorAll<SVGPathElement>("path[data-len]").forEach((p) => {
          const len = p.getTotalLength();
          gsap.fromTo(p, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDashoffset: 0, ease: "none",
            scrollTrigger: { trigger: el, start: "top 80%", end: "top 25%", scrub: 0.6 },
            onComplete: () => { if (p.dataset.dash) p.style.strokeDasharray = p.dataset.dash; } });
        });
      });
    });

    // Leaving through a WarpLink: stop the smooth scroll so the page holds still behind the smoke.
    const obs = new MutationObserver(() => {
      if (document.documentElement.classList.contains("warping")) lenis.stop(); else lenis.start();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      obs.disconnect();
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
