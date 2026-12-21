"use client";

import Image from "next/image";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

export type FeaturedMemberItem = {
  id: string;
  name: string;
  image: string;
  detailUrl: string | null;
};

const MemberLogo = ({ member }: { member: FeaturedMemberItem }) => (
  <div className="flex h-[210px] items-center justify-center overflow-hidden rounded-[14px] bg-white px-4 py-5">
    <div className="flex h-full w-full max-w-[260px] items-center justify-center">
      <Image
        src={member.image}
        alt={member.name}
        width={260}
        height={180}
        className="h-[180px] w-[260px] max-w-full object-contain"
      />
    </div>
  </div>
);

export function MembersSwiper({ members }: { members: FeaturedMemberItem[] }) {
  return (
    <Swiper
      modules={[Autoplay]}
      autoplay={{ delay: 4200, disableOnInteraction: false }}
      observer
      observeParents
      updateOnWindowResize
      slidesPerView="auto"
      spaceBetween={16}
      className="w-full"
    >
      {members.map((member) => (
        <SwiperSlide
          key={member.id}
          className="!h-auto !w-full md:!w-[calc(50%-8px)] xl:!w-[calc(33.333%-10.67px)]"
        >
          <article className="rounded-[14px] bg-white p-[7px] shadow-[0_10px_22px_rgba(158,114,0,0.16)]">
            {member.detailUrl ? (
              <a href={member.detailUrl} target="_blank" rel="noreferrer" className="block">
                <MemberLogo member={member} />
                <h3 className="mt-3 line-clamp-2 min-h-[40px] px-1 text-center text-sm font-semibold leading-5 text-[#1e2f5e] transition-colors hover:text-[#20449a]">
                  {member.name}
                </h3>
              </a>
            ) : (
              <>
                <MemberLogo member={member} />
                <h3 className="mt-3 line-clamp-2 min-h-[40px] px-1 text-center text-sm font-semibold leading-5 text-[#1e2f5e]">
                  {member.name}
                </h3>
              </>
            )}
          </article>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
