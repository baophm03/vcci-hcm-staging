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
  type: "content",
  description: "",
  description_en: "",
  is_active: true,
};

export const PAGE_CONFIG_TYPE_LABELS: Record<PageConfigType, string> = {
  designed: "Trang thiết kế sẵn",
  content: "Trang nội dung",
};

export const PATH_PATTERN = /^\/[a-zA-Z0-9\-_.~/]*$/;

/** "/a//b/" -> "/a/b" */
export const normalizePagePath = (value: string): string =>
  `/${value.trim().split("/").filter(Boolean).join("/")}`;

export const fieldClassName =
  "rounded-xl border-[#063e8e]/15 bg-white text-gray-700 placeholder:text-gray-700 focus-visible:ring-[#063e8e]/30";

export type { PageConfig, PageConfigType };
