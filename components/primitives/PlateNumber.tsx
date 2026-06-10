import { Rule } from "./Rule";
import { SmallCaps } from "./SmallCaps";

const romans = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"] as const;

type PlateNumberProps = {
  plate: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  label?: string;
  className?: string;
};

export function PlateNumber({ plate, label, className = "" }: PlateNumberProps) {
  return (
    <div className={`plate-number ${className}`.trim()}>
      <SmallCaps as="p">
        PLATE {romans[plate]}
        {label ? ` · ${label}` : ""}
      </SmallCaps>
      <Rule variant="double" className="mt-3 w-6" />
    </div>
  );
}
