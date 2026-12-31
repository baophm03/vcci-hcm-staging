import type { ReactNode } from "react";
import DocumentLibrary from "./document-library";
import AboutVcciHcm from "./about-vcci-hcm";
import Service from "./service";
import MemberRegistration from "./member-registration";
import MarketProfile from "./market-profile";
import TradeOpportunities from "./trade-opportunities";
import BusinessSupport from "./business-support";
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
import MemberList from "./member-list";
import VideoLibrary from "./video-library";
import PastEvents from "./past-events";
import ContactUs from "./contact-us";
import NewsListing from "./news";
import NewsPage from "@/components/shared/news-page";
import EventPage from "@/components/shared/event-page";
import InformationPage from "@/components/shared/information-page";
import type { HeaderConfigRouteItem, DynamicPageConfigRouteItem } from "@/api/vcci-news/types/route";
import type { DynamicPostItem } from "@/api/vcci-news/types/post";
import { DESIGNED_PAGE_METADATA, isDesignedPagePath, type DesignedPageMetadata, type DesignedPagePath } from "./metadata";

export type DesignedPageContext = {
  pageConfig: DynamicPageConfigRouteItem | null;
  post: DynamicPostItem | null;
  headerItem: HeaderConfigRouteItem | null;
  headerItems: HeaderConfigRouteItem[];
  pathname: string;
  searchParams: Record<string, string | string[] | undefined>;
};

type DesignedPageRenderer = (ctx: DesignedPageContext) => ReactNode;

const renderNewsPage: DesignedPageRenderer = ({ pageConfig, headerItem, headerItems, pathname, searchParams }) =>
  pageConfig ? (
    <NewsPage
      key={pageConfig.id}
      page={pageConfig}
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ) : null;

const renderEventPage: DesignedPageRenderer = ({ pageConfig, headerItem, headerItems, pathname, searchParams }) =>
  pageConfig ? (
    <EventPage
      key={pageConfig.id}
      page={pageConfig}
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ) : null;

const renderInformationPage: DesignedPageRenderer = ({ pageConfig, post, headerItem, headerItems }) =>
  pageConfig ? <InformationPage title={pageConfig.name} post={post} headerItem={headerItem} headerItems={headerItems} /> : null;

const DESIGNED_PAGE_RENDERERS: Record<DesignedPagePath, DesignedPageRenderer> = {
  "/an-pham": ({ pageConfig, headerItem, headerItems, pathname, searchParams }) => (
    <DocumentLibrary
      fallbackTitle="Ấn phẩm"
      pageConfig={pageConfig}
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "/bao-cao": ({ pageConfig, headerItem, headerItems, pathname, searchParams }) => (
    <DocumentLibrary
      fallbackTitle="Báo cáo"
      pageConfig={pageConfig}
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "/policy-brief": ({ pageConfig, headerItem, headerItems, pathname, searchParams }) => (
    <DocumentLibrary
      fallbackTitle="Policy brief"
      pageConfig={pageConfig}
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "/hoi-vien-moi": ({ pageConfig, headerItem, headerItems, pathname, searchParams }) => (
    <MemberList
      title={pageConfig?.name ?? "Hội viên mới"}
      order="newest"
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "/hoi-vien-tieu-bieu": ({ pageConfig, headerItem, headerItems, pathname, searchParams }) => (
    <MemberList
      title={pageConfig?.name ?? "Hội viên tiêu biểu"}
      order="featured"
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "/video": ({ pageConfig, headerItem, headerItems, pathname, searchParams }) => (
    <VideoLibrary
      title={pageConfig?.name ?? "Video"}
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "/su-kien-da-ket-thuc": ({ pageConfig, headerItem, headerItems, pathname, searchParams }) => (
    <PastEvents
      title={pageConfig?.name ?? "Sự kiện đã diễn ra"}
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "/lien-he": ({ pageConfig, headerItem, headerItems }) => (
    <ContactUs title={pageConfig?.name ?? "Liên hệ"} headerItem={headerItem} headerItems={headerItems} />
  ),
  "/thu-vien-tai-lieu": ({ pageConfig, headerItem, headerItems, pathname, searchParams }) => (
    <DocumentLibrary
      fallbackTitle="Thư viện tài liệu"
      pageConfig={pageConfig}
      headerItem={headerItem}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "/ve-vcci-hcm": ({ post, headerItem, headerItems }) => (
    <AboutVcciHcm post={post} headerItem={headerItem} headerItems={headerItems} />
  ),
  "/dich-vu-cung-cap": ({ post, headerItem, headerItems }) => (
    <Service post={post} headerItem={headerItem} headerItems={headerItems} />
  ),
  "/dang-ky-hoi-vien": ({ post, headerItem, headerItems }) => (
    <MemberRegistration post={post} headerItem={headerItem} headerItems={headerItems} />
  ),
  "/ho-so-thi-truong": ({ headerItems, pathname, searchParams }) => (
    <MarketProfile headerItems={headerItems} pathname={pathname} searchParams={searchParams} />
  ),
  "/co-hoi-giao-thuong": ({ pageConfig, headerItems, pathname, searchParams }) => (
    <TradeOpportunities
      title={pageConfig?.name ?? "Cơ hội giao thương"}
      headerItems={headerItems}
      pathname={pathname}
      searchParams={searchParams}
    />
  ),
  "/ho-tro-doanh-nghiep": ({ pageConfig, post, headerItems }) => (
    <BusinessSupport title={pageConfig?.name ?? "Hỗ trợ doanh nghiệp"} post={post} headerItems={headerItems} />
  ),
  "/loi-ich-hoi-vien-vcci": ({ headerItem, headerItems }) => <MemberBenefits headerItem={headerItem} headerItems={headerItems} />,
  "/phap-che": ({ headerItem, headerItems }) => <PhapChe headerItem={headerItem} headerItems={headerItems} />,
  "/giay-chung-nhan-gcn-va-chung-tu-thuong-mai-cttm": ({ headerItem, headerItems }) => (
    <CertificateTradeDocument headerItem={headerItem} headerItems={headerItems} />
  ),
  "/quy-trinh-tiep-nhan-ho-so-cap-gcn-va-xac-nhan-cttm": ({ headerItem, headerItems }) => <Procedure headerItem={headerItem} headerItems={headerItems} />,
  "/bieu-mau-gcn-va-noi-dung-khai-bao-gcn-cttm": ({ headerItem, headerItems }) => <Forms headerItem={headerItem} headerItems={headerItems} />,
  "/phi-cap-gcn-va-xac-nhan-cttm": ({ headerItem, headerItems }) => <Fees headerItem={headerItem} headerItems={headerItems} />,
  "/diem-cap-va-thoi-gian-cap-gcn-va-xac-nhan-cttm": ({ headerItem, headerItems }) => <Locations headerItem={headerItem} headerItems={headerItems} />,
  "/thong-tin-lien-he": ({ headerItem, headerItems }) => <Contact headerItem={headerItem} headerItems={headerItems} />,
  "/danh-ba-hoi-vien": ({ headerItem, headerItems }) => <MemberDirectory headerItem={headerItem} headerItems={headerItems} />,
  "/so-do-to-chuc": ({ headerItem, headerItems }) => <SoDoToChuc headerItem={headerItem} headerItems={headerItems} />,
  "/cac-phong-trung-tam": renderInformationPage,
  "/cau-hoi-thuong-gap": renderInformationPage,
  "/chuc-nang-dai-dien-nguoi-su-dung-lao-dong": renderInformationPage,
  "/chuc-nang-va-nhiem-vu": renderInformationPage,
  "/dao-tao-theo-yeu-cau": renderInformationPage,
  "/doi-tac": renderInformationPage,
  "/he-sinh-thai-vcci-hcm": renderInformationPage,
  "/ban-tin-thang": renderNewsPage,
  "/bao-chi": renderNewsPage,
  "/binh-dang-gioi": renderNewsPage,
  "/chuoi-gia-tri-hoi-nhap": renderNewsPage,
  "/chuyen-doi-so": renderNewsPage,
  "/co-hoi-kinh-doanh": renderNewsPage,
  "/doi-ngoai-tiep-doan": renderNewsPage,
  "/du-an": renderNewsPage,
  "/hoat-dong-doi-tac": renderNewsPage,
  "/khao-sat-doanh-nghiep": renderNewsPage,
  "/kinh-te-cham-soc": renderNewsPage,
  "/lay-y-kien-du-thao": renderNewsPage,
  "/nang-suat-an-toan-lao-dong": renderNewsPage,
  "/phat-trien-ben-vung": renderNewsPage,
  "/phat-trien-ky-nang": renderNewsPage,
  "/quy-dinh-tieu-chuan-quoc-te": renderNewsPage,
  "/thong-tin-chinh-sach-va-phap-luat": renderNewsPage,
  "/tin-hoi-vien": renderNewsPage,
  "/tin-vcci": renderNewsPage,
  "/dao-tao": renderEventPage,
  "/giao-thuong-doan-xuc-tien": renderEventPage,
  "/hoi-thao-doi-thoai-chinh-sach": renderEventPage,
  "/khoa-hoc-theo-chu-de": renderEventPage,
  "/su-kien": renderEventPage,
  "/su-kien-doi-tac": renderEventPage,
  "/tuyen-chon-chuyen-gia": renderEventPage,
  "/news": ({ pathname, searchParams }) => <NewsListing pathname={pathname} searchParams={searchParams} />,
};

export const getDesignedPage = (
  pagePath: string,
): (DesignedPageMetadata & { render: DesignedPageRenderer }) | undefined =>
  isDesignedPagePath(pagePath)
    ? { ...DESIGNED_PAGE_METADATA[pagePath], render: DESIGNED_PAGE_RENDERERS[pagePath] }
    : undefined;
