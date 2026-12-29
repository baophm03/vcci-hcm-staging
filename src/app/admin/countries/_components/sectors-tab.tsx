"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getGetApiV10SectorQueryKey,
  useDeleteApiV10SectorId,
  useGetApiV10Sector,
  usePatchApiV10SectorId,
  usePostApiV10Sector,
} from "@/api/vcci-news/endpoints/sector";
import type { Sector } from "@/api/vcci-news/models/sector";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { Badge } from "@/components/ui/badge";
import { usePermission } from "@/hooks/usePermission";
import { SectorFormDialog, type SectorFormValues } from "./sector-form-dialog";

export function SectorsTab() {
  const canCreate = usePermission("COUNTRIES", "CREATE");
  const canUpdate = usePermission("COUNTRIES", "UPDATE");
  const canDelete = usePermission("COUNTRIES", "DELETE");

  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  // null: đóng, "new": thêm mới, còn lại: đang sửa
  const [editTarget, setEditTarget] = useState<Sector | "new" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Sector | null>(null);

  const sectorsQuery = useGetApiV10Sector({ includeInactive: true });
  const createMutation = usePostApiV10Sector();
  const updateMutation = usePatchApiV10SectorId();
  const deleteMutation = useDeleteApiV10SectorId();

  const keyword = search.trim().toLowerCase();
  const rows = (sectorsQuery.data?.responseData ?? []).filter((sector) =>
    `${sector.name} ${sector.name_en ?? ""} ${sector.slug}`.toLowerCase().includes(keyword),
  );

  const refresh = () => queryClient.invalidateQueries({ queryKey: getGetApiV10SectorQueryKey(), exact: false });

  const handleSave = async (values: SectorFormValues) => {
    try {
      if (editTarget && editTarget !== "new") {
        await updateMutation.mutateAsync({ id: editTarget.id, data: values });
        toast.success("Đã cập nhật lĩnh vực");
      } else {
        await createMutation.mutateAsync({ data: values });
        toast.success("Đã thêm lĩnh vực");
      }
      setEditTarget(null);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu lĩnh vực");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync({ id: deleteTarget.id });
      toast.success("Đã xóa lĩnh vực");
      setDeleteTarget(null);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa lĩnh vực");
    }
  };

  return (
    <>
      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm lĩnh vực..."
        actionLabel={canCreate ? "Thêm lĩnh vực" : undefined}
        onSearchChange={setSearch}
        onActionClick={canCreate ? () => setEditTarget("new") : undefined}
      >
        <AdminDataTable
          rows={rows}
          getRowKey={(item) => item.id}
          isLoading={sectorsQuery.isLoading}
          emptyText="Chưa có lĩnh vực nào"
          columns={[
            {
              key: "name",
              header: "Lĩnh vực",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => (
                <>
                  <p className="font-semibold">{item.name}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{item.slug}</p>
                </>
              ),
            },
            {
              key: "name_en",
              header: "Tên tiếng Anh",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => item.name_en || "—",
            },
            {
              key: "sort_order",
              header: "Thứ tự",
              headerClassName: "w-[80px]",
              align: "center",
              cell: (item) => <span className="text-sm text-gray-700">{item.sort_order}</span>,
            },
            {
              key: "status",
              header: "Trạng thái",
              headerClassName: "w-[150px]",
              align: "center",
              cell: (item) => (
                <Badge variant={item.is_active ? "success" : "warning"}>
                  {item.is_active ? "Đang dùng" : "Đang tắt"}
                </Badge>
              ),
            },
            {
              key: "actions",
              header: "Thao tác",
              headerClassName: "w-[120px]",
              align: "center",
              cell: (item) => (
                <AdminRowActions
                  actions={[
                    ...(canUpdate
                      ? [{ kind: "edit" as const, label: "Chỉnh sửa lĩnh vực", onClick: () => setEditTarget(item) }]
                      : []),
                    ...(canDelete
                      ? [{ kind: "delete" as const, label: "Xóa lĩnh vực", onClick: () => setDeleteTarget(item) }]
                      : []),
                  ]}
                />
              ),
            },
          ]}
        />
      </AdminTableLayout>

      {editTarget ? (
        <SectorFormDialog
          initial={editTarget === "new" ? null : editTarget}
          saving={createMutation.isPending || updateMutation.isPending}
          onClose={() => setEditTarget(null)}
          onSave={handleSave}
        />
      ) : null}

      <AdminDeleteDialog
        open={!!deleteTarget}
        title="Xóa lĩnh vực"
        description={
          <>
            Bạn có chắc muốn xóa lĩnh vực <span className="font-semibold">{deleteTarget?.name}</span>? Hành động này
            không thể hoàn tác.
          </>
        }
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
