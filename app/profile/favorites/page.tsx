"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, HeartOff, HeartPulse } from "lucide-react";
import { toast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { profileService } from "@/services/profileService";
import { getFileUrl } from "@/services/fileStoreService";
import { useAuthStore } from "@/store/authStore";

function formatPrice(price: number) {
  return new Intl.NumberFormat("fa-IR").format(price);
}

export default function FavoritesPage() {
  const { isLoggedIn } = useAuthStore();
  const queryClient = useQueryClient();
  const { data: favorites = [], isLoading, error, refetch } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => profileService.getFavorites(),
    enabled: isLoggedIn,
    retry: false,
  });

  const removeMutation = useMutation({
    mutationFn: (productId: number) => profileService.removeFavorite(productId),
    onSuccess: () => {
      toast.success("از علاقه‌مندی‌ها حذف شد");
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    onError: (mutationError) =>
      toast.error(
        mutationError instanceof Error
          ? mutationError.message
          : "حذف از علاقه‌مندی‌ها ناموفق بود",
      ),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black">علاقه‌مندی‌ها</h2>
        <p className="mt-1 text-sm text-slate-500">
          محصولاتی که نشان کرده‌اید، برای خرید بعدی اینجا ذخیره می‌شوند.
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-3xl bg-slate-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <HeartPulse className="mx-auto size-12 text-slate-200" />
          <p className="mt-4 text-sm text-rose-600">
            {error instanceof Error
              ? error.message
              : "دریافت علاقه‌مندی‌ها ناموفق بود"}
          </p>
          <Button variant="outline" className="mt-4" onClick={() => refetch()}>
            تلاش دوباره
          </Button>
        </div>
      ) : favorites.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <Heart className="mx-auto size-12 text-slate-200" />
          <h3 className="mt-4 text-lg font-black">لیست علاقه‌مندی‌ها خالی است</h3>
          <p className="mt-2 text-sm text-slate-500">
            روی آیکون قلب صفحه محصول بزنید تا اینجا ذخیره شود.
          </p>
          <Button
            asChild
            className="mt-6 bg-rose-600 text-white hover:bg-rose-700"
          >
            <Link href="/products">مشاهده محصولات</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((product) => {
            const imageUrl = getFileUrl(product.image);

            return (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/8"
            >
              <Link
                href={`/products/${product.id}`}
                className="relative flex aspect-square items-center justify-center bg-linear-to-br from-slate-50 to-slate-100 bg-contain bg-center bg-no-repeat"
                style={
                  imageUrl
                    ? { backgroundImage: `url("${imageUrl}")` }
                    : undefined
                }
                aria-label={`مشاهده ${product.title}`}
              >
                {!imageUrl && <Heart className="size-14 text-slate-200" />}
                <Badge
                  className={`absolute right-4 top-4 ${
                    product.available
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {product.available ? "موجود" : "ناموجود"}
                </Badge>
              </Link>

              <div className="flex flex-1 flex-col p-5">
                <Link href={`/products/${product.id}`}>
                  <h3 className="line-clamp-2 font-extrabold leading-7 transition group-hover:text-rose-600">
                    {product.title}
                  </h3>
                </Link>
                <p className="mt-2 line-clamp-1 text-xs text-slate-500">
                  {product.shortDescription || "محصولی باکیفیت از آشاپ"}
                </p>

                <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                  <p>
                    <strong className="text-lg">
                      {formatPrice(product.price)}
                    </strong>
                    <span className="mr-1 text-xs text-slate-500">تومان</span>
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeMutation.mutate(product.id)}
                    disabled={removeMutation.isPending}
                    aria-label={`حذف ${product.title} از علاقه‌مندی‌ها`}
                  >
                    <HeartOff className="size-4" />
                    حذف
                  </Button>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
