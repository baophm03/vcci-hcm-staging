import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getApiV10Partner } from "@/api/vcci-news/endpoints/partner";
import type { Partner } from "@/api/vcci-news/models/partner";
import { resolveCmsFileUrl } from "@/lib/utils/file";
import { PartnersSwiper, type PartnerLogoItem } from "./partners-swiper";

const PARTNER_PAGE_SIZE = 100;
const PARTNER_DISPLAY_LIMIT = 5;

const normalizeWebsiteUrl = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

function PartnersShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className="w-full">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">{title}</h2>
          <div className="mt-2.5 h-[4px] w-[40px] rounded-full bg-[#f7b500]" />
        </div>
      </div>

      {children}
    </aside>
  );
}

export function PartnersSkeleton() {
  const t = useTranslations("Home");

  return (
    <PartnersShell title={t("partners")}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
        {Array.from({ length: PARTNER_DISPLAY_LIMIT }, (_, index) => (
          <div
            key={`partner-skeleton-${index}`}
            className="h-[150px] animate-pulse rounded-[16px] bg-[#edf1f7]"
          />
        ))}
      </div>
    </PartnersShell>
  );
}

const toPartnerLogoItem = (partner: Partner): PartnerLogoItem => ({
  id: String(partner.id ?? ""),
  name: partner.name ?? "",
  logoUrl: partner.logo?.path?.trim()
    ? resolveCmsFileUrl(partner.logo.path.trim())
    : null,
  websiteUrl: normalizeWebsiteUrl(partner.website),
});

export async function Partners() {
  const t = await getTranslations();
  const response = await getApiV10Partner({
    page: 1,
    pageSize: PARTNER_PAGE_SIZE,
    sortField: "sort_order",
    sortOrder: "asc",
  }).catch(() => null);

  const partners = (response?.responseData?.rows ?? [])
    .slice(0, PARTNER_PAGE_SIZE)
    .map(toPartnerLogoItem);

  return (
    <PartnersShell title={t("Home.partners")}>
      {partners.length === 0 ? (
        <div className="rounded-[16px] border border-[#e5ebf4] bg-white px-5 py-10 text-center text-sm text-slate-500">
          {t("Common.noData")}
        </div>
      ) : (
        <PartnersSwiper partners={partners} />
      )}
    </PartnersShell>
  );
}
