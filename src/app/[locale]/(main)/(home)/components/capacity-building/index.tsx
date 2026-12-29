import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import dayjs from "dayjs";
import { ChevronRight } from "lucide-react";
import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { PagedResult } from "@/api/vcci-news/types/paged-result";
import type { RawPostWithContentAndThumbnail } from "@/api/vcci-news/types/post-raw";
import { Link } from "@/i18n/navigation";
import { localizedName, withPostLanguage } from "@/lib/i18n/localize";
import { resolvePostThumbnail, stripHtml } from "@/lib/utils/post";
import { postPath } from "@/lib/utils/route-path";
import { CapacityBuildingSwiper, type CapacityBuildingPost } from "./capacity-building-swiper";

/** Pages under the "Phát triển và nâng cao năng lực" menu (fixed ids from BE lib/restructure-pages/plan.ts). */
const PAGE_IDS = [
  "b81d7188-dc27-57b2-8587-e89fbc75a166", // /phat-trien-ben-vung
  "a2fc5747-6f36-5376-8f8e-020738dea668", // /chuyen-doi-so
  "7544f241-5c45-536d-8404-64eef536f99e", // /phat-trien-ky-nang
  "3c88cffd-3223-555f-8b9e-20eadd6c8d9a", // /nang-suat-an-toan-lao-dong
  "d7b35303-88c2-584d-89e9-4e877747f9c9", // /binh-dang-gioi
  "fe9e4dbf-4f6d-5f8a-8c23-08bc406d88bd", // /kinh-te-cham-soc
  "ddb0b3d6-cdf0-5fa7-8afe-eb340c47410e", // /chuoi-gia-tri-hoi-nhap
];
const SECTION_LINK = "/nang-cao-nang-luc/phat-trien-ben-vung";
const MAX_POSTS = 30;
const EXCERPT_LENGTH = 180;

const SECTION_PARAMS = {
  page: 1,
  pageSize: MAX_POSTS,
  sortField: "published_at",
  sortOrder: "desc",
  priorityFeatured: false,
  filters: [
    `page_config.id==(${PAGE_IDS.join("|")})`,
    "is_hidden==false",
    "is_active==true",
    "type==news",
  ].join(","),
} as const;

const toCapacityBuildingPost = (
  post: RawPostWithContentAndThumbnail,
  locale: string,
): CapacityBuildingPost => {
  // A post can also belong to other pages (e.g. /tin-vcci): label it with the page of this section.
  const page = post.page_configs?.find((item) => PAGE_IDS.includes(String(item.id)));
  const publishedAt = post.published_at ?? post.created_at;

  return {
    id: String(post.id ?? ""),
    title: String(post.title ?? "").trim(),
    path: postPath(post.slug),
    categoryName: localizedName(page, locale),
    dateLabel: publishedAt ? dayjs(publishedAt).format("DD/MM/YYYY") : "",
    excerpt: (stripHtml(post.summary) || stripHtml(post.content)).slice(0, EXCERPT_LENGTH),
    thumbnailUrl: resolvePostThumbnail(post),
  };
};

function CapacityBuildingShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl bg-[#fdebb5] p-4 md:p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="client-section-title uppercase text-[#20449a]">{title}</h2>
          <div className="mt-2.5 h-[4px] w-[60px] rounded-full bg-[#f7b500]" />
        </div>

        <Link
          href={SECTION_LINK}
          aria-label={title}
          className="text-[#20449a] transition-colors hover:text-[#1b55a1]"
        >
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </Link>
      </div>
      {children}
    </section>
  );
}

export function CapacityBuildingSkeleton() {
  const t = useTranslations("Home");
  return (
    <CapacityBuildingShell title={t("capacityBuilding")}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={`capacity-building-skeleton-${index}`}
            className={`overflow-hidden rounded-xl bg-white ${["", "hidden sm:block", "hidden lg:block"][index]}`}
          >
            <div className="aspect-[3/2] animate-pulse bg-[#eef3fb]" />
            <div className="h-[168px] space-y-2 p-4">
              <div className="h-5 w-5/6 animate-pulse rounded bg-[#eef3fb]" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-[#f4f7fb]" />
            </div>
          </div>
        ))}
      </div>
    </CapacityBuildingShell>
  );
}

export async function CapacityBuilding() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const response = await getApiV10Post(withPostLanguage(SECTION_PARAMS, locale)).catch(() => null);
  const rows =
    (response as PagedResult<RawPostWithContentAndThumbnail> | null)?.responseData?.rows ?? [];
  const posts = rows.map((post) => toCapacityBuildingPost(post, locale));

  return (
    <CapacityBuildingShell title={t("Home.capacityBuilding")}>
      {posts.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#1e2f5e]">{t("Common.noData")}</p>
      ) : (
        <CapacityBuildingSwiper posts={posts} />
      )}
    </CapacityBuildingShell>
  );
}
