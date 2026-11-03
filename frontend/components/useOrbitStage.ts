"use client";

// Shared mechanics of a sticky orbit stage with chapters scrolling over it (landing story,
// Method header): creates the WebGL scene, reads the story position from the chapters, fades
// the chapter text around the middle of the screen, and pauses the scene off screen.
// The section's data-mode becomes "live" once the globe drew, or "static" without WebGL or
// with reduced motion (the CSS then shows a still image).

import { useEffect, type RefObject } from "react";
import type { OrbitScene, Preset } from "@/lib/orbit/scene";

export type StageTick = (p: number, onStage: boolean) => { pause?: boolean } | void;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

export function useOrbitStage(root: RefObject<HTMLElement | null>, canvas: RefObject<HTMLCanvasElement | null>,
  preset: Preset, maxP: number, onTick?: StageTick) {
  useEffect(() => {
    const section = root.current!, gl = canvas.current!;
    const setMode = (m: "live" | "static") => section.setAttribute("data-mode", m);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const chapters = Array.from(section.querySelectorAll<HTMLElement>("[data-ch]"));
    let scene: OrbitScene | null = null, gone = false, raf = 0;

    if (still || !webglOk()) setMode("static");
    else {
      import("@/lib/orbit/scene").then(({ createOrbitScene }) => {
        if (gone) return;
        try {
          scene = createOrbitScene(gl, preset);
          scene.ready.then(() => { if (!gone) setMode("live"); });
        } catch { setMode("static"); }
      });
    }

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const vh = window.innerHeight, mid = vh * 0.5;
      // p = i + how far chapter i's middle has passed the screen's middle, in chapter heights.
      let p = 0;
      for (let i = 0; i < chapters.length; i++) {
        const r = chapters[i].getBoundingClientRect();
        if (r.top <= mid) p = i + (mid - r.top) / r.height - 0.5;
      }
      p = Math.max(0, p);
      const rect = section.getBoundingClientRect();
      const onStage = rect.bottom > 0 && rect.top < vh;
      if (!still) {
        for (const el of chapters) {
          const r = el.getBoundingClientRect();
          const c = (r.top + r.height / 2 - mid) / (vh * 0.62);
          const a = clamp(1.25 - Math.abs(c) * 1.15);
          const inner = el.firstElementChild as HTMLElement | null;
          if (inner) {
            inner.style.opacity = String(a);
            inner.style.transform = `translate3d(0, ${c * -26}px, 0)`;
            inner.style.filter = a < 0.98 ? `blur(${(1 - a) * 6}px)` : "";
          }
        }
      }
      const r = onTick?.(p, onStage);
      scene?.setActive(onStage && !(r && r.pause));
      scene?.setProgress(Math.min(maxP, p));
      section.style.setProperty("--p", p.toFixed(3));
    };
    raf = requestAnimationFrame(tick);
    return () => { gone = true; cancelAnimationFrame(raf); scene?.dispose(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

function webglOk() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch { return false; }
}
