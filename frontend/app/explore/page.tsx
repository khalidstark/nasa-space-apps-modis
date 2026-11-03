import type { Metadata } from "next";
import Nav from "@/components/Nav";

export const metadata: Metadata = { title: "Explorer" };

// U1 builds the explorer here (map, filters, stats, burning calendar).
export default function ExplorePage() {
  return (
    <>
      <Nav current="explore" />
      <main className="wrap"><p className="hint">The explorer is coming in U1.</p></main>
    </>
  );
}
