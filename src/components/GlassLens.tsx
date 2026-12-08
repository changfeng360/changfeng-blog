"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SPRING_SOFT } from "@/lib/motion";

export default function GlassLens({ layoutId }: { layoutId: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.span
      aria-hidden="true"
      className="liquid-glass-lens"
      layoutId={reduceMotion ? undefined : layoutId}
      transition={SPRING_SOFT}
    />
  );
}
