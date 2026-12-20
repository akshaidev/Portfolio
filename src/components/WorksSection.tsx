import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import {
  CATEGORY_FILTERS,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio';
import { FLUID_SPRING, TACTILE_SPRING } from '../lib/motion';

interface WorksSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function WorksSection({ onSelectProject }: WorksSectionProps) {
  const [filter, setFilter] = useState<ProjectCategory>('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const reduced = useReducedMotion();

  const visibleProjects =
    filter === 'all'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category.includes(filter));

  return (
    <section id="works" className="section" aria-labelledby="works-heading">
      <div className="shell">
        <div className="section-header">
          <div>
            <div className="section-kicker">
              <span>I</span>
              <span aria-hidden="true">·</span>
              <span>Selected Works</span>
            </div>
            <h2 id="works-heading" className="section-title">
              Shipped Systems &amp; Apps
            </h2>
          </div>

          <div
            className="segmented"
            role="tablist"
            aria-label="Filter projects by focus"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const active = filter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(cat.id)}
                  className={`segmented-btn ${active ? 'is-active' : ''}`}
                >
                  {active && (
                    <motion.span
                      layoutId="works-filter-pill"
                      className="segmented-pill"
                      transition={FLUID_SPRING}
                    />
                  )}
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="ledger-list perspective-stage"
          onMouseLeave={() => setHoveredId(null)}
          role="list"
          aria-label="Projects"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {visibleProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                layout
                role="listitem"
                initial={reduced ? false : { opacity: 0, y: 18, rotateX: 6 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ ...TACTILE_SPRING, delay: Math.min(idx * 0.04, 0.16) }}
                style={{ transformOrigin: 'center bottom' }}
                className="ledger-row-wrap"
                onMouseEnter={() => setHoveredId(project.id)}
              >
                {hoveredId === project.id && (
                  <motion.div
                    layoutId="ledger-hover-aura"
                    className="ledger-row-hover"
                    transition={FLUID_SPRING}
                  />
                )}

                <button
                  type="button"
                  className="ledger-row"
                  onClick={() => onSelectProject(project)}
                  aria-label={`Inspect ${project.title}`}
                >
                  <span className="ledger-index">{project.index}</span>

                  <span className="ledger-heading">
                    <span className="ledger-title">{project.title}</span>
                    <span className="ledger-subtitle">{project.subtitle}</span>
                  </span>

                  <p className="ledger-summary">{project.summary}</p>

                  <span className="ledger-meta">
                    <span className="ledger-date">{project.dateLabel}</span>
                    <span className="ledger-arrow" aria-hidden="true">
                      <ArrowUpRight size={15} strokeWidth={1.65} />
                    </span>
                  </span>
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
