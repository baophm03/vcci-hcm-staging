"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { useGetApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { Post } from "@/api/vcci-news/models/post";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { FormSection } from "@/components/admin/form-section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { usePermission } from "@/hooks/usePermission";
import { getPostStatusBadgeVariant, getPostStatusLabel, normalizePostStatus } from "@/lib/utils/post-status";
import { formatDateTime } from "../../../news/_components/utils";

const PAGE_SIZE = 10;

export function CountryPosts({ countryId }: { countryId: string }) {
  const router = useRouter();
  const canRead = usePermission("POSTS", "READ");
  const canCreate = usePermission("POSTS", "CREATE");
  const canUpdate = usePermission("POSTS", "UPDATE");
  const [page, setPage] = useState(1);
  const returnTo = encodeURIComponent(`/admin/countries/${countryId}`);

  const { data, isFetching } = useGetApiV10Post(
    {
      page,
      pageSize: PAGE_SIZE,
      sortField: "created_at",
      sortOrder: "desc",
      priorityFeatured: false,
      includeUnpublished: true,
      filters: `country.id==${countryId}`,
    },
    { query: { enabled: canRead } },
  );
  const result = data?.responseData as { rows?: Post[]; count?: number } | undefined;

  if (!canRead) return null;

  return (
    <FormSection
      title="Bài viết đã gắn"
      description="Bài đã xuất bản tự hiện trong hồ sơ. Cơ hội còn hạn nằm ở mục Cơ hội giao thương, hết hạn thì tự chuyển sang Hoạt động hợp tác."
    >
      <div className="space-y-4">
        {canCreate ? (
          <Button asChild>
            <Link href={`/admin/news/new?countryId=${countryId}&returnTo=${returnTo}`}>
              <Plus className="mr-2 h-4 w-4" />
              Thêm bài viết
            </Link>
          </Button>
        ) : null}
        <AdminDataTable
          rows={result?.rows ?? []}
          getRowKey={(item) => item.id ?? ""}
          isLoading={isFetching}
          loadingRowCount={3}
          emptyText="Chưa có bài viết nào gắn quốc gia này"
          columns={[
            {
              key: "title",
              header: "Tiêu đề",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => <p className="line-clamp-2 font-medium">{item.title}</p>,
            },
            {
              key: "status",
              header: "Trạng thái",
              headerClassName: "w-[130px]",
              align: "center",
              cell: (item) => {
                const status = normalizePostStatus(item.status);
                return <Badge variant={getPostStatusBadgeVariant(status)}>{getPostStatusLabel(status)}</Badge>;
              },
            },
            {
              key: "published_at",
              header: "Ngày xuất bản",
              headerClassName: "w-[170px]",
              align: "center",
              cell: (item) => <span className="text-sm text-gray-700">{formatDateTime(item.published_at ?? "")}</span>,
            },
            {
              key: "actions",
              header: "Thao tác",
              headerClassName: "w-[100px]",
              align: "center",
              cell: (item) => (
                <AdminRowActions
                  actions={
                    canUpdate
                      ? [
                          {
                            kind: "edit",
                            label: "Chỉnh sửa bài viết",
                            onClick: () => router.push(`/admin/news/${item.id}?returnTo=${returnTo}`),
                          },
                        ]
                      : []
                  }
                />
              ),
            },
          ]}
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total: result?.count ?? 0,
            onPageChange: setPage,
            itemLabel: "bài viết",
          }}
        />
      </div>
    </FormSection>
  );
}
