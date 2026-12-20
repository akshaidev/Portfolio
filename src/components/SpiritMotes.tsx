import { useEffect, useRef } from 'react';

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

export function SpiritMotes({ theme }: { theme: 'moonlit' | 'dawn' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const motes: Mote[] = Array.from({ length: 18 }, (_, i) => ({
      x: 0.42 + ((i * 37) % 56) / 100,
      y: 0.14 + ((i * 53) % 72) / 100,
      r: 0.9 + (i % 3) * 0.65,
      vx: -0.000018 - (i % 4) * 0.000008,
      vy: -0.000012 - (i % 5) * 0.000006,
      alpha: 0.18 + (i % 4) * 0.1,
      phase: i * 1.15,
    }));

    const color = theme === 'moonlit' ? '142, 220, 245' : '29, 107, 136';

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;

      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.phase += dt * 0.00075;

        if (m.x < 0.36) m.x = 1.02;
        if (m.y < 0.06) m.y = 0.92;

        const pulse = 0.72 + Math.sin(m.phase) * 0.28;
        const px = m.x * width;
        const py = m.y * height;

        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${(m.alpha * pulse).toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('resize', resize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="spirit-motes-canvas" aria-hidden="true" />;
}
