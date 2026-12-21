import { localizedName, withPostLanguage } from "@/lib/i18n/localize";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { RawPostWithContentAndThumbnail } from "@/api/vcci-news/types/post-raw";
import {
  buildPostLink,
  normalizeLink,
  resolvePostThumbnail,
} from "@/lib/utils/post";
import { MOCK_HOME_POSTS } from "@/mockdata/home-posts";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ConnectionSwiper } from "./components/connection-swiper";
import { CONNECTION_CARD_LINK_CLASS, renderConnectionCard, type MemberConnectionPost } from "./components/connection-card";

const KET_NOI_HOI_VIEN_CATEGORY_ID = "a37b8a02-e8b3-42ce-9225-6dae460fed99";
const SECTION_LINK_FALLBACK = "/hoi-vien/ket-noi-hoi-vien";
const PAGE_SIZE = 2;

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
    externalLink: buildPostLink(
      post.slug ? `/${post.slug}` : (title ? `/${title}` : undefined),
      post.id ? String(post.id) : "",
    ),
    createdAt: String(post.created_at ?? ""),
    publishedAt: String(post.published_at ?? post.published_at ?? post.created_at ?? ""),
    categoryName: localizedName(post.page_configs?.[0], locale),
    thumbnail: { url: resolvePostThumbnail(post), alt: title },
  };
};

/** Link danh mục Kết nối hội viên từ chính posts, fallback nếu không có. */
const resolveSectionLink = (posts: RawConnectionPost[]) => {
  for (const post of posts) {
    const category = post.page_configs?.find(
      (item) => item?.id === KET_NOI_HOI_VIEN_CATEGORY_ID && item?.path && item.path !== "#",
    );
    if (category?.path) return normalizeLink(category.path, SECTION_LINK_FALLBACK);
  }
  return SECTION_LINK_FALLBACK;
};

const toMockConnectionPosts = (): MemberConnectionPost[] =>
  MOCK_HOME_POSTS.filter((item) =>
    item.page_configs.some((category) => category.id === KET_NOI_HOI_VIEN_CATEGORY_ID),
  )
    .slice(0, PAGE_SIZE)
    .map((item) => ({
      id: item.id,
      title: item.title,
      externalLink: item.externalLink,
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
    <aside className="w-full xl:w-[31%] xl:min-w-[320px]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">
            {t("Home.memberConnection")}
          </h2>
          <div className="mt-2.5 h-[4px] w-[40px] rounded-full bg-[#f7b500]" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div
            key={`member-connection-skeleton-${index}`}
            className="h-[220px] animate-pulse rounded-[14px] bg-[#dde5f3]"
          />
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
    <aside className="w-full xl:w-[31%] xl:min-w-[320px]">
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

      <div>
        {connectionPosts.length > 0 ? (
          <>
            <div className="md:hidden xl:block">
              <ConnectionSwiper posts={connectionPosts} />
            </div>

            <div className="hidden gap-4 md:grid md:grid-cols-2 xl:hidden">
              {connectionPosts.map((item) => (
                <Link key={item.id} href={item.externalLink} className={CONNECTION_CARD_LINK_CLASS}>
                  {renderConnectionCard(item, "aspect-[16/10] overflow-hidden")}
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-[14px] bg-[#eef3fb] px-5 py-10 text-center text-sm text-[#7f8eab]">
            {t("Common.noData")}
          </div>
        )}
      </div>
    </aside>
  );
}
