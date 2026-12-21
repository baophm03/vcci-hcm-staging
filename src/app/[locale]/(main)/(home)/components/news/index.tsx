import { getLocale } from "next-intl/server";
import { localizedName, postLanguageFilter } from "@/lib/i18n/localize";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { RawPostWithContentAndThumbnail } from "@/api/vcci-news/types/post-raw";
import {
  buildPostLink,
  normalizeLink,
  resolvePostThumbnail,
} from "@/lib/utils/post";
import { MOCK_HOME_POSTS } from "@/mockdata/home-posts";
import { NewsTabs, type NewsPostItem, type NewsTabResult } from "./components/news-tabs";

const NEWS_SECTION_LINK_FALLBACK = "/hoat-dong/tin-tuc";
const NEWS_PAGE_SIZE = 6;

const NEWS_CATEGORY_IDS = {
  tinVcci: "b89b2ba6-a699-47cb-87e4-0643aea549a9",
  tinKinhTe: "755106b6-1aca-47dc-9a9c-d434736c33a1",
  chuyenDe: "8e7090e5-bfc3-4128-81a5-37ec78c33bad",
} as const;

const NEWS_CATEGORY_ALIASES = {
  tinVcci: ["Tin VCCI", "tin-vcci"],
  tinKinhTe: ["Tin Kinh tế", "tin-kinh-te"],
  chuyenDe: ["Chuyên đề", "chuyen-de"],
} as const;

type NewsCategoryKey = keyof typeof NEWS_CATEGORY_IDS;

type RawNewsPost = RawPostWithContentAndThumbnail;

const toNewsPostItem = (post: RawNewsPost, locale: string): NewsPostItem => {
  const title = String(post.title ?? "").trim();

  return {
    id: String(post.id ?? ""),
    title,
    externalLink: buildPostLink(
      post.slug ? `/${post.slug}` : (title ? `/${title}` : undefined),
      post.id ? String(post.id) : "",
    ),
    summary: String(post.summary ?? post.content ?? ""),
    contentText: String(
      post.content_structure?.post_content?.[0]?.content ??
      post.summary ??
      post.content ??
      "",
    ),
    createdAt: String(post.created_at ?? ""),
    publishedAt: String(post.published_at ?? post.published_at ?? post.created_at ?? ""),
    categoryName: localizedName(post.page_configs?.[0], locale),
    thumbnail: { url: resolvePostThumbnail(post), alt: title },
  };
};

/** Link danh mục tương ứng từ chính posts, fallback nếu không có. */
const resolveSectionLink = (
  posts: RawNewsPost[],
  categoryId: string,
  aliases: readonly string[],
) => {
  for (const post of posts) {
    const category = post.page_configs?.find(
      (item) =>
        item?.id === categoryId &&
        item?.path &&
        item.path !== "#" &&
        item.path !== "/",
    );
    if (category?.path) return normalizeLink(category.path, NEWS_SECTION_LINK_FALLBACK);
  }

  // Fallback: khớp theo tên/slug alias.
  const aliasSlugs = aliases.map((alias) =>
    alias
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, ""),
  );
  for (const post of posts) {
    const category = post.page_configs?.find(
      (item) =>
        item?.path &&
        item.path !== "#" &&
        item.path !== "/" &&
        aliasSlugs.some((slug) =>
          item.path!.toLowerCase().includes(slug),
        ),
    );
    if (category?.path) return normalizeLink(category.path, NEWS_SECTION_LINK_FALLBACK);
  }

  return NEWS_SECTION_LINK_FALLBACK;
};

const matchesNewsAliases = (
  item: (typeof MOCK_HOME_POSTS)[number],
  categoryId: string,
  aliases: readonly string[],
) =>
  item.page_configs.some(
    (category) =>
      category.id === categoryId ||
      aliases.some((alias) => category.name.toLowerCase() === alias.toLowerCase()),
  );

const toNewsTabResult = (
  response: unknown,
  categoryId: string,
  aliases: readonly string[],
  locale: string,
): NewsTabResult => {
  const rows =
    (response as { responseData?: { rows?: RawNewsPost[] } } | undefined)
      ?.responseData?.rows ?? [];

  if (rows.length === 0) {
    // Fallback mock khi BE lỗi hoặc trả rỗng.
    const mockPosts = MOCK_HOME_POSTS.filter((item) =>
      matchesNewsAliases(item, categoryId, aliases),
    ).slice(0, NEWS_PAGE_SIZE);

    return {
      posts: mockPosts.map((item) => ({
        id: item.id,
        title: item.title,
        externalLink: item.externalLink,
        summary: item.summary,
        contentText: item.contentText,
        createdAt: item.createdAt,
        publishedAt: item.publishedAt,
        categoryName: item.page_configs[0]?.name ?? "",
        thumbnail: item.thumbnail,
      })),
      sectionLink: NEWS_SECTION_LINK_FALLBACK,
    };
  }

  return {
    posts: rows.map((post) => toNewsPostItem(post, locale)),
    sectionLink: resolveSectionLink(rows, categoryId, aliases),
  };
};

const fetchNewsTab = async (key: NewsCategoryKey, locale: string) => {
  const categoryId = NEWS_CATEGORY_IDS[key];
  const aliases = NEWS_CATEGORY_ALIASES[key];

  const response = await getApiV10Post({
    page: 1,
    pageSize: NEWS_PAGE_SIZE,
    sortField: "published_at",
    sortOrder: "desc",
    priorityFeatured: false,
    filters: [
      `page_config.id==${categoryId}`,
      "is_hidden==false",
      "is_active==true",
      "type==news",
      postLanguageFilter(locale),
    ].join(","),
  }).catch(() => null);

  return toNewsTabResult(response, categoryId, aliases, locale);
};

export async function News() {
  const locale = await getLocale();
  const [tinVcci, tinKinhTe, chuyenDe] = await Promise.all([
    fetchNewsTab("tinVcci", locale),
    fetchNewsTab("tinKinhTe", locale),
    fetchNewsTab("chuyenDe", locale),
  ]);

  return <NewsTabs tinVcci={tinVcci} tinKinhTe={tinKinhTe} chuyenDe={chuyenDe} />;
}

export function NewsSkeleton() {
  return (
    <div className="flex-1 animate-pulse">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="h-10 w-40 rounded bg-slate-200" />
        <div className="flex gap-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-10 w-24 rounded-full bg-slate-200" />
          ))}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.02fr)_minmax(320px,0.98fr)]">
        <div className="aspect-[1.4/1] rounded-[16px] bg-slate-200" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-24 rounded-[12px] bg-slate-200" />
          ))}
        </div>
      </div>
    </div>
  );
}
