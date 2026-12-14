"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "@/lib/toast";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { FaArrowRight } from "@/components/Icons";
import { ProductFormValues } from "../types";
import { formSchema } from "../schema";
import { useCreateProduct } from "@/hooks/useProducts";

function IdsInput({
  value,
  onChange,
}: {
  value: number[];
  onChange: (value: number[]) => void;
}) {
  const [text, setText] = useState(value.join(", "));

  return (
    <Input
      value={text}
      placeholder="مثال: 1, 2, 3"
      onChange={(event) => {
        const nextText = event.target.value;
        setText(nextText);
        onChange(
          nextText
            .split(",")
            .map((item) => Number(item.trim()))
            .filter((item) => Number.isInteger(item) && item > 0)
        );
      }}
    />
  );
}

export default function NewProductPage() {
  const router = useRouter();
  const createProduct = useCreateProduct();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      code: "",
      price: 0,
      shortDescription: "",
      description: "",
      image: "",
      productGalleries: [],
      productFeatures: [],
      colorsIds: [],
      categoriesIds: [],
      brandsIds: [],
    },
  });

  const galleries = useFieldArray({
    control: form.control,
    name: "productGalleries",
  });
  const features = useFieldArray({
    control: form.control,
    name: "productFeatures",
  });
  const preview = useWatch({ control: form.control });

  async function onSubmit(data: ProductFormValues) {
    try {
      await createProduct.mutateAsync(data);
      toast.success("محصول با موفقیت ایجاد شد!");

      router.push("/admin/products");
    } catch (error) {
      console.error("خطا در ایجاد محصول:", error);
      toast.error("خطا در ایجاد محصول", {
        description:
          error instanceof Error
            ? error.message
            : "مشکلی پیش آمده است. لطفاً دوباره تلاش کنید.",
        position: "bottom-right",
      });
    }
  }

  return (
    <div className="container mx-auto flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="w-fit gap-2 rounded-full px-3 text-rose-600 transition hover:bg-rose-50 hover:text-rose-700"
        >
          <FaArrowRight className="size-4" />
          بازگشت
        </Button>

        <div>
          <h1 className="text-2xl font-bold">ایجاد محصول جدید</h1>
          <p className="mt-1 text-sm text-gray-500">
            اطلاعات محصول را به دقت وارد کنید
          </p>
        </div>
      </div>

      <Card className="w-full">
        <CardHeader>
          <CardTitle>اطلاعات محصول</CardTitle>
          <CardDescription>
            تمام فیلدهای علامت‌دار شده با{" "}
            <span className="text-red-500">*</span> اجباری هستند
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form id="product-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup className="space-y-6 grid grid-cols-2">
              {/* نام محصول */}
              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldTitle>
                      نام محصول <span className="text-red-500">*</span>
                    </FieldTitle>
                    <Input
                      {...field}
                      id="product-title"
                      aria-invalid={fieldState.invalid}
                      placeholder="مثال: هدفون بی سیم سونی"
                      autoComplete="off"
                    />
                    <FieldDescription>
                      نام محصول را به صورت کامل وارد کنید
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* کد محصول */}
              <Controller
                name="code"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldTitle>
                      کد محصول <span className="text-red-500">*</span>
                    </FieldTitle>
                    <Input
                      {...field}
                      id="product-code"
                      aria-invalid={fieldState.invalid}
                      placeholder="مثال: PRD-001"
                      autoComplete="off"
                    />
                    <FieldDescription>
                      کد یکتای محصول را وارد کنید
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* قیمت */}
              <Controller
                name="price"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldTitle>
                      قیمت <span className="text-red-500">*</span>
                    </FieldTitle>
                    <Input
                      {...field}
                      id="product-price"
                      type="number"
                      aria-invalid={fieldState.invalid}
                      placeholder="۰"
                      autoComplete="off"
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(
                          value === "" ? undefined : Number(value)
                        );
                      }}
                    />
                    <FieldDescription>
                      قیمت محصول را به دلار وارد کنید
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* تصویر */}
              <Controller
                name="image"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-image">آدرس تصویر</FieldLabel>
                    <Input
                      {...field}
                      id="product-image"
                      aria-invalid={fieldState.invalid}
                      placeholder="https://example.com/image.jpg"
                      autoComplete="off"
                    />
                    <FieldDescription>
                      آدرس کامل تصویر اصلی محصول را وارد کنید
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* توضیح کوتاه */}
              <Controller
                name="shortDescription"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldTitle>
                      توضیح کوتاه <span className="text-red-500">*</span>
                    </FieldTitle>
                    <InputGroup>
                      <InputGroupTextarea
                        {...field}
                        id="product-short-desc"
                        placeholder="توضیح مختصر درباره محصول..."
                        rows={3}
                        className="min-h-16 resize-none"
                        aria-invalid={fieldState.invalid}
                      />
                      <InputGroupAddon align="block-end">
                        <InputGroupText className="tabular-nums">
                          {field.value.length}/200 characters
                        </InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>
                      توضیح کوتاهی که در کارت محصولات نمایش داده میشود
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {/* توضیحات کامل */}
              <Controller
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldTitle>
                      توضیح کامل <span className="text-red-500">*</span>
                    </FieldTitle>
                    <InputGroup>
                      <InputGroupTextarea
                        {...field}
                        id="product-desc"
                        placeholder="توضیحات کامل و دقیق محصول..."
                        rows={6}
                        className="min-h-24 resize-none"
                        aria-invalid={fieldState.invalid}
                      />
                      <InputGroupAddon align="block-end">
                        <InputGroupText className="tabular-nums">
                          {field.value.length}/1000 characters
                        </InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>
                      توضیحات کامل و دقیق محصول را وارد کنید
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {(["colorsIds", "categoriesIds", "brandsIds"] as const).map(
                (name) => {
                  const labels = {
                    colorsIds: "شناسه رنگ‌ها",
                    categoriesIds: "شناسه دسته‌بندی‌ها",
                    brandsIds: "شناسه برندها",
                  };

                  return (
                    <Controller
                      key={name}
                      name={name}
                      control={form.control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel>{labels[name]}</FieldLabel>
                          <IdsInput
                            value={field.value}
                            onChange={field.onChange}
                          />
                          <FieldDescription>
                            شناسه‌ها را با ویرگول از هم جدا کنید
                          </FieldDescription>
                          {fieldState.invalid && (
                            <FieldError errors={[fieldState.error]} />
                          )}
                        </Field>
                      )}
                    />
                  );
                }
              )}

              <div className="col-span-2 space-y-4 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">گالری محصول</h2>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      galleries.append({ displayPriority: 0, imageName: "" })
                    }
                  >
                    افزودن تصویر
                  </Button>
                </div>
                {galleries.fields.map((gallery, index) => (
                  <div
                    key={gallery.id}
                    className="grid gap-3 md:grid-cols-[1fr_160px_auto]"
                  >
                    <Input
                      placeholder="نام یا آدرس تصویر"
                      {...form.register(`productGalleries.${index}.imageName`)}
                    />
                    <Input
                      type="number"
                      min={0}
                      placeholder="اولویت نمایش"
                      {...form.register(
                        `productGalleries.${index}.displayPriority`,
                        {
                          valueAsNumber: true,
                        }
                      )}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => galleries.remove(index)}
                    >
                      حذف
                    </Button>
                  </div>
                ))}
              </div>

              <div className="col-span-2 space-y-4 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">ویژگی‌های محصول</h2>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      features.append({
                        productFeaturesCategoryId: 1,
                        productFeaturesId: 1,
                        featureValue: "",
                      })
                    }
                  >
                    افزودن ویژگی
                  </Button>
                </div>
                {features.fields.map((feature, index) => (
                  <div
                    key={feature.id}
                    className="grid gap-3 md:grid-cols-[160px_160px_1fr_auto]"
                  >
                    <Input
                      type="number"
                      min={1}
                      placeholder="شناسه گروه ویژگی"
                      {...form.register(
                        `productFeatures.${index}.productFeaturesCategoryId`,
                        { valueAsNumber: true }
                      )}
                    />
                    <Input
                      type="number"
                      min={1}
                      placeholder="شناسه ویژگی"
                      {...form.register(
                        `productFeatures.${index}.productFeaturesId`,
                        { valueAsNumber: true }
                      )}
                    />
                    <Input
                      placeholder="مقدار ویژگی"
                      {...form.register(
                        `productFeatures.${index}.featureValue`
                      )}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => features.remove(index)}
                    >
                      حذف
                    </Button>
                  </div>
                ))}
              </div>
            </FieldGroup>
          </form>
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            بازنشانی
          </Button>
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              انصراف
            </Button>
            <Button
              type="submit"
              form="product-form"
              disabled={createProduct.isPending}
            >
              {createProduct.isPending ? "در حال ذخیره..." : "ذخیره محصول"}
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* خلاصه اطلاعات */}
      {preview.title && (
        <Card className="w-full max-w-2xl mx-auto mt-6">
          <CardHeader>
            <CardTitle className="text-sm">پیش‌نمایش محصول</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-500">نام:</span>
                <p className="font-medium truncate">{preview.title || "-"}</p>
              </div>
              <div>
                <span className="text-gray-500">کد:</span>
                <p className="font-medium">{preview.code || "-"}</p>
              </div>
              <div>
                <span className="text-gray-500">قیمت:</span>
                <p className="font-medium">{preview.price || 0}</p>
              </div>
              {preview.shortDescription && (
                <div className="col-span-2 md:col-span-3">
                  <span className="text-gray-500">توضیح کوتاه:</span>
                  <p className="text-sm text-gray-700 truncate">
                    {preview.shortDescription}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
