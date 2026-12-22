"use client";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import dayjs from "dayjs";
import { Hash, Plus, Tag } from "lucide-react";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { Badge } from "@/components/ui/badge";

import { PAGE_SIZE, type TagItem } from "./types";

interface TagsTableProps {
  search: string;
  onSearchChange: (value: string) => void;
  isReady: boolean;
  onActionClick: () => void;
  items: TagItem[];
  total: number;
  page: number;
  onPageChange: (page: number) => void;
  onEdit: (item: TagItem) => void;
  onDelete: (item: TagItem) => void;
}

export function TagsTable({
  search,
  onSearchChange,
  isReady,
  onActionClick,
  items,
  total,
  page,
  onPageChange,
  onEdit,
  onDelete,
}: TagsTableProps) {
  return (
    <AdminTableLayout
      searchValue={search}
      searchPlaceholder="Tìm kiếm tag..."
      actionLabel="Thêm tag"
      actionIcon={<Plus className="mr-2 h-4 w-4" />}
      actionDisabled={!isReady}
      actionMeta={
        <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
          Tổng số tags: {total}
        </div>
      }
      onSearchChange={onSearchChange}
      onActionClick={onActionClick}
    >
      <AdminDataTable
        rows={items}
        getRowKey={(item) => item.id}
        isLoading={!isReady}
        loadingRowCount={4}
        emptyText="Không có tag nào phù hợp."
        columns={[
          {
            key: "name",
            header: "Tên tag",
            headerClassName: "w-[320px]",
            cellClassName: "px-4",
            cell: (item) => (
              <Badge variant="outline">
                <Tag className="h-3.5 w-3.5" />
                {item.name}
              </Badge>
            ),
          },
          {
            key: "slug",
            header: "Slug",
            cellClassName: "px-4 font-mono text-sm text-gray-700",
            cell: (item) => (
              <>
                <Hash className="mr-1 inline h-3.5 w-3.5 text-[#063e8e]" />
                {item.slug}
              </>
            ),
          },
          {
            key: "created_at",
            header: "Ngày tạo",
            headerClassName: "w-[170px]",
            align: "center",
            cellClassName: "px-4 text-gray-700",
            cell: (item) => (item.created_at ? dayjs(item.created_at).format("DD/MM/YYYY") : "-"),
          },
          {
            key: "updated_at",
            header: "Ngày cập nhật",
            headerClassName: "w-[170px]",
            align: "center",
            cellClassName: "px-4 text-gray-700",
            cell: (item) => (item.updated_at ? dayjs(item.updated_at).format("DD/MM/YYYY") : "-"),
          },
          {
            key: "actions",
            header: "Thao tác",
            headerClassName: "w-[120px]",
            cellClassName: "px-4",
            cell: (item) => (
              <AdminRowActions
                actions={[
                  { kind: "edit", label: "Chỉnh sửa tag", onClick: () => onEdit(item) },
                  { kind: "delete", label: "Xóa tag", onClick: () => onDelete(item) },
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
          itemLabel: "tag",
        }}
      />
    </AdminTableLayout>
  );
}
