"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Handshake, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { Badge } from "@/components/ui/badge";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { NoPermissionMessage } from "@/components/shared/permission-gate";
import { usePermission } from "@/hooks/usePermission";
import { resolveCmsFileUrl } from "@/lib/utils/file";
import {
  getGetApiV10MemberManageQueryKey,
  useDeleteApiV10MemberId,
  useGetApiV10MemberManage,
  usePatchApiV10MemberId,
  usePostApiV10Member,
} from "@/api/vcci-news/endpoints/member";
import type { Member as CmsMemberItem } from "@/api/vcci-news/models/member";
import { useDebouncedValue } from "../news/_components/utils";
import { PAGE_SIZE, type MemberFormValues } from "./_components/types";
import { MemberFormDialog } from "./_components/member-form-dialog";

export default function AdminMembersPage() {
  const canRead = usePermission("MEMBERS", "READ");

  if (!canRead) {
    return <NoPermissionMessage />;
  }

  return <MembersManager />;
}

function MembersManager() {
  const canCreate = usePermission("MEMBERS", "CREATE");
  const canUpdate = usePermission("MEMBERS", "UPDATE");
  const canDelete = usePermission("MEMBERS", "DELETE");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CmsMemberItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsMemberItem | null>(null);

  const queryClient = useQueryClient();
  const debouncedSearch = useDebouncedValue(search);
  const keyword = debouncedSearch.trim();

  const membersQuery = useGetApiV10MemberManage({
    page,
    pageSize: PAGE_SIZE,
    sortField: "sort_order",
    sortOrder: "asc",
    filters: keyword ? `name@=${keyword}|slug@=${keyword}|website@=${keyword}` : undefined,
  });
  const createMutation = usePostApiV10Member();
  const updateMutation = usePatchApiV10MemberId();
  const deleteMutation = useDeleteApiV10MemberId();

  const items = (membersQuery.data?.responseData?.rows ?? []) as CmsMemberItem[];
  const total = membersQuery.data?.responseData?.count ?? 0;
  const ready = !membersQuery.isLoading && !membersQuery.isFetching;
  const saving = createMutation.isPending || updateMutation.isPending;

  const invalidateMembers = () =>
    queryClient.invalidateQueries({ queryKey: getGetApiV10MemberManageQueryKey(), exact: false });

  const openCreate = () => {
    setEditTarget(null);
    setDialogOpen(true);
  };

  const openEdit = (item: CmsMemberItem) => {
    setEditTarget(item);
    setDialogOpen(true);
  };

  const handleSave = async (data: MemberFormValues) => {
    const payload = {
      name: data.name,
      slug: data.slug || undefined,
      logo_id: data.logo_id,
      website: data.website || null,
      is_featured: data.is_featured,
      is_active: data.is_active,
      sort_order: data.sort_order,
    };

    try {
      if (data.id) {
        await updateMutation.mutateAsync({ id: data.id, data: payload });
        toast.success("Đã cập nhật hội viên");
      } else {
        await createMutation.mutateAsync({ data: payload });
        toast.success("Đã thêm hội viên mới");
      }

      setDialogOpen(false);
      await invalidateMembers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu hội viên");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync({ id: deleteTarget.id });
      toast.success("Đã xóa hội viên");
      setDeleteTarget(null);
      await invalidateMembers();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa hội viên");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#163b73]">Quản lý hội viên</h1>
        <p className="mt-1 text-sm text-gray-500">
          Quản lý danh sách hội viên tiêu biểu hiển thị trên trang chủ.
        </p>
      </div>

      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm hội viên..."
        actionLabel={canCreate ? "Thêm hội viên" : undefined}
        actionIcon={<Plus className="mr-2 h-4 w-4" />}
        actionMeta={
          <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
            Tổng số hội viên: {total}
          </div>
        }
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onActionClick={canCreate ? openCreate : undefined}
      >
        <AdminDataTable
          rows={items}
          getRowKey={(item) => item.id}
          isLoading={!ready}
          loadingRowCount={3}
          emptyText="Không có hội viên nào"
          columns={[
            {
              key: "logo",
              header: "Logo",
              headerClassName: "w-[110px]",
              cellClassName: "w-[110px]",
              align: "center",
              cell: (item) =>
                item.logo?.path ? (
                  <div className="mx-auto flex aspect-square w-14 items-center justify-center overflow-hidden rounded-md border border-[#063e8e]/10 bg-white p-1">
                    <Image
                      src={resolveCmsFileUrl(item.logo.path)}
                      alt={item.name}
                      width={112}
                      height={112}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="mx-auto flex aspect-square w-14 items-center justify-center rounded-md bg-[#063e8e]/10 text-[#063e8e]">
                    <Handshake className="h-5 w-5" />
                  </div>
                ),
            },
            {
              key: "name",
              header: "Tên hội viên",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => (
                <div>
                  <p className="line-clamp-1 font-semibold">{item.name}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">{item.slug}</p>
                </div>
              ),
            },
            {
              key: "website",
              header: "Liên kết",
              headerClassName: "w-[260px]",
              cellClassName: "text-sm text-gray-700",
              cell: (item) =>
                item.website ? (
                  <Link
                    href={item.website}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate text-[#063e8e] hover:underline"
                  >
                    {item.website}
                  </Link>
                ) : (
                  <span className="text-gray-400">—</span>
                ),
            },
            {
              key: "sort_order",
              header: "Thứ tự",
              headerClassName: "w-[80px]",
              align: "center",
              cell: (item) => <span
              className="text-sm text-gray-700">{item.sort_order}</span>,
            },
            {
              key: "status",
              header: "Trạng thái",
              headerClassName: "w-[210px]",
              cell: (item) => (
                <div className="flex flex-wrap justify-center gap-1.5">
                  <Badge variant={item.is_featured ? "secondary" : "neutral"}>
                    {item.is_featured ? "Tiêu biểu" : "Không tiêu biểu"}
                  </Badge>
                  <Badge variant={item.is_active ? "success" : "warning"}>
                    {item.is_active ? "Đang hiển thị" : "Tạm ẩn"}
                  </Badge>
                </div>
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
                      ? [{ kind: "edit" as const, label: "Chỉnh sửa hội viên", onClick: () => openEdit(item) }]
                      : []),
                    ...(canDelete
                      ? [{ kind: "delete" as const, label: "Xóa hội viên", onClick: () => setDeleteTarget(item) }]
                      : []),
                  ]}
                />
              ),
            },
          ]}
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total,
            onPageChange: setPage,
            itemLabel: "hội viên",
          }}
        />
      </AdminTableLayout>

      <MemberFormDialog
        open={dialogOpen}
        initial={editTarget}
        saving={saving}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
      />

      <AdminDeleteDialog
        open={!!deleteTarget}
        title="Xóa hội viên"
        description={
          <>
            Bạn có chắc muốn xóa hội viên{" "}
            <span className="font-semibold">{deleteTarget?.name}</span>? Hành động này không thể hoàn tác.
          </>
        }
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
