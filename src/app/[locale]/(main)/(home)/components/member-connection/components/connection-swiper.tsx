"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { Link } from "@/i18n/navigation";
import { CONNECTION_CARD_LINK_CLASS, renderConnectionCard, type MemberConnectionPost } from "./connection-card";

export function ConnectionSwiper({ posts }: { posts: MemberConnectionPost[] }) {
  return (
    <Swiper
      modules={[Autoplay]}
      autoplay={{ delay: 4000, disableOnInteraction: false }}
      loop={posts.length > 1}
      slidesPerView={1}
      className="w-full overflow-hidden rounded-[14px]"
    >
      {posts.map((item) => (
        <SwiperSlide key={item.id}>
          <Link href={item.externalLink} className={CONNECTION_CARD_LINK_CLASS}>
            {renderConnectionCard(item, "aspect-[16/10] overflow-hidden xl:aspect-[1.25/1]")}
          </Link>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
