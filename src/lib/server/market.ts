import { getApiV10Post } from "@/api/vcci-news/endpoints/post";
import type { MarketRef } from "@/api/vcci-news/models/marketRef";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { postLanguageFilter } from "@/lib/i18n/localize";

export type MarketPost = DynamicPostItem & { countries?: MarketRef[] };

/** Bài tin tức đang hiển thị khớp bộ lọc thị trường (`country.id`, `region.id`, `sector.id`, `market_section`). */
export async function fetchMarketPosts({
  filters,
  locale,
  page = 1,
  pageSize,
}: {
  filters: (string | false | undefined)[];
  locale: string;
  page?: number;
  pageSize: number;
}): Promise<{ posts: MarketPost[]; count: number }> {
  const response = await getApiV10Post({
    page,
    pageSize,
    sortField: "published_at",
    sortOrder: "desc",
    priorityFeatured: false,
    filters: [...filters, "is_hidden==false", "is_active==true", "type==news", postLanguageFilter(locale)]
      .filter(Boolean)
      .join(","),
  }).catch(() => null);

  const rows = (response?.responseData?.rows ?? []) as unknown as MarketPost[];
  return {
    posts: rows.filter((item) => item.id && item.title),
    count: Number(response?.responseData?.count ?? 0),
  };
}
