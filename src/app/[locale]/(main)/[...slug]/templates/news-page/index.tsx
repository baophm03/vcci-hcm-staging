'use client';

import { useLocale } from "next-intl";
import { localizedName, postLanguageFilter } from "@/lib/i18n/localize";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Spinner } from "@/components/ui";
import { Pagination } from "@/components/base/pagination";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ListCategory from "@/components/base/list-category";
import { EventsCalendar } from "@/components/base/events-calendar";
import SidebarAdvertisements from "@/components/shared/sidebar-advertisements";
import { useGetApiV10Post } from "@/api/vcci-news/endpoints/post";
import {
  buildDynamicPostHref,
  buildDynamicCategoryMenu,
  findDisplayPageForPost,
  getDynamicPostExcerpt,
  getDynamicPostSeoImage,
} from "../data";
import type { DynamicCategoryRouteItem, DynamicPageConfigRouteItem } from "../types";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";

type NewsPageProps = {
  page: DynamicPageConfigRouteItem;
  category: DynamicCategoryRouteItem | null;
  allCategories: DynamicCategoryRouteItem[];
};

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

export default function NewsPage({ page: pageConfig, category, allCategories }: NewsPageProps) {
  const locale = useLocale();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const searchParamsString = searchParams.toString();

  const pageParam = Number(searchParams.get("page") ?? "1");
  const initialPage = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;
  const initialQuery = searchParams.get("q") ?? "";
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [submitSearch, setSubmitSearch] = useState(initialQuery);
  const [page, setPage] = useState(initialPage);
  const pageSize = 10;
  const keyword = submitSearch.trim();

  useEffect(() => {
    const params = new URLSearchParams(searchParamsString);
    if (page > 1) {
      params.set("page", String(page));
    } else {
      params.delete("page");
    }

    if (keyword) {
      params.set("q", keyword);
    } else {
      params.delete("q");
    }

    const qs = params.toString();
    const nextUrl = qs ? `${pathname}?${qs}` : pathname;
    const currentUrl = searchParamsString ? `${pathname}?${searchParamsString}` : pathname;

    if (nextUrl !== currentUrl) {
      router.replace(nextUrl, { scroll: false });
    }
  }, [page, keyword, pathname, router, searchParamsString]);

  const filters = `page_config.id==${pageConfig.id}${keyword ? `,title@=${keyword}` : ""},is_hidden==false,is_active==true,${postLanguageFilter(locale)}`;

  const { data: postsData, isLoading: postsLoading } = useGetApiV10Post({
    page,
    pageSize,
    sortField: "published_at",
    sortOrder: "desc",
    priorityFeatured: false,
    filters: filters || undefined,
  });

  const responseData = postsData?.responseData;
  const count = Number(responseData?.count ?? 0);
  const totalPages = pageSize > 0 ? Math.max(1, Math.ceil(count / pageSize)) : 1;
  const currentPage = Math.min(page, totalPages);
  const paginatedPosts = ((responseData?.rows ?? []) as unknown as DynamicPostItem[])
    .filter((item) => item.id && item.title);
  const pageIndexMap = useMemo(() => {
    const ids = Array.from(new Set(paginatedPosts.flatMap((item) => item.page_configs.map((page) => page.id))));
    return new Map(ids.map((id, index) => [id, index] as const));
  }, [paginatedPosts]);
  const categoryMenu = useMemo(
    () => buildDynamicCategoryMenu(category, allCategories),
    [category, allCategories],
  );

  return (
    <div className="min-h-screen bg-white">
      {categoryMenu.length ? <ListCategory categories={categoryMenu} /> : null}
      {postsLoading ? (
        <div className="flex justify-center items-center w-full h-64">
          <Spinner />
        </div>
      ) : (
        <div className="container mx-auto px-4 py-4 lg:pb-6 sm:px-6 lg:px-10">
          <div className="mb-8">
            <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">
              {pageConfig.name}
            </h1>
            <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
          </div>

          <div className="flex flex-col gap-10 xl:flex-row xl:gap-14">
            <main className="order-2 min-w-0 xl:order-1 xl:flex-1">
              <div className="space-y-9">
                {paginatedPosts.length ? (
                  paginatedPosts.map((item, index) => {
                    const description = getDynamicPostExcerpt(item);
                    const primaryPage = findDisplayPageForPost(item, pageConfig);
                    const tagIndex = pageIndexMap.get(primaryPage?.id ?? "") ?? index;
                    const date = formatPostDate(
                      item.published_at ?? item.published_at ?? item.created_at,
                    );

                    return (
                      <article
                        key={item.id}
                        className="border-b border-[#eceff3] pb-8 last:border-b-0"
                      >
                        <Link
                          href={buildDynamicPostHref(item.slug, item.id)}
                          className="group grid items-center gap-5 sm:grid-cols-[250px_minmax(0,1fr)]"
                        >
                          <div className="relative overflow-hidden rounded-md bg-[#edf1f5] aspect-[25/15] sm:aspect-[5/3]">
                            <Image
                              src={getDynamicPostSeoImage(item)}
                              alt={item.title}
                              fill
                              sizes="(min-width: 640px) 250px, 100vw"
                              onError={(e) => { e.currentTarget.src = "/thumbnail.png"; }}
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
                              {date ? <span className="text-[#9aa3ad]">{date}</span> : null}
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
                  <Pagination
                    pageCount={totalPages}
                    page={currentPage}
                    onChangePage={setPage}
                    onGoToPreviousPage={() => setPage(Math.max(1, currentPage - 1))}
                    onGoToNextPage={() => setPage(Math.min(totalPages, currentPage + 1))}
                  />
                </div>
              </div>
            </main>

            <aside className="contents xl:order-2 xl:block xl:w-[320px] xl:space-y-5 xl:pt-0">
              <form
                className="order-1 rounded-[22px] border border-[#edf1f5] bg-white p-5 shadow-[0_14px_34px_rgba(17,24,39,0.05)] xl:order-0"
                onSubmit={(event) => {
                  event.preventDefault();
                  setPage(1);
                  setSubmitSearch(searchInput);
                }}
              >
                <h2 className="text-lg font-bold text-[#111827]">Tìm kiếm</h2>
                <Input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Tên bài viết ..."
                  className="mt-4 h-11 rounded-xl border-[#edf1f5] bg-[#f8fafc] text-sm placeholder:text-gray-700"
                />
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Button
                    type="submit"
                    className="h-11 rounded-xl bg-[#14519f] text-white hover:bg-[#0f4386]"
                  >
                    Tìm kiếm
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 rounded-xl border-[#edf1f5] bg-white text-[#4b5563]"
                    onClick={() => {
                      setSearchInput("");
                      setPage(1);
                      setSubmitSearch("");
                    }}
                  >
                    Bỏ tìm
                  </Button>
                </div>
              </form>

              <EventsCalendar compact className="xl:w-full xl:min-w-0" />

              <SidebarAdvertisements count={3} startIndex={0} />
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}


