"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";

interface AdminStatsGridItem {
  label: string;
  value: number | string;
  icon?: React.ReactNode;
}

interface AdminStatsGridProps {
  items: AdminStatsGridItem[];
  className?: string;
}

export function AdminStatsGrid({ items, className }: AdminStatsGridProps) {
  const gridClassName =
    className ??
    (items.length === 3
      ? "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      : "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4");

  return (
    <div className={gridClassName}>
      {items.map((item) => (
        <Card key={item.label} className="h-full">
          <CardContent className="flex h-full items-start justify-between gap-4 p-5">
            <div className="min-w-0 space-y-2">
              <p className="text-sm font-medium text-gray-500">{item.label}</p>
              <div className="break-words text-2xl font-semibold leading-none text-[#163b73] tabular-nums sm:text-3xl">
                {item.value}
              </div>
            </div>
            {item.icon ? (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ff] text-[#063e8e]">
                {item.icon}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
