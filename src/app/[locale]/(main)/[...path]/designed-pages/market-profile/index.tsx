import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { getApiV10MarketRegion } from "@/api/vcci-news/endpoints/country";
import type { MarketRegion } from "@/api/vcci-news/models/marketRegion";
import type { MarketRegionCountriesItem } from "@/api/vcci-news/models/marketRegionCountriesItem";
import CountryFacts from "@/components/shared/country-facts";
import MarketPostList from "@/components/shared/market-post-list";
import MarketTabs from "@/components/shared/market-tabs";
import { Link } from "@/i18n/navigation";
import { localizedName } from "@/lib/i18n/localize";
import { fetchMarketPosts } from "@/lib/server/market";
import { formatVnDate } from "@/lib/utils/datetime";
import { MARKET_PROFILE_PATH, countryPath, postPath } from "@/lib/utils/route-path";
import { readSearchParam } from "@/lib/utils/search-params";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";
import { BlocksSkeleton, MarketPostListSkeleton } from "@/components/shared/skeletons";
import { PersistentSuspense } from "@/components/shared/persistent-suspense";

type MarketProfileProps = {
  headerItems: HeaderConfigRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

const PANEL_POSTS = 3;
const REGION_POSTS = 6;

export default async function MarketProfile({ headerItems, pathname, searchParams }: MarketProfileProps) {
  const t = await getTranslations("Market");

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-10 lg:pb-10">
        <MarketTabs active={MARKET_PROFILE_PATH} headerItems={headerItems} />
        <h1 className="text-3xl font-bold leading-tight text-[#111827] md:text-4xl">{t("tabProfile")}</h1>
        <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />

        {/* Không đặt key: chọn quốc gia khác thì giữ nguyên bản đồ, chỉ phần bài viết tải lại */}
        <Suspense fallback={<RegionExplorerSkeleton />}>
          <RegionExplorer pathname={pathname} searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

function RegionExplorerSkeleton() {
  return (
    <>
      <BlocksSkeleton count={5} className="mt-6 flex flex-wrap gap-2" itemClassName="h-[38px] w-28 rounded-lg" />
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <BlocksSkeleton itemClassName="aspect-[4/3] rounded-2xl" />
        <BlocksSkeleton itemClassName="h-72 rounded-2xl" />
      </div>
    </>
  );
}

async function RegionExplorer({ pathname, searchParams }: Pick<MarketProfileProps, "pathname" | "searchParams">) {
  const [locale, t, response] = await Promise.all([
    getLocale(),
    getTranslations("Market"),
    getApiV10MarketRegion().catch(() => null),
  ]);
  const regions = response?.responseData ?? [];

  const countrySlug = readSearchParam(searchParams.country);
  const regionSlug = readSearchParam(searchParams.region);
  const region =
    regions.find((item) => item.countries.some((country) => country.slug === countrySlug)) ??
    regions.find((item) => item.slug === regionSlug) ??
    regions[0];
  const country = region?.countries.find((item) => item.slug === countrySlug);

  if (!region) {
    return (
      <p className="mt-8 rounded-2xl border border-[#edf1f5] px-6 py-12 text-center text-gray-600">
        {t("dataUpdating")}
      </p>
    );
  }

  return (
    <>
      <nav aria-label={t("region")} className="mt-6 flex flex-wrap gap-2">
        {regions.map((item) => (
          <Link
            key={item.id}
            href={{ pathname, query: { region: item.slug } }}
            scroll={false}
            aria-current={item.id === region.id ? "true" : undefined}
            className={`rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
              item.id === region.id
                ? "border-[#2450b5] bg-[#2450b5] text-white"
                : "border-[#dce7f7] bg-white text-[#40506b] hover:border-[#2450b5] hover:text-[#2450b5]"
            }`}
          >
            {localizedName(item, locale)}
          </Link>
        ))}
      </nav>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <section className="overflow-hidden rounded-2xl border border-[#dce7f7] bg-[#f3f7ff]">
          <ul className="flex flex-wrap gap-2 p-4">
            {region.countries.map((item) => (
              <li key={item.id}>
                <Link
                  href={{ pathname, query: { region: region.slug, country: item.slug } }}
                  scroll={false}
                  aria-current={item.id === country?.id ? "true" : undefined}
                  className={`inline-flex rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                    item.id === country?.id
                      ? "bg-[#f5a400] text-[#1b2540]"
                      : "bg-white text-[#1e3768] hover:bg-[#e3ecff]"
                  }`}
                >
                  {localizedName(item, locale)}
                </Link>
              </li>
            ))}
          </ul>
          {region.map_image ? (
            <Image
              src={region.map_image}
              alt={t("mapAlt", { region: localizedName(region, locale) })}
              width={1200}
              height={900}
              sizes="(min-width: 1024px) 65vw, 100vw"
              className="h-auto w-full"
            />
          ) : null}
        </section>

        <aside className="rounded-2xl border border-[#dce7f7] bg-white p-5 sm:p-6" aria-live="polite">
          {country ? (
            <CountryPanel country={country} locale={locale} t={t} />
          ) : (
            <RegionPanel region={region} locale={locale} hint={t("pickCountry")} />
          )}
        </aside>
      </div>

      <PersistentSuspense
        resetKey={region.id}
        fallback={
          <div className="mt-12">
            <MarketPostListSkeleton count={REGION_POSTS} />
          </div>
        }
      >
        <RegionPosts region={region} />
      </PersistentSuspense>
    </>
  );
}

function RegionPanel({ region, locale, hint }: { region: MarketRegion; locale: string; hint: string }) {
  const description = locale === "en" ? region.description_en : region.description;

  return (
    <>
      <h2 className="text-2xl font-bold text-[#1f2a44]">{localizedName(region, locale)}</h2>
      {description ? <p className="mt-3 leading-7 text-[#5b6880]">{description}</p> : null}
      <p className="mt-4 text-sm font-medium text-[#14519f]">{hint}</p>
    </>
  );
}

function CountryPanel({
  country,
  locale,
  t,
}: {
  country: MarketRegionCountriesItem;
  locale: string;
  t: Awaited<ReturnType<typeof getTranslations<"Market">>>;
}) {
  const summary = locale === "en" ? country.summary_en : country.summary;

  return (
    <>
      <h2 className="text-2xl font-bold text-[#1f2a44]">{localizedName(country, locale)}</h2>
      {summary ? <p className="mt-3 whitespace-pre-line leading-7 text-[#5b6880]">{summary}</p> : null}
      <CountryFacts facts={country.facts} className="mt-3" />
      <Suspense
        key={country.id}
        fallback={
          <BlocksSkeleton count={PANEL_POSTS} className="mt-5 space-y-3" itemClassName="h-12 rounded" />
        }
      >
        <CountryLatestPosts country={country} hasProfile={Boolean(summary || country.facts.length)} />
      </Suspense>
      <Link
        href={countryPath(country.slug)}
        className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-[#14519f] px-5 py-3 font-semibold text-white transition hover:bg-[#0f4386]"
      >
        {t("viewProfile")}
      </Link>
    </>
  );
}

async function CountryLatestPosts({ country, hasProfile }: { country: MarketRegionCountriesItem; hasProfile: boolean }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Market")]);
  const { posts } = await fetchMarketPosts({ filters: [`country.id==${country.id}`], locale, pageSize: PANEL_POSTS });

  return (
    <>
      {posts.length ? (
        <div className="mt-5">
          <h3 className="font-bold text-[#1f2a44]">{t("latestPosts")}</h3>
          <ul className="mt-2 space-y-3">
            {posts.map((post) => (
              <li key={post.id}>
                <Link href={postPath(post.slug)} className="group block">
                  <span className="line-clamp-2 text-[15px] font-medium leading-6 text-[#25344f] group-hover:text-[#14519f]">
                    {post.title}
                  </span>
                  <span className="text-xs text-[#6b7480]">{formatVnDate(post.published_at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {!hasProfile && !posts.length ? (
        <p className="mt-3 text-[#5b6880]">{t("profileUpdating")}</p>
      ) : null}
    </>
  );
}

async function RegionPosts({ region }: { region: MarketRegion }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Market")]);
  const { posts } = await fetchMarketPosts({ filters: [`region.id==${region.id}`], locale, pageSize: REGION_POSTS });
  if (!posts.length) return null;

  return (
    <section className="mt-12">
      <h2 className="mb-6 text-2xl font-bold text-[#111827]">
        {t("regionPosts", { region: localizedName(region, locale) })}
      </h2>
      <MarketPostList posts={posts} />
    </section>
  );
}
