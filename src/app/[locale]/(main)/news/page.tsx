import { useTranslations } from "next-intl";
import { Suspense } from "react";
import type { Metadata } from "next";
import links from "@links/index";
import NewsListing from "./news-listing";

export const metadata: Metadata = {
  title: "Tin tức",
  description:
    "Tổng hợp toàn bộ tin tức của VCCI-HCM: tin VCCI, tin kinh tế, chuyên đề và các bài viết mới nhất.",
  alternates: {
    canonical: `${links.siteURL.replace(/\/+$/, "")}/news`,
  },
};

export default function NewsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const t = useTranslations("Common");
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] w-full items-center justify-center">
          <span className="text-sm text-gray-500">{t("loading")}</span>
        </div>
      }
    >
      <NewsListing searchParams={searchParams} />
    </Suspense>
  );
}
