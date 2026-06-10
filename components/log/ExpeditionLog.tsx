import { PaperCard, PlateNumber, SmallCaps } from "@/components/primitives";

const voyageLegs = [
  {
    port: "PORT OF HYDERABAD",
    dates: "[FILL dates]",
    role: "Data engineering",
    company: "Infosys",
    cargo: ["DATA ENGINEERING", "[FILL skill]", "[FILL skill]", "[FILL skill]"],
    weather: "[FILL — one production incident or constraint, one line]",
  },
  {
    port: "PORT OF SOUTHLAKE / DFW",
    dates: "[FILL dates]",
    role: "ML & data engineering",
    company: "Sabre",
    cargo: ["ML", "DATA ENGINEERING", "[FILL skill]", "[FILL skill]"],
    weather: "[FILL — one production incident or constraint, one line]",
  },
  {
    port: "PROVISIONING AT MAGNOLIA, ARKANSAS",
    dates: "[FILL date]",
    role: "M.S. CIS",
    company: "Southern Arkansas University",
    cargo: ["COMPUTER INFORMATION SYSTEMS", "[FILL skill]", "[FILL skill]", "[FILL skill]"],
    weather: "[FILL — one production incident or constraint, one line]",
    provisioning: true,
  },
  {
    port: "PORT OF PLANO",
    dates: "[FILL dates]–present",
    role: "ML Engineer II",
    company: "Capital One",
    cargo: ["ML ENGINEERING", "[FILL skill]", "[FILL skill]", "[FILL skill]"],
    weather: "[FILL — one production incident or constraint, one line]",
  },
] as const;

export function ExpeditionLog() {
  return (
    <section id="plate-vii" className="journal-plate expedition-log" aria-labelledby="plate-vii-title">
      <span id="log" className="anchor-alias" />
      <div className="expedition-log__header">
        <PlateNumber plate={7} label="THE LOG" />
        <h2 id="plate-vii-title">THE EXPEDITION LOG</h2>
      </div>
      <div className="expedition-log__timeline" aria-label="Career voyage timeline">
        {voyageLegs.map((leg, index) => (
          <article
            key={`${leg.port}-${leg.company}`}
            className={`voyage-leg ${index % 2 ? "voyage-leg--east" : "voyage-leg--west"} ${
              "provisioning" in leg && leg.provisioning ? "voyage-leg--provisioning" : ""
            }`}
          >
            <PaperCard>
              <div className="voyage-leg__meta">
                <SmallCaps as="p">{leg.port}</SmallCaps>
                <span>{leg.dates}</span>
              </div>
              <h3>
                {leg.role}
                <span>{leg.company}</span>
              </h3>
              <SmallCaps as="p" className="voyage-leg__label">
                CARGO
              </SmallCaps>
              <ul className="voyage-leg__cargo">
                {leg.cargo.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <SmallCaps as="p" className="voyage-leg__label">
                WEATHER ENCOUNTERED
              </SmallCaps>
              <p className="voyage-leg__weather">{leg.weather}</p>
            </PaperCard>
          </article>
        ))}
      </div>
    </section>
  );
}
