import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { getApiV10MarketRegion } from "@/api/vcci-news/endpoints/country";
import { getApiV10Sector } from "@/api/vcci-news/endpoints/sector";
import { LinkPagination } from "@/components/base/link-pagination";
import MarketPostList from "@/components/shared/market-post-list";
import MarketTabs from "@/components/shared/market-tabs";
import { localizedName } from "@/lib/i18n/localize";
import { fetchMarketPosts } from "@/lib/server/market";
import { readPageParam, readSearchParam } from "@/lib/utils/search-params";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";
import { OpportunityFilter } from "./_components/opportunity-filter";
import { BlocksSkeleton, MarketPostListSkeleton } from "@/components/shared/skeletons";

type TradeOpportunitiesProps = {
  title: string;
  headerItems: HeaderConfigRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

const PAGE_SIZE = 10;

export default function TradeOpportunities({ title, headerItems, pathname, searchParams }: TradeOpportunitiesProps) {
  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-10 lg:pb-10">
        <MarketTabs active="/co-hoi-giao-thuong" headerItems={headerItems} />
        <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">{title}</h1>
        <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />

        {/* Không đặt key: đổi bộ lọc chỉ tải lại danh sách bài, giữ nguyên form lọc */}
        <Suspense
          fallback={
            <>
              <BlocksSkeleton className="my-8" itemClassName="h-[330px] rounded-2xl sm:h-[190px] lg:h-[108px]" />
              <MarketPostListSkeleton count={PAGE_SIZE} />
            </>
          }
        >
          <FilteredOpportunities pathname={pathname} searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function FilteredOpportunities({
  pathname,
  searchParams,
}: Pick<TradeOpportunitiesProps, "pathname" | "searchParams">) {
  const [locale, regionsResponse, sectorsResponse] = await Promise.all([
    getLocale(),
    getApiV10MarketRegion().catch(() => null),
    getApiV10Sector().catch(() => null),
  ]);
  const regions = regionsResponse?.responseData ?? [];
  const sectors = sectorsResponse?.responseData ?? [];

  // Tham số không khớp danh sách thì bỏ qua. Chọn quốc gia thì khu vực luôn là khu vực của quốc gia đó
  const countrySlug = readSearchParam(searchParams.country);
  const regionSlug = readSearchParam(searchParams.region);
  const region =
    regions.find((item) => item.countries.some((country) => country.slug === countrySlug)) ??
    regions.find((item) => item.slug === regionSlug);
  const country = region?.countries.find((item) => item.slug === countrySlug);
  const sector = sectors.find((item) => item.slug === readSearchParam(searchParams.sector));
  const keyword = readSearchParam(searchParams.q).trim();
  const page = readPageParam(searchParams.page);

  const filters = [
    "market_section==opportunity",
    country ? `country.id==${country.id}` : region && `region.id==${region.id}`,
    sector && `sector.id==${sector.id}`,
    keyword && `title@=${keyword}`,
  ];

  const current = {
    region: region?.slug ?? "",
    country: country?.slug ?? "",
    sector: sector?.slug ?? "",
    q: keyword,
  };
  const toOption = (item: { slug: string; name: string; name_en?: string | null }) => ({
    slug: item.slug,
    name: localizedName(item, locale),
  });

  return (
    <>
      <OpportunityFilter
        key={JSON.stringify(current)}
        pathname={pathname}
        current={current}
        regions={regions.map((item) => ({ ...toOption(item), countries: item.countries.map(toOption) }))}
        sectors={sectors.map(toOption)}
      />
      <Suspense key={JSON.stringify({ ...current, page })} fallback={<MarketPostListSkeleton count={PAGE_SIZE} />}>
        <OpportunityList filters={filters} pathname={pathname} query={current} page={page} />
      </Suspense>
    </>
  );
}

type OpportunityListProps = {
  filters: Parameters<typeof fetchMarketPosts>[0]["filters"];
  pathname: string;
  query: Record<string, string>;
  page: number;
};

async function OpportunityList({ filters, pathname, query, page }: OpportunityListProps) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Market")]);
  const { posts, count } = await fetchMarketPosts({ filters, locale, page, pageSize: PAGE_SIZE });
  const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <>
      {posts.length ? (
        <MarketPostList posts={posts} />
      ) : (
        <p className="rounded-2xl border border-[#edf1f5] px-6 py-12 text-center text-gray-600">
          {t("noOpportunities")}
        </p>
      )}
      <div className="flex justify-center pt-10">
        <LinkPagination page={Math.min(page, pageCount)} pageCount={pageCount} pathname={pathname} query={query} />
      </div>
    </>
  );
}
