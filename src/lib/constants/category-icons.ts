import {
  Briefcase,
  Building,
  Building2,
  CarFront,
  Clapperboard,
  CreditCard,
  Gift,
  GraduationCap,
  HeartPulse,
  KeyRound,
  Landmark,
  Laptop,
  Plane,
  Receipt,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  TrendingUp,
  UserCheck,
  UtensilsCrossed,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type CategoryIconMeta = {
  icon: LucideIcon;
  iconClass: string;
  containerClass: string;
  badgeClass: string;
  accentHex: string;
};

const AMBER_STYLE = {
  iconClass: "text-amber-600 dark:text-[#FBBF24]",
  containerClass: "bg-amber-50 border-amber-100 text-amber-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#FBBF24]",
  badgeClass: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-[#FBBF24]/10 dark:text-[#FBBF24] dark:border-[#FBBF24]/20",
  accentHex: "#FBBF24",
};

const EMERALD_STYLE = {
  iconClass: "text-emerald-700 dark:text-[#5EE89C]",
  containerClass: "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#5EE89C]",
  badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-[#5EE89C]/10 dark:text-[#5EE89C] dark:border-[#5EE89C]/20",
  accentHex: "#5EE89C",
};

const BLUE_STYLE = {
  iconClass: "text-blue-600 dark:text-[#60A5FA]",
  containerClass: "bg-blue-50 border-blue-100 text-blue-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#60A5FA]",
  badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-[#60A5FA]/10 dark:text-[#60A5FA] dark:border-[#60A5FA]/20",
  accentHex: "#60A5FA",
};

const VIOLET_STYLE = {
  iconClass: "text-violet-600 dark:text-[#A78BFA]",
  containerClass: "bg-violet-50 border-violet-100 text-violet-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#A78BFA]",
  badgeClass: "bg-violet-50 text-violet-700 border-violet-200/80 dark:bg-[#A78BFA]/10 dark:text-[#A78BFA] dark:border-[#A78BFA]/20",
  accentHex: "#A78BFA",
};

const CYAN_STYLE = {
  iconClass: "text-cyan-600 dark:text-[#2DD4BF]",
  containerClass: "bg-cyan-50 border-cyan-100 text-cyan-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#2DD4BF]",
  badgeClass: "bg-cyan-50 text-cyan-700 border-cyan-200/80 dark:bg-[#2DD4BF]/10 dark:text-[#2DD4BF] dark:border-[#2DD4BF]/20",
  accentHex: "#2DD4BF",
};

const ROSE_STYLE = {
  iconClass: "text-rose-600 dark:text-[#FB7185]",
  containerClass: "bg-rose-50 border-rose-100 text-rose-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#FB7185]",
  badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-[#FB7185]/10 dark:text-[#FB7185] dark:border-[#FB7185]/20",
  accentHex: "#FB7185",
};

const SLATE_STYLE = {
  iconClass: "text-slate-600 dark:text-[#9BB3A7]",
  containerClass: "bg-slate-100 border-slate-200/80 text-slate-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#9BB3A7]",
  badgeClass: "bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-[#13261D] dark:text-[#9BB3A7] dark:border-[#244233]",
  accentHex: "#9BB3A7",
};

const INDIGO_STYLE = {
  iconClass: "text-indigo-600 dark:text-[#818CF8]",
  containerClass: "bg-indigo-50 border-indigo-100 text-indigo-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#818CF8]",
  badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80 dark:bg-[#818CF8]/10 dark:text-[#818CF8] dark:border-[#818CF8]/20",
  accentHex: "#818CF8",
};

const SKY_STYLE = {
  iconClass: "text-sky-600 dark:text-[#38BDF8]",
  containerClass: "bg-sky-50 border-sky-100 text-sky-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#38BDF8]",
  badgeClass: "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-[#38BDF8]/10 dark:text-[#38BDF8] dark:border-[#38BDF8]/20",
  accentHex: "#38BDF8",
};

const ORANGE_STYLE = {
  iconClass: "text-orange-600 dark:text-[#FB923C]",
  containerClass: "bg-orange-50 border-orange-100 text-orange-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#FB923C]",
  badgeClass: "bg-orange-50 text-orange-700 border-orange-200/80 dark:bg-[#FB923C]/10 dark:text-[#FB923C] dark:border-[#FB923C]/20",
  accentHex: "#FB923C",
};

const PINK_STYLE = {
  iconClass: "text-pink-600 dark:text-[#F472B6]",
  containerClass: "bg-pink-50 border-pink-100 text-pink-600 dark:bg-[#13261D] dark:border-[#244233] dark:text-[#F472B6]",
  badgeClass: "bg-pink-50 text-pink-700 border-pink-200/80 dark:bg-[#F472B6]/10 dark:text-[#F472B6] dark:border-[#F472B6]/20",
  accentHex: "#F472B6",
};

export const CATEGORY_ICON_MAP: Record<string, CategoryIconMeta> = {
  // Canonical Expenses
  "Food & Dining": { icon: UtensilsCrossed, ...AMBER_STYLE },
  Groceries: { icon: ShoppingBag, ...EMERALD_STYLE },
  Transport: { icon: CarFront, ...BLUE_STYLE },
  "Housing & Rent": { icon: Building, ...INDIGO_STYLE },
  Utilities: { icon: Zap, ...AMBER_STYLE },
  Shopping: { icon: ShoppingBag, ...EMERALD_STYLE },
  "Health & Medical": { icon: HeartPulse, ...ROSE_STYLE },
  Education: { icon: GraduationCap, ...SKY_STYLE },
  Entertainment: { icon: Clapperboard, ...VIOLET_STYLE },
  "Personal Care": { icon: UserCheck, ...VIOLET_STYLE },
  Travel: { icon: Plane, ...CYAN_STYLE },
  "EMI & Loan Payments": { icon: CreditCard, ...ORANGE_STYLE },
  Insurance: { icon: ShieldCheck, ...EMERALD_STYLE },
  "Family & Gifts": { icon: Gift, ...PINK_STYLE },
  "Savings & Investments": { icon: TrendingUp, ...EMERALD_STYLE },
  "Fees & Charges": { icon: Receipt, ...SLATE_STYLE },
  Taxes: { icon: Landmark, ...SLATE_STYLE },
  "Other Expense": { icon: Tag, ...SLATE_STYLE },
  Miscellaneous: { icon: Tag, ...SLATE_STYLE },

  // Canonical Income
  Salary: { icon: Briefcase, ...EMERALD_STYLE },
  Freelance: { icon: Laptop, ...CYAN_STYLE },
  "Business Income": { icon: Building2, ...VIOLET_STYLE },
  "Investment Returns": { icon: TrendingUp, ...EMERALD_STYLE },
  "Rental Income": { icon: KeyRound, ...AMBER_STYLE },
  Refunds: { icon: RotateCcw, ...CYAN_STYLE },
  "Gifts Received": { icon: Gift, ...PINK_STYLE },
  "Other Income": { icon: Wallet, ...EMERALD_STYLE },

  // Historical & Legacy Aliases
  Food: { icon: UtensilsCrossed, ...AMBER_STYLE },
  Personal: { icon: UserCheck, ...VIOLET_STYLE },
  Business: { icon: Building2, ...VIOLET_STYLE },
  Investment: { icon: TrendingUp, ...EMERALD_STYLE },
  Other: { icon: Tag, ...SLATE_STYLE },
};

const DEFAULT_EXPENSE_ICON: CategoryIconMeta = {
  icon: Tag,
  ...SLATE_STYLE,
};

const DEFAULT_INCOME_ICON: CategoryIconMeta = {
  icon: Wallet,
  ...EMERALD_STYLE,
};

export function getCategoryIconMeta(
  category?: string | null,
  type?: string | null,
): CategoryIconMeta {
  if (category && CATEGORY_ICON_MAP[category]) {
    return CATEGORY_ICON_MAP[category];
  }
  return type === "INCOME" ? DEFAULT_INCOME_ICON : DEFAULT_EXPENSE_ICON;
}
