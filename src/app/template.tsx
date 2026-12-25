"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Between pages, the next page settles in with a short fade (under half a second), so moving
 * around the shop never waits on an animation. The first page of a visit is in the HTML at full
 * opacity, so it shows before (and without) scripts.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [navigated] = useState(() => typeof window !== "undefined" && Boolean((window as unknown as { __merakiNav?: boolean }).__merakiNav));
  useEffect(() => {
    (window as unknown as { __merakiNav?: boolean }).__merakiNav = true;
  }, []);

  return (
    <motion.div
      initial={navigated ? (reduce ? { opacity: 0 } : { opacity: 0, y: 10 }) : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0.2 : 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
