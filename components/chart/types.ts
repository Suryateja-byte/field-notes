export type ChartPoint = {
  slug: string;
  kind: "specimen" | "islet";
  title: string;
  binomial?: string;
  plate?: number;
  oneLiner: string;
  embedText: string;
  href?: string;
  x: number;
  y: number;
  shape: string;
};

export type ChartHazard = {
  id: string;
  label: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  // Hand nudges for the label only, in viewBox units — used when survey data
  // places an island over the hazard's center (the ellipse stays put).
  labelDx?: number;
  labelDy?: number;
};

export type ChartMapData = {
  generatedAt: string;
  provider: string;
  model: string;
  sourceHash: string;
  unitsPerCosine: number;
  points: ChartPoint[];
};
