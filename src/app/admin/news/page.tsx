"use client";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Clock3,
  Plus,
  Star,
  Tag,
  XCircle,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminStatsGrid } from "@/components/admin/admin-stats-grid";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useDeleteApiV10PostId,
  useGetApiV10Post,
  useGetApiV10PostStats,
  usePutApiV10PostId,
} from "@/api/vcci-news/endpoints/post";
import {
  ADMIN_NEWS_TYPE_LABELS,
  ADMIN_NEWS_TYPE_OPTIONS,
  type AdminNewsItem,
} from "@/api/vcci-news/types/post";
import { mapPostRowToAdminNewsItem } from "@/lib/utils/admin-news";
import {
  ADMIN_POST_STATUS_OPTIONS,
  getPostStatusBadgeVariant,
  getPostStatusLabel,
} from "@/lib/utils/post-status";
import { usePageConfigOptions } from "../page-config/_components/use-page-config-options";
import { AdminNewsTableLoading } from "./_components/admin-news-table-loading";
import { formatDateTime, useDebouncedValue } from "./_components/utils";

const POST_QUERY_KEY = "/api/v1.0/post";
const POST_STATS_QUERY_KEY = "/api/v1.0/post/stats";

export default function AdminNewsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [typeFilter, setTypeFilter] = useState(
    () => searchParams.get("type") ?? "all",
  );
  const [pageConfigFilter, setPageConfigFilter] = useState(
    () => searchParams.get("page_config") ?? "all",
  );
  const [statusFilter, setStatusFilter] = useState(() => {
    const value = searchParams.get("status");
    return ADMIN_POST_STATUS_OPTIONS.some((option) => option.value === value)
      ? value!
      : "all";
  });
  const [languageFilter, setLanguageFilter] = useState(
    () => searchParams.get("language") ?? "all",
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminNewsItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [togglingVisibilityId, setTogglingVisibilityId] = useState<string | null>(null);
  const [page, setPage] = useState(() => {
    const parsedPage = Number(searchParams.get("page") ?? 1);
    return Number.isFinite(parsedPage) && parsedPage > 0 ? Math.floor(parsedPage) : 1;
  });
  const pageSize = 10;
  const didMountRef = useRef(false);
  const debouncedSearch = useDebouncedValue(search);

  const listQueryString = useMemo(() => {
    const params = new URLSearchParams();

    if (page > 1) {
      params.set("page", String(page));
    }

    if (debouncedSearch.trim()) {
      params.set("q", debouncedSearch.trim());
    }

    if (typeFilter !== "all") {
      params.set("type", typeFilter);
    }

    if (pageConfigFilter !== "all") {
      params.set("page_config", pageConfigFilter);
    }

    if (statusFilter !== "all") {
      params.set("status", statusFilter);
    }

    if (languageFilter !== "all") {
      params.set("language", languageFilter);
    }

    return params.toString();
  }, [pageConfigFilter, debouncedSearch, page, statusFilter, typeFilter, languageFilter]);

  const listPath = useMemo(
    () => (listQueryString ? `${pathname}?${listQueryString}` : pathname),
    [listQueryString, pathname],
  );

  const baseFilterParts = useMemo(() => {
    const filters: string[] = [];
    const keyword = debouncedSearch.trim();

    if (keyword) {
      filters.push(`title@=${keyword}`);
    }

    if (pageConfigFilter !== "all") {
      filters.push(`page_config.id==${pageConfigFilter}`);
    }

    if (typeFilter === "tintuc") {
      filters.push("type==news");
    } else if (typeFilter === "baiviettrang") {
      filters.push("type==page");
    }

    if (languageFilter !== "all") {
      filters.push(`language==${languageFilter}`);
    }

    return filters;
  }, [pageConfigFilter, debouncedSearch, typeFilter, languageFilter]);

  const statusFilterParts = useMemo(() => {
    return statusFilter === "all" ? [] : [`status==${statusFilter}`];
  }, [statusFilter]);

  const apiFilters = useMemo(() => {
    return [...baseFilterParts, ...statusFilterParts].join(",");
  }, [baseFilterParts, statusFilterParts]);

  // Fetch post list via orval hook
  const postsQuery = useGetApiV10Post({
    page,
    pageSize,
    sortField: "created_at",
    sortOrder: "desc",
    priorityFeatured: false,
    includeUnpublished: true,
    filters: apiFilters?.trim() || undefined,
  });

  const { options: pageConfigOptions } = usePageConfigOptions();

  // Fetch stats via orval hook
  const statsQuery = useGetApiV10PostStats(
    { filters: apiFilters || undefined },
  );

  // Mutations
  const deletePostMutation = useDeleteApiV10PostId();
  const updatePostMutation = usePutApiV10PostId();

  // Derived data
  const postsResponse = (postsQuery.data ?? {}) as { responseData?: { rows?: any[]; count?: number } };
  const items: AdminNewsItem[] = useMemo(
    () => (postsResponse.responseData?.rows ?? []).map((item) => mapPostRowToAdminNewsItem(item)),
    [postsResponse.responseData?.rows],
  );
  const total = postsResponse.responseData?.count ?? 0;
  const ready = !postsQuery.isLoading && !postsQuery.isFetching;

  const statsData = (statsQuery.data ?? {}).responseData;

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
  }, [apiFilters, typeFilter]);

  const stats = useMemo(() => {
    return [
      {
        label: "Tổng bài viết",
        value: statsData?.total ?? total,
        icon: <Tag className="h-4 w-4 text-[#063e8e]" />,
      },
      {
        label: "Đã xuất bản",
        value: statsData?.published ?? 0,
        icon: <CheckCircle2 className="h-4 w-4 text-[#16803d]" />,
      },
      {
        label: "Chờ duyệt",
        value: statsData?.pending ?? 0,
        icon: <Clock3 className="h-4 w-4 text-[#c7760d]" />,
      },
      {
        label: "Bị từ chối",
        value: statsData?.rejected ?? 0,
        icon: <XCircle className="h-4 w-4 text-red-600" />,
      },
    ];
  }, [statsData, total]);

  const invalidatePostQueries = () => {
    queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY], exact: false });
    queryClient.invalidateQueries({ queryKey: [POST_STATS_QUERY_KEY], exact: false });
  };

  const handleDelete = async () => {
    if (!deleteTarget || isDeleting) return;

    setIsDeleting(true);

    try {
      await deletePostMutation.mutateAsync({ id: deleteTarget.id });
      toast.success("Đã xóa bài viết");
      setDeleteTarget(null);
      invalidatePostQueries();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể xóa bài viết",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleVisibility = async (item: AdminNewsItem) => {
    if (togglingVisibilityId) return;

    const nextIsHidden = !item.is_hidden;
    setTogglingVisibilityId(item.id);

    try {
      await updatePostMutation.mutateAsync({
        id: item.id,
        data: {
          is_hidden: nextIsHidden,
          is_active: !nextIsHidden,
        } as any,
      });
      toast.success(nextIsHidden ? "Đã ẩn bài viết" : "Đã hiển thị bài viết");
      invalidatePostQueries();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể thay đổi trạng thái hiển thị",
      );
    } finally {
      setTogglingVisibilityId(null);
    }
  };

  const totalPages = Math.ceil(total / pageSize);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  return (
    <div className="space-y-6">
      <AdminStatsGrid items={stats} />

      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm bài viết..."
        actionLabel="Thêm bài viết"
        actionIcon={<Plus className="mr-2 h-4 w-4" />}
        onSearchChange={setSearch}
        onActionClick={() =>
          router.push(`/admin/news/new?returnTo=${encodeURIComponent(listPath)}`)
        }
        filters={
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full lg:w-[180px]">
                <SelectValue placeholder="Loại bài viết" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  Tất cả loại bài viết
                </SelectItem>
                {ADMIN_NEWS_TYPE_OPTIONS.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={pageConfigFilter} onValueChange={setPageConfigFilter}>
              <SelectTrigger className="w-full lg:w-[220px]">
                <SelectValue placeholder="Tất cả trang" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trang</SelectItem>
                {pageConfigOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.name} ({option.path})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-[180px]">
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  Tất cả trạng thái
                </SelectItem>
                {ADMIN_POST_STATUS_OPTIONS.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={languageFilter} onValueChange={setLanguageFilter}>
              <SelectTrigger className="w-full lg:w-[180px]">
                <SelectValue placeholder="Ngôn ngữ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  Tất cả ngôn ngữ
                </SelectItem>
                <SelectItem value="vi">
                  Tiếng Việt
                </SelectItem>
                <SelectItem value="en">
                  English
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
      >
        <AdminDataTable
          rows={items}
          getRowKey={(item) => item.id}
          isLoading={!ready}
          loadingRows={<AdminNewsTableLoading />}
          emptyText="Không có bài viết nào phù hợp."
          tableClassName="min-w-[1120px] table-fixed"
          columns={[
            {
              key: "thumbnail",
              header: "Hình ảnh đại diện",
              headerClassName: "w-[140px]",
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
              key: "title",
              header: "Tiêu đề",
              headerClassName: "w-[260px]",
              cellClassName: "py-4",
              cell: (item) => (
                <div className="space-y-2">
                  <p className="line-clamp-2 text-sm font-semibold text-[#163b73]">{item.title}</p>
                  <Badge variant="neutral" className="uppercase">
                    {item.language ?? "vi"}
                  </Badge>
                  <Badge variant={getPostStatusBadgeVariant(item.status)}>
                    {getPostStatusLabel(item.status)}
                  </Badge>
                  {item.type === "tintuc" && item.is_featured ? (
                    <Badge variant="secondary">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      Tin nổi bật
                    </Badge>
                  ) : null}
                </div>
              ),
            },
            {
              key: "page_configs",
              header: "Loại / Trang",
              headerClassName: "w-[220px]",
              align: "center",
              cell: (item) => {
                const pageNames = item.page_configs.map((pageConfig) => pageConfig.name);
                const primaryPageName = pageNames[0] ?? "\u2014";
                const extraPageCount = Math.max(pageNames.length - 1, 0);
                return (
                  <div className="flex flex-col items-center gap-1">
                    <Badge variant="outline">
                      {ADMIN_NEWS_TYPE_LABELS[item.type]}
                    </Badge>
                    <span className="text-sm text-gray-700">
                      {primaryPageName}
                      {extraPageCount > 0 ? ` (+${extraPageCount})` : ""}
                    </span>
                  </div>
                );
              },
            },
            {
              key: "published",
              header: "Ngày xuất bản / Hết hạn",
              headerClassName: "w-[170px]",
              align: "center",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => (
                <div className="flex flex-col gap-0.5">
                  <span>{formatDateTime(item.published_at) || "—"}</span>
                  <span className="text-gray-500">{formatDateTime(item.expired_at) || "—"}</span>
                </div>
              ),
            },
            {
              key: "creator",
              header: "Người tạo",
              headerClassName: "w-[150px]",
              align: "center",
              cellClassName: "text-sm text-gray-700",
              cell: (item) =>
                item.creator ? (
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-[#1f3768]">{item.creator.full_name}</span>
                    <span className="text-gray-500">{formatDateTime(item.created_at) || "—"}</span>
                  </div>
                ) : (
                  <span className="text-gray-400">—</span>
                ),
            },
            {
              key: "editor",
              header: "Cập nhật bởi",
              headerClassName: "w-[150px]",
              align: "center",
              cellClassName: "text-sm text-gray-700",
              cell: (item) =>
                item.editor && item.editor.id ? (
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-[#1f3768]">{item.editor.full_name}</span>
                    <span className="text-gray-500">{formatDateTime(item.updated_at) || "—"}</span>
                  </div>
                ) : (
                  <span className="text-gray-400">—</span>
                ),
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
                      label: item.is_hidden
                        ? "B\u00e0i vi\u1ebft \u0111ang \u1ea9n, b\u1ea5m \u0111\u1ec3 hi\u1ec3n th\u1ecb"
                        : "B\u00e0i vi\u1ebft \u0111ang hi\u1ec3n th\u1ecb, b\u1ea5m \u0111\u1ec3 \u1ea9n",
                      disabled: togglingVisibilityId === item.id,
                      onClick: () => void handleToggleVisibility(item),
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
            pageSize,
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
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
