"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ADMIN_TABLE_FRAME_CLASS, AdminTableFrameContext } from "./admin-table-layout";
import { AdminTablePagination, type AdminTablePaginationProps } from "./admin-table-pagination";

type Align = "left" | "center" | "right";

const ALIGN_CLASS: Record<Align, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export interface AdminDataTableColumn<T> {
  key: string;
  header: React.ReactNode;
  cell: (row: T, index: number) => React.ReactNode;
  /** Căn lề cho cả header và cell. Header mặc định căn giữa, cell mặc định theo `cellClassName`. */
  align?: Align;
  headerClassName?: string;
  cellClassName?: string;
}

interface AdminDataTableProps<T> {
  columns: AdminDataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T, index: number) => string;
  isLoading?: boolean;
  /** Skeleton riêng (các <TableRow>) thay cho skeleton mặc định */
  loadingRows?: React.ReactNode;
  loadingRowCount?: number;
  emptyText?: React.ReactNode;
  /** Thêm cột STT; truyền page/pageSize để đánh số theo trang */
  showIndex?: boolean | { page: number; pageSize: number };
  tableClassName?: string;
  rowClassName?: (row: T, index: number) => string | undefined;
  pagination?: AdminTablePaginationProps;
  className?: string;
}

export function AdminDataTable<T>({
  columns,
  rows,
  getRowKey,
  isLoading = false,
  loadingRows,
  loadingRowCount = 5,
  emptyText = "Không có dữ liệu.",
  showIndex = false,
  tableClassName,
  rowClassName,
  pagination,
  className,
}: AdminDataTableProps<T>) {
  const insideFrame = React.useContext(AdminTableFrameContext);
  const colSpan = columns.length + (showIndex ? 1 : 0);
  const indexOffset =
    typeof showIndex === "object" ? (showIndex.page - 1) * showIndex.pageSize : 0;

  const content = (
    <>
      <div className="scrollbar overflow-x-auto">
        <Table className={tableClassName}>
          <TableHeader>
            <TableRow className="border-0 bg-[#063e8e] hover:bg-[#063e8e]">
              {showIndex ? (
                <TableHead className="w-16 px-4 py-3.5 text-center text-white">STT</TableHead>
              ) : null}
              {columns.map((column) => (
                <TableHead
                  key={column.key}
                  className={cn(
                    "px-4 py-3.5 text-white",
                    ALIGN_CLASS[column.align ?? "center"],
                    column.headerClassName,
                  )}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading ? (
              (loadingRows ??
              Array.from({ length: loadingRowCount }).map((_, index) => (
                <TableRow key={`loading-${index}`} className="hover:bg-transparent">
                  <TableCell colSpan={colSpan} className="px-4 py-4">
                    <div className="h-10 animate-pulse rounded-xl bg-[#063e8e]/10" />
                  </TableCell>
                </TableRow>
              )))
            ) : rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={colSpan} className="px-4 py-12 text-center text-sm text-gray-500">
                  {emptyText}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, index) => (
                <TableRow
                  key={getRowKey(row, index)}
                  className={cn(
                    index % 2 === 0 ? "bg-white" : "bg-[#063e8e]/[0.03]",
                    rowClassName?.(row, index),
                  )}
                >
                  {showIndex ? (
                    <TableCell className="px-4 py-3 text-center text-sm text-gray-700">
                      {indexOffset + index + 1}
                    </TableCell>
                  ) : null}
                  {columns.map((column) => (
                    <TableCell
                      key={column.key}
                      className={cn(
                        "px-4 py-3",
                        column.align ? ALIGN_CLASS[column.align] : undefined,
                        column.cellClassName,
                      )}
                    >
                      {column.cell(row, index)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pagination ? <AdminTablePagination {...pagination} /> : null}
    </>
  );

  if (insideFrame) return content;

  return <div className={cn(ADMIN_TABLE_FRAME_CLASS, className)}>{content}</div>;
}
