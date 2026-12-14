"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type NumberTickerProps = {
  value: number;
  className?: string;
  currency?: boolean;
  showPlus?: boolean;
  suffix?: string;
};

function formatNumberValue(
  amount: number,
  currency: boolean,
  showPlus: boolean,
  suffix: string,
) {
  const rounded = Math.round(amount);
  const abs = Math.abs(rounded);
  const formattedAbs = currency
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(abs)
    : new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 0,
      }).format(abs);

  const prefix = rounded < 0 ? "-" : showPlus && rounded > 0 ? "+" : "";
  return `${prefix}${formattedAbs}${suffix}`;
}

/**
 * Animated numeric counter using JetBrains Mono tabular figures to eliminate layout jitter.
 */
export function NumberTicker({
  value,
  className,
  currency = true,
  showPlus = false,
  suffix = "",
}: NumberTickerProps) {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(0);
  const previousValueRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      previousValueRef.current = value;
      const immediate = window.requestAnimationFrame(() =>
        setDisplayValue(value),
      );
      return () => window.cancelAnimationFrame(immediate);
    }

    const from = previousValueRef.current;
    const controls = animate(from, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
      onComplete: () => {
        previousValueRef.current = value;
        setDisplayValue(value);
      },
    });

    return () => {
      controls.stop();
      previousValueRef.current = value;
    };
  }, [value, prefersReducedMotion]);

  return (
    <span className={cn("font-mono tabular-nums tracking-tight", className)}>
      {formatNumberValue(displayValue, currency, showPlus, suffix)}
    </span>
  );
}

export default NumberTicker;
