"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn, optimizeImageUrl } from "@/lib/utils";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=480&q=70";

interface SmoothImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  widthHint?: number;
  qualityHint?: number;
  priority?: boolean;
}

export function SmoothImage({
  src,
  alt,
  className,
  widthHint = 480,
  qualityHint = 70,
  priority = false,
  ...props
}: SmoothImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(priority);
  const [errored, setErrored] = useState(false);

  const resolvedSrc = errored
    ? FALLBACK_IMAGE
    : optimizeImageUrl(src, widthHint, qualityHint);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [resolvedSrc]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-orange-100/60">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-orange-100/70 via-orange-50 to-orange-100/70"
        />
      )}
      <img
        ref={imgRef}
        src={resolvedSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (!errored) {
            setErrored(true);
          }
          setLoaded(true);
        }}
        className={cn(
          "h-full w-full object-cover transition-opacity duration-200 ease-out",
          loaded ? "opacity-100" : "opacity-0",
          className
        )}
        {...props}
      />
    </div>
  );
}
