import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MARKET_PROFILE_PATH, toPagePath } from "@/lib/utils/route-path";

const TABS = [
  { path: MARKET_PROFILE_PATH, label: "tabProfile" },
  { path: "/co-hoi-giao-thuong", label: "tabOpportunities" },
  { path: "/ho-tro-doanh-nghiep", label: "tabSupport" },
] as const;

type MarketTabsProps = {
  active: (typeof TABS)[number]["path"];
  /** Có mục menu trỏ tới trang thì dùng liên kết của menu để header vẫn sáng đúng mục */
  headerItems: { url?: string | null }[];
};

/** Thanh tab chung của 3 trang Xúc tiến thương mại, thay cho menu con của header. */
export default function MarketTabs({ active, headerItems }: MarketTabsProps) {
  const t = useTranslations("Market");

  return (
    <nav aria-label={t("tabs")} className="mb-6 flex flex-wrap gap-2 sm:gap-3">
      {TABS.map((tab) => (
        <Link
          key={tab.path}
          href={headerItems.find((item) => toPagePath(item.url) === tab.path)?.url ?? tab.path}
          aria-current={tab.path === active ? "page" : undefined}
          className={`rounded-full px-4 py-2.5 text-sm font-semibold transition sm:px-5 ${
            tab.path === active ? "bg-[#1f5ba9] text-white" : "bg-[#f4f7fb] text-[#4b5563] hover:bg-[#eaf0f8]"
          }`}
        >
          {t(tab.label)}
        </Link>
      ))}
    </nav>
  );
}
