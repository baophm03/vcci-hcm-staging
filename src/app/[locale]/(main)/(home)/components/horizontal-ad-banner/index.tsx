import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getApiV10AdvertisementPublic } from "@/api/vcci-news/endpoints/advertisement";
import type { Advertisement } from "@/api/vcci-news/models/advertisement";
import links from "@/links";
import { BlocksSkeleton } from "@/components/shared/skeletons";

const FALLBACK_HREF = links.externalApiOrigin;
const FALLBACK_SRC = "/quang-cao/qc-1.jpg";

const fetchHorizontalAds = async (limit: number): Promise<Advertisement[]> => {
  try {
    const response = await getApiV10AdvertisementPublic({ type: "horizontal", limit });
    return response?.responseData ?? [];
  } catch (error) {
    console.warn("[HorizontalAdBanner] CMS unavailable, using fallback", error);
    return [];
  }
};

export async function HorizontalAdBanner({ index = 0, count = 1 }: { index?: number; count?: number }) {
  const t = await getTranslations("Home");
  const ads = await fetchHorizontalAds(Math.min(index + count, 100));
  const ad = ads.slice(index, index + count)[0] ?? null;

  const href = ad?.link || FALLBACK_HREF;
  const src = ad?.file?.path ? links.resolveImageUrl(ad.file.path) : FALLBACK_SRC;

  const title = ad?.name || t("advertisement");
  const alt = ad?.alt || title;

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="relative block overflow-hidden rounded-xl shadow-[0_16px_32px_rgba(28,52,120,0.2)]"
      style={{ aspectRatio: "1600 / 200" }}
      title={title}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="100vw"
        className="object-cover"
      />
    </Link>
  );
}

export function HorizontalAdBannerSkeleton() {
  return <BlocksSkeleton itemClassName="aspect-[1600/200]" />;
}
