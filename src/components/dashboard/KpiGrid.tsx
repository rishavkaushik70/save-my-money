"use client";

import SummaryCards from "./TransactionSummaryCard/SummaryCards";

type KpiGridProps = {
  totalIncome: number;
  totalExpense: number;
  totalBalance: number;
  totalSavings: number;
};

export function KpiGrid(props: KpiGridProps) {
  return <SummaryCards {...props} />;
}

export default KpiGrid;
