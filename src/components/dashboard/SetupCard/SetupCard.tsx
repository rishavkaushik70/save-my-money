import { ArrowUpRight, CheckCircle2, Plus, ReceiptText, Target } from "lucide-react";
import Link from "next/link";

import { AddGoalDialog } from "@/components/goals/GoalsDialogbox/Dialogbox";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog/add-transaction-dialog";
import { Button } from "@/components/ui/button";

type SetupCardProps = {
  hasTransaction: boolean;
  hasGoals: boolean;
};

const SetupCard = ({ hasTransaction, hasGoals }: SetupCardProps) => {
  const completedCount = Number(hasTransaction) + Number(hasGoals);

  return (
    <section className="flex h-full min-w-0 flex-col rounded-3xl border border-slate-200/60 bg-white p-3.5 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-none sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-emerald-700 dark:text-[#5EE89C]">
            Your next steps
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-xl">
            Build your money picture
          </h2>
          <p className="mt-1 text-sm leading-5 text-slate-600 dark:text-[#9BB3A7]">
            A couple of details make your dashboard more useful.
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:border-[#264D39] dark:bg-[#12291E] dark:text-[#5EE89C]">
          {completedCount}/2
        </span>
      </div>

      <div className="mt-5 flex flex-1 flex-col justify-evenly gap-2.5">
        <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-[#1C3629] dark:bg-[#13261D] sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-white text-emerald-700 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#5EE89C]">
              <ReceiptText className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">
                Track your transactions
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-[#9BB3A7]">
                Add income or an expense to start.
              </p>
            </div>
          </div>
          {hasTransaction ? (
            <span className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C] w-full sm:w-auto">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" /> Added
            </span>
          ) : (
            <AddTransactionDialog>
              <Button size="sm" className="h-9 shrink-0 justify-center rounded-xl bg-emerald-600 px-3 font-semibold text-white hover:bg-emerald-700 dark:bg-[#5EE89C] dark:text-[#05140C] dark:hover:bg-[#4AD688] w-full sm:w-auto">
                <Plus className="w-4 h-4 mr-1.5 stroke-[2.5]" /> Add now
              </Button>
            </AddTransactionDialog>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-[#1C3629] dark:bg-[#13261D] sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#9BB3A7]">
              <Target className="w-5 h-5 text-slate-500 dark:text-[#9BB3A7]" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-bold text-slate-900 dark:text-[#F4F9F6]">
                Set a money goal
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-[#9BB3A7]">
                Turn a plan into a clear target.
              </p>
            </div>
          </div>
          {hasGoals ? (
            <Link
              href="/goals"
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C] dark:hover:bg-[#5EE89C]/15 dark:focus-visible:ring-[#5EE89C] w-full sm:w-auto"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" /> View goals
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          ) : (
            <AddGoalDialog>
              <Button
                size="sm"
                variant="outline"
                className="h-9 shrink-0 justify-center rounded-xl border-slate-200 bg-white px-3 text-slate-700 hover:bg-slate-100 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#E6F2EC] dark:hover:bg-[#152B20] w-full sm:w-auto"
              >
                <Plus className="w-4 h-4 mr-1.5 stroke-[2.5]" /> Create goal
              </Button>
            </AddGoalDialog>
          )}
        </div>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-[#162C21]">
        <div
          className="h-full rounded-full bg-emerald-500 transition-[width] duration-500 dark:bg-[#5EE89C]"
          style={{ width: `${(completedCount / 2) * 100}%` }}
        />
      </div>
    </section>
  );
};

export default SetupCard;
