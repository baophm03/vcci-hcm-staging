import { useLocale, useTranslations } from "next-intl";
import {
  getDynamicPostExcerpt,
  getDynamicPostSeoImage,
} from "@/app/[locale]/(main)/[...path]/templates/helpers";
import FallbackImage from "@/components/shared/fallback-image";
import { Link } from "@/i18n/navigation";
import { localizedName } from "@/lib/i18n/localize";
import type { MarketPost } from "@/lib/server/market";
import { formatVnDate } from "@/lib/utils/datetime";
import { postPath } from "@/lib/utils/route-path";

/** Danh sách bài của các trang thị trường; mỗi bài dẫn về đường dẫn gốc `/<slug>`. */
export default function MarketPostList({ posts }: { posts: MarketPost[] }) {
  const t = useTranslations("Market");
  const locale = useLocale();

  return (
    <ul className="grid gap-6 lg:grid-cols-2">
      {posts.map((post) => {
        const excerpt = getDynamicPostExcerpt(post);
        const startsAt = formatVnDate(post.started_at);
        const deadline = formatVnDate(post.registration_deadline);

        return (
          <li key={post.id}>
            <Link
              href={postPath(post.slug)}
              className="group grid items-start gap-4 sm:grid-cols-[200px_minmax(0,1fr)]"
            >
              <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-[#edf1f5]">
                <FallbackImage
                  src={getDynamicPostSeoImage(post)}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 200px, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6b7480]">
                  {(post.countries ?? []).map((country) => (
                    <span
                      key={country.id}
                      className="rounded-full bg-[#eaf0ff] px-2.5 py-1 font-semibold text-[#1f4fa3]"
                    >
                      {localizedName(country, locale)}
                    </span>
                  ))}
                  <span>{formatVnDate(post.published_at)}</span>
                </div>
                <h3 className="mt-2 line-clamp-2 text-[17px] font-bold leading-snug text-[#111827] transition-colors group-hover:text-[#144c9c]">
                  {post.title}
                </h3>
                {startsAt || deadline ? (
                  <p className="mt-1.5 text-sm font-medium text-[#14519f]">
                    {[startsAt && t("startsAt", { date: startsAt }), deadline && t("registerBefore", { date: deadline })]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
                {excerpt ? <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-[#5f6875]">{excerpt}</p> : null}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
