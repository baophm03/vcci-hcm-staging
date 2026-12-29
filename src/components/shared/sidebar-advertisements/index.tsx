import { cache } from "react";
import { getApiV10AdvertisementPublic } from "@/api/vcci-news/endpoints/advertisement";
import type { Advertisement } from "@/api/vcci-news/models/advertisement";
import { getFallbackImage } from "@/lib/utils/fallback-image";
import { SidebarAdItem } from "./components/sidebar-ad-item";
import { FallbackSidebarAdItem } from "./components/fallback-sidebar-ad-item";
import { BlocksSkeleton } from "@/components/shared/skeletons";
import { PersistentSuspense } from "@/components/shared/persistent-suspense";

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

type SidebarAdvertisementsProps = { count?: number; startIndex?: number };

export default function SidebarAdvertisements({ count = 5, startIndex = 0 }: SidebarAdvertisementsProps) {
  return (
    <PersistentSuspense
      fallback={
        <BlocksSkeleton
          count={count}
          className="order-3 flex flex-col gap-4 xl:order-none"
          itemClassName="aspect-[16/10] rounded-[16px]"
        />
      }
    >
      <SidebarAds count={count} startIndex={startIndex} />
    </PersistentSuspense>
  );
}

async function SidebarAds({ count, startIndex }: Required<SidebarAdvertisementsProps>) {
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
