"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Lightbulb } from "lucide-react";
import SpotlightCard from "../SpotlightCard";

type TipSectionProps = {
  hasTransaction: boolean;
  totalExpense: number;
  totalSavings: number;
};

const formatAmount = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.abs(amount));

const TipSection = ({
  hasTransaction,
  totalExpense,
  totalSavings,
}: TipSectionProps) => {
  const prefersReducedMotion = useReducedMotion();
  const isDeficit = hasTransaction && totalSavings < 0;

  const message = !hasTransaction
    ? "Add your first income or expense to unlock real-time cash flow insights."
    : totalSavings < 0
      ? `This month, recorded expenses are ${formatAmount(totalSavings)} above income. Review your transactions to spot categories to trim.`
      : totalExpense === 0
        ? "Your expenses will appear here as you add them. Start with the regular payments you want to track."
        : `Your net savings this month are ${formatAmount(totalSavings)}. Keep checking in as new transactions arrive.`;

  return (
    <SpotlightCard
      as="aside"
      role="status"
      className={`border-l-4 p-4 sm:px-6 sm:py-4 ${
        isDeficit
          ? "border-l-amber-500 dark:border-l-[#FBBF24]"
          : "border-l-emerald-500 dark:border-l-[#5EE89C]"
      }`}
    >
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3 sm:items-center">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
            {!prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-xl bg-amber-400/20 dark:bg-[#FBBF24]/15"
                animate={{ scale: [1, 1.18, 1], opacity: [0.5, 0.15, 0.5] }}
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            )}
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-[#FBBF24]/25 dark:bg-[#FBBF24]/10 dark:text-[#FBBF24]">
              <Lightbulb
                className="w-5 h-5 text-amber-600 fill-amber-400/20 dark:text-[#FBBF24] dark:fill-[#FBBF24]/15"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-700 dark:text-[#FBBF24]">
              Smart money insight
            </p>
            <p className="mt-0.5 text-sm font-medium leading-6 text-slate-700 dark:text-[#F4F9F6]">
              {message}
            </p>
          </div>
        </div>

        {hasTransaction && (
          <Link
            href="/transaction"
            className="group/tip inline-flex min-h-9 shrink-0 items-center gap-1.5 self-start rounded-full border border-emerald-200 bg-emerald-50 px-4 text-xs font-bold text-emerald-700 transition-colors hover:border-emerald-300 hover:bg-emerald-100/70 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C] dark:hover:border-[#5EE89C]/35 dark:hover:bg-[#183024] sm:self-center"
          >
            <span>Review transactions</span>
            <ArrowRight
              className="w-4 h-4 ml-1 transition-transform duration-200 group-hover/tip:translate-x-1"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        )}
      </div>
    </SpotlightCard>
  );
};

export default TipSection;
