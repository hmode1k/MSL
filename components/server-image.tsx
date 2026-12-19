"use client";

import { useState } from "react";

type ServerImageProps = {
  src: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
};

export function ServerImage({ src, alt, className, loading = "lazy" }: ServerImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) return null;

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
}
