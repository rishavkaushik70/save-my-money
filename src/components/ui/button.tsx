import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-emerald-600 text-white font-semibold hover:bg-emerald-700 shadow-xs dark:bg-[#5EE89C] dark:text-[#05140C] dark:hover:bg-[#4AD688] dark:shadow-[0_0_20px_rgba(94,232,156,0.2)]",
        outline:
          "border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 hover:text-slate-900 aria-expanded:bg-slate-100 dark:bg-[#0E1D16] dark:border-[#244233] dark:text-[#E6F2EC] dark:hover:bg-[#152B20] dark:hover:text-[#F4F9F6] dark:aria-expanded:bg-[#152B20]",
        secondary:
          "bg-slate-100 border border-slate-200/60 text-slate-900 hover:bg-slate-200/70 aria-expanded:bg-slate-200/70 dark:bg-[#13261D] dark:border-[#1C3629] dark:text-[#F4F9F6] dark:hover:bg-[#183024] dark:aria-expanded:bg-[#183024]",
        ghost:
          "text-slate-600 hover:bg-slate-100 hover:text-slate-900 aria-expanded:bg-slate-100 dark:text-[#9BB3A7] dark:hover:bg-[#183024] dark:hover:text-[#F4F9F6] dark:aria-expanded:bg-[#183024]",
        destructive:
          "bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 focus-visible:border-rose-400 focus-visible:ring-rose-500/20 dark:bg-[#FB7185]/10 dark:border-[#FB7185]/20 dark:text-[#FB7185] dark:hover:bg-[#FB7185]/20 dark:focus-visible:border-[#FB7185]/40 dark:focus-visible:ring-[#FB7185]/20",
        link: "text-emerald-600 underline-offset-4 hover:underline dark:text-[#5EE89C]",
      },
      size: {
        default:
          "h-9 gap-1.5 px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-10 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-9",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
