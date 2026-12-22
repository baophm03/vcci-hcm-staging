"use client";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import * as React from "react";
import dayjs from "dayjs";
import { toast } from "sonner";
import { AdminDeleteDialog } from "@/components/admin/admin-delete-dialog";
import { AdminRowActions } from "@/components/admin/admin-row-actions";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";
import { ContactManagementDetailDialog } from "@/components/admin/contact-management-detail-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useGetApiV10Contact, useDeleteApiV10ContactId } from "@/api/vcci-news/endpoints/contact";
import {
  CONTACT_PURPOSE_OPTIONS,
  type AdminContactRequestRow,
  extractRows,
  mapApiRowToAdminContactRequest,
} from "@/lib/utils/admin-contact";
import { useMemo, useState } from "react";

function formatDateTime(value: string) {
  if (!value) return "—";
  return dayjs(value).format("DD/MM/YYYY HH:mm");
}

export default function AdminContactRequestsPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [purposeFilter, setPurposeFilter] = useState("all");
  const [detailTarget, setDetailTarget] = useState<AdminContactRequestRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminContactRequestRow | null>(null);

  const contactsQuery = useGetApiV10Contact({
    page: 1,
    pageSize: 200,
    sortField: "created_at",
    sortOrder: "desc",
  });
  const deleteContact = useDeleteApiV10ContactId();

  const items = useMemo(
    () =>
      extractRows((contactsQuery.data as any)?.responseData).map(
        mapApiRowToAdminContactRequest,
      ),
    [contactsQuery.data],
  );

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesKeyword =
        !keyword ||
        item.id.toLowerCase().includes(keyword) ||
        item.contactName.toLowerCase().includes(keyword) ||
        item.contactEmail.toLowerCase().includes(keyword) ||
        item.contactPhone.toLowerCase().includes(keyword) ||
        item.organizationName.toLowerCase().includes(keyword) ||
        item.email.toLowerCase().includes(keyword) ||
        item.message.toLowerCase().includes(keyword);

      const matchesPurpose = purposeFilter === "all" || item.purpose === purposeFilter;

      return matchesKeyword && matchesPurpose;
    });
  }, [items, purposeFilter, search]);

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      await deleteContact.mutateAsync({ id: deleteTarget.id });
      toast.success("Đã xóa đơn liên hệ");
      queryClient.invalidateQueries({ queryKey: ["getApiV10Contact"] });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Không thể xóa đơn liên hệ";
      toast.error(message);
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm đơn liên hệ..."
        actionMeta={
          <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
            Tổng số đơn liên hệ: {items.length}
          </div>
        }
        filters={
          <Select value={purposeFilter} onValueChange={setPurposeFilter}>
            <SelectTrigger className="w-full lg:w-[220px]">
              <SelectValue placeholder="Mục đích liên hệ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                Tất cả mục đích
              </SelectItem>
              {CONTACT_PURPOSE_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        onSearchChange={setSearch}
      >
        <AdminDataTable
          rows={filteredItems}
          getRowKey={(item) => item.id}
          isLoading={contactsQuery.isLoading}
          loadingRowCount={4}
          emptyText="Không có đơn liên hệ nào"
          showIndex
          tableClassName="min-w-[1100px]"
          columns={[
            {
              key: "purpose",
              header: "Mục đích liên hệ",
              headerClassName: "w-[220px]",
              align: "center",
              cell: (item) => (
                <Badge variant="outline">
                  {item.purpose || "—"}
                </Badge>
              ),
            },
            {
              key: "contact",
              header: "Người liên hệ",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => (
                <div className="space-y-1">
                  <div className="font-semibold">{item.contactName || "—"}</div>
                  <div className="text-gray-500">{item.contactPhone || "—"}</div>
                </div>
              ),
            },
            {
              key: "organization",
              header: "Tên công ty / tổ chức",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => (
                <div className="space-y-1">
                  <div className="font-medium text-gray-700">{item.organizationName || "—"}</div>
                  <div>{item.businessField || "—"}</div>
                </div>
              ),
            },
            {
              key: "email",
              header: "Email",
              headerClassName: "w-[220px]",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => (
                <div className="space-y-1">
                  <div>{item.email || "—"}</div>
                  <div className="text-gray-500">{item.contactEmail || "—"}</div>
                </div>
              ),
            },
            {
              key: "submittedAt",
              header: "Ngày gửi",
              headerClassName: "w-[170px]",
              align: "center",
              cellClassName: "text-sm text-gray-700",
              cell: (item) => formatDateTime(item.submittedAt),
            },
            {
              key: "actions",
              header: "Thao tác",
              headerClassName: "w-[130px]",
              align: "center",
              cell: (item) => (
                <AdminRowActions
                  actions={[
                    { kind: "view", label: "Xem chi tiết đơn", onClick: () => setDetailTarget(item) },
                    { kind: "delete", label: "Xóa đơn liên hệ", onClick: () => setDeleteTarget(item) },
                  ]}
                />
              ),
            },
          ]}
        />
      </AdminTableLayout>

      <ContactManagementDetailDialog
        open={!!detailTarget}
        title="Chi tiết đơn liên hệ"
        description="Thông tin đầy đủ của đơn liên hệ được gửi từ website VCCI News."
        badge={
          detailTarget ? (
            <Badge variant="outline">
              {detailTarget.purpose || "—"}
            </Badge>
          ) : null
        }
        sections={
          detailTarget
            ? [
              {
                title: "Thông tin chung",
                fields: [
                  { label: "Mục đích liên hệ", value: detailTarget.purpose || "—" },
                  { label: "Ngày gửi", value: formatDateTime(detailTarget.submittedAt) },
                ],
              },
              {
                title: "Người liên hệ",
                fields: [
                  { label: "Họ tên người liên hệ", value: detailTarget.contactName || "—" },
                  { label: "Chức vụ", value: detailTarget.contactPosition || "—" },
                  { label: "Email người liên hệ", value: detailTarget.contactEmail || "—" },
                  { label: "Điện thoại người liên hệ", value: detailTarget.contactPhone || "—" },
                  { label: "Nội dung liên hệ", value: detailTarget.message || "—", fullWidth: true },
                ],
              },
              {
                title: "Thông tin công ty / tổ chức",
                fields: [
                  { label: "Tên công ty / tổ chức", value: detailTarget.organizationName || "—" },
                  { label: "Lĩnh vực hoạt động", value: detailTarget.businessField || "—" },
                  { label: "Email", value: detailTarget.email || "—" },
                  { label: "Website", value: detailTarget.website || "—" },
                ],
              },
            ]
            : []
        }
        onOpenChange={(open) => !open && setDetailTarget(null)}
      />

      <AdminDeleteDialog
        open={!!deleteTarget}
        title="Xóa đơn liên hệ"
        description={
          <>
            Bạn có chắc muốn xóa đơn liên hệ của{" "}
            <span className="font-semibold">{deleteTarget?.contactName}</span>? Hành động này không thể
            hoàn tác.
          </>
        }
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
