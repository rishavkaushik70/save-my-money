"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  EllipsisVertical,
  Pencil,
} from "lucide-react";
import { Transaction } from "@/generated/prisma/client";
import Link from "next/link";
import { getCategoryIconMeta } from "@/lib/constants/category-icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TransactionDialog } from "@/components/transactions/AddTransactionDialog/add-transaction-dialog";
import SpotlightCard from "../SpotlightCard";

type RecentTransactionProps = {
  transactions: Transaction[];
};

const RecentTransaction = ({ transactions }: RecentTransactionProps) => {
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const prefersReducedMotion = useReducedMotion();

  return (
    <SpotlightCard as="section" className="h-full p-3.5 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
            <Activity className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700 dark:text-[#5EE89C]">
              Your activity
            </p>
            <h2 className="mt-0.5 truncate text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-xl">
              Recent transactions
            </h2>
          </div>
        </div>
        <Link
          href="/transaction"
          className="group/view inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-emerald-800 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#E6F2EC] dark:hover:border-[#5EE89C]/35 dark:hover:bg-[#152B20]"
        >
          <span>View all</span>
          <ArrowUpRight
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover/view:translate-x-0.5 group-hover/view:-translate-y-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </Link>
      </div>

      {transactions.length > 0 ? (
        <div className="mt-3.5 divide-y divide-slate-100 dark:divide-[#1C3629]">
          <AnimatePresence initial={false}>
            {transactions.map((data) => {
              const iconMeta = getCategoryIconMeta(data.category, data.type);
              const Icon = iconMeta.icon;
              const transactionDate = new Date(data.date);
              const isIncome = data.type === "INCOME";

              return (
                <motion.article
                  layout={!prefersReducedMotion}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: -8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? undefined : { opacity: 0, y: 8 }
                  }
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="flex min-w-0 items-center justify-between gap-2.5 rounded-xl px-2 py-2.5 transition-colors hover:bg-slate-50/70 dark:hover:bg-[#183024] sm:gap-3 sm:px-2.5 sm:py-3"
                  key={data.id}
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <span
                      className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border ${
                        isIncome
                          ? "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#5EE89C]"
                          : iconMeta.containerClass
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-[#F4F9F6]">
                        {data.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-[#5F7A6C]">
                        {data.category} · {data.type.toLowerCase()}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    <div className="text-right">
                      <span
                        className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-xs font-bold tabular-nums ${
                          isIncome
                            ? "border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]"
                            : "border-rose-100 bg-rose-50 text-rose-600 dark:border-[#FB7185]/20 dark:bg-[#FB7185]/10 dark:text-[#FB7185]"
                        }`}
                      >
                        {isIncome ? "+" : "-"}₹
                        {data.amount.toLocaleString("en-IN")}
                      </span>
                      <time
                        className="mt-1 block text-[10px] font-medium text-slate-500 dark:text-[#5F7A6C] sm:text-[11px]"
                        dateTime={transactionDate.toISOString()}
                      >
                        {transactionDate.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </time>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-9 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-[#9BB3A7] dark:hover:bg-[#13261D] dark:hover:text-[#F4F9F6]"
                            aria-label={`Options for ${data.title}`}
                          >
                            <EllipsisVertical className="w-4 h-4" strokeWidth={1.75} />
                          </Button>
                        }
                      />
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditingTransaction(data);
                          }}
                        >
                          <Pencil className="w-4 h-4" strokeWidth={1.75} />
                          Edit
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center dark:border-[#1C3629] dark:bg-[#13261D]">
          <p className="text-sm font-semibold text-slate-900 dark:text-[#F4F9F6]">
            No transactions yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#9BB3A7]">
            Add one with AI Quick Add to see your activity feed here.
          </p>
        </div>
      )}

      <TransactionDialog
        transaction={editingTransaction}
        open={editingTransaction !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingTransaction(null);
          }
        }}
      />
    </SpotlightCard>
  );
};

export default RecentTransaction;
