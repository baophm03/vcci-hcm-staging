import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import NewsPage from "./templates/news-page";
import { isEventPagePath } from "@/lib/utils/event-pages";
import EventPage from "./templates/event-page";
import NewsDetailPage from "./templates/news-detail-page";
import InformationPage from "./templates/information-page";
import CountryPage from "./templates/country-page";
import { localizedName, pickLocalized } from "@/lib/i18n/localize";
import { countryPath, toAccessPath } from "@/lib/utils/route-path";
import { buildPageMetadata, buildPostMetadata } from "./templates/seo";
import { resolveRoute } from "./templates/resolve-route";

type PageProps = {
  params: Promise<{ path: string[]; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { path = [], locale } = await params;
  const route = await resolveRoute(toAccessPath(path), locale);

  switch (route.kind) {
    case "designed":
      return buildPageMetadata(route.pageConfig.path, route.designedPage.title, route.designedPage.description);
    case "news":
    case "information":
      return buildPageMetadata(route.pageConfig.path, route.pageConfig.name, route.pageConfig.description?.trim());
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
  const { path = [], locale } = await params;
  setRequestLocale(locale);

  const pathname = toAccessPath(path);
  const route = await resolveRoute(pathname, locale);

  switch (route.kind) {
    case "information":
      return (
        <InformationPage
          title={route.pageConfig.name}
          post={route.post}
          headerItem={route.headerItem}
          headerItems={route.headerItems}
        />
      );
    case "news": {
      const ListPage = isEventPagePath(route.pageConfig.path) ? EventPage : NewsPage;
      return (
        <ListPage
          key={route.pageConfig.id}
          page={route.pageConfig}
          headerItem={route.headerItem}
          headerItems={route.headerItems}
          pathname={pathname}
          searchParams={await searchParams}
        />
      );
    }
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

