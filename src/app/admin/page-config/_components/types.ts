import type { PageConfig } from "@/api/vcci-news/models/pageConfig";
import type { PageConfigType } from "@/api/vcci-news/models/pageConfigType";

export interface PageConfigFormValues {
  id?: string;
  name: string;
  name_en: string;
  path: string;
  type: PageConfigType;
  description: string;
  description_en: string;
  is_active: boolean;
}

export const PAGE_SIZE = 20;

export const EMPTY_FORM: PageConfigFormValues = {
  name: "",
  name_en: "",
  path: "",
  type: "news",
  description: "",
  description_en: "",
  is_active: true,
};

export const PAGE_CONFIG_TYPE_LABELS: Record<PageConfigType, string> = {
  designed: "Trang thiết kế sẵn",
  information: "Trang thông tin",
  news: "Trang tin tức",
};

export const PAGE_CONFIG_TYPE_DESCRIPTIONS: Record<PageConfigType, string> = {
  designed: "Giao diện do lập trình dựng sẵn theo đường dẫn trang (có thể dùng nội dung bài viết gắn vào).",
  information: "Hiển thị chi tiết 1 bài viết gắn vào trang (bài mới nhất nếu gắn nhiều bài).",
  news: "Hiển thị danh sách tất cả bài viết gắn vào trang.",
};

export const PAGE_CONFIG_TYPES = Object.keys(PAGE_CONFIG_TYPE_LABELS) as PageConfigType[];

/** Chỉ hỗ trợ đường dẫn 1 cấp: "/abc" (không hỗ trợ "/abc/xyz") */
export const PATH_PATTERN = /^\/[a-zA-Z0-9\-_.~]+$/;

/** Chỉ giữ level cuối của đường dẫn: "/abc/xyz/" -> "xyz", "abc" -> "abc" */
export const toPathSegment = (value: string): string => value.split("/").filter(Boolean).at(-1)?.trim() ?? "";

/** "/abc/" -> "/abc" (vẫn giữ "/a/b" để validate báo lỗi) */
export const normalizePagePath = (value: string): string =>
  `/${value.trim().replace(/^\/+|\/+$/g, "")}`;

export const fieldClassName =
  "rounded-xl border-[#063e8e]/15 bg-white text-gray-700 placeholder:text-gray-700 focus-visible:ring-[#063e8e]/30";

export type { PageConfig, PageConfigType };
