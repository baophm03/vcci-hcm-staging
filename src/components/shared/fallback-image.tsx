"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

interface FallbackImageProps extends Omit<ImageProps, "src"> {
  src: string;
  fallbackSrc?: string;
}

const DEFAULT_FALLBACK_SRC = "/thumbnail.png";

const FallbackImage = ({
  src,
  fallbackSrc = DEFAULT_FALLBACK_SRC,
  alt,
  ...props
}: FallbackImageProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <Image
      {...props}
      src={failedSrc === src ? fallbackSrc : src}
      alt={alt}
      onError={() => setFailedSrc(src)}
    />
  );
};

export default FallbackImage;
