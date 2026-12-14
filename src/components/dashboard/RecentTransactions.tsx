"use client";

import type { Transaction } from "@/generated/prisma/client";
import RecentTransaction from "./RecentTransaction/RecentTransaction";

export function RecentTransactions({
  transactions,
}: {
  transactions: Transaction[];
}) {
  return <RecentTransaction transactions={transactions} />;
}

export default RecentTransactions;
