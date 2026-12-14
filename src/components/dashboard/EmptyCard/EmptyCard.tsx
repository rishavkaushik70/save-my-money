import { Button } from "../../ui/button";
import { Plus, Sparkles, Wallet } from "lucide-react";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog/add-transaction-dialog";
import SpotlightCard from "../SpotlightCard";

const EmptyCard = () => {
  return (
    <SpotlightCard className="flex min-w-0 min-h-[360px] h-full flex-col items-center justify-center gap-4 p-6 text-center sm:p-8">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
        <Wallet className="w-8 h-8 text-emerald-600 dark:text-[#5EE89C]" strokeWidth={1.75} aria-hidden="true" />
        <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-600 shadow-2xs dark:border-[#264D39] dark:bg-[#12291E] dark:text-[#5EE89C]">
          <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
        </span>
      </div>
      <div className="flex min-w-0 flex-col items-center gap-2">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-2xl">
          Nothing to show yet
        </h2>
        <p className="w-full max-w-sm text-sm leading-6 text-slate-600 dark:text-[#9BB3A7]">
          Add your first transaction to see your balance, reports, and insights here.
        </p>
      </div>
      <AddTransactionDialog>
        <Button className="mt-1 justify-center rounded-xl bg-emerald-600 px-5 font-semibold text-white shadow-sm hover:bg-emerald-700 dark:bg-[#5EE89C] dark:text-[#05140C] dark:shadow-[0_0_20px_rgba(94,232,156,0.2)] dark:hover:bg-[#4AD688]">
          <Plus className="w-4 h-4 mr-1.5 stroke-[2.5]" aria-hidden="true" />
          Add transaction
        </Button>
      </AddTransactionDialog>
    </SpotlightCard>
  );
};

export default EmptyCard;
