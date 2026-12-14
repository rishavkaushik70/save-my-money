import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  size?: "sm" | "md";
  className?: string;
};

/**
 * Unified SaveMyMoney logo emblem badge (derived from public/logo-savemymoney.png)
 * shared across Landing, Auth, Pricing, Sidebar, and Header.
 */
export function BrandMark({ size = "md", className }: BrandMarkProps) {
  const isSmall = size === "sm";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-[#070A0F] shadow-sm dark:border-[#264D39] dark:shadow-[0_0_16px_rgba(94,232,156,0.16)]",
        isSmall ? "h-9 w-9" : "h-10 w-10",
        className,
      )}
    >
      <Image
        src="/logo-icon.png"
        alt=""
        width={isSmall ? 36 : 40}
        height={isSmall ? 36 : 40}
        priority
        className="h-full w-full object-cover"
      />
    </span>
  );
}

export default BrandMark;
