"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";;
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetApiV10PageConfigQueryKey,
  useDeleteApiV10PageConfigId,
  useGetApiV10PageConfig,
  usePostApiV10PageConfig,
  usePutApiV10PageConfigId,
} from "@/api/vcci-news/endpoints/page-config";

import { PageConfigDeleteDialog } from "./_components/page-config-delete-dialog";
import { PageConfigFormDialog } from "./_components/page-config-form-dialog";
import { PageConfigTable } from "./_components/page-config-table";
import {
  EMPTY_FORM,
  PAGE_SIZE,
  PATH_PATTERN,
  normalizePagePath,
  type PageConfig,
  type PageConfigFormValues,
} from "./_components/types";

const errorMessageOf = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;

export default function AdminPageConfigPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formValues, setFormValues] = useState<PageConfigFormValues>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<PageConfig | null>(null);

  const keyword = search.trim();
  const { data, isFetching } = useGetApiV10PageConfig({
    page,
    pageSize: PAGE_SIZE,
    sortField: "path",
    sortOrder: "asc",
    filters: keyword ? `name@=${keyword}|path@=${keyword}` : undefined,
  });
  const createPageConfig = usePostApiV10PageConfig();
  const updatePageConfig = usePutApiV10PageConfigId();
  const deletePageConfig = useDeleteApiV10PageConfigId();

  const items = (data?.responseData?.rows ?? []) as PageConfig[];
  const total = data?.responseData?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const reload = () => queryClient.invalidateQueries({ queryKey: getGetApiV10PageConfigQueryKey() });

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) setPage(newPage);
  };

  const openCreate = () => {
    setFormValues(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (item: PageConfig) => {
    setFormValues({
      id: item.id,
      name: item.name,
      name_en: item.name_en ?? "",
      path: item.path,
      type: item.type,
      content_type: item.content_type,
      description: item.description ?? "",
      description_en: item.description_en ?? "",
      is_active: item.is_active,
    });
    setFormOpen(true);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (!formValues.name.trim()) {
      toast.error("Tên trang là bắt buộc");
      return;
    }

    const path = normalizePagePath(formValues.path);
    if (path === "/") {
      toast.error("Đường dẫn trang là bắt buộc");
      return;
    }
    if (!PATH_PATTERN.test(path)) {
      toast.error("Đường dẫn trang chỉ có 1 cấp dạng /abc, gồm chữ không dấu, số và các ký tự - _ . ~");
      return;
    }

    const payload = {
      name: formValues.name.trim(),
      path,
      type: formValues.type,
      content_type: formValues.content_type,
      description: formValues.description.trim() || null,
      name_en: formValues.name_en.trim() || null,
      description_en: formValues.description_en.trim() || null,
      is_active: formValues.is_active,
    };

    setIsSubmitting(true);
    try {
      if (formValues.id) {
        await updatePageConfig.mutateAsync({ id: formValues.id, data: payload });
        toast.success("Cập nhật trang thành công");
      } else {
        await createPageConfig.mutateAsync({ data: payload });
        toast.success("Tạo trang thành công");
      }
      await reload();
      setFormOpen(false);
      setFormValues(EMPTY_FORM);
    } catch (error) {
      toast.error(errorMessageOf(error, "Không thể lưu trang"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await deletePageConfig.mutateAsync({ id: deleteTarget.id });
      toast.success("Xóa trang thành công");
      setDeleteTarget(null);
      await reload();
    } catch (error) {
      toast.error(errorMessageOf(error, "Không thể xóa trang"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Alert variant="warning">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Lưu ý quan trọng</AlertTitle>
        <AlertDescription>
          Việc chỉnh sửa hoặc xóa trang có thể gây mất dữ liệu bài viết và trang liên quan.
          Vui lòng thao tác cẩn thận và kiểm tra kỹ trước khi xác nhận. Nếu phát sinh lỗi, xin vui
          lòng báo ngay cho bên kỹ thuật để được hỗ trợ.
        </AlertDescription>
      </Alert>
      <PageConfigTable
        search={search}
        onSearchChange={handleSearchChange}
        isReady={!isFetching}
        items={items}
        total={total}
        page={page}
        onPageChange={handlePageChange}
        onCreate={openCreate}
        onEdit={openEdit}
        onDelete={setDeleteTarget}
      />

      <PageConfigFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        formValues={formValues}
        onFormValuesChange={setFormValues}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
      />

      <PageConfigDeleteDialog
        target={deleteTarget}
        onTargetChange={setDeleteTarget}
        onConfirm={handleDelete}
      />
    </div>
  );
}
