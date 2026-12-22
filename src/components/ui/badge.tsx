import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium leading-none transition-colors focus:outline-none focus:ring-2 focus:ring-[#063e8e]/30 focus:ring-offset-1",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#063e8e] text-white",
        secondary: "border-[#d5e1f7] bg-[#edf4ff] text-[#063e8e]",
        outline: "border-[#063e8e]/15 bg-[#f8fbff] text-[#063e8e]",
        success: "border-emerald-200 bg-[#edf7ee] text-[#16803d]",
        warning: "border-amber-200 bg-[#fff4e5] text-[#c7760d]",
        danger: "border-red-200 bg-red-50 text-red-700",
        neutral: "border-gray-200 bg-gray-100 text-gray-700",
        destructive: "border-transparent bg-red-600 text-white hover:bg-red-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
