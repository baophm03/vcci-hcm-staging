"use client";

import { useState } from "react";
import { Building2, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

export type FeaturedMemberItem = {
  id: string;
  name: string;
  logoUrl: string | null;
  websiteUrl: string | null;
};

const SLIDES_FROM_SM = 2;
const SLIDE_GAP = 16;
// Same width as Swiper computes, so the server-rendered slides do not jump when it starts.
const SLIDE_CLASS = "!h-auto sm:!w-[calc((100%-16px)/2)]";

const FOCUS_CLASS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24469c]";
const ARROW_CLASS = `flex h-10 w-10 items-center justify-center rounded-full border border-[#dbe4f2] text-[#24469c] transition-colors hover:border-[#f7b500] hover:bg-[#f7b500] ${FOCUS_CLASS}`;

function MemberSlide({ member }: { member: FeaturedMemberItem }) {
  const t = useTranslations("Home");

  return (
    <article className="flex h-full flex-col items-center gap-2.5 rounded-xl border border-[#dbe4f2] bg-white p-3 text-center">
      <div className="flex aspect-square w-[200px] shrink-0 items-center justify-center overflow-hidden rounded-md sm:w-[152px]">
        {member.logoUrl ? (
          <Image
            src={member.logoUrl}
            alt=""
            width={400}
            height={400}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-[#eef3fb]">
            <Building2 aria-hidden="true" className="h-12 w-12 text-[#24469c]/40" />
          </span>
        )}
      </div>

      <h3
        title={member.name}
        className="line-clamp-2 min-h-10 text-[15px] font-bold leading-5 text-[#21408f]"
      >
        {member.name}
      </h3>
      {member.websiteUrl ? (
        <a
          href={member.websiteUrl}
          target="_blank"
          rel="noreferrer"
          className={`mt-auto inline-flex h-8 items-center rounded-full bg-[#24469c] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#1b3675] ${FOCUS_CLASS}`}
        >
          {t("visitMemberWebsite")}
        </a>
      ) : null}
    </article>
  );
}

export function MembersSwiper({ members }: { members: FeaturedMemberItem[] }) {
  const t = useTranslations("Home");
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const hasMultiple = members.length > 1;
  // Two members already fit side by side from sm up, so there is nothing to slide there.
  const canLoop = members.length > SLIDES_FROM_SM;

  const handleInit = (instance: SwiperInstance) => {
    setSwiper(instance);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      instance.autoplay?.stop();
    }
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <Swiper
        modules={[Autoplay]}
        autoplay={
          hasMultiple
            ? { delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true }
            : false
        }
        loop={canLoop}
        rewind={!canLoop}
        slidesPerView={1}
        spaceBetween={SLIDE_GAP}
        breakpoints={{ 640: { slidesPerView: SLIDES_FROM_SM } }}
        onSwiper={handleInit}
        onRealIndexChange={(instance) => setActiveIndex(instance.realIndex)}
        className="w-full flex-1"
      >
        {members.map((member) => (
          <SwiperSlide key={member.id} className={SLIDE_CLASS}>
            <MemberSlide member={member} />
          </SwiperSlide>
        ))}
      </Swiper>

      {hasMultiple ? (
        <div className={`flex items-center justify-between gap-3 ${canLoop ? "" : "sm:hidden"}`}>
          <div className="flex items-center">
            {members.map((member, index) => (
              <button
                key={member.id}
                type="button"
                aria-label={t("goToMember", { name: member.name })}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => swiper?.slideToLoop(index)}
                className={`group flex h-6 items-center rounded-full px-1 ${FOCUS_CLASS}`}
              >
                <span
                  className={`h-2 rounded-full transition-all ${
                    index === activeIndex
                      ? "w-6 bg-[#f7b500]"
                      : "w-2 bg-[#cbd7ea] group-hover:bg-[#24469c]"
                  }`}
                />
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              aria-label={t("previousMember")}
              onClick={() => swiper?.slidePrev()}
              className={ARROW_CLASS}
            >
              <ChevronLeft aria-hidden="true" className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label={t("nextMember")}
              onClick={() => swiper?.slideNext()}
              className={ARROW_CLASS}
            >
              <ChevronRight aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
