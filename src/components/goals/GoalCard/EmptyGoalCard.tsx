import { Plus } from "lucide-react";
import { AddGoalDialog } from "../GoalsDialogbox/Dialogbox";

const EmptyGoalCard = () => {
  return (
    <AddGoalDialog>
      <button
        type="button"
        className="group flex h-full min-h-[25rem] w-full flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-slate-300 bg-white/90 p-6 text-center shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04)] transition duration-200 hover:-translate-y-1 hover:border-emerald-400 hover:bg-emerald-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8FAFC] dark:border-[#264D39] dark:bg-[#0E1D16]/85 dark:shadow-[0_18px_45px_-34px_rgba(0,0,0,0.85)] dark:hover:border-[#5EE89C]/50 dark:hover:bg-[#13261D] dark:focus-visible:ring-[#5EE89C] dark:focus-visible:ring-offset-[#08140E]"
      >
        <div className="flex size-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-100 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C] dark:group-hover:bg-[#183024]">
          <Plus className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h2 className="break-words text-lg font-bold text-slate-900 dark:text-[#F4F9F6] transition-colors sm:text-xl">
            Create New Goal
          </h2>
        </div>
        <p className="max-w-[240px] text-sm leading-6 text-slate-600 dark:text-[#9BB3A7]">
          Set a new financial goal and start saving.
        </p>
        <span className="mt-1 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors group-hover:bg-emerald-700 dark:bg-[#5EE89C] dark:text-[#05140C] dark:shadow-[0_0_20px_rgba(94,232,156,0.2)] dark:group-hover:bg-[#4AD688]">
          <Plus className="size-4" aria-hidden="true" /> Create goal
        </span>
      </button>
    </AddGoalDialog>
  );
};

export default EmptyGoalCard;

