"use client";

// import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { useBanners } from "@/hooks/useBanners";
import { getFileUrl } from "@/services/fileStoreService";
import {
  isBannerVisibleNow,
  sortBannersByOrder,
} from "@/services/bannerService";
import { useEffect, useMemo, useState } from "react";

export function Slider() {
  const { data: banners, isLoading } = useBanners({
    Type: 2,
    PageNumber: 1,
    PageSize: 50,
  });
  const slides = useMemo(
    () =>
      sortBannersByOrder(
        (banners ?? []).filter((banner) => isBannerVisibleNow(banner)),
      ),
    [banners],
  );
  const hasMultipleSlides = slides.length > 1;

  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    if (!api) return;

    const handleSelect = () => setSelectedIndex(api.selectedScrollSnap());
    api.on("select", handleSelect);
    api.on("reInit", handleSelect);

    return () => {
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api || !isPlaying || isInteracting || !hasMultipleSlides) return;

    const timer = window.setInterval(() => api.scrollNext(), 5000);
    return () => window.clearInterval(timer);
  }, [api, hasMultipleSlides, isInteracting, isPlaying]);

  if (isLoading) {
    return <div className="aspect-[24/5] w-full animate-pulse bg-rose-50" />;
  }

  if (slides.length === 0) {
    return null;
  }

  return (
    <section
      className="group/slider w-full bg-white"
      aria-label="پیشنهادهای ویژه آشاپ"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsInteracting(false);
        }
      }}
    >
      <Carousel
        setApi={setApi}
        opts={{ loop: true, direction: "rtl" }}
        className="w-full overflow-hidden"
      >
        <CarouselContent className="ml-0">
          {slides.map((banner) => (
            <CarouselItem key={banner.id} className="pl-0">
              <Link
                href={banner.url || "/products"}
                className="relative block aspect-[24/5] w-full overflow-hidden bg-rose-50"
                aria-label={banner.title || "بنر اسلایدر"}
              >
                <Image
                  src={getFileUrl(banner.image)}
                  alt={banner.title || "بنر اسلایدر"}
                  fill
                  priority={banner.id === slides[0].id}
                  unoptimized
                  sizes="100vw"
                  className="object-cover"
                />
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>

        {hasMultipleSlides ? (
          <>
            <button
              type="button"
              onClick={() => api?.scrollPrev()}
              className="absolute left-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-rose-200 bg-white text-slate-500 shadow-lg transition hover:bg-rose-600 hover:text-white md:opacity-0 md:group-hover/slider:opacity-100 md:group-focus-within/slider:opacity-100"
              aria-label="اسلاید قبلی"
            >
              <ChevronLeft className="size-5" />
            </button>

            <button
              type="button"
              onClick={() => api?.scrollNext()}
              className="absolute right-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-rose-200 bg-white text-slate-500 shadow-lg transition hover:bg-rose-600 hover:text-white md:opacity-0 md:group-hover/slider:opacity-100 md:group-focus-within/slider:opacity-100"
              aria-label="اسلاید بعدی"
            >
              <ChevronRight className="size-5" />
            </button>

            <div
              className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/70 px-3 py-2 shadow-sm backdrop-blur-sm"
              aria-label="انتخاب اسلاید"
            >
              {slides.map((banner, index) => (
                <button
                  type="button"
                  key={banner.id}
                  onClick={() => api?.scrollTo(index)}
                  className={`size-2 rounded-full transition-all ${
                    selectedIndex === index
                      ? "bg-slate-900 ring-2 ring-white"
                      : "bg-slate-400 hover:bg-rose-600"
                  }`}
                  aria-label={`رفتن به اسلاید ${index + 1}`}
                  aria-current={selectedIndex === index ? "true" : undefined}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsPlaying((current) => !current)}
              className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full border border-white/70 bg-white/75 text-slate-600 shadow-sm backdrop-blur-sm transition hover:bg-rose-600 hover:text-white md:opacity-0 md:group-hover/slider:opacity-100 md:group-focus-within/slider:opacity-100"
              aria-label={isPlaying ? "توقف پخش خودکار" : "ادامه پخش خودکار"}
            >
              {isPlaying ? (
                <Pause className="size-3.5" />
              ) : (
                <Play className="size-3.5" />
              )}
            </button>
          </>
        ) : null}
      </Carousel>
    </section>
  );
}
