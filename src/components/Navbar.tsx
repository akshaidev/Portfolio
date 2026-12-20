import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SpiritCrest } from './SpiritMotifs';
import { FLUID_SPRING } from '../lib/motion';

const NAV_ITEMS = [
  { id: 'works', label: 'Works' },
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Stack' },
  { id: 'contact', label: 'Contact' },
] as const;

interface NavbarProps {
  theme: 'moonlit' | 'dawn';
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);
      if (y < 240) {
        setActiveId(null);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 240) {
          setActiveId(null);
          return;
        }
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -50% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div className={`nav-edge-scrim ${scrolled ? 'is-visible' : ''}`} aria-hidden="true" />
      <header className="nav-wrap">
        <nav className="nav-pill" aria-label="Primary navigation">
          <a href="#top" className="nav-brand" aria-label="Nihar Akshai Bandi — top">
            <SpiritCrest size={16} />
            <span className="nav-brand-text">Akshai</span>
          </a>

          <div className="nav-links" role="list">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  className={`nav-link ${isActive ? 'is-active' : ''}`}
                  aria-current={isActive ? 'location' : undefined}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="nav-link-indicator"
                      transition={FLUID_SPRING}
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
          </div>

          <span className="nav-divider" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleTheme}
            className="theme-toggle"
            aria-label={theme === 'moonlit' ? 'Switch to Dawn light theme' : 'Switch to Moonlit dark theme'}
            title={theme === 'moonlit' ? 'Dawn mode' : 'Moonlit mode'}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ opacity: 0, scale: 0.72, rotate: -18 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.72, rotate: 18 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                style={{ display: 'inline-flex' }}
              >
                {theme === 'moonlit' ? <Sun size={15} strokeWidth={1.75} /> : <Moon size={15} strokeWidth={1.75} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </nav>
      </header>
    </>
  );
}
