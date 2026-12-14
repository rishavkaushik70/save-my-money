"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import type { Transaction } from "@/generated/prisma/client";
import type { ExpenseBreakdown } from "@/lib/types/dashboard";
import type { User } from "@/types/auth";

import AiQuickAddCard from "./AiQuickAddCard";
import KpiGrid from "./KpiGrid";
import RecentTransactions from "./RecentTransactions";
import SpendingAlert from "./SpendingAlert";
import SpendingAnalytics from "./SpendingAnalytics";
import TipSection from "./TipSection/TipSection";
import WelcomeCard from "./welcomeCard/WelcomeCard";

type DashboardBentoGridProps = {
  user: User;
  progress: number;
  hasTransaction: boolean;
  hasGoals: boolean;
  totalIncome: number;
  totalExpense: number;
  totalBalance: number;
  totalSavings: number;
  transactions: Transaction[];
  expenseBreakdown: ExpenseBreakdown;
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const aboveFoldContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const aboveFoldItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: EASE_OUT_EXPO,
    },
  },
};

export function DashboardBentoGrid({
  user,
  progress,
  hasTransaction,
  hasGoals,
  totalIncome,
  totalExpense,
  totalBalance,
  totalSavings,
  transactions,
  expenseBreakdown,
}: DashboardBentoGridProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-w-0 space-y-5">
      {/* Above-the-fold staggered Bento cascade: Row 1 + Alert + Row 2 */}
      <motion.div
        variants={aboveFoldContainer}
        initial={prefersReducedMotion ? false : "hidden"}
        animate="visible"
        className="space-y-5"
      >
        {/* Row 1: Hero Welcome (5 cols) + AI Quick Add (7 cols) */}
        <div className="grid min-w-0 grid-cols-12 items-start gap-5">
          <motion.div
            variants={aboveFoldItem}
            className="col-span-12 min-w-0 lg:col-span-5"
          >
            <WelcomeCard
              user={user}
              progress={progress}
              hasTransaction={hasTransaction}
              hasGoals={hasGoals}
            />
          </motion.div>

          <motion.div
            variants={aboveFoldItem}
            className="col-span-12 min-w-0 lg:col-span-7"
          >
            <AiQuickAddCard />
          </motion.div>
        </div>

        {/* Conditional Spending Limit Alert */}
        <motion.div variants={aboveFoldItem} className="min-w-0">
          <SpendingAlert monthlyExpense={expenseBreakdown.totalExpense} />
        </motion.div>

        {/* Row 2: 4 KPI Metric Cards */}
        <motion.div variants={aboveFoldItem} className="min-w-0">
          <KpiGrid
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            totalBalance={totalBalance}
            totalSavings={totalSavings}
          />
        </motion.div>
      </motion.div>

      {/* Scroll-triggered Row 3: Donut Analytics (7 cols) + Recent Transactions (5 cols) */}
      <motion.section
        aria-label="Spending analytics and recent activity"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
        className="grid min-w-0 grid-cols-12 items-stretch gap-5"
      >
        <div className="col-span-12 min-w-0 lg:col-span-7">
          <SpendingAnalytics
            key={transactions[0]?.id ?? "empty"}
            initialBreakdown={expenseBreakdown}
          />
        </div>

        <div className="col-span-12 min-w-0 lg:col-span-5">
          <RecentTransactions transactions={transactions} />
        </div>
      </motion.section>

      {/* Scroll-triggered Row 4: Smart Money Insight Banner */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.44, ease: EASE_OUT_EXPO }}
        className="min-w-0"
      >
        <TipSection
          hasTransaction={hasTransaction}
          totalExpense={totalExpense}
          totalSavings={totalSavings}
        />
      </motion.div>
    </div>
  );
}

export default DashboardBentoGrid;
