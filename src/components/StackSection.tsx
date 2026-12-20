import { SKILL_GROUPS } from '../data/portfolio';

export function StackSection() {
  return (
    <section id="stack" className="section" aria-labelledby="stack-heading">
      <div className="shell">
        <div className="section-header">
          <div>
            <div className="section-kicker">
              <span>III</span>
              <span aria-hidden="true">·</span>
              <span>Disciplines</span>
            </div>
            <h2 id="stack-heading" className="section-title">
              Skills &amp; Technologies
            </h2>
          </div>
        </div>

        <div className="stack-list">
          {SKILL_GROUPS.map((group) => (
            <div key={group.id} className="stack-row">
              <span className="stack-numeral">{group.numeral}</span>
              <div>
                <div className="stack-label">{group.label}</div>
                {group.note && <span className="stack-note">{group.note}</span>}
              </div>
              <ul className="stack-items" aria-label={group.label}>
                {group.items.map((item) => (
                  <li key={item} className="stack-token">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
