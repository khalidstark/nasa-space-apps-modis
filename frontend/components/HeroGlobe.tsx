"use client";

// The landing globe (U6): globe.gl over NASA Blue Marble (public/img, from GIBS), with the
// demo regions' real hotspots. Turns slowly unless the viewer asked for reduced motion.

import { useEffect, useRef, useState } from "react";
import type { GlobePoint } from "@/lib/content";

export default function HeroGlobe({ points }: { points: GlobePoint[] }) {
  const el = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    let globe: { _destructor: () => void } | null = null;
    let gone = false;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("globe.gl").then(({ default: Globe }) => {
      if (gone) return;
      try {
        const size = node.clientWidth;
        const g = new Globe(node, { rendererConfig: { antialias: true, alpha: true } })
          .width(size).height(size)
          .backgroundColor("rgba(0,0,0,0)")
          .globeImageUrl("/img/blue-marble-2048.jpg")
          .showAtmosphere(true).atmosphereColor("#6BD0E4").atmosphereAltitude(0.16)
          .pointsData(points)
          .pointLat("lat").pointLng("lng")
          .pointColor(() => "#F08A24")
          .pointAltitude((d: object) => Math.min(0.12, 0.01 + (d as GlobePoint).frp / 1500))
          .pointRadius(0.12)
          .pointsMerge(true)
          .pointOfView({ lat: 5, lng: -20, altitude: 2.3 });
        const c = g.controls();
        c.enableZoom = false;
        c.autoRotate = !still;
        c.autoRotateSpeed = 0.35;
        globe = g;
      } catch {
        setFailed(true); // no WebGL
      }
    }).catch(() => setFailed(true));
    return () => { gone = true; globe?._destructor(); node.replaceChildren(); };
  }, [points]);

  return (
    <div className="globe" role="img"
         aria-label="A 3D globe with the satellite fire hotspots of the Nile Delta (October 2026) and Río Negro (July 2026).">
      {failed ? <div className="globe-fallback" /> : <div ref={el} className="globe-canvas" />}
    </div>
  );
}
