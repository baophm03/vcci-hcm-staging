"use client";

import Image from "next/image";
import { Building2 } from "lucide-react";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

export type PartnerLogoItem = {
  id: string;
  name: string;
  logoUrl: string | null;
  websiteUrl: string | null;
};

function PartnerLogo({ partner }: { partner: PartnerLogoItem }) {
  const logo = (
    <span className="flex h-[150px] items-center justify-center rounded-[16px] border border-[#e5ebf4] bg-white p-5 shadow-[0_10px_22px_rgba(31,59,124,0.06)]">
      {partner.logoUrl ? (
        <Image
          src={partner.logoUrl}
          alt={partner.name}
          width={240}
          height={120}
          className="h-full max-h-[110px] w-full object-contain"
        />
      ) : (
        <Building2 aria-hidden="true" className="h-8 w-8 text-[#24469c]/35" />
      )}
    </span>
  );

  if (!partner.websiteUrl) return logo;

  return (
    <a
      href={partner.websiteUrl}
      target="_blank"
      rel="noreferrer"
      aria-label={partner.name}
      className="block rounded-[16px] transition-transform hover:-translate-y-0.5"
    >
      {logo}
    </a>
  );
}

export function PartnersSwiper({ partners }: { partners: PartnerLogoItem[] }) {
  return (
    <Swiper
      modules={[Autoplay]}
      autoplay={partners.length > 5 ? { delay: 3500, disableOnInteraction: false } : false}
      loop={partners.length > 5}
      slidesPerView={2}
      spaceBetween={16}
      breakpoints={{
        640: { slidesPerView: 3, spaceBetween: 16 },
        1280: { slidesPerView: 5, spaceBetween: 20 },
      }}
      className="w-full"
    >
      {partners.map((partner) => (
        <SwiperSlide key={partner.id} className="!h-auto">
          <PartnerLogo partner={partner} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
