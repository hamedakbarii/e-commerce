import { NextResponse } from "next/server";
import { formSchema } from "@/app/admin/products/schema";

const API_URL = process.env.API_URL ?? "http://apiashop.runasp.net/api";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "شناسه محصول معتبر نیست" }, { status: 400 });
  }

  try {
    const response = await fetch(`${API_URL}/Product/${id}`, {
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "محصول پیدا نشد", details: data },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json(
      { error: "خطا در دریافت اطلاعات محصول" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "شناسه محصول معتبر نیست" }, { status: 400 });
  }

  try {
    const parsed = formSchema.safeParse(await request.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "اطلاعات محصول معتبر نیست", issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const { image, imageFileId, productGalleries, ...rest } = parsed.data;

    const payload = {
      ...rest,
      id: Number(id),
      image: {
        url: image || null,
        fileId: imageFileId ?? null,
      },
      productGalleries: productGalleries.map((gallery) => ({
        displayPriority: gallery.displayPriority,
        image: {
          url: gallery.imageName || null,
          fileId: gallery.imageFileId ?? null,
        },
      })),
    };

    const response = await fetch(`${API_URL}/product/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return NextResponse.json(
        { error: data?.message ?? "خطا در ویرایش محصول", details: data },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      { error: "خطا در ویرایش اطلاعات محصول" },
      { status: 500 },
    );
  }
}
