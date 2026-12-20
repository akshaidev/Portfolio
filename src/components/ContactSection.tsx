import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { FLUID_SPRING } from '../lib/motion';
import { GithubIcon } from './SpiritMotifs';

interface ContactSectionProps {
  copied: boolean;
  onCopyEmail: () => void;
}

export function ContactSection({ copied, onCopyEmail }: ContactSectionProps) {
  const reduced = useReducedMotion();

  return (
    <footer id="contact" className="contact-section" aria-labelledby="contact-heading">
      <div className="shell perspective-stage">
        <motion.div
          className="contact-card"
          initial={reduced ? false : { opacity: 0, y: 20, rotateX: 5 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={FLUID_SPRING}
          style={{ transformOrigin: 'center bottom' }}
        >
          <div className="section-kicker">
            <span>IV</span>
            <span aria-hidden="true">·</span>
            <span>Correspondence</span>
          </div>
          <h2 id="contact-heading" className="section-title">
            Get in touch
          </h2>
          <p className="contact-lead">
            Available for software engineering internships, backend and infrastructure
            projects, and conversations about practical systems.
          </p>

          <div className="contact-email-row">
            <a href={`mailto:${PROFILE.email}`} className="contact-email-link">
              {PROFILE.email}
            </a>
          </div>

          <div className="contact-links">
            <button type="button" onClick={onCopyEmail} className="btn-primary">
              {copied ? (
                <>
                  <Check size={15} strokeWidth={2} />
                  Copied address
                </>
              ) : (
                <>
                  <Copy size={15} strokeWidth={1.75} />
                  Copy email
                </>
              )}
            </button>

            <a href={`mailto:${PROFILE.email}`} className="btn-ghost">
              <Mail size={15} strokeWidth={1.75} />
              Write an email
            </a>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-inline"
            >
              <GithubIcon size={15} />
              {PROFILE.githubHandle}
              <ArrowUpRight size={15} strokeWidth={1.75} />
            </a>
          </div>
        </motion.div>

        <div className="footer">
          <div className="footer-left">
            <span>© 2026 {PROFILE.name}</span>
            <span aria-hidden="true">·</span>
            <span>{PROFILE.location}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
