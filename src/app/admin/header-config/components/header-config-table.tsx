"use client";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderTree,
  Plus,
} from "lucide-react";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
import type { HeaderConfigTreeItem } from "@/api/vcci-news/types/header-config";

export type HeaderConfigFlatRow = HeaderConfigTreeItem & {
  depth: number;
  parentId: string | null;
};

const PROTECTED_HOME_CATEGORY_ID = "root-home";

interface HeaderConfigTableProps {
  rows: HeaderConfigFlatRow[];
  expanded: Record<string, boolean>;
  isLoading: boolean;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onToggle: (id: string) => void;
  onCreateRoot: () => void;
  onCreateChild: (item: HeaderConfigTreeItem) => void;
  onEdit: (item: HeaderConfigTreeItem) => void;
  onDelete: (item: HeaderConfigTreeItem) => void;
}

function getDisplaySortOrder(item: HeaderConfigFlatRow, rows: HeaderConfigFlatRow[]) {
  if (!item.parentId) {
    return String(item.sort_order);
  }

  const parent = rows.find((entry) => entry.id === item.parentId);
  if (!parent) {
    return String(item.sort_order);
  }

  return `${parent.sort_order}-${item.sort_order}`;
}

function getItemIcon(item: HeaderConfigFlatRow) {
  return !item.parent_id && item.children.length > 0
    ? <FolderTree className="h-4 w-4 text-[#063e8e]" />
    : <FileText className="h-4 w-4 text-[#063e8e]" />;
}

function HeaderConfigTableLoading() {
  return Array.from({ length: 4 }).map((_, index) => (
    <TableRow
      key={`loading-${index}`}
      className={index % 2 === 0 ? "bg-white" : "bg-[#063e8e]/[0.03]"}
    >
      <TableCell className="w-[76px] py-4 text-center">
        <Skeleton className="mx-auto h-5 w-8 rounded-full bg-[#063e8e]/15" />
      </TableCell>
      <TableCell className="w-[34%] py-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-4 rounded bg-[#063e8e]/15" />
          <Skeleton className="h-4 w-40 bg-[#063e8e]/15" />
        </div>
      </TableCell>
      <TableCell className="w-[280px] py-4 pl-4">
        <Skeleton className="h-4 w-52 bg-[#063e8e]/15" />
      </TableCell>
      <TableCell className="w-[120px] text-center">
        <Skeleton className="mx-auto h-8 w-8 rounded-lg bg-[#063e8e]/15" />
      </TableCell>
    </TableRow>
  ));
}

export function HeaderConfigTable({
  rows,
  expanded,
  isLoading,
  searchValue,
  onSearchChange,
  onToggle,
  onCreateRoot,
  onCreateChild,
  onEdit,
  onDelete,
}: HeaderConfigTableProps) {
  return (
    <AdminTableLayout
      searchValue={searchValue}
      searchPlaceholder="Tìm kiếm danh mục..."
      actionLabel="Thêm danh mục"
      actionIcon={<Plus className="mr-2 h-4 w-4" />}
      onSearchChange={onSearchChange}
      onActionClick={onCreateRoot}
    >
      <AdminDataTable
        rows={rows}
        getRowKey={(item) => item.id}
        isLoading={isLoading}
        loadingRows={<HeaderConfigTableLoading />}
        emptyText="Không có danh mục nào phù hợp."
        tableClassName="table-fixed"
        columns={[
          {
            key: "sort_order",
            header: "Thứ tự",
            headerClassName: "w-[76px]",
            align: "center",
            cellClassName: "py-4 font-medium text-[#163b73]",
            cell: (item) => (
              <Badge
                variant={item.parent_id ? "neutral" : "secondary"}
                className="min-w-7 justify-center tabular-nums"
              >
                {getDisplaySortOrder(item, rows)}
              </Badge>
            ),
          },
          {
            key: "name",
            header: "Tên danh mục",
            headerClassName: "w-[34%] pl-4",
            cellClassName: "py-4",
            cell: (item) => {
              const hasChildren = item.children.length > 0;
              const isExpanded = expanded[item.id] ?? true;
              return (
                <div className="flex items-center" style={{ marginLeft: item.depth * 24 }}>
                  {hasChildren ? (
                    <button
                      type="button"
                      className="mr-2 rounded p-1 hover:bg-[#063e8e]/10"
                      onClick={() => onToggle(item.id)}
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                  ) : (
                    <span className="mr-2 w-6" />
                  )}

                  <div className="mr-2">{getItemIcon(item)}</div>
                  <div className="truncate font-medium text-[#163b73]">{item.name}</div>
                </div>
              );
            },
          },
          {
            key: "url",
            header: "Liên kết",
            headerClassName: "w-[280px] pl-4",
            align: "left",
            cellClassName: "pl-4 text-sm text-gray-700",
            cell: (item) => (
              <div className="flex items-start gap-2">
                <span className="min-w-0 break-all">{item.url || "-"}</span>
                {item.url ? <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#063e8e]" /> : null}
              </div>
            ),
          },
          {
            key: "actions",
            header: "Thao tác",
            headerClassName: "w-[120px]",
            align: "center",
            cell: (item) => {
              const isProtectedHomeItem = item.id === PROTECTED_HOME_CATEGORY_ID;
              const canCreateChild = !isProtectedHomeItem && !item.parent_id;
              return (
                <AdminRowActions
                  actions={[
                    ...(!isProtectedHomeItem
                      ? [
                        {
                          kind: "edit" as const,
                          label: "Chỉnh sửa danh mục",
                          onClick: () => onEdit(item),
                        },
                      ]
                      : []),
                    ...(canCreateChild
                      ? [
                        {
                          kind: "create-child" as const,
                          label: "Thêm danh mục con",
                          onClick: () => onCreateChild(item),
                        },
                      ]
                      : []),
                    ...(!isProtectedHomeItem
                      ? [
                        {
                          kind: "delete" as const,
                          label: "Xóa danh mục",
                          onClick: () => onDelete(item),
                        },
                      ]
                      : []),
                  ]}
                />
              );
            },
          },
        ]}
      />
    </AdminTableLayout>
  );
}
