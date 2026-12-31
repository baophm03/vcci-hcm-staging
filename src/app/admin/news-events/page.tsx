"use client";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock3, Plus, Tag, XCircle } from "lucide-react";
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
} from "@/api/vcci-news/endpoints/post";
import {
  type AdminNewsItem,
} from "@/api/vcci-news/types/post";
import { mapPostRowToAdminNewsItem } from "@/lib/utils/admin-news";
import {
  ADMIN_POST_STATUS_OPTIONS,
  getPostStatusBadgeVariant,
  getPostStatusLabel,
} from "@/lib/utils/post-status";
import { usePageConfigOptions } from "../page-config/_components/use-page-config-options";
import { AdminNewsTableLoading } from "../news/_components/admin-news-table-loading";
import { formatDateTime, useDebouncedValue } from "../news/_components/utils";

const POST_QUERY_KEY = "/api/v1.0/post";
const POST_STATS_QUERY_KEY = "/api/v1.0/post/stats";
const EVENT_CONTENT_FILTER = "page_config.content_type==event";

export default function AdminNewsEventsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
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
  }, [pageConfigFilter, debouncedSearch, page, statusFilter, languageFilter]);

  const listPath = useMemo(
    () => (listQueryString ? `${pathname}?${listQueryString}` : pathname),
    [listQueryString, pathname],
  );

  const baseFilterParts = useMemo(() => {
    const filters: string[] = [EVENT_CONTENT_FILTER];
    const keyword = debouncedSearch.trim();

    if (keyword) {
      filters.push(`title@=${keyword}`);
    }

    if (pageConfigFilter !== "all") {
      filters.push(`page_config.id==${pageConfigFilter}`);
    }

    if (languageFilter !== "all") {
      filters.push(`language==${languageFilter}`);
    }

    return filters;
  }, [pageConfigFilter, debouncedSearch, languageFilter]);

  const statusFilterParts = useMemo(() => {
    return statusFilter === "all" ? [] : [`status==${statusFilter}`];
  }, [statusFilter]);

  const apiFilters = useMemo(() => {
    return [...baseFilterParts, ...statusFilterParts].join(",");
  }, [baseFilterParts, statusFilterParts]);

  const postsQuery = useGetApiV10Post({
    page,
    pageSize,
    sortField: "created_at",
    sortOrder: "desc",
    priorityFeatured: false,
    includeUnpublished: true,
    filters: apiFilters?.trim() || undefined,
  });

  const { options: pageConfigOptions } = usePageConfigOptions("event");

  const statsQuery = useGetApiV10PostStats(
    { filters: apiFilters || undefined },
  );

  const deletePostMutation = useDeleteApiV10PostId();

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
  }, [apiFilters]);

  const stats = useMemo(() => {
    return [
      {
        label: "Tổng sự kiện",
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
      toast.success("Đã xóa sự kiện");
      setDeleteTarget(null);
      invalidatePostQueries();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Không thể xóa sự kiện",
      );
    } finally {
      setIsDeleting(false);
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
        searchPlaceholder="Tìm kiếm sự kiện..."
        actionLabel="Thêm sự kiện"
        actionIcon={<Plus className="mr-2 h-4 w-4" />}
        onSearchChange={setSearch}
        onActionClick={() =>
          router.push(`/admin/news-events/new?returnTo=${encodeURIComponent(listPath)}`)
        }
        filters={
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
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
          emptyText="Không có sự kiện nào phù hợp."
          tableClassName="min-w-[1120px] table-fixed"
          columns={[
            {
              key: "thumbnail",
              header: "Hình ảnh đại diện",
              headerClassName: "w-[140px]",
              align: "center",
              cell: (item) => (
                <div className="relative mx-auto aspect-[3/2] w-24 overflow-hidden rounded-md bg-[#edf1f5]">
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
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="neutral" className="uppercase">
                      {item.language ?? "vi"}
                    </Badge>
                    <Badge variant={getPostStatusBadgeVariant(item.status)}>
                      {getPostStatusLabel(item.status)}
                    </Badge>
                    {item.is_hidden ? <Badge variant="neutral">Đang ẩn</Badge> : null}
                  </div>
                </div>
              ),
            },
            {
              key: "page_configs",
              header: "Trang",
              headerClassName: "w-[220px]",
              align: "center",
              cell: (item) => {
                const pageNames = item.page_configs.map((pageConfig) => pageConfig.name);
                const primaryPageName = pageNames[0] ?? "\u2014";
                const extraPageCount = Math.max(pageNames.length - 1, 0);
                return (
                  <div className="flex flex-col items-center gap-1">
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
              key: "updates",
              header: "Cập nhật",
              headerClassName: "w-[150px]",
              align: "center",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => {
                const isEdited = Boolean(item.editor?.id);
                const user = isEdited ? item.editor : item.creator;
                return user ? (
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-[#1f3768]">{user.full_name}</span>
                    <span className="text-gray-500">
                      {formatDateTime(isEdited ? item.updated_at : item.created_at)}
                    </span>
                  </div>
                ) : (
                  <span className="text-gray-400">—</span>
                );
              },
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
                      kind: "edit",
                      label: "Chỉnh sửa sự kiện",
                      onClick: () =>
                        router.push(`/admin/news-events/${item.id}?returnTo=${encodeURIComponent(listPath)}`),
                    },
                    {
                      kind: "delete",
                      label: "Xóa sự kiện",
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
            itemLabel: "sự kiện",
          }}
        />
      </AdminTableLayout>

      <AdminDeleteDialog
        open={!!deleteTarget}
        title="Xóa sự kiện"
        description={
          deleteTarget ? (
            <>
              Sự kiện <strong>{deleteTarget.title}</strong> sẽ bị xóa khỏi dữ liệu quản trị.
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
