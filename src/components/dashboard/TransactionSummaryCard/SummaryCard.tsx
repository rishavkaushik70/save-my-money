"use client";

import type { LucideIcon } from "lucide-react";
import NumberTicker from "../NumberTicker";
import SpotlightCard from "../SpotlightCard";

type SummaryCardProps = {
  title: string;
  amount: number;
  icon: LucideIcon;
  iconColor?: string;
  amountColor?: string;
  subtitle?: string;
  badgeText?: string;
  badgeTone?: "positive" | "negative" | "neutral";
  sparklinePoints?: string;
  sparklineStroke?: string;
};

const SummaryCard = ({
  title,
  amount,
  icon: Icon,
  iconColor = "border-emerald-100 bg-emerald-50 text-emerald-700 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#5EE89C]",
  amountColor = "text-slate-900 dark:text-[#F4F9F6]",
  subtitle,
  badgeText,
  badgeTone = "neutral",
  sparklinePoints = "0,18 18,14 34,16 52,8 70,11 88,3",
  sparklineStroke = "text-emerald-500 dark:text-[#5EE89C]",
}: SummaryCardProps) => {
  const badgeClasses =
    badgeTone === "positive"
      ? "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C] dark:border-[#5EE89C]/20"
      : badgeTone === "negative"
        ? "bg-rose-50 text-rose-600 border-rose-100 dark:bg-[#FB7185]/10 dark:text-[#FB7185] dark:border-[#FB7185]/20"
        : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-[#13261D] dark:text-[#9BB3A7] dark:border-[#244233]";

  return (
    <SpotlightCard as="article" className="h-full p-4 sm:p-5">
      <div className="flex h-full flex-col justify-between gap-3.5">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-[#5F7A6C]">
              {title}
            </p>
            <NumberTicker
              value={amount}
              className={`mt-2 block break-words text-[clamp(1.15rem,4vw,1.75rem)] font-bold leading-tight ${amountColor}`}
            />
          </div>

          <span
            className={`flex size-10 sm:size-11 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover/spotlight:scale-105 ${iconColor}`}
          >
            <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>

        <div className="flex items-end justify-between gap-2 pt-1">
          <div className="min-w-0 flex-1">
            {badgeText ? (
              <span
                className={`inline-flex max-w-full items-center truncate rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeClasses}`}
              >
                {badgeText}
              </span>
            ) : (
              subtitle && (
                <p className="truncate text-xs font-medium text-slate-600 dark:text-[#9BB3A7]">
                  {subtitle}
                </p>
              )
            )}
          </div>

          <svg
            viewBox="0 0 92 22"
            fill="none"
            aria-hidden="true"
            className={`h-5 w-16 shrink-0 opacity-90 ${sparklineStroke}`}
          >
            <polyline
              points={sparklinePoints}
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </SpotlightCard>
  );
};

export default SummaryCard;
