'use client';

import { useTranslations } from "next-intl";
import { stripHtml } from "@/lib/utils/post";
import dayjs from "dayjs";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useMemo, useState } from "react";
import { SmallPostCard, SmallPostCardSkeleton } from "../../small-post-card";

const tabs = [
  { id: "all", labelKey: "all" },
  { id: "doi-ngoai", labelKey: "doiNgoai" },
] as const;

export type NewsPostItem = {
  id: string;
  title: string;
  path: string;
  summary: string;
  contentText: string;
  createdAt: string;
  publishedAt: string;
  categoryName: string;
  thumbnail: { url: string; alt: string } | null;
};

export type NewsTabResult = { posts: NewsPostItem[]; sectionLink: string };

type NewsTabsProps = {
  tinVcci: NewsTabResult;
  doiNgoai: NewsTabResult;
};

export function NewsTabs({ tinVcci, doiNgoai }: NewsTabsProps) {
  const t = useTranslations("Home");
  const [tab, setTab] = useState("all");

  const allPosts = tinVcci.posts;
  const doiNgoaiPosts = doiNgoai.posts;

  const filteredItems = useMemo(() => {
    if (tab === "all") return allPosts;
    if (tab === "doi-ngoai") return doiNgoaiPosts;
    return allPosts;
  }, [allPosts, doiNgoaiPosts, tab]);

  const featuredArticle = filteredItems[0] ?? allPosts[0];
  const listArticles = filteredItems.slice(1, 5);

  return (
    <div className="flex-1">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-2">
          <div>
            <h2 className="client-section-title uppercase text-[#24469c]">
              {t("news")}
            </h2>
            <div className="mt-3 h-[5px] w-[68px] rounded-full bg-[#f7b500]" />
          </div>
          <Link
            href="/news"
            aria-label={t("viewAllNews")}
            className="text-[#2b56c0] transition-colors hover:text-[#173f9f]"
          >
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3 xl:justify-end">
          {tabs.map((item) => {
            const active = item.id === tab;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-full px-5 py-2.5 text-[14px] font-semibold transition-all ${active
                  ? "bg-[#25439A] text-white"
                  : "bg-[#f4f7fb] text-[#7f8eab] hover:bg-[#eaf0f8]"
                  }`}
              >
                {t(`newsTabs.${item.labelKey}`)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="hidden lg:block">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.02fr)_minmax(320px,0.98fr)]">
          {featuredArticle ? (
            <Link
              href={featuredArticle.path}
              className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-[#dbe4f2] bg-white shadow-[0_8px_24px_rgba(31,59,124,0.08)]"
            >
              <div className="relative aspect-[3/2] shrink-0 overflow-hidden">
                <Image
                  src={featuredArticle.thumbnail?.url ?? "/thumbnail.png"}
                  alt={featuredArticle.thumbnail?.alt || featuredArticle.title}
                  width={720}
                  height={480}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 inline-flex rounded-full bg-[#f7b500] px-3 py-1 text-[12px] font-bold text-[#15357a]">
                  {featuredArticle.categoryName || t("news")}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-1.5 p-3">
                <h3 className="line-clamp-2 text-[16px] font-bold leading-[1.28] text-[#20408f] transition-colors duration-200 group-hover:text-[#f7b500]">
                  {featuredArticle.title}
                </h3>

                <p className="line-clamp-2 text-[13px] leading-[1.45] text-[#6c7b96]">
                  {stripHtml(featuredArticle.contentText || featuredArticle.summary) || "-"}
                </p>

                <p className="mt-auto text-[14px] text-[#8a9bb6]">
                  {dayjs(featuredArticle.publishedAt || featuredArticle.createdAt).format("DD/MM/YYYY")}
                </p>
              </div>
            </Link>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#dbe4f2] bg-white shadow-[0_8px_24px_rgba(31,59,124,0.08)]">
              <div className="aspect-[3/2] bg-[#eef3fb]" />
              <div className="space-y-2 p-3">
                <div className="h-5 w-24 rounded bg-[#eef3fb]" />
                <div className="h-6 w-5/6 rounded bg-[#eef3fb]" />
                <div className="h-4 w-full rounded bg-[#f4f7fb]" />
                <div className="h-4 w-3/4 rounded bg-[#f4f7fb]" />
              </div>
            </div>
          )}

          <div className="flex h-full flex-col gap-2.5">
            {Array.from({ length: 4 }, (_, index) => {
              const news = listArticles[index];
              return news ? (
                <SmallPostCard
                  key={news.id}
                  title={news.title}
                  path={news.path}
                  excerpt={stripHtml(news.contentText || news.summary)}
                  categoryName={news.categoryName}
                  publishedAt={news.publishedAt || news.createdAt}
                  thumbnail={news.thumbnail}
                />
              ) : (
                <SmallPostCardSkeleton key={`news-placeholder-${index}`} />
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:hidden">
        {featuredArticle ? (
          <Link
            href={featuredArticle.path}
            className="group block cursor-pointer overflow-hidden rounded-xl border border-[#dbe4f2] bg-white shadow-[0_8px_24px_rgba(31,59,124,0.08)]"
          >
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src={featuredArticle.thumbnail?.url ?? "/thumbnail.png"}
                alt={featuredArticle.thumbnail?.alt || featuredArticle.title}
                width={720}
                height={480}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 inline-flex rounded-full bg-[#f7b500] px-3 py-1 text-[12px] font-bold text-[#15357a]">
                {featuredArticle.categoryName || t("news")}
              </span>
            </div>

            <div className="space-y-1.5 p-3">
              <h3 className="line-clamp-2 text-[16px] font-bold leading-[1.28] text-[#20408f] transition-colors duration-200 group-hover:text-[#f7b500]">
                {featuredArticle.title}
              </h3>
              {(() => {
                const textOnly = stripHtml(featuredArticle.contentText || featuredArticle.summary);
                return textOnly.length > 10 ? (
                  <p className="line-clamp-2 text-[13px] leading-[1.45] text-[#6c7b96]">
                    {textOnly}
                  </p>
                ) : null;
              })()}
              <p className="text-[14px] text-[#8a9bb6]">
                {dayjs(featuredArticle.publishedAt || featuredArticle.createdAt).format("DD/MM/YYYY")}
              </p>
            </div>
          </Link>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#dbe4f2] bg-white shadow-[0_8px_24px_rgba(31,59,124,0.08)]">
            <div className="aspect-[3/2] bg-[#eef3fb]" />
            <div className="space-y-2 p-3">
              <div className="h-5 w-24 rounded bg-[#eef3fb]" />
              <div className="h-6 w-5/6 rounded bg-[#eef3fb]" />
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {listArticles.map((news) => (
            <SmallPostCard
              key={news.id}
              title={news.title}
              path={news.path}
              excerpt={stripHtml(news.contentText || news.summary)}
              categoryName={news.categoryName}
              publishedAt={news.publishedAt || news.createdAt}
              thumbnail={news.thumbnail}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
