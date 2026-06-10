export type ChartIslet = {
  slug: string;
  title: string;
  oneLiner: string;
  embedText: string;
};

export const islets: ChartIslet[] = [
  {
    slug: "deliberate-skills",
    title: "deliberate-skills",
    oneLiner: "A practice log for deliberate skill acquisition and tool use.",
    embedText:
      "Deliberate skills practice system for tracking skill acquisition, exercises, feedback loops, and applied engineering learning.",
  },
  {
    slug: "filch",
    title: "Filch",
    oneLiner: "A small utility project for extracting and organizing useful fragments.",
    embedText:
      "Small utility project focused on extracting useful fragments, organizing references, and reducing repeated manual retrieval work.",
  },
  {
    slug: "career-ops",
    title: "career-ops",
    oneLiner: "Operational notes for applications, interviews, and portfolio evidence.",
    embedText:
      "Career operations notes for applications, interview preparation, portfolio evidence, correspondence, and role targeting.",
  },
];
