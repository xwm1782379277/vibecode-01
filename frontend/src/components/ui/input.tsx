import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-12 w-full rounded-2xl border border-white/70 bg-white/48 px-4 py-2 text-base text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_10px_26px_rgba(15,23,42,0.06)] backdrop-blur-2xl ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-slate-400 transition-all focus-visible:border-[#007aff]/45 focus-visible:bg-white/68 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#007aff]/14 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
