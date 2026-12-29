"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Building2, Plus } from "lucide-react";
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
  getGetApiV10PartnerManageQueryKey,
  useDeleteApiV10PartnerId,
  useGetApiV10PartnerManage,
  usePatchApiV10PartnerId,
  usePostApiV10Partner,
} from "@/api/vcci-news/endpoints/partner";
import type { Partner as CmsPartnerItem } from "@/api/vcci-news/models/partner";
import { useDebouncedValue } from "../news/_components/utils";
import { PAGE_SIZE, type PartnerFormValues } from "./_components/types";
import { PartnerFormDialog } from "./_components/partner-form-dialog";

const normalizeWebsiteUrl = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export default function AdminPartnersPage() {
  const canRead = usePermission("PARTNERS", "READ");

  if (!canRead) {
    return <NoPermissionMessage />;
  }

  return <PartnersManager />;
}

function PartnersManager() {
  const canCreate = usePermission("PARTNERS", "CREATE");
  const canUpdate = usePermission("PARTNERS", "UPDATE");
  const canDelete = usePermission("PARTNERS", "DELETE");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CmsPartnerItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsPartnerItem | null>(null);

  const queryClient = useQueryClient();
  const debouncedSearch = useDebouncedValue(search);
  const keyword = debouncedSearch.trim();

  const partnersQuery = useGetApiV10PartnerManage({
    page,
    pageSize: PAGE_SIZE,
    sortField: "sort_order",
    sortOrder: "asc",
    filters: keyword
      ? `name@=${keyword}|slug@=${keyword}|contact_name@=${keyword}|contact_email@=${keyword}|website@=${keyword}`
      : undefined,
  });
  const createMutation = usePostApiV10Partner();
  const updateMutation = usePatchApiV10PartnerId();
  const deleteMutation = useDeleteApiV10PartnerId();

  const items = (partnersQuery.data?.responseData?.rows ?? []) as CmsPartnerItem[];
  const total = partnersQuery.data?.responseData?.count ?? 0;
  const ready = !partnersQuery.isLoading && !partnersQuery.isFetching;
  const saving = createMutation.isPending || updateMutation.isPending;

  const invalidatePartners = () =>
    queryClient.invalidateQueries({ queryKey: getGetApiV10PartnerManageQueryKey(), exact: false });

  const openCreate = () => {
    setEditTarget(null);
    setDialogOpen(true);
  };

  const openEdit = (item: CmsPartnerItem) => {
    setEditTarget(item);
    setDialogOpen(true);
  };

  const handleSave = async (data: PartnerFormValues) => {
    const payload = {
      name: data.name,
      slug: data.slug || undefined,
      contact_name: data.contact_name || null,
      contact_email: data.contact_email || null,
      contact_phone: data.contact_phone || null,
      website: data.website || null,
      address: data.address || null,
      description: data.description || null,
      logo_id: data.logo_id,
      banner_id: data.banner_id,
      country_ids: data.country_ids,
      is_featured: data.is_featured,
      is_active: data.is_active,
      sort_order: data.sort_order,
    };

    try {
      if (data.id) {
        await updateMutation.mutateAsync({ id: data.id, data: payload });
        toast.success("Đã cập nhật đối tác");
      } else {
        await createMutation.mutateAsync({ data: payload });
        toast.success("Đã thêm đối tác mới");
      }

      setDialogOpen(false);
      await invalidatePartners();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu đối tác");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync({ id: deleteTarget.id });
      toast.success("Đã xóa đối tác");
      setDeleteTarget(null);
      await invalidatePartners();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa đối tác");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#163b73]">Quản lý đối tác</h1>
        <p className="mt-1 text-sm text-gray-500">
          Quản lý thông tin, logo, banner và đầu mối liên hệ của các đối tác hiển thị trên trang chủ.
        </p>
      </div>

      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm đối tác..."
        actionLabel={canCreate ? "Thêm đối tác" : undefined}
        actionIcon={<Plus className="mr-2 h-4 w-4" />}
        actionMeta={
          <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
            Tổng số đối tác: {total}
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
          emptyText="Không có đối tác nào"
          columns={[
            {
              key: "media",
              header: "Hình ảnh",
              headerClassName: "w-[110px]",
              cellClassName: "w-[110px]",
              align: "center",
              cell: (item) => {
                const bannerPath = item.banner?.path;
                const logoPath = item.logo?.path;

                if (!bannerPath && !logoPath) {
                  return (
                    <div className="mx-auto flex aspect-square w-14 items-center justify-center rounded-md bg-[#063e8e]/10 text-[#063e8e]">
                      <Building2 className="h-5 w-5" />
                    </div>
                  );
                }

                return (
                  <div className="mx-auto relative flex aspect-square w-14 items-center justify-center overflow-hidden rounded-md border border-[#063e8e]/10 bg-white p-1">
                    <Image
                      src={resolveCmsFileUrl(bannerPath ?? logoPath)}
                      alt={item.name}
                      width={112}
                      height={112}
                      className={
                        bannerPath
                          ? "h-full w-full rounded-sm object-cover"
                          : "h-full w-full object-contain"
                      }
                    />
                    {bannerPath && logoPath ? (
                      <span className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center overflow-hidden rounded-sm bg-white/95 p-0.5 shadow-sm">
                        <Image
                          src={resolveCmsFileUrl(logoPath)}
                          alt=""
                          width={20}
                          height={20}
                          className="h-full w-full object-contain"
                        />
                      </span>
                    ) : null}
                  </div>
                );
              },
            },
            {
              key: "name",
              header: "Tên đối tác",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => (
                <div className="min-w-[180px]">
                  <p className="line-clamp-1 font-semibold">{item.name}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">{item.slug}</p>
                </div>
              ),
            },
            {
              key: "contact",
              header: "Liên hệ",
              headerClassName: "w-[230px]",
              cellClassName: "text-xs text-gray-500",
              cell: (item) => {
                const hasContact = item.contact_name || item.contact_email || item.contact_phone;

                if (!hasContact) {
                  return <span
                  className="text-gray-400">—</span>;
                }

                return (
                  <div className="space-y-0.5">
                    {item.contact_name ? (
                      <p className="line-clamp-1 font-medium text-gray-700">{item.contact_name}</p>
                    ) : null}
                    {item.contact_email ? (
                      <p className="line-clamp-1">{item.contact_email}</p>
                    ) : null}
                    {item.contact_phone ? (
                      <p className="line-clamp-1">{item.contact_phone}</p>
                    ) : null}
                  </div>
                );
              },
            },
            {
              key: "website",
              header: "Website",
              headerClassName: "w-[220px]",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => {
                const href = normalizeWebsiteUrl(item.website);

                return href ? (
                  <Link
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate text-[#063e8e] hover:underline"
                  >
                    {item.website}
                  </Link>
                ) : (
                  <span className="text-gray-400">—</span>
                );
              },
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
                      ? [{ kind: "edit" as const, label: "Chỉnh sửa đối tác", onClick: () => openEdit(item) }]
                      : []),
                    ...(canDelete
                      ? [{ kind: "delete" as const, label: "Xóa đối tác", onClick: () => setDeleteTarget(item) }]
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
            itemLabel: "đối tác",
          }}
        />
      </AdminTableLayout>

      <PartnerFormDialog
        open={dialogOpen}
        initial={editTarget}
        saving={saving}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
      />

      <AdminDeleteDialog
        open={!!deleteTarget}
        title="Xóa đối tác"
        description={
          <>
            Bạn có chắc muốn xóa đối tác{" "}
            <span className="font-semibold">{deleteTarget?.name}</span>? Hành động này không thể hoàn tác.
          </>
        }
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
