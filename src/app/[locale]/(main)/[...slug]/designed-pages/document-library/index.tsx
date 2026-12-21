import { getLocale } from "next-intl/server";
import { postLanguageFilter } from "@/lib/i18n/localize";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { LinkPagination } from "@/components/base/link-pagination";
import { EventsCalendar } from "@/components/base/events-calendar";
import SidebarAdvertisements from "@/components/shared/sidebar-advertisements";
import SidebarSearchForm from "@/components/shared/sidebar-search-form";
import ListCategory from "@/components/base/list-category";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import {
  buildDynamicPostHref,
  buildDynamicCategoryMenu,
  resolveDynamicPostImage,
  mapPost,
} from "../../templates/helpers";
import { readPageParam, readSearchParam } from "@/lib/utils/search-params";
import type { DynamicCategoryRouteItem, DynamicPageConfigRouteItem } from "../../templates/types";

type DocumentLibraryProps = {
  pageConfig: DynamicPageConfigRouteItem | null;
  category: DynamicCategoryRouteItem | null;
  allCategories: DynamicCategoryRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
  fallbackTitle: string;
};

const PAGE_SIZE = 8;

export default async function DocumentLibrary({
  pageConfig,
  category,
  allCategories,
  pathname,
  searchParams,
  fallbackTitle,
}: DocumentLibraryProps) {
  const locale = await getLocale();
  const page = readPageParam(searchParams.page);
  const keyword = readSearchParam(searchParams.q).trim();

  const filters = [
    pageConfig?.id ? `page_config.id==${pageConfig.id}` : null,
    keyword ? `title@=${keyword}` : null,
    "is_hidden==false",
    "is_active==true",
    "type==news",
    postLanguageFilter(locale),
  ]
    .filter(Boolean)
    .join(",");

  const postsData = await getApiV10Post({
    page,
    pageSize: PAGE_SIZE,
    sortField: "published_at",
    sortOrder: "desc",
    filters,
  }).catch(() => null);

  const responseData = postsData?.responseData;
  const count = Number(responseData?.count ?? 0);
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedPosts = ((responseData?.rows ?? []) as unknown as Parameters<typeof mapPost>[0][])
    .map(mapPost)
    .filter((item) => item.id && item.title);

  const categoryMenu = category ? buildDynamicCategoryMenu(category, allCategories) : [];

  return (
    <div className="min-h-screen bg-white">
      {categoryMenu.length ? <ListCategory categories={categoryMenu} /> : null}
      <div className="container mx-auto px-4 py-4 lg:pb-6 sm:px-6 lg:px-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">
            {pageConfig?.name ?? category?.name ?? fallbackTitle}
          </h1>
          <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
        </div>

        <div className="flex flex-col gap-10 xl:flex-row xl:gap-14">
          <main className="order-2 min-w-0 xl:order-1 xl:flex-1">
            {paginatedPosts.length ? (
              <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4 xl:gap-6">
                {paginatedPosts.map((item) => {
                  return (
                    <Link
                      key={item.id}
                      href={buildDynamicPostHref(item.slug, item.id, category?.id)}
                      className="group block"
                    >
                      <div className="overflow-hidden bg-white shadow-[0_10px_24px_rgba(17,24,39,0.08)]">
                        <div className="relative aspect-3/4 overflow-hidden bg-white">
                          <Image
                            src={resolveDynamicPostImage(item.thumbnail)}
                            alt={item.title}
                            width={520}
                            height={693}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      </div>

                      <div className="px-1 pt-3 text-center">
                        <h2 className="line-clamp-2 text-[14px] leading-[1.45] text-[#1f2f57]">
                          {item.title}
                        </h2>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#edf1f5] bg-white px-6 py-12 text-center text-gray-600">
                Chưa có tài liệu trong danh mục.
              </div>
            )}

            <div className="flex w-full justify-center pt-8">
              <LinkPagination
                page={currentPage}
                pageCount={totalPages}
                pathname={pathname}
                query={{ q: keyword }}
              />
            </div>
          </main>

          <aside className="contents xl:order-2 xl:block xl:w-[320px] xl:space-y-5 xl:pt-0">
            <SidebarSearchForm pathname={pathname} defaultValue={keyword} className="xl:order-0" />

            <EventsCalendar compact className="xl:w-full xl:min-w-0" />

            <SidebarAdvertisements count={3} startIndex={0} />
          </aside>
        </div>
      </div>
    </div>
  );
}
