import { cn } from "@/lib/utils";

type SidebarToggleIconProps = {
  direction: "collapse" | "open";
  className?: string;
};

/**
 * Dual-tone animated sidebar toggle glyph that previews collapse/expand motion
 * and adapts its stroke and panel accent to light and dark modes via CSS tokens.
 */
export default function SidebarToggleIcon({
  direction,
  className,
}: SidebarToggleIconProps) {
  const isCollapse = direction === "collapse";

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn(
        "sidebar-toggle-svg size-5 shrink-0",
        isCollapse
          ? "sidebar-toggle-svg-collapse"
          : "sidebar-toggle-svg-open",
        className,
      )}
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="4.25"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <rect
        className="sidebar-toggle-panel"
        x="5"
        y="6"
        width={isCollapse ? "5.5" : "3"}
        height="12"
        rx="1.6"
      />
      <line
        className="sidebar-toggle-divider"
        x1={isCollapse ? "11.5" : "9.5"}
        y1="5.2"
        x2={isCollapse ? "11.5" : "9.5"}
        y2="18.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.4"
        strokeLinecap="round"
      />
      <path
        className="sidebar-toggle-chevron"
        d={
          isCollapse
            ? "M16.75 9.25L14 12L16.75 14.75"
            : "M13.5 9.25L16.25 12L13.5 14.75"
        }
        stroke="var(--sidebar-toggle-accent)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
