"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarRange,
  ChartNoAxesCombined,
  Crown,
  Download,
  Lock,
  PiggyBank,
  ReceiptText,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { exportReportData } from "@/actions/reports";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { normalizeCategory } from "@/lib/constants/transaction";

const REPORT_RANGES = [
  { value: "THIS_MONTH", label: "This month" },
  { value: "LAST_3_MONTHS", label: "Last 3 months" },
  { value: "LAST_6_MONTHS", label: "Last 6 months" },
  { value: "THIS_YEAR", label: "This year" },
  { value: "ALL_TIME", label: "All time" },
] as const;

type ReportRange = (typeof REPORT_RANGES)[number]["value"];
type ReportTransaction = {
  id: string;
  title: string;
  category: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  date: Date;
};
type ReportGoal = {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
};
type ReportsPageProps = {
  transactions: ReportTransaction[];
  goals: ReportGoal[];
  asOf: Date;
  hasAdvancedReports?: boolean;
  hasExportReports?: boolean;
  tier?: string;
};
type TrendPoint = {
  label: string;
  tooltipLabel: string;
  income: number;
  expenses: number;
};

const CATEGORY_BAR_CLASSES = [
  "bg-emerald-600 dark:bg-[#5EE89C]",
  "bg-emerald-500 dark:bg-[#34D399]",
  "bg-teal-500 dark:bg-[#2DD4BF]",
  "bg-blue-600 dark:bg-[#60A5FA]",
  "bg-amber-500 dark:bg-[#FBBF24]",
  "bg-rose-600 dark:bg-[#FB7185]",
  "bg-violet-600 dark:bg-[#A78BFA]",
  "bg-cyan-600 dark:bg-[#22D3EE]",
];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatCompactCurrency = (amount: number) =>
  `₹${new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount)}`;

const rangeLabel = (range: ReportRange) =>
  REPORT_RANGES.find((option) => option.value === range)?.label ?? "Last 6 months";

function getRangeStart(range: ReportRange, now: Date) {
  switch (range) {
    case "THIS_MONTH":
      return new Date(now.getFullYear(), now.getMonth(), 1);
    case "LAST_3_MONTHS":
      return new Date(now.getFullYear(), now.getMonth() - 2, 1);
    case "LAST_6_MONTHS":
      return new Date(now.getFullYear(), now.getMonth() - 5, 1);
    case "THIS_YEAR":
      return new Date(now.getFullYear(), 0, 1);
    case "ALL_TIME":
      return null;
  }
}

function getTrendData(
  range: ReportRange,
  transactions: ReportTransaction[],
  now: Date,
): TrendPoint[] {
  if (range === "THIS_MONTH") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const points: TrendPoint[] = [];
    for (
      const cursor = new Date(start);
      cursor <= end;
      cursor.setDate(cursor.getDate() + 1)
    ) {
      const date = new Date(cursor);
      points.push({
        label: String(date.getDate()),
        tooltipLabel: date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        income: 0,
        expenses: 0,
      });
    }

    const byDay = new Map(points.map((point) => [Number(point.label), point]));
    for (const transaction of transactions) {
      const date = new Date(transaction.date);
      if (
        date.getFullYear() !== now.getFullYear() ||
        date.getMonth() !== now.getMonth()
      ) {
        continue;
      }
      const point = byDay.get(date.getDate());
      if (!point) continue;
      if (transaction.type === "INCOME") point.income += transaction.amount;
      else point.expenses += transaction.amount;
    }
    return points;
  }

  const monthCount =
    range === "LAST_3_MONTHS"
      ? 3
      : range === "LAST_6_MONTHS"
        ? 6
        : range === "THIS_YEAR"
          ? now.getMonth() + 1
          : 12;
  const points = Array.from({ length: monthCount }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - monthCount + index + 1,
      1,
    );
    return {
      label: date.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit",
      }),
      tooltipLabel: date.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
      income: 0,
      expenses: 0,
    };
  });

  for (const transaction of transactions) {
    const date = new Date(transaction.date);
    const monthsAgo =
      (now.getFullYear() - date.getFullYear()) * 12 +
      now.getMonth() -
      date.getMonth();
    const point = points[monthCount - 1 - monthsAgo];
    if (!point) continue;
    if (transaction.type === "INCOME") point.income += transaction.amount;
    else point.expenses += transaction.amount;
  }
  return points;
}

function MetricCard({
  title,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: "emerald" | "rose" | "violet" | "blue";
}) {
  const tones = {
    emerald: "border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]",
    rose: "border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#FB7185]/20 dark:bg-[#FB7185]/10 dark:text-[#FB7185]",
    violet: "border border-teal-200 bg-teal-50 text-teal-600 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#2DD4BF]",
    blue: "border border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-400",
  };

  return (
    <article className="group relative min-w-0 overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] transition duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] dark:hover:border-[#5EE89C]/35 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-[#5F7A6C]">
            {title}
          </p>
          <p className="mt-3 break-words text-2xl font-bold leading-tight tracking-tight text-slate-900 dark:text-[#F4F9F6] tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-xs font-medium leading-5 text-slate-600 dark:text-[#9BB3A7]">{detail}</p>
    </article>
  );
}

function ReportsPage({
  transactions,
  goals,
  asOf,
  hasAdvancedReports = true,
  hasExportReports = false,
  tier = "FREE",
}: ReportsPageProps) {
  const [range, setRange] = useState<ReportRange>("LAST_6_MONTHS");
  const [isExporting, setIsExporting] = useState(false);
  const selectedRangeLabel = rangeLabel(range);
  const start = useMemo(() => getRangeStart(range, asOf), [range, asOf]);

  const periodTransactions = useMemo(
    () =>
      transactions.filter((transaction) => {
        const date = new Date(transaction.date);
        return date <= asOf && (!start || date >= start);
      }),
    [transactions, asOf, start],
  );
  const incomeTransactions = useMemo(
    () => periodTransactions.filter((transaction) => transaction.type === "INCOME"),
    [periodTransactions],
  );
  const expenseTransactions = useMemo(
    () => periodTransactions.filter((transaction) => transaction.type === "EXPENSE"),
    [periodTransactions],
  );
  const totalIncome = incomeTransactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );
  const totalExpenses = expenseTransactions.reduce(
    (total, transaction) => total + transaction.amount,
    0,
  );
  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;
  const hasTransactions = periodTransactions.length > 0;

  const trendData = useMemo(
    () => getTrendData(range, periodTransactions, asOf),
    [range, periodTransactions, asOf],
  );
  const hasTrendActivity = trendData.some(
    (point) => point.income > 0 || point.expenses > 0,
  );
  const allExpenseCategories = useMemo(() => {
    const totals = new Map<string, number>();
    for (const transaction of expenseTransactions) {
      const canonicalCategory =
        normalizeCategory(transaction.category, "EXPENSE") || "Other Expense";
      totals.set(
        canonicalCategory,
        (totals.get(canonicalCategory) ?? 0) + transaction.amount,
      );
    }
    return Array.from(totals, ([category, amount]) => ({ category, amount }))
      .sort((first, second) => second.amount - first.amount);
  }, [expenseTransactions]);
  const expenseCategories = allExpenseCategories.slice(0, 6);
  const totalExpenseForMix = totalExpenses;
  const largestExpense = expenseTransactions.reduce<ReportTransaction | null>(
    (largest, transaction) =>
      !largest || transaction.amount > largest.amount ? transaction : largest,
    null,
  );
  const recentTransactions = [...periodTransactions]
    .sort(
      (first, second) =>
        new Date(second.date).getTime() - new Date(first.date).getTime(),
    )
    .slice(0, 5);
  const totalGoalTarget = goals.reduce((total, goal) => total + goal.targetAmount, 0);
  const totalGoalSaved = goals.reduce((total, goal) => total + goal.currentAmount, 0);
  const goalProgress =
    totalGoalTarget > 0
      ? Math.min(100, (totalGoalSaved / totalGoalTarget) * 100)
      : 0;

  const handleExport = async () => {
    if (!hasExportReports) {
      toast.error(
        "Exporting reports is an exclusive feature of the Premium plan (₹999/mo). Please upgrade to Premium."
      );
      return;
    }

    try {
      setIsExporting(true);
      const result = await exportReportData("csv");
      if (!result.success || !result.data) {
        toast.error(result.error || "Failed to export report data.");
        return;
      }

      const url = URL.createObjectURL(
        new Blob([`\uFEFF${result.data}`], { type: "text/csv;charset=utf-8" })
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download =
        result.filename || `save-my-money-report-${range.toLowerCase()}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Report data exported successfully!");
    } catch (err) {
      console.error("Export error:", err);
      toast.error("An error occurred during export.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-w-0 w-full space-y-5 bg-[#F8FAFC] px-4 pb-8 pt-5 dark:bg-[#08140E] sm:space-y-6 sm:px-6 sm:pt-6 lg:px-8 2xl:px-10">
      <header className="flex min-w-0 flex-col justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:p-6 lg:flex-row lg:items-center">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:border-[#264D39] dark:bg-[#12291E] dark:text-[#5EE89C]">
            <ChartNoAxesCombined className="size-3.5" aria-hidden="true" />
            Your money, in focus · {tier} Plan
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-3xl">
            Financial reports
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 dark:text-[#9BB3A7]">
            Follow your cash flow, understand your spending, and see how your savings goals are moving.
          </p>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row lg:w-auto">
          <Select
            value={range}
            onValueChange={(value) => value && setRange(value as ReportRange)}
          >
            <SelectTrigger
              aria-label="Choose report date range"
              className="h-11 w-full rounded-xl border-slate-200 bg-white text-slate-900 shadow-sm dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] sm:w-44"
            >
              <CalendarRange
                className="size-4 text-emerald-600 dark:text-[#5EE89C]"
                aria-hidden="true"
              />
              <SelectValue>{selectedRangeLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {REPORT_RANGES.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl border-slate-200 bg-white text-slate-700 shadow-sm hover:border-emerald-300 hover:bg-slate-50 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#E6F2EC] dark:hover:border-[#5EE89C]/40 dark:hover:bg-[#183024]"
            onClick={handleExport}
            disabled={!hasTransactions || isExporting}
          >
            <Download aria-hidden="true" />
            {isExporting ? "Exporting…" : "Export CSV"}
            {!hasExportReports && (
              <span className="ml-1 inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:border-[#FBBF24]/25 dark:bg-[#FBBF24]/10 dark:text-[#FBBF24]">
                <Crown className="size-2.5" />
                Premium
              </span>
            )}
          </Button>
        </div>
      </header>

      <section
        aria-label={`${selectedRangeLabel} financial summary`}
        className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <MetricCard
          title="Income"
          value={formatCurrency(totalIncome)}
          detail={`${selectedRangeLabel} · ${incomeTransactions.length} deposits`}
          icon={ArrowDownLeft}
          tone="emerald"
        />
        <MetricCard
          title="Expenses"
          value={formatCurrency(totalExpenses)}
          detail={`${selectedRangeLabel} · ${expenseTransactions.length} purchases`}
          icon={ArrowUpRight}
          tone="rose"
        />
        <MetricCard
          title="Net savings"
          value={formatCurrency(netSavings)}
          detail="Income left after recorded expenses"
          icon={Wallet}
          tone="violet"
        />
        <MetricCard
          title="Savings rate"
          value={`${savingsRate.toFixed(1)}%`}
          detail="Net savings as a share of income"
          icon={PiggyBank}
          tone="blue"
        />
      </section>

      {!hasAdvancedReports ? (
        <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 text-center shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:p-12">
          <div className="mx-auto flex max-w-lg flex-col items-center">
            <span className="flex size-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600 shadow-xs dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
              <Lock className="size-7" />
            </span>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:border-[#264D39] dark:bg-[#12291E] dark:text-[#5EE89C]">
              <Crown className="size-3.5" />
              Pro & Premium Analytics
            </div>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-3xl">
              Unlock Advanced Analytics & Trends
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-[#9BB3A7]">
              You are currently viewing basic summary metrics. Upgrade to <strong className="text-slate-900 dark:text-[#F4F9F6]">Pro (₹499/mo)</strong> or <strong className="text-slate-900 dark:text-[#F4F9F6]">Premium</strong> to unlock interactive income vs expenses bar charts, monthly cash flow trends, category distributions, and automated savings analysis.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/pricing"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 dark:bg-[#5EE89C] dark:text-[#05140C] dark:shadow-[0_0_20px_rgba(94,232,156,0.2)] dark:hover:bg-[#4AD688]"
              >
                <Sparkles className="size-4" />
                Upgrade to Pro
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(18rem,0.85fr)]">
        <article className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-[#5EE89C]">
                Cash flow
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6]">
                Income vs expenses
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#9BB3A7]">
                {range === "THIS_MONTH"
                  ? "Daily totals for this month"
                  : range === "ALL_TIME"
                    ? "Monthly trend · last 12 months"
                    : `Monthly totals · ${selectedRangeLabel.toLowerCase()}`}
              </p>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:border-[#1C3629] dark:bg-[#13261D] dark:text-[#9BB3A7]">
              <span className="size-2 rounded-full bg-emerald-600 dark:bg-[#5EE89C]" /> Income
              <span className="ml-1 size-2 rounded-full bg-rose-600 dark:bg-[#FB7185]" /> Expenses
            </span>
          </div>

          {hasTrendActivity ? (
            <div className="mt-4 h-72 min-w-0 sm:h-80" aria-label="Income and expenses chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={trendData}
                  margin={{ top: 12, right: 4, left: 4, bottom: 4 }}
                >
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="4 5"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={range === "THIS_MONTH" ? 14 : 8}
                  />
                  <YAxis
                    width={58}
                    tickFormatter={formatCompactCurrency}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.tooltipLabel ?? ""
                    }
                    formatter={(value, name) => [
                      formatCurrency(Number(value ?? 0)),
                      name,
                    ]}
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--border)",
                      borderRadius: "14px",
                      color: "var(--foreground)",
                      boxShadow: "0 14px 36px -16px rgba(15, 23, 42, 0.25)",
                    }}
                    itemStyle={{ color: "var(--foreground)" }}
                    cursor={{ fill: "color-mix(in srgb, var(--primary) 10%, transparent)" }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={30}
                    formatter={(value) => (
                      <span className="text-xs font-medium text-slate-600 dark:text-[#9BB3A7]">
                        {value}
                      </span>
                    )}
                  />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="var(--primary)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="var(--destructive)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-4 flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/75 px-5 text-center dark:border-[#264D39] dark:bg-[#13261D]">
              <span className="flex size-12 items-center justify-center rounded-2xl border border-emerald-200 bg-white text-emerald-600 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#5EE89C]">
                <ReceiptText className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">
                {periodTransactions.length > 0 && range === "ALL_TIME"
                  ? "No cash flow in the latest 12 months"
                  : `No activity in ${selectedRangeLabel.toLowerCase()}`}
              </h3>
              <p className="mt-1 max-w-sm text-xs leading-5 text-slate-600 dark:text-[#9BB3A7]">
                {periodTransactions.length > 0 && range === "ALL_TIME"
                  ? "Your totals and activity below still include your full transaction history."
                  : "Add income or expenses to see your cash flow report here."}
              </p>
              <Link
                href="/transaction"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 dark:text-[#5EE89C] dark:hover:text-[#4AD688]"
              >
                Go to transactions
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </article>

        <article className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-[#5EE89C]">
                Where it goes
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6]">
                Spending by category
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#9BB3A7]">
                {formatCurrency(totalExpenses)} across this period
              </p>
            </div>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
              <Target className="size-5" aria-hidden="true" />
            </span>
          </div>

          {expenseCategories.length > 0 ? (
            <div className="mt-6 space-y-4">
              {expenseCategories.map((item, index) => {
                const percentage = totalExpenseForMix
                  ? (item.amount / totalExpenseForMix) * 100
                  : 0;
                const colorClass = CATEGORY_BAR_CLASSES[index % CATEGORY_BAR_CLASSES.length];
                return (
                  <div key={item.category}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`size-2.5 shrink-0 rounded-full ${colorClass}`}
                        />
                        <span className="truncate font-semibold text-slate-900 dark:text-[#F4F9F6]">
                          {item.category}
                        </span>
                      </div>
                      <span className="shrink-0 text-right text-xs font-bold tabular-nums text-slate-900 dark:text-[#F4F9F6]">
                        {formatCurrency(item.amount)}
                        <span className="ml-1.5 font-medium text-slate-500 dark:text-[#5F7A6C]">
                          {Math.round(percentage)}%
                        </span>
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-[#162C21]">
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ${colorClass}`}
                        style={{
                          width: `${Math.max(percentage, item.amount > 0 ? 2 : 0)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
              {allExpenseCategories.length > 6 && (
                <p className="pt-1 text-xs text-slate-600 dark:text-[#9BB3A7]">
                  Showing your 6 highest spending categories.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50/75 px-4 py-8 text-center dark:border-[#264D39] dark:bg-[#13261D]">
              <p className="text-sm font-semibold text-slate-900 dark:text-[#F4F9F6]">
                No expenses in this range
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#9BB3A7]">
                Your expense categories will appear here when recorded.
              </p>
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4 dark:border-[#1C3629]">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-[#5F7A6C]">
                  Largest expense
                </p>
                {largestExpense ? (
                  <p className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">
                    {largestExpense.title}{" "}
                    <span className="font-medium text-slate-600 dark:text-[#9BB3A7]">
                      · {largestExpense.category}
                    </span>
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-slate-600 dark:text-[#9BB3A7]">No expenses yet</p>
                )}
              </div>
              {largestExpense && (
                <span className="shrink-0 text-sm font-bold text-rose-600 dark:text-[#FB7185] tabular-nums">
                  {formatCurrency(largestExpense.amount)}
                </span>
              )}
            </div>
          </div>
        </article>
      </section>

      <section className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <article className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-[#5EE89C]">
                Activity
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6]">
                Recent transactions
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#9BB3A7]">
                Latest activity in {selectedRangeLabel.toLowerCase()}
              </p>
            </div>
            <Link
              href="/transaction"
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#E6F2EC] dark:hover:border-[#5EE89C]/40 dark:hover:bg-[#183024] dark:hover:text-[#5EE89C]"
            >
              View all <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentTransactions.length > 0 ? (
            <div className="mt-4 divide-y divide-slate-100 dark:divide-[#1C3629]">
              {recentTransactions.map((transaction) => {
                const isIncome = transaction.type === "INCOME";
                return (
                  <div
                    key={transaction.id}
                    className="flex min-w-0 items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                        isIncome
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]"
                          : "border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#FB7185]/20 dark:bg-[#FB7185]/10 dark:text-[#FB7185]"
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="size-5" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="size-5" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">
                        {transaction.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-[#9BB3A7]">
                        {transaction.category} ·{" "}
                        {new Date(transaction.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-sm font-bold tabular-nums ${
                        isIncome ? "text-emerald-700 dark:text-[#5EE89C]" : "text-rose-600 dark:text-[#FB7185]"
                      }`}
                    >
                      {isIncome ? "+" : "−"}
                      {formatCurrency(transaction.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-8 text-center dark:border-[#1C3629] dark:bg-[#13261D]">
              <p className="text-sm font-semibold text-slate-900 dark:text-[#F4F9F6]">
                Nothing to show yet
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-[#9BB3A7]">
                Transactions from this period will show up here.
              </p>
            </div>
          )}
        </article>

        <article className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700 dark:text-[#5EE89C]">
                At a glance
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6]">
                A clearer money picture
              </h2>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 shadow-sm dark:border-[#1C3629] dark:bg-[#13261D]">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-teal-200 bg-white text-teal-600 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#2DD4BF]">
                <PiggyBank className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">
                    Savings goals
                  </p>
                  {goals.length > 0 && (
                    <span className="text-xs font-bold text-emerald-700 dark:text-[#5EE89C] tabular-nums">
                      {Math.round(goalProgress)}%
                    </span>
                  )}
                </div>
                {goals.length > 0 ? (
                  <>
                    <p className="mt-1 text-xs text-slate-600 dark:text-[#9BB3A7]">
                      {formatCurrency(totalGoalSaved)} saved of{" "}
                      {formatCurrency(totalGoalTarget)} across {goals.length}{" "}
                      {goals.length === 1 ? "goal" : "goals"}
                    </p>
                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200/70 dark:bg-[#162C21]"
                      role="progressbar"
                      aria-label="Overall savings goal progress"
                      aria-valuenow={Math.round(goalProgress)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-cyan-500 transition-[width] dark:from-[#059669] dark:via-[#5EE89C] dark:to-[#2DD4BF]"
                        style={{ width: `${goalProgress}%` }}
                      />
                    </div>
                  </>
                ) : (
                  <p className="mt-1 text-xs text-slate-600 dark:text-[#9BB3A7]">
                    Add a savings goal to track progress alongside your reports.
                  </p>
                )}
                <Link
                  href="/goals"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 dark:text-[#5EE89C] dark:hover:text-[#4AD688]"
                >
                  {goals.length > 0 ? "View goals" : "Create a goal"}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 dark:border-[#1C3629] dark:bg-[#13261D]">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200 bg-white text-emerald-600 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#5EE89C]">
              <ChartNoAxesCombined className="size-4" aria-hidden="true" />
            </span>
            <p className="min-w-0 text-xs leading-5 text-slate-600 dark:text-[#9BB3A7]">
              {periodTransactions.length === 0
                ? "Record a transaction to start building your financial history."
                : netSavings >= 0
                  ? `You kept ${formatCurrency(netSavings)} after expenses during ${selectedRangeLabel.toLowerCase()}.`
                  : `Expenses were ${formatCurrency(Math.abs(netSavings))} higher than income during ${selectedRangeLabel.toLowerCase()}.`}
            </p>
          </div>
        </article>
      </section>
        </>
      )}
    </div>
  );
}

export default ReportsPage;
