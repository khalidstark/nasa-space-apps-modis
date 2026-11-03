import Link from "next/link";
import { SeriesChart } from "@/components/Charts";
import Footer from "@/components/Footer";
import HeroGlobeLoader from "@/components/HeroGlobeLoader";
import Nav from "@/components/Nav";
import { globePoints, isMock, validation } from "@/lib/content";
import { fmt } from "@/lib/format";
import "./site.css";

const FAQ = [
  ["Is a hotspot a fire?", "Not always. A hotspot is a pixel that looked hot from orbit. One fire can make many hotspots, and a gas flare can make one too. We drop known industrial and volcanic sources."],
  ["Why not just add MODIS and VIIRS together?", "VIIRS sees smaller and cooler fires, so it reports several times more hotspots for the same fires. Glued together, the record jumps in 2012 even though the fires didn't change. We convert MODIS to VIIRS-equivalent values first."],
  ["How current is it?", "The record runs to last month from NASA's standard archive, with near-real-time data for the newest weeks. The current month is compared with the same days in past years."],
  ["Can I download the data?", "Yes. Any area as CSV or GeoJSON (individual hotspots), the monthly calendar as CSV, and the 0.1° grid as a Cloud-Optimized GeoTIFF."],
  ["Does no hotspot mean no fire?", "No. Clouds, thick smoke, small fires and burning between satellite passes can all hide a fire. Read zero as nothing detected."],
];

export default function Home() {
  const v = validation();
  const mock = isMock(v?.data_version);
  const raw = v?.break_test.raw_ratio_after_vs_before_2012;
  const harm = v?.break_test.harmonized_ratio_after_vs_before_2012;
  return (
    <>
      <Nav />
      <section className="hero wrap">
        <div className="hero-text">
          <div className="eyebrow">NASA Space Apps Cairo 2026 · Burning activity calendar</div>
          <h1 className="display">Is this fire season normal?</h1>
          <p>
            Twenty-five years of satellite fire detections from MODIS and VIIRS, merged into one consistent record. Pick
            any area on Earth and see when it burns, which years were worst, and whether this month is out of the ordinary.
          </p>
          <div className="row">
            <Link className="btn btn-fire big-btn" href="/explore">Explore an area</Link>
            <Link className="btn btn-ghost big-btn" href="/method">How we merge the sensors</Link>
          </div>
          <div className="chips">
            <span>MODIS · 2000 → now</span>
            <span>VIIRS · 2012 → now</span>
            <span className="chip-blue">One harmonized record</span>
          </div>
        </div>
        <div className="globe-col">
          <HeroGlobeLoader points={globePoints()} />
          <p className="globe-cap">Orange: hotspots in the Nile Delta (Oct 2026) and Río Negro (Jul 2026){mock ? ", mock data" : ""}.</p>
        </div>
      </section>

      <section className="light">
        <div className="problem wrap">
          <div className="problem-head">
            <div className="stack-lg">
              <div className="eyebrow">The problem</div>
              <h2 className="display h2">Two satellites. One record. No fake spikes.</h2>
            </div>
            <p>
              When VIIRS joined MODIS in 2012, hotspot counts jumped. Not because the world burned more, but because VIIRS
              sees smaller, cooler fires. We calibrate the two over their shared years so the trend you see is the fire,
              not the sensor.
              {raw && harm && <> Raw join: <strong>{fmt(raw, 1)}×</strong> more hotspots after 2012. Our record: <strong>{fmt(harm, 2)}×</strong>.</>}
            </p>
          </div>
          {v && <SeriesChart years={v.series.years} raw={v.series.raw} harmonized={v.series.harmonized} mock={mock} />}
        </div>

        <div className="wrap section">
          <h2 className="display h3">Three steps from map to answer</h2>
          <div className="steps">
            <div className="card"><span className="mono num">01</span><h3>Draw your area</h3><p>Sketch a polygon, drag a box, pick a province, search a place, or type a latitude and longitude.</p></div>
            <div className="card"><span className="mono num">02</span><h3>Read the calendar</h3><p>Every month since 2001 in one grid. Bright cells are heavy burning; the pattern shows your fire season at a glance.</p></div>
            <div className="card"><span className="mono num">03</span><h3>Compare and export</h3><p>See how a month ranks against history (percentile, z-score), then download CSV, GeoJSON or GeoTIFF for your GIS.</p></div>
          </div>
        </div>

        <div className="wrap section">
          <div className="case card">
            <div className="stack-lg">
              <div className="eyebrow">Case study</div>
              <h2 className="display h3">Río Negro, July 2026: routine or unprecedented?</h2>
              <p>
                Winter fires in northern Patagonia made the news in July 2026. The calendar puts that month against every
                July since 2001, on one record that doesn&apos;t change meaning when the satellites do.
              </p>
              <div><Link className="btn btn-fire" href="/explore?region=rio-negro&month=2026-07">Open Río Negro, July 2026</Link></div>
            </div>
            <div className="stack-lg">
              <div className="eyebrow">Closer to home</div>
              <h2 className="display h3">The Nile Delta&apos;s rice-straw season</h2>
              <p>Every October and November, farmers burn rice straw across the Delta. Is this year&apos;s season heavier than usual?</p>
              <div><Link className="btn btn-ghost-dark" href="/explore?region=nile-delta&month=2026-10">Open the Nile Delta, October 2026</Link></div>
            </div>
          </div>
        </div>

        <div className="wrap section">
          <div className="who">
            <div><h3>Emergency responders</h3><p>Is today&apos;s activity routine for this season, or a surge?</p></div>
            <div><h3>Scientists</h3><p>One sensor-agnostic series from 2001 to now, ready for trend work, with its validation published.</p></div>
            <div><h3>Land managers &amp; firefighters</h3><p>Know the critical months before they arrive.</p></div>
          </div>
        </div>

        <div className="wrap section last">
          <h2 className="display h3">Questions</h2>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
