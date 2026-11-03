import Link from "next/link";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";

// U6 replaces this with the full landing page (globe, raw vs harmonized chart, steps).
export default function Home() {
  return (
    <>
      <Nav />
      <main className="wrap" style={{ padding: "64px 32px 96px", display: "flex", flexDirection: "column", gap: 24, maxWidth: 820 }}>
        <div className="eyebrow">NASA Space Apps Cairo 2026 · Burning activity calendar</div>
        <h1 className="display" style={{ fontSize: "clamp(40px, 7vw, 72px)", lineHeight: 1.02 }}>Is this fire season normal?</h1>
        <p className="hint" style={{ fontSize: 19 }}>
          Two satellites have watched Earth&apos;s fires for 25 years, but they don&apos;t see the same fires. We merge
          MODIS and VIIRS into one record, so you can pick any area and compare this month with every year since 2001.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link className="btn btn-fire" href="/explore">Explore an area</Link>
          <Link className="btn btn-ghost" href="/method">How we merge the sensors</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
