import { evaluation } from "../../shared/content/evaluation";

/* 6b · How we judge: two rubrics, placeholder weights from shared/content/evaluation.ts. */
export function Evaluation() {
  return (
    <section id="evaluation" className="cy-section cy-eval" data-dim="0.8" aria-labelledby="cy-eval-title">
      <div className="cy-wrap">
        <p className="cy-label cy-plate" data-reveal>
          {evaluation.kicker}
        </p>
        <h2 id="cy-eval-title" className="cy-h2" data-chars>
          {evaluation.title}
        </h2>
        <p className="cy-lead cy-lead--sm" data-reveal>
          {evaluation.lead}
        </p>
        <div className="cy-eval__grid">
          {evaluation.rounds.map((r) => {
            const total = r.criteria.reduce((n, c) => n + c.weight, 0);
            if (import.meta.env.DEV && total !== 100) console.warn(`evaluation.ts: "${r.title}" weights add up to ${total}, not 100.`);
            return (
              <article key={r.id} className="cy-panel cy-eval__card" data-reveal aria-labelledby={`cy-eval-${r.id}`}>
                <h3 id={`cy-eval-${r.id}`} className="cy-eval__title">
                  {r.title}
                </h3>
                <p className="cy-eval__note">{r.note}</p>
                <ul className="cy-eval__list">
                  {r.criteria.map((c) => (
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
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
