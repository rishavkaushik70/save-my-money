import { getDashboardData } from "@/actions/dashboard";
import { getGoalsPageData } from "@/actions/goalsPage";
import type { User } from "@/types/auth";
import DashboardBentoGrid from "./DashboardBentoGrid";

type DashboardContentProps = {
  user: User;
};

export default async function DashboardContent({
  user,
}: DashboardContentProps) {
  const [{ hasGoals }, dashboardData] = await Promise.all([
    getGoalsPageData(),
    getDashboardData(),
  ]);

  const {
    transactions,
    hasTransaction,
    totalIncome,
    totalExpense,
    totalBalance,
    totalSavings,
    expenseBreakdown,
  } = dashboardData;

  const completedSteps = (hasTransaction ? 1 : 0) + (hasGoals ? 1 : 0);
  const progress = Math.round((completedSteps / 2) * 100);

  return (
    <div className="mx-auto w-full max-w-7xl min-w-0 space-y-4 px-3.5 pb-10 pt-5 sm:space-y-5 sm:px-6 lg:px-8">
      <DashboardBentoGrid
        user={user}
        progress={progress}
        hasTransaction={hasTransaction}
        hasGoals={hasGoals}
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        totalBalance={totalBalance}
        totalSavings={totalSavings}
        transactions={transactions}
        expenseBreakdown={expenseBreakdown}
      />
    </div>
  );
}
