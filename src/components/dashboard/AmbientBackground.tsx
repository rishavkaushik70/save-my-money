"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type AmbientBackgroundProps = {
  children: React.ReactNode;
  className?: string;
};

/**
 * Reusable Glassmorphic Mint & Ivory Slate canvas with a masked dot-matrix grid
 * (`radial-gradient(#CBD5E1 1px, transparent 1px)` at 22px) and subtle breathing mist orbs.
 */
export function AmbientBackground({
  children,
  className,
}: AmbientBackgroundProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      data-obsidian-surface="true"
      className={cn(
        "forest-canvas-backdrop relative min-h-dvh w-full overflow-x-clip text-slate-900 dark:text-[#F4F9F6]",
        className,
      )}
    >
      {/* Subtle architectural forest grid & ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="forest-grid-texture absolute inset-x-0 top-0 h-[580px]" />

        <motion.div
          className="absolute -left-24 -top-24 h-[420px] w-[420px] rounded-full bg-emerald-500 opacity-[0.07] blur-[120px] dark:bg-[#5EE89C] dark:opacity-[0.06]"
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  x: [0, 30, -10, 0],
                  y: [0, 20, -12, 0],
                  scale: [1, 1.06, 0.97, 1],
                }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : {
                  duration: 12,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                }
          }
        />

        <motion.div
          className="absolute right-[8%] -top-20 h-[360px] w-[360px] rounded-full bg-cyan-500 opacity-[0.06] blur-[120px] dark:bg-[#2DD4BF] dark:opacity-[0.05]"
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  x: [0, -32, 16, 0],
                  y: [0, 26, -10, 0],
                  scale: [1, 0.95, 1.07, 1],
                }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : {
                  duration: 10,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                }
          }
        />
      </div>

      <div className="relative z-10 min-w-0">{children}</div>
    </div>
  );
}

export default AmbientBackground;
