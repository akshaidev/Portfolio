import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface ContactSectionProps {
  copied: boolean;
  onCopyEmail: () => void;
}

export function ContactSection({ copied, onCopyEmail }: ContactSectionProps) {
  return (
    <footer id="contact" className="contact-section" aria-labelledby="contact-heading">
      <div className="shell">
        <div className="contact-card">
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
              {PROFILE.githubHandle}
              <ArrowUpRight size={15} strokeWidth={1.75} />
            </a>
          </div>
        </div>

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
