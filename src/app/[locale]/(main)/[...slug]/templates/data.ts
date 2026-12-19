import { getApiV10Post, getApiV10PostId } from "@/api/vcci-news/endpoints/post";
import Links from "@/links";
import type {
  DynamicCategoryMenuItem,
  DynamicCategoryRouteItem,
  DynamicPageConfigRouteItem,
} from "./types";
import type {
  DynamicPostContentSection,
  DynamicPostItem,
  DynamicPostPageConfigItem,
  DynamicPostThumbnail,
  DynamicPostUser,
} from "@/api/vcci-news/types/post";

type RawPostPageConfig = {
  id?: string | null;
  name?: string | null;
  name_en?: string | null;
  path?: string | null;
  type?: string | null;
};

type RawPostThumbnail = {
  path?: string | null;
  original?: string | null;
  url?: string | null;
};

type RawPostUser = {
  id?: string | null;
  email?: string | null;
  username?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
} | null;

type RawPostSectionImage = {
  position?: number | null;
  caption?: string | null;
  image?: {
    id?: string | null;
    name?: string | null;
    alt?: string | null;
    url?: string | null;
    path?: string | null;
    original?: string | null;
  } | null;
};

type RawPostItem = {
  id?: string | null;
  title?: string | null;
  slug?: string | null;
  content?: string | null;
  summary?: string | null;
  published_at?: string | null;
  created_at?: string | null;
  started_at?: string | null;
  ended_at?: string | null;
  expired_at?: string | null;
  registration_deadline?: string | null;
  location?: string | null;
  participation_fee?: string | null;
  is_featured?: boolean | null;
  is_hidden?: boolean | null;
  is_active?: boolean | null;
  status?: string | null;
  type?: string | null;
  thumbnail?: RawPostThumbnail | null;
  page_configs?: RawPostPageConfig[] | null;
  creator?: RawPostUser;
  editor?: RawPostUser;
  content_structure?: {
    post_content?: Array<{
      id?: string | null;
      type?: string | null;
      content?: string | null;
      position?: number | null;
      image_rows?: number | null;
      image_columns?: number | null;
      images?: RawPostSectionImage[] | null;
    }> | null;
  } | null;
};

type PostListResponse = {
  responseData?: {
    count?: number;
    page?: number;
    pageSize?: number;
    rows?: RawPostItem[];
  };
};

type PostDetailResponse = RawPostItem;
type PostDetailEnvelope = {
  responseData?: RawPostItem | null;
  data?: {
    responseData?: RawPostItem | null;
  } | null;
};

export type DynamicPostListResult = {
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
  rows: DynamicPostItem[];
};

const normalizePath = (value?: string | null) => {
  const trimmed = value?.trim() ?? "";
  if (!trimmed || trimmed === "/") return "/";
  return `/${trimmed.replace(/^\/+|\/+$/g, "")}`;
};

export const buildDynamicPostHref = (
  slug?: string | null,
  _id?: string | null,
  _categoryId?: string | null,
) => {
  const trimmed = (slug ?? "").trim();
  if (!trimmed) return "#";
  return normalizePath(trimmed);
};

const getSlugFromPath = (value?: string | null) => {
  const normalizedPath = normalizePath(value);
  const segments = normalizedPath.split("/").filter(Boolean);
  const lastSegment = segments.at(-1);

  if (!lastSegment) return "";

  try {
    return decodeURIComponent(lastSegment).trim();
  } catch {
    return lastSegment.trim();
  }
};

const sortCategories = (items: DynamicCategoryRouteItem[]) =>
  [...items].sort((left, right) => {
    const leftOrder = left.sort_order ?? Number.MAX_SAFE_INTEGER;
    const rightOrder = right.sort_order ?? Number.MAX_SAFE_INTEGER;

    if (leftOrder !== rightOrder) return leftOrder - rightOrder;
    return left.name.localeCompare(right.name, "vi");
  });

const mapPostContentSections = (item: RawPostItem): DynamicPostContentSection[] => {
  const sections = Array.isArray(item.content_structure?.post_content)
    ? item.content_structure.post_content
    : [];

  return sections.map((section, index) => ({
    id: String(section?.id ?? `section-${index + 1}`),
    type: String(section?.type ?? "text"),
    content: String(section?.content ?? ""),
    position:
      typeof section?.position === "number"
        ? section.position
        : index + 1,
    image_rows:
      typeof section?.image_rows === "number" && section.image_rows > 0
        ? section.image_rows
        : 1,
    image_columns:
      typeof section?.image_columns === "number" && section.image_columns > 0
        ? section.image_columns
        : 1,
    images: (section?.images ?? [])
      .map((item, imageIndex) => ({
        position:
          typeof item?.position === "number"
            ? item.position
            : imageIndex + 1,
        caption: item?.caption ?? null,
        image: item?.image
          ? {
            id: String(item.image.id ?? ""),
            name: String(item.image.name ?? item.image.original ?? ""),
            alt: String(item.image.alt ?? item.image.name ?? ""),
            url: Links.resolveImageUrl(item.image.url ?? item.image.path ?? item.image.original ?? ""),
            path: item.image.path ?? null,
            original: item.image.original ?? null,
          }
          : null,
      }))
      .filter((item) => Boolean(item.image?.url))
      .sort((left, right) => left.position - right.position),
  }));
};

const mapPostUser = (user: RawPostUser | undefined): DynamicPostUser => {
  if (!user || typeof user !== "object") return null;
  const firstName = String(user.first_name ?? "").trim();
  const lastName = String(user.last_name ?? "").trim();
  const fullName =
    String(user.full_name ?? "").trim() ||
    [firstName, lastName].filter(Boolean).join(" ").trim() ||
    String(user.username ?? "").trim() ||
    String(user.email ?? "").trim();
  return {
    id: String(user.id ?? ""),
    email: String(user.email ?? ""),
    username: user.username ? String(user.username) : null,
    first_name: firstName || null,
    last_name: lastName || null,
    full_name: fullName,
    avatar_url: user.avatar_url ? String(user.avatar_url) : null,
  };
};

export const mapPost = (item: RawPostItem): DynamicPostItem => ({
  id: String(item.id ?? ""),
  title: String(item.title ?? "").trim(),
  slug: String(item.slug ?? "").trim(),
  content: String(item.content ?? ""),
  summary: String(item.summary ?? ""),
  published_at: item.published_at ?? null,
  created_at: item.created_at ?? null,
  started_at: item.started_at ?? null,
  ended_at: item.ended_at ?? null,
  expired_at: item.expired_at ?? null,
  registration_deadline: item.registration_deadline ?? null,
  location: item.location ?? null,
  participation_fee: item.participation_fee ?? null,
  is_featured: Boolean(item.is_featured),
  is_hidden: Boolean(item.is_hidden),
  is_active: item.is_active !== false,
  status: String(item.status ?? ""),
  type: String(item.type ?? ""),
  thumbnail: (item.thumbnail ?? null) as DynamicPostThumbnail,
  page_configs: (item.page_configs ?? [])
    .filter((pageConfig) => pageConfig?.id && pageConfig?.name)
    .map((pageConfig) => ({
      id: String(pageConfig.id),
      name: String(pageConfig.name),
      name_en: pageConfig.name_en ?? null,
      path: normalizePath(pageConfig.path),
      type: String(pageConfig.type ?? ""),
    })),
  content_structure: {
    post_content: mapPostContentSections(item),
  },
  creator: mapPostUser(item.creator),
  editor: mapPostUser(item.editor),
});

const buildPostFilters = (filters: Array<string | null | undefined>) =>
  filters
    .map((item) => item?.trim())
    .filter(Boolean)
    .join(",");

export const buildVisibleNewsFilters = (
  filters: Array<string | null | undefined> = [],
) =>
  buildPostFilters([
    ...filters,
    "is_hidden==false",
    "is_active==true",
    "type==news",
  ]);

export async function fetchDynamicPostList(params: {
  filters?: string;
  page?: number;
  pageSize?: number;
  sortField?: string;
  sortOrder?: string;
}): Promise<DynamicPostListResult> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 5;

  const response = await getApiV10Post({
    page,
    pageSize,
    sortField: params.sortField ?? "published_at",
    sortOrder: (params.sortOrder ?? "desc") as "asc" | "desc",
    filters: params.filters?.trim() || undefined,
  });
  const count = Number(response.responseData?.count ?? 0);

  return {
    count,
    page,
    pageSize,
    totalPages: pageSize > 0 ? Math.max(1, Math.ceil(count / pageSize)) : 1,
    rows: ((response.responseData?.rows ?? []) as unknown as RawPostItem[]).map(mapPost).filter((item) => item.id && item.title),
  };
}

export async function fetchDynamicPostById(id: string) {
  const normalizedId = id.trim();

  if (!normalizedId) return null;

  const listResult = await fetchDynamicPostList({
    page: 1,
    pageSize: 1,
    filters: buildVisibleNewsFilters([`id==${normalizedId}`]),
  }).catch(() => null);

  if (listResult?.rows[0]) {
    return listResult.rows[0];
  }

  const postResponse = await getApiV10PostId(normalizedId).catch(() => null);
  const postRaw = (postResponse?.responseData ?? null) as unknown as RawPostItem | null;

  if (!postRaw) return null;

  const post = mapPost(postRaw);
  return post.id && post.title ? post : null;
}

export async function fetchDynamicPostBySlug(path: string) {
  const normalizedPath = normalizePath(path);
  const slug = getSlugFromPath(normalizedPath);

  if (!slug) return null;

  const result = await fetchDynamicPostList({
    page: 1,
    pageSize: 1,
    filters: buildVisibleNewsFilters([`slug==${slug}`]),
  });

  return result.rows[0] ?? null;
}

/**
 * Trang dùng để hiển thị nhãn cho bài viết: ưu tiên trang đang xem, sau đó trang chính (gắn đầu tiên).
 */
export function findDisplayPageForPost(
  post: DynamicPostItem | null,
  activePage?: Pick<DynamicPageConfigRouteItem, "id" | "name" | "path" | "type"> | null,
): DynamicPostPageConfigItem | null {
  if (!post) return null;

  const matched = activePage ? post.page_configs.find((item) => item.id === activePage.id) : undefined;
  if (matched) return matched;
  if (post.page_configs[0]) return post.page_configs[0];
  return activePage
    ? { id: activePage.id, name: activePage.name, path: normalizePath(activePage.path), type: activePage.type }
    : null;
}

export function buildDynamicCategoryMenu(
  activeCategory: DynamicCategoryRouteItem | null,
  categories: DynamicCategoryRouteItem[],
): DynamicCategoryMenuItem[] {
  if (!activeCategory) return [];

  const relatedItems = activeCategory.parent_id
    ? categories.filter((item) => item.parent_id === activeCategory.parent_id)
    : categories.filter((item) => item.parent_id === activeCategory.id);

  return sortCategories(relatedItems).map((item) => ({
    id: item.id,
    name: item.name,
    static_link: item.url,
  }));
}

export function resolveDynamicPostImage(thumbnail?: DynamicPostThumbnail) {
  const value = thumbnail?.path ?? thumbnail?.original ?? thumbnail?.url ?? "";

  if (!value) return "/thumbnail.png";

  return Links.resolveImageUrl(value);
}

const extractFirstImageFromHtml = (html?: string | null): string | null => {
  if (!html) return null;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1]?.trim() || null;
};

export function getDynamicPostSeoImage(post: DynamicPostItem | null): string {
  if (!post) return "/thumbnail.png";

  if (post.thumbnail) {
    const resolved = resolveDynamicPostImage(post.thumbnail);
    if (resolved && resolved !== "/thumbnail.png") return resolved;
  }

  // 1. First image embedded in the raw HTML content.
  const contentImage = extractFirstImageFromHtml(post.content);
  if (contentImage) return Links.resolveImageUrl(contentImage);

  // 2. First image embedded in any section's HTML content.
  const sections = post.content_structure?.post_content ?? [];
  for (const section of sections) {
    const sectionImage = extractFirstImageFromHtml(section.content);
    if (sectionImage) return Links.resolveImageUrl(sectionImage);
  }

  // 3. First structured section image.
  for (const section of sections) {
    for (const item of section.images) {
      const url = item.image?.url;
      if (url) return url;
    }
  }

  return "/thumbnail.png";
}

/**
 * Wrap an image URL through Next.js's built-in image optimizer so social media
 * crawlers receive a reasonably-sized image (max ~a few hundred KB) instead of
 * the original full-resolution upload (which can be 5+ MB and get rejected by
 * Twitter/Zalo/Facebook).
 *
 * Only absolute URLs on the configured remotePatterns host are optimized.
 * Relative paths (e.g. "/thumbnail.png") and unsupported hosts are returned
 * as-is so we never produce a broken og:image.
 */
export function toOptimizedSeoImageUrl(imageUrl: string): string {
  if (!imageUrl) return imageUrl;

  // Already optimized, data/blob URIs, or relative paths -> use as-is
  if (
    imageUrl.startsWith("/_next/image") ||
    imageUrl.startsWith("data:") ||
    imageUrl.startsWith("blob:")
  ) {
    return imageUrl;
  }

  if (!/^https?:\/\//i.test(imageUrl)) return imageUrl;

  // Only optimize URLs whose host is allowed by next.config images.remotePatterns
  const allowedHosts = ["vcci-hcm.org.vn", "vccihcm.vn"];
  const parsed = (() => {
    try {
      return new URL(imageUrl);
    } catch {
      return null;
    }
  })();
  if (!parsed || !allowedHosts.includes(parsed.hostname)) return imageUrl;

  const siteUrl = (Links.siteURL || "").replace(/\/+$/, "");
  return `${siteUrl}/_next/image?url=${encodeURIComponent(imageUrl)}&w=1200&q=75`;
}

export function stripHtml(value?: string | null) {
  if (!value) return "";

  return value
    .replace(/\[caption[^\]]*]/gi, " ")
    .replace(/\[\/caption]/gi, " ")
    .replace(/\[[^[\]]+]/g, " ")
    .replace(/<img[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getDynamicPostExcerpt(post: DynamicPostItem | null) {
  if (!post) return "";

  const structuredContentText = (post.content_structure?.post_content ?? [])
    .map((section) => stripHtml(section.content))
    .filter(Boolean)
    .join(" ");

  const candidates = [
    stripHtml(post.summary),
    stripHtml(post.content),
    structuredContentText,
  ].filter(Boolean);

  const parts: string[] = [];

  for (const candidate of candidates) {
    const normalizedCandidate = candidate.trim();
    if (!normalizedCandidate) continue;

    const isDuplicated = parts.some((part) => {
      return (
        part === normalizedCandidate ||
        part.includes(normalizedCandidate) ||
        normalizedCandidate.includes(part)
      );
    });

    if (!isDuplicated) {
      parts.push(normalizedCandidate);
    }
  }

  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function getDynamicPostBodyHtml(post: DynamicPostItem | null) {
  if (!post) return "";

  const primaryContent = post.content?.trim();
  if (primaryContent) return primaryContent;

  const structuredContent = (post.content_structure?.post_content ?? [])
    .sort((left, right) => left.position - right.position)
    .map((section) => section.content?.trim() ?? "")
    .filter(Boolean)
    .join("\n");

  return structuredContent || post.summary?.trim() || "";
}

export function matchesDynamicPostPage(post: DynamicPostItem, pageConfigId: string) {
  return post.page_configs.some((pageConfig) => pageConfig.id === pageConfigId);
}

export function isDynamicPostVisible(post: DynamicPostItem) {
  if (post.is_hidden) return false;
  if (!post.is_active) return false;
  if (post.status && post.status !== "published") return false;
  return true;
}

export { buildPostFilters, normalizePath };