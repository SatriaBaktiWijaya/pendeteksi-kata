import { interpolate, interpolateColors } from 'remotion';

export const COLORS = {
  obsidian: '#070B14',
  obsidianLight: '#0D1526',
  slateGlass: 'rgba(13, 21, 38, 0.72)',
  slateBorder: 'rgba(148, 163, 184, 0.18)',
  cyan: '#06B6D4',
  cyanGlow: '#22D3EE',
  violet: '#7C3AED',
  violetGlow: '#A78BFA',
  rose: '#F43F5E',
  amber: '#F59E0B',
  emerald: '#10B981',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
} as const;

export const FONT_FAMILY =
  "'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

export const MONO_FONT_FAMILY =
  "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, monospace";

export const SCENE_TIMINGS = {
  scene1Start: 0,
  scene1Duration: 105, // 0 - 105 (3.5s)
  scene2Start: 105,
  scene2Duration: 210, // 105 - 315 (7.0s)
  scene3Start: 315,
  scene3Duration: 150, // 315 - 465 (5.0s)
  scene4Start: 465,
  scene4Duration: 135, // 465 - 600 (4.5s)
  totalFrames: 600,
  fps: 30,
  width: 1920,
  height: 1080,
} as const;

/**
 * Deterministic seeded PRNG (Mulberry32) so every frame render is 100% reproducible.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Returns the primary & secondary accent hex colors for any global frame (0..600),
 * smoothly transitioning across Scene 1, Scene 2's 3 detection cards, Scene 3, and Scene 4.
 */
export function getAccentColorsForFrame(frame: number): {
  primary: string;
  secondary: string;
  energy: number;
} {
  // Scene 2 card transitions:
  // Card 1 (Cyan): 105 - 175
  // Card 2 (Violet): 175 - 245
  // Card 3 (Rose/Amber): 245 - 315
  const primary = interpolateColors(
    frame,
    [0, 105, 165, 185, 235, 255, 305, 325, 465, 520, 600],
    [
      COLORS.cyan,
      COLORS.cyan,
      COLORS.cyan,
      COLORS.violet,
      COLORS.violet,
      COLORS.rose,
      COLORS.rose,
      COLORS.cyan,
      COLORS.violet,
      COLORS.cyan,
      COLORS.cyan,
    ]
  );

  const secondary = interpolateColors(
    frame,
    [0, 105, 165, 185, 235, 255, 305, 325, 465, 520, 600],
    [
      COLORS.violet,
      COLORS.cyanGlow,
      COLORS.cyanGlow,
      COLORS.violetGlow,
      COLORS.violetGlow,
      COLORS.amber,
      COLORS.amber,
      COLORS.violet,
      COLORS.amber,
      COLORS.violet,
      COLORS.violet,
    ]
  );

  // Scanning energy ramps up during Scene 2 and stabilizes cleanly
  const energy = interpolate(
    frame,
    [0, 60, 105, 120, 300, 330, 465, 530, 600],
    [0.5, 0.8, 0.85, 1.0, 1.0, 0.78, 0.85, 0.7, 0.75],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return { primary, secondary, energy };
}
