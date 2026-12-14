import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AddGoalDialog } from "../GoalsDialogbox/Dialogbox";
import GoalsEmptyAnimation from "./GoalsEmptyAnimation";

const EmptyState = () => {
  return (
    <div className="my-auto flex w-full flex-1 flex-col items-center justify-center gap-5 rounded-3xl border border-slate-200/80 bg-white px-4 py-10 text-center shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:px-6">
      <div className="w-full max-w-[260px] sm:max-w-[320px]">
        <GoalsEmptyAnimation />
      </div>
      <div className="max-w-lg space-y-2">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-3xl">
          No goals yet
        </h2>
        <p className="text-sm leading-6 text-slate-600 dark:text-[#9BB3A7] sm:text-base">
          Create your first goal and start your journey towards financial freedom
        </p>
      </div>
      <AddGoalDialog>
        <Button size="lg" className="mt-1 h-11 gap-2 rounded-2xl px-5 shadow-sm">
          <Plus className="size-4" aria-hidden="true" /> Create your first goal
        </Button>
      </AddGoalDialog>
    </div>
  );
};

export default EmptyState;
