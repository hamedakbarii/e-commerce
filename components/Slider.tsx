"use client";

import * as React from "react";
import Image from "next/image";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";

export function Slider() {
  const images = [
    { id: 0, src: "/images/banner/banner-1.gif" },
    { id: 1, src: "/images/banner/banner-2.jpg" },
  ];

  return (
    <Carousel className="w-full max-w-[93%] mx-auto">
      <CarouselContent>
        {images?.map((image) => (
          <CarouselItem key={image.id}>
            <Card>
              <CardContent className="relative aspect-square p-0 overflow-hidden h-[300px]!">
                <Image
                  src={image.src}
                  alt={image.src}
                  fill
                  className="object-cover"
                />
              </CardContent>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
