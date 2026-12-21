"use client";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import { useCallback, useEffect, useState } from "react";
import { Plus, Video } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import {
  deleteApiV10VideoId,
  getApiV10Video,
  patchApiV10VideoId,
  postApiV10Video,
} from "@/api/vcci-news/endpoints/video";
import type { Video as CmsVideoItem } from "@/api/vcci-news/models/video";
import { PAGE_SIZE, type VideoFormValues } from "./_components/types";
import { VideoFormDialog } from "./_components/video-form-dialog";

export default function AdminVideosPage() {
  const [items, setItems] = useState<CmsVideoItem[]>([]);
  const [search, setSearch] = useState("");
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CmsVideoItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CmsVideoItem | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const loadVideos = useCallback(async () => {
    setReady(false);

    try {
      const keyword = search.trim();
      const response = await getApiV10Video({
        page,
        pageSize: PAGE_SIZE,
        sortField: "created_at",
        sortOrder: "desc",
        filters: keyword ? `name@=${keyword}|url@=${keyword}` : undefined,
      });
      const pageData = response.responseData ?? {};

      setItems((pageData.rows ?? []) as unknown as CmsVideoItem[]);
      setTotal(pageData.count ?? 0);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể tải danh sách video");
      setItems([]);
      setTotal(0);
    } finally {
      setReady(true);
    }
  }, [page, search]);

  useEffect(() => {
    void loadVideos();
  }, [loadVideos]);

  useEffect(() => {
    setPage(1);
  }, [search]);


  const openCreate = () => {
    setEditTarget(null);
    setDialogOpen(true);
  };

  const openEdit = (item: CmsVideoItem) => {
    setEditTarget(item);
    setDialogOpen(true);
  };

  const handleSave = async (data: VideoFormValues) => {
    setSaving(true);

    try {
      if (data.id) {
        await patchApiV10VideoId(data.id, { name: data.name, url: data.url });
        toast.success("Đã cập nhật video");
      } else {
        await postApiV10Video({ name: data.name, url: data.url });
        toast.success("Đã thêm video mới");
      }

      setDialogOpen(false);
      await loadVideos();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể lưu video");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteApiV10VideoId(deleteTarget.id);
      toast.success("Đã xóa video");
      setDeleteTarget(null);
      await loadVideos();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể xóa video");
    }
  };

  return (
    <div className="space-y-8">
      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm video..."
        actionLabel="Thêm video"
        actionIcon={<Plus className="mr-2 h-4 w-4" />}
        actionMeta={
          <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
            Tổng số video: {total}
          </div>
        }
        onSearchChange={setSearch}
        onActionClick={openCreate}
      >
        <AdminDataTable
          rows={items}
          getRowKey={(item) => item.id}
          isLoading={!ready}
          loadingRowCount={3}
          emptyText="Không có video nào"
          showIndex={{ page, pageSize: PAGE_SIZE }}
          columns={[
            {
              key: "name",
              header: "Tên video",
              cellClassName: "text-sm font-medium text-gray-800",
              cell: (item) => (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#063e8e]/10 text-[#063e8e]">
                    <Video className="h-4 w-4" />
                  </div>
                  <span className="line-clamp-1">{item.name}</span>
                </div>
              ),
            },
            {
              key: "url",
              header: "Liên kết",
              headerClassName: "w-[420px]",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => (
                <Link
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block truncate text-center text-[#063e8e] hover:underline"
                >
                  {item.url}
                </Link>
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
                    { kind: "edit", label: "Chỉnh sửa video", onClick: () => openEdit(item) },
                    { kind: "delete", label: "Xóa video", onClick: () => setDeleteTarget(item) },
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
            itemLabel: "video",
          }}
        />
      </AdminTableLayout>

      <VideoFormDialog
        open={dialogOpen}
        initial={editTarget}
        saving={saving}
        onOpenChange={setDialogOpen}
        onSave={handleSave}
      />

      <AdminDeleteDialog
        open={!!deleteTarget}
        title="Xóa video"
        description={
          <>
            Bạn có chắc muốn xóa video{" "}
            <span className="font-semibold">{deleteTarget?.name}</span>? Hành động này không thể
            hoàn tác.
          </>
        }
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
