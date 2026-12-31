import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import links from "@links/index";
import NewsDetailPage from "./templates/news-detail-page";
import CustomPage from "./templates/custom-page";
import CountryPage from "@/components/shared/country-page";
import { localizedName, pickLocalized } from "@/lib/i18n/localize";
import { countryPath, postPath, toAccessPath } from "@/lib/utils/route-path";
import { toLocale } from "@/i18n/routing";
import { getDynamicPostExcerpt, getDynamicPostSeoImage, stripHtml } from "@/lib/utils/dynamic-post";
import { isUnlistedPagePath } from "./designed-pages/metadata";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { resolveRoute } from "./resolve-route";

type PageProps = {
  params: Promise<{ path: string[]; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const SITE_NAME = "VCCI-HCM";
const SITE_DESCRIPTION = "Liên đoàn Thương mại và Công nghiệp Việt Nam - Chi nhánh khu vực TP.HCM";

const toAbsoluteUrl = (path: string) => `${(links.siteURL || "").replace(/\/+$/, "")}${path}`;

function toAbsoluteSeoImageUrl(imageUrl: string): string {
  if (!imageUrl) return "";
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  return toAbsoluteUrl(`${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`);
}

async function isRemoteImageValid(url: string): Promise<boolean> {
  if (!url || !/^https?:\/\//i.test(url)) return true;

  try {
    const response = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(5000),
      redirect: "follow",
    });

    if (!response.ok) return true;

    const contentType = response.headers.get("content-type") ?? "";
    return contentType.startsWith("image/");
  } catch {
    return true;
  }
}

function buildPageMetadata(pagePath: string, title?: string | null, description?: string | null): Metadata {
  return {
    title: title || SITE_NAME,
    description: description || SITE_DESCRIPTION,
    alternates: { canonical: toAbsoluteUrl(pagePath) },
    ...(isUnlistedPagePath(pagePath) ? { robots: { index: false, follow: false } } : {}),
  };
}

async function buildPostMetadata(post: DynamicPostItem): Promise<Metadata> {
  const title = post.title;
  const description =
    stripHtml(post.summary) ||
    getDynamicPostExcerpt(post).slice(0, 160) ||
    "Tin tức từ VCCI-HCM";
  const rawImageUrl = getDynamicPostSeoImage(post);
  const imageUrl = toAbsoluteSeoImageUrl((await isRemoteImageValid(rawImageUrl)) ? rawImageUrl : "/thumbnail.png");
  const articleUrl = toAbsoluteUrl(postPath(post.slug, "/"));

  return {
    title,
    description,
    alternates: { canonical: articleUrl },
    openGraph: {
      title,
      description,
      url: articleUrl,
      siteName: SITE_NAME,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
      locale: "vi_VN",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { path = [], locale: rawLocale } = await params;
  const locale = toLocale(rawLocale);
  const route = await resolveRoute(toAccessPath(path), locale);

  switch (route.kind) {
    case "designed": {
      const { designedPage, pageConfig } = route;
      const title = locale === "en" ? (designedPage.title_en ?? designedPage.title) : designedPage.title;
      return buildPageMetadata(pageConfig.path, title, designedPage.description);
    }
    case "country":
      return buildPageMetadata(
        countryPath(route.country.slug),
        `${locale === "en" ? "Market profile" : "Hồ sơ thị trường"} ${localizedName(route.country, locale)}`,
        pickLocalized(route.country.summary, route.country.summary_en, locale),
      );
    case "detail":
      return buildPostMetadata(route.post);
    default:
      notFound();
  }
}

export default async function Page({ params, searchParams }: PageProps) {
  const { path = [], locale: rawLocale } = await params;
  const locale = toLocale(rawLocale);
  setRequestLocale(locale);

  const pathname = toAccessPath(path);
  const route = await resolveRoute(pathname, locale);

  switch (route.kind) {
    case "designed":
      return route.designedPage.render({
        pageConfig: route.pageConfig,
        post: route.post,
        headerItem: route.headerItem,
        headerItems: route.headerItems,
        pathname,
        searchParams: await searchParams,
      });
    case "country":
      return (
        <CountryPage
          country={route.country}
          headerItems={route.headerItems}
          pathname={pathname}
          searchParams={await searchParams}
        />
      );
    case "custom":
      return <CustomPage />;
    case "detail":
      return (
        <NewsDetailPage
          post={route.post}
          headerItem={route.headerItem}
        />
      );
    default:
      notFound();
  }
}
