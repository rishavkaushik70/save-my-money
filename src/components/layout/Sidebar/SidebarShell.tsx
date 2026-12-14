"use client";

import Link from "next/link";

import { BrandMark } from "@/components/icons/BrandMark";
import { cn } from "@/lib/utils";
import { useSidebar } from "./SidebarContext";
import SidebarToggleIcon from "./SidebarToggleIcon";

export default function SidebarShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { isCollapsed, sidebarId, collapseSidebar, collapseButtonRef } =
    useSidebar();

  return (
    <aside
      id={sidebarId}
      aria-label="Sidebar"
      aria-hidden={isCollapsed}
      className={cn(
        "dashboard-sidebar sticky top-0 hidden h-dvh shrink-0 overflow-hidden transition-[width,border-color] duration-200 ease-out motion-reduce:transition-none md:flex",
        isCollapsed ? "w-0 border-r-0" : "w-64 border-r 2xl:w-72",
      )}
    >
      <div
        inert={isCollapsed || undefined}
        className={cn(
          "flex h-full w-64 shrink-0 flex-col overflow-x-hidden overflow-y-auto px-3 py-4 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none 2xl:w-72",
          isCollapsed
            ? "pointer-events-none -translate-x-3 opacity-0"
            : "translate-x-0 opacity-100",
        )}
      >
        <div className="flex h-14 w-full shrink-0 items-center justify-between gap-2 border-b border-sidebar-border px-2 pb-3">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <BrandMark />
            <span className="truncate text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6]">
              SaveMy<span className="text-emerald-600 dark:text-[#5EE89C]">Money</span>
            </span>
          </Link>

          <button
            ref={collapseButtonRef}
            type="button"
            onClick={collapseSidebar}
            aria-label="Collapse sidebar"
            aria-controls={sidebarId}
            aria-expanded={!isCollapsed}
            title="Collapse sidebar"
            className="dashboard-sidebar-toggle inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar"
          >
            <SidebarToggleIcon direction="collapse" />
          </button>
        </div>

        {children}
      </div>
    </aside>
  );
}
