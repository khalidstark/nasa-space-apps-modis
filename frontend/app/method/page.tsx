import type { Metadata } from "next";
import Link from "next/link";
import { ScatterChart, SeriesChart } from "@/components/Charts";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { isMock, validation } from "@/lib/content";
import { fmt } from "@/lib/format";
import "../site.css";

export const metadata: Metadata = {
  title: "Method",
  description: "How Almatafi makes 25 years of MODIS and VIIRS fire detections comparable, and how we check it.",
};

const REGION_NAMES: Record<string, string> = {
  "nile-delta": "Nile Delta", "rio-negro": "Río Negro", amazon: "Amazon", "central-africa": "Central Africa",
  australia: "Northern Australia", california: "California",
};

export default function MethodPage() {
  const v = validation();
  const mock = isMock(v?.data_version);
  const best = v?.by_model.find((m) => m.model === v.model);
  return (
    <>
      <Nav current="method" />
      <header className="wrap method-head">
        <div className="eyebrow">Method</div>
        <h1 className="display">How we make 25 years of fire records comparable</h1>
        <p>
          MODIS and VIIRS see the same planet differently. Before we can say a month is unusual, we remove three
          differences between the sensors, then check that the join at 2012 has disappeared.
        </p>
        {mock && (
          <p className="warn">
            The numbers on this page come from our mock data set, which simulates known fires so we can test the method.
            They are replaced by results on the real NASA FIRMS archive from November 13.
          </p>
        )}
      </header>

      <section className="light">
        <div className="wrap section">
          <h2 className="display h3">Three differences, three fixes</h2>
          <div className="steps">
            <div className="card">
              <span className="mono num">Pixel size</span>
              <p><strong>Problem:</strong> MODIS pixels are 1 km wide, VIIRS pixels 375 m. One fire can light up one MODIS pixel but several VIIRS pixels.</p>
              <p><strong>Fix:</strong> count both on the same 0.1° grid (about 10 km), as detections and as fire days (days a cell burned at all), and keep the metric that validates better.</p>
            </div>
            <div className="card">
              <span className="mono num">Sensitivity</span>
              <p><strong>Problem:</strong> VIIRS detects smaller and cooler fires, so it reports several times more hotspots over the same ground.</p>
              <p><strong>Fix:</strong> learn the MODIS → VIIRS conversion from February 2012 on, when both flew together, per 10° tile and month, falling back to larger groups where data is thin. Then apply it to 2001–2012.</p>
            </div>
            <div className="card">
              <span className="mono num">Overpass time</span>
              <p><strong>Problem:</strong> Terra passes at 10:30, Aqua and VIIRS around 13:30. Fires are stronger in the afternoon, so the time of day changes the count.</p>
              <p><strong>Fix:</strong> calibrate Aqua against VIIRS (same pass), Terra against Aqua (2002–2012), day and night separately. NOAA-20 fills S-NPP outages after its own calibration.</p>
            </div>
          </div>
        </div>

        <div className="wrap section">
          <h2 className="display h3">The pipeline</h2>
          <ol className="pipeline">
            <li><strong>NASA FIRMS</strong><span>MODIS C6.1 from 2000, VIIRS 375 m from 2012</span></li>
            <li><strong>Clean</strong><span>Low confidence, volcanoes, gas flares and other static sources removed</span></li>
            <li><strong>Grid</strong><span>0.1° cells × months: detections and fire days, per satellite and pass</span></li>
            <li><strong>Calibrate</strong><span>Three models fitted on the overlap and scored year by year; the best one is used</span></li>
            <li><strong>One record</strong><span>Calendar, statistics, CSV / GeoJSON / Cloud-Optimized GeoTIFF</span></li>
          </ol>
        </div>

        {v && (
          <div className="wrap section">
            <h2 className="display h3">Does it work? We check it.</h2>
            <div className="numbers">
              <div className="card stat"><span className="statnum">{fmt(v.overall.r2, 3)}</span><span>R² predicting VIIRS from MODIS for years left out of the fit ({v.cross_validation}, {fmt(v.overall.n)} {v.unit_of_scoring ?? "tile-months"})</span></div>
              <div className="card stat"><span className="statnum">{fmt(v.break_test.raw_ratio_after_vs_before_2012, 2)}× → {fmt(v.break_test.harmonized_ratio_after_vs_before_2012, 2)}×</span><span>Hotspots after 2012 vs before: raw join vs our record (1.00× = no break)</span></div>
              <div className="card stat"><span className="statnum">p {fmt(v.break_test.pettitt_p_raw, 4)} → {fmt(v.break_test.pettitt_p_harmonized, 2)}</span><span>Pettitt change-point test: a clear break in the raw join, none in our record</span></div>
            </div>
            <SeriesChart years={v.series.years} raw={v.series.raw} harmonized={v.series.harmonized} mock={mock} />
            <div className="two">
              <figure className="card">
                <h3>Overlap years: MODIS vs VIIRS</h3>
                <ScatterChart pairs={v.scatter_sample} />
                <figcaption>Each dot is a 10° tile and month where both sensors flew. The tight band is what makes a conversion possible.</figcaption>
              </figure>
              <div className="card">
                <h3>Models compared</h3>
                <table className="tbl">
                  <thead><tr><th>Model</th><th>R²</th><th>Bias</th><th>MAE</th></tr></thead>
                  <tbody>
                    {v.by_model.map((m) => (
                      <tr key={m.model} aria-current={m.model === v.model ? "true" : undefined}>
                        <td>{{ M0: "Ratio", M1: "Log-linear", M2: "Quantile mapping" }[m.model] ?? m.model}{m.model === v.model ? " (used)" : ""}</td>
                        <td>{fmt(m.r2, 3)}</td><td>{fmt(m.bias, 2)}</td><td>{fmt(m.mae, 1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="small">
                  {best && <>We use the {v.model} model: it scored best when predicting years it hadn&apos;t seen. </>}
                  {fmt(v.strata.fallback_used)} of {fmt(v.strata.total)} strata had too little overlap and used a larger group.
                </p>
                {v.mock_truth && (
                  <>
                    <h3 style={{ marginTop: 18 }}>Against the known fires (mock only)</h3>
                    <table className="tbl">
                      <thead><tr><th>Region</th><th>Raw jump</th><th>Ours</th></tr></thead>
                      <tbody>
                        {v.mock_truth.regions.map((r) => (
                          <tr key={r.region}><td>{REGION_NAMES[r.region] ?? r.region}</td><td>{fmt(r.raw_jump_vs_truth, 2)}×</td><td>{fmt(r.harmonized_jump_vs_truth, 2)}×</td></tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="small">The mock data knows the true fires. Hotspots per true fire day, after 2012 vs before: the raw join jumps, our record stays near 1.</p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="wrap section">
          <h2 className="display h3">The formulas</h2>
          <div className="steps">
            <div className="card"><span className="mono num">Conversion</span><p>VIIRS-equivalent = k × MODIS, with k = ΣVIIRS ÷ ΣMODIS over the overlap, per tile, month and pass. The log-linear and quantile-mapping models are scored the same way.</p></div>
            <div className="card"><span className="mono num">Percentile rank</span><p>The share of baseline years with a lower count for the same month. The baseline is 2001 to last year, without the year being judged.</p></div>
            <div className="card"><span className="mono num">z-score</span><p>(count − mean) ÷ standard deviation of the baseline. z ≥ 2 is &quot;unusual&quot;, 1 to 2 &quot;above normal&quot;, ≤ −1 &quot;below normal&quot;. The trend is Sen&apos;s slope with a Mann-Kendall test.</p></div>
          </div>
        </div>

        <div className="wrap section" id="limits">
          <h2 className="display h3">What the data can and can&apos;t tell you</h2>
          <div className="steps">
            <div className="card"><h3>A hotspot is not a fire</h3><p>It is a pixel that looked hot from orbit. One fire can make many hotspots; a gas flare can make one too.</p></div>
            <div className="card"><h3>No hotspot ≠ no fire</h3><p>Clouds, thick smoke, small fires, or burning between satellite passes can all hide a fire.</p></div>
            <div className="card"><h3>Counts, not area burned</h3><p>The calendar shows how often an area was detected burning, not how many hectares burned.</p></div>
            <div className="card"><h3>Small areas are coarse</h3><p>The record lives on a 0.1° grid (about 10 km). Areas under four cells get a warning and the raw points.</p></div>
          </div>
        </div>

        <div className="wrap section last">
          <h2 className="display h3">Data sources</h2>
          <ul className="sources">
            <li><a href="https://firms.modaps.eosdis.nasa.gov/">NASA FIRMS</a>: MODIS Collection 6.1 active fires (Terra, Aqua)</li>
            <li><a href="https://firms.modaps.eosdis.nasa.gov/">NASA FIRMS</a>: VIIRS 375 m active fires (Suomi NPP, NOAA-20, NOAA-21)</li>
            <li><a href="https://earthdata.nasa.gov/gibs">NASA GIBS</a>: Blue Marble imagery for the map and globe</li>
            <li><a href="https://www.geoboundaries.org/">geoBoundaries</a>: administrative boundaries · <a href="https://nominatim.org/">Nominatim / OpenStreetMap</a>: place search</li>
          </ul>
          <p><Link className="btn btn-fire" href="/explore">Open the calendar →</Link></p>
        </div>
      </section>
      <Footer />
    </>
  );
}
