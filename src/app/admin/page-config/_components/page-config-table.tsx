"use client";

import dayjs from "dayjs";
import { FileStack, Plus } from "lucide-react";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { Badge } from "@/components/ui/badge";

import {
  PAGE_CONFIG_CONTENT_TYPE_LABELS,
  PAGE_CONFIG_TYPE_LABELS,
  PAGE_SIZE,
  type PageConfig,
  type PageConfigContentType,
  type PageConfigType,
} from "./types";

type PageConfigBadgeVariant = "secondary" | "neutral" | "warning" | "success";

const TYPE_BADGE_VARIANT: Record<PageConfigType, PageConfigBadgeVariant> = {
  designed: "secondary",
  custom: "neutral",
};

const CONTENT_TYPE_BADGE_VARIANT: Record<PageConfigContentType, PageConfigBadgeVariant> = {
  news: "secondary",
  event: "warning",
  other: "neutral",
};

interface PageConfigTableProps {
  search: string;
  onSearchChange: (value: string) => void;
  isReady: boolean;
  items: PageConfig[];
  total: number;
  page: number;
  onPageChange: (page: number) => void;
  onCreate: () => void;
  onEdit: (item: PageConfig) => void;
  onDelete: (item: PageConfig) => void;
}

export function PageConfigTable({
  search,
  onSearchChange,
  isReady,
  items,
  total,
  page,
  onPageChange,
  onCreate,
  onEdit,
  onDelete,
}: PageConfigTableProps) {
  return (
    <AdminTableLayout
      searchValue={search}
      searchPlaceholder="Tìm theo tên hoặc đường dẫn trang..."
      actionLabel="Thêm trang"
      actionIcon={<Plus className="mr-2 h-4 w-4" />}
      actionDisabled={!isReady}
      actionMeta={
        <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
          Tổng số trang: {total}
        </div>
      }
      onSearchChange={onSearchChange}
      onActionClick={onCreate}
    >
      <AdminDataTable
        rows={items}
        getRowKey={(item) => item.id}
        isLoading={!isReady}
        loadingRowCount={5}
        emptyText="Không có trang nào phù hợp."
        columns={[
          {
            key: "name",
            header: "Tên trang",
            headerClassName: "w-[260px]",
            cellClassName: "px-4",
            cell: (item) => (
              <div className="flex items-center gap-2 font-semibold text-[#163b73]">
                <FileStack className="h-4 w-4 shrink-0 text-[#063e8e]" />
                <span className="line-clamp-2">{item.name}</span>
              </div>
            ),
          },
          {
            key: "path",
            header: "Đường dẫn trang",
            cellClassName: "px-4 font-mono text-sm text-gray-700",
            cell: (item) => item.path,
          },
          {
            key: "type",
            header: "Loại thiết kế",
            headerClassName: "w-[180px]",
            align: "center",
            cell: (item) => (
              <Badge variant={TYPE_BADGE_VARIANT[item.type] ?? "secondary"}>
                {PAGE_CONFIG_TYPE_LABELS[item.type] ?? item.type}
              </Badge>
            ),
          },
          {
            key: "content_type",
            header: "Thể loại nội dung",
            headerClassName: "w-[170px]",
            align: "center",
            cell: (item) => (
              <Badge variant={CONTENT_TYPE_BADGE_VARIANT[item.content_type] ?? "neutral"}>
                {PAGE_CONFIG_CONTENT_TYPE_LABELS[item.content_type] ?? item.content_type}
              </Badge>
            ),
          },
          {
            key: "is_active",
            header: "Trạng thái",
            headerClassName: "w-[130px]",
            align: "center",
            cell: (item) =>
              item.is_active ? (
                <Badge variant="success">Hoạt động</Badge>
              ) : (
                <Badge variant="neutral">Tạm tắt</Badge>
              ),
          },
          {
            key: "updated_at",
            header: "Ngày cập nhật",
            headerClassName: "w-[150px]",
            align: "center",
            cellClassName: "px-4 text-gray-700",
            cell: (item) => (item.updated_at ? dayjs(item.updated_at).format("DD/MM/YYYY") : "-"),
          },
          {
            key: "actions",
            header: "Thao tác",
            headerClassName: "w-[140px]",
            cellClassName: "px-4",
            cell: (item) => (
              <AdminRowActions
                actions={[
                  { kind: "edit", label: "Chỉnh sửa trang", onClick: () => onEdit(item) },
                  { kind: "manage", label: "Quản lý bài viết của trang", href: `/admin/page-config/${item.id}` },
                  { kind: "delete", label: "Xóa trang", onClick: () => onDelete(item) },
                ]}
              />
            ),
          },
        ]}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total,
          onPageChange,
          itemLabel: "trang",
        }}
      />
    </AdminTableLayout>
  );
}
