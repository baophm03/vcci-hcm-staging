"use client";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  FileText,
  Plus,
  Star,
} from "lucide-react";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminStatsGrid } from "@/components/admin/admin-stats-grid";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  useDeleteApiV10PostId,
  useGetApiV10Post,
} from "@/api/vcci-news/endpoints/post";
import { useGetApiV10PageConfigId } from "@/api/vcci-news/endpoints/page-config";
import {
  ADMIN_NEWS_TYPE_LABELS,
  type AdminNewsItem,
} from "@/api/vcci-news/types/post";
import { mapPostRowToAdminNewsItem } from "@/lib/utils/admin-news";
import { PAGE_CONFIG_TYPE_LABELS } from "../_components/types";
import { PagePostsLoading } from "./_components/PagePostsLoading";
import { PAGE_SIZE, formatDateTime } from "./_components/utils";

export default function PageConfigPostsPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pageConfigId = String(params.id ?? "");
  const pageConfigQuery = useGetApiV10PageConfigId(pageConfigId, {
    query: { enabled: Boolean(pageConfigId) },
  });
  const { mutateAsync: deletePost, isPending: isDeletingPost } = useDeleteApiV10PostId();
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [deleteTarget, setDeleteTarget] = useState<AdminNewsItem | null>(null);
  const didMountRef = useRef(false);
  const [page, setPage] = useState(() => {
    const parsedPage = Number(searchParams.get("page") ?? 1);
    return Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;
  });

  const apiFilters = useMemo(() => {
    const keyword = search.trim();
    const filters = [
      `page_config.id==${pageConfigId}`,
      keyword ? `title@=${keyword}|slug@=${keyword}` : "",
    ].filter(Boolean).join(",");
    return filters.trim() || undefined;
  }, [pageConfigId, search]);

  const postsQuery = useGetApiV10Post({
    page,
    pageSize: PAGE_SIZE,
    sortField: "created_at",
    sortOrder: "desc",
    filters: apiFilters,
  });

  const postsResponse = (postsQuery.data ?? {}) as { responseData?: { rows?: any[]; count?: number } };
  const items: AdminNewsItem[] = useMemo(
    () => (postsResponse.responseData?.rows ?? []).map((item: any) => mapPostRowToAdminNewsItem(item)),
    [postsResponse.responseData],
  );
  const total = postsResponse.responseData?.count ?? 0;

  const pageConfig = pageConfigQuery.data?.responseData ?? null;
  const ready = !pageConfigQuery.isLoading && !postsQuery.isLoading;

  const listQueryString = useMemo(() => {
    const nextParams = new URLSearchParams();

    if (page > 1) {
      nextParams.set("page", String(page));
    }

    if (search.trim()) {
      nextParams.set("q", search.trim());
    }

    return nextParams.toString();
  }, [page, search]);

  const listPath = useMemo(
    () => (listQueryString ? `${pathname}?${listQueryString}` : pathname),
    [listQueryString, pathname],
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const createHref = `/admin/news/new?pageConfigId=${pageConfigId}`;

  useEffect(() => {
    if (ready && !pageConfig) router.replace("/admin/page-config");
  }, [pageConfig, ready, router]);

  useEffect(() => {
    const nextPath = listQueryString ? `${pathname}?${listQueryString}` : pathname;
    const currentPath = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

    if (nextPath !== currentPath) {
      router.replace(nextPath, { scroll: false });
    }
  }, [listQueryString, pathname, router, searchParams]);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    setPage((currentPage) => (currentPage === 1 ? currentPage : 1));
  }, [search]);

  useEffect(() => {
    if (totalPages > 0 && page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const stats = useMemo(() => {
    return [
      {
        label: "Tổng bài viết",
        value: total,
        icon: <FileText className="h-4 w-4 text-[#063e8e]" />,
      },
      {
        label: "Đang hiển thị",
        value: items.filter((item) => !item.is_hidden).length,
        icon: <FileText className="h-4 w-4 text-[#063e8e]" />,
      },
      {
        label: "Tin nổi bật",
        value: items.filter((item) => item.type === "tintuc" && item.is_featured).length,
        icon: <Star className="h-4 w-4 text-[#063e8e]" />,
      },
    ];
  }, [items, total]);

  const handleDelete = async () => {
    if (!deleteTarget || isDeletingPost) return;

    try {
      await deletePost({ id: deleteTarget.id });
      toast.success("Đã xóa bài viết");
      setDeleteTarget(null);
      postsQuery.refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa bài viết");
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  if (!ready || !pageConfig) {
    return (
      <div className="rounded-2xl border border-[#063e8e]/15 bg-white p-8 text-center text-sm text-gray-700 shadow-sm">
        Đang tải dữ liệu trang...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          asChild
          className="border-[#063e8e]/15 bg-white text-gray-700 hover:bg-[#063e8e]/10 hover:text-[#063e8e]"
        >
          <Link href="/admin/page-config">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>

        <div>
          <h1 className="text-xl font-semibold text-[#063e8e]">
            Quản lý bài viết: {pageConfig.name}
          </h1>
          <p className="text-sm text-gray-700">
            <span className="font-mono">{pageConfig.path}</span> · {PAGE_CONFIG_TYPE_LABELS[pageConfig.type]}
            {pageConfig.type === "content"
              ? " — trang có đúng 1 bài sẽ hiển thị chi tiết bài, nhiều bài sẽ hiển thị danh sách."
              : " — giao diện thiết kế sẵn, có thể dùng nội dung bài viết gắn vào."}
          </p>
        </div>
      </div>

      <AdminStatsGrid items={stats} />

      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm bài viết thuộc trang..."
        actionLabel="Thêm bài viết"
        actionIcon={<Plus className="mr-2 h-4 w-4" />}
        onSearchChange={setSearch}
        onActionClick={() =>
          router.push(`${createHref}&returnTo=${encodeURIComponent(listPath)}`)
        }
      >
        <AdminDataTable
          rows={items}
          getRowKey={(item) => item.id}
          isLoading={!ready}
          loadingRows={<PagePostsLoading />}
          emptyText={
            total === 0 ? "Trang này chưa có bài viết nào." : "Không có bài viết nào phù hợp."
          }
          tableClassName="min-w-[900px] table-fixed"
          columns={[
            {
              key: "title",
              header: "Tiêu đề",
              headerClassName: "w-[300px]",
              cellClassName: "py-4",
              cell: (item) => (
                <div className="space-y-2">
                  <p className="line-clamp-2 text-sm font-semibold text-black">{item.title}</p>
                  {item.type === "tintuc" && item.is_featured ? (
                    <span className="inline-flex items-center rounded-full border border-[#063e8e]/20 bg-[#063e8e]/10 px-2.5 py-1 text-xs font-medium text-[#063e8e]">
                      <Star className="mr-1.5 h-3.5 w-3.5 fill-current" />
                      Tin nổi bật
                    </span>
                  ) : null}
                </div>
              ),
            },
            {
              key: "thumbnail",
              header: "Hình ảnh đại diện",
              headerClassName: "w-[150px]",
              align: "center",
              cell: (item) => (
                <div className="relative mx-auto h-16 w-24 overflow-hidden rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.03]">
                  {item.thumbnail ? (
                    <Image
                      src={item.thumbnail.url}
                      alt={item.thumbnail.alt || item.thumbnail.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-700">
                      Không có ảnh
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: "type",
              header: "Loại bài viết",
              headerClassName: "w-40",
              align: "center",
              cell: (item) => (
                <Badge variant="outline" className="border-[#063e8e]/25 text-[#063e8e]">
                  {ADMIN_NEWS_TYPE_LABELS[item.type]}
                </Badge>
              ),
            },
            {
              key: "published_at",
              header: "Ngày xuất bản",
              headerClassName: "w-[170px]",
              align: "center",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => formatDateTime(item.published_at),
            },
            {
              key: "expired_at",
              header: "Ngày hết hạn",
              headerClassName: "w-[170px]",
              align: "center",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => formatDateTime(item.expired_at),
            },
            {
              key: "actions",
              header: "Thao tác",
              headerClassName: "w-[130px]",
              align: "center",
              cell: (item) => (
                <AdminRowActions
                  actions={[
                    {
                      kind: item.is_hidden ? "hidden" : "visible",
                      label: item.is_hidden ? "Bài viết đang ẩn" : "Bài viết đang hiển thị",
                    },
                    {
                      kind: "edit",
                      label: "Chỉnh sửa bài viết",
                      onClick: () =>
                        router.push(`/admin/news/${item.id}?returnTo=${encodeURIComponent(listPath)}`),
                    },
                    {
                      kind: "delete",
                      label: "Xóa bài viết",
                      onClick: () => setDeleteTarget(item),
                    },
                  ]}
                />
              ),
            },
          ]}
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total,
            onPageChange: handlePageChange,
            itemLabel: "bài viết",
          }}
        />
      </AdminTableLayout>

      <AdminDeleteDialog
        open={!!deleteTarget}
        title="Xóa bài viết"
        description={
          deleteTarget ? (
            <>
              Bài viết <strong>{deleteTarget.title}</strong> sẽ bị xóa khỏi dữ liệu quản trị.
            </>
          ) : null
        }
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
}
