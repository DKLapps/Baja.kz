"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Package, ChevronLeft, ChevronRight, Expand } from "lucide-react";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";
import { cn } from "@/lib/utils";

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
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const movedRef = useRef(false);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center rounded-xl border border-border bg-muted">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Package className="size-16" strokeWidth={1} />
          <span className="text-sm">Нет изображений</span>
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
          if (!movedRef.current) setOpen(true);
        }}
      >
        <Image
          src={activeImage.url}
          alt={activeImage.alt ?? productName}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-contain"
          priority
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
              aria-label="Предыдущее фото"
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
              aria-label="Следующее фото"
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
              onClick={() => setActiveIndex(i)}
              className={cn(
                "relative size-16 flex-shrink-0 overflow-hidden rounded-lg border-2 bg-white transition-all sm:size-20",
                i === activeIndex
                  ? "border-primary ring-1 ring-primary/30"
                  : "border-border hover:border-muted-foreground/40"
              )}
            >
              <Image
                src={img.url}
                alt={img.alt ?? `${productName} — фото ${i + 1}`}
                fill
                sizes="80px"
                className="object-contain p-1"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen lightbox: swipe + pinch/double-tap zoom */}
      <Lightbox
        open={open}
        close={() => setOpen(false)}
        index={activeIndex}
        on={{ view: ({ index }) => setActiveIndex(index) }}
        slides={images.map((img) => ({ src: img.url, alt: img.alt ?? productName }))}
        plugins={count > 1 ? [Zoom, Thumbnails] : [Zoom]}
        zoom={{ maxZoomPixelRatio: 3, doubleTapDelay: 250, doubleClickDelay: 250 }}
        carousel={{ finite: count <= 1 }}
        styles={{ container: { backgroundColor: "rgba(0, 0, 0, .92)" } }}
      />
    </div>
  );
}
