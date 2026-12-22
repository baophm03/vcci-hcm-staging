"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const ADMIN_TABLE_FRAME_CLASS =
  "overflow-x-auto rounded-xl border border-[#063e8e]/15 bg-white shadow-sm [&_table]:min-w-[760px] [&_tbody_td:not(:last-child)]:border-r [&_tbody_td:not(:last-child)]:border-[#063e8e]/15 [&_thead_th:not(:last-child)]:border-r [&_thead_th:not(:last-child)]:border-white/15";

/** true khi đang nằm trong khung của AdminTableLayout (AdminDataTable không vẽ khung lần 2) */
export const AdminTableFrameContext = React.createContext(false);

interface AdminTableLayoutProps {
  searchValue: string;
  searchPlaceholder?: string;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
  actionMeta?: React.ReactNode;
  actionDisabled?: boolean;
  children: React.ReactNode;
  filters?: React.ReactNode;
  showFrame?: boolean;
  onSearchChange: (value: string) => void;
  onActionClick?: () => void;
}

export function AdminTableLayout({
  searchValue,
  searchPlaceholder = "Tìm kiếm...",
  actionLabel,
  actionIcon,
  actionMeta,
  actionDisabled = false,
  children,
  filters,
  showFrame = true,
  onSearchChange,
  onActionClick,
}: AdminTableLayoutProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-center">
          <Input
            value={searchValue}
            placeholder={searchPlaceholder}
            onChange={(event) => onSearchChange(event.target.value)}
            className="w-full sm:max-w-sm"
          />
          {filters}
        </div>

        {actionLabel || actionMeta ? (
          <div className="flex w-full flex-wrap items-center gap-3 self-start sm:w-auto sm:self-auto">
            {actionMeta}
            {actionLabel ? (
              <Button
                type="button"
                disabled={actionDisabled}
                onClick={onActionClick}
                className="w-full sm:w-auto"
              >
                {actionIcon ?? <Plus className="mr-2 h-4 w-4" />}
                {actionLabel}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {showFrame ? (
        <div className={ADMIN_TABLE_FRAME_CLASS}>
          <AdminTableFrameContext.Provider value>{children}</AdminTableFrameContext.Provider>
        </div>
      ) : children}
    </div>
  );
}
