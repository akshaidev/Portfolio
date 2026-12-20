import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDown, ArrowUpRight, Check } from 'lucide-react';
import { useCallback, useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CursorAura } from './components/CursorAura';
import { Navbar } from './components/Navbar';
import { ProjectSheet } from './components/ProjectSheet';
import { SpiritCompanion } from './components/SpiritCompanion';
import { GithubIcon, SpiritCrest, SpiritRule } from './components/SpiritMotifs';
import { SpiritMotes } from './components/SpiritMotes';
import { StackSection } from './components/StackSection';
import { WorksSection } from './components/WorksSection';
import { PROFILE, PROJECTS, type ProjectItem } from './data/portfolio';
import { FLUID_SPRING } from './lib/motion';

type Theme = 'moonlit' | 'dawn';

function readInitialTheme(): Theme {
  if (typeof document === 'undefined') return 'moonlit';
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'dawn' ? 'dawn' : 'moonlit';
}

export function App() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1120px)').matches : true
  );
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1120px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Subtle 3D hero pointer depth parallax
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.6 });
  const plateX = useTransform(smoothX, [-1, 1], [-18, 18]);
  const plateY = useTransform(smoothY, [-1, 1], [-10, 10]);

  const handleHeroPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (reducedMotion || e.pointerType !== 'mouse') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      pointerX.set(nx);
      pointerY.set(ny);
    },
    [pointerX, pointerY, reducedMotion]
  );

  const handleHeroPointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const selectedIndex = selectedProjectId
    ? PROJECTS.findIndex((p) => p.id === selectedProjectId)
    : -1;
  const selectedProject: ProjectItem | null =
    selectedIndex >= 0 ? PROJECTS[selectedIndex] : null;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('spirit-theme', theme);
    } catch {
      // Ignore storage errors in private browsing
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'moonlit' ? 'dawn' : 'moonlit'));
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      showToast(`Copied ${PROFILE.email}`);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast(PROFILE.email);
    }
  }, [showToast]);

  const handleSelectProject = useCallback((project: ProjectItem) => {
    setSelectedProjectId(project.id);
  }, []);

  const handlePrevProject = useCallback(() => {
    if (selectedIndex < 0) return;
    const nextIdx = (selectedIndex - 1 + PROJECTS.length) % PROJECTS.length;
    setSelectedProjectId(PROJECTS[nextIdx].id);
  }, [selectedIndex]);

  const handleNextProject = useCallback(() => {
    if (selectedIndex < 0) return;
    const nextIdx = (selectedIndex + 1) % PROJECTS.length;
    setSelectedProjectId(PROJECTS[nextIdx].id);
  }, [selectedIndex]);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <CursorAura />

      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      {/* Background stage gently pushes back when a modal chronicle sheet opens */}
      <motion.div
        className="app-stage"
        animate={
          selectedProject && !reducedMotion
            ? { scale: 0.985, opacity: 0.86 }
            : { scale: 1, opacity: 1 }
        }
        transition={FLUID_SPRING}
        aria-hidden={selectedProject ? true : undefined}
      >
        <main id="main-content">
          {/* Hero */}
          <section
            id="top"
            className="hero"
            aria-label="Introduction"
            onPointerMove={handleHeroPointerMove}
            onPointerLeave={handleHeroPointerLeave}
          >
            <motion.div
              className="hero-backdrop"
              aria-hidden="true"
              style={reducedMotion ? undefined : { x: plateX, y: plateY, scale: 1.03 }}
            >
              <div className="hero-aura" />
              <img
                src="/hero-moonlit.jpg"
                alt=""
                className={`hero-plate ${theme === 'moonlit' ? 'is-current' : ''}`}
                loading="eager"
                decoding="async"
              />
              <img
                src="/hero-dawn.jpg"
                alt=""
                className={`hero-plate ${theme === 'dawn' ? 'is-current' : ''}`}
                loading="eager"
                decoding="async"
              />
              <div className="hero-vignette" />
              <SpiritMotes theme={theme} />
            </motion.div>

            <div className="shell hero-shell">
              <div className="hero-grid">
                <div className="hero-inner">
                  <motion.div
                    className="hero-eyebrow"
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...FLUID_SPRING, delay: 0.04 }}
                  >
                    <SpiritCrest size={13} />
                    <span>Bengaluru, India</span>
                  </motion.div>

                  <motion.h1
                    className="hero-title"
                    initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...FLUID_SPRING, delay: 0.1 }}
                  >
                    {PROFILE.name}
                    <span className="hero-pronoun"> (MALE)</span>
                  </motion.h1>

                  <motion.p
                    className="hero-role"
                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...FLUID_SPRING, delay: 0.16 }}
                  >
                    {PROFILE.role}, {PROFILE.institution}
                  </motion.p>

                  <motion.p
                    className="hero-bio"
                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...FLUID_SPRING, delay: 0.22 }}
                  >
                    {PROFILE.heroBio}
                  </motion.p>

                  <motion.div
                    className="hero-actions"
                    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...FLUID_SPRING, delay: 0.28 }}
                  >
                    <a href="#works" className="btn-primary">
                      Selected Works
                      <ArrowDown size={15} strokeWidth={1.8} />
                    </a>
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost"
                    >
                      <GithubIcon size={15} />
                      GitHub
                      <ArrowUpRight size={15} strokeWidth={1.75} />
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="btn-inline"
                    >
                      {copied ? 'Email copied' : PROFILE.email}
                    </button>
                  </motion.div>
                </div>

                {!isDesktop && (
                  <motion.div
                    className="hero-spirit-col"
                    initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ ...FLUID_SPRING, duration: 0.75, delay: 0.12 }}
                  >
                    <SpiritCompanion theme={theme} mode="hero" />
                  </motion.div>
                )}
              </div>
            </div>
          </section>

          <SpiritRule />
          <WorksSection onSelectProject={handleSelectProject} />
          <SpiritRule />
          <AboutSection theme={theme} />
          <SpiritRule />
          <StackSection />
        </main>

        <ContactSection copied={copied} onCopyEmail={handleCopyEmail} />
      </motion.div>

      {/* Desktop scroll-traveling spirit companion along the dedicated right corridor */}
      {isDesktop && (
        <SpiritCompanion
          theme={theme}
          mode="scroll-rail"
          sheetOpen={Boolean(selectedProject)}
        />
      )}

      <ProjectSheet
        project={selectedProject}
        totalCount={PROJECTS.length}
        currentIndex={selectedIndex >= 0 ? selectedIndex : 0}
        onClose={() => setSelectedProjectId(null)}
        onPrev={handlePrevProject}
        onNext={handleNextProject}
      />

      {/* Accessible live region + visual causal toast */}
      <div className="sr-only" role="status" aria-live="polite">
        {toastMsg ?? ''}
      </div>

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            key="copy-toast"
            className="toast"
            initial={{ opacity: 0, y: 16, x: '-50%', scale: 0.96 }}
            animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
            exit={{ opacity: 0, y: 10, x: '-50%', scale: 0.96 }}
            transition={FLUID_SPRING}
            aria-hidden="true"
          >
            <Check size={14} strokeWidth={2.2} style={{ color: 'var(--accent)' }} />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
