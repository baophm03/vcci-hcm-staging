"use client";

import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { Link } from "@/i18n/navigation";

export type CapacityBuildingPost = {
  id: string;
  title: string;
  path: string;
  categoryName: string;
  dateLabel: string;
  excerpt: string;
  thumbnailUrl: string;
};

const SLIDE_GAP = 16;
// Same widths as Swiper computes, so the server-rendered slides do not jump when it starts.
const SLIDE_CLASS = "!h-auto sm:!w-[calc((100%-16px)/2)] lg:!w-[calc((100%-32px)/3)]";

function PostSlide({ post }: { post: CapacityBuildingPost }) {
  const t = useTranslations("Home");

  return (
    <Link
      href={post.path}
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-white focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#24469c]"
    >
      <div className="aspect-[3/2] overflow-hidden">
        <Image
          src={post.thumbnailUrl}
          alt=""
          width={720}
          height={480}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="flex min-w-0 items-center gap-2 text-[13px] text-[#64748b]">
          {post.categoryName ? (
            <>
              <span title={post.categoryName} className="truncate font-medium text-[#8a6100]">
                {post.categoryName}
              </span>
              <span aria-hidden="true">•</span>
            </>
          ) : null}
          <span className="shrink-0">{post.dateLabel}</span>
        </p>
        <h3 className="line-clamp-2 text-[15px] font-bold leading-[1.35] text-[#21408f] transition-colors duration-200 group-hover:text-[#f7b500] md:text-[16px]">
          {post.title}
        </h3>
        {post.excerpt ? (
          <p className="line-clamp-2 text-[14px] leading-[1.5] text-[#52607a]">{post.excerpt}</p>
        ) : null}
        <span className="mt-auto inline-flex items-center gap-1 pt-1 text-[14px] font-semibold text-[#24469c]">
          {t("readMore")}
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

const handleInit = (instance: SwiperInstance) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    instance.autoplay?.stop();
  }
};

export function CapacityBuildingSwiper({ posts }: { posts: CapacityBuildingPost[] }) {
  return (
    <Swiper
      modules={[Autoplay]}
      autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
      rewind
      slidesPerView={1}
      slidesPerGroup={1}
      spaceBetween={SLIDE_GAP}
      breakpoints={{
        640: { slidesPerView: 2, slidesPerGroup: 2 },
        1024: { slidesPerView: 3, slidesPerGroup: 3 },
      }}
      onSwiper={handleInit}
      className="w-full"
    >
      {posts.map((post) => (
        <SwiperSlide key={post.id} className={SLIDE_CLASS}>
          <PostSlide post={post} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
