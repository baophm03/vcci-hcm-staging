import Form from "next/form";
import { Search } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { getApiV10PageConfig } from "@/api/vcci-news/endpoints/page-config";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import HeaderSubMenu from "@/components/base/header-sub-menu";
import { LinkPagination } from "@/components/base/link-pagination";
import { PersistentSuspense } from "@/components/shared/persistent-suspense";
import { EventGridSkeleton } from "@/components/shared/skeletons";
import { getPathname, Link } from "@/i18n/navigation";
import { localizedName, postLanguageFilter } from "@/lib/i18n/localize";
import { EVENT_PAGES, isEventPagePath } from "@/lib/utils/event-pages";
import { readPageParam, readSearchParam } from "@/lib/utils/search-params";
import EventCard, { type EventCardItem } from "@/components/shared/event-page/event-card";
import { getDynamicPostSeoImage } from "@/lib/utils/dynamic-post";
import { buildHeaderSubMenu } from "@/lib/utils/header-menu";
import { toVnDate } from "@/components/shared/event-page/event-listing";
import type { DynamicPageConfigRouteItem, HeaderConfigRouteItem } from "@/api/vcci-news/types/route";

const PAGE_SIZE = 12;

type PastEventsProps = {
  title: string;
  headerItem: HeaderConfigRouteItem | null;
  headerItems: HeaderConfigRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

const startOfToday = (today: string) => `${today}T00:00:00+07:00`;
const startDayOf = (item: DynamicPostItem) => (item.started_at ? toVnDate(item.started_at) : "");
const endDayOf = (item: DynamicPostItem) => (item.ended_at ? toVnDate(item.ended_at) : startDayOf(item));

/** Lấy ID tất cả trang thuộc nhóm sự kiện / đào tạo từ page_configs (khớp EVENT_PAGES) */
const fetchEventPageIds = async () => {
  const response = await getApiV10PageConfig({
    page: 1,
    pageSize: 100,
    filters: "type==news,is_active==true",
  }).catch(() => null);
  const rows = (response?.responseData?.rows ?? []) as unknown as DynamicPageConfigRouteItem[];
  return rows.filter((row) => row.id && isEventPagePath(row.path)).map((row) => row.id);
};

export default async function PastEvents({
  title,
  headerItem,
  headerItems,
  pathname,
  searchParams,
}: PastEventsProps) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("EventPage")]);
  const keyword = readSearchParam(searchParams.q).trim();
  const page = readPageParam(searchParams.page);
  const headerSubMenu = buildHeaderSubMenu(headerItem, headerItems);

  return (
    <div className="min-h-screen bg-white">
      {headerSubMenu.length ? <HeaderSubMenu items={headerSubMenu} /> : null}
      <div className="container mx-auto px-4 pb-12 pt-4 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">{title}</h1>
            <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Form action={getPathname({ href: pathname, locale })} scroll={false} className="relative sm:w-[300px]">
              <input
                key={keyword}
                name="q"
                defaultValue={keyword}
                placeholder={t("searchPlaceholderAll")}
                aria-label={t("searchPlaceholderAll")}
                className="h-11 w-full rounded-xl border border-[#dbe4f2] bg-white pl-4 pr-11 text-sm text-[#111827] outline-none placeholder:text-[#5f6b7d] focus-visible:border-[#14519f]"
              />
              <button
                type="submit"
                aria-label={t("search")}
                className="absolute right-1 top-1 flex size-9 items-center justify-center rounded-lg text-[#14519f] hover:bg-[#eef3ff]"
              >
                <Search className="size-4" />
              </button>
            </Form>
            {keyword ? (
              <Link href={pathname} scroll={false} className="text-sm font-semibold text-[#14519f] hover:underline">
                {t("clearFilters")}
              </Link>
            ) : null}
          </div>
        </div>

        <PersistentSuspense resetKey={`${keyword}|${page}`} fallback={<EventGridSkeleton count={8} />}>
          <PastEventGrid pathname={pathname} keyword={keyword} page={page} locale={locale} />
        </PersistentSuspense>
      </div>
    </div>
  );
}

async function PastEventGrid({
  pathname,
  keyword,
  page,
  locale,
}: {
  pathname: string;
  keyword: string;
  page: number;
  locale: string;
}) {
  const [t, eventPageIds] = await Promise.all([getTranslations("EventPage"), fetchEventPageIds()]);

  if (!eventPageIds.length) {
    return (
      <p className="rounded-2xl border border-[#edf1f5] px-6 py-12 text-center text-[#5f6875]">
        {t("noEnded")}
      </p>
    );
  }

  const today = startOfToday(toVnDate(new Date()));
  const response = await getApiV10Post({
    page,
    pageSize: PAGE_SIZE,
    sortField: "ended_at",
    sortOrder: "desc",
    priorityFeatured: false,
    filters: [
      `page_config.id==(${eventPageIds.join("|")})`,
      `started_at<${today}`,
      `ended_at<${today}`,
      ...(keyword ? [`title@=${keyword}`] : []),
      "is_hidden==false",
      "is_active==true",
      postLanguageFilter(locale),
    ].join(","),
  }).catch(() => null);

  const count = Number(response?.responseData?.count ?? 0);
  const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const posts = ((response?.responseData?.rows ?? []) as unknown as DynamicPostItem[]).filter(
    (item) => item.id && item.title,
  );

  if (!posts.length) {
    return (
      <p className="rounded-2xl border border-[#edf1f5] px-6 py-12 text-center text-[#5f6875]">
        {t("noEnded")}
      </p>
    );
  }

  const toCardItem = (item: DynamicPostItem): EventCardItem => {
    const category =
      item.page_configs?.find((entry) => EVENT_PAGES[entry.path]?.category) ??
      item.page_configs?.find((entry) => isEventPagePath(entry.path));
    return {
      id: item.id,
      title: item.title,
      slug: item.slug,
      image: getDynamicPostSeoImage(item),
      category: localizedName(category, locale),
      location: item.location?.trim() ?? "",
      startDay: startDayOf(item),
      endDay: endDayOf(item),
      publishedDay: item.published_at ? toVnDate(item.published_at) : "",
    };
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {posts.map((item) => (
          <EventCard
            key={item.id}
            item={toCardItem(item)}
            ended
            locale={locale}
            actionLabel={t("viewRecap")}
          />
        ))}
      </div>
      <div className="mt-10 flex justify-center">
        <LinkPagination
          page={currentPage}
          pageCount={pageCount}
          pathname={pathname}
          query={{ q: keyword }}
        />
      </div>
    </>
  );
}
