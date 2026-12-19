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
import { getHeaderCategoryTypeLabel } from "@/lib/utils/header-category";
import type { HeaderCategoryTreeItem } from "@/api/vcci-news/types/header-config";

export type HeaderCategoryFlatRow = HeaderCategoryTreeItem & {
  depth: number;
  parentId: string | null;
};

const PROTECTED_HOME_CATEGORY_ID = "root-home";

interface HeaderCategoryTableProps {
  rows: HeaderCategoryFlatRow[];
  expanded: Record<string, boolean>;
  isLoading: boolean;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onToggle: (id: string) => void;
  onCreateRoot: () => void;
  onCreateChild: (item: HeaderCategoryTreeItem) => void;
  onEdit: (item: HeaderCategoryTreeItem) => void;
  onDelete: (item: HeaderCategoryTreeItem) => void;
}

function getDisplaySortOrder(item: HeaderCategoryFlatRow, rows: HeaderCategoryFlatRow[]) {
  if (!item.parentId) {
    return String(item.sort_order);
  }

  const parent = rows.find((entry) => entry.id === item.parentId);
  if (!parent) {
    return String(item.sort_order);
  }

  return `${parent.sort_order}-${item.sort_order}`;
}

function getTypeIcon(type: HeaderCategoryTreeItem["type"]) {
  switch (type) {
    case "news":
    case "page":
      return <FileText className="h-4 w-4 text-[#063e8e]" />;
    default:
      return <FolderTree className="h-4 w-4 text-[#063e8e]" />;
  }
}

function HeaderCategoryTableLoading() {
  return Array.from({ length: 4 }).map((_, index) => (
    <TableRow
      key={`loading-${index}`}
      className={index % 2 === 0 ? "bg-white" : "bg-[#063e8e]/[0.03]"}
    >
      <TableCell className="w-[34%] py-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-4 rounded-sm bg-[#063e8e]/15" />
          <Skeleton className="h-4 w-40 bg-[#063e8e]/15" />
        </div>
      </TableCell>
      <TableCell className="w-[180px] text-center">
        <Skeleton className="mx-auto h-7 w-28 rounded-full bg-[#063e8e]/15" />
      </TableCell>
      <TableCell className="w-[140px] text-center">
        <Skeleton className="mx-auto h-8 w-12 rounded-full bg-[#063e8e]/15" />
      </TableCell>
      <TableCell className="w-[280px] py-4">
        <Skeleton className="mx-auto h-4 w-52 bg-[#063e8e]/15" />
      </TableCell>
      <TableCell className="w-[120px] text-center">
        <Skeleton className="mx-auto h-8 w-8 rounded-md bg-[#063e8e]/15" />
      </TableCell>
    </TableRow>
  ));
}

export function HeaderCategoryTable({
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
}: HeaderCategoryTableProps) {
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
        loadingRows={<HeaderCategoryTableLoading />}
        emptyText="Không có danh mục nào phù hợp."
        tableClassName="table-fixed"
        columns={[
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

                  <div className="mr-2">{getTypeIcon(item.type)}</div>
                  <div className="truncate font-medium text-black">{item.name}</div>
                </div>
              );
            },
          },
          {
            key: "type",
            header: "Thể loại",
            headerClassName: "w-[180px]",
            align: "center",
            cell: (item) => (
              <Badge variant="outline" className="border-[#063e8e]/25 text-[#063e8e]">
                {getHeaderCategoryTypeLabel(item.type)}
              </Badge>
            ),
          },
          {
            key: "sort_order",
            header: "Thứ tự",
            headerClassName: "w-[140px]",
            align: "center",
            cellClassName: "font-medium text-black",
            cell: (item) => (
              <span
                className={
                  item.parent_id
                    ? "inline-flex min-w-8 items-center justify-center rounded-full border border-gray-300 px-2.5 py-1 text-sm text-gray-700"
                    : "inline-flex min-w-8 items-center justify-center rounded-full border border-[#063e8e]/20 bg-[#063e8e]/10 px-2.5 py-1 text-sm text-[#063e8e]"
                }
              >
                {getDisplaySortOrder(item, rows)}
              </span>
            ),
          },
          {
            key: "url",
            header: "Liên kết",
            headerClassName: "w-[280px]",
            cellClassName: "text-sm text-gray-700",
            cell: (item) => (
              <div className="mx-auto flex max-w-[220px] items-center justify-center gap-2">
                <span className="block max-w-[180px] truncate">{item.url || "-"}</span>
                {item.url ? <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#063e8e]" /> : null}
              </div>
            ),
          },
          {
            key: "actions",
            header: "Thao tác",
            headerClassName: "w-[120px]",
            align: "center",
            cell: (item) => {
              const isProtectedHomeCategory = item.id === PROTECTED_HOME_CATEGORY_ID;
              const canCreateChild =
                !isProtectedHomeCategory && !item.parent_id && item.type === "category";
              return (
                <AdminRowActions
                  actions={[
                    ...(!isProtectedHomeCategory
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
                    ...(!isProtectedHomeCategory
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
