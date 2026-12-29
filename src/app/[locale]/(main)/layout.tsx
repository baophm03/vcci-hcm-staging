import Header, { type SocialLinkData } from "@/components/layout/main/header";
import Footer from "@/components/layout/main/footer";
import React from "react";
import { getLocale } from "next-intl/server";
import ScrollToTopButton from "@/components/layout/main/ScrollToTopButton";
import { buildHeaderMenuTree } from "@/components/layout/main/menu-tree";
import { getApiV10Logo } from "@/api/vcci-news/endpoints/logo";
import { getApiV10SiteInformation } from "@/api/vcci-news/endpoints/site-information";
import type { HeaderConfig } from "@/api/vcci-news/models/headerConfig";
import type { Logo } from "@/api/vcci-news/models/logo";
import { loadHeaderConfigRows } from "@/lib/server/cms";
import { getHeaderConfigFallbackResponse } from "@/mockdata/header-config-rows";

const loadMenuItems = async (locale: string) => {
  const rows = await loadHeaderConfigRows();
  return buildHeaderMenuTree(
    rows ?? (getHeaderConfigFallbackResponse().responseData.rows as unknown as HeaderConfig[]),
    locale,
  );
};

const loadLogo = async () => {
  const response = await getApiV10Logo({
    page: 1,
    pageSize: 1,
    sortField: "updated_at",
    sortOrder: "desc",
  }).catch(() => null);
  const logo = (response?.responseData?.rows?.[0] ?? null) as Logo | null;
  return logo ? { logo_url: logo.logo_url, logo_name: logo.logo_name } : null;
};

const loadSocials = async (): Promise<SocialLinkData[]> => {
  const response = await getApiV10SiteInformation().catch(() => null);
  const siteInformation = response?.responseData;
  return (siteInformation?.socials ?? siteInformation?.link_socials ?? [])
    .filter((item) => item?.is_active && item?.url)
    .sort((left, right) => (left.sort_order ?? 0) - (right.sort_order ?? 0))
    .map((item) => {
      const iconKey = item.icon_key || item.platform || item.label || "";
      return { key: item.id || iconKey, url: item.url ?? "", iconKey };
    });
};

export default async function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  // Không await: Header / Footer tự chờ từng phần trong Suspense, nội dung trang không bị chặn
  const socials = loadSocials();

  return (
    <main className="flex flex-col min-h-screen bg-white">
      <Header menuItems={loadMenuItems(locale)} currentLogo={loadLogo()} socials={socials} />
      <div className="flex-1">{children}</div>
      <ScrollToTopButton />
      <Footer socials={socials} />
    </main>
  );
}
