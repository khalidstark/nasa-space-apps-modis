"use client";

// globe.gl touches `window` on import, so it only loads in the browser.
import dynamic from "next/dynamic";
import type { GlobePoint } from "@/lib/content";

const HeroGlobe = dynamic(() => import("./HeroGlobe"), { ssr: false, loading: () => <div className="globe" /> });

export default function HeroGlobeLoader({ points }: { points: GlobePoint[] }) {
  return <HeroGlobe points={points} />;
}
