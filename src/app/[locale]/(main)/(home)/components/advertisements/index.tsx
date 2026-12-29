import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getApiV10AdvertisementPublic } from "@/api/vcci-news/endpoints/advertisement";
import type { Advertisement } from "@/api/vcci-news/models/advertisement";
import links from "@/links";
import { getFallbackImage } from "@/lib/utils/fallback-image";
import { BlocksSkeleton } from "@/components/shared/skeletons";

const FALLBACK_HREF = links.externalApiOrigin;

const fetchSquareAds = async (): Promise<Advertisement[]> => {
  try {
    const response = await getApiV10AdvertisementPublic({ type: "square", limit: 20 });
    return response?.responseData ?? [];
  } catch (error) {
    console.warn("[Advertisements] CMS unavailable, using fallback", error);
    return [];
  }
};

function AdItem({ item, fallbackSrc }: { item: Advertisement; fallbackSrc: string }) {
  const src = item.file?.path ? links.resolveImageUrl(item.file.path) : fallbackSrc;

  return (
    <Link
      href={item.link || FALLBACK_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className="block overflow-hidden rounded-xl shadow-[0_12px_28px_rgba(31,59,124,0.14)]"
      title={item.name}
    >
      <div className="aspect-[3/2] overflow-hidden">
        <Image
          src={src}
          alt={item.alt || item.name}
          width={2048}
          height={1365}
          className="h-full w-full object-cover object-[center_80%]"
        />
      </div>
    </Link>
  );
}

function FallbackAdItem({ src }: { src: string }) {
  const t = useTranslations("Home");
  return (
    <Link
      href={FALLBACK_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className="block overflow-hidden rounded-xl shadow-[0_12px_28px_rgba(31,59,124,0.14)]"
      title={t("advertisement")}
    >
      <div className="aspect-[3/2] overflow-hidden">
        <Image
          src={src}
          alt={t("advertisement")}
          width={2048}
          height={1365}
          className="h-full w-full object-cover object-[center_80%]"
        />
      </div>
    </Link>
  );
}

const adGridClass = (count: number) =>
  `flex w-full flex-col gap-4 md:grid ${count >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"} xl:grid xl:order-2 xl:w-[22%] xl:grid-cols-1 xl:gap-4 xl:self-center`;

export function AdvertisementsSkeleton({ count = 2 }: { count?: number }) {
  return <BlocksSkeleton count={count} className={adGridClass(count)} itemClassName="aspect-[3/2]" />;
}

export async function Advertisements({ count = 2, startIndex = 0 }: { count?: number; startIndex?: number }) {
  const ads = await fetchSquareAds();
  const visibleAds = ads.slice(startIndex, startIndex + count);

  const fallbackSrcs = Array.from({ length: count }, (_, i) => getFallbackImage(i));

  const items = Array.from({ length: count }, (_, i) => {
    const ad = visibleAds[i];
    if (ad) return <AdItem key={ad.id} item={ad} fallbackSrc={fallbackSrcs[i]} />;
    return <FallbackAdItem key={`fallback-${startIndex + i}`} src={fallbackSrcs[i]} />;
  });

  return (
    <aside className={adGridClass(count)}>
      {items}
    </aside>
  );
}
