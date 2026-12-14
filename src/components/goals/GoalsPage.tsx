import { Crown, Plus, Sparkles } from "lucide-react";
import Link from "next/link";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getUserEntitlements } from "@/lib/subscriptions/entitlements";
import { Button } from "../ui/button";
import EmptyState from "./EmptyState/EmptyState";
import GoalList from "./GoalList/GoalList";
import { getGoalsPageData } from "@/actions/goalsPage";
import { AddGoalDialog } from "./GoalsDialogbox/Dialogbox";

const GoalsPage = async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  const [{ allGoals, hasGoals }, entitlements] = await Promise.all([
    getGoalsPageData(),
    session ? getUserEntitlements(session.user.id) : null,
  ]);

  const maxGoals = entitlements?.limits.maxGoals ?? 1;
  const isGoalLimitReached = allGoals.length >= maxGoals;

  return (
    <div className="min-h-[calc(100vh-68px)] w-full min-w-0 space-y-6 bg-[#F8FAFC] px-4 pb-8 pt-5 dark:bg-[#08140E] sm:px-6 sm:pt-6 lg:px-8 2xl:px-10">
      <header className="flex min-w-0 flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_20px_-2px_rgba(16,24,40,0.04),0_2px_8px_-1px_rgba(16,24,40,0.02)] dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-[0_18px_50px_-34px_rgba(0,0,0,0.85)] sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-700 dark:border-[#264D39] dark:bg-[#12291E] dark:text-[#5EE89C]">
              <Sparkles className="size-3.5" aria-hidden="true" /> Your financial plan
            </p>
            {entitlements && (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-[#1C3629] dark:bg-[#13261D] dark:text-[#9BB3A7]">
                {entitlements.tier === "FREE" ? "Free Plan: 1 Goal Limit" : `${entitlements.tier} Plan: Unlimited Goals`}
              </span>
            )}
          </div>
          <h1 className="mt-3 break-words text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-3xl">
            Goals that move you forward
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 dark:text-[#9BB3A7] sm:text-base">
            Keep your savings targets in view and celebrate every step closer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isGoalLimitReached && entitlements?.tier === "FREE" ? (
            <Link
              href="/pricing"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 dark:bg-[#5EE89C] dark:text-[#05140C] dark:shadow-[0_0_20px_rgba(94,232,156,0.2)] dark:hover:bg-[#4AD688]"
            >
              <Crown className="size-4" />
              Upgrade to Pro for Unlimited
            </Link>
          ) : (
            hasGoals && (
              <AddGoalDialog>
                <Button className="h-11 w-full shrink-0 gap-2 rounded-2xl px-5 shadow-sm sm:w-auto">
                  <Plus className="size-4" aria-hidden="true" /> Add a goal
                </Button>
              </AddGoalDialog>
            )
          )}
        </div>
      </header>

      {!hasGoals ? <EmptyState /> : <GoalList goals={allGoals} />}
    </div>
  );
};

export default GoalsPage;

