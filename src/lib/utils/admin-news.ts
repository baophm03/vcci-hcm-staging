import { normalizeUser } from "@/lib/utils/cms-user";
import { normalizeDateTimeInput } from "@/lib/utils/datetime";
import { normalizePostStatus } from "@/lib/utils/post-status";
import { parseLegacyPostContent, parsePostContent } from "@/lib/utils/post-content";
import links from "@/links";
import {
  ADMIN_NEWS_TYPE_OPTIONS,
  type AdminNewsFormValues,
  type AdminNewsItem,
  type AdminNewsPageConfigRef,
  type AdminNewsType,
} from "@/api/vcci-news/types/post";

export const EMPTY_ADMIN_NEWS_FORM: AdminNewsFormValues = {
  status: "pending",
  rejection_reason: "",
  title: "",
  slug: "",
  summary: "",
  type: "tintuc",
  language: "vi",
  page_config_ids: [],
  tagsearch_values: [],
  is_featured: false,
  thumbnail: null,
  is_hidden: false,
  created_at: "",
  updated_at: "",
  published_at: "",
  expired_at: "",
  started_at: "",
  ended_at: "",
  registration_deadline: "",
  location: "",
  participation_fee: "",
  event_dates: [],
  post_content: [],
};

export function resolveAdminNewsType(value?: string | null): AdminNewsType | undefined {
  if (!value) return undefined;

  const normalized = value.trim().toLowerCase();
  const compact = normalized.replace(/[\s_-]+/g, "");

  const direct = ADMIN_NEWS_TYPE_OPTIONS.find(
    (option) => option.value === normalized || option.value === compact,
  );

  if (direct) return direct.value;

  const aliases: Record<string, AdminNewsType> = {
    news: "tintuc",
    "tin tuc": "tintuc",
    "tin tức": "tintuc",
    pagepost: "baiviettrang",
    "bai viet trang": "baiviettrang",
    "bài viết trang": "baiviettrang",
  };

  return aliases[normalized] || aliases[compact];
}

export function cloneAdminNewsFormValues(item?: AdminNewsItem | null): AdminNewsFormValues {
  if (!item) {
    return {
      ...EMPTY_ADMIN_NEWS_FORM,
      page_config_ids: [],
      tagsearch_values: [],
      post_content: [],
    };
  }

  return {
    status: item.status,
    rejection_reason: item.rejection_reason,
    title: item.title,
    slug: item.slug,
    summary: item.summary,
    type: item.type,
    language: item.language ?? "vi",
    page_config_ids: [...item.page_config_ids],
    tagsearch_values: [...(item.tagsearch_values ?? [])],
    is_featured: item.is_featured ?? false,
    thumbnail: item.thumbnail ? { ...item.thumbnail } : null,
    is_hidden: item.is_hidden,
    created_at: item.created_at,
    updated_at: item.updated_at,
    published_at: item.published_at,
    expired_at: item.expired_at,
    started_at: item.started_at,
    ended_at: item.ended_at,
    registration_deadline: item.registration_deadline,
    location: item.location,
    participation_fee: item.participation_fee,
    event_dates: [...(item.event_dates ?? [])],
    post_content: item.post_content.map((section) => ({
      ...section,
      images: section.images.map((image) => ({
        ...image,
        caption: image.caption ?? "",
        image: { ...image.image },
      })),
    })),
  };
}

const toPageConfigRefs = (value: unknown): AdminNewsPageConfigRef[] =>
  (Array.isArray(value) ? value : [])
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item) => ({
      id: String(item.id ?? ""),
      name: String(item.name ?? ""),
      path: String(item.path ?? ""),
      type: String(item.type ?? ""),
    }))
    .filter((item) => item.id);

/** Map 1 post từ API (GET /post, GET /post/{id}) sang AdminNewsItem cho màn quản trị. */
export function mapPostRowToAdminNewsItem(item: any, tagsearchValues: string[] = []): AdminNewsItem {
  const structuredContent = parsePostContent(item.content_structure);
  const postContent = structuredContent.length > 0 ? structuredContent : parseLegacyPostContent(item.content);
  const pageConfigs = toPageConfigRefs(item.page_configs);

  return {
    id: item.id ?? "",
    status: normalizePostStatus(item.status),
    rejection_reason: item.rejection_reason ?? "",
    title: item.title ?? "",
    slug: item.slug ?? "",
    summary: item.summary ?? "",
    type: item.type === "page" ? "baiviettrang" : "tintuc",
    language: item.language === "en" ? "en" : "vi",
    page_config_ids: pageConfigs.map((page) => page.id),
    page_configs: pageConfigs,
    tagsearch_values: tagsearchValues,
    is_featured: Boolean(item.is_featured),
    thumbnail: item.thumbnail?.id ? {
      id: item.thumbnail.id,
      name: item.thumbnail.original ?? item.thumbnail.path ?? "thumbnail",
      alt: item.thumbnail.original ?? item.thumbnail.path ?? "thumbnail",
      url: links.resolveImageUrl(item.thumbnail.path),
    } : null,
    is_hidden: Boolean(item.is_hidden),
    created_at: item.created_at ?? "",
    updated_at: item.updated_at ?? "",
    published_at: normalizeDateTimeInput(item.published_at),
    expired_at: normalizeDateTimeInput(item.expired_at),
    started_at: normalizeDateTimeInput(item.started_at),
    ended_at: normalizeDateTimeInput(item.ended_at),
    registration_deadline: normalizeDateTimeInput(item.registration_deadline),
    location: item.location ?? "",
    participation_fee: item.participation_fee ?? "",
    event_dates: Array.isArray(item.event_dates) ? item.event_dates.filter((d: any): d is string => typeof d === "string") : [],
    post_content: postContent,
    creator: normalizeUser(item.creator),
    editor: normalizeUser(item.editor),
  };
}
