import { useEffect, useRef } from 'react';

interface Mote {
  x: number;
  y: number;
  z: number; // 0.35 = distant, 1.0 = near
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
    let targetPx = 0;
    let targetPy = 0;
    let smoothPx = 0;
    let smoothPy = 0;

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

    const motes: Mote[] = Array.from({ length: 24 }, (_, i) => {
      const z = 0.35 + ((i * 29) % 65) / 100;
      return {
        x: 0.38 + ((i * 37) % 60) / 100,
        y: 0.1 + ((i * 53) % 80) / 100,
        z,
        r: (0.75 + (i % 3) * 0.55) * (0.65 + z * 0.55),
        vx: (-0.000014 - (i % 4) * 0.000006) * z,
        vy: (-0.00001 - (i % 5) * 0.000005) * z,
        alpha: (0.14 + (i % 4) * 0.08) * (0.55 + z * 0.55),
        phase: i * 1.15,
      };
    });

    const color = theme === 'moonlit' ? '142, 220, 245' : '29, 107, 136';

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetPx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      targetPy = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;

      smoothPx += (targetPx - smoothPx) * Math.min(1, dt * 0.003);
      smoothPy += (targetPy - smoothPy) * Math.min(1, dt * 0.003);

      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.phase += dt * 0.0008;

        if (m.x < 0.32) m.x = 1.04;
        if (m.y < 0.04) m.y = 0.96;

        const pulse = 0.72 + Math.sin(m.phase) * 0.28;
        const px = m.x * width - smoothPx * m.z * 22;
        const py = m.y * height - smoothPy * m.z * 14;

        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, ${(m.alpha * pulse).toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="spirit-motes-canvas" aria-hidden="true" />;
}
