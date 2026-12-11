"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { useI18n } from "@/components/i18n/locale-provider";
import { fmt } from "@/lib/i18n/format";

/**
 * Lightweight YouTube embed: a static thumbnail until the user clicks play.
 * The real iframe pulls ~1 MB of third-party JS, so it only loads on demand.
 */
export function YouTubeFacade({ videoId, title }: { videoId: string; title: string }) {
  const { t } = useI18n();
  const [active, setActive] = useState(false);

  if (active) {
    return (
      <iframe
        className="absolute inset-0 size-full"
        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActive(true)}
      aria-label={fmt(t.common.watchVideo, { title })}
      className="group absolute inset-0 size-full"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- YouTube CDN thumbnail, no optimization needed */}
      <img
        src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        className="size-full object-cover opacity-80 transition-opacity group-hover:opacity-100"
      />
      <span className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform group-hover:scale-110">
        <Play className="size-7 fill-current" />
      </span>
    </button>
  );
}
