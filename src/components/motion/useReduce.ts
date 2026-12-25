"use client";

import { useState, useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = (onChange: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", onChange);
  return () => m.removeEventListener("change", onChange);
};
const read = () => window.matchMedia(QUERY).matches;
const onServer = () => false;

/**
 * Whether the visitor asks for reduced motion, read so that the browser's first render matches
 * the server's HTML: false while the page hydrates, then the real setting straight after (React
 * re-renders with it). Use this, not motion's useReducedMotion, for anything that changes what is
 * rendered (an `initial` state, a `style`, an element shown or not). React does not repair a
 * difference in attributes during hydration, so a style the server wrote and the browser left out
 * would stay on the page.
 *
 * Animations themselves are made instant for these visitors by the MotionConfig in SmoothScroll,
 * so a component only needs this hook when its markup or styles depend on the setting.
 */
export function useReduce() {
  return useSyncExternalStore(subscribe, read, onServer);
}

/**
 * The setting as it stood when the component first rendered, for motion's `initial`, which must
 * never change once the element is on the page: in motion 15 an `initial` that turns from a
 * hidden state to `false` after mounting stops the element's later `animate` targets from being
 * applied, so a reveal that starts after hydration (a rail coming into view, a curtain opening)
 * would leave the element hidden for good.
 *
 * While the page hydrates this is false, as on the server: the element starts hidden and the
 * MotionConfig makes its reveal instant. On a page reached by client navigation it is the real
 * setting, so for these visitors the element starts shown.
 */
export function useReduceAtMount() {
  const reduce = useReduce();
  const [atMount] = useState(reduce);
  return atMount;
}
