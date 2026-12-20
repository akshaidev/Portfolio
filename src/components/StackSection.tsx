import { motion, useReducedMotion } from 'framer-motion';
import { SKILL_GROUPS } from '../data/portfolio';
import { FLUID_SPRING } from '../lib/motion';

export function StackSection() {
  const reduced = useReducedMotion();

  return (
    <section id="stack" className="section" aria-labelledby="stack-heading">
      <div className="shell">
        <div className="section-header">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={FLUID_SPRING}
          >
            <div className="section-kicker">
              <span>III</span>
              <span aria-hidden="true">·</span>
              <span>Disciplines</span>
            </div>
            <h2 id="stack-heading" className="section-title">
              Skills &amp; Technologies
            </h2>
          </motion.div>
        </div>

        <div className="stack-list perspective-stage">
          {SKILL_GROUPS.map((group, idx) => (
            <motion.div
              key={group.id}
              className="stack-row"
              initial={reduced ? false : { opacity: 0, y: 16, rotateX: 5 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ ...FLUID_SPRING, delay: Math.min(idx * 0.05, 0.2) }}
              style={{ transformOrigin: 'center bottom' }}
            >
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
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
