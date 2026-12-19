"use client";

import { localizedName, pickLocalized, postLanguageFilter } from "@/lib/i18n/localize";
import { useLocale } from "next-intl";
import { useEffect, useMemo, type ReactNode } from "react";
import { notFound, useParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { Spinner } from "@/components/ui";
import NewsPage from "./templates/news-page";
import NewsDetailPage from "./templates/news-detail-page";
import InformationPage from "./templates/information-page";
import AnPham from "./static-pages/AnPham";
import ThuVienTaiLieu from "./static-pages/ThuVienTaiLieu";
import AboutVcciHcm from "./static-pages/AboutVcciHcm";
import Service from "./static-pages/Service";
import MemberRegistration from "./static-pages/MemberRegistration";
import MarketProfile from "./static-pages/MarketProfile";
import MemberBenefits from "./static-pages/MemberBenefits";
import PhapChe from "./static-pages/PhapChe";
import CertificateTradeDocument from "./static-pages/CertificateTradeDocument";
import Procedure from "./static-pages/Procedure";
import Forms from "./static-pages/Forms";
import Fees from "./static-pages/Fees";
import Locations from "./static-pages/Locations";
import Contact from "./static-pages/Contact";
import MemberDirectory from "./static-pages/MemberDirectory";
import SoDoToChuc from "./static-pages/so-do-to-chuc/SoDoToChuc";
import { useGetApiV10Post } from "@/api/vcci-news/endpoints/post";
import { useGetApiV10Category } from "@/api/vcci-news/endpoints/category";
import { useGetApiV10PageConfig } from "@/api/vcci-news/endpoints/page-config";
import { normalizePath } from "./templates/data";
import type { DynamicCategoryRouteItem, DynamicPageConfigRouteItem } from "./templates/types";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";

type DesignedPageContext = {
  pageConfig: DynamicPageConfigRouteItem | null;
  post: DynamicPostItem | null;
  category: DynamicCategoryRouteItem | null;
  allCategories: DynamicCategoryRouteItem[];
};

/**
 * Trang thiết kế sẵn (page_config.type = "designed"), khớp theo slug cuối của đường dẫn.
 * `post` là bài viết đầu tiên gắn vào trang (nếu có).
 */
const DESIGNED_PAGES: Record<string, (ctx: DesignedPageContext) => ReactNode> = {
  "an-pham": ({ pageConfig, category, allCategories }) => (
    <AnPham pageConfig={pageConfig} category={category} allCategories={allCategories} />
  ),
  "thu-vien-tai-lieu": ({ pageConfig, category, allCategories }) => (
    <ThuVienTaiLieu pageConfig={pageConfig} category={category} allCategories={allCategories} />
  ),
  "ve-vcci-hcm": ({ post, category, allCategories }) => (
    <AboutVcciHcm post={post} category={category} allCategories={allCategories} />
  ),
  "dich-vu-cung-cap": ({ post, category, allCategories }) => (
    <Service post={post} category={category} allCategories={allCategories} />
  ),
  "dang-ky-hoi-vien": ({ post, category, allCategories }) => (
    <MemberRegistration post={post} category={category} allCategories={allCategories} />
  ),
  "ho-so-thi-truong": ({ post, category, allCategories }) => (
    <MarketProfile post={post} category={category} allCategories={allCategories} />
  ),
  "loi-ich-hoi-vien-vcci": ({ category, allCategories }) => (
    <MemberBenefits category={category} allCategories={allCategories} />
  ),
  "phap-che": ({ category, allCategories }) => <PhapChe category={category} allCategories={allCategories} />,
  "giay-chung-nhan-gcn-va-chung-tu-thuong-mai-cttm": ({ category, allCategories }) => (
    <CertificateTradeDocument category={category} allCategories={allCategories} />
  ),
  "quy-trinh-tiep-nhan-ho-so-cap-gcn-va-xac-nhan-cttm": ({ category, allCategories }) => (
    <Procedure category={category} allCategories={allCategories} />
  ),
  "bieu-mau-gcn-va-noi-dung-khai-bao-gcn-cttm": ({ category, allCategories }) => (
    <Forms category={category} allCategories={allCategories} />
  ),
  "phi-cap-gcn-va-xac-nhan-cttm": ({ category, allCategories }) => (
    <Fees category={category} allCategories={allCategories} />
  ),
  "diem-cap-va-thoi-gian-cap-gcn-va-xac-nhan-cttm": ({ category, allCategories }) => (
    <Locations category={category} allCategories={allCategories} />
  ),
  "thong-tin-lien-he": ({ category, allCategories }) => <Contact category={category} allCategories={allCategories} />,
  "danh-ba-hoi-vien": ({ category, allCategories }) => (
    <MemberDirectory category={category} allCategories={allCategories} />
  ),
  "so-do-to-chuc": ({ category, allCategories }) => <SoDoToChuc category={category} allCategories={allCategories} />,
};

const VISIBLE_POST_FILTERS = "is_hidden==false,is_active==true";

const getSlugFromPath = (value?: string | null) => {
  const lastSegment = normalizePath(value).split("/").filter(Boolean).at(-1);
  if (!lastSegment) return "";
  try {
    return decodeURIComponent(lastSegment).trim();
  } catch {
    return lastSegment.trim();
  }
};

const sortByOrder = (a: DynamicCategoryRouteItem, b: DynamicCategoryRouteItem) =>
  (a.sort_order ?? Number.MAX_SAFE_INTEGER) - (b.sort_order ?? Number.MAX_SAFE_INTEGER);

export default function DynamicPageClient() {
  const params = useParams();
  const router = useRouter();
  const locale = useLocale();
  const slug = Array.isArray(params.slug) ? params.slug : [params.slug];
  const routePath = normalizePath(`/${slug.join("/")}`);
  const endingSlug = getSlugFromPath(routePath);
  const renderDesignedPage = DESIGNED_PAGES[endingSlug];

  // Trang (page_config) theo đường dẫn
  const { data: pageConfigData, isLoading: pageConfigLoading } = useGetApiV10PageConfig({
    page: 1,
    pageSize: 1,
    filters: `path==${routePath},is_active==true`,
  });
  // Tên/mô tả trang theo ngôn ngữ hiện tại (fallback tiếng Việt) để mọi template bên dưới dùng trực tiếp.
  const pageConfig = useMemo(() => {
    const row = (pageConfigData?.responseData?.rows?.[0] ?? null) as DynamicPageConfigRouteItem | null;
    if (!row) return null;
    return {
      ...row,
      name: localizedName(row, locale) || row.name,
      description: pickLocalized(row.description, row.description_en, locale) || row.description,
    };
  }, [pageConfigData, locale]);

  // Menu header (chỉ dùng cho menu con / breadcrumb, không còn gắn bài viết)
  const { data: categoryData, isLoading: categoryLoading } = useGetApiV10Category({
    page: 1,
    pageSize: 200,
    sortField: "sort_order",
    sortOrder: "asc",
  });

  const allCategories = useMemo(
    () =>
      ((categoryData?.responseData?.rows ?? []) as unknown as DynamicCategoryRouteItem[])
        .filter((item) => item.id && item.name && item.type)
        .map((item) => ({ ...item, name: localizedName(item, locale) || item.name }))
        .sort(sortByOrder),
    [categoryData, locale],
  );

  const matchedCategory = useMemo(
    () => allCategories.find((item) => normalizePath(item.url) === routePath) ?? null,
    [allCategories, routePath],
  );

  // Bài viết gắn vào trang: lấy bài đầu tiên + tổng số để quyết định hiển thị chi tiết hay danh sách
  const { data: pagePostsData, isLoading: pagePostsLoading } = useGetApiV10Post(
    {
      page: 1,
      pageSize: 1,
      sortField: "published_at",
      sortOrder: "desc",
      priorityFeatured: false,
      filters: `page_config.id==${pageConfig?.id ?? ""},${VISIBLE_POST_FILTERS},${postLanguageFilter(locale)}`,
    },
    { query: { enabled: Boolean(pageConfig?.id) } },
  );
  const pagePostCount = Number(pagePostsData?.responseData?.count ?? 0);
  const firstPagePost = (pagePostsData?.responseData?.rows?.[0] ?? null) as unknown as DynamicPostItem | null;

  // Không phải trang -> thử tìm bài viết theo slug
  const isPostRoute = !pageConfigLoading && !pageConfig && !renderDesignedPage;
  const { data: detailData, isLoading: detailLoading } = useGetApiV10Post(
    {
      page: 1,
      pageSize: 1,
      filters: `slug==${endingSlug},${VISIBLE_POST_FILTERS},type==news`,
    },
    { query: { enabled: isPostRoute && Boolean(endingSlug) } },
  );
  const detailPost = (detailData?.responseData?.rows?.[0] ?? null) as unknown as DynamicPostItem | null;

  // Mục menu nhóm (type "category", không phải trang) -> chuyển tới mục con đầu tiên
  const groupRedirectUrl = useMemo(() => {
    if (pageConfig || matchedCategory?.type !== "category" || slug.length !== 1) return null;
    return allCategories.filter((item) => item.parent_id === matchedCategory.id).sort(sortByOrder)[0]?.url ?? null;
  }, [allCategories, matchedCategory, pageConfig, slug.length]);

  useEffect(() => {
    if (groupRedirectUrl) router.replace(groupRedirectUrl);
  }, [groupRedirectUrl, router]);

  const isLoading =
    pageConfigLoading ||
    categoryLoading ||
    (Boolean(pageConfig?.id) && pagePostsLoading) ||
    (isPostRoute && detailLoading) ||
    Boolean(groupRedirectUrl);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (pageConfig?.type === "content") {
    if (pagePostCount === 1 && firstPagePost) {
      return <InformationPage post={firstPagePost} category={matchedCategory} allCategories={allCategories} />;
    }
    return (
      <NewsPage key={pageConfig.id} page={pageConfig} category={matchedCategory} allCategories={allCategories} />
    );
  }

  if (renderDesignedPage) {
    return renderDesignedPage({ pageConfig, post: firstPagePost, category: matchedCategory, allCategories });
  }

  if (detailPost) {
    return <NewsDetailPage post={detailPost} category={matchedCategory} />;
  }

  return notFound();
}
