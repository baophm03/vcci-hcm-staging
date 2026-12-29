import type { MetadataRoute } from "next";
import links from "@links/index";
import { getApiV10PageConfig } from "@/api/vcci-news/endpoints/page-config";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import { isUnlistedPagePath } from "@/app/[locale]/(main)/[...path]/designed-pages/metadata";
import { normalizePath, postPath } from "@/lib/utils/route-path";

const SITE_URL = links.siteURL.replace(/\/+$/, "");

const STATIC_ROUTE_PATHS = ["/news"];

const POSTS_PER_SITEMAP = 2000;
const POST_PAGE_SIZE = 100;
const POST_PAGES_PER_SITEMAP = POSTS_PER_SITEMAP / POST_PAGE_SIZE;
const POST_PAGE_RETRIES = 3;
const RETRY_DELAY_MS = 1500;

const POST_FILTERS = "is_hidden==false,is_active==true,type==news";

const toIso = (value?: string | null) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

type PostRow = {
  id?: string | null;
  slug?: string | null;
  language?: string | null;
  title?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
};

type PagedRows<T> = {
  responseData?: {
    count?: number;
    rows?: T[];
  };
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const fetchPostsCount = async (): Promise<number> => {
  try {
    const response = (await getApiV10Post({
      page: 1,
      pageSize: 1,
      sortField: "published_at",
      sortOrder: "desc",
      priorityFeatured: false,
      filters: POST_FILTERS,
    })) as unknown as PagedRows<PostRow>;

    return Math.max(0, Number(response?.responseData?.count ?? 0));
  } catch (error) {
    console.warn("[sitemap] Failed to fetch posts count, falling back to static sitemap only", error);
    return 0;
  }
};

const fetchPostPage = async (page: number): Promise<PagedRows<PostRow> | null> => {
  for (let attempt = 1; attempt <= POST_PAGE_RETRIES; attempt++) {
    try {
      return (await getApiV10Post({
        page,
        pageSize: POST_PAGE_SIZE,
        sortField: "published_at",
        sortOrder: "desc",
        priorityFeatured: false,
        filters: POST_FILTERS,
      })) as unknown as PagedRows<PostRow>;
    } catch (error) {
      console.warn(`[sitemap] Failed to fetch posts page ${page} (attempt ${attempt}/${POST_PAGE_RETRIES})`, error);
      if (attempt < POST_PAGE_RETRIES) await sleep(RETRY_DELAY_MS);
    }
  }
  return null;
};

export async function generateSitemaps(): Promise<{ id: number }[]> {
  const ids = [{ id: 0 }];

  const count = await fetchPostsCount();
  const totalPostSitemaps = Math.ceil(count / POSTS_PER_SITEMAP);
  for (let i = 0; i < totalPostSitemaps; i++) {
    ids.push({ id: i + 1 });
  }

  return ids;
}

const buildStaticSitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const now = new Date().toISOString();

  const entries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
  ];

  for (const path of STATIC_ROUTE_PATHS) {
    entries.push({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  const pageConfigResponse = await getApiV10PageConfig({
    page: 1,
    pageSize: 1000,
    sortField: "path",
    sortOrder: "asc",
    filters: "is_active==true",
  }).catch(() => null);

  const pageConfigRows = pageConfigResponse?.responseData?.rows ?? [];

  const seenPageUrls = new Set(entries.map((entry) => entry.url));
  for (const pageConfig of pageConfigRows) {
    const path = normalizePath(pageConfig.path);
    const url = `${SITE_URL}${path}`;
    if (path === "/" || pageConfig.type === "custom" || isUnlistedPagePath(path) || seenPageUrls.has(url)) continue;
    seenPageUrls.add(url);

    entries.push({
      url,
      lastModified: toIso(pageConfig.updated_at) ?? now,
      changeFrequency: "daily",
      priority: 0.8,
    });
  }

  return entries;
};

const buildPostsSitemap = async (chunk: number): Promise<MetadataRoute.Sitemap> => {
  const now = new Date().toISOString();
  const entries: MetadataRoute.Sitemap = [];
  const seenPostSlugs = new Set<string>();

  const startPage = chunk * POST_PAGES_PER_SITEMAP + 1;
  const endPage = startPage + POST_PAGES_PER_SITEMAP - 1;

  for (let page = startPage; page <= endPage; page++) {
    const response = await fetchPostPage(page);
    if (!response) break;

    const rows = response?.responseData?.rows ?? [];
    if (!rows.length) break;

    for (const post of rows) {
      const slug = post.slug?.trim();
      if (!slug || !post.id || !post.title) continue;
      if (seenPostSlugs.has(slug)) continue;
      seenPostSlugs.add(slug);

      entries.push({
        url: `${SITE_URL}${post.language === "en" ? "/en" : ""}${postPath(slug)}`,
        lastModified: toIso(post.updated_at) ?? toIso(post.published_at) ?? now,
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  return entries;
};

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const chunk = Math.max(0, Number(await id) || 0);

  if (chunk === 0) return buildStaticSitemap();
  return buildPostsSitemap(chunk - 1);
}
