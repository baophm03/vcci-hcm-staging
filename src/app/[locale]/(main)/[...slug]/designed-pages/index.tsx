import type { ReactNode } from "react";
import DocumentLibrary from "./document-library";
import AboutVcciHcm from "./about-vcci-hcm";
import Service from "./service";
import MemberRegistration from "./member-registration";
import MarketProfile from "./market-profile";
import MemberBenefits from "./member-benefits";
import PhapChe from "./phap-che";
import CertificateTradeDocument from "./certificate-trade-document";
import Procedure from "./procedure";
import Forms from "./forms";
import Fees from "./fees";
import Locations from "./locations";
import Contact from "./contact";
import MemberDirectory from "./member-directory";
import SoDoToChuc from "./so-do-to-chuc";
import type { DynamicCategoryRouteItem, DynamicPageConfigRouteItem } from "../templates/types";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { DESIGNED_PAGE_METADATA, isDesignedPageSlug, type DesignedPageSlug } from "./metadata";

export type DesignedPageContext = {
  pageConfig: DynamicPageConfigRouteItem | null;
  post: DynamicPostItem | null;
  category: DynamicCategoryRouteItem | null;
  allCategories: DynamicCategoryRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

/**
 * Trang thiết kế sẵn (page_config.type = "designed"), khớp theo slug cuối của đường dẫn.
 * `post` là bài viết đầu tiên gắn vào trang (nếu có). Metadata nằm ở `./metadata.ts`.
 */
const DESIGNED_PAGE_RENDERERS: Record<DesignedPageSlug, (ctx: DesignedPageContext) => ReactNode> = {
  "an-pham": ({ pageConfig, category, allCategories, pathname, searchParams }) => (
    <DocumentLibrary
      fallbackTitle="Ấn phẩm"
      pageConfig={pageConfig}
      category={category}
      allCategories={allCategories}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "thu-vien-tai-lieu": ({ pageConfig, category, allCategories, pathname, searchParams }) => (
    <DocumentLibrary
      fallbackTitle="Thư viện tài liệu"
      pageConfig={pageConfig}
      category={category}
      allCategories={allCategories}
      pathname={pathname}
      searchParams={searchParams}
    />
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
  "loi-ich-hoi-vien-vcci": ({ category, allCategories }) => <MemberBenefits category={category} allCategories={allCategories} />,
  "phap-che": ({ category, allCategories }) => <PhapChe category={category} allCategories={allCategories} />,
  "giay-chung-nhan-gcn-va-chung-tu-thuong-mai-cttm": ({ category, allCategories }) => (
    <CertificateTradeDocument category={category} allCategories={allCategories} />
  ),
  "quy-trinh-tiep-nhan-ho-so-cap-gcn-va-xac-nhan-cttm": ({ category, allCategories }) => <Procedure category={category} allCategories={allCategories} />,
  "bieu-mau-gcn-va-noi-dung-khai-bao-gcn-cttm": ({ category, allCategories }) => <Forms category={category} allCategories={allCategories} />,
  "phi-cap-gcn-va-xac-nhan-cttm": ({ category, allCategories }) => <Fees category={category} allCategories={allCategories} />,
  "diem-cap-va-thoi-gian-cap-gcn-va-xac-nhan-cttm": ({ category, allCategories }) => <Locations category={category} allCategories={allCategories} />,
  "thong-tin-lien-he": ({ category, allCategories }) => <Contact category={category} allCategories={allCategories} />,
  "danh-ba-hoi-vien": ({ category, allCategories }) => <MemberDirectory category={category} allCategories={allCategories} />,
  "so-do-to-chuc": ({ category, allCategories }) => <SoDoToChuc category={category} allCategories={allCategories} />,
};

export const getDesignedPage = (endingSlug: string) =>
  isDesignedPageSlug(endingSlug)
    ? { ...DESIGNED_PAGE_METADATA[endingSlug], render: DESIGNED_PAGE_RENDERERS[endingSlug] }
    : undefined;
