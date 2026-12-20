import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { ProjectItem } from '../data/portfolio';
import { projectMomentum, rubberband, SHEET_SPRING, TACTILE_SPRING } from '../lib/motion';
import { GithubIcon, ProjectSigil } from './SpiritMotifs';

interface ProjectSheetProps {
  project: ProjectItem | null;
  totalCount: number;
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

interface Sample {
  pos: number;
  t: number;
}

export function ProjectSheet({
  project,
  totalCount,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}: ProjectSheetProps) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)').matches : false
  );
  const [direction, setDirection] = useState<1 | -1>(1);
  const prevIndexRef = useRef<number>(currentIndex);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion();

  // Subtle 3D tilt for the floating project sigil medallion
  const sigilRawX = useMotionValue(0);
  const sigilRawY = useMotionValue(0);
  const sigilRotateY = useSpring(useTransform(sigilRawX, [-0.5, 0.5], [-12, 12]), {
    stiffness: 200,
    damping: 24,
  });
  const sigilRotateX = useSpring(useTransform(sigilRawY, [-0.5, 0.5], [10, -10]), {
    stiffness: 200,
    damping: 24,
  });
  const glintX = useTransform(sigilRawX, [-0.5, 0.5], ['24%', '76%']);
  const glintY = useTransform(sigilRawY, [-0.5, 0.5], ['20%', '80%']);

  const handleSigilMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    sigilRawX.set((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5);
    sigilRawY.set((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5);
  };

  const handleSigilLeave = () => {
    sigilRawX.set(0);
    sigilRawY.set(0);
  };

  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startPos: number;
    dimension: number;
    samples: Sample[];
  } | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (project) {
      if (!triggerRef.current) {
        triggerRef.current = document.activeElement as HTMLElement | null;
      }
      dragX.set(0);
      dragY.set(0);
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      panelRef.current?.focus({ preventScroll: true });

      return () => {
        document.body.style.overflow = prevOverflow;
      };
    } else if (triggerRef.current) {
      triggerRef.current.focus({ preventScroll: true });
      triggerRef.current = null;
    }
  }, [project, dragX, dragY]);

  useEffect(() => {
    if (currentIndex !== prevIndexRef.current) {
      setDirection(currentIndex > prevIndexRef.current ? 1 : -1);
      prevIndexRef.current = currentIndex;
    }
  }, [currentIndex]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setDirection(1);
        onNext();
      } else if (e.key === 'ArrowLeft') {
        setDirection(-1);
        onPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose, onNext, onPrev]);

  const handleDragStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!panelRef.current) return;
    const rect = panelRef.current.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pos = isMobile ? e.clientY : e.clientX;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startPos: pos,
      dimension: isMobile ? rect.height : rect.width,
      samples: [{ pos, t: performance.now() }],
    };
  };

  const handleDragMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state || !state.active || state.pointerId !== e.pointerId) return;
    const pos = isMobile ? e.clientY : e.clientX;
    const rawDelta = pos - state.startPos;

    // Progressive rubber-banding when dragging past the resting edge (negative delta)
    const offset =
      rawDelta < 0 ? -rubberband(-rawDelta, state.dimension, 0.55) : rawDelta;

    if (isMobile) {
      dragY.set(offset);
    } else {
      dragX.set(offset);
    }

    const now = performance.now();
    state.samples.push({ pos, t: now });
    if (state.samples.length > 6) state.samples.shift();
  };

  const handleDragEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state || !state.active || state.pointerId !== e.pointerId) return;
    state.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }

    const first = state.samples[0];
    const last = state.samples[state.samples.length - 1];
    const dt = Math.max((last.t - first.t) / 1000, 0.016);
    const velocity = (last.pos - first.pos) / dt; // px/s

    const mv = isMobile ? dragY : dragX;
    const current = mv.get();
    const projected = current + projectMomentum(velocity, 0.996);
    const shouldDismiss =
      current > state.dimension * 0.34 || projected > state.dimension * 0.52;

    if (shouldDismiss) {
      animate(mv, state.dimension + 40, {
        ...SHEET_SPRING,
        bounce: 0,
        velocity,
        onComplete: onClose,
      });
    } else {
      animate(mv, 0, {
        ...SHEET_SPRING,
        velocity,
      });
    }
  };

  const enterOffset = isMobile ? { y: '100%', x: 0 } : { x: '100%', y: 0 };

  return (
    <AnimatePresence>
      {project && (
        <>
          <motion.div
            key="sheet-backdrop"
            className="sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            key="sheet-panel"
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-project-title"
            className="sheet-panel"
            initial={enterOffset}
            animate={{ x: 0, y: 0 }}
            exit={enterOffset}
            transition={{ type: 'spring', bounce: 0, duration: 0.42 }}
            style={isMobile ? { y: dragY } : { x: dragX }}
          >
            {/* Mobile drag handle with 1:1 pointer-capture tracking */}
            <div
              className="sheet-grab-bar"
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
              onPointerCancel={handleDragEnd}
              aria-hidden="true"
            >
              <span className="sheet-grab-pill" />
            </div>

            <div className="sheet-topbar">
              <span className="sheet-counter">
                Entry {String(currentIndex + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
              </span>
              <div className="sheet-topbar-actions">
                <button
                  type="button"
                  className="sheet-icon-btn"
                  onClick={() => {
                    setDirection(-1);
                    onPrev();
                  }}
                  aria-label="Previous project"
                >
                  <ChevronLeft size={16} strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  className="sheet-icon-btn"
                  onClick={() => {
                    setDirection(1);
                    onNext();
                  }}
                  aria-label="Next project"
                >
                  <ChevronRight size={16} strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  className="sheet-icon-btn"
                  onClick={onClose}
                  aria-label="Close project details"
                >
                  <X size={16} strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div className="sheet-scroll">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, x: direction * 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -18 }}
                  transition={TACTILE_SPRING}
                >
                  <div
                    className="sheet-sigil-stage"
                    onPointerMove={handleSigilMove}
                    onPointerLeave={handleSigilLeave}
                  >
                    <motion.div
                      className="sheet-sigil-tilt"
                      style={
                        reducedMotion
                          ? undefined
                          : { rotateX: sigilRotateX, rotateY: sigilRotateY }
                      }
                    >
                      <motion.div
                        className="sheet-sigil-glint"
                        style={{ left: glintX, top: glintY }}
                        aria-hidden="true"
                      />
                      <div className="sheet-sigil-float">
                        <ProjectSigil kind={project.sigil} />
                      </div>
                    </motion.div>
                  </div>

                  <div className="sheet-meta-line">
                    <span>{project.categoryLabel}</span>
                    {project.dateLabel && project.dateLabel !== project.categoryLabel && (
                      <>
                        <span className="sheet-meta-sep" aria-hidden="true">
                          ·
                        </span>
                        <span className="sheet-meta-date">{project.dateLabel}</span>
                      </>
                    )}
                  </div>

                  <h2 id="sheet-project-title" className="sheet-title">
                    {project.title}
                  </h2>
                  <p className="sheet-subtitle">{project.subtitle}</p>
                  <p className="sheet-desc">{project.description}</p>

                  <h3 className="sheet-subhead">Key Capabilities</h3>
                  <ul className="sheet-highlights">
                    {project.highlights.map((item) => (
                      <li key={item}>
                        <span className="sheet-highlight-dot" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <h3 className="sheet-subhead">Built With</h3>
                  <ul className="sheet-tags">
                    {project.stack.map((tech) => (
                      <li key={tech} className="stack-token">
                        {tech}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="sheet-footer">
              <a
                href={project.liveUrl ?? project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sheet-link-label"
                title={project.liveLabel ?? project.repoLabel}
              >
                {project.liveLabel ?? project.repoLabel}
              </a>

              <div className="sheet-footer-actions">
                {project.liveUrl && project.repoUrl ? (
                  project.primaryAction === 'repo' ? (
                    <>
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost"
                      >
                        Live Site
                        <ArrowUpRight size={15} strokeWidth={1.75} />
                      </a>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary"
                      >
                        <GithubIcon size={15} />
                        View on GitHub
                        <ArrowUpRight size={15} strokeWidth={1.8} />
                      </a>
                    </>
                  ) : (
                    <>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost"
                      >
                        <GithubIcon size={15} />
                        View on GitHub
                        <ArrowUpRight size={15} strokeWidth={1.75} />
                      </a>
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary"
                      >
                        Open Live Site
                        <ArrowUpRight size={15} strokeWidth={1.8} />
                      </a>
                    </>
                  )
                ) : project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Open Live Site
                    <ArrowUpRight size={15} strokeWidth={1.8} />
                  </a>
                ) : project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    <GithubIcon size={15} />
                    View on GitHub
                    <ArrowUpRight size={15} strokeWidth={1.8} />
                  </a>
                ) : null}
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
