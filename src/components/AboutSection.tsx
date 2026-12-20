import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { PROFILE } from '../data/portfolio';
import { SpiritAstrolabe } from './SpiritMotifs';

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const rotate = useTransform(scrollYProgress, [0, 1], [-22, 46]);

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
            <div>
              <div className="section-kicker">
                <span>II</span>
                <span aria-hidden="true">·</span>
                <span>Chronicle</span>
              </div>
              <h2 id="about-heading" className="section-title">
                About
              </h2>
            </div>

            <motion.div
              className="astrolabe-frame"
              style={reduced ? undefined : { rotate }}
            >
              <SpiritAstrolabe />
            </motion.div>
          </div>

          <div>
            <div className="about-prose">
              {PROFILE.extendedAbout.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <dl className="fact-ledger">
              {PROFILE.ledger.map((row) => (
                <div key={row.label} className="fact-row">
                  <dt className="fact-label">{row.label}</dt>
                  <dd className="fact-value" style={{ margin: 0 }}>
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
