import { cache } from "react";
import { getApiV10PageConfig } from "@/api/vcci-news/endpoints/page-config";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { localizedName, pickLocalized, postLanguageFilter } from "@/lib/i18n/localize";
import { loadCategoryRows } from "@/lib/server/cms";
import { getDesignedPage } from "../designed-pages";
import { getSlugFromPath, normalizePath } from "./helpers";
import type { DynamicCategoryRouteItem, DynamicPageConfigRouteItem } from "./types";

const VISIBLE_POST_FILTERS = "is_hidden==false,is_active==true";

export const getRoutePath = (slug: string[] = []) => normalizePath(`/${slug.join("/")}`);

/** page_config chỉ có path 1 cấp ("/abc") → tra theo slug cuối của URL */
const fetchPageConfig = async (endingSlug: string) => {
  const response = await getApiV10PageConfig({
    page: 1,
    pageSize: 1,
    filters: `path==/${endingSlug},is_active==true`,
  }).catch(() => null);
  return (response?.responseData?.rows?.[0] ?? null) as DynamicPageConfigRouteItem | null;
};

const fetchCategories = async () => {
  const rows = (await loadCategoryRows()) ?? [];
  return (rows as unknown as DynamicCategoryRouteItem[])
    .filter((item) => item.id && item.name)
    .sort((a, b) => (a.sort_order ?? Number.MAX_SAFE_INTEGER) - (b.sort_order ?? Number.MAX_SAFE_INTEGER));
};

const fetchFirstPagePost = async (pageConfigId: string, locale: string) => {
  const response = await getApiV10Post({
    page: 1,
    pageSize: 1,
    sortField: "published_at",
    sortOrder: "desc",
    priorityFeatured: false,
    filters: `page_config.id==${pageConfigId},${VISIBLE_POST_FILTERS},${postLanguageFilter(locale)}`,
  }).catch(() => null);
  return (response?.responseData?.rows?.[0] ?? null) as unknown as DynamicPostItem | null;
};

/** Bài viết có slug khớp 100% slug cuối của URL (chỉ bài tin tức; bài "page" hiển thị qua page_config) */
const fetchPostBySlug = async (slug: string) => {
  const response = await getApiV10Post({
    page: 1,
    pageSize: 1,
    filters: `slug==${slug},${VISIBLE_POST_FILTERS},type==news`,
  }).catch(() => null);
  return (response?.responseData?.rows?.[0] ?? null) as unknown as DynamicPostItem | null;
};

/**
 * Đọc slug cuối của đường dẫn → quyết định loại trang (dùng chung cho generateMetadata và page):
 * 1. Có bài viết slug == slug cuối → detail
 * 2. Có page_config path == "/<slug cuối>":
 *    - designed → render component FE theo slug (không có component → notFound)
 *    - information → chi tiết bài viết gắn vào trang (không có bài → notFound)
 *    - news → danh sách bài viết gắn vào trang
 * 3. Còn lại → notFound
 * Header (categories) không tham gia quyết định route, chỉ dùng để hiển thị menu con của trang.
 */
export const resolveRoute = cache(async (routePath: string, locale: string) => {
  const endingSlug = getSlugFromPath(routePath);
  if (!endingSlug) return { kind: "notFound" as const };

  const [post, rawPageConfig, rawCategories] = await Promise.all([
    fetchPostBySlug(endingSlug),
    fetchPageConfig(endingSlug),
    fetchCategories(),
  ]);

  const allCategories = rawCategories.map((item) => ({ ...item, name: localizedName(item, locale) || item.name }));
  const category =
    allCategories.find((item) => normalizePath(item.url) === routePath) ??
    allCategories.find((item) => getSlugFromPath(item.url) === endingSlug) ??
    null;

  if (post) return { kind: "detail" as const, post, category };

  if (!rawPageConfig) return { kind: "notFound" as const };

  const pageConfig: DynamicPageConfigRouteItem = {
    ...rawPageConfig,
    name: localizedName(rawPageConfig, locale) || rawPageConfig.name,
    description:
      pickLocalized(rawPageConfig.description, rawPageConfig.description_en, locale) || rawPageConfig.description,
  };

  switch (pageConfig.type) {
    case "designed": {
      const designedPage = getDesignedPage(endingSlug);
      if (!designedPage) return { kind: "notFound" as const };
      const pagePost = await fetchFirstPagePost(pageConfig.id, locale);
      return { kind: "designed" as const, designedPage, pageConfig, post: pagePost, category, allCategories };
    }
    case "information": {
      const pagePost = await fetchFirstPagePost(pageConfig.id, locale);
      return pagePost
        ? { kind: "information" as const, pageConfig, post: pagePost, category, allCategories }
        : { kind: "notFound" as const };
    }
    case "news":
      return { kind: "news" as const, pageConfig, category, allCategories };
    default:
      return { kind: "notFound" as const };
  }
});
