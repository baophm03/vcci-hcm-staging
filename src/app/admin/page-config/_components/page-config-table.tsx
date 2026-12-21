"use client";

import dayjs from "dayjs";
import { FileStack, Plus } from "lucide-react";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { Badge } from "@/components/ui/badge";

import { PAGE_CONFIG_TYPE_LABELS, PAGE_SIZE, type PageConfig, type PageConfigType } from "./types";

const TYPE_BADGE_CLASS_NAMES: Record<PageConfigType, string> = {
  designed: "border-[#063e8e]/25 bg-[#063e8e]/[0.04] text-[#063e8e]",
  information: "border-[#d47a16]/25 bg-[#fff0e3] text-[#d47a16]",
  news: "border-[#138040]/25 bg-[#e9f7ee] text-[#138040]",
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
              <div className="flex items-center gap-2 font-semibold text-black">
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
            header: "Loại trang",
            headerClassName: "w-[180px]",
            align: "center",
            cell: (item) => (
              <Badge
                variant="outline"
                className={TYPE_BADGE_CLASS_NAMES[item.type] ?? TYPE_BADGE_CLASS_NAMES.designed}
              >
                {PAGE_CONFIG_TYPE_LABELS[item.type] ?? item.type}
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
                <Badge variant="outline" className="border-[#138040]/25 text-[#138040]">Hoạt động</Badge>
              ) : (
                <Badge variant="outline" className="border-gray-300 text-gray-500">Tạm tắt</Badge>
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
