"use client";

import Image, { ImageProps } from "next/image";
import React, { useEffect, useState } from "react";
import {
  DEFAULT_AVATAR_SRC,
  isExternalStorageUrl,
  resolveAvatarSrc,
} from "@/lib/utils/imageUrl";

type StorageImageProps = Omit<ImageProps, "src" | "alt"> & {
  src?: string | File | null;
  fallback?: string;
  alt?: string;
};

const StorageImage = ({
  src,
  fallback = DEFAULT_AVATAR_SRC,
  alt = "",
  width,
  height,
  className,
  ...rest
}: StorageImageProps) => {
  const [resolvedSrc, setResolvedSrc] = useState(() =>
    resolveAvatarSrc(src ?? null),
  );

  useEffect(() => {
    setResolvedSrc(resolveAvatarSrc(src ?? null));
  }, [src]);

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      unoptimized={isExternalStorageUrl(resolvedSrc)}
      onError={() => {
        if (resolvedSrc !== fallback) {
          setResolvedSrc(fallback);
        }
      }}
      {...rest}
    />
  );
};

export default StorageImage;
