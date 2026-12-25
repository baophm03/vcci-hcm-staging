import dayjs from "dayjs";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

type SmallPostCardProps = {
  title: string;
  path: string;
  /** Plain text, hidden when too short to be useful. */
  excerpt: string;
  categoryName: string;
  publishedAt: string;
  thumbnail: { url: string; alt: string } | null;
};

const CARD_CLASS =
  "flex items-center gap-3 rounded-xl border border-[#dbe4f2] bg-white p-2.5 shadow-[0_8px_24px_rgba(31,59,124,0.08)] lg:min-h-[104px] lg:flex-1";
// From lg the image follows the card height, so its left / top / bottom gaps stay equal.
const THUMBNAIL_CLASS =
  "relative aspect-square w-24 shrink-0 overflow-hidden rounded-md lg:w-auto lg:min-w-20 lg:self-stretch";

/** Small horizontal post card shared by "Tin tức" and "Hỗ trợ truyền thông". The parent is a flex column. */
export function SmallPostCard({
  title,
  path,
  excerpt,
  categoryName,
  publishedAt,
  thumbnail,
}: SmallPostCardProps) {
  return (
    <Link
      href={path}
      className={`group cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(31,59,124,0.12)] ${CARD_CLASS}`}
    >
      <div className={THUMBNAIL_CLASS}>
        <Image
          src={thumbnail?.url ?? "/thumbnail.png"}
          alt={thumbnail?.alt || title}
          width={160}
          height={160}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-1 text-[14px] font-bold leading-[1.28] text-[#21408f] transition-colors duration-200 group-hover:text-[#f7b500]">
          {title}
        </h3>
        {excerpt.length > 10 ? (
          <p className="mt-1 line-clamp-1 text-[12px] leading-normal text-[#6c7b96]">{excerpt}</p>
        ) : null}
        <div className="mt-1 flex min-w-0 items-center gap-2 text-[12px] text-[#8a9bb6]">
          {categoryName ? (
            <>
              <span title={categoryName} className="truncate font-medium text-[#e2a500]">
                {categoryName}
              </span>
              <span aria-hidden="true">•</span>
            </>
          ) : null}
          <span className="shrink-0">{dayjs(publishedAt).format("DD/MM/YYYY")}</span>
        </div>
      </div>
    </Link>
  );
}

export function SmallPostCardSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`${CARD_CLASS} ${className}`}>
      <div className={`${THUMBNAIL_CLASS} bg-[#eef3fb]`} />
      <div className="min-w-0 flex-1">
        <div className="h-5 w-5/6 rounded bg-[#eef3fb]" />
        <div className="mt-2 h-4 w-24 rounded bg-[#f4f7fb]" />
      </div>
    </div>
  );
}
