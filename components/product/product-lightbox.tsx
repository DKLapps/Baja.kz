"use client";

import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Thumbnails from "yet-another-react-lightbox/plugins/thumbnails";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/thumbnails.css";

type ProductLightboxProps = {
  open: boolean;
  index: number;
  slides: { src: string; alt: string }[];
  onClose: () => void;
  onView: (index: number) => void;
};

/** Fullscreen viewer — loaded on demand by ProductGallery (next/dynamic). */
export default function ProductLightbox({
  open,
  index,
  slides,
  onClose,
  onView,
}: ProductLightboxProps) {
  const count = slides.length;
  return (
    <Lightbox
      open={open}
      close={onClose}
      index={index}
      on={{ view: ({ index }) => onView(index) }}
      slides={slides}
      plugins={count > 1 ? [Zoom, Thumbnails] : [Zoom]}
      zoom={{ maxZoomPixelRatio: 3, doubleTapDelay: 250, doubleClickDelay: 250 }}
      carousel={{ finite: count <= 1 }}
      styles={{ container: { backgroundColor: "rgba(0, 0, 0, .92)" } }}
    />
  );
}
