"use client";

import Link from "next/link";
import { ArrowUpRight, CircleAlert } from "lucide-react";
import { usePersonalSettings } from "@/components/settings/SettingsProvider";
import SpotlightCard from "./SpotlightCard";

const formatRupees = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function SpendingAlert({ monthlyExpense }: { monthlyExpense: number }) {
  const { settings } = usePersonalSettings();
  if (!settings.monthlyExpenseAlerts || monthlyExpense < settings.monthlyExpenseLimit) {
    return null;
  }

  return (
    <SpotlightCard
      as="aside"
      aria-live="polite"
      className="border-amber-200 border-l-4 border-l-amber-500 bg-white p-4 dark:border-[#FBBF24]/25 dark:border-l-[#FBBF24] dark:bg-[#0E1D16] sm:px-5"
    >
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-[#FBBF24]/25 dark:bg-[#FBBF24]/10 dark:text-[#FBBF24]">
            <CircleAlert className="w-5 h-5 text-amber-600 dark:text-[#FBBF24]" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">
              Monthly spending limit reached
            </p>
            <p className="mt-0.5 text-xs leading-5 text-slate-600 dark:text-[#9BB3A7]">
              You&apos;ve recorded{" "}
              <span className="font-mono font-semibold tabular-nums text-amber-700 dark:text-[#FBBF24]">
                {formatRupees(monthlyExpense)}
              </span>{" "}
              in expenses this month, above your{" "}
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-[#F4F9F6]">
                {formatRupees(settings.monthlyExpenseLimit)}
              </span>{" "}
              alert limit.
            </p>
          </div>
        </div>
        <Link
          href="/transaction"
          className="inline-flex min-h-9 w-full shrink-0 items-center justify-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3.5 text-xs font-bold text-amber-700 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-[#FBBF24]/25 dark:bg-[#FBBF24]/10 dark:text-[#FBBF24] dark:hover:bg-[#FBBF24]/20 dark:focus-visible:ring-[#FBBF24] sm:w-auto"
        >
          Review expenses <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>
    </SpotlightCard>
  );
}
