import type { EvaluationRound } from "../../shared/content/evaluation";

/* One round's rubric as weighted bars, used by /criteria. Weights come from shared/content/evaluation.ts. */
export function Rubric({ round }: { round: EvaluationRound }) {
  const total = round.criteria.reduce((n, c) => n + c.weight, 0);
  if (import.meta.env.DEV && total !== 100) console.warn(`evaluation.ts: "${round.title}" weights add up to ${total}, not 100.`);
  return (
    <ul className="cy-eval__list">
      {round.criteria.map((c) => (
        <li key={c.name} className="cy-crit">
          <div className="cy-crit__row">
            <span className="cy-crit__name">{c.name}</span>
            <span className="cy-crit__w cy-tabular">{c.weight}%</span>
          </div>
          <div className="cy-crit__bar" role="presentation">
            <i style={{ width: `${c.weight}%` }} />
          </div>
          <p className="cy-crit__desc">{c.description}</p>
        </li>
      ))}
    </ul>
  );
}
