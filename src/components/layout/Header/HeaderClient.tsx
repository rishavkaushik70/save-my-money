"use client";

import { motion } from "framer-motion";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  LayoutDashboard,
  LogOut,
  Plus,
  SlidersHorizontal,
  Target,
  X,
  type LucideIcon,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

import { logout } from "@/actions/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog/add-transaction-dialog";
import { usePersonalSettings } from "@/components/settings/SettingsProvider";
import { useSidebar } from "@/components/layout/Sidebar/SidebarContext";
import SidebarToggleIcon from "@/components/layout/Sidebar/SidebarToggleIcon";
import { BrandMark } from "@/components/icons/BrandMark";

const pageDetails: Record<
  string,
  { title: string; description: string; icon: LucideIcon }
> = {
  dashboard: {
    title: "Dashboard",
    description: "Your money, organized at a glance.",
    icon: LayoutDashboard,
  },
  transaction: {
    title: "Transactions",
    description: "Track and manage your income and expenses.",
    icon: ArrowLeftRight,
  },
  goals: {
    title: "Goals",
    description: "Small steps toward your next money goal.",
    icon: Target,
  },
  categories: {
    title: "Categories",
    description: "Organize spending in a way that makes sense.",
    icon: BarChart3,
  },
  reports: {
    title: "Reports",
    description: "Understand where your money goes.",
    icon: BarChart3,
  },
  settings: {
    title: "Settings",
    description: "Manage your account and preferences.",
    icon: SlidersHorizontal,
  },
};

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Transactions", href: "/transaction", icon: ArrowLeftRight },
  { label: "Goals", href: "/goals", icon: Target },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: SlidersHorizontal },
];

import { SubscriptionTierType } from "@/lib/subscriptions/config";

interface HeaderClientProps {
  user?: {
    name: string;
    email: string;
    image?: string | null;
  };
  tier?: SubscriptionTierType;
}

const HeaderClient = ({ user, tier = "FREE" }: HeaderClientProps) => {
  const pathname = usePathname();
  const { avatarImage, avatarCustomized } = usePersonalSettings();
  const { isCollapsed, sidebarId, openSidebar, openButtonRef } = useSidebar();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };
    const desktopQuery = window.matchMedia("(min-width: 768px)");

    document.addEventListener("keydown", closeOnEscape);
    desktopQuery.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
      desktopQuery.removeEventListener("change", closeOnDesktop);
    };
  }, [mobileMenuOpen]);

  const page = pathname.split("/")[1] || "dashboard";
  const details = pageDetails[page] ?? pageDetails.dashboard;
  const HeaderSectionIcon = details.icon;
  const displayImage = avatarCustomized ? avatarImage : user?.image;

  return (
    <>
      <header
        data-obsidian-surface="true"
        className="sticky top-0 z-50 flex min-h-18 w-full items-center justify-between gap-3 border-b border-slate-200/60 bg-white/80 px-3 backdrop-blur-md dark:border-[#1C3629] dark:bg-[#08140E]/85 sm:px-5 md:px-8 2xl:px-10"
      >
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            className="dashboard-sidebar-toggle -ml-1 inline-flex size-10 shrink-0 rounded-xl border cursor-pointer items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring md:hidden"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <SidebarToggleIcon direction="open" />
          </button>

          {isCollapsed && (
            <button
              ref={openButtonRef}
              type="button"
              onClick={openSidebar}
              aria-label="Open sidebar"
              aria-controls={sidebarId}
              aria-expanded={false}
              title="Open sidebar"
              className="dashboard-sidebar-toggle dashboard-sidebar-opener-enter hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring md:inline-flex"
            >
              <SidebarToggleIcon direction="open" />
            </button>
          )}

          <div className="flex min-w-0 items-center gap-2.5">
            <span className={isCollapsed ? "inline-flex" : "inline-flex md:hidden"}>
              <BrandMark size="sm" />
            </span>
            <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-700 dark:border-[#244233] dark:bg-[#13261D] dark:text-[#5EE89C] md:flex">
              <HeaderSectionIcon
                className="w-4 h-4 text-emerald-700 dark:text-[#5EE89C]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0">
              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-[#5F7A6C] sm:block">
                SaveMyMoney Workspace
              </p>
              <h1 className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6] sm:text-lg">
                {details.title}
              </h1>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <AddTransactionDialog>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              aria-label="Add transaction"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-emerald-600 px-0 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-[#5EE89C] dark:text-[#05140C] dark:shadow-[0_0_20px_rgba(94,232,156,0.2)] dark:hover:bg-[#4AD688] dark:focus-visible:ring-[#5EE89C] dark:focus-visible:ring-offset-[#08140E] sm:w-auto sm:px-4"
            >
              <Plus
                className="w-4 h-4 mr-0 sm:mr-1.5 stroke-[2.5]"
                aria-hidden="true"
              />
              <span className="sr-only sm:not-sr-only">Add transaction</span>
            </motion.button>
          </AddTransactionDialog>

          <div className="relative">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              aria-haspopup="dialog"
              className="relative inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-[#244233] dark:bg-[#0E1D16] dark:text-[#9BB3A7] dark:hover:border-[#5EE89C]/35 dark:hover:bg-[#152B20] dark:hover:text-[#F4F9F6] dark:focus-visible:ring-[#5EE89C]"
              onClick={() => setNotificationsOpen((open) => !open)}
            >
              <Bell className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 size-2 rounded-full bg-emerald-500 ring-2 ring-white dark:bg-[#5EE89C] dark:ring-[#0E1D16]"
              />
            </motion.button>
            {notificationsOpen && (
              <div
                role="status"
                aria-label="Notifications"
                className="absolute -right-2 top-11 z-50 w-64 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl backdrop-blur-xl dark:border-[#1C3629] dark:bg-[#0E1D16] dark:shadow-2xl sm:right-0"
              >
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F4F9F6]">
                  You’re all caught up
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-[#9BB3A7]">
                  New reminders and account updates will appear here.
                </p>
              </div>
            )}
          </div>

          {user && (
            <Link
              href="/settings"
              className="flex min-w-0 items-center gap-2 rounded-full border border-slate-200 bg-white p-1 transition-colors hover:border-emerald-300 hover:bg-slate-50 dark:border-[#244233] dark:bg-[#0E1D16] dark:hover:border-[#5EE89C]/35 dark:hover:bg-[#152B20] sm:pr-3"
            >
              <Avatar className="size-7 shrink-0 ring-1 ring-slate-200 dark:ring-[#264D39] sm:size-8">
                {displayImage && (
                  <AvatarImage src={displayImage} alt={user.name} />
                )}
                <AvatarFallback className="bg-emerald-50 text-xs font-bold text-emerald-700 dark:bg-[#12291E] dark:text-[#5EE89C]">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-36 truncate text-xs font-semibold text-slate-900 dark:text-[#F4F9F6]">
                  {user.name}
                </p>
              </div>
            </Link>
          )}
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-md dark:bg-[#040B07]/75"
            onClick={() => setMobileMenuOpen(false)}
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation"
            className="dashboard-sidebar-drawer fixed inset-y-0 left-0 z-[61] flex w-72 max-w-[85vw] flex-col justify-between overflow-y-auto border-r shadow-2xl backdrop-blur-2xl"
          >
            <div>
              <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F9F6]"
                >
                  <BrandMark size="sm" />
                  <span>
                    SaveMy<span className="text-emerald-600 dark:text-[#5EE89C]">Money</span>
                  </span>
                </Link>

                <Button
                  variant="ghost"
                  size="icon"
                  className="size-10 rounded-xl text-slate-500 group hover:bg-slate-100 hover:text-slate-900 dark:text-[#9BB3A7] dark:hover:bg-[#183024] dark:hover:text-[#F4F9F6]"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X
                    className="size-5 transition-transform duration-200 group-hover:rotate-90 motion-reduce:transition-none motion-reduce:group-hover:rotate-0"
                    strokeWidth={1.75}
                  />
                </Button>
              </div>

              <nav
                aria-label="Primary navigation"
                className="flex flex-col gap-1.5 p-4"
              >
                {navItems.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar ${
                        isActive
                          ? "dashboard-sidebar-link-active"
                          : "dashboard-sidebar-link"
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition ${
                          isActive
                            ? "dashboard-sidebar-link-active-icon border-white/20"
                            : "dashboard-sidebar-link-icon border-transparent"
                        }`}
                      >
                        <item.icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="mt-auto border-t border-sidebar-border p-4">
              <form action={logout}>
                <Button
                  type="submit"
                  variant="ghost"
                  className="dashboard-sidebar-link mb-3 w-full justify-start gap-2 rounded-xl font-semibold"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                    <LogOut className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  Sign out
                </Button>
              </form>
              {user && (
                <div className="flex items-center gap-3 border-t border-sidebar-border pt-3">
                  <Avatar className="size-9 ring-2 ring-sidebar-border">
                    {displayImage && (
                      <AvatarImage src={displayImage} alt={user.name} />
                    )}
                    <AvatarFallback className="dashboard-sidebar-avatar-fallback font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-semibold text-sidebar-foreground">
                        {user.name}
                      </p>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:border-[#5EE89C]/20 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C]">
                        {tier === "PREMIUM"
                          ? "Premium"
                          : tier === "PRO"
                            ? "Pro"
                            : "Free"}
                      </span>
                    </div>
                    <p className="dashboard-sidebar-muted truncate text-xs">
                      {user.email}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default HeaderClient;
