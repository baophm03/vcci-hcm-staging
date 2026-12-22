"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Clock3,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminStatsGrid } from "@/components/admin/admin-stats-grid";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { PostDetailContent } from "@/components/shared/post-detail";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useGetApiV10PostApproval,
  usePostApiV10PostApprovalIdApprove,
  usePostApiV10PostApprovalIdReject,
} from "@/api/vcci-news/endpoints/post-approval";
import { mapPost } from "@/app/[locale]/(main)/[...path]/templates/helpers";
import { usePermission } from "@/hooks/usePermission";
import { mapPostRowToAdminNewsItem } from "@/lib/utils/admin-news";
import { getPostStatusBadgeVariant, getPostStatusLabel } from "@/lib/utils/post-status";
import { formatDateTime, useDebouncedValue } from "../news/_components/utils";

const APPROVAL_QUERY_KEY = "/api/v1.0/postApproval";
const POST_QUERY_KEY = "/api/v1.0/post";
const PAGE_SIZE = 10;

interface ApprovalRow {
  raw: Record<string, unknown>;
  item: ReturnType<typeof mapPostRowToAdminNewsItem>;
}

export default function PostApprovalPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [preview, setPreview] = useState<ApprovalRow | null>(null);
  const [approveTarget, setApproveTarget] = useState<ApprovalRow | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ApprovalRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const debouncedSearch = useDebouncedValue(search);
  const canApprove = usePermission("POST_APPROVALS", "APPROVE");

  const filters = debouncedSearch.trim()
    ? `title@=${debouncedSearch.trim()}`
    : undefined;

  const approvalQuery = useGetApiV10PostApproval({
    page,
    pageSize: PAGE_SIZE,
    sortField: "updated_at",
    sortOrder: "desc",
    filters,
  });

  const approveMutation = usePostApiV10PostApprovalIdApprove();
  const rejectMutation = usePostApiV10PostApprovalIdReject();

  const responseData = (approvalQuery.data as
    | { responseData?: { rows?: Record<string, unknown>[]; count?: number } }
    | undefined)?.responseData;
  const total = responseData?.count ?? 0;
  const rows = useMemo<ApprovalRow[]>(
    () =>
      (responseData?.rows ?? []).map((raw) => ({
        raw,
        item: mapPostRowToAdminNewsItem(raw),
      })),
    [responseData?.rows],
  );
  const ready = !approvalQuery.isLoading && !approvalQuery.isFetching;

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: [APPROVAL_QUERY_KEY], exact: false });
    queryClient.invalidateQueries({ queryKey: [POST_QUERY_KEY], exact: false });
  };

  const handleApprove = async () => {
    if (!approveTarget || processingId) return;
    const id = approveTarget.item.id;
    setProcessingId(id);
    try {
      await approveMutation.mutateAsync({ id });
      toast.success("Đã xuất bản bài viết");
      setApproveTarget(null);
      setPreview((current) => (current?.item.id === id ? null : current));
      invalidateQueries();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xuất bản bài viết");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async () => {
    if (!rejectTarget || processingId) return;
    const id = rejectTarget.item.id;
    setProcessingId(id);
    try {
      await rejectMutation.mutateAsync({ id, data: { reason: rejectReason.trim() } });
      toast.success("Đã từ chối bài viết");
      setRejectTarget(null);
      setRejectReason("");
      setPreview((current) => (current?.item.id === id ? null : current));
      invalidateQueries();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể từ chối bài viết");
    } finally {
      setProcessingId(null);
    }
  };

  const openRejectDialog = (row: ApprovalRow) => {
    setRejectReason("");
    setRejectTarget(row);
  };

  // Dùng đúng logic map dữ liệu của trang chi tiết phía client để bản xem trước
  // hiển thị giống hệt bài viết khi xuất bản.
  const previewPost = preview
    ? mapPost(preview.raw as Parameters<typeof mapPost>[0])
    : null;
  const previewCategory =
    previewPost?.page_configs[0]?.name || "Tin tức";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-[#163b73]">Duyệt bài viết</h1>
        <p className="mt-1 text-sm text-gray-500">
          Kiểm tra nội dung bài viết đang chờ duyệt trước khi xuất bản hoặc từ chối.
        </p>
      </div>

      <AdminStatsGrid
        items={[
          {
            label: "Bài đang chờ duyệt",
            value: total,
            icon: <Clock3 className="h-4 w-4 text-[#c7760d]" />,
          },
        ]}
      />

      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm bài viết chờ duyệt..."
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
      >
        <AdminDataTable
          rows={rows}
          getRowKey={(row) => row.item.id}
          isLoading={!ready}
          emptyText="Không có bài viết nào đang chờ duyệt."
          tableClassName="min-w-[980px] table-fixed"
          columns={[
            {
              key: "thumbnail",
              header: "Ảnh đại diện",
              headerClassName: "w-[130px]",
              cell: (row) => (
                <div className="relative mx-auto h-16 w-24 overflow-hidden rounded-xl border border-[#063e8e]/15 bg-[#063e8e]/[0.03]">
                  {row.item.thumbnail ? (
                    <Image
                      src={row.item.thumbnail.url}
                      alt={row.item.thumbnail.alt || row.item.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-gray-500">
                      Không có ảnh
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: "title",
              header: "Bài viết",
              align: "left",
              headerClassName: "w-[360px]",
              cell: (row) => (
                <div className="space-y-1.5">
                  <p className="line-clamp-2 text-sm font-semibold text-[#163b73]">
                    {row.item.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">
                      {row.item.type === "tintuc" ? "Tin tức" : "Bài viết trang"}
                    </Badge>
                    <Badge variant="neutral" className="uppercase">
                      {row.item.language}
                    </Badge>
                    <Badge variant={getPostStatusBadgeVariant(row.item.status)}>
                      {getPostStatusLabel(row.item.status)}
                    </Badge>
                  </div>
                </div>
              ),
            },
            {
              key: "pages",
              header: "Trang hiển thị",
              headerClassName: "w-[180px]",
              cell: (row) => (
                <div className="text-sm text-gray-700">
                  {row.item.page_configs.length > 0
                    ? row.item.page_configs.map((pageConfig) => pageConfig.name).join(", ")
                    : "—"}
                </div>
              ),
            },
            {
              key: "creator",
              header: "Người gửi / cập nhật",
              headerClassName: "w-[180px]",
              align: "center",
              cell: (row) => (
                <div className="flex flex-col items-center gap-0.5 text-center text-sm text-gray-700">
                  <span className="font-medium text-[#1f3768]">
                    {row.item.creator?.full_name ?? "—"}
                  </span>
                  <span className="text-gray-500">{formatDateTime(row.item.updated_at)}</span>
                </div>
              ),
            },
            {
              key: "actions",
              header: "Thao tác",
              headerClassName: "w-[150px]",
              cell: (row) => (
                <AdminRowActions
                  actions={[
                    {
                      kind: "view",
                      label: "Xem nội dung bài viết",
                      onClick: () => setPreview(row),
                    },
                    ...(canApprove
                      ? [
                          {
                            kind: "approve" as const,
                            label: "Xuất bản bài viết",
                            disabled: processingId === row.item.id,
                            onClick: () => setApproveTarget(row),
                          },
                          {
                            kind: "reject" as const,
                            label: "Từ chối bài viết",
                            disabled: processingId === row.item.id,
                            onClick: () => openRejectDialog(row),
                          },
                        ]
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
            itemLabel: "bài viết",
          }}
        />
      </AdminTableLayout>

      <Dialog open={Boolean(preview)} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto p-0">
          {preview && previewPost ? (
            <>
              <DialogHeader className="border-b border-[#063e8e]/10 px-6 py-4 pr-10 text-left">
                <DialogTitle>Xem chi tiết bài viết</DialogTitle>
                <DialogDescription>
                  Gửi bởi {preview.item.creator?.full_name ?? "—"} ·{" "}
                  {formatDateTime(preview.item.updated_at)}
                </DialogDescription>
              </DialogHeader>

              <div className="bg-white px-5 py-5 sm:px-8 sm:py-6 lg:px-10">
                <PostDetailContent post={previewPost} primaryCategory={previewCategory} />
              </div>

              <DialogFooter className="border-t border-[#063e8e]/10 px-6 py-4">
                <Button type="button" variant="outline" onClick={() => setPreview(null)}>
                  Đóng
                </Button>
                {canApprove ? (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      disabled={processingId === preview.item.id}
                      onClick={() => openRejectDialog(preview)}
                    >
                      Từ chối
                    </Button>
                    <Button
                      type="button"
                      className="bg-emerald-600 text-white hover:bg-emerald-700"
                      disabled={processingId === preview.item.id}
                      onClick={() => setApproveTarget(preview)}
                    >
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Xuất bản
                    </Button>
                  </>
                ) : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(approveTarget)}
        onOpenChange={(open) => !open && setApproveTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xuất bản bài viết?</AlertDialogTitle>
            <AlertDialogDescription>
              Bài viết <strong>{approveTarget?.item.title}</strong> sẽ chuyển sang trạng thái
              “Xuất bản” và hiển thị trên website.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(processingId)}>Hủy</AlertDialogCancel>
            <AlertDialogAction className="bg-emerald-600 hover:bg-emerald-700"
              disabled={Boolean(processingId)}
              onClick={(event) => {
                event.preventDefault();
                void handleApprove();
              }}
            >
              {processingId ? "Đang xuất bản..." : "Xuất bản"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog
        open={Boolean(rejectTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRejectTarget(null);
            setRejectReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Từ chối bài viết</DialogTitle>
            <DialogDescription>
              Bài viết sẽ chuyển về trạng thái “Từ chối”. Tác giả có thể chỉnh sửa và gửi duyệt lại.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rejection-reason">Lý do từ chối (không bắt buộc)</Label>
            <Textarea
              id="rejection-reason"
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
              placeholder="Nêu rõ nội dung cần chỉnh sửa để tác giả xử lý lại..."
              maxLength={1000}
              rows={4}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={Boolean(processingId)}
              onClick={() => setRejectTarget(null)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              className="bg-red-600 text-white hover:bg-red-700"
              disabled={Boolean(processingId)}
              onClick={() => void handleReject()}
            >
              {processingId ? "Đang từ chối..." : "Từ chối bài viết"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
