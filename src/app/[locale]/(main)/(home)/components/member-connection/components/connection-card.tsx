import dayjs from "dayjs";
import Image from "next/image";

const MEMBER_CONNECTION_FALLBACK_IMAGE = "/home/20-2048x1365.webp";

export type MemberConnectionPost = {
  id: string;
  title: string;
  path: string;
  excerpt: string;
  createdAt: string;
  publishedAt: string;
  categoryName: string;
  thumbnail: { url: string; alt: string } | null;
};

export const renderConnectionCard = (item: MemberConnectionPost, aspectClass = "aspect-[3/2] overflow-hidden") => (
  <>
    <div className={aspectClass}>
      <Image
        src={item.thumbnail?.url ?? MEMBER_CONNECTION_FALLBACK_IMAGE}
        alt={item.thumbnail?.alt || item.title}
        width={520}
        height={347}
        className="h-full w-full object-cover object-[center_80%]"
      />
    </div>
    <div className="absolute inset-0 bg-linear-to-t from-[#0d2f5f]/85 via-[#0d2f5f]/30 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 p-2.5">
      <h4 className="line-clamp-2 text-[15px] font-bold leading-[1.32] text-white transition-colors duration-200 group-hover:text-[#f7b500]">
        {item.title}
      </h4>
      <div className="mt-1.5 flex items-center gap-2">
        {item.categoryName && (
          <>
            <span className="text-[13px] font-medium text-[#f7b500]">
              {item.categoryName}
            </span>
            <span className="text-[13px] text-white/50">•</span>
          </>
        )}
        <p className="text-[13px] font-medium text-white/78">
          {dayjs(item.publishedAt || item.createdAt).format("DD/MM/YYYY")}
        </p>
      </div>
    </div>
  </>
);

export const CONNECTION_CARD_LINK_CLASS =
  "group relative block cursor-pointer overflow-hidden rounded-xl shadow-[0_16px_32px_rgba(31,59,124,0.12)]";
