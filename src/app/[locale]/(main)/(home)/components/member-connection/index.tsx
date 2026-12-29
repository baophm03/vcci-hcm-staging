import { localizedName, withPostLanguage } from "@/lib/i18n/localize";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { RawPostWithContentAndThumbnail } from "@/api/vcci-news/types/post-raw";
import { resolvePostThumbnail, stripHtml } from "@/lib/utils/post";
import { postPath } from "@/lib/utils/route-path";
import { MOCK_HOME_POSTS } from "@/mockdata/home-posts";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { SmallPostCard, SmallPostCardSkeleton } from "../small-post-card";
import type { MemberConnectionPost } from "./components/connection-card";

const TIN_HOI_VIEN_PAGE_ID = "497eed1b-22f1-4be8-a737-cdc40b992f0e";
const SECTION_LINK = "/hoi-vien/tin-hoi-vien";
const PAGE_SIZE = 3;
const EXCERPT_LENGTH = 180;

const CONNECTION_POSTS_PARAMS = {
  page: 1,
  pageSize: PAGE_SIZE,
  sortField: "published_at",
  sortOrder: "desc",
  priorityFeatured: false,
  filters: [
    `page_config.id==${TIN_HOI_VIEN_PAGE_ID}`,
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
    // The first content block may hold only an image, so strip before falling back.
    excerpt: (
      stripHtml(post.content_structure?.post_content?.[0]?.content) ||
      stripHtml(post.summary) ||
      stripHtml(post.content)
    ).slice(0, EXCERPT_LENGTH),
    createdAt: String(post.created_at ?? ""),
    publishedAt: String(post.published_at ?? post.published_at ?? post.created_at ?? ""),
    categoryName: localizedName(post.page_configs?.[0], locale),
    thumbnail: { url: resolvePostThumbnail(post), alt: title },
  };
};

const toMockConnectionPosts = (): MemberConnectionPost[] =>
  MOCK_HOME_POSTS.filter((item) =>
    item.page_configs.some((pageConfig) => pageConfig.id === TIN_HOI_VIEN_PAGE_ID),
  )
    .slice(0, PAGE_SIZE)
    .map((item) => ({
      id: item.id,
      title: item.title,
      path: item.path,
      excerpt: stripHtml(item.contentText || item.summary).slice(0, EXCERPT_LENGTH),
      createdAt: item.createdAt,
      publishedAt: item.publishedAt,
      categoryName: item.page_configs[0]?.name ?? "",
      thumbnail: item.thumbnail,
    }));

const toConnectionPosts = (response: unknown, locale: string): MemberConnectionPost[] => {
  const rows =
    (response as { responseData?: { rows?: RawConnectionPost[] } } | undefined)
      ?.responseData?.rows ?? [];

  return rows.length === 0 ? toMockConnectionPosts() : rows.map((post) => toConnectionPost(post, locale));
};

export function MemberConnectionSkeleton() {
  const t = useTranslations();
  return (
    <aside className="flex min-w-0 flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">
            {t("Home.memberConnection")}
          </h2>
          <div className="mt-2.5 h-[4px] w-[40px] rounded-full bg-[#f7b500]" />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 lg:gap-2.5">
        {Array.from({ length: PAGE_SIZE }, (_, index) => (
          <SmallPostCardSkeleton
            key={`member-connection-skeleton-${index}`}
            className="animate-pulse"
          />
        ))}
      </div>
    </aside>
  );
}

export async function MemberConnection() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const response = await getApiV10Post(withPostLanguage(CONNECTION_POSTS_PARAMS, locale)).catch(() => null);
  const connectionPosts = toConnectionPosts(response, locale);

  return (
    <aside className="flex min-w-0 flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">
            {t("Home.memberConnection")}
          </h2>
          <div className="mt-2.5 h-[4px] w-[40px] rounded-full bg-[#f7b500]" />
        </div>

        <Link
          href={SECTION_LINK}
          className="text-[#24469c] transition-colors hover:text-[#1b55a1]"
        >
          <ChevronRight className="h-5 w-5" />
        </Link>
      </div>

      {connectionPosts.length > 0 ? (
        <div className="flex flex-1 flex-col gap-3 lg:gap-2.5">
          {connectionPosts.map((item) => (
            <SmallPostCard
              key={item.id}
              title={item.title}
              path={item.path}
              excerpt={item.excerpt}
              categoryName={item.categoryName}
              publishedAt={item.publishedAt || item.createdAt}
              thumbnail={item.thumbnail}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-[#eef3fb] px-5 py-10 text-center text-sm text-[#7f8eab]">
          {t("Common.noData")}
        </div>
      )}
    </aside>
  );
}
