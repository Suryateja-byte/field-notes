import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell not-found-page">
      <section aria-labelledby="lost-at-sea">
        <svg className="lost-chart" viewBox="0 0 360 180" aria-hidden="true">
          <g className="lost-chart__grid">
            {Array.from({ length: 7 }, (_, index) => (
              <line key={`v-${index}`} x1={index * 60} y1="0" x2={index * 60} y2="180" />
            ))}
            {Array.from({ length: 4 }, (_, index) => (
              <line key={`h-${index}`} x1="0" y1={index * 60} x2="360" y2={index * 60} />
            ))}
          </g>
          <path className="lost-chart__route" d="M42 132 C 92 72, 141 104, 182 78 S 274 45, 319 90" />
          <path
            className="lost-chart__island"
            d="M162 68c19-18 49-15 63 6 13 20-1 47-26 51-22 4-51-8-56-28-3-11 7-20 19-29z"
          />
          <text x="183" y="102">?</text>
        </svg>
        <p className="small-caps">404</p>
        <h1 id="lost-at-sea" className="masthead mt-6">
          LOST AT SEA
        </h1>
        <p className="mt-6 text-[length:var(--fs-h3)] text-ink-700">
          These waters are not on the chart.
        </p>
        <Link
          href="/#chart"
          className="small-caps mt-10 inline-block border border-ink-900 px-5 py-3 no-underline hover:bg-paper-2"
        >
          Return to the chart
        </Link>
      </section>
    </main>
  );
}
