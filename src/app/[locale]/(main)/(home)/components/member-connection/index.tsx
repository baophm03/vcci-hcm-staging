import { localizedName, withPostLanguage } from "@/lib/i18n/localize";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { RawPostWithContentAndThumbnail } from "@/api/vcci-news/types/post-raw";
import dayjs from "dayjs";
import Image from "next/image";
import {
  resolvePostThumbnail,
} from "@/lib/utils/post";
import { postPath } from "@/lib/utils/route-path";
import { MOCK_HOME_POSTS } from "@/mockdata/home-posts";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { MemberConnectionPost } from "./components/connection-card";

const KET_NOI_HOI_VIEN_CATEGORY_ID = "a37b8a02-e8b3-42ce-9225-6dae460fed99";
const SECTION_LINK_FALLBACK = "/hoi-vien/ket-noi-hoi-vien";
const PAGE_SIZE = 3;

const CONNECTION_POSTS_PARAMS = {
  page: 1,
  pageSize: PAGE_SIZE,
  sortField: "published_at",
  sortOrder: "desc",
  priorityFeatured: false,
  filters: [
    `page_config.id==${KET_NOI_HOI_VIEN_CATEGORY_ID}`,
    "is_hidden==false",
    "is_active==true",
    "type==news",
  ].join(","),
} as const;

type RawConnectionPost = RawPostWithContentAndThumbnail;

const toConnectionPost = (post: RawConnectionPost, locale: string): MemberConnectionPost => {
  const title = String(post.title ?? "").trim();

  return {
    id: String(post.id ?? ""),
    title,
    path: postPath(post.slug),
    createdAt: String(post.created_at ?? ""),
    publishedAt: String(post.published_at ?? post.published_at ?? post.created_at ?? ""),
    categoryName: localizedName(post.page_configs?.[0], locale),
    thumbnail: { url: resolvePostThumbnail(post), alt: title },
  };
};

const resolveSectionLink = (posts: RawConnectionPost[]) => {
  for (const post of posts) {
    const pageConfig = post.page_configs?.find(
      (item) => item?.id === KET_NOI_HOI_VIEN_CATEGORY_ID && item?.path,
    );
    if (pageConfig?.path) return pageConfig.path;
  }
  return SECTION_LINK_FALLBACK;
};

const toMockConnectionPosts = (): MemberConnectionPost[] =>
  MOCK_HOME_POSTS.filter((item) =>
    item.page_configs.some((pageConfig) => pageConfig.id === KET_NOI_HOI_VIEN_CATEGORY_ID),
  )
    .slice(0, PAGE_SIZE)
    .map((item) => ({
      id: item.id,
      title: item.title,
      path: item.path,
      createdAt: item.createdAt,
      publishedAt: item.publishedAt,
      categoryName: item.page_configs[0]?.name ?? "",
      thumbnail: item.thumbnail,
    }));

const toConnectionPostsResult = (response: unknown, locale: string): {
  posts: MemberConnectionPost[];
  sectionLink: string;
} => {
  const rows =
    (response as { responseData?: { rows?: RawConnectionPost[] } } | undefined)
      ?.responseData?.rows ?? [];

  if (rows.length === 0) {
    return {
      posts: toMockConnectionPosts(),
      sectionLink: SECTION_LINK_FALLBACK,
    };
  }

  return {
    posts: rows.map((post) => toConnectionPost(post, locale)),
    sectionLink: resolveSectionLink(rows),
  };
};

export function MemberConnectionSkeleton() {
  const t = useTranslations();
  return (
    <aside className="min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">
            {t("Home.memberConnection")}
          </h2>
          <div className="mt-2.5 h-[4px] w-[40px] rounded-full bg-[#f7b500]" />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {Array.from({ length: PAGE_SIZE }, (_, index) => (
          <div
            key={`member-connection-skeleton-${index}`}
            className="flex min-h-[104px] items-center gap-3 rounded-[16px] border border-[#dbe4f2] bg-white p-2.5 shadow-[0_8px_24px_rgba(31,59,124,0.06)]"
          >
            <div className="aspect-[16/9] w-32 shrink-0 animate-pulse rounded-md bg-[#eef3fb]" />
            <div className="min-w-0 flex-1">
              <div className="h-5 w-5/6 animate-pulse rounded bg-[#eef3fb]" />
              <div className="mt-2 h-4 w-24 animate-pulse rounded bg-[#f4f7fb]" />
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

export async function MemberConnection() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const response = await getApiV10Post(withPostLanguage(CONNECTION_POSTS_PARAMS, locale)).catch(() => null);
  const { posts: connectionPosts, sectionLink } = toConnectionPostsResult(response, locale);

  return (
    <aside className="min-w-0">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">
            {t("Home.memberConnection")}
          </h2>
          <div className="mt-2.5 h-[4px] w-[40px] rounded-full bg-[#f7b500]" />
        </div>

        <Link
          href={sectionLink}
          className="text-[#24469c] transition-colors hover:text-[#1b55a1]"
        >
          <ChevronRight className="h-5 w-5" />
        </Link>
      </div>

      {connectionPosts.length > 0 ? (
        <div className="flex flex-col gap-3">
          {connectionPosts.map((item) => (
            <Link
              key={item.id}
              href={item.path}
              className="group flex min-h-[104px] items-center gap-3 rounded-[16px] border border-[#dbe4f2] bg-white p-2.5 shadow-[0_8px_24px_rgba(31,59,124,0.08)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(31,59,124,0.12)]"
            >
              <div className="aspect-[16/9] w-32 shrink-0 overflow-hidden rounded-md">
                <Image
                  src={item.thumbnail?.url ?? "/home/20-2048x1365.webp"}
                  alt={item.thumbnail?.alt || item.title}
                  width={160}
                  height={90}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="line-clamp-2 text-[15px] font-bold leading-[1.28] text-[#21408f] transition-colors duration-200 group-hover:text-[#f7b500]">
                  {item.title}
                </h3>
                <div className="mt-1 flex items-center gap-2">
                  {item.categoryName ? (
                    <>
                      <span className="text-[13px] font-medium text-[#e2a500]">
                        {item.categoryName}
                      </span>
                      <span className="text-[13px] text-[#8a9bb6]">•</span>
                    </>
                  ) : null}
                  <p className="text-[13px] text-[#8a9bb6]">
                    {dayjs(item.publishedAt || item.createdAt).format("DD/MM/YYYY")}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-[14px] bg-[#eef3fb] px-5 py-10 text-center text-sm text-[#7f8eab]">
          {t("Common.noData")}
        </div>
      )}
    </aside>
  );
}
