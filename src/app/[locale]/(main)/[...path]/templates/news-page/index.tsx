import { Suspense } from "react";
import { getLocale } from "next-intl/server";
import { localizedName, postLanguageFilter } from "@/lib/i18n/localize";
import { Link } from "@/i18n/navigation";
import { LinkPagination } from "@/components/base/link-pagination";
import FallbackImage from "@/components/shared/fallback-image";
import HeaderSubMenu from "@/components/base/header-sub-menu";
import SidebarAdvertisements from "@/components/shared/sidebar-advertisements";
import SidebarSearchForm from "@/components/shared/sidebar-search-form";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import {
  buildHeaderSubMenu,
  findDisplayPageForPost,
  getDynamicPostExcerpt,
  getDynamicPostSeoImage,
} from "../helpers";
import { postPath } from "@/lib/utils/route-path";
import { EVENT_LISTINGS, buildEventFilters } from "./event-listing";
import { readPageParam, readSearchParam } from "@/lib/utils/search-params";
import type { HeaderConfigRouteItem, DynamicPageConfigRouteItem } from "../types";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { PostListSkeleton } from "@/components/shared/skeletons";

type NewsPageProps = {
  page: DynamicPageConfigRouteItem;
  headerItem: HeaderConfigRouteItem | null;
  headerItems: HeaderConfigRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

const PAGE_SIZE = 10;

const formatPostDate = (value?: string | null) => {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
};

const getTagClassName = (index: number) => {
  const classes = [
    "bg-[#eaf0ff] text-[#1f4fa3]",
    "bg-[#e9f7ee] text-[#138040]",
    "bg-[#fff0e3] text-[#d47a16]",
    "bg-[#ffe9f0] text-[#d22f62]",
  ];

  return classes[index % classes.length];
};

export default function NewsPage({
  page: pageConfig,
  headerItem,
  headerItems,
  pathname,
  searchParams,
}: NewsPageProps) {
  const page = readPageParam(searchParams.page);
  const keyword = readSearchParam(searchParams.q).trim();

  const headerSubMenu = buildHeaderSubMenu(headerItem, headerItems);

  return (
    <div className="min-h-screen bg-white">
      {headerSubMenu.length ? <HeaderSubMenu items={headerSubMenu} /> : null}
      <div className="container mx-auto px-4 py-4 lg:pb-6 sm:px-6 lg:px-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">
            {pageConfig.name}
          </h1>
          <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
        </div>

        <div className="flex flex-col gap-10 xl:flex-row xl:gap-14">
          <main className="order-2 min-w-0 xl:order-1 xl:flex-1">
            <Suspense key={`${keyword}|${page}`} fallback={<PostListSkeleton count={PAGE_SIZE} />}>
              <PostList pageConfig={pageConfig} pathname={pathname} keyword={keyword} page={page} />
            </Suspense>
          </main>

          <aside className="contents xl:order-2 xl:block xl:w-[320px] xl:space-y-5 xl:pt-0">
            <SidebarSearchForm
              pathname={pathname}
              defaultValue={keyword}
              className="xl:order-0"
            />

            <SidebarAdvertisements count={3} startIndex={0} />
          </aside>
        </div>
      </div>
    </div>
  );
}

type PostListProps = {
  pageConfig: DynamicPageConfigRouteItem;
  pathname: string;
  keyword: string;
  page: number;
};

async function PostList({ pageConfig, pathname, keyword, page }: PostListProps) {
  const locale = await getLocale();
  const listing = EVENT_LISTINGS[pageConfig.path];
  const sourcePageId = listing?.sourcePageId ?? pageConfig.id;

  const postsData = await getApiV10Post({
    page,
    pageSize: PAGE_SIZE,
    sortField: listing?.pastOnly ? "started_at" : "published_at",
    sortOrder: "desc",
    priorityFeatured: false,
    filters: [
      `page_config.id==${sourcePageId}`,
      ...(keyword ? [`title@=${keyword}`] : []),
      ...buildEventFilters(listing),
      "is_hidden==false",
      "is_active==true",
      postLanguageFilter(locale),
    ].join(","),
  }).catch(() => null);

  const responseData = postsData?.responseData;
  const count = Number(responseData?.count ?? 0);
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedPosts = ((responseData?.rows ?? []) as unknown as DynamicPostItem[])
    .filter((item) => item.id && item.title);
  const pageIds = Array.from(new Set(paginatedPosts.flatMap((item) => item.page_configs.map((entry) => entry.id))));
  const pageIndexMap = new Map(pageIds.map((id, index) => [id, index] as const));

  return (
    <div className="space-y-9">
      {paginatedPosts.length ? (
        paginatedPosts.map((item, index) => {
          const description = getDynamicPostExcerpt(item);
          const primaryPage = findDisplayPageForPost(item, pageConfig);
          const tagIndex = pageIndexMap.get(primaryPage?.id ?? "") ?? index;
          const displayDate = formatPostDate(
            (listing ? item.started_at : null) ?? item.published_at ?? item.created_at,
          );

          return (
            <article
              key={item.id}
              className="border-b border-[#eceff3] pb-8 last:border-b-0"
            >
              <Link
                href={postPath(item.slug)}
                className="group grid items-center gap-5 sm:grid-cols-[250px_minmax(0,1fr)]"
              >
                <div className="relative overflow-hidden rounded-md bg-[#edf1f5] aspect-[3/2]">
                  <FallbackImage
                    src={getDynamicPostSeoImage(item)}
                    alt={item.title}
                    fill
                    sizes="(min-width: 640px) 250px, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-1 font-semibold ${getTagClassName(tagIndex)}`}
                    >
                      {localizedName(primaryPage, locale) || pageConfig.name}
                    </span>
                    {displayDate ? <span className="text-[#9aa3ad]">{displayDate}</span> : null}
                  </div>

                  <h2 className="mt-3 line-clamp-2 text-[18px] font-bold leading-snug text-[#111827] transition-colors group-hover:text-[#144c9c]">
                    {item.title}
                  </h2>

                  {description ? (
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#5f6875]">
                      {description}
                    </p>
                  ) : null}
                </div>
              </Link>
            </article>
          );
        })
      ) : (
        <div className="rounded-2xl border border-[#edf1f5] bg-white px-6 py-12 text-center text-gray-600">
          <p>Chưa có bài viết phù hợp trong trang này.</p>
        </div>
      )}

      <div className="flex w-full justify-center pt-2">
        <LinkPagination
          page={currentPage}
          pageCount={totalPages}
          pathname={pathname}
          query={{ q: keyword }}
        />
      </div>
    </div>
  );
}
