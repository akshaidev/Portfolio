import { useEffect, useRef } from 'react';

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface RingDef {
  radius: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  segments: number;
  dashed?: boolean;
  opacity: number;
  width: number;
  spinSpeed?: number;
}

interface OrbiterDef {
  ringIndex: number;
  phase: number;
  speed: number;
  size: number;
  accent?: boolean;
}

const RINGS: RingDef[] = [
  // Outer meridian ring
  { radius: 0.88, tiltX: 0.35, tiltY: 0.2, tiltZ: 0.0, segments: 96, opacity: 0.42, width: 1.05, spinSpeed: 0.14 },
  // Dashed celestial ecliptic
  { radius: 0.78, tiltX: 1.18, tiltY: -0.32, tiltZ: 0.4, segments: 72, dashed: true, opacity: 0.48, width: 0.95, spinSpeed: -0.09 },
  // Equatorial tilted band
  { radius: 0.69, tiltX: -0.68, tiltY: 0.85, tiltZ: 0.22, segments: 84, opacity: 0.36, width: 0.95, spinSpeed: 0.19 },
  // Inner counter-rotating ring
  { radius: 0.54, tiltX: 0.92, tiltY: 0.52, tiltZ: -0.5, segments: 72, opacity: 0.5, width: 1.0, spinSpeed: -0.26 },
  // Core spirit halo
  { radius: 0.34, tiltX: -0.4, tiltY: -0.6, tiltZ: 0.15, segments: 56, opacity: 0.62, width: 1.1, spinSpeed: 0.34 },
];

const ORBITERS: OrbiterDef[] = [
  { ringIndex: 0, phase: 0.4, speed: 0.55, size: 2.8, accent: true },
  { ringIndex: 0, phase: 3.55, speed: 0.55, size: 1.9 },
  { ringIndex: 1, phase: 1.8, speed: -0.42, size: 2.3, accent: true },
  { ringIndex: 2, phase: 4.7, speed: 0.68, size: 2.1 },
  { ringIndex: 3, phase: 0.9, speed: -0.85, size: 2.5, accent: true },
  { ringIndex: 4, phase: 2.6, speed: 1.15, size: 1.9 },
];

function rotatePoint(p: Point3D, rx: number, ry: number, rz: number): Point3D {
  // Rotate around Z
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  const x1 = p.x * cz - p.y * sz;
  const y1 = p.x * sz + p.y * cz;
  const z1 = p.z;

  // Rotate around X
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const x2 = x1;
  const y2 = y1 * cx - z1 * sx;
  const z2 = y1 * sx + z1 * cx;

  // Rotate around Y
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x3 = x2 * cy + z2 * sy;
  const y3 = y2;
  const z3 = -x2 * sy + z2 * cy;

  return { x: x3, y: y3, z: z3 };
}

interface Projected {
  sx: number;
  sy: number;
  z: number;
  depth: number; // 0 = far back, 1 = front
}

function project(
  p: Point3D,
  cx: number,
  cy: number,
  scale: number,
  fov = 3.2
): Projected {
  const persp = fov / (fov + p.z);
  return {
    sx: cx + p.x * scale * persp,
    sy: cy + p.y * scale * persp,
    z: p.z,
    depth: Math.max(0, Math.min(1, (1 - p.z) * 0.5)),
  };
}

interface SpiritAstrolabe3DProps {
  theme: 'moonlit' | 'dawn';
  scrollPitch?: number;
}

export function SpiritAstrolabe3D({ theme, scrollPitch = 0 }: SpiritAstrolabe3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollPitchRef = useRef(scrollPitch);
  scrollPitchRef.current = scrollPitch;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reducedMq.matches;
    const onMqChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
    };
    reducedMq.addEventListener('change', onMqChange);

    // Interactive 3D orientation + momentum velocity
    let yaw = 0.28;
    let pitch = 0.18;
    let velYaw = 0;
    let velPitch = 0;
    let hoverYawTarget = 0;
    let hoverPitchTarget = 0;
    let hoverYaw = 0;
    let hoverPitch = 0;

    let dragging = false;
    let lastPx = 0;
    let lastPy = 0;
    let lastDragTime = 0;
    let pointerId: number | null = null;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const accentRgb = theme === 'moonlit' ? '142, 220, 245' : '29, 107, 136';
    const coreRgb = theme === 'moonlit' ? '237, 242, 247' : '18, 27, 39';
    const glowAlpha = theme === 'moonlit' ? 0.16 : 0.1;

    const drawFrame = (tSec: number) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;
      const scale = Math.min(width, height) * 0.44;

      const globalYaw = yaw + hoverYaw;
      const globalPitch = pitch + hoverPitch + (reduced ? 0 : scrollPitchRef.current);

      // Ambient inner spirit aura
      const aura = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 0.85);
      aura.addColorStop(0, `rgba(${accentRgb}, ${glowAlpha})`);
      aura.addColorStop(0.5, `rgba(${accentRgb}, ${glowAlpha * 0.28})`);
      aura.addColorStop(1, `rgba(${accentRgb}, 0)`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 0.85, 0, Math.PI * 2);
      ctx.fill();

      // Subtle translucent sphere silhouette shell
      const shell = ctx.createRadialGradient(
        cx - scale * 0.22,
        cy - scale * 0.24,
        scale * 0.05,
        cx,
        cy,
        scale * 0.9
      );
      shell.addColorStop(0, `rgba(${coreRgb}, ${theme === 'moonlit' ? 0.045 : 0.055})`);
      shell.addColorStop(0.7, `rgba(${accentRgb}, 0.015)`);
      shell.addColorStop(1, `rgba(${accentRgb}, 0.06)`);
      ctx.fillStyle = shell;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 0.88, 0, Math.PI * 2);
      ctx.fill();

      const drawRingLayer = (pass: 'back' | 'front') => {
        // Subtle 3 latitude guide arcs to read unmistakably as a sphere
        for (const lat of [-0.42, 0, 0.42]) {
          const ringR = Math.sqrt(Math.max(0, 1 - lat * lat)) * 0.72;
          const segs = 48;
          ctx.lineWidth = 0.65;
          for (let i = 0; i < segs; i++) {
            const a0 = (i / segs) * Math.PI * 2;
            const a1 = ((i + 1) / segs) * Math.PI * 2;
            const p0 = rotatePoint(
              { x: Math.cos(a0) * ringR, y: lat * 0.72, z: Math.sin(a0) * ringR },
              globalPitch * 0.85,
              globalYaw * 0.9,
              0
            );
            const p1 = rotatePoint(
              { x: Math.cos(a1) * ringR, y: lat * 0.72, z: Math.sin(a1) * ringR },
              globalPitch * 0.85,
              globalYaw * 0.9,
              0
            );
            const zMid = (p0.z + p1.z) * 0.5;
            if ((pass === 'back' && zMid < 0) || (pass === 'front' && zMid >= 0)) continue;
            const s0 = project(p0, cx, cy, scale);
            const s1 = project(p1, cx, cy, scale);
            const alpha = (0.04 + s0.depth * 0.14).toFixed(3);
            ctx.strokeStyle = `rgba(${accentRgb}, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(s0.sx, s0.sy);
            ctx.lineTo(s1.sx, s1.sy);
            ctx.stroke();
          }
        }

        // Main tilted armillary rings
        RINGS.forEach((ring, rIdx) => {
          const dynamicSpin = reduced ? 0 : tSec * (ring.spinSpeed ?? 0);
          const rx = ring.tiltX + globalPitch;
          const ry = ring.tiltY + globalYaw + dynamicSpin;
          const rz = ring.tiltZ;

          ctx.lineWidth = ring.width;
          ctx.lineCap = 'round';

          for (let i = 0; i < ring.segments; i++) {
            if (ring.dashed && i % 3 === 1) continue;
            const a0 = (i / ring.segments) * Math.PI * 2;
            const a1 = ((i + 1) / ring.segments) * Math.PI * 2;
            const p0 = rotatePoint(
              { x: Math.cos(a0) * ring.radius, y: 0, z: Math.sin(a0) * ring.radius },
              rx,
              ry,
              rz
            );
            const p1 = rotatePoint(
              { x: Math.cos(a1) * ring.radius, y: 0, z: Math.sin(a1) * ring.radius },
              rx,
              ry,
              rz
            );
            const zMid = (p0.z + p1.z) * 0.5;
            // In our projection, z < 0 is closer to the viewer (front)
            if ((pass === 'back' && zMid < 0) || (pass === 'front' && zMid >= 0)) continue;

            const s0 = project(p0, cx, cy, scale);
            const s1 = project(p1, cx, cy, scale);
            const alpha = (ring.opacity * (0.22 + s0.depth * 0.92)).toFixed(3);
            ctx.strokeStyle = `rgba(${accentRgb}, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(s0.sx, s0.sy);
            ctx.lineTo(s1.sx, s1.sy);
            ctx.stroke();
          }

          // Orbiting luminous nodes on this ring
          ORBITERS.filter((o) => o.ringIndex === rIdx).forEach((orb) => {
            const angle = orb.phase + (reduced ? 0 : tSec * orb.speed);
            const p = rotatePoint(
              { x: Math.cos(angle) * ring.radius, y: 0, z: Math.sin(angle) * ring.radius },
              rx,
              ry,
              rz
            );
            if ((pass === 'back' && p.z < 0) || (pass === 'front' && p.z >= 0)) return;
            const sp = project(p, cx, cy, scale);
            const radius = orb.size * (0.72 + sp.depth * 0.55);
            const alpha = 0.28 + sp.depth * 0.72;

            // Soft halo
            const halo = ctx.createRadialGradient(sp.sx, sp.sy, 0, sp.sx, sp.sy, radius * 3.4);
            halo.addColorStop(0, `rgba(${accentRgb}, ${(alpha * 0.45).toFixed(3)})`);
            halo.addColorStop(1, `rgba(${accentRgb}, 0)`);
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(sp.sx, sp.sy, radius * 3.4, 0, Math.PI * 2);
            ctx.fill();

            // Core dot
            ctx.fillStyle = orb.accent
              ? `rgba(${coreRgb}, ${alpha.toFixed(3)})`
              : `rgba(${accentRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sp.sx, sp.sy, radius, 0, Math.PI * 2);
            ctx.fill();
          });
        });
      };

      // Draw far hemisphere first
      drawRingLayer('back');

      // Floating 3D spirit octahedron/star core rotating serenely inside the inner halo
      const starPulse = reduced ? 1 : 0.94 + Math.sin(tSec * 1.9) * 0.06;
      const starR = 0.24 * starPulse;
      const starSpin = reduced ? 0 : tSec * 0.45;
      const starPts: Point3D[] = [
        { x: 0, y: -starR, z: 0 },
        { x: starR * 0.24, y: -starR * 0.24, z: 0 },
        { x: starR, y: 0, z: 0 },
        { x: starR * 0.24, y: starR * 0.24, z: 0 },
        { x: 0, y: starR, z: 0 },
        { x: -starR * 0.24, y: starR * 0.24, z: 0 },
        { x: -starR, y: 0, z: 0 },
        { x: -starR * 0.24, y: -starR * 0.24, z: 0 },
      ];
      ctx.beginPath();
      starPts.forEach((pt, idx) => {
        const rp = rotatePoint(pt, globalPitch * 0.45, globalYaw * 0.55 + starSpin, 0);
        const sp = project(rp, cx, cy, scale);
        if (idx === 0) ctx.moveTo(sp.sx, sp.sy);
        else ctx.lineTo(sp.sx, sp.sy);
      });
      ctx.closePath();
      ctx.fillStyle = `rgba(${accentRgb}, ${theme === 'moonlit' ? 0.16 : 0.14})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${accentRgb}, 0.85)`;
      ctx.lineWidth = 1.05;
      ctx.stroke();

      // Subtle perpendicular star plane for genuine 3D volumetric crystal depth
      const perpPts: Point3D[] = [
        { x: 0, y: -starR * 0.85, z: 0 },
        { x: 0, y: 0, z: starR * 0.72 },
        { x: 0, y: starR * 0.85, z: 0 },
        { x: 0, y: 0, z: -starR * 0.72 },
      ];
      ctx.beginPath();
      perpPts.forEach((pt, idx) => {
        const rp = rotatePoint(pt, globalPitch * 0.45, globalYaw * 0.55 + starSpin, 0);
        const sp = project(rp, cx, cy, scale);
        if (idx === 0) ctx.moveTo(sp.sx, sp.sy);
        else ctx.lineTo(sp.sx, sp.sy);
      });
      ctx.closePath();
      ctx.strokeStyle = `rgba(${accentRgb}, 0.38)`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Inner crystal core dot
      ctx.fillStyle = `rgba(${coreRgb}, 0.95)`;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(2, scale * 0.028), 0, Math.PI * 2);
      ctx.fill();

      // Draw near hemisphere in front of the core
      drawRingLayer('front');
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduced) return;
      dragging = true;
      pointerId = e.pointerId;
      lastPx = e.clientX;
      lastPy = e.clientY;
      lastDragTime = performance.now();
      velYaw = 0;
      velPitch = 0;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reduced) return;
      const rect = canvas.getBoundingClientRect();
      if (dragging && pointerId === e.pointerId) {
        const dx = e.clientX - lastPx;
        const dy = e.clientY - lastPy;
        const now = performance.now();
        const dt = Math.max((now - lastDragTime) / 1000, 0.008);
        const dYaw = dx * 0.009;
        const dPitch = dy * 0.009;
        yaw += dYaw;
        pitch = Math.max(-1.15, Math.min(1.15, pitch + dPitch));
        velYaw = dYaw / dt;
        velPitch = dPitch / dt;
        lastPx = e.clientX;
        lastPy = e.clientY;
        lastDragTime = now;
      } else if (e.pointerType === 'mouse') {
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        hoverYawTarget = nx * 0.34;
        hoverPitchTarget = ny * 0.24;
      }
    };

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (pointerId !== null) {
        try {
          canvas.releasePointerCapture(pointerId);
        } catch {
          // Ignore if already released
        }
        pointerId = null;
      }
    };

    const onPointerLeave = () => {
      hoverYawTarget = 0;
      hoverPitchTarget = 0;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    let prev = performance.now();
    const start = prev;

    const tick = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;

      if (!reduced && !dragging) {
        // Gentle idle precession + exponential inertia decay from user flicks
        yaw += dt * 0.22 + velYaw * dt;
        pitch += velPitch * dt;
        velYaw *= Math.pow(0.08, dt);
        velPitch *= Math.pow(0.08, dt);
        // Gently ease pitch back toward resting band when idle
        pitch += (0.18 - pitch) * Math.min(1, dt * 0.65);
      }

      hoverYaw += (hoverYawTarget - hoverYaw) * Math.min(1, dt * 6);
      hoverPitch += (hoverPitchTarget - hoverPitch) * Math.min(1, dt * 6);

      drawFrame((now - start) / 1000);
      rafId = requestAnimationFrame(tick);
    };

    // Draw initial crisp frame immediately even under reduced motion
    drawFrame(0);
    if (!reduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      reducedMq.removeEventListener('change', onMqChange);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endDrag);
      canvas.removeEventListener('pointercancel', endDrag);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', resize);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="astrolabe-canvas"
      role="img"
      aria-label="Interactive 3D celestial sphere — drag to rotate"
    />
  );
}
