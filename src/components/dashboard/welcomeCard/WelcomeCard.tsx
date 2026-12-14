"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Plus, Sparkles, Target } from "lucide-react";
import Link from "next/link";

import { AddGoalDialog } from "@/components/goals/GoalsDialogbox/Dialogbox";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog/add-transaction-dialog";
import type { User } from "@/types/auth";
import SpotlightCard from "../SpotlightCard";

type WelcomeCardProps = {
  user: User;
  progress: number;
  hasTransaction?: boolean;
  hasGoals?: boolean;
};

const WelcomeCard = ({
  user,
  progress,
  hasTransaction = false,
  hasGoals = false,
}: WelcomeCardProps) => {
  const prefersReducedMotion = useReducedMotion();
  const firstName = user.name?.split(" ")[0] ?? user.name ?? "there";

  return (
    <SpotlightCard as="section" className="p-5 sm:p-6 lg:min-h-[324px]">
      {/* Subtle mint light / forest dark atmospheric highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#F0FDF4] via-[#F0FDF4]/40 to-transparent dark:from-[#12291E]/80 dark:via-[#12291E]/30 dark:to-transparent"
      />

      <div className="relative flex flex-col justify-between gap-5 lg:min-h-[276px]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:border-[#264D39] dark:bg-[#12291E] dark:text-[#5EE89C]">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" />
            Money overview
          </span>

          <h2 className="mt-3.5 break-words text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-[1.7rem] sm:leading-tight">
            Welcome back, {firstName}!
          </h2>
          <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-[#9BB3A7] sm:text-sm">
            Track spending, parse habits with AI, and keep your monthly targets on course.
          </p>
        </div>

        {/* Setup progress + compact checklist pills */}
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-[#1C3629] dark:bg-[#13261D]">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-900 dark:text-[#F4F9F6]">
              Setup progress
            </span>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums text-emerald-700 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]">
              {progress}%
            </span>
          </div>

          <div
            className="relative h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#162C21]"
            role="progressbar"
            aria-label="Setup progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="progress-shimmer relative h-full overflow-hidden rounded-full bg-emerald-500 dark:bg-[#5EE89C]"
            />
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            {hasTransaction ? (
              <Link
                href="/transaction"
                className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100/70 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C] dark:hover:bg-[#5EE89C]/15"
              >
                <span className="flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span>Track transactions</span>
              </Link>
            ) : (
              <AddTransactionDialog>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex min-h-9 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#E6F2EC] dark:hover:bg-[#152B20]"
                >
                  <Plus className="w-4 h-4 mr-1.5 stroke-[2.5] text-emerald-600 dark:text-[#5EE89C]" aria-hidden="true" />
                  <span>Track transactions</span>
                </motion.button>
              </AddTransactionDialog>
            )}

            {hasGoals ? (
              <Link
                href="/goals"
                className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100/70 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C] dark:hover:bg-[#5EE89C]/15"
              >
                <span className="flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span>Set money goal</span>
              </Link>
            ) : (
              <AddGoalDialog>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#E6F2EC] dark:hover:bg-[#152B20]"
                >
                  <span className="flex items-center justify-center">
                    <Target className="w-4 h-4 text-slate-500 dark:text-[#9BB3A7]" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span>+ Set money goal</span>
                </motion.button>
              </AddGoalDialog>
            )}
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
};

export default WelcomeCard;
