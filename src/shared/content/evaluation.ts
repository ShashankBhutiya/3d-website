/**
 * Evaluation criteria. EDIT THIS FILE ONLY: the /criteria page (and its crawler twins) render it.
 *
 * Every name, description and weight is PLACEHOLDER until the organisers and judges finalise the
 * rubric. Weights in each round should add up to 100 (the page shows a warning in development if not).
 * Search for TODO to review.
 */
export interface Criterion {
  name: string;
  /** Percentage of the round's score. */
  weight: number;
  description: string;
}

export interface EvaluationRound {
  id: string;
  title: string;
  /** One line under the title. */
  note: string;
  criteria: Criterion[];
}

export const evaluation: { kicker: string; title: string; lead: string; rounds: EvaluationRound[] } = {
  kicker: "How we judge",
  title: "What earns points",
  // TODO(organisers): confirm the lead line.
  lead: "Two rounds, two rubrics. The weights below are provisional and may change before each round.",
  rounds: [
    {
      id: "ppt",
      title: "PPT Round (Round 1)",
      note: "Online screening of your submitted PPT. Decides the shortlist.",
      // TODO(organisers): edit criteria and weights (must total 100).
      criteria: [
        { name: "Problem relevance", weight: 25, description: "How real and important the problem is, and how clearly you define it." },
        { name: "Innovation", weight: 25, description: "How new or smart the approach is compared with what exists." },
        { name: "Feasibility / execution", weight: 20, description: "Whether the team can realistically build it in 36 hours." },
        { name: "Commercial potential", weight: 15, description: "Who would use or pay for it, and how it could grow." },
        { name: "Presentation", weight: 15, description: "How clear, structured and convincing the PPT is." },
      ],
    },
    {
      id: "final",
      title: "Final Round",
      note: "Live demo and judging at the on-site finale in Indore.",
      // TODO(organisers): edit criteria and weights (must total 100).
      criteria: [
        { name: "Problem relevance", weight: 15, description: "Does the working product solve the problem you set out to solve?" },
        { name: "Innovation", weight: 20, description: "Originality of the idea and of how it was built." },
        { name: "Feasibility / execution", weight: 30, description: "What actually works in the demo, and the quality of the build." },
        { name: "Commercial potential", weight: 20, description: "Market, users and a believable path beyond the weekend." },
        { name: "Presentation", weight: 15, description: "The demo and pitch: clarity, story and Q&A." },
      ],
    },
  ],
};
