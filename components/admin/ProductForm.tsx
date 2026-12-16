"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "@/lib/toast";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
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
import AutoCompleteUi, {
  type AutoCompleteOption,
} from "@/components/AutoCompleteUi";
import { FaArrowRight, FaUpload } from "@/components/Icons";
import { fileStore, getFileUrl } from "@/services/fileStoreService";
import { extractCategories } from "@/services/categoryService";
import { useCategories } from "@/hooks/useCategories";
import {
  useBrandOptions,
  useColorOptions,
} from "@/hooks/useProductSelects";
import { useCreateProduct, useUpdateProduct } from "@/hooks/useProducts";
import type { ProductFormValues } from "@/app/admin/products/types";
import { formSchema } from "@/app/admin/products/schema";

interface ProductFormProps {
  mode?: "create" | "edit";
  productId?: number;
  initialValues?: ProductFormValues;
}

type UploadedFile = { url: string; fileId: number | null };

function extractUploadedFile(result: unknown): UploadedFile {
  const root = (result ?? {}) as Record<string, unknown>;
  const data = (root.data ?? root) as Record<string, unknown>;
  const file = (data.file ?? data) as Record<string, unknown>;

  const rawUrl = file.url ?? file.filePath ?? file.path;
  const rawId = file.fileId ?? file.id;

  return {
    url: typeof rawUrl === "string" ? rawUrl : "",
    fileId:
      rawId !== null && rawId !== undefined && Number.isFinite(Number(rawId))
        ? Number(rawId)
        : null,
  };
}

const defaultValues: ProductFormValues = {
  title: "",
  code: "",
  price: 0,
  shortDescription: "",
  description: "",
  image: "",
  imageFileId: null,
  productGalleries: [],
  productFeatures: [],
  colorsIds: [],
  categoriesIds: [],
  brandsIds: [],
};

export default function ProductForm({
  mode = "create",
  productId,
  initialValues,
}: ProductFormProps) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const mutation = isEdit ? updateProduct : createProduct;

  const { data: categoriesData } = useCategories();
  const { data: colorOptions = [] } = useColorOptions();
  const { data: brandOptions = [] } = useBrandOptions();
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const categoryOptions = useMemo(() => {
    const categories = extractCategories(categoriesData);
    const titles = new Map(
      categories.map((category) => [category.id, category.title]),
    );

    return categories.map((category) => {
      const parent = category.parentId
        ? titles.get(category.parentId)
        : undefined;

      return {
        id: category.id,
        label: parent ? `${parent} / ${category.title}` : category.title,
        hint: parent,
      };
    });
  }, [categoriesData]);

  const selectFields: Array<{
    name: "colorsIds" | "brandsIds" | "categoriesIds";
    label: string;
    options: AutoCompleteOption[];
    placeholder: string;
    searchPlaceholder: string;
    multiple: boolean;
  }> = [
    {
      name: "colorsIds",
      label: "رنگ ها",
      options: colorOptions,
      placeholder: "رنگ ها را انتخاب کنید",
      searchPlaceholder: "جستجوی رنگ...",
      multiple: true,
    },
    {
      name: "brandsIds",
      label: "برند",
      options: brandOptions,
      placeholder: "برند را انتخاب کنید",
      searchPlaceholder: "جستجوی برند...",
      multiple: true,
    },
    {
      name: "categoriesIds",
      label: "دسته بندی محصول",
      options: categoryOptions,
      placeholder: "دسته بندی را انتخاب کنید",
      searchPlaceholder: "جستجوی دسته بندی...",
      multiple: false,
    },
  ];

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { ...defaultValues, ...initialValues },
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

  async function handleUpload(
    file: File | undefined,
    target: "image" | number,
  ) {
    if (!file) return;

    const key = target === "image" ? "image" : `gallery-${target}`;
    setUploadingField(key);

    try {
      const result = await fileStore.upload({ file, category: 3 });
      const uploaded = extractUploadedFile(result);

      if (!uploaded.url) {
        throw new Error("آدرس فایل در پاسخ پیدا نشد");
      }

      if (target === "image") {
        form.setValue("image", uploaded.url, {
          shouldValidate: true,
          shouldDirty: true,
        });
        form.setValue("imageFileId", uploaded.fileId, { shouldDirty: true });
        toast.success("تصویر اصلی آپلود شد");
      } else {
        form.setValue(`productGalleries.${target}.imageName`, uploaded.url, {
          shouldValidate: true,
          shouldDirty: true,
        });
        form.setValue(
          `productGalleries.${target}.imageFileId`,
          uploaded.fileId,
          { shouldDirty: true },
        );
        toast.success("تصویر گالری آپلود شد");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "خطا در آپلود تصویر",
      );
    } finally {
      setUploadingField(null);
    }
  }

  async function onSubmit(data: ProductFormValues) {
    try {
      if (isEdit && productId) {
        await updateProduct.mutateAsync({ ...data, id: productId });
        toast.success("محصول با موفقیت ویرایش شد");
      } else {
        await createProduct.mutateAsync(data);
        toast.success("محصول با موفقیت ایجاد شد!");
      }

      router.push("/admin/products");
    } catch (error) {
      console.error("خطا در ذخیره محصول:", error);
      toast.error(isEdit ? "خطا در ویرایش محصول" : "خطا در ایجاد محصول", {
        description:
          error instanceof Error
            ? error.message
            : "مشکلی پیش آمده است. لطفاً دوباره تلاش کنید.",
        position: "bottom-right",
      });
    }
  }

  return (
    <div className="container mx-auto flex flex-col gap-7 px-4 py-6 md:px-6">
      {/* Header */}
      <div className="flex items-center gap-3 rounded-md border border-rose-100 bg-linear-to-l from-rose-50/80 to-white p-5 shadow-sm">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="w-10 h-10 w-fit rounded-full border border-rose-100 bg-white text-rose-700 shadow-sm transition hover:bg-rose-100 cursor-pointer"
        >
          <FaArrowRight className="size-4" />
        </Button>

        <div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-800">
              {isEdit ? "ویرایش محصول" : "ایجاد محصول جدید"}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              اطلاعات و مشخصات محصول را در بخش‌های زیر وارد کنید
            </p>
          </div>
        </div>
      </div>

      <Card className="w-full overflow-hidden rounded-md border border-rose-100 bg-white shadow-sm">
        <CardHeader className="border-b border-rose-100 bg-linear-to-l from-rose-50/80 via-white to-white px-6 py-2">
          <CardTitle className="text-lg font-bold text-slate-800">
            اطلاعات محصول
          </CardTitle>
        </CardHeader>

        <div>
          <form id="product-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup className="md:grid-cols-2">
              {/* نام محصول */}
              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field className="" data-invalid={fieldState.invalid}>
                    <FieldTitle className="text-sm font-semibold text-slate-700">
                      نام محصول <span className="text-red-500">*</span>
                    </FieldTitle>
                    <Input
                      {...field}
                      id="product-title"
                      aria-invalid={fieldState.invalid}
                      placeholder="مثال: هدفون بی سیم سونی"
                      autoComplete="off"
                    />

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
                  <Field className="" data-invalid={fieldState.invalid}>
                    <FieldTitle className="text-sm font-semibold text-slate-700">
                      کد محصول <span className="text-red-500">*</span>
                    </FieldTitle>
                    <Input
                      {...field}
                      id="product-code"
                      aria-invalid={fieldState.invalid}
                      placeholder="مثال: PRD-001"
                      autoComplete="off"
                    />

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
                  <Field className="" data-invalid={fieldState.invalid}>
                    <FieldTitle className="text-sm font-semibold text-slate-700">
                      قیمت <span className="text-red-500">*</span>
                    </FieldTitle>
                    <Input
                      {...field}
                      id="product-price"
                      type="string"
                      aria-invalid={fieldState.invalid}
                      placeholder="۰"
                      autoComplete="off"
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(
                          value === "" ? undefined : Number(value),
                        );
                      }}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {selectFields.map((config) => (
                <Controller
                  key={config.name}
                  name={config.name}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field className="" data-invalid={fieldState.invalid}>
                      <FieldLabel>{config.label}</FieldLabel>
                      <AutoCompleteUi
                        options={config.options}
                        value={field.value ?? []}
                        onChange={field.onChange}
                        placeholder={config.placeholder}
                        searchPlaceholder={config.searchPlaceholder}
                        multiple={config.multiple}
                        invalid={fieldState.invalid}
                      />

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              ))}

              {/* تصویر اصلی */}
              <Controller
                name="image"
                control={form.control}
                render={({ field, fieldState }) => {
                  const imageUrl = field.value ? getFileUrl(field.value) : "";

                  return (
                    <Field className="" data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-image">
                        تصویر اصلی
                      </FieldLabel>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl border-2 border-dashed border-rose-200 bg-gradient-to-br from-rose-50 to-white shadow-inner">
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt="پیشنمایش تصویر محصول"
                              fill
                              unoptimized
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex size-full flex-col items-center justify-center gap-2 text-xs font-medium text-rose-400">
                              بدون تصویر
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-2">
                          <Input
                            {...field}
                            id="product-image"
                            dir="ltr"
                            aria-invalid={fieldState.invalid}
                            placeholder="https://example.com/image.jpg"
                            autoComplete="off"
                          />
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 shadow-sm transition hover:border-rose-300 hover:bg-rose-100">
                            {uploadingField === "image" ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <FaUpload className="size-4" />
                            )}
                            {uploadingField === "image"
                              ? "در حال آپلود..."
                              : "آپلود تصویر"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={uploadingField === "image"}
                              onChange={(event) =>
                                handleUpload(event.target.files?.[0], "image")
                              }
                            />
                          </label>
                        </div>
                      </div>

                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  );
                }}
              />

              {/* توضیح کوتاه */}
              <Controller
                name="shortDescription"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    className="md:col-span-2"
                    data-invalid={fieldState.invalid}
                  >
                    <FieldTitle className="mb-1.5 text-sm font-semibold text-slate-700">
                      توضیح کوتاه <span className="text-red-500">*</span>
                    </FieldTitle>
                    <InputGroup>
                      <InputGroupTextarea
                        {...field}
                        id="product-short-desc"
                        placeholder="توضیح مختصر درباره محصول..."
                        rows={3}
                        className="min-h-20 resize-none rounded-xl border-slate-200 bg-slate-50/50 transition focus-visible:border-rose-300 focus-visible:bg-white focus-visible:ring-rose-200"
                        aria-invalid={fieldState.invalid}
                      />
                      <InputGroupAddon align="block-end">
                        <InputGroupText className="tabular-nums">
                          {field.value.length}/200 کاراکتر
                        </InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>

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
                  <Field
                    className="md:col-span-2"
                    data-invalid={fieldState.invalid}
                  >
                    <FieldTitle className="mb-1.5 text-sm font-semibold text-slate-700">
                      توضیح کامل <span className="text-red-500">*</span>
                    </FieldTitle>
                    <InputGroup>
                      <InputGroupTextarea
                        {...field}
                        id="product-desc"
                        placeholder="توضیحات کامل و دقیق محصول..."
                        rows={6}
                        className="min-h-32 resize-none rounded-xl border-slate-200 bg-slate-50/50 transition focus-visible:border-rose-300 focus-visible:bg-white focus-visible:ring-rose-200"
                        aria-invalid={fieldState.invalid}
                      />
                      <InputGroupAddon align="block-end">
                        <InputGroupText className="tabular-nums">
                          {field.value.length}/1000 کاراکتر
                        </InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <div className="space-y-4 rounded-2xl border border-rose-100 bg-linear-to-br from-rose-50/50 to-white p-5 md:col-span-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">گالری محصول</h2>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      galleries.append({
                        displayPriority: 0,
                        imageName: "",
                        imageFileId: null,
                      })
                    }
                  >
                    افزودن تصویر
                  </Button>
                </div>
                {galleries.fields.map((gallery, index) => {
                  const isUploading = uploadingField === `gallery-${index}`;

                  return (
                    <div
                      key={gallery.id}
                      className="grid gap-3 rounded-xl border border-rose-100 bg-white p-4 shadow-sm transition hover:border-rose-200 md:grid-cols-[1fr_130px_auto_auto] md:items-center"
                    >
                      <Input
                        dir="ltr"
                        placeholder="آدرس تصویر"
                        {...form.register(
                          `productGalleries.${index}.imageName`,
                        )}
                      />
                      <Input
                        type="number"
                        min={0}
                        placeholder="اولویت"
                        {...form.register(
                          `productGalleries.${index}.displayPriority`,
                          {
                            valueAsNumber: true,
                          },
                        )}
                      />
                      <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-rose-100 bg-white px-3 text-xs font-bold text-rose-700 transition hover:bg-rose-50">
                        {isUploading ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <FaUpload className="size-4" />
                        )}
                        {isUploading ? "آپلود..." : "آپلود"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isUploading}
                          onChange={(event) =>
                            handleUpload(event.target.files?.[0], index)
                          }
                        />
                      </label>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => galleries.remove(index)}
                      >
                        حذف
                      </Button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-4 rounded-2xl border border-rose-100 bg-linear-to-br from-rose-50/50 to-white p-5 md:col-span-2">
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
                    className="grid gap-3 rounded-xl border border-rose-100 bg-rose-50/30 p-4 md:grid-cols-[160px_160px_minmax(0,1fr)_80px] md:items-center"
                  >
                    <Input
                      type="number"
                      min={1}
                      placeholder="شناسه گروه ویژگی"
                      {...form.register(
                        `productFeatures.${index}.productFeaturesCategoryId`,
                        { valueAsNumber: true },
                      )}
                    />
                    <Input
                      type="number"
                      min={1}
                      placeholder="شناسه ویژگی"
                      {...form.register(
                        `productFeatures.${index}.productFeaturesId`,
                        { valueAsNumber: true },
                      )}
                    />
                    <Input
                      placeholder="مقدار ویژگی"
                      {...form.register(
                        `productFeatures.${index}.featureValue`,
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
        </div>

        <CardFooter className="flex flex-col-reverse gap-3 border-t border-rose-100 bg-rose-50/40 px-5 py-4 sm:flex-row sm:justify-between md:px-7">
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
              disabled={mutation.isPending}
            >
              {mutation.isPending
                ? "در حال ذخیره..."
                : isEdit
                  ? "ذخیره تغییرات"
                  : "ذخیره محصول"}
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* خلاصه اطلاعات */}
      {preview.title && (
        <Card className="w-full max-w-3xl mx-auto mt-2 overflow-hidden rounded-2xl border border-rose-100 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-bold text-rose-700">
              پیشنمایش محصول
            </CardTitle>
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
                <p className="font-medium">{preview.price}</p>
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
