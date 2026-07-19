"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";

const slides = [
  {
    id: 1,
    image: "/images/banner/banner-2.jpg",
    alt: "پیشنهادهای ویژه فروشگاه آشاپ",
    eyebrow: "خرید هوشمند، انتخاب مطمئن",
    title: "هر چیزی که می‌خواهی،",
    highlight: "یک انتخاب بهتر نزدیک‌تر است.",
    description:
      "از تازه‌ترین کالاهای دیجیتال تا انتخاب‌های روزمره؛ با ضمانت اصالت، ارسال سریع و پشتیبانی واقعی خرید کن.",
    primaryLabel: "مشاهده محصولات",
    primaryHref: "/products",
    secondaryLabel: "دسته‌بندی‌ها",
    secondaryHref: "#categories",
  },
  {
    id: 2,
    image: "/images/banner/banner-1.gif",
    alt: "جشنواره خرید محصولات منتخب آشاپ",
    eyebrow: "جشنواره انتخاب‌های محبوب",
    title: "قیمت بهتر برای",
    highlight: "محصولاتی که دوستشان داری.",
    description:
      "پیشنهادهای محدود این هفته را ببین و محصولات منتخب را پیش از پایان موجودی با قیمت ویژه سفارش بده.",
    primaryLabel: "خرید با تخفیف",
    primaryHref: "/products?sort=popular",
    secondaryLabel: "درباره آشاپ",
    secondaryHref: "/about-us",
  },
];

export function Slider() {
  const [api, setApi] = React.useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [isInteracting, setIsInteracting] = React.useState(false);

  React.useEffect(() => {
    if (!api) return;

    const handleSelect = () => setSelectedIndex(api.selectedScrollSnap());
    api.on("select", handleSelect);
    api.on("reInit", handleSelect);

    return () => {
      api.off("select", handleSelect);
      api.off("reInit", handleSelect);
    };
  }, [api]);

  React.useEffect(() => {
    if (!api || !isPlaying || isInteracting) return;

    const timer = window.setInterval(() => api.scrollNext(), 5000);
    return () => window.clearInterval(timer);
  }, [api, isInteracting, isPlaying]);

  return (
    <section
      className="mx-auto max-w-7xl px-4 pb-8 pt-5 sm:px-6 lg:px-8"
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
        className="overflow-hidden rounded-[2rem] bg-slate-950 shadow-2xl shadow-blue-950/15"
      >
        <CarouselContent className="ml-0">
          {slides.map((slide) => (
            <CarouselItem key={slide.id} className="pl-0">
              <div className="relative isolate min-h-[510px] overflow-hidden px-6 py-12 sm:px-12 lg:flex lg:items-center lg:px-16">
                <Image
                  src={slide.image}
                  alt={slide.alt}
                  fill
                  priority={slide.id === 1}
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="-z-30 object-cover object-center"
                />
                <div className="absolute inset-0 -z-20 bg-slate-950/50" />
                <div className="absolute inset-0 -z-10 bg-linear-to-l from-slate-950 via-slate-950/90 to-blue-950/25" />
                <div className="absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-blue-500/25 blur-3xl" />

                <div className="max-w-2xl text-white">
                  <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-blue-100 backdrop-blur">
                    <Sparkles className="size-4" /> {slide.eyebrow}
                  </span>
                  <h2 className="text-4xl font-black leading-[1.25] sm:text-5xl lg:text-6xl">
                    {slide.title}
                    <span className="block text-blue-400">{slide.highlight}</span>
                  </h2>
                  <p className="mt-6 max-w-xl text-base leading-8 text-slate-300 sm:text-lg">
                    {slide.description}
                  </p>
                  <div className="mt-9 flex flex-wrap gap-3">
                    <Button asChild size="lg" className="h-12 bg-blue-500 px-6 text-white hover:bg-blue-600">
                      <Link href={slide.primaryHref}>
                        {slide.primaryLabel} <ArrowLeft />
                      </Link>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outline"
                      className="h-12 border-white/25 bg-white/5 px-6 text-white hover:bg-white/15 hover:text-white"
                    >
                      <Link href={slide.secondaryHref}>{slide.secondaryLabel}</Link>
                    </Button>
                  </div>
                </div>

                <div className="mt-12 grid grid-cols-3 gap-3 text-center text-white lg:absolute lg:bottom-10 lg:left-10 lg:mt-0 lg:w-[360px]">
                  {[
                    ["+۲۵۰۰", "کالای متنوع"],
                    ["+۱۸ هزار", "خریدار راضی"],
                    ["۷ روز", "ضمانت بازگشت"],
                  ].map(([value, label]) => (
                    <div key={label} className="rounded-2xl border border-white/10 bg-white/8 p-4 backdrop-blur-md">
                      <strong className="block text-lg">{value}</strong>
                      <span className="mt-1 block text-[11px] text-slate-300">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        <div className="absolute bottom-5 right-6 z-20 flex items-center gap-2 sm:right-10">
          <button
            type="button"
            onClick={() => api?.scrollPrev()}
            className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-slate-950/45 text-white backdrop-blur transition hover:bg-white hover:text-slate-950"
            aria-label="اسلاید قبلی"
          >
            <ChevronRight className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((current) => !current)}
            className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-slate-950/45 text-white backdrop-blur transition hover:bg-white hover:text-slate-950"
            aria-label={isPlaying ? "توقف پخش خودکار" : "ادامه پخش خودکار"}
          >
            {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => api?.scrollNext()}
            className="flex size-10 items-center justify-center rounded-full border border-white/15 bg-slate-950/45 text-white backdrop-blur transition hover:bg-white hover:text-slate-950"
            aria-label="اسلاید بعدی"
          >
            <ChevronLeft className="size-5" />
          </button>
        </div>

        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2" aria-label="انتخاب اسلاید">
          {slides.map((slide, index) => (
            <button
              type="button"
              key={slide.id}
              onClick={() => api?.scrollTo(index)}
              className={`h-2 rounded-full transition-all ${selectedIndex === index ? "w-8 bg-blue-400" : "w-2 bg-white/45 hover:bg-white"}`}
              aria-label={`رفتن به اسلاید ${index + 1}`}
              aria-current={selectedIndex === index ? "true" : undefined}
            />
          ))}
        </div>
      </Carousel>
    </section>
  );
}
