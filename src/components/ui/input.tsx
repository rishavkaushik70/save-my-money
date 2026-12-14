import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-base text-slate-900 shadow-xs transition-[color,box-shadow,border-color] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-slate-900 placeholder:text-slate-400 focus-visible:border-emerald-500 focus-visible:ring-3 focus-visible:ring-emerald-500/20 dark:border-[#1F3B2D] dark:bg-[#08140E] dark:text-[#F4F9F6] dark:file:text-[#F4F9F6] dark:placeholder:text-[#5F7A6C] dark:focus-visible:border-[#5EE89C] dark:focus-visible:ring-[#5EE89C]/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-rose-500 aria-invalid:ring-3 aria-invalid:ring-rose-500/20 dark:aria-invalid:border-[#FB7185] dark:aria-invalid:ring-[#FB7185]/20 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
