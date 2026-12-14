import { ArrowUpRight, CircleArrowDown, Wallet } from "lucide-react";
import SummaryCard from "./Summarycard";

type TransactionSummaryProps = {
  totalTransactions: number;
  totalIncome: number;
  totalExpense: number;
};

const TransactionSummary = ({
  totalTransactions,
  totalIncome,
  totalExpense,
}: TransactionSummaryProps) => {
  return (
    <section
      aria-label="Transaction summary"
      className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
    >
      <SummaryCard
        title="Total Transactions"
        amount={totalTransactions}
        icon={Wallet}
        amountClassName="text-slate-900 dark:text-[#F4F9F6]"
        showCurrency={false}
      />

      <SummaryCard
        title="Total Income"
        amount={totalIncome}
        icon={CircleArrowDown}
      />

      <SummaryCard
        title="Total Expenses"
        amount={totalExpense}
        icon={ArrowUpRight}
        iconClassName="border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#FB7185]/20 dark:bg-[#FB7185]/10 dark:text-[#FB7185]"
        amountClassName="text-rose-600 dark:text-[#FB7185]"
      />
    </section>
  );
};

export default TransactionSummary;
