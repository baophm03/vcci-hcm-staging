import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getApiV10AdvertisementPublic } from "@/api/vcci-news/endpoints/advertisement";
import type { Advertisement } from "@/api/vcci-news/models/advertisement";
import links from "@/links";
import { BlocksSkeleton } from "@/components/shared/skeletons";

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

  const src = ad?.file?.path ? links.resolveImageUrl(ad.file.path) : FALLBACK_SRC;

  const title = ad?.name || t("advertisement");
  const alt = ad?.alt || title;

  const image = (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="100vw"
      className="object-cover"
    />
  );
  const className = "relative block overflow-hidden rounded-xl shadow-[0_16px_32px_rgba(28,52,120,0.2)]";
  const style = { aspectRatio: "1600 / 200" };

  if (!ad?.link) {
    return (
      <div className={className} style={style} title={title}>
        {image}
      </div>
    );
  }

  return (
    <Link
      href={ad.link}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      style={style}
      title={title}
    >
      {image}
    </Link>
  );
}

export function HorizontalAdBannerSkeleton() {
  return <BlocksSkeleton itemClassName="aspect-[1600/200]" />;
}
