import Image from "next/image";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Building2, Globe } from "lucide-react";
import { getApiV10Partner } from "@/api/vcci-news/endpoints/partner";
import type { Partner } from "@/api/vcci-news/models/partner";
import { resolveCmsFileUrl } from "@/lib/utils/file";

const PARTNER_LIMIT = 4;

const normalizeWebsiteUrl = (value?: string | null) => {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const displayWebsite = (value?: string | null) =>
  value?.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "") ?? "";

function PartnersShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className="flex w-full flex-col xl:contents">
      <div className="mb-5 flex items-start justify-between gap-3 xl:col-start-2 xl:row-start-1 xl:mb-0">
        <div>
          <h2 className="client-section-title uppercase text-[#24469c]">{title}</h2>
          <div className="mt-2.5 h-[4px] w-[40px] rounded-full bg-[#f7b500]" />
        </div>
      </div>

      <div className="xl:col-start-2 xl:row-start-2">{children}</div>
    </aside>
  );
}

export function PartnersSkeleton() {
  const t = useTranslations("Home");

  return (
    <PartnersShell title={t("partners")}>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: PARTNER_LIMIT }, (_, index) => (
          <div
            key={`partner-skeleton-${index}`}
            className="h-[230px] animate-pulse rounded-[16px] bg-[#edf1f7]"
          />
        ))}
      </div>
    </PartnersShell>
  );
}

function PartnerCard({ partner }: { partner: Partner }) {
  const bannerPath = partner.banner?.path?.trim();
  const logoPath = partner.logo?.path?.trim();
  const websiteUrl = normalizeWebsiteUrl(partner.website);
  const contactLine = [partner.contact_name, partner.contact_phone]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(" · ");

  const card = (
    <article className="flex h-full flex-col overflow-hidden rounded-[16px] border border-[#e5ebf4] bg-white shadow-[0_10px_22px_rgba(31,59,124,0.06)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_16px_30px_rgba(31,59,124,0.12)]">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#f4f7fc]">
        {bannerPath ? (
          <Image
            src={resolveCmsFileUrl(bannerPath)}
            alt={partner.name}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 92vw"
            className="object-cover"
          />
        ) : logoPath ? (
          <Image
            src={resolveCmsFileUrl(logoPath)}
            alt={partner.name}
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 92vw"
            className="object-contain p-4"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Building2 className="h-8 w-8 text-[#24469c]/35" />
          </div>
        )}

        {bannerPath && logoPath ? (
          <span className="absolute left-2.5 top-2.5 flex h-10 w-14 items-center justify-center overflow-hidden rounded-lg bg-white/95 p-1 shadow-[0_6px_16px_rgba(31,59,124,0.16)]">
            <Image
              src={resolveCmsFileUrl(logoPath)}
              alt=""
              width={56}
              height={40}
              className="h-full w-full object-contain"
            />
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 px-3.5 py-3">
        <h3 className="line-clamp-2 min-h-[40px] text-[14px] font-semibold leading-5 text-[#1e3a7d]">
          {partner.name}
        </h3>

        {contactLine ? (
          <p className="line-clamp-1 text-xs text-slate-600">{contactLine}</p>
        ) : null}

        {websiteUrl ? (
          <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-[#24469c]">
            <Globe className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{displayWebsite(partner.website)}</span>
          </span>
        ) : null}
      </div>
    </article>
  );

  if (!websiteUrl) return card;

  return (
    <a
      href={websiteUrl}
      target="_blank"
      rel="noreferrer"
      className="group block h-full"
      aria-label={`${partner.name} - ${displayWebsite(partner.website)}`}
    >
      {card}
    </a>
  );
}

export async function Partners() {
  const t = await getTranslations();
  const response = await getApiV10Partner({
    page: 1,
    pageSize: PARTNER_LIMIT,
    sortField: "sort_order",
    sortOrder: "asc",
  }).catch(() => null);

  const partners = (response?.responseData?.rows ?? []).slice(0, PARTNER_LIMIT);

  return (
    <PartnersShell title={t("Home.partners")}>
      {partners.length === 0 ? (
        <div className="rounded-[16px] border border-[#e5ebf4] bg-white px-5 py-10 text-center text-sm text-slate-500">
          {t("Common.noData")}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {partners.map((partner) => (
            <PartnerCard key={partner.id} partner={partner} />
          ))}
        </div>
      )}
    </PartnersShell>
  );
}
