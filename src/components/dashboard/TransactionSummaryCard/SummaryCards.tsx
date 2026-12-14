"use client";

import { PiggyBank, TrendingDown, TrendingUp, Wallet } from "lucide-react";

import SummaryCard from "./SummaryCard";

type SummaryCardsProps = {
  totalIncome: number;
  totalExpense: number;
  totalBalance: number;
  totalSavings: number;
};

const SummaryCards = ({
  totalIncome,
  totalExpense,
  totalBalance,
  totalSavings,
}: SummaryCardsProps) => {
  const savingsRate =
    totalIncome > 0 ? Math.round((totalSavings / totalIncome) * 100) : null;
  const expenseShare =
    totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : null;

  return (
    <section
      aria-label="Financial summary"
      className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
    >
      <SummaryCard
        title="Total Balance"
        amount={totalBalance}
        icon={Wallet}
        iconColor={
          totalBalance < 0
            ? "bg-rose-50 border-rose-100 text-rose-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#FB7185]"
            : "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#5EE89C]"
        }
        amountColor="text-slate-900 dark:text-[#F4F9F6]"
        badgeText={totalBalance >= 0 ? "Net positive" : "Deficit balance"}
        badgeTone={totalBalance >= 0 ? "positive" : "negative"}
        sparklinePoints={
          totalBalance >= 0
            ? "0,18 18,15 36,16 54,10 72,11 90,4"
            : "0,6 18,9 36,8 54,14 72,13 90,18"
        }
        sparklineStroke={
          totalBalance >= 0
            ? "text-emerald-500 dark:text-[#5EE89C]"
            : "text-rose-500 dark:text-[#FB7185]"
        }
      />

      <SummaryCard
        title="Total Income"
        amount={totalIncome}
        icon={TrendingUp}
        iconColor="bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#5EE89C]"
        amountColor="text-slate-900 dark:text-[#F4F9F6]"
        badgeText="All recorded inflow"
        badgeTone="positive"
        sparklinePoints="0,19 20,16 38,13 56,14 74,7 90,3"
        sparklineStroke="text-emerald-500 dark:text-[#5EE89C]"
      />

      <SummaryCard
        title="Total Expenses"
        amount={totalExpense}
        icon={TrendingDown}
        iconColor="bg-rose-50 border-rose-100 text-rose-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#FB7185]"
        amountColor="text-slate-900 dark:text-[#F4F9F6]"
        badgeText={
          expenseShare !== null ? `${expenseShare}% of income` : "Recorded outflow"
        }
        badgeTone="negative"
        sparklinePoints="0,16 18,12 36,15 54,9 72,13 90,7"
        sparklineStroke="text-rose-500 dark:text-[#FB7185]"
      />

      <SummaryCard
        title="Savings This Month"
        amount={totalSavings}
        icon={PiggyBank}
        iconColor={
          totalSavings < 0
            ? "bg-amber-50 border-amber-100 text-amber-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#FB7185]"
            : "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#5EE89C]"
        }
        amountColor="text-slate-900 dark:text-[#F4F9F6]"
        badgeText={
          savingsRate !== null
            ? `${savingsRate >= 0 ? "+" : ""}${savingsRate}% savings rate`
            : "Monthly net flow"
        }
        badgeTone={totalSavings >= 0 ? "positive" : "negative"}
        sparklinePoints={
          totalSavings >= 0
            ? "0,17 18,13 38,14 56,8 74,9 90,4"
            : "0,7 18,10 38,9 56,14 74,15 90,19"
        }
        sparklineStroke={
          totalSavings >= 0
            ? "text-emerald-500 dark:text-[#5EE89C]"
            : "text-rose-500 dark:text-[#FB7185]"
        }
      />
    </section>
  );
};

export default SummaryCards;
