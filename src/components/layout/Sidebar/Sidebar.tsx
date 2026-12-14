import { LogOut, Plus, ShieldCheck, TrendingUp, Wallet } from "lucide-react";
import { headers } from "next/headers";

import { logout } from "@/actions/auth";
import { auth } from "@/lib/auth";
import { getUserEntitlements } from "@/lib/subscriptions/entitlements";
import { Button } from "@/components/ui/button";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog/add-transaction-dialog";

import SidebarClient from "./SidebarClient";
import SidebarNavigation from "./SidebarNavigation";
import SidebarShell from "./SidebarShell";

const Sidebar = async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  const entitlements = session ? await getUserEntitlements(session.user.id) : null;
  const currentTier = entitlements?.tier ?? "FREE";

  return (
    <SidebarShell>
      <SidebarNavigation />

      <div className="dashboard-sidebar-promo mx-1 mt-8 flex max-w-full flex-col gap-3 rounded-3xl border px-4 py-4">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-white text-emerald-600 shadow-2xs dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
            <Wallet className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-200/80 bg-white text-cyan-600 shadow-2xs dark:border-[#244233] dark:bg-[#13261D] dark:text-[#2DD4BF]">
            <TrendingUp className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-200/80 bg-white text-emerald-600 shadow-2xs dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C]">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
        <h2 className="dashboard-sidebar-promo-title max-w-[90%] text-sm font-bold leading-6">
          Build better money habits
        </h2>
        <p className="dashboard-sidebar-promo-copy text-xs leading-5">
          Keep your everyday money in view and moving toward your goals.
        </p>
        <AddTransactionDialog>
          <Button className="w-full justify-center rounded-xl bg-emerald-600 text-white font-semibold shadow-sm hover:bg-emerald-700 dark:bg-[#5EE89C] dark:text-[#05140C] dark:shadow-[0_0_20px_rgba(94,232,156,0.2)] dark:hover:bg-[#4AD688]">
            <Plus className="w-4 h-4 mr-1.5 stroke-[2.5]" aria-hidden="true" />
            Add transaction
          </Button>
        </AddTransactionDialog>
      </div>

      <div className="mx-1 mt-auto max-w-full border-t border-sidebar-border pt-4">
        <form action={logout}>
          <Button
            type="submit"
            variant="ghost"
            className="dashboard-sidebar-link w-full justify-start gap-3 rounded-xl font-semibold"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            Sign out
          </Button>
        </form>
        <SidebarClient user={session?.user} tier={currentTier} />
      </div>
    </SidebarShell>
  );
};

export default Sidebar;
