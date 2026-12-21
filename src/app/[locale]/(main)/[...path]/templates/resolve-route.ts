import { cache } from "react";
import { getApiV10PageConfig } from "@/api/vcci-news/endpoints/page-config";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { localizedName, pickLocalized, postLanguageFilter } from "@/lib/i18n/localize";
import { loadHeaderConfigRows } from "@/lib/server/cms";
import { normalizePath, toPagePath } from "@/lib/utils/route-path";
import { getDesignedPage } from "../designed-pages";
import type { HeaderConfigRouteItem, DynamicPageConfigRouteItem } from "./types";

const VISIBLE_POST_FILTERS = "is_hidden==false,is_active==true";

const fetchPageConfig = async (pagePath: string) => {
  const response = await getApiV10PageConfig({
    page: 1,
    pageSize: 1,
    filters: `path==${pagePath},is_active==true`,
  }).catch(() => null);
  return (response?.responseData?.rows?.[0] ?? null) as DynamicPageConfigRouteItem | null;
};

const fetchHeaderItems = async () => {
  const rows = (await loadHeaderConfigRows()) ?? [];
  return (rows as unknown as HeaderConfigRouteItem[])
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

const fetchNewsPostBySlug = async (slug: string) => {
  const response = await getApiV10Post({
    page: 1,
    pageSize: 1,
    filters: `slug==${slug},${VISIBLE_POST_FILTERS},type==news`,
  }).catch(() => null);
  return (response?.responseData?.rows?.[0] ?? null) as unknown as DynamicPostItem | null;
};

export const resolveRoute = cache(async (accessPath: string, locale: string) => {
  const pagePath = toPagePath(accessPath);
  if (!pagePath) return { kind: "notFound" as const };

  const [post, rawPageConfig, rawHeaderItems] = await Promise.all([
    fetchNewsPostBySlug(pagePath.slice(1)),
    fetchPageConfig(pagePath),
    fetchHeaderItems(),
  ]);

  const headerItems = rawHeaderItems.map((item) => ({ ...item, name: localizedName(item, locale) || item.name }));
  const headerItem =
    headerItems.find((item) => normalizePath(item.url) === accessPath) ??
    headerItems.find((item) => toPagePath(item.url) === pagePath) ??
    null;

  if (post) return { kind: "detail" as const, post, headerItem };

  if (!rawPageConfig) return { kind: "notFound" as const };

  const pageConfig: DynamicPageConfigRouteItem = {
    ...rawPageConfig,
    name: localizedName(rawPageConfig, locale) || rawPageConfig.name,
    description:
      pickLocalized(rawPageConfig.description, rawPageConfig.description_en, locale) || rawPageConfig.description,
  };

  switch (pageConfig.type) {
    case "designed": {
      const designedPage = getDesignedPage(pagePath);
      if (!designedPage) return { kind: "notFound" as const };
      const pagePost = await fetchFirstPagePost(pageConfig.id, locale);
      return { kind: "designed" as const, designedPage, pageConfig, post: pagePost, headerItem, headerItems };
    }
    case "information": {
      const pagePost = await fetchFirstPagePost(pageConfig.id, locale);
      return pagePost
        ? { kind: "information" as const, pageConfig, post: pagePost, headerItem, headerItems }
        : { kind: "notFound" as const };
    }
    case "news":
      return { kind: "news" as const, pageConfig, headerItem, headerItems };
    default:
      return { kind: "notFound" as const };
  }
});
