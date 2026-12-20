"use client";
// Loads the animation features in a separate chunk after the page has loaded, so
// they never delay the first paint, and disables motion for visitors who prefer
// reduced motion.
import { LazyMotion, MotionConfig } from "motion/react";

const features = () => import("./motion-features").then((m) => m.default);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
