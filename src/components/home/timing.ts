import type { Variants } from "motion/react";

/**
 * One timing for the home page's own motion, so every section moves alike: content lifts a short
 * way (28 px, as Reveal does) over 0.9 s on the house ease, and lists stagger by 0.06 s.
 * With reduced motion the components skip their `hidden` state, so none of this runs.
 */
export const EASE = [0.22, 1, 0.36, 1] as const;
export const LIFT_Y = 28;
export const LIFT_S = 0.9;
export const STAGGER = 0.06;

export const LIFT: Variants = {
  hidden: { opacity: 0, y: LIFT_Y },
  show: { opacity: 1, y: 0, transition: { duration: LIFT_S, ease: EASE } },
};
