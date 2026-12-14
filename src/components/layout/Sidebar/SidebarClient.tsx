"use client";

import { Crown, ShieldCheck, Zap, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "../../ui/avatar";
import { usePersonalSettings } from "@/components/settings/SettingsProvider";
import { SubscriptionTierType } from "@/lib/subscriptions/config";

interface SidebarUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

interface SidebarClientProps {
  user?: SidebarUser;
  tier?: SubscriptionTierType;
}

const tierConfig: Record<
  SubscriptionTierType,
  {
    label: string;
    icon: LucideIcon;
    badgeStyle: string;
    ariaLabel: string;
  }
> = {
  PREMIUM: {
    label: "Premium plan",
    icon: Crown,
    badgeStyle:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-[#FBBF24]/10 dark:text-[#FBBF24] dark:border-[#FBBF24]/25",
    ariaLabel: "Premium member",
  },
  PRO: {
    label: "Pro plan",
    icon: Zap,
    badgeStyle:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C] dark:border-[#5EE89C]/20",
    ariaLabel: "Pro member",
  },
  FREE: {
    label: "Free plan",
    icon: ShieldCheck,
    badgeStyle:
      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-[#13261D] dark:text-[#9BB3A7] dark:border-[#244233]",
    ariaLabel: "Free member",
  },
};

const SidebarClient = ({ user, tier = "FREE" }: SidebarClientProps) => {
  const { avatarImage, avatarCustomized } = usePersonalSettings();
  if (!user) {
    return null;
  }
  const displayImage = avatarCustomized ? avatarImage : user.image;
  const config = tierConfig[tier] ?? tierConfig.FREE;
  const TierIcon = config.icon;

  return (
    <Link
      href="/settings"
      className="dashboard-sidebar-card mt-3 flex items-center gap-3 rounded-2xl border px-3 py-3 shadow-sm transition"
      title="View account and subscription settings"
    >
      {/* Avatar */}
      <Avatar className="size-10 ring-2 ring-sidebar-border">
        {displayImage && <AvatarImage src={displayImage} alt={user.name} />}

        <AvatarFallback className="dashboard-sidebar-avatar-fallback font-semibold">
          {user.name?.charAt(0).toUpperCase() ?? "U"}
        </AvatarFallback>
      </Avatar>

      {/* User details */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-sidebar-foreground">
          {user.name}
        </p>

        <p className="dashboard-sidebar-muted truncate text-xs font-medium">
          {config.label}
        </p>
      </div>

      {/* Tier Icon Micro-container */}
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${config.badgeStyle}`}
        aria-label={config.ariaLabel}
      >
        <TierIcon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
    </Link>
  );
};

export default SidebarClient;
