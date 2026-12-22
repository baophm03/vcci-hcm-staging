import * as React from "react"

import { cn } from "@/lib/utils"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[96px] w-full rounded-lg border border-[#063e8e]/15 bg-white px-3 py-2.5 text-sm text-gray-700 shadow-sm transition-colors placeholder:text-gray-400 focus-visible:border-[#063e8e]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#063e8e]/30 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }
