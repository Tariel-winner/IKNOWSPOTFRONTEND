"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";
import type { ListingMediaItem } from "@/lib/listing";

type Props = {
  media: ListingMediaItem[];
  title: string;
};

function PlayBadge() {
  return (
    <span className="media-play-badge" aria-hidden>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8 5.14v13.72L19 12 8 5.14z" />
      </svg>
    </span>
  );
}

function thumbSrc(item: ListingMediaItem): string | undefined {
  if (item.kind === "image") return item.url;
  return item.posterUrl;
}

export function ListingMediaCarousel({ media, title }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [showMoreHint, setShowMoreHint] = useState(false);

  const updateMoreHint = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const canScroll = el.scrollWidth - el.clientWidth > 12;
    const nearEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 24;
    setShowMoreHint(canScroll && !nearEnd && media.length > 1);
  }, [media.length]);

  useEffect(() => {
    updateMoreHint();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateMoreHint, { passive: true });
    const ro = new ResizeObserver(updateMoreHint);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateMoreHint);
      ro.disconnect();
    };
  }, [updateMoreHint]);

  if (media.length === 0) {
    return <div className="hero-placeholder">Trip photo</div>;
  }

  const hiddenHint = Math.max(0, media.length - 2);

  return (
    <>
      <div className="media-strip-wrap">
        <div
          ref={scrollerRef}
          className="media-strip"
          role="list"
          aria-label="Listing photos and videos"
        >
          {media.map((item, index) => {
            const src = thumbSrc(item);
            const label =
              item.kind === "video"
                ? `Play video ${index + 1} of ${media.length}`
                : `View photo ${index + 1} of ${media.length}`;
            return (
              <button
                key={`${item.kind}-${item.url}-${index}`}
                type="button"
                className="media-cell"
                role="listitem"
                aria-label={label}
                onClick={() => setOpenIndex(index)}
              >
                {src ? (
                  <Image
                    className="media-cell-img"
                    src={src}
                    alt=""
                    width={440}
                    height={440}
                    unoptimized
                    priority={index === 0}
                  />
                ) : (
                  <div className="media-cell-fallback">
                    {item.kind === "video" ? "Video" : "Photo"}
                  </div>
                )}
                {item.kind === "video" ? <PlayBadge /> : null}
              </button>
            );
          })}
        </div>

        {showMoreHint && hiddenHint > 0 ? (
          <div className="media-more-hint" aria-hidden>
            +{hiddenHint}
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </div>
        ) : null}
      </div>

      {openIndex != null ? (
        <MediaLightbox
          media={media}
          title={title}
          index={openIndex}
          onIndexChange={setOpenIndex}
          onClose={() => setOpenIndex(null)}
        />
      ) : null}
    </>
  );
}

type LightboxProps = {
  media: ListingMediaItem[];
  title: string;
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
};

function MediaLightbox({
  media,
  title,
  index,
  onIndexChange,
  onClose,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartX = useRef<number | null>(null);
  const labelId = useId();
  const item = media[index];
  const canPrev = index > 0;
  const canNext = index < media.length - 1;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.load();
    const play = video.play();
    if (play) play.catch(() => {});
    return () => {
      video.pause();
    };
  }, [item?.url, item?.kind]);

  const goPrev = useCallback(() => {
    if (canPrev) onIndexChange(index - 1);
  }, [canPrev, index, onIndexChange]);

  const goNext = useCallback(() => {
    if (canNext) onIndexChange(index + 1);
  }, [canNext, index, onIndexChange]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start == null) return;
    const end = e.changedTouches[0]?.clientX;
    if (end == null) return;
    const delta = end - start;
    if (Math.abs(delta) < 56) return;
    if (delta > 0) goPrev();
    else goNext();
  };

  if (!item) return null;

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelId}
      tabIndex={-1}
      ref={dialogRef}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lightbox-chrome">
        <p id={labelId} className="lightbox-title">
          {title}
          <span className="lightbox-count">
            {index + 1} / {media.length}
          </span>
        </p>
        <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div
        className="lightbox-stage"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {canPrev ? (
          <button type="button" className="lightbox-nav lightbox-nav-prev" onClick={goPrev} aria-label="Previous">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M15 6l-6 6 6 6" />
            </svg>
          </button>
        ) : (
          <span className="lightbox-nav-spacer" />
        )}

        <div className="lightbox-media">
          {item.kind === "video" ? (
            <video
              key={item.url}
              ref={videoRef}
              className="lightbox-video"
              src={item.url}
              poster={item.posterUrl}
              controls
              playsInline
              preload="metadata"
              controlsList="nodownload"
            />
          ) : (
            // Fullscreen native img — works reliably in WKWebView.
            // eslint-disable-next-line @next/next/no-img-element
            <img className="lightbox-image" src={item.url} alt="" />
          )}
        </div>

        {canNext ? (
          <button type="button" className="lightbox-nav lightbox-nav-next" onClick={goNext} aria-label="Next">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        ) : (
          <span className="lightbox-nav-spacer" />
        )}
      </div>

      {media.length > 1 ? (
        <div className="lightbox-dots" role="tablist" aria-label="Media">
          {media.map((m, i) => (
            <button
              key={`dot-${m.url}-${i}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`${m.kind} ${i + 1}`}
              className={`lightbox-dot${i === index ? " is-active" : ""}`}
              onClick={() => onIndexChange(i)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
