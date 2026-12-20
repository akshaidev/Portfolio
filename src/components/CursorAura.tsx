import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

export function CursorAura() {
  const reduced = useReducedMotion();
  const arrowRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [enabled, setEnabled] = useState(false);

  // Soft spring follow solely for the background greenish-pink mist aura
  const auraTargetX = useMotionValue(-300);
  const auraTargetY = useMotionValue(-300);
  const auraX = useSpring(auraTargetX, { stiffness: 95, damping: 22, mass: 0.65 });
  const auraY = useSpring(auraTargetY, { stiffness: 95, damping: 22, mass: 0.65 });

  useEffect(() => {
    if (reduced) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;
    setEnabled(true);

    let activeClassApplied = false;
    let lastHover = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;

      // Pure direct GPU translate3d on the outer wrapper — zero lag, zero scale multiplication
      if (arrowRef.current) {
        arrowRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      auraTargetX.set(e.clientX);
      auraTargetY.set(e.clientY);

      if (!activeClassApplied) {
        activeClassApplied = true;
        document.documentElement.classList.add('has-custom-cursor');
        setVisible(true);
      }

      const target = e.target instanceof Element ? e.target : null;
      const isInteractive = Boolean(
        target?.closest('a, button, [role="button"], [role="tab"], .astrolabe-canvas')
      );
      if (isInteractive !== lastHover) {
        lastHover = isInteractive;
        setHovering(isInteractive);
      }
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => {
      if (activeClassApplied) setVisible(true);
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [auraTargetX, auraTargetY, reduced]);

  if (reduced || !enabled) return null;

  return (
    <>
      {/* Soft velvety greenish-pink trailing spirit mist aura (no expensive blur pass) */}
      <motion.div
        className="cursor-aura"
        style={{ x: auraX, y: auraY, opacity: visible ? 1 : 0 }}
        aria-hidden="true"
      />

      {/* Outer wrapper only translates 1:1; inner SVG scales from its tip */}
      <div
        ref={arrowRef}
        className={`cursor-arrow ${hovering ? 'is-hover' : ''} ${pressed ? 'is-pressed' : ''}`}
        style={{ opacity: visible ? 1 : 0 }}
        aria-hidden="true"
      >
        <svg className="cursor-arrow-svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <defs>
            <linearGradient id="cursor-arrow-grad" x1="2" y1="2" x2="18" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="var(--cursor-green)" />
              <stop offset="100%" stopColor="var(--cursor-pink)" />
            </linearGradient>
          </defs>
          <path
            d="M3.2 2.4L19.6 10.6C20.4 11 20.2 12.2 19.3 12.3L12.1 13.4L8.9 20C8.5 20.8 7.3 20.7 7.1 19.8L2.6 3.5C2.4 2.7 2.8 2.2 3.2 2.4Z"
            fill="url(#cursor-arrow-grad)"
            stroke="var(--cursor-stroke)"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
}
