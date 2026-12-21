import { getLocale, getTranslations } from "next-intl/server";
import { localizedName, postLanguageFilter } from "@/lib/i18n/localize";
import { Link } from "@/i18n/navigation";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { LinkPagination } from "@/components/base/link-pagination";
import { EventsCalendar } from "@/components/base/events-calendar";
import FallbackImage from "@/components/shared/fallback-image";
import SidebarAdvertisements from "@/components/shared/sidebar-advertisements";
import SidebarSearchForm from "@/components/shared/sidebar-search-form";
import { Button } from "@/components/ui/button";
import {
  getDynamicPostSeoImage,
  stripHtml,
} from "../[...path]/templates/helpers";
import { postPath } from "@/lib/utils/route-path";
import { readPageParam, readSearchParam } from "@/lib/utils/search-params";

const PAGE_SIZE = 10;
const PATHNAME = "/news";

const CURRENT_YEAR = new Date().getFullYear();
const START_YEAR = 2009;

const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - START_YEAR + 1 },
  (_, index) => CURRENT_YEAR - index,
);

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

const yearChipClass = (active: boolean) =>
  `rounded-full px-4 py-2 text-sm font-semibold transition-all ${active
    ? "bg-[#14519f] text-white shadow-[0_10px_20px_rgba(20,81,159,0.18)]"
    : "bg-[#f4f7fb] text-[#5f6875] hover:bg-[#eaf0f8]"
  }`;

type NewsListingProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function NewsListing({ searchParams: searchParamsPromise }: NewsListingProps) {
  const [searchParams, t, tc, locale] = await Promise.all([
    searchParamsPromise,
    getTranslations("NewsListing"),
    getTranslations("Common"),
    getLocale(),
  ]);

  const yearParam = Number(readSearchParam(searchParams.year));
  const year = YEAR_OPTIONS.includes(yearParam) ? yearParam : null;
  const keyword = readSearchParam(searchParams.q).trim();
  const page = readPageParam(searchParams.page);

  const filterParts = ["is_hidden==false", "is_active==true", "type==news", postLanguageFilter(locale)];
  if (keyword) filterParts.push(`title@=${keyword}`);
  if (year) {
    filterParts.push(`published_at>=${year}-01-01`);
    filterParts.push(`published_at<=${year}-12-31`);
  }

  const postsData = await getApiV10Post({
    page,
    pageSize: PAGE_SIZE,
    sortField: "published_at",
    sortOrder: "desc",
    priorityFeatured: false,
    filters: filterParts.join(","),
  }).catch(() => null);

  const responseData = postsData?.responseData;
  const count = Number(responseData?.count ?? 0);
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const posts = ((responseData?.rows ?? []) as unknown as DynamicPostItem[]).filter(
    (item) => item.id && item.title,
  );

  const yearHref = (value: number | null) => ({
    pathname: PATHNAME,
    query: {
      ...(keyword ? { q: keyword } : {}),
      ...(value ? { year: String(value) } : {}),
    },
  });

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-4 lg:pb-6 sm:px-6 lg:px-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">
            {t("title")}
          </h1>
          <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
        </div>

        <div className="flex flex-col gap-10 xl:flex-row xl:gap-14">
          <main className="order-2 min-w-0 xl:order-1 xl:flex-1">
            <div className="space-y-9">
              {posts.length ? (
                posts.map((item) => {
                  const date = formatPostDate(
                    item.published_at ?? item.published_at ?? item.created_at,
                  );
                  const categoryName = localizedName(item.page_configs?.[0], locale);
                  const excerpt = stripHtml(item.summary) || "";

                  return (
                    <article
                      key={item.id}
                      className="border-b border-[#eceff3] pb-8 last:border-b-0"
                    >
                      <Link
                        href={postPath(item.slug)}
                        className="group grid items-center gap-5 sm:grid-cols-[250px_minmax(0,1fr)]"
                      >
                        <div className="relative aspect-[25/15] overflow-hidden rounded-md bg-[#edf1f5] sm:aspect-[5/3]">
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
                            {categoryName ? (
                              <span className="rounded-full bg-[#eaf0ff] px-2.5 py-1 font-semibold text-[#1f4fa3]">
                                {categoryName}
                              </span>
                            ) : null}
                            {date ? (
                              <span className="text-[#9aa3ad]">{date}</span>
                            ) : null}
                          </div>

                          <h2 className="mt-3 line-clamp-2 text-[18px] font-bold leading-snug text-[#111827] transition-colors group-hover:text-[#144c9c]">
                            {item.title}
                          </h2>

                          {excerpt ? (
                            <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#5f6875]">
                              {excerpt}
                            </p>
                          ) : null}
                        </div>
                      </Link>
                    </article>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-[#edf1f5] bg-white px-6 py-12 text-center text-gray-600">
                  <p>
                    {year
                      ? t("emptyInYear", { year })
                      : t("empty")}
                  </p>
                </div>
              )}

              <div className="flex w-full justify-center pt-2">
                <LinkPagination
                  page={currentPage}
                  pageCount={totalPages}
                  pathname={PATHNAME}
                  query={{ q: keyword, year: year ? String(year) : undefined }}
                />
              </div>
            </div>
          </main>

          <aside className="contents xl:order-2 xl:block xl:w-[320px] xl:space-y-5">
            <SidebarSearchForm
              pathname={PATHNAME}
              defaultValue={keyword}
              keepParams={{ year: year ? String(year) : undefined }}
              title={t("search")}
              placeholder={t("searchPlaceholder")}
              submitLabel={t("search")}
              clearLabel={t("clearSearch")}
              className="xl:order-0"
            />

            <div className="order-1 rounded-[22px] border border-[#edf1f5] bg-white p-5 shadow-[0_14px_34px_rgba(17,24,39,0.05)] xl:order-0">
              <h2 className="text-lg font-bold text-[#111827]">
                {t("filterByYear")}
              </h2>

              <nav className="mt-4 flex flex-wrap gap-2">
                <Link href={yearHref(null)} scroll={false} className={yearChipClass(year === null)}>
                  {tc("all")}
                </Link>

                {YEAR_OPTIONS.map((option) => {
                  const active = year === option;

                  return (
                    <Link
                      key={option}
                      href={yearHref(active ? null : option)}
                      scroll={false}
                      aria-current={active ? "page" : undefined}
                      className={yearChipClass(active)}
                    >
                      {option}
                    </Link>
                  );
                })}
              </nav>

              {year !== null ? (
                <Button
                  asChild
                  variant="outline"
                  className="mt-4 h-10 w-full rounded-xl border-[#edf1f5] bg-white text-[#4b5563]"
                >
                  <Link href={yearHref(null)} scroll={false}>
                    {t("clearYear")}
                  </Link>
                </Button>
              ) : null}
            </div>

            <EventsCalendar compact className="xl:w-full xl:min-w-0" />

            <SidebarAdvertisements count={5} startIndex={0} />
          </aside>
        </div>
      </div>
    </div>
  );
}
