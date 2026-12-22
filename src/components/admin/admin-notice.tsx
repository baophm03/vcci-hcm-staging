import * as React from "react";
import { cn } from "@/lib/utils";

export type AdminNoticeTone = "info" | "success" | "warning" | "danger" | "neutral";

const TONE_CLASS: Record<AdminNoticeTone, string> = {
  info: "border-[#d5e1f7] bg-[#edf4ff] text-[#063e8e]",
  success: "border-emerald-200 bg-[#edf7ee] text-[#16803d]",
  warning: "border-amber-200 bg-[#fff4e5] text-[#c7760d]",
  danger: "border-red-200 bg-red-50 text-red-700",
  neutral: "border-gray-200 bg-gray-100 text-gray-700",
};

interface AdminNoticeProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: AdminNoticeTone;
  /** `inline` (mặc định) = notice lồng trong card/dialog/form (rounded-xl); `page` = banner cấp trang (rounded-2xl) */
  scope?: "inline" | "page";
  icon?: React.ReactNode;
  title?: React.ReactNode;
}

export function AdminNotice({
  tone = "info",
  scope = "inline",
  icon,
  title,
  children,
  className,
  ...props
}: AdminNoticeProps) {
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : undefined}
      className={cn(
        "flex items-start gap-3 border px-4 py-3 text-sm",
        scope === "page" ? "rounded-2xl" : "rounded-xl",
        TONE_CLASS[tone],
        className,
      )}
      {...props}
    >
      {icon ? (
        <span className="mt-0.5 shrink-0 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
      ) : null}
      <div className="min-w-0 flex-1 space-y-0.5 leading-6">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div>{children}</div> : null}
      </div>
    </div>
  );
}
