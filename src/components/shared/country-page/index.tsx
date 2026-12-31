import { Suspense, type ReactNode } from "react";
import { ArrowLeft, FileText } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { getApiV10Partner } from "@/api/vcci-news/endpoints/partner";
import type { Country } from "@/api/vcci-news/models/country";
import type { Partner } from "@/api/vcci-news/models/partner";
import { LinkPagination } from "@/components/base/link-pagination";
import CountryFacts from "@/components/shared/country-facts";
import MarketPostList from "@/components/shared/market-post-list";
import MarketTabs from "@/components/shared/market-tabs";
import { TextSection } from "@/components/shared/post-content/components/text-section";
import { Link } from "@/i18n/navigation";
import { localizedName, pickLocalized } from "@/lib/i18n/localize";
import { fetchMarketPosts } from "@/lib/server/market";
import { MARKET_PROFILE_PATH } from "@/lib/utils/route-path";
import { readPageParam } from "@/lib/utils/search-params";
import links from "@/links";
import type { HeaderConfigRouteItem } from "@/api/vcci-news/types/route";
import { MarketPostListSkeleton } from "@/components/shared/skeletons";

type CountryPageProps = {
  country: Country;
  headerItems: HeaderConfigRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

const OPPORTUNITY_LIMIT = 6;
const ACTIVITY_PAGE_SIZE = 8;

/** File tĩnh của website (`/ho-so-thi-truong/...`) và liên kết ngoài dùng nguyên; file CMS lấy từ máy chủ file. */
const toDocumentHref = (document: Country["documents"][number]) =>
  document.file_id ? links.resolveImageUrl(document.url) : document.url;

export default async function CountryPage({ country, headerItems, pathname, searchParams }: CountryPageProps) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Market")]);
  const page = readPageParam(searchParams.page);
  const name = localizedName(country, locale);
  const summary = locale === "en" ? country.summary_en : country.summary;
  const content = (locale === "en" ? country.content_en : country.content)?.trim() ?? "";
  const hasProfile = Boolean(summary || content || country.facts.length || country.documents.length);

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-6 sm:px-6 lg:px-10 lg:pb-12">
        <MarketTabs active={MARKET_PROFILE_PATH} headerItems={headerItems} />
        <Link
          href={{ pathname: MARKET_PROFILE_PATH, query: { region: country.region.slug, country: country.slug } }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14519f] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("backToRegion", { region: localizedName(country.region, locale) })}
        </Link>
        <h1 className="mt-2 text-3xl font-bold leading-tight text-[#111827] md:text-4xl">{name}</h1>
        <div className="mt-2 h-[3px] w-16 rounded-full bg-[#f5a400]" />
        {summary ? (
          <p className="mt-5 max-w-4xl whitespace-pre-line text-lg leading-8 text-[#374151]">{summary}</p>
        ) : null}

        {country.facts.length || content ? (
          <Section title={t("marketInfo")}>
            <CountryFacts facts={country.facts} className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4" />
            {content ? (
              <div className="mt-6 overflow-hidden">
                <TextSection
                  section={{
                    id: "content",
                    type: "text",
                    content,
                    position: 1,
                    image_rows: 1,
                    image_columns: 1,
                    images: [],
                  }}
                />
              </div>
            ) : null}
          </Section>
        ) : null}

        {/* Không đặt key: khối này gồm nhiều mục, chuyển trang mà thay hết bằng skeleton thì trang bị giật */}
        <Suspense
          fallback={
            <div className="mt-12">
              <MarketPostListSkeleton count={OPPORTUNITY_LIMIT} />
            </div>
          }
        >
          <CountryActivity country={country} hasProfile={hasProfile} pathname={pathname} page={page} />
        </Suspense>

        {country.documents.length ? (
          <Section title={t("documents")}>
            <ul className="divide-y divide-[#e5edf8] rounded-2xl border border-[#e5edf8]">
              {country.documents.map((document) => (
                <li key={document.id}>
                  <a
                    href={toDocumentHref(document)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 px-5 py-4 font-medium text-[#1e2f50] transition hover:bg-[#f8fafd] hover:text-[#14519f]"
                  >
                    <FileText className="h-5 w-5 shrink-0 text-[#14519f]" />
                    {pickLocalized(document.title, document.title_en, locale)}
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-5 text-2xl font-bold text-[#111827]">{title}</h2>
      {children}
    </section>
  );
}

function PartnerCard({ partner }: { partner: Partner }) {
  const website = partner.website?.trim();
  const href = website && (/^https?:\/\//i.test(website) ? website : `https://${website}`);

  return (
    <li className="flex gap-4 rounded-2xl border border-[#e5edf8] p-4">
      {partner.logo?.path ? (
        <Image
          src={links.resolveImageUrl(partner.logo.path)}
          alt=""
          width={64}
          height={64}
          className="size-16 shrink-0 object-contain"
        />
      ) : null}
      <div className="min-w-0">
        <h3 className="font-bold leading-snug text-[#1e2f50]">{partner.name}</h3>
        {partner.description ? (
          <p className="mt-1 line-clamp-3 text-sm leading-6 text-[#5f6875]">{partner.description}</p>
        ) : null}
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="mt-1 block truncate text-sm text-[#14519f] hover:underline"
          >
            {website}
          </a>
        ) : null}
      </div>
    </li>
  );
}

type CountryActivityProps = {
  country: Country;
  /** Hồ sơ đã có nội dung tĩnh thì không hiện thông báo "đang cập nhật" */
  hasProfile: boolean;
  pathname: string;
  page: number;
};

/** Cơ hội, hoạt động và đối tác của quốc gia */
async function CountryActivity({ country, hasProfile, pathname, page }: CountryActivityProps) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Market")]);
  const countryFilter = `country.id==${country.id}`;

  const [opportunities, activities, partnersResponse] = await Promise.all([
    fetchMarketPosts({
      filters: [countryFilter, "market_section==opportunity"],
      locale,
      pageSize: OPPORTUNITY_LIMIT,
    }),
    fetchMarketPosts({
      filters: [countryFilter, "market_section==activity"],
      locale,
      page,
      pageSize: ACTIVITY_PAGE_SIZE,
    }),
    getApiV10Partner({ country_id: country.id, page: 1, pageSize: 100 }).catch(() => null),
  ]);
  const partners = partnersResponse?.responseData?.rows ?? [];
  const activityPages = Math.max(1, Math.ceil(activities.count / ACTIVITY_PAGE_SIZE));

  return (
    <>
      {!hasProfile && !opportunities.count && !activities.count && !partners.length ? (
        <p className="mt-8 rounded-2xl border border-[#edf1f5] px-6 py-12 text-center text-gray-600">
          {t("profileUpdating")}
        </p>
      ) : null}

      {opportunities.posts.length ? (
        <Section title={t("opportunities")}>
          <MarketPostList posts={opportunities.posts} />
          {opportunities.count > OPPORTUNITY_LIMIT ? (
            <Link
              href={{ pathname: "/co-hoi-giao-thuong", query: { country: country.slug } }}
              className="mt-6 inline-block font-semibold text-[#14519f] hover:underline"
            >
              {t("viewAllOpportunities")}
            </Link>
          ) : null}
        </Section>
      ) : null}

      {activities.count ? (
        <Section title={t("activities")}>
          <MarketPostList posts={activities.posts} />
          <div className="flex justify-center pt-8">
            <LinkPagination page={Math.min(page, activityPages)} pageCount={activityPages} pathname={pathname} />
          </div>
        </Section>
      ) : null}

      {partners.length ? (
        <Section title={t("partners")}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {partners.map((partner) => (
              <PartnerCard key={partner.id} partner={partner} />
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}
