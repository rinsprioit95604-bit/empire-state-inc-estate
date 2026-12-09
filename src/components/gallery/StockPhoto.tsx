"use client";

import { useState } from "react";
import { photoSrc, type Photo } from "@/content/photos";

/**
 * Responsive Unsplash photo with lazy loading and a graceful fallback: if the CDN image ever
 * fails, a neutral tile with the caption is shown instead of a broken image.
 */
export function StockPhoto({
  photo, className = "", sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw", priority = false, aspect,
}: { photo: Photo; className?: string; sizes?: string; priority?: boolean; aspect?: [number, number] }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className={`flex items-end bg-canvas-alt p-4 text-sm text-muted ${className}`} role="img" aria-label={photo.alt}>
        {photo.alt}
      </div>
    );
  }
  const h = (w: number) => (aspect ? Math.round((w * aspect[1]) / aspect[0]) : undefined);
  const widths = [480, 800, 1200, 1600];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- served by Unsplash's image CDN, which already resizes/encodes
    <img
      src={photoSrc(photo.id, 1200, h(1200))}
      srcSet={widths.map((w) => `${photoSrc(photo.id, w, h(w))} ${w}w`).join(", ")}
      sizes={sizes}
      alt={photo.alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function PhotoCredit({ photo, className = "" }: { photo: Photo; className?: string }) {
  return (
    <span className={className}>
      Inspiration photo by{" "}
      <a href={`${photo.page}?utm_source=empire_state_inc&utm_medium=referral`} target="_blank" rel="noopener noreferrer" className="underline">
        {photo.credit}
      </a>{" "}
      on{" "}
      <a href="https://unsplash.com/?utm_source=empire_state_inc&utm_medium=referral" target="_blank" rel="noopener noreferrer" className="underline">Unsplash</a>
    </span>
  );
}
