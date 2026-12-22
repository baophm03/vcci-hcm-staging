import type { PostStatus } from "@/api/vcci-news/models/postStatus";

export type AdminPostStatus = PostStatus;

export const ADMIN_POST_STATUS_OPTIONS: Array<{
  value: AdminPostStatus;
  label: string;
}> = [
  { value: "draft", label: "Bản nháp" },
  { value: "pending", label: "Gửi duyệt" },
  { value: "rejected", label: "Từ chối" },
  { value: "published", label: "Xuất bản" },
];

const POST_STATUS_LABELS: Record<AdminPostStatus, string> = {
  draft: "Bản nháp",
  pending: "Gửi duyệt",
  rejected: "Từ chối",
  published: "Xuất bản",
};

export function normalizePostStatus(value: unknown): AdminPostStatus {
  if (value === "draft" || value === "rejected" || value === "published") {
    return value;
  }
  return "pending";
}

export function getPostStatusLabel(status: AdminPostStatus): string {
  return POST_STATUS_LABELS[status];
}

export type AdminPostStatusBadgeVariant =
  | "success"
  | "danger"
  | "neutral"
  | "warning";

export function getPostStatusBadgeVariant(
  status: AdminPostStatus,
): AdminPostStatusBadgeVariant {
  switch (status) {
    case "published":
      return "success";
    case "rejected":
      return "danger";
    case "draft":
      return "neutral";
    default:
      return "warning";
  }
}
