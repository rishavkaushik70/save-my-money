"use client";

import { useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Minus,
  PieChart,
  Sparkles,
} from "lucide-react";

import { getExpensesByCategory } from "@/actions/transactions";
import { getCategoryIconMeta } from "@/lib/constants/category-icons";
import {
  EXPENSE_PERIODS,
  type ExpenseBreakdown,
  type ExpensePeriod,
} from "@/lib/types/dashboard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SpotlightCard from "../SpotlightCard";

type ExpensesByCategoryProps = {
  initialBreakdown: ExpenseBreakdown;
};

const COLOR_TOKENS = [
  {
    textClass: "text-emerald-500 dark:text-[#5EE89C]",
    bgClass: "bg-emerald-500 dark:bg-[#5EE89C]",
  },
  {
    textClass: "text-cyan-500 dark:text-[#34D399]",
    bgClass: "bg-cyan-500 dark:bg-[#34D399]",
  },
  {
    textClass: "text-teal-500 dark:text-[#2DD4BF]",
    bgClass: "bg-teal-500 dark:bg-[#2DD4BF]",
  },
  {
    textClass: "text-blue-500 dark:text-[#60A5FA]",
    bgClass: "bg-blue-500 dark:bg-[#60A5FA]",
  },
  {
    textClass: "text-rose-500 dark:text-[#FB7185]",
    bgClass: "bg-rose-500 dark:bg-[#FB7185]",
  },
  {
    textClass: "text-amber-500 dark:text-[#FBBF24]",
    bgClass: "bg-amber-500 dark:bg-[#FBBF24]",
  },
  {
    textClass: "text-violet-500 dark:text-[#A78BFA]",
    bgClass: "bg-violet-500 dark:bg-[#A78BFA]",
  },
  {
    textClass: "text-sky-500 dark:text-[#38BDF8]",
    bgClass: "bg-sky-500 dark:bg-[#38BDF8]",
  },
];

const formatAmount = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
    notation: amount >= 10_000_000 ? "compact" : "standard",
  }).format(amount);

const DONUT_RADIUS = 78;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

const ExpensesByCategory = ({
  initialBreakdown,
}: ExpensesByCategoryProps) => {
  const [period, setPeriod] = useState<ExpensePeriod>("This month");
  const [breakdown, setBreakdown] = useState(initialBreakdown);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const requestId = useRef(0);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const isChartInView = useInView(chartContainerRef, { once: true, amount: 0.2 });
  const prefersReducedMotion = useReducedMotion();

  const chartData = breakdown.categories;
  const totalExpense = breakdown.totalExpense;
  const topCategory = chartData[0];
  const previousExpense = breakdown.previousPeriodExpense;
  const expenseChange = totalExpense - previousExpense;
  const expenseChangePercent =
    previousExpense > 0
      ? Math.round((expenseChange / previousExpense) * 100)
      : null;
  const comparisonLabel =
    period === "This month"
      ? "vs. same period last month"
      : period === "This week"
        ? "vs. same days last week"
        : "vs. yesterday";
  const selectedTransactions = selectedCategory
    ? breakdown.transactions.filter(
        (transaction) => transaction.category === selectedCategory,
      )
    : [];
  const selectedPeriodLabel =
    EXPENSE_PERIODS.find((item) => item.value === period)?.label ?? period;

  const activeHighlightCategory = hoveredCategory ?? selectedCategory;

  const donutSegments = useMemo(() => {
    if (totalExpense <= 0 || chartData.length === 0) return [];

    const gap = chartData.length > 1 ? 6 : 0;
    let accumulatedLength = 0;

    return chartData.map((entry, index) => {
      const share = entry.amount / totalExpense;
      const rawLength = share * DONUT_CIRCUMFERENCE;
      const visibleLength = Math.max(rawLength - gap, 4);
      const offset = -accumulatedLength;
      accumulatedLength += rawLength;

      return {
        ...entry,
        color: COLOR_TOKENS[index % COLOR_TOKENS.length],
        sharePercent: Math.round(share * 100),
        visibleLength,
        offset,
      };
    });
  }, [chartData, totalExpense]);

  const activeSegment = activeHighlightCategory
    ? donutSegments.find((seg) => seg.category === activeHighlightCategory)
    : null;

  const handlePeriodChange = async (value: string | null) => {
    if (!value || !EXPENSE_PERIODS.some((item) => item.value === value)) return;

    const nextPeriod = value as ExpensePeriod;
    const currentRequest = ++requestId.current;
    setPeriod(nextPeriod);
    setSelectedCategory(null);
    setHoveredCategory(null);
    setLoadError(null);
    setIsLoading(true);

    try {
      const nextBreakdown = await getExpensesByCategory(nextPeriod);
      if (currentRequest === requestId.current) setBreakdown(nextBreakdown);
    } catch {
      if (currentRequest === requestId.current) {
        setLoadError("Could not load expenses. Please try again.");
      }
    } finally {
      if (currentRequest === requestId.current) setIsLoading(false);
    }
  };

  const handleCategorySelect = async (category: string) => {
    const nextCategory = selectedCategory === category ? null : category;
    const currentRequest = ++requestId.current;
    setSelectedCategory(nextCategory);
    setLoadError(null);

    if (!nextCategory) {
      setBreakdown((current) => ({
        ...current,
        transactions: [],
        hasMoreTransactions: false,
      }));
      setIsLoading(false);
      return;
    }

    setBreakdown((current) => ({
      ...current,
      transactions: [],
      hasMoreTransactions: false,
    }));
    setIsLoading(true);

    try {
      const nextBreakdown = await getExpensesByCategory(period, nextCategory);
      if (currentRequest === requestId.current) setBreakdown(nextBreakdown);
    } catch {
      if (currentRequest === requestId.current) {
        setLoadError("Could not load these transactions. Please try again.");
      }
    } finally {
      if (currentRequest === requestId.current) setIsLoading(false);
    }
  };

  const handleLoadMore = async () => {
    if (!selectedCategory || !breakdown.hasMoreTransactions || isLoading) return;

    const currentRequest = ++requestId.current;
    const offset = breakdown.transactions.length;
    setLoadError(null);
    setIsLoading(true);

    try {
      const nextBreakdown = await getExpensesByCategory(
        period,
        selectedCategory,
        offset,
      );
      if (currentRequest === requestId.current) {
        setBreakdown((current) => ({
          ...nextBreakdown,
          categories: current.categories,
          transactions: [...current.transactions, ...nextBreakdown.transactions],
        }));
      }
    } catch {
      if (currentRequest === requestId.current) {
        setLoadError("Could not load more transactions. Please try again.");
      }
    } finally {
      if (currentRequest === requestId.current) setIsLoading(false);
    }
  };

  return (
    <SpotlightCard
      as="section"
      aria-labelledby="expense-breakdown-title"
      className="h-full p-4 sm:p-6"
    >
      <header className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
            <PieChart className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700 dark:text-[#5EE89C]">
              Spending insights
            </p>
            <h2
              id="expense-breakdown-title"
              className="mt-0.5 text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-xl"
            >
              Spending snapshot & categories
            </h2>
          </div>
        </div>

        <Select value={period} onValueChange={handlePeriodChange}>
          <SelectTrigger
            aria-label="Filter expense breakdown by date"
            className="h-10 w-full rounded-xl border-slate-200 bg-slate-50 text-slate-900 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] sm:w-40"
          >
            <SelectValue placeholder="Choose period" />
          </SelectTrigger>
          <SelectContent>
            {EXPENSE_PERIODS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </header>

      <div
        className="mt-3.5 flex min-h-5 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-[#5F7A6C]"
        aria-live="polite"
      >
        <span>
          {selectedPeriodLabel} · {breakdown.transactionCount}{" "}
          {breakdown.transactionCount === 1 ? "expense" : "expenses"}
        </span>
        {isLoading && (
          <span className="font-semibold text-emerald-600 dark:text-[#5EE89C]">
            Updating…
          </span>
        )}
      </div>

      {loadError && (
        <p role="alert" className="mt-2 text-sm font-medium text-rose-600 dark:text-[#FB7185]">
          {loadError}
        </p>
      )}

      {chartData.length > 0 ? (
        <>
          <div className="mt-4 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(14rem,0.9fr)]">
            {/* Animated SVG Donut Chart */}
            <div className="flex flex-col items-center justify-center gap-4">
              <div
                ref={chartContainerRef}
                className="relative flex size-52 items-center justify-center sm:size-56"
              >
                <svg
                  viewBox="0 0 220 220"
                  className="size-full -rotate-90 overflow-visible"
                  role="img"
                  aria-label={`Expense distribution totaling ${formatAmount(totalExpense)}`}
                >
                  <circle
                    cx="110"
                    cy="110"
                    r={DONUT_RADIUS}
                    fill="none"
                    className="stroke-slate-100 dark:stroke-[#1A3327]"
                    strokeWidth="20"
                  />

                  {donutSegments.map((seg, idx) => {
                    const isHighlighted =
                      !activeHighlightCategory ||
                      activeHighlightCategory === seg.category;

                    return (
                      <motion.circle
                        key={seg.category}
                        cx="110"
                        cy="110"
                        r={DONUT_RADIUS}
                        fill="none"
                        stroke="currentColor"
                        className={seg.color.textClass}
                        strokeWidth={
                          activeHighlightCategory === seg.category ? 23 : 20
                        }
                        strokeLinecap="round"
                        strokeDasharray={`${seg.visibleLength} ${DONUT_CIRCUMFERENCE}`}
                        strokeDashoffset={seg.offset}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1 }
                            : { strokeDasharray: `0 ${DONUT_CIRCUMFERENCE}`, opacity: 0 }
                        }
                        animate={
                          isChartInView || prefersReducedMotion
                            ? {
                                strokeDasharray: `${seg.visibleLength} ${DONUT_CIRCUMFERENCE}`,
                                opacity: isHighlighted ? 1 : 0.28,
                              }
                            : undefined
                        }
                        transition={{
                          duration: prefersReducedMotion ? 0 : 0.8,
                          delay: prefersReducedMotion ? 0 : idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          cursor: "pointer",
                          filter:
                            activeHighlightCategory === seg.category
                              ? "drop-shadow(0 0 8px currentColor)"
                              : undefined,
                        }}
                        onMouseEnter={() => setHoveredCategory(seg.category)}
                        onMouseLeave={() => setHoveredCategory(null)}
                        onClick={() => void handleCategorySelect(seg.category)}
                      />
                    );
                  })}
                </svg>

                {/* Center Readout */}
                <div className="pointer-events-none absolute inset-8 flex flex-col items-center justify-center text-center">
                  <span className="max-w-[110px] truncate text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-[#5F7A6C]">
                    {activeSegment ? activeSegment.category : "Total Spent"}
                  </span>
                  <span className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-[#F4F9F6] sm:text-2xl">
                    {formatAmount(
                      activeSegment ? activeSegment.amount : totalExpense,
                    )}
                  </span>
                  {activeSegment && (
                    <span
                      className={`mt-0.5 font-mono text-[11px] font-semibold tabular-nums ${activeSegment.color.textClass}`}
                    >
                      {activeSegment.sharePercent}% of spend
                    </span>
                  )}
                </div>
              </div>

              {/* Interactive Category List with Progress Bars */}
              <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
                {donutSegments.map((item) => {
                  const isSelected = selectedCategory === item.category;
                  const isHovered = hoveredCategory === item.category;
                  const iconMeta = getCategoryIconMeta(item.category, "EXPENSE");
                  const CategoryIcon = iconMeta.icon;
                  return (
                    <motion.button
                      key={item.category}
                      type="button"
                      aria-pressed={isSelected}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.98 }}
                      onMouseEnter={() => setHoveredCategory(item.category)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      onClick={() => void handleCategorySelect(item.category)}
                      className={`flex min-h-12 min-w-0 cursor-pointer flex-col justify-center gap-2 rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-[#5EE89C] ${
                        isSelected || isHovered
                          ? "border-emerald-300 bg-emerald-50/70 dark:border-[#5EE89C]/40 dark:bg-[#183024]"
                          : "border-slate-200/80 bg-slate-50/80 hover:border-emerald-200 hover:bg-slate-100/70 dark:border-[#1C3629] dark:bg-[#13261D] dark:hover:border-[#5EE89C]/30 dark:hover:bg-[#183024]"
                      }`}
                    >
                      <div className="flex w-full min-w-0 items-center justify-between gap-2.5">
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${iconMeta.containerClass}`}
                          >
                            <CategoryIcon
                              className="w-4 h-4"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </span>
                          <span className="truncate text-xs font-semibold text-slate-900 dark:text-[#F4F9F6] sm:text-sm">
                            {item.category}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-[#F4F9F6]">
                          {formatAmount(item.amount)}
                        </span>
                      </div>

                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-[#162C21]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${item.color.bgClass}`}
                          style={{
                            width: `${Math.max(item.sharePercent, 4)}%`,
                          }}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Spending Snapshot Metrics */}
            <aside
              aria-labelledby="spending-snapshot-title"
              className="flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-[#1C3629] dark:bg-[#13261D]"
            >
              <div>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-100 bg-white text-cyan-600 shadow-2xs dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#2DD4BF]">
                    <Sparkles className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-700 dark:text-[#2DD4BF]">
                      Snapshot
                    </p>
                    <h3
                      id="spending-snapshot-title"
                      className="text-sm font-bold text-slate-900 dark:text-[#F4F9F6]"
                    >
                      Spending at a glance
                    </h3>
                  </div>
                </div>

                <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-3 xl:grid-cols-1">
                  <article className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-[#1C3629] dark:bg-[#0E1D16]">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-[#5F7A6C]">
                      Top category
                    </p>
                    <div className="mt-1 flex min-w-0 items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">
                        {topCategory?.category ?? "No expenses"}
                      </p>
                      {topCategory && (
                        <p className="shrink-0 font-mono text-xs font-bold tabular-nums text-emerald-700 dark:text-[#5EE89C]">
                          {formatAmount(topCategory.amount)}
                        </p>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600 dark:text-[#9BB3A7]">
                      {topCategory && totalExpense > 0
                        ? `${Math.round((topCategory.amount / totalExpense) * 100)}% of period spend`
                        : "Waiting for expenses."}
                    </p>
                  </article>

                  <article className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-[#1C3629] dark:bg-[#0E1D16]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-[#5F7A6C]">
                        Daily average
                      </p>
                      <CalendarDays
                        className="w-4 h-4 text-emerald-600 dark:text-[#5EE89C]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-[#F4F9F6]">
                      {formatAmount(breakdown.dailyAverage)}/day
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600 dark:text-[#9BB3A7]">
                      Across {selectedPeriodLabel.toLowerCase()}
                    </p>
                  </article>

                  <article className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-[#1C3629] dark:bg-[#0E1D16]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-[#5F7A6C]">
                        Period change
                      </p>
                      {expenseChange > 0 ? (
                        <ArrowUpRight
                          className="w-4 h-4 text-rose-600 dark:text-[#FB7185]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : expenseChange < 0 ? (
                        <ArrowDownRight
                          className="w-4 h-4 text-emerald-600 dark:text-[#5EE89C]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      ) : (
                        <Minus
                          className="w-4 h-4 text-slate-400 dark:text-[#5F7A6C]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p
                      className={`mt-1 font-mono text-sm font-bold tabular-nums ${
                        expenseChange > 0
                          ? "text-rose-600 dark:text-[#FB7185]"
                          : expenseChange < 0
                            ? "text-emerald-700 dark:text-[#5EE89C]"
                            : "text-slate-600 dark:text-[#9BB3A7]"
                      }`}
                    >
                      {expenseChange > 0 ? "+" : expenseChange < 0 ? "-" : ""}
                      {formatAmount(Math.abs(expenseChange))}
                      {expenseChangePercent !== null && (
                        <span className="ml-1 text-xs font-semibold">
                          ({expenseChangePercent > 0 ? "+" : ""}
                          {expenseChangePercent}%)
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-600 dark:text-[#9BB3A7]">
                      {expenseChangePercent === null && totalExpense > 0
                        ? `New spending ${comparisonLabel}`
                        : expenseChangePercent === null
                          ? `No spending ${comparisonLabel}`
                          : comparisonLabel}
                    </p>
                  </article>
                </div>
              </div>
            </aside>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-[#1C3629]">
            {selectedCategory ? (
              <div>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-[#5F7A6C]">
                      {selectedPeriodLabel}
                    </p>
                    <h3 className="mt-1 truncate text-base font-bold text-slate-900 dark:text-[#F4F9F6]">
                      {selectedCategory} transactions
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-slate-700 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#9BB3A7]">
                    {selectedTransactions.length}
                  </span>
                </div>

                {selectedTransactions.length > 0 ? (
                  <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-2xl border border-slate-200/80 bg-slate-50/70 px-3 dark:divide-[#1C3629] dark:border-[#1C3629] dark:bg-[#13261D]">
                    {selectedTransactions.map((transaction) => {
                      const rowIconMeta = getCategoryIconMeta(
                        selectedCategory,
                        "EXPENSE",
                      );
                      const RowCategoryIcon = rowIconMeta.icon;
                      return (
                      <article
                        key={transaction.id}
                        className="flex min-w-0 items-center justify-between gap-3 py-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${rowIconMeta.containerClass}`}
                          >
                            <RowCategoryIcon
                              className="w-4 h-4"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#F4F9F6]">
                              {transaction.title}
                            </p>
                            <time
                              className="mt-0.5 block text-xs text-slate-500 dark:text-[#5F7A6C]"
                              dateTime={transaction.date.toISOString()}
                            >
                              {transaction.date.toLocaleDateString("en-IN", {
                                timeZone: "Asia/Kolkata",
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </time>
                          </div>
                        </div>
                        <span className="shrink-0 whitespace-nowrap font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-[#F4F9F6]">
                          {formatAmount(transaction.amount)}
                        </span>
                      </article>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-600 dark:bg-[#13261D] dark:text-[#9BB3A7]">
                    No {selectedCategory.toLowerCase()} expenses for{" "}
                    {selectedPeriodLabel.toLowerCase()}.
                  </p>
                )}

                {breakdown.hasMoreTransactions && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => void handleLoadMore()}
                    className="mt-2 inline-flex min-h-9 cursor-pointer items-center rounded-xl px-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:text-[#5EE89C] dark:hover:bg-[#183024] dark:focus-visible:ring-[#5EE89C]"
                  >
                    {isLoading ? "Loading…" : "Load more transactions"}
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const firstCategory = chartData[0]?.category;
                  if (firstCategory) void handleCategorySelect(firstCategory);
                }}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-[#1C3629] dark:bg-[#13261D] dark:hover:border-[#5EE89C]/35 dark:hover:bg-[#183024] dark:focus-visible:ring-[#5EE89C]"
              >
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-900 dark:text-[#F4F9F6]">
                    Choose a category to inspect dated transactions
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-600 dark:text-[#9BB3A7]">
                    Tap any segment or category pill above.
                  </span>
                </span>
                <ChevronRight
                  className="w-4 h-4 shrink-0 text-emerald-600 transition group-hover:translate-x-0.5 dark:text-[#5EE89C]"
                  strokeWidth={1.75}
                />
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="mt-3 grid min-h-56 place-items-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-5 text-center dark:border-[#1C3629] dark:bg-[#13261D]">
          <div>
            <span className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-100 bg-white text-emerald-600 shadow-2xs dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#5EE89C]">
              <PieChart className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-slate-900 dark:text-[#F4F9F6]">
              No expenses for {selectedPeriodLabel.toLowerCase()}
            </p>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-slate-600 dark:text-[#9BB3A7]">
              Add an expense in this period and its category donut and dated transactions will appear here.
            </p>
          </div>
        </div>
      )}
    </SpotlightCard>
  );
};

export default ExpensesByCategory;
