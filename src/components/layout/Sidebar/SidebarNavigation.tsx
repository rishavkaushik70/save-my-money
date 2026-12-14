"use client";

import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  SlidersHorizontal,
  Target,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", href: "/transaction", icon: ArrowLeftRight },
  { label: "Goals", href: "/goals", icon: Target },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: SlidersHorizontal },
];

export default function SidebarNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary navigation" className="flex flex-col gap-1.5 px-1 pt-6">
      <p className="dashboard-sidebar-muted px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em]">
        Workspace
      </p>
      {items.map(({ label, href, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar ${isActive ? "dashboard-sidebar-link-active" : "dashboard-sidebar-link"
              }`}
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition ${isActive
                  ? "dashboard-sidebar-link-active-icon border-white/20 dark:border-[#05140C]/15"
                  : "dashboard-sidebar-link-icon border-transparent"
                }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="truncate">{label}</span>
            {isActive && (
              <span className="ml-auto size-1.5 rounded-full bg-white dark:bg-[#05140C]" aria-hidden="true" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
