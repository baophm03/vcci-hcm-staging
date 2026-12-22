import { getLocale } from "next-intl/server";
import { withPostLanguage } from "@/lib/i18n/localize";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { RawPost } from "@/api/vcci-news/types/post-raw";
import type { PagedResult } from "@/api/vcci-news/types/paged-result";
import {
} from "@/lib/utils/post";
import { postPath } from "@/lib/utils/route-path";
import { MOCK_HOME_POSTS } from "@/mockdata/home-posts";
import dayjs from "dayjs";
import { ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

const CATEGORY_ID = "0a460499-89c1-4f52-8592-1fb7bb69c4a2";
const SECTION_LINK_FALLBACK = "/xuc-tien-thuong-mai/co-hoi-kinh-doanh";

const SECTION_PARAMS = {
  page: 1,
  pageSize: 3,
  sortField: "published_at",
  sortOrder: "desc",
  priorityFeatured: false,
  filters: [
    `page_config.id==${CATEGORY_ID}`,
    "is_hidden==false",
    "is_active==true",
    "type==news",
  ].join(","),
} as const;

type BusinessOpportunityItem = {
  id: string;
  title: string;
  path: string;
  createdAt: string;
  publishedAt: string;
};

const toBusinessOpportunityItem = (post: RawPost): BusinessOpportunityItem => {
  const title = String(post.title ?? "").trim();

  return {
    id: String(post.id ?? ""),
    title,
    path: postPath(post.slug),
    createdAt: String(post.created_at ?? ""),
    publishedAt: String(post.published_at ?? post.published_at ?? post.created_at ?? ""),
  };
};

const resolveSectionLink = (posts: RawPost[]) => {
  return posts[0]?.page_configs?.find((pageConfig) => pageConfig?.path)?.path || SECTION_LINK_FALLBACK;
};

const fetchBusinessOpportunityPosts = async (locale: string): Promise<{
  posts: BusinessOpportunityItem[];
  sectionLink: string;
}> => {
  try {
    const response = await getApiV10Post(withPostLanguage(SECTION_PARAMS, locale));
    const rows =
      (response as PagedResult<RawPost> | undefined)?.responseData?.rows ?? [];

    if (rows.length === 0) throw new Error("Empty rows");

    return {
      posts: rows.map(toBusinessOpportunityItem),
      sectionLink: resolveSectionLink(rows),
    };
  } catch (error) {
    console.warn(
      "[BusinessOpportunities] CMS unavailable, falling back to mock data",
      error,
    );

    const mockPosts = MOCK_HOME_POSTS.filter((item) =>
      item.page_configs.some((pageConfig) => pageConfig.id === CATEGORY_ID),
    );

    return {
      posts: mockPosts.map((item) => ({
        id: item.id,
        title: item.title,
        path: item.path,
        createdAt: item.createdAt,
        publishedAt: item.publishedAt,
      })),
      sectionLink:
        mockPosts[0]?.page_configs.find(
          (pageConfig) => pageConfig.id === CATEGORY_ID,
        )?.path ?? SECTION_LINK_FALLBACK,
    };
  }
};

export function BusinessOpportunitiesSkeleton() {
  const t = useTranslations("Home");
  return (
    <section className="flex flex-1 flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">
            {t("businessOpportunities")}
          </h2>
          <div className="mt-2.5 h-[4px] w-[40px] rounded-full bg-[#f7b500]" />
        </div>
        <ChevronRight className="h-5 w-5 text-[#24469c]" />
      </div>

      <div className="flex min-h-[270px] flex-1 flex-col gap-2.5">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={`business-skeleton-${index}`}
            className={`flex min-h-[58px] gap-3 rounded-[16px] px-0.5 py-1 ${index === 0 ? "pt-0.5" : ""}`}
          >
            <span className="mt-1 h-[40px] w-[2px] shrink-0 rounded-full bg-[#f7b500]/40" />
            <div className="min-w-0 flex-1">
              <div className="h-5 w-5/6 animate-pulse rounded bg-[#eef3fb]" />
              <div className="mt-1.5 h-4 w-24 animate-pulse rounded bg-[#f4f7fb]" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export async function BusinessOpportunities() {
  const t = await getTranslations("Home");
  const { posts, sectionLink } = await fetchBusinessOpportunityPosts(await getLocale());
  const listSlots = Array.from({ length: 3 }, (_, index) => posts[index] ?? null);

  return (
    <section className="flex flex-1 flex-col">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">
            {t("businessOpportunities")}
          </h2>
          <div className="mt-2.5 h-1 w-10 rounded-full bg-[#f7b500]" />
        </div>

        <Link
          href={sectionLink}
          className="text-[#24469c] transition-colors hover:text-[#1b55a1]"
        >
          <ChevronRight className="h-5 w-5" />
        </Link>
      </div>

      <div className="flex min-h-[270px] flex-1 flex-col gap-2.5">
        {listSlots.map((item, index) =>
          item ? (
            <Link
              key={item.id}
              href={item.path}
              className={`group flex min-h-[58px] gap-3 rounded-[16px] pr-4 py-3 transition-all duration-200 hover:bg-[#f5f7fb] hover:shadow-[0_10px_24px_rgba(36,70,156,0.08)] ${index === 0 ? "pt-3.5" : ""
                }`}
            >
              <span className="mt-1 h-[40px] w-[2px] shrink-0 rounded-full bg-[#f7b500] transition-opacity duration-200 group-hover:opacity-0" />

              <div className="hidden min-w-0 group-hover:block">
                <h3 className="line-clamp-2 text-[15px] font-bold leading-[1.45] text-[#264798] md:text-[16px]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13px] text-[#9aa8c1]">
                  {dayjs(item.publishedAt || item.createdAt).format("DD/MM/YYYY")}
                </p>
              </div>

              <div className="min-w-0 group-hover:hidden">
                <h3 className="line-clamp-2 text-[15px] leading-[1.45] text-[#264798] md:text-[16px]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[13px] text-[#9aa8c1]">
                  {dayjs(item.publishedAt || item.createdAt).format("DD/MM/YYYY")}
                </p>
              </div>
            </Link>
          ) : (
            <div
              key={`business-placeholder-${index}`}
              className={`flex min-h-[58px] gap-3 rounded-[16px] px-0.5 py-1 ${index === 0 ? "pt-0.5" : ""}`}
            >
              <span className="mt-1 h-[40px] w-[2px] shrink-0 rounded-full bg-[#f7b500]/40" />
              <div className="min-w-0 flex-1">
                <div className="h-5 w-5/6 rounded bg-[#eef3fb]" />
                <div className="mt-1.5 h-4 w-24 rounded bg-[#f4f7fb]" />
              </div>
            </div>
          ),
        )}
      </div>
    </section>
  );
}