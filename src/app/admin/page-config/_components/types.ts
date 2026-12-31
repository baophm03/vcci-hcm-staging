import type { PageConfig } from "@/api/vcci-news/models/pageConfig";
import type { PageConfigContentType } from "@/api/vcci-news/models/pageConfigContentType";
import type { PageConfigType } from "@/api/vcci-news/models/pageConfigType";

export interface PageConfigFormValues {
  id?: string;
  name: string;
  name_en: string;
  path: string;
  type: PageConfigType;
  content_type: PageConfigContentType;
  description: string;
  description_en: string;
  is_active: boolean;
}

export const PAGE_SIZE = 20;

export const EMPTY_FORM: PageConfigFormValues = {
  name: "",
  name_en: "",
  path: "",
  type: "designed",
  content_type: "news",
  description: "",
  description_en: "",
  is_active: true,
};

export const PAGE_CONFIG_TYPE_LABELS: Record<PageConfigType, string> = {
  designed: "Thiết kế sẵn",
  custom: "Tự thiết kế",
};

export const PAGE_CONFIG_TYPE_DESCRIPTIONS: Record<PageConfigType, string> = {
  designed: "Giao diện do lập trình dựng sẵn theo đường dẫn trang (có thể dùng nội dung bài viết gắn vào).",
  custom: "Trang tự thiết kế giao diện (chưa hỗ trợ hiển thị, sẽ bổ sung sau).",
};

export const PAGE_CONFIG_TYPES = Object.keys(PAGE_CONFIG_TYPE_LABELS) as PageConfigType[];

export const PAGE_CONFIG_CONTENT_TYPE_LABELS: Record<PageConfigContentType, string> = {
  news: "Tin tức",
  event: "Sự kiện",
  other: "Khác",
};

export const PAGE_CONFIG_CONTENT_TYPES = Object.keys(
  PAGE_CONFIG_CONTENT_TYPE_LABELS,
) as PageConfigContentType[];

/** Chỉ hỗ trợ đường dẫn 1 cấp: "/abc" (không hỗ trợ "/abc/xyz") */
export const PATH_PATTERN = /^\/[a-zA-Z0-9\-_.~]+$/;

/** Chỉ giữ level cuối của đường dẫn: "/abc/xyz/" -> "xyz", "abc" -> "abc" */
export const toPathSegment = (value: string): string => value.split("/").filter(Boolean).at(-1)?.trim() ?? "";

/** "/abc/" -> "/abc" (vẫn giữ "/a/b" để validate báo lỗi) */
export const normalizePagePath = (value: string): string =>
  `/${value.trim().replace(/^\/+|\/+$/g, "")}`;

export type { PageConfig, PageConfigType, PageConfigContentType };
