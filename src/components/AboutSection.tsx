import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useRef, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { FLUID_SPRING } from '../lib/motion';
import { SpiritAstrolabe3D } from './SpiritAstrolabe3D';

interface AboutSectionProps {
  theme: 'moonlit' | 'dawn';
}

export function AboutSection({ theme }: AboutSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [scrollPitch, setScrollPitch] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const pitchRange = useTransform(scrollYProgress, [0, 1], [-0.42, 0.42]);

  useMotionValueEvent(pitchRange, 'change', (latest) => {
    setScrollPitch(latest);
  });

  return (
    <section
      id="about"
      ref={sectionRef}
      className="section"
      aria-labelledby="about-heading"
    >
      <div className="shell">
        <div className="about-grid">
          <div className="about-aside">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={FLUID_SPRING}
            >
              <div className="section-kicker">
                <span>II</span>
                <span aria-hidden="true">·</span>
                <span>Chronicle</span>
              </div>
              <h2 id="about-heading" className="section-title">
                About
              </h2>
            </motion.div>

            <motion.div
              className="astrolabe-frame"
              initial={reduced ? false : { opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ ...FLUID_SPRING, duration: 0.7 }}
            >
              <SpiritAstrolabe3D theme={theme} scrollPitch={scrollPitch} />
            </motion.div>
          </div>

          <div className="perspective-stage">
            <div className="about-prose">
              {PROFILE.extendedAbout.map((paragraph, idx) => (
                <motion.p
                  key={idx}
                  initial={reduced ? false : { opacity: 0, y: 20, rotateX: 6 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ ...FLUID_SPRING, delay: idx * 0.08 }}
                  style={{ transformOrigin: 'center bottom' }}
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            <dl className="fact-ledger">
              {PROFILE.ledger.map((row, idx) => (
                <motion.div
                  key={row.label}
                  className="fact-row"
                  initial={reduced ? false : { opacity: 0, y: 14, rotateX: 5 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ ...FLUID_SPRING, delay: 0.06 + idx * 0.045 }}
                >
                  <dt className="fact-label">{row.label}</dt>
                  <dd className="fact-value" style={{ margin: 0 }}>
                    {row.value}
                  </dd>
                </motion.div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
