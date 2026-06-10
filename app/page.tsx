import { Chart } from "@/components/chart/Chart";
import { Correspondence } from "@/components/correspondence";
import { Frontispiece } from "@/components/frontispiece/Frontispiece";
import { ExpeditionLog } from "@/components/log";
import { RestrictedPlate, SpecimenPlate } from "@/components/specimen";
import { getPublicSpecimens, getSpecimen } from "@/lib/content";

export default function Home() {
  const specimens = getPublicSpecimens();
  const restricted = getSpecimen("restricted");

  return (
    <main id="main-content" className="journal-main">
      <Frontispiece />
      <Chart />
      {specimens.map((specimen, index) => (
        <SpecimenPlate
          key={specimen.frontmatter.slug}
          specimen={specimen}
          alias={index === 0 ? "specimens" : undefined}
          mirror={index % 2 === 1}
        />
      ))}
      {restricted ? <RestrictedPlate specimen={restricted} /> : null}
      <ExpeditionLog />
      <Correspondence />
    </main>
  );
}
