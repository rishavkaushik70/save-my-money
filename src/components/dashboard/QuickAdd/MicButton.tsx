"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Mic, Square, Loader2 } from "lucide-react";
import type { SpeechState } from "./speech-recognition.types";

export interface MicButtonProps {
  className?: string;
  size?: "default" | "sm";
  state?: SpeechState;
  isListening?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  title?: string;
}

/**
 * Voice input microphone button with multi-state visual indicators.
 * Features animated soundwave rings while listening, a continuous rotating
 * emerald-cyan gradient ring, and prefers-reduced-motion compliance.
 */
export function MicButton({
  className = "",
  size = "default",
  state = "idle",
  isListening = false,
  disabled = false,
  onClick,
  title,
}: MicButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const isSmall = size === "sm";
  const activeListening = isListening || state === "listening";
  const isProcessing = state === "processing";

  const buttonTitle =
    title ||
    (activeListening
      ? "Listening... Click to stop"
      : isProcessing
        ? "Processing voice input..."
        : state === "unsupported"
          ? "Voice input not supported in this browser"
          : "Start voice input (English / Hinglish)");

  return (
    <div className={`relative inline-flex items-center justify-center group shrink-0 ${className}`}>
      {/* Subtle ambient radar rings when ready; dynamic pulse rings while listening */}
      {!prefersReducedMotion && !disabled && !isProcessing && !activeListening && (
        <>
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-emerald-500/30 dark:border-[#5EE89C]/25"
            initial={{ scale: 1, opacity: 0.35 }}
            animate={{ scale: 1.38, opacity: 0 }}
            transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-cyan-500/25 dark:border-[#2DD4BF]/20"
            initial={{ scale: 1, opacity: 0.25 }}
            animate={{ scale: 1.62, opacity: 0 }}
            transition={{ duration: 2.6, delay: 0.9, repeat: Infinity, ease: "easeOut" }}
          />
        </>
      )}

      {/* Animated soundwave radar rings when actively listening */}
      {activeListening && !prefersReducedMotion && (
        <>
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-rose-500/60 dark:border-[#FB7185]/60"
            initial={{ scale: 1, opacity: 0.65 }}
            animate={{ scale: 1.55, opacity: 0 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
          />
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full border border-amber-400/50 dark:border-[#FBBF24]/45"
            initial={{ scale: 1, opacity: 0.55 }}
            animate={{ scale: 1.85, opacity: 0 }}
            transition={{
              duration: 1.4,
              delay: 0.45,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        </>
      )}

      {/* Ambient glow halo */}
      <div
        className={`pointer-events-none absolute -inset-1 rounded-full blur-sm transition-all duration-300 ${
          activeListening
            ? "bg-gradient-to-r from-rose-500/40 via-rose-400/35 to-amber-400/40 opacity-100 animate-pulse dark:from-[#FB7185]/45 dark:via-rose-500/40 dark:to-[#FBBF24]/45"
            : "bg-gradient-to-r from-emerald-400/25 via-cyan-400/25 to-emerald-400/20 opacity-45 group-hover:opacity-85 dark:from-[#5EE89C]/25 dark:via-[#2DD4BF]/25 dark:to-[#5EE89C]/20"
        }`}
        aria-hidden="true"
      />

      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled || isProcessing}
        title={buttonTitle}
        aria-label={buttonTitle}
        aria-pressed={activeListening}
        whileHover={disabled || isProcessing ? undefined : { scale: 1.04 }}
        whileTap={disabled || isProcessing ? undefined : { scale: 0.95 }}
        className={`relative isolate flex shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-[#5EE89C] dark:focus-visible:ring-offset-[#0E1D16] ${
          disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
        } ${isSmall ? "size-9" : "size-11 sm:size-12"}`}
      >
        {/* Layer 1: Continuous rotating gradient ring */}
        <div
          className={`mic-rotating-ring pointer-events-none absolute inset-0 rounded-full ${
            activeListening
              ? "bg-[conic-gradient(from_0deg,#E11D48,#F97316,#F59E0B,#E11D48)] dark:bg-[conic-gradient(from_0deg,#FB7185,#F97316,#FBBF24,#FB7185)]"
              : "bg-[conic-gradient(from_0deg,#10B981,#06B6D4,#059669,#06B6D4,#10B981)] dark:bg-[conic-gradient(from_0deg,#5EE89C,#2DD4BF,#34D399,#2DD4BF,#5EE89C)]"
          }`}
          aria-hidden="true"
        />

        {/* Layer 2: Surface */}
        <div
          className={`relative z-10 flex size-[calc(100%-3px)] items-center justify-center rounded-full border border-slate-200 transition-colors duration-150 dark:border-[#244233] ${
            activeListening
              ? "bg-rose-50 dark:bg-[#2C1219]"
              : "bg-white group-hover:bg-emerald-50/70 dark:bg-[#13261D] dark:group-hover:bg-[#183024]"
          }`}
        >
          {activeListening ? (
            <Square
              className={`fill-rose-600 text-rose-600 transition-transform dark:fill-[#FB7185] dark:text-[#FB7185] ${
                isSmall ? "w-3.5 h-3.5" : "w-4 h-4"
              }`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : isProcessing ? (
            <Loader2
              className={`animate-spin text-emerald-600 dark:text-[#5EE89C] ${
                isSmall ? "w-3.5 h-3.5" : "w-4 h-4"
              }`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            <Mic
              className={`text-emerald-600 transition-colors duration-200 group-hover:text-emerald-700 dark:text-[#5EE89C] dark:group-hover:text-[#7AE7AA] ${
                isSmall ? "w-4 h-4" : "w-5 h-5"
              }`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          )}
        </div>
      </motion.button>
    </div>
  );
}

export default MicButton;
