"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { BannerItem, type BannerItemData } from "./banner-item";
import "swiper/css";

export function BannerSwiper({ items }: { items: BannerItemData[] }) {
  return (
    <Swiper
      modules={[Autoplay]}
      autoplay={{ delay: 4000, disableOnInteraction: false }}
      loop={items.length > 1}
      slidesPerView={1}
      className="w-full overflow-hidden"
    >
      {items.map((item) => (
        <SwiperSlide key={item.id}>
          <BannerItem {...item} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
