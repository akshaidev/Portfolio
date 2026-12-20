import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

const LEFT_EYE = { cx: 397.5, cy: 240.5, rx: 10.6, ry: 10.1 };
const RIGHT_EYE = { cx: 465.5, cy: 240.5, rx: 10.6, ry: 10.1 };

const MAX_OFFSET_X = 6.2;
const MAX_OFFSET_Y = 2.6;

function EyeIris({
  cx,
  cy,
  rx,
  ry,
  gradId,
  rimGradId,
  side,
}: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  gradId: string;
  rimGradId: string;
  side: 'left' | 'right';
}) {
  const mainGlintX = side === 'left' ? cx - rx * 0.42 : cx - rx * 0.4;
  const rimGlintX = side === 'left' ? cx + rx * 0.48 : cx + rx * 0.48;

  return (
    <g>
      <ellipse cx={cx} cy={cy} rx={rx + 0.75} ry={ry + 0.75} fill="#280b10" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${gradId})`} />
      <ellipse
        cx={cx}
        cy={cy + ry * 0.46}
        rx={rx * 0.72}
        ry={ry * 0.34}
        fill={`url(#${rimGradId})`}
        opacity="0.92"
      />
      <ellipse cx={cx} cy={cy - ry * 0.14} rx={rx * 0.78} ry={ry * 0.62} fill="#3d1018" opacity="0.48" />
      <ellipse cx={cx} cy={cy + 0.2} rx={rx * 0.36} ry={ry * 0.39} fill="#2a0b12" />
      <circle cx={cx} cy={cy + 0.1} r="1.75" fill="#d98a92" opacity="0.58" />
      <ellipse cx={mainGlintX} cy={cy - 0.6} rx="2.05" ry="2.25" fill="#ffffff" />
      <ellipse cx={cx - 1.9} cy={cy - 6.1} rx="1.65" ry="1.15" fill="#fae9f0" opacity="0.72" />
      <ellipse cx={cx + 2.6} cy={cy - 5.9} rx="1.4" ry="1.05" fill="#fae9f0" opacity="0.62" />
      <circle cx={rimGlintX} cy={cy + 1.6} r="1.25" fill="#ffffff" opacity="0.95" />
    </g>
  );
}

interface SpiritCompanionProps {
  theme: 'moonlit' | 'dawn';
  mode: 'scroll-rail' | 'hero';
  sheetOpen?: boolean;
}

export function SpiritCompanion({ theme, mode, sheetOpen = false }: SpiritCompanionProps) {
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const leftIrisRef = useRef<SVGGElement>(null);
  const rightIrisRef = useRef<SVGGElement>(null);
  const [blinking, setBlinking] = useState(false);

  // Scroll-driven vertical journey down the right side of the page (top -> bottom)
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.55,
  });
  const scrollVel = useVelocity(scrollYProgress);
  const smoothVel = useSpring(scrollVel, { stiffness: 120, damping: 24 });

  // Scale gracefully from Hero centerpiece (1.0) down to poised right-rail guide (0.58)
  const railScale = useTransform(smoothProgress, [0, 0.18, 1], [1, 0.6, 0.6]);
  // Travel smoothly from top of Hero down to bottom edge above footer
  const railY = useTransform(smoothProgress, [0, 0.18, 1], ['13vh', '20vh', '52vh']);
  // Subtle buoyant lean while scrolling down or back up
  const railLean = useTransform(smoothVel, [-1.5, 0, 1.5], [2.4, 0, -2.4]);

  // Subtle 3D body sway tracking mouse across viewport
  const swayX = useMotionValue(0);
  const swayY = useMotionValue(0);
  const smoothSwayX = useSpring(swayX, { stiffness: 90, damping: 22, mass: 0.8 });
  const smoothSwayY = useSpring(swayY, { stiffness: 90, damping: 22, mass: 0.8 });
  const tiltY = useTransform(smoothSwayX, [-1, 1], [-5.5, 5.5]);
  const tiltX = useTransform(smoothSwayY, [-1, 1], [3, -3]);
  const shiftX = useTransform(smoothSwayX, [-1, 1], [-10, 10]);

  // Natural automatic blinking every 3.8s - 6.8s
  useEffect(() => {
    if (reduced) return;
    let blinkTimer: number;
    let openTimer: number;

    const scheduleBlink = () => {
      const delay = 3800 + Math.random() * 3000;
      blinkTimer = window.setTimeout(() => {
        setBlinking(true);
        openTimer = window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 145);
      }, delay);
    };

    scheduleBlink();
    return () => {
      window.clearTimeout(blinkTimer);
      window.clearTimeout(openTimer);
    };
  }, [reduced]);

  // Zero-re-render 60fps spring-interpolated eye tracking directly via SVG transform refs
  useEffect(() => {
    let targetLx = 0;
    let targetLy = 0;
    let targetRx = 0;
    let targetRy = 0;

    let curLx = 0;
    let curLy = 0;
    let curRx = 0;
    let curRy = 0;

    const computeEyeOffset = (eyeX: number, eyeY: number, px: number, py: number) => {
      const svg = svgRef.current;
      if (!svg) return { dx: 0, dy: 0 };
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return { dx: 0, dy: 0 };

      const screenEyeX = rect.left + (eyeX / 864) * rect.width;
      const screenEyeY = rect.top + (eyeY / 1152) * rect.height;

      const vx = px - screenEyeX;
      const vy = py - screenEyeY;
      const dist = Math.hypot(vx, vy);
      if (dist < 1) return { dx: 0, dy: 0 };

      const strength = Math.tanh(dist / 240);
      return {
        dx: (vx / dist) * strength * MAX_OFFSET_X,
        dy: (vy / dist) * strength * MAX_OFFSET_Y,
      };
    };

    let lastClientX = -1;
    let lastClientY = -1;

    const updateTargets = (px: number, py: number) => {
      const l = computeEyeOffset(LEFT_EYE.cx, LEFT_EYE.cy, px, py);
      const r = computeEyeOffset(RIGHT_EYE.cx, RIGHT_EYE.cy, px, py);
      targetLx = l.dx;
      targetLy = l.dy;
      targetRx = r.dx;
      targetRy = r.dy;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduced) return;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      updateTargets(e.clientX, e.clientY);

      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      swayX.set(nx);
      swayY.set(ny);
    };

    // Recompute gaze target as she glides vertically on scroll
    const onScroll = () => {
      if (reduced || lastClientX < 0) return;
      updateTargets(lastClientX, lastClientY);
    };

    const onPointerLeave = () => {
      targetLx = 0;
      targetLy = 0;
      targetRx = 0;
      targetRy = 0;
      swayX.set(0);
      swayY.set(0);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    let rafId = 0;
    let prev = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      const k = Math.min(1, dt * 13);

      curLx += (targetLx - curLx) * k;
      curLy += (targetLy - curLy) * k;
      curRx += (targetRx - curRx) * k;
      curRy += (targetRy - curRy) * k;

      if (leftIrisRef.current) {
        leftIrisRef.current.setAttribute(
          'transform',
          `translate(${curLx.toFixed(2)} ${curLy.toFixed(2)})`
        );
      }
      if (rightIrisRef.current) {
        rightIrisRef.current.setAttribute(
          'transform',
          `translate(${curRx.toFixed(2)} ${curRy.toFixed(2)})`
        );
      }

      rafId = requestAnimationFrame(tick);
    };

    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, [reduced, swayX, swayY]);

  const handleClick = () => {
    if (reduced) return;
    setBlinking(true);
    window.setTimeout(() => setBlinking(false), 150);
  };

  const innerContent = (
    <div className="spirit-companion-anchor" aria-hidden="true">
      <div className={`spirit-halo ${theme === 'dawn' ? 'is-dawn' : ''}`} />
      <div className="spirit-levitate-wrap">
        <motion.div
          className="spirit-float-wrap"
          style={
            reduced
              ? undefined
              : {
                  x: shiftX,
                  rotateY: tiltY,
                  rotateX: tiltX,
                  rotate: mode === 'scroll-rail' ? railLean : 0,
                  transformPerspective: 1100,
                }
          }
          onClick={handleClick}
        >
          <svg
            ref={svgRef}
            viewBox="0 0 864 1152"
            className="spirit-svg"
            role="presentation"
          >
            <defs>
              <clipPath id={`spirit-left-eye-clip-${mode}`}>
                <path d="M383 233 Q395 228.5 409 232.5 Q412.5 238 411.5 245 Q408.5 250.5 397.5 251 Q386 251 384 247.5 Q382.5 240.5 383 233 Z" />
              </clipPath>
              <clipPath id={`spirit-right-eye-clip-${mode}`}>
                <path d="M451 236.5 Q454.5 232.5 466.5 229 Q477.5 230 479.5 234 Q480.5 243 477.5 249.5 Q470 251 460 251 Q453.5 249 451.5 244 Q450.5 240 451 236.5 Z" />
              </clipPath>

              <linearGradient id={`spirit-iris-grad-${mode}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3c1118" />
                <stop offset="32%" stopColor="#6c202a" />
                <stop offset="68%" stopColor="#b94852" />
                <stop offset="100%" stopColor="#f29a8c" />
              </linearGradient>

              <linearGradient id={`spirit-iris-rim-${mode}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e86f72" stopOpacity="0.2" />
                <stop offset="60%" stopColor="#f6b29a" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ffe1cf" stopOpacity="0.95" />
              </linearGradient>

              <linearGradient id={`spirit-lid-shadow-${mode}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#261018" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#261018" stopOpacity="0" />
              </linearGradient>

              <linearGradient id={`spirit-bottom-fade-${mode}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="82%" stopColor="white" stopOpacity="1" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </linearGradient>

              <mask id={`spirit-fade-mask-${mode}`}>
                <rect x="0" y="0" width="864" height="1152" fill={`url(#spirit-bottom-fade-${mode})`} />
              </mask>
            </defs>

            <g mask={`url(#spirit-fade-mask-${mode})`}>
              <image
                href="/spirit-base.webp"
                x="0"
                y="0"
                width="864"
                height="1152"
                preserveAspectRatio="xMidYMid meet"
              />

              <g clipPath={`url(#spirit-left-eye-clip-${mode})`}>
                <g ref={leftIrisRef} transform="translate(0 0)">
                  <EyeIris
                    {...LEFT_EYE}
                    gradId={`spirit-iris-grad-${mode}`}
                    rimGradId={`spirit-iris-rim-${mode}`}
                    side="left"
                  />
                </g>
                <rect x="381" y="228" width="33" height="6.5" fill={`url(#spirit-lid-shadow-${mode})`} />
                <g
                  style={{
                    transformOrigin: '397.5px 228px',
                    transform: blinking ? 'scaleY(1)' : 'scaleY(0)',
                    transition: 'transform 85ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <rect x="381" y="228" width="33" height="24" fill="#feedd8" />
                  <path
                    d="M383 247 Q397.5 251 411 247"
                    stroke="#281216"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              </g>

              <g clipPath={`url(#spirit-right-eye-clip-${mode})`}>
                <g ref={rightIrisRef} transform="translate(0 0)">
                  <EyeIris
                    {...RIGHT_EYE}
                    gradId={`spirit-iris-grad-${mode}`}
                    rimGradId={`spirit-iris-rim-${mode}`}
                    side="right"
                  />
                </g>
                <rect x="449" y="228" width="33" height="6.5" fill={`url(#spirit-lid-shadow-${mode})`} />
                <g
                  style={{
                    transformOrigin: '465.5px 228px',
                    transform: blinking ? 'scaleY(1)' : 'scaleY(0)',
                    transition: 'transform 85ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  <rect x="449" y="228" width="33" height="24" fill="#feedd8" />
                  <path
                    d="M452 247 Q465.5 251 479 247"
                    stroke="#281216"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              </g>
            </g>
          </svg>
        </motion.div>
      </div>
    </div>
  );

  if (mode === 'scroll-rail') {
    return (
      <motion.div
        className={`spirit-scroll-rail ${sheetOpen ? 'is-dimmed' : ''}`}
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: sheetOpen ? 0.08 : 1 }}
        transition={{ opacity: { duration: 0.45 } }}
        style={
          reduced
            ? { y: '13vh', scale: 1 }
            : { y: railY, scale: railScale }
        }
        aria-hidden="true"
      >
        {innerContent}
      </motion.div>
    );
  }

  return innerContent;
}
