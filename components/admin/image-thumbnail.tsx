"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import { cn } from "@/lib/utils";

type GalleryImage = {
  url: string;
  alt?: string | null;
};

type Size = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<Size, string> = {
  sm: "size-10",
  md: "size-14",
  lg: "size-20",
};

export function ImageThumbnail({
  src,
  alt,
  images,
  startIndex = 0,
  size = "sm",
}: {
  /** Single image URL. Ignored if `images` is provided. */
  src?: string | null;
  /** Alt for single-image mode. */
  alt?: string | null;
  /** Gallery of images. When length > 1, lightbox shows prev/next + thumb strip. */
  images?: GalleryImage[];
  /** Which image to open first in gallery mode. */
  startIndex?: number;
  size?: Size;
}) {
  const gallery: GalleryImage[] = useMemo(() => {
    if (images && images.length > 0) return images;
    if (src) return [{ url: src, alt }];
    return [];
  }, [images, src, alt]);

  const clampedStart = Math.min(startIndex, Math.max(0, gallery.length - 1));
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(clampedStart);
  const [thumbErrored, setThumbErrored] = useState(false);

  // Reset error + active index when input changes — adjust state during
  // render, not in an effect
  const [prevInput, setPrevInput] = useState({ gallery, startIndex });
  if (prevInput.gallery !== gallery || prevInput.startIndex !== startIndex) {
    setPrevInput({ gallery, startIndex });
    setThumbErrored(false);
    setActiveIndex(clampedStart);
  }

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
      else if (e.key === "ArrowLeft")
        setActiveIndex((i) => (i - 1 + gallery.length) % gallery.length);
      else if (e.key === "ArrowRight")
        setActiveIndex((i) => (i + 1) % gallery.length);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, gallery.length]);

  const sizeClass = SIZE_CLASSES[size];
  const thumbImg = gallery[startIndex] ?? gallery[0];

  if (!thumbImg || thumbErrored) {
    return (
      <div
        className={`${sizeClass} shrink-0 rounded-md border border-border bg-muted/40 grid place-items-center text-muted-foreground`}
        aria-label="Нет изображения"
      >
        <ImageOff className="size-4" />
      </div>
    );
  }

  const hasGallery = gallery.length > 1;
  const active = gallery[activeIndex] ?? gallery[0];

  function prev() {
    setActiveIndex((i) => (i - 1 + gallery.length) % gallery.length);
  }
  function next() {
    setActiveIndex((i) => (i + 1) % gallery.length);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setActiveIndex(Math.min(startIndex, gallery.length - 1));
          setOpen(true);
        }}
        className={`${sizeClass} shrink-0 overflow-hidden rounded-md border border-border bg-muted/40 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
        aria-label="Открыть изображение"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbImg.url}
          alt={thumbImg.alt ?? ""}
          loading="lazy"
          onError={() => setThumbErrored(true)}
          className="size-full object-cover"
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm p-4 gap-3"
          onClick={() => setOpen(false)}
        >
          {/* Close */}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Закрыть"
            className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-background/80 text-foreground hover:bg-background transition-colors"
          >
            <X className="size-5" />
          </button>

          {/* Counter */}
          {hasGallery && (
            <div className="absolute top-4 left-4 rounded-full bg-background/80 px-3 py-1 text-xs text-foreground tabular-nums">
              {activeIndex + 1} / {gallery.length}
            </div>
          )}

          {/* Main image */}
          <div
            className="relative flex items-center justify-center max-h-[80vh] max-w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={active.url}
              alt={active.alt ?? ""}
              className="max-h-[80vh] max-w-[90vw] rounded-lg object-contain shadow-2xl"
            />

            {hasGallery && (
              <>
                {/* Side arrows — hidden on mobile, shown on sm+ (outside the image) */}
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Предыдущее"
                  className="hidden sm:grid absolute -left-14 size-11 place-items-center rounded-full bg-background/80 text-foreground hover:bg-background transition-colors"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Следующее"
                  className="hidden sm:grid absolute -right-14 size-11 place-items-center rounded-full bg-background/80 text-foreground hover:bg-background transition-colors"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>

          {/* Mobile bottom bar — big thumb-tappable prev/next */}
          {hasGallery && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex sm:hidden items-center gap-4"
            >
              <button
                type="button"
                onClick={prev}
                aria-label="Предыдущее"
                className="grid size-11 place-items-center rounded-full bg-background/80 text-foreground"
              >
                <ChevronLeft className="size-5" />
              </button>
              <span className="text-xs text-foreground/80 tabular-nums min-w-[3rem] text-center">
                {activeIndex + 1} / {gallery.length}
              </span>
              <button
                type="button"
                onClick={next}
                aria-label="Следующее"
                className="grid size-11 place-items-center rounded-full bg-background/80 text-foreground"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          )}

          {/* Thumb strip */}
          {hasGallery && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-w-[90vw] gap-2 overflow-x-auto px-1 py-2"
            >
              {gallery.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={cn(
                    "relative size-14 shrink-0 overflow-hidden rounded-md border-2 transition-colors",
                    i === activeIndex
                      ? "border-primary"
                      : "border-border/60 hover:border-muted-foreground/70 opacity-70 hover:opacity-100"
                  )}
                  aria-label={`Изображение ${i + 1}`}
                  aria-current={i === activeIndex}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.alt ?? ""}
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
