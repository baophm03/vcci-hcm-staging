"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:rounded-xl group-[.toaster]:border group-[.toaster]:border-[#063e8e]/15 group-[.toaster]:bg-white group-[.toaster]:text-gray-700 group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-gray-500",
          actionButton:
            "group-[.toast]:bg-[#063e8e] group-[.toast]:text-white",
          cancelButton:
            "group-[.toast]:bg-[#edf4ff] group-[.toast]:text-[#063e8e]",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
