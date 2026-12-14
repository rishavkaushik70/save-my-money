"use client";

import { useRef, type HTMLAttributes, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

type SpotlightElement = "div" | "section" | "article" | "aside";

type SpotlightCardProps = HTMLAttributes<HTMLElement> & {
  as?: SpotlightElement;
  children: React.ReactNode;
  spotlightDisabled?: boolean;
};

/**
 * Elevated pure-white fintech card surface with layered soft slate elevation
 * and subtle hover lift (`hover:scale-[1.01] hover:shadow-md transition-all duration-200`).
 */
export function SpotlightCard({
  as: Component = "section",
  className,
  children,
  spotlightDisabled = false,
  onMouseMove,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (!spotlightDisabled && cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      cardRef.current.style.setProperty("--mouse-x", `${x}px`);
      cardRef.current.style.setProperty("--mouse-y", `${y}px`);
    }
    onMouseMove?.(event);
  };

  return (
    <Component
      ref={cardRef as never}
      data-obsidian-surface="true"
      onMouseMove={handleMouseMove}
      className={cn(
        "group/spotlight relative isolate min-w-0 overflow-hidden rounded-3xl border border-slate-200/60 bg-white shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] transition-all duration-200 hover:border-emerald-500/35 hover:shadow-md dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-none dark:backdrop-blur-md dark:hover:border-[#5EE89C]/35",
        className,
      )}
      {...rest}
    >
      {!spotlightDisabled && (
        <div
          aria-hidden="true"
          className="spotlight-overlay pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover/spotlight:opacity-100 motion-reduce:hidden"
        />
      )}
      <div className="relative z-10 h-full min-w-0">{children}</div>
    </Component>
  );
}

export default SpotlightCard;
