/**
 * Fluid motion physics modeled after Apple's "Designing Fluid Interfaces" (WWDC 2018).
 * - Default UI springs: critically damped (bounce: 0), zero overshoot.
 * - Momentum/flick springs: slight bounce (~0.2), reserved for gesture releases.
 * - Exponential-decay momentum projection: (v / 1000) * d / (1 - d).
 */

export const FLUID_SPRING = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.4,
};

export const TACTILE_SPRING = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.28,
};

export const SHEET_SPRING = {
  type: 'spring' as const,
  bounce: 0.14,
  duration: 0.36,
};

export const DECAY_SPRING = {
  type: 'spring' as const,
  bounce: 0,
  duration: 0.34,
};

export function projectMomentum(initialVelocityPxPerSec: number, decelerationRate = 0.998): number {
  return ((initialVelocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  const safeDim = Math.max(dimension, 1);
  return (overshoot * safeDim * constant) / (safeDim + constant * Math.abs(overshoot));
}
