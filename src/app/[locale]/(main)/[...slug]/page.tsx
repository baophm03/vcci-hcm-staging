import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import NewsPage from "./templates/news-page";
import NewsDetailPage from "./templates/news-detail-page";
import InformationPage from "./templates/information-page";
import { buildPageMetadata, buildPostMetadata } from "./templates/seo";
import { getRoutePath, resolveRoute } from "./templates/resolve-route";

type PageProps = {
  params: Promise<{ slug: string[]; locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug = [], locale } = await params;
  const routePath = getRoutePath(slug);
  const route = await resolveRoute(routePath, locale);

  switch (route.kind) {
    case "designed":
      return buildPageMetadata(routePath, route.designedPage.title, route.designedPage.description);
    case "news":
    case "information":
      return buildPageMetadata(routePath, route.pageConfig.name, route.pageConfig.description?.trim());
    case "detail":
      return buildPostMetadata(routePath, route.post);
    default:
      notFound();
  }
}

export default async function Page({ params, searchParams }: PageProps) {
  const { slug = [], locale } = await params;
  setRequestLocale(locale);

  const routePath = getRoutePath(slug);
  const route = await resolveRoute(routePath, locale);

  switch (route.kind) {
    case "information":
      return (
        <InformationPage
          post={route.post}
          category={route.category}
          allCategories={route.allCategories}
        />
      );
    case "news":
      return (
        <NewsPage
          key={route.pageConfig.id}
          page={route.pageConfig}
          category={route.category}
          allCategories={route.allCategories}
          pathname={routePath}
          searchParams={await searchParams}
        />
      );
    case "designed":
      return route.designedPage.render({
        pageConfig: route.pageConfig,
        post: route.post,
        category: route.category,
        allCategories: route.allCategories,
        pathname: routePath,
        searchParams: await searchParams,
      });
    case "detail":
      return (
        <NewsDetailPage
          post={route.post}
          category={route.category}
        />
      );
    default:
      notFound();
  }
}

