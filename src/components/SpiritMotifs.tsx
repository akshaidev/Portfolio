import type { ProjectItem } from '../data/portfolio';

export function SpiritCrest({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2.75L14.55 9.45L21.25 12L14.55 14.55L12 21.25L9.45 14.55L2.75 12L9.45 9.45L12 2.75Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function SpiritRule() {
  return (
    <div className="shell">
      <div className="spirit-rule" aria-hidden="true">
        <svg viewBox="0 0 1080 28" fill="none" preserveAspectRatio="none">
          <defs>
            <linearGradient id="spirit-rule-grad" x1="0" y1="0" x2="1080" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="28%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="50%" stopColor="currentColor" stopOpacity="0.52" />
              <stop offset="72%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M0 14C180 14 280 8 420 14C500 17.5 524 14 540 14C556 14 580 10.5 660 14C800 20 900 14 1080 14"
            stroke="url(#spirit-rule-grad)"
            strokeWidth="1"
          />
          <path
            d="M540 8.5L542.1 12.1L545.5 14L542.1 15.9L540 19.5L537.9 15.9L534.5 14L537.9 12.1L540 8.5Z"
            fill="currentColor"
            fillOpacity="0.7"
          />
        </svg>
      </div>
    </div>
  );
}

export function SpiritAstrolabe() {
  return (
    <svg viewBox="0 0 200 200" fill="none" width="100%" height="100%" aria-hidden="true">
      <circle cx="100" cy="100" r="88" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.8" />
      <circle
        cx="100"
        cy="100"
        r="74"
        stroke="currentColor"
        strokeOpacity="0.32"
        strokeWidth="0.75"
        strokeDasharray="2 7"
      />
      <ellipse
        cx="100"
        cy="100"
        rx="88"
        ry="34"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="0.8"
        transform="rotate(-24 100 100)"
      />
      <ellipse
        cx="100"
        cy="100"
        rx="88"
        ry="34"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="0.8"
        transform="rotate(36 100 100)"
      />
      <circle cx="100" cy="100" r="24" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.9" />
      <path
        d="M100 72L104 96L128 100L104 104L100 128L96 104L72 100L96 96L100 72Z"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      <circle cx="100" cy="12" r="2" fill="currentColor" fillOpacity="0.65" />
      <circle cx="174" cy="100" r="1.5" fill="currentColor" fillOpacity="0.45" />
      <circle cx="100" cy="100" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function ProjectSigil({ kind }: { kind: ProjectItem['sigil'] }) {
  switch (kind) {
    case 'voidd':
      return (
        <svg width="112" height="112" viewBox="0 0 112 112" fill="none" aria-hidden="true">
          <circle cx="56" cy="56" r="46" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.9" />
          <circle cx="56" cy="56" r="32" stroke="currentColor" strokeOpacity="0.38" strokeWidth="0.9" />
          <circle cx="56" cy="56" r="18" stroke="currentColor" strokeOpacity="0.58" strokeWidth="1" />
          <line x1="56" y1="56" x2="88.5" y2="23.5" stroke="currentColor" strokeOpacity="0.72" strokeWidth="1" />
          <circle cx="78" cy="34" r="2.5" fill="currentColor" />
          <circle cx="34" cy="70" r="1.75" fill="currentColor" fillOpacity="0.5" />
          <circle cx="56" cy="56" r="2" fill="currentColor" />
        </svg>
      );
    case 'pihu':
      return (
        <svg width="112" height="112" viewBox="0 0 112 112" fill="none" aria-hidden="true">
          <path
            d="M56 16C74 34 88 49 88 66C88 83.67 73.67 98 56 98C38.33 98 24 83.67 24 66C24 49 38 34 56 16Z"
            stroke="currentColor"
            strokeOpacity="0.34"
            strokeWidth="0.95"
          />
          <circle cx="56" cy="65" r="20" stroke="currentColor" strokeOpacity="0.48" strokeWidth="0.9" />
          <circle cx="56" cy="65" r="10" stroke="currentColor" strokeOpacity="0.65" strokeWidth="0.9" />
          <circle cx="56" cy="65" r="2.5" fill="currentColor" />
          <path
            d="M56 26L58 31L63 33L58 35L56 40L54 35L49 33L54 31L56 26Z"
            fill="currentColor"
            fillOpacity="0.65"
          />
        </svg>
      );
    case 'licensing':
      return (
        <svg width="112" height="112" viewBox="0 0 112 112" fill="none" aria-hidden="true">
          <polygon
            points="56,14 92,35 92,77 56,98 20,77 20,35"
            stroke="currentColor"
            strokeOpacity="0.3"
            strokeWidth="0.9"
          />
          <polygon
            points="56,28 80,42 80,70 56,84 32,70 32,42"
            stroke="currentColor"
            strokeOpacity="0.52"
            strokeWidth="0.9"
          />
          <circle cx="56" cy="52" r="9" stroke="currentColor" strokeOpacity="0.78" strokeWidth="1.05" />
          <path d="M56 61V73M56 67H62" stroke="currentColor" strokeOpacity="0.78" strokeWidth="1.05" strokeLinecap="round" />
        </svg>
      );
    case 'jujutsu':
      return (
        <svg width="112" height="112" viewBox="0 0 112 112" fill="none" aria-hidden="true">
          <circle cx="56" cy="56" r="44" stroke="currentColor" strokeOpacity="0.22" strokeWidth="0.9" strokeDasharray="3 6" />
          <path
            d="M36 28H76C76 44 64 52 56 56C48 52 36 44 36 28Z"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <path
            d="M36 84H76C76 68 64 60 56 56C48 60 36 68 36 84Z"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <circle cx="56" cy="72" r="2.2" fill="currentColor" />
          <circle cx="56" cy="40" r="1.5" fill="currentColor" fillOpacity="0.5" />
        </svg>
      );
    case 'luna':
      return (
        <svg width="112" height="112" viewBox="0 0 112 112" fill="none" aria-hidden="true">
          <circle cx="56" cy="56" r="44" stroke="currentColor" strokeOpacity="0.18" strokeWidth="0.85" />
          <circle cx="56" cy="56" r="34" stroke="currentColor" strokeOpacity="0.28" strokeWidth="0.85" />
          <path
            d="M66 34C56.8 34.9 49.5 42.7 49.5 52.2C49.5 62.3 57.7 70.5 67.8 70.5C69.7 70.5 71.5 70.2 73.2 69.7C69.5 74.9 63.3 78.2 56.3 78.2C44.9 78.2 35.6 68.9 35.6 57.5C35.6 46.1 44.9 36.8 56.3 36.8C59.8 36.8 63.1 37.7 66 34Z"
            stroke="currentColor"
            strokeOpacity="0.72"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <circle cx="71" cy="42" r="1.8" fill="currentColor" />
        </svg>
      );
  }
}
