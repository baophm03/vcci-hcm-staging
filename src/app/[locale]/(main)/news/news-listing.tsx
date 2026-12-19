"use client";

import { Input } from "@/components/ui/input";
import { localizedName, postLanguageFilter } from "@/lib/i18n/localize";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useGetApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { Pagination } from "@/components/base/pagination";
import { EventsCalendar } from "@/components/base/events-calendar";
import SidebarAdvertisements from "@/components/shared/sidebar-advertisements";
import { Spinner } from "@/components/ui";
import { Button } from "@/components/ui/button";
import {
  buildDynamicPostHref,
  getDynamicPostSeoImage,
  stripHtml,
} from "../[...slug]/templates/data";

const PAGE_SIZE = 10;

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

export default function NewsListing() {
  const t = useTranslations("NewsListing");
  const tc = useTranslations("Common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const yearParam = Number(searchParams.get("year"));
  const year = YEAR_OPTIONS.includes(yearParam) ? yearParam : null;

  const keyword = (searchParams.get("q") ?? "").trim();
  const [searchInput, setSearchInput] = useState(keyword);

  const pageParam = Number(searchParams.get("page") ?? "1");
  const page =
    Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;

  const updateSearchParams = (next: { year?: number | null; page?: number; q?: string }) => {
    const params = new URLSearchParams(searchParamsString);
    const nextYear = next.year === undefined ? year : next.year;
    const nextPage = next.page ?? page;
    const nextKeyword = (next.q === undefined ? keyword : next.q).trim();

    if (nextKeyword) {
      params.set("q", nextKeyword);
    } else {
      params.delete("q");
    }

    if (nextYear) {
      params.set("year", String(nextYear));
    } else {
      params.delete("year");
    }

    if (nextPage > 1) {
      params.set("page", String(nextPage));
    } else {
      params.delete("page");
    }

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  const filterParts = useMemo(() => {
    const parts = ["is_hidden==false", "is_active==true", "type==news", postLanguageFilter(locale)];
    if (keyword) parts.push(`title@=${keyword}`);
    if (year) {
      parts.push(`published_at>=${year}-01-01`);
      parts.push(`published_at<=${year}-12-31`);
    }
    return parts.join(",");
  }, [year, locale, keyword]);

  const { data: postsData, isLoading: postsLoading } = useGetApiV10Post({
    page,
    pageSize: PAGE_SIZE,
    sortField: "published_at",
    sortOrder: "desc",
    priorityFeatured: false,
    filters: filterParts,
  });

  const responseData = postsData?.responseData;
  const count = Number(responseData?.count ?? 0);
  const totalPages = PAGE_SIZE > 0 ? Math.max(1, Math.ceil(count / PAGE_SIZE)) : 1;
  const currentPage = Math.min(page, totalPages);
  const posts = ((responseData?.rows ?? []) as unknown as DynamicPostItem[]).filter(
    (item) => item.id && item.title,
  );

  const handleSelectYear = (value: number | null) => {
    updateSearchParams({ year: value, page: 1 });
  };

  const handleChangePage = (nextPage: number) => {
    updateSearchParams({ page: nextPage });
  };

  const handleSearch = (value: string) => {
    setSearchInput(value);
    updateSearchParams({ q: value, page: 1 });
  };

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
            {postsLoading ? (
              <div className="flex h-64 w-full items-center justify-center">
                <Spinner />
              </div>
            ) : (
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
                          href={buildDynamicPostHref(item.slug, item.id)}
                          className="group grid items-center gap-5 sm:grid-cols-[250px_minmax(0,1fr)]"
                        >
                          <div className="relative aspect-[25/15] overflow-hidden rounded-md bg-[#edf1f5] sm:aspect-[5/3]">
                            <img
                              src={getDynamicPostSeoImage(item)}
                              alt={item.title}
                              onError={(e) => { e.currentTarget.src = "/thumbnail.png"; }}
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                              loading="lazy"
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
                  <Pagination
                    pageCount={totalPages}
                    page={currentPage}
                    onChangePage={handleChangePage}
                    onGoToPreviousPage={() =>
                      handleChangePage(Math.max(1, currentPage - 1))
                    }
                    onGoToNextPage={() =>
                      handleChangePage(Math.min(totalPages, currentPage + 1))
                    }
                  />
                </div>
              </div>
            )}
          </main>

          <aside className="contents xl:order-2 xl:block xl:w-[320px] xl:space-y-5">
            <form
              className="order-1 rounded-[22px] border border-[#edf1f5] bg-white p-5 shadow-[0_14px_34px_rgba(17,24,39,0.05)] xl:order-0"
              onSubmit={(event) => {
                event.preventDefault();
                handleSearch(searchInput);
              }}
            >
              <h2 className="text-lg font-bold text-[#111827]">{t("search")}</h2>
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder={t("searchPlaceholder")}
                aria-label={t("search")}
                className="mt-4 h-11 rounded-xl border-[#edf1f5] bg-[#f8fafc] text-sm placeholder:text-gray-700"
              />
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button
                  type="submit"
                  className="h-11 rounded-xl bg-[#14519f] text-white hover:bg-[#0f4386]"
                >
                  {t("search")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-xl border-[#edf1f5] bg-white text-[#4b5563]"
                  onClick={() => handleSearch("")}
                >
                  {t("clearSearch")}
                </Button>
              </div>
            </form>

            <div className="order-1 rounded-[22px] border border-[#edf1f5] bg-white p-5 shadow-[0_14px_34px_rgba(17,24,39,0.05)] xl:order-0">
              <h2 className="text-lg font-bold text-[#111827]">
                {t("filterByYear")}
              </h2>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectYear(null)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${year === null
                    ? "bg-[#14519f] text-white shadow-[0_10px_20px_rgba(20,81,159,0.18)]"
                    : "bg-[#f4f7fb] text-[#5f6875] hover:bg-[#eaf0f8]"
                    }`}
                >
                  {tc("all")}
                </button>

                {YEAR_OPTIONS.map((option) => {
                  const active = year === option;

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleSelectYear(active ? null : option)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${active
                        ? "bg-[#14519f] text-white shadow-[0_10px_20px_rgba(20,81,159,0.18)]"
                        : "bg-[#f4f7fb] text-[#5f6875] hover:bg-[#eaf0f8]"
                        }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              {year !== null ? (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-4 h-10 w-full rounded-xl border-[#edf1f5] bg-white text-[#4b5563]"
                  onClick={() => handleSelectYear(null)}
                >
                  {t("clearYear")}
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


