export const routeOrder = [
  "roomshare",
  "dependency-radar",
  "optpal",
  "restricted",
  "deliberate-skills",
  "filch",
  "career-ops",
] as const;

export const nudges: Record<string, { dx: number; dy: number }> = {
  roomshare: { dx: -18, dy: -8 },
  "dependency-radar": { dx: 20, dy: 16 },
  optpal: { dx: -12, dy: 20 },
  restricted: { dx: 24, dy: -18 },
  "deliberate-skills": { dx: 16, dy: -12 },
  filch: { dx: -10, dy: 18 },
  "career-ops": { dx: 12, dy: 10 },
};

export const hazards = [
  {
    id: "hallucination-shoals",
    label: "Hallucination Shoals",
    x: 900,
    y: 180,
    rx: 170,
    ry: 70,
    // RoomShare surveys onto the shoals' center; keep the label on the lower
    // shore, clear of the island art and its name/binomial.
    labelDx: 40,
    labelDy: 56,
  },
  {
    id: "context-window-strait",
    label: "Context Window Strait",
    x: 560,
    y: 400,
    rx: 190,
    ry: 52,
    // The deliberate-skills islet surveys onto the strait's center; set the
    // label on the lower shore of the ellipse so both stay readable.
    labelDx: 20,
    labelDy: 46,
  },
  {
    id: "here-be-dragons",
    label: "Here Be Dragons",
    x: 245,
    y: 620,
    rx: 155,
    ry: 76,
  },
] as const;
