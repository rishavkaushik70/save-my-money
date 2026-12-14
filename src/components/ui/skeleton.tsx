import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-slate-100 dark:bg-[#13261D]", className)}
      {...props}
    />
  )
}

export { Skeleton }
