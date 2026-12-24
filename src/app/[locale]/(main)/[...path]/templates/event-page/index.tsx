import Form from "next/form";
import { CalendarDays, Search } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import HeaderSubMenu from "@/components/base/header-sub-menu";
import { LinkPagination } from "@/components/base/link-pagination";
import { getPathname, Link } from "@/i18n/navigation";
import { localizedName, postLanguageFilter } from "@/lib/i18n/localize";
import { EVENT_PAGES } from "@/lib/utils/event-pages";
import { readPageParam, readSearchParam } from "@/lib/utils/search-params";
import { buildHeaderSubMenu, getDynamicPostSeoImage } from "../helpers";
import { eventDays, fetchMonthCounts, readCalendarParams, toVnDate } from "../news-page/event-listing";
import MonthCalendar from "../news-page/month-calendar";
import type { DynamicPageConfigRouteItem, HeaderConfigRouteItem } from "../types";
import EventCard, { type EventCardItem } from "./event-card";

const ACTIVE_LIMIT = 100;
const PAGE_SIZE = 8;
const UNDATED_PAGE_PARAM = "noticePage";

type EventPageProps = {
  page: DynamicPageConfigRouteItem;
  headerItem: HeaderConfigRouteItem | null;
  headerItems: HeaderConfigRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

type EventPost = DynamicPostItem & { event_dates?: string[] | null };

const toRows = (response: Awaited<ReturnType<typeof getApiV10Post>> | null) =>
  ((response?.responseData?.rows ?? []) as unknown as EventPost[]).filter((item) => item.id && item.title);

const startDayOf = (item: EventPost) => (item.started_at ? toVnDate(item.started_at) : "");
const pageCountOf = (response: Awaited<ReturnType<typeof getApiV10Post>> | null) =>
  Math.max(1, Math.ceil(Number(response?.responseData?.count ?? 0) / PAGE_SIZE));
const endDayOf = (item: EventPost) => (item.ended_at ? toVnDate(item.ended_at) : startDayOf(item));

/** Sắp diễn ra trước (ngày bắt đầu gần nhất), rồi tới đang diễn ra (sắp kết thúc trước) */
const sortActive = (items: EventPost[], today: string) => {
  const upcoming = items.filter((item) => startDayOf(item) >= today);
  const ongoing = items.filter((item) => startDayOf(item) < today);
  upcoming.sort((a, b) => String(a.started_at).localeCompare(String(b.started_at)));
  ongoing.sort((a, b) => String(a.ended_at).localeCompare(String(b.ended_at)));
  return [...upcoming, ...ongoing];
};

export default async function EventPage({ page: pageConfig, headerItem, headerItems, pathname, searchParams }: EventPageProps) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("EventPage")]);
  const page = readPageParam(searchParams.page);
  const keyword = readSearchParam(searchParams.q).trim();
  const undatedPage = readPageParam(searchParams[UNDATED_PAGE_PARAM]);
  const { kind, calendar: hasCalendar, undated: hasUndated } = EVENT_PAGES[pageConfig.path];
  const { date, month } = hasCalendar
    ? readCalendarParams(readSearchParam(searchParams.month), readSearchParam(searchParams.date))
    : { date: "", month: "" };
  const today = toVnDate(new Date());
  const startOfToday = `${today}T00:00:00+07:00`;
  const calendarMonth = month || today.slice(0, 7);
  const calendarQuery: Record<string, string> = date ? { date } : month ? { month } : {};

  const baseFilters = [
    `page_config.id==${pageConfig.id}`,
    ...(keyword ? [`title@=${keyword}`] : []),
    ...(month ? [`event_day==${date || month}`] : []),
    "is_hidden==false",
    "is_active==true",
    postLanguageFilter(locale),
  ];

  const [activeData, endedData, undatedData, monthCounts] = await Promise.all([
    getApiV10Post({
      page: 1,
      pageSize: ACTIVE_LIMIT,
      sortField: "started_at",
      sortOrder: "asc",
      priorityFeatured: false,
      filters: [...baseFilters, `(started_at|ended_at)>=${startOfToday}`].join(","),
    }).catch(() => null),
    getApiV10Post({
      page,
      pageSize: PAGE_SIZE,
      sortField: "ended_at",
      sortOrder: "desc",
      priorityFeatured: false,
      filters: [...baseFilters, `started_at<${startOfToday}`, `ended_at<${startOfToday}`].join(","),
    }).catch(() => null),
    // Bài không có ngày thì không bao giờ khớp bộ lọc theo ngày
    hasUndated && !month
      ? getApiV10Post({
          page: undatedPage,
          pageSize: PAGE_SIZE,
          sortField: "published_at",
          sortOrder: "desc",
          priorityFeatured: false,
          filters: [...baseFilters, "started_at==null", "ended_at==null"].join(","),
        }).catch(() => null)
      : null,
    hasCalendar ? fetchMonthCounts(pageConfig.id, calendarMonth, locale) : null,
  ]);

  const activePosts = sortActive(toRows(activeData), today);
  const endedPosts = toRows(endedData);
  const undatedPosts = toRows(undatedData);
  const headerSubMenu = buildHeaderSubMenu(headerItem, headerItems);

  const toCardItem = (item: EventPost): EventCardItem => {
    const category = item.page_configs?.find((entry) => EVENT_PAGES[entry.path]?.category);
    const matchedDay = month ? eventDays(item).find((day) => day.startsWith(date || month)) : undefined;
    return {
      id: item.id,
      title: item.title,
      slug: item.slug,
      image: getDynamicPostSeoImage(item),
      category: localizedName(category, locale),
      location: item.location?.trim() ?? "",
      startDay: matchedDay ?? startDayOf(item),
      endDay: endDayOf(item),
      publishedDay: item.published_at ? toVnDate(item.published_at) : "",
    };
  };

  const renderGrid = (items: EventPost[], ended: boolean) => (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <EventCard
          key={item.id}
          item={toCardItem(item)}
          ended={ended}
          locale={locale}
          actionLabel={t(ended ? "viewRecap" : "viewDetail")}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      {headerSubMenu.length ? <HeaderSubMenu items={headerSubMenu} /> : null}
      <div className="container mx-auto px-4 pb-12 pt-4 sm:px-6 lg:px-10">
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">{pageConfig.name}</h1>
            <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {monthCounts ? (
              <details className="relative" suppressHydrationWarning>
                <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-xl border border-[#dbe4f2] px-4 text-sm font-semibold text-[#14519f] transition hover:bg-[#f4f7fb] [&::-webkit-details-marker]:hidden">
                  <CalendarDays className="size-4" aria-hidden="true" />
                  {date
                    ? date.split("-").reverse().join("/")
                    : month
                      ? month.split("-").reverse().join("/")
                      : t("filterByDate")}
                </summary>
                <MonthCalendar
                  pathname={pathname}
                  month={calendarMonth}
                  selectedDate={date}
                  counts={monthCounts}
                  locale={locale}
                  className="absolute left-0 top-full z-20 mt-2 w-[320px] max-w-[calc(100vw-32px)] lg:left-auto lg:right-0"
                />
              </details>
            ) : null}
            <Form action={getPathname({ href: pathname, locale })} scroll={false} className="relative sm:w-[280px]">
              {Object.entries(calendarQuery).map(([key, value]) => (
                <input key={key} type="hidden" name={key} value={value} />
              ))}
              <input
                key={keyword}
                name="q"
                defaultValue={keyword}
                placeholder={t(`searchPlaceholder.${kind}`)}
                aria-label={t(`searchPlaceholder.${kind}`)}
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
            {keyword || month ? (
              <Link href={pathname} scroll={false} className="text-sm font-semibold text-[#14519f] hover:underline">
                {t("clearFilters")}
              </Link>
            ) : null}
          </div>
        </div>

        <section aria-labelledby="active-events">
          <h2 id="active-events" className="mb-5 text-xl font-bold text-[#20408f] md:text-2xl">
            {t("activeTitle")}
          </h2>
          {activePosts.length ? (
            renderGrid(activePosts, false)
          ) : (
            <p className="rounded-2xl border border-[#edf1f5] px-6 py-12 text-center text-[#5f6875]">{t(`noActive.${kind}`)}</p>
          )}
        </section>

        {endedPosts.length ? (
          <section aria-labelledby="ended-events" className="mt-12 border-t border-[#e5eaf2] pt-10">
            <h2 id="ended-events" className="mb-5 text-xl font-bold text-[#4b5563] md:text-2xl">
              {t("endedTitle")}
            </h2>
            {renderGrid(endedPosts, true)}
            <div className="mt-8 flex justify-center">
              <LinkPagination
                page={page}
                pageCount={pageCountOf(endedData)}
                pathname={pathname}
                query={{
                  q: keyword,
                  ...calendarQuery,
                  [UNDATED_PAGE_PARAM]: undatedPage > 1 ? String(undatedPage) : undefined,
                }}
              />
            </div>
          </section>
        ) : null}

        {undatedPosts.length ? (
          <section aria-labelledby="undated-events" className="mt-12 border-t border-[#e5eaf2] pt-10">
            <h2 id="undated-events" className="mb-5 text-xl font-bold text-[#20408f] md:text-2xl">
              {t("undatedTitle")}
            </h2>
            {renderGrid(undatedPosts, false)}
            <div className="mt-8 flex justify-center">
              <LinkPagination
                page={undatedPage}
                pageCount={pageCountOf(undatedData)}
                pathname={pathname}
                query={{ q: keyword, page: page > 1 ? String(page) : undefined }}
                pageParam={UNDATED_PAGE_PARAM}
              />
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
