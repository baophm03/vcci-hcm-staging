import Header, { type SocialLinkData } from "@/components/layout/main/header";
import Footer from "@/components/layout/main/footer";
import React from "react";
import { getLocale } from "next-intl/server";
import ScrollToTopButton from "@/components/layout/main/ScrollToTopButton";
import { buildHeaderMenuTree } from "@/components/layout/main/menu-tree";
import { getApiV10Logo } from "@/api/vcci-news/endpoints/logo";
import { getApiV10SiteInformation } from "@/api/vcci-news/endpoints/site-information";
import type { Category } from "@/api/vcci-news/models/category";
import type { Logo } from "@/api/vcci-news/models/logo";
import { loadCategoryRows } from "@/lib/server/cms";
import { getCategoryFallbackResponse } from "@/mockdata/categories";

export default async function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [locale, categoryRows, logoResponse, siteInformationResponse] = await Promise.all([
    getLocale(),
    loadCategoryRows(),
    getApiV10Logo({ page: 1, pageSize: 1, sortField: "updated_at", sortOrder: "desc" }).catch(() => null),
    getApiV10SiteInformation().catch(() => null),
  ]);

  const menuItems = buildHeaderMenuTree(
    categoryRows ?? (getCategoryFallbackResponse().responseData.rows as unknown as Category[]),
    locale,
  );

  const logo = (logoResponse?.responseData?.rows?.[0] ?? null) as Logo | null;

  const siteInformation = siteInformationResponse?.responseData;
  const socials: SocialLinkData[] = (siteInformation?.socials ?? siteInformation?.link_socials ?? [])
    .filter((item) => item?.is_active && item?.url)
    .sort((left, right) => (left.sort_order ?? 0) - (right.sort_order ?? 0))
    .map((item) => {
      const iconKey = item.icon_key || item.platform || item.label || "";
      return { key: item.id || iconKey, url: item.url ?? "", iconKey };
    });

  return (
    <main className="flex flex-col min-h-screen bg-white">
      <Header
        menuItems={menuItems}
        currentLogo={logo ? { logo_url: logo.logo_url, logo_name: logo.logo_name } : null}
        socials={socials}
      />
      <div className="flex-1">{children}</div>
      <ScrollToTopButton />
      <Footer socials={socials} />
    </main>
  );
}
