"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getGetApiV10CountryManageQueryKey,
  getGetApiV10MarketRegionQueryKey,
  useDeleteApiV10CountryId,
  useGetApiV10CountryManage,
  useGetApiV10MarketRegion,
} from "@/api/vcci-news/endpoints/country";
import type { CountryRow } from "@/api/vcci-news/models/countryRow";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePermission } from "@/hooks/usePermission";
import { useDebouncedValue } from "../../news/_components/utils";

const PAGE_SIZE = 20;

export function CountriesTab() {
  const canCreate = usePermission("COUNTRIES", "CREATE");
  const canUpdate = usePermission("COUNTRIES", "UPDATE");
  const canDelete = usePermission("COUNTRIES", "DELETE");

  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [regionId, setRegionId] = useState("all");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<CountryRow | null>(null);
  const keyword = useDebouncedValue(search).trim();

  const { data: regionsData } = useGetApiV10MarketRegion();
  const countriesQuery = useGetApiV10CountryManage({
    page,
    pageSize: PAGE_SIZE,
    filters:
      [
        regionId === "all" ? "" : `region_id==${regionId}`,
        keyword ? `name@=${keyword}|name_en@=${keyword}|slug@=${keyword}` : "",
      ]
        .filter(Boolean)
        .join(",") || undefined,
  });
  const deleteMutation = useDeleteApiV10CountryId();
  const total = countriesQuery.data?.responseData.count ?? 0;

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteMutation.mutateAsync({ id: deleteTarget.id });
      toast.success("Đã xóa quốc gia");
      setDeleteTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getGetApiV10CountryManageQueryKey(), exact: false }),
        queryClient.invalidateQueries({ queryKey: getGetApiV10MarketRegionQueryKey() }),
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa quốc gia");
    }
  };

  return (
    <>
      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm quốc gia..."
        actionLabel={canCreate ? "Thêm quốc gia" : undefined}
        actionMeta={
          <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
            Tổng số quốc gia: {total}
          </div>
        }
        filters={
          <Select
            value={regionId}
            onValueChange={(value) => {
              setRegionId(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-full lg:w-[200px]" aria-label="Lọc theo khu vực">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả khu vực</SelectItem>
              {(regionsData?.responseData ?? []).map((region) => (
                <SelectItem key={region.id} value={region.id}>
                  {region.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onActionClick={canCreate ? () => router.push("/admin/countries/new") : undefined}
      >
        <AdminDataTable
          rows={countriesQuery.data?.responseData.rows ?? []}
          getRowKey={(item) => item.id}
          isLoading={countriesQuery.isFetching}
          emptyText="Không có quốc gia nào"
          columns={[
            {
              key: "name",
              header: "Quốc gia",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => (
                <div className="min-w-[180px]">
                  <p className="font-semibold">{item.name}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{item.slug}</p>
                </div>
              ),
            },
            {
              key: "region",
              header: "Khu vực",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => item.region.name,
            },
            {
              key: "post_count",
              header: "Bài viết đã gắn",
              headerClassName: "w-[150px]",
              align: "center",
              cell: (item) => <span className="text-sm text-gray-700">{item.post_count}</span>,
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
                  {item.is_active ? "Đang hiển thị" : "Tạm ẩn"}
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
                    {
                      kind: canUpdate ? "edit" : "view",
                      label: canUpdate ? "Chỉnh sửa hồ sơ" : "Xem hồ sơ",
                      onClick: () => router.push(`/admin/countries/${item.id}`),
                    },
                    ...(canDelete
                      ? [{ kind: "delete" as const, label: "Xóa quốc gia", onClick: () => setDeleteTarget(item) }]
                      : []),
                  ]}
                />
              ),
            },
          ]}
          pagination={{ page, pageSize: PAGE_SIZE, total, onPageChange: setPage, itemLabel: "quốc gia" }}
        />
      </AdminTableLayout>

      <AdminDeleteDialog
        open={!!deleteTarget}
        title="Xóa quốc gia"
        description={
          <>
            Bạn có chắc muốn xóa hồ sơ <span className="font-semibold">{deleteTarget?.name}</span>? Hành động này
            không thể hoàn tác. Nếu chỉ muốn ẩn khỏi website, hãy tắt hiển thị trong hồ sơ.
          </>
        }
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </>
  );
}
