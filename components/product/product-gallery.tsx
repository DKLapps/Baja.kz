"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Package, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { cn } from "@/lib/utils";
import { productImageSrc } from "@/lib/images";
import { useI18n } from "@/components/i18n/locale-provider";
import { fmt } from "@/lib/i18n/format";

// Lightbox JS/CSS is only needed after the first tap on the photo.
const ProductLightbox = dynamic(() => import("./product-lightbox"), { ssr: false });

type GalleryImage = {
  id: string;
  url: string;
  alt: string | null;
};

type ProductGalleryProps = {
  images: GalleryImage[];
  productName: string;
};

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const { t } = useI18n();
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  // Mount the lightbox on first open only, then keep it for close animations
  const [lightboxLoaded, setLightboxLoaded] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const movedRef = useRef(false);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-xl border border-border bg-muted">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Package className="size-16" strokeWidth={1} />
          <span className="text-sm">{t.product.noImages}</span>
        </div>
      </div>
    );
  }

  const count = images.length;
  const activeImage = images[activeIndex];
  const go = (dir: number) => setActiveIndex((i) => (i + dir + count) % count);

  return (
    <div className="flex flex-col gap-3">
      {/* Main image — tap to open fullscreen, swipe to change */}
      <div
        className="group relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-xl border border-border bg-white"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
          movedRef.current = false;
        }}
        onTouchMove={(e) => {
          if (
            touchStartX.current !== null &&
            Math.abs(e.touches[0].clientX - touchStartX.current) > 10
          ) {
            movedRef.current = true;
          }
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current !== null) {
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }
          touchStartX.current = null;
        }}
        onClick={() => {
          if (!movedRef.current) {
            setLightboxLoaded(true);
            setOpen(true);
          }
        }}
      >
        <Image
          src={productImageSrc(activeImage.url)}
          alt={activeImage.alt ?? productName}
          fill
          sizes="(max-width: 768px) 100vw, 600px"
          className="object-contain"
          preload={activeIndex === 0}
          fetchPriority={activeIndex === 0 ? "high" : "auto"}
        />

        {/* Zoom hint */}
        <span className="pointer-events-none absolute right-2 top-2 flex size-9 items-center justify-center rounded-lg bg-black/45 text-white opacity-80 transition-opacity group-hover:opacity-100">
          <Expand className="size-4" />
        </span>

        {/* Arrows (when multiple) */}
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label={t.product.prevPhoto}
              onClick={(e) => {
                e.stopPropagation();
                go(-1);
              }}
              className="absolute left-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition-colors hover:bg-black/65"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label={t.product.nextPhoto}
              onClick={(e) => {
                e.stopPropagation();
                go(1);
              }}
              className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition-colors hover:bg-black/65"
            >
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/45 px-2.5 py-0.5 text-xs font-medium text-white">
              {activeIndex + 1} / {count}
            </span>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {count > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              aria-label={fmt(t.product.photo, { n: i + 1 })}
              aria-current={i === activeIndex}
              onClick={() => setActiveIndex(i)}
              className={cn(
                "relative size-16 flex-shrink-0 overflow-hidden rounded-lg border-2 bg-white transition-all sm:size-20",
                i === activeIndex
                  ? "border-primary ring-1 ring-primary/30"
                  : "border-border hover:border-muted-foreground/40"
              )}
            >
              <Image
                src={productImageSrc(img.url)}
                alt=""
                fill
                sizes="80px"
                className="object-contain p-1"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen lightbox: swipe + pinch/double-tap zoom */}
      {lightboxLoaded && (
        <ProductLightbox
          open={open}
          index={activeIndex}
          slides={images.map((img) => ({ src: productImageSrc(img.url), alt: img.alt ?? productName }))}
          onClose={() => setOpen(false)}
          onView={setActiveIndex}
        />
      )}
    </div>
  );
}
