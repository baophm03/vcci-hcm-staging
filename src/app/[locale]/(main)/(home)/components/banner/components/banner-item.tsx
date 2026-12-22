import Image from "next/image";

export type BannerItemData = {
  id: string;
  alt: string;
  src: string;
};

export function BannerItem({ src, alt }: BannerItemData) {
  return (
    <div className="aspect-[32/9] w-full overflow-hidden">
      <Image
        src={src}
        alt={alt}
        width={2560}
        height={720}
        sizes="100vw"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
