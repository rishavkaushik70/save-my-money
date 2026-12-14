"use client";

import type { ExpenseBreakdown } from "@/lib/types/dashboard";
import ExpensesByCategory from "./ExpensesByCategory/ExpensesByCategory";

export function SpendingAnalytics({
  initialBreakdown,
}: {
  initialBreakdown: ExpenseBreakdown;
}) {
  return <ExpensesByCategory initialBreakdown={initialBreakdown} />;
}

export default SpendingAnalytics;
