import { cache } from "react";
import { getApiV10AdvertisementPublic } from "@/api/vcci-news/endpoints/advertisement";
import type { Advertisement } from "@/api/vcci-news/models/advertisement";
import { getFallbackImage } from "@/lib/utils/fallback-image";
import { SidebarAdItem } from "./components/sidebar-ad-item";
import { FallbackSidebarAdItem } from "./components/fallback-sidebar-ad-item";

/** Lấy danh sách quảng cáo square từ API public (BE đã lọc ACTIVE, sort sort_order ASC). */
const fetchSquareAds = cache(async (): Promise<Advertisement[]> => {
  try {
    const response = await getApiV10AdvertisementPublic({
      type: "square",
      limit: 20,
    });
    return (
      (response as unknown as { responseData?: Advertisement[] } | undefined)
        ?.responseData ?? []
    );
  } catch (error) {
    console.warn("[SidebarAdvertisements] CMS unavailable, using fallback", error);
    return [];
  }
});

async function SidebarAdvertisements({ count = 5, startIndex = 0 }: { count?: number; startIndex?: number }) {
  const ads = await fetchSquareAds();
  const visibleAds = ads.slice(startIndex, startIndex + count);
  const fallbackSrcs = Array.from({ length: count }, (_, i) => getFallbackImage(i));

  const items =
    visibleAds.length > 0
      ? visibleAds.map((item, i) => (
        <SidebarAdItem key={item.id} item={item} fallbackSrc={fallbackSrcs[i] ?? fallbackSrcs[0]} />
      ))
      : fallbackSrcs.map((src, i) => <FallbackSidebarAdItem key={`fallback-${i}`} src={src} />);

  return (
    <div className="order-3 flex flex-col gap-4 xl:order-none">
      {items}
    </div>
  );
}

export default SidebarAdvertisements;
